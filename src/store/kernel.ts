// The store kernel: the C3 transaction rule over any storage backend. The memory store (S2) and the
// SQLite store (S7) differ only in their backend, so both run the same queue, identity order,
// expectations, read-before-write rule, identical-write check, C3a raises and finalizer.

import { sha256Hex, stableStringify } from '../core/digest';
import { decodeMeta, decodeStored, encode, encodeMeta } from '../records/codec';
import { keyOf, RECORD_KINDS, SCHEMA_VERSION } from '../records/records';
import type { RecordKind, RecordOf, StoreMeta } from '../records/records';
import { changedFields, MANAGED_FIELDS, MONEY_RESULTS, raisesOf } from './effects';
import type { RecordChange } from './effects';
import type {
  ChangedGuard, CommitIdentity, EmailStore, Finalizer, IndexValue, RaisedRevisions, StoreExpectation, StoreReader,
  StoreWriter, TransactResult,
} from './port';

/** One stored write: the record's JSON text, or null to remove it. */
export interface BackendWrite {
  readonly kind: RecordKind;
  readonly key: string;
  readonly text: string | null;
}

/** Committed storage. Every method sees committed state only; `commit` applies all writes or none. */
export interface StoreBackend {
  get(kind: RecordKind, key: string): Promise<string | undefined>;
  /** Every record of a kind as [key, text], in key order. */
  all(kind: RecordKind): Promise<readonly (readonly [string, string])[]>;
  /**
   * The records of a kind whose field (or dotted path) equals the value, in key order (an index lookup),
   * by the matching rule of `IndexValue`: strict JSON equality, an absent field never `null`.
   */
  find(kind: RecordKind, field: string, value: IndexValue): Promise<readonly (readonly [string, string])[]>;
  meta(): Promise<string | undefined>;
  commit(writes: readonly BackendWrite[], meta: string): Promise<void>;
  close(): Promise<void>;
}

/** The `Random` port's shape (C1, DD-40), as the kernel needs it. */
export interface RandomBytes {
  bytes(n: number): Uint8Array;
}

export interface KernelOptions {
  readonly installationId: string;
  readonly random: RandomBytes;
  readonly finalize: Finalizer;
}

const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export function identitySaltOf(installationId: string, storeNonce: string, storeEpoch: number): string {
  return sha256Hex(stableStringify({ installationId, storeNonce, storeEpoch }));
}

function freshMeta(installationId: string, random: RandomBytes): StoreMeta {
  const nonce = random.bytes(16);
  if (!(nonce instanceof Uint8Array) || nonce.length !== 16) throw new Error('Random.bytes(16) must return 16 bytes');
  const storeNonce = toHex(nonce);
  return {
    identitySalt: identitySaltOf(installationId, storeNonce, 0), storeNonce, eventSeq: 0, storeEpoch: 0,
    schemaVersion: SCHEMA_VERSION, installationId, idCounters: {},
  };
}

const slot = (kind: RecordKind, key: string): string => `${kind}\u0000${key}`;

export function readPath(record: unknown, path: string): unknown {
  let value: unknown = record;
  for (const part of path.split('.')) {
    if (typeof value !== 'object' || value === null) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}


/** Applies a kind's store-managed fields from `source` (or their starting values) onto `record`. */
function withManaged<K extends RecordKind>(kind: K, record: RecordOf<K>, source: RecordOf<K> | undefined): RecordOf<K> {
  const fields = MANAGED_FIELDS[kind];
  if (fields === undefined) return record;
  const out = { ...record } as Record<string, unknown>;
  const src = source as Record<string, unknown> | undefined;
  for (const f of fields) {
    if (src !== undefined) out[f] = src[f];
    else out[f] = f === 'planDigest' ? '' : 0;
  }
  return out as RecordOf<K>;
}

const copyFloors = (floors: NonNullable<StoreMeta['cycleFloors']>): NonNullable<StoreMeta['cycleFloors']> =>
  Object.fromEntries(Object.entries(floors).map(([k, v]) => [k, { ...v }]));

class Closed extends Error {
  constructor() {
    super('the email store is closed');
  }
}

/** Abstract: a store is a kernel over a backend, built only as `MemoryEmailStore` or `SqliteEmailStore` (R7). */
export abstract class StoreKernel implements EmailStore {
  private tail: Promise<unknown> = Promise.resolve();
  private closed = false;
  private metaCache: StoreMeta | undefined;

  constructor(
    private readonly backend: StoreBackend,
    private readonly options: KernelOptions,
  ) {}

  /** Runs an operation after every operation queued before it (DD-17: one queue). */
  private enqueue<T>(op: () => Promise<T>): Promise<T> {
    const run = this.tail.then(
      () => (this.closed ? Promise.reject(new Closed()) : op()),
      () => (this.closed ? Promise.reject(new Closed()) : op()),
    );
    this.tail = run.catch(() => undefined);
    return run;
  }

  private async loadMeta(): Promise<StoreMeta> {
    if (this.metaCache !== undefined) return this.metaCache;
    const text = await this.backend.meta();
    let meta: StoreMeta;
    if (text === undefined) {
      // A new store: its meta is persisted by its first commit, so a read never writes (MN-39).
      meta = freshMeta(this.options.installationId, this.options.random);
    } else {
      meta = decodeMeta(text);
      if (meta.schemaVersion > SCHEMA_VERSION) {
        throw new Error(`the email store has schema version ${meta.schemaVersion}, newer than this module's ${SCHEMA_VERSION}`);
      }
    }
    this.metaCache = meta;
    return meta;
  }

  private reader(isOpen: () => boolean = () => true): StoreReader {
    const backend = this.backend;
    const check = (): void => {
      if (!isOpen()) throw new Error('a store reader was used outside its read (DD-17: every read runs in the queue)');
    };
    return {
      get: async (kind, key) => {
        check();
        const text = await backend.get(kind, key);
        return text === undefined ? undefined : decodeStored(kind, text);
      },
      list: async <K extends RecordKind>(kind: K, field?: string, value?: IndexValue) => {
        check();
        const out: RecordOf<K>[] = [];
        const rows = field === undefined ? await backend.all(kind) : await backend.find(kind, field, value ?? null);
        for (const [, text] of rows) out.push(decodeStored(kind, text));
        return out;
      },
      meta: async () => {
        check();
        const m = await this.loadMeta();
        return { ...m, idCounters: { ...m.idCounters }, ...(m.cycleFloors === undefined ? {} : { cycleFloors: copyFloors(m.cycleFloors) }) };
      },
    };
  }

  read<T>(fn: (r: StoreReader) => Promise<T>): Promise<T> {
    return this.enqueue(async () => {
      await this.loadMeta();
      let open = true;
      try {
        return await fn(this.reader(() => open));
      } finally {
        open = false;
      }
    });
  }

  close(): Promise<void> {
    return this.enqueue(async () => {
      this.closed = true;
      await this.backend.close();
    });
  }

  transact(
    expected: StoreExpectation,
    identities: readonly CommitIdentity[],
    fn: (w: StoreWriter) => Promise<void>,
  ): Promise<TransactResult> {
    return this.enqueue(() => this.runTransaction(expected, identities, fn));
  }

  private async runTransaction(
    expected: StoreExpectation,
    identities: readonly CommitIdentity[],
    fn: (w: StoreWriter) => Promise<void>,
  ): Promise<TransactResult> {
    const backend = this.backend;
    const committedMeta = await this.loadMeta();
    const committed = this.reader();

    // (1) to (4): identities first (C3, C15-3).
    const ids = identities.map((i) => i.decisionId);
    if (new Set(ids).size !== ids.length) throw new Error('a decision ID is repeated within one commit (DD-47)');
    let present = 0;
    for (const identity of identities) {
      const stored = await committed.get('Decision', identity.decisionId);
      if (stored === undefined) continue;
      if (stored.contentDigest !== identity.contentDigest) return { kind: 'email_changed', what: ['identity'] };
      present += 1;
    }
    if (identities.length > 0 && present === identities.length) return { kind: 'already_applied' };
    if (present > 0) throw new Error("a commit's decisions are written together: some are stored and some are not");

    // Then each expectation; every moved guard is named once, in a fixed order (S2 choice 13).
    const what: ChangedGuard[] = [];
    for (const bill of expected.bills) {
      const state = await committed.get('BillEmailState', bill.billId);
      if ((state?.emailRevision ?? 0) !== bill.emailRevision) {
        what.push('bill');
        break;
      }
    }
    if (expected.account !== undefined) {
      const account = await committed.get('EmailAccount', expected.account.accountId);
      if (account === undefined || account.generation !== expected.account.generation) what.push('generation');
    }
    if (expected.stampSequence !== undefined) {
      const stamps = await committed.list('FreshnessStamp');
      const current = stamps.reduce((m, s) => Math.max(m, s.sequence), 0);
      if (current !== expected.stampSequence) what.push('stamp');
    }
    if (expected.directoryVersion !== undefined) {
      const versions = await committed.list('DirectoryVersion');
      const current = versions.filter((v) => v.complete).reduce((m, v) => Math.max(m, v.version), 0);
      if (current !== expected.directoryVersion) what.push('directory');
    }
    if (what.length > 0) return { kind: 'email_changed', what };

    // Then fn, against a working copy.
    const working = new Map<string, { kind: RecordKind; key: string; text: string | null }>();
    const seen = new Set<string>();
    let meta: StoreMeta = {
      ...committedMeta, idCounters: { ...committedMeta.idCounters },
      ...(committedMeta.cycleFloors === undefined ? {} : { cycleFloors: copyFloors(committedMeta.cycleFloors) }),
    };
    const changedCards = new Set<string>();
    // Who is writing: the caller's `fn`, the kernel raising revisions, or the finalizer.
    let mode: 'user' | 'kernel' | 'finalize' | 'closed' = 'user';

    const currentText = async (kind: RecordKind, key: string): Promise<string | undefined> => {
      const w = working.get(slot(kind, key));
      if (w !== undefined) return w.text ?? undefined;
      return backend.get(kind, key);
    };
    const currentAll = async (kind: RecordKind, field?: string, value?: IndexValue): Promise<[string, string][]> => {
      const merged = new Map<string, string>();
      const rows = field === undefined ? await backend.all(kind) : await backend.find(kind, field, value ?? null);
      for (const [key, text] of rows) merged.set(key, text);
      for (const w of working.values()) {
        if (w.kind !== kind) continue;
        merged.delete(w.key);
        if (w.text !== null && (field === undefined || readPath(JSON.parse(w.text) as unknown, field) === (value ?? null))) {
          merged.set(w.key, w.text);
        }
      }
      return [...merged.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    };

    const writer: StoreWriter = {
      get: async (kind, key) => {
        seen.add(slot(kind, key));
        const text = await currentText(kind, key);
        return text === undefined ? undefined : decodeStored(kind, text);
      },
      list: async <K extends RecordKind>(kind: K, field?: string, value?: IndexValue) => {
        const out: RecordOf<K>[] = [];
        for (const [key, text] of await currentAll(kind, field, value)) {
          const record = decodeStored(kind, text);
          seen.add(slot(kind, key));
          out.push(record);
        }
        return out;
      },
      meta: async () => ({
        ...meta, idCounters: { ...meta.idCounters }, ...(meta.cycleFloors === undefined ? {} : { cycleFloors: copyFloors(meta.cycleFloors) }),
      }),
      put: async (kind, record) => {
        const callMode = mode;
        if (!(RECORD_KINDS as readonly string[]).includes(kind)) throw new Error(`unknown record kind ${String(kind)}`);
        if (kind === 'BillEmailState' && callMode !== 'kernel') throw new Error('BillEmailState is written by the store only');
        const key = keyOf(kind, record);
        if (typeof key !== 'string' || key.length === 0) throw new Error(`a ${kind} record needs its key`);
        if (key === '__proto__') throw new RangeError('a record key may not be "__proto__"');
        const s = slot(kind, key);
        const before = await currentText(kind, key);
        if (before !== undefined && !seen.has(s) && !working.has(s)) {
          throw new Error(`put of ${kind} ${key}: the record is stored and was not read first (C3)`);
        }
        // Store-managed fields always come from the committed record, so no sequence of writes within a
        // transaction (remove, then put back) can lower them.
        const committedText = await backend.get(kind, key);
        let stored: RecordOf<typeof kind> | undefined = committedText === undefined ? undefined : decodeStored(kind, committedText);
        const floors = meta.cycleFloors;
        const floor = floors !== undefined && Object.prototype.hasOwnProperty.call(floors, key) ? floors[key] : undefined;
        if (stored === undefined && kind === 'CycleState' && floor !== undefined) {
          // A cycle created again under a removed cycle's key starts from that cycle's last revisions.
          const floored: RecordOf<'CycleState'> = {
            ...(record as RecordOf<'CycleState'>), cycleRevision: floor.cycleRevision, planRevision: floor.planRevision, planDigest: '',
          };
          stored = floored as unknown as RecordOf<typeof kind>;
        }
        let value: RecordOf<typeof kind>;
        if (callMode === 'kernel') {
          value = record;
        } else if (callMode === 'finalize') {
          // The finalizer sets plan fields and card stamps only (C3 "Finalizer"): it may write a Card,
          // or a CycleState whose other content is unchanged; every other write is refused.
          const current = before === undefined ? undefined : decodeStored(kind, before);
          if (kind === 'Card') {
            // Stamp a card this commit wrote, or mark an open card stale; never create one or change
            // what it says (C3 "Finalizer": it never creates or re-stamps a card on its own).
            if (current === undefined) throw new Error('the finalizer may not create a card');
            const fields = changedFields(kind, current, record);
            // Stamps only on a card this commit wrote; any other card may only go from open to stale.
            const stamps = changedCards.has(key)
              ? new Set(['cycleRevisions', 'hostFingerprints', 'attemptRevision', 'bindingRevision', 'decisionRevision', 'state'])
              : new Set(['state']);
            const was = (current as RecordOf<'Card'>).state;
            const now = (record as RecordOf<'Card'>).state;
            if ([...fields].some((f) => !stamps.has(f)) || (was !== now && !(was === 'open' && now === 'stale'))) {
              throw new Error('the finalizer may only stamp a card written in this commit, or mark an open card stale');
            }
            value = record;
          } else if (kind === 'CycleState' && current !== undefined) {
            if (changedFields(kind, current, record).size > 0) {
              throw new Error('the finalizer may change only a cycle\'s plan fields');
            }
            const r = record as RecordOf<'CycleState'>;
            if (r.planRevision < (current as RecordOf<'CycleState'>).planRevision) {
              throw new Error('the finalizer may not lower a plan revision');
            }
            value = { ...(current as RecordOf<'CycleState'>), planRevision: r.planRevision, planDigest: r.planDigest } as typeof value;
          } else {
            throw new Error(`the finalizer may write cards and plan fields only, not ${kind}`);
          }
        } else {
          value = withManaged(kind, record, stored);
        }
        const text = encode(kind, value);
        if (mode !== callMode) throw new Error('a store write arrived after its phase ended (an unawaited writer call)');
        working.set(s, { kind, key, text });
        seen.add(s);
      },
      remove: async (kind, key) => {
        const s = slot(kind, key);
        const before = await currentText(kind, key);
        if (before === undefined) return;
        if (!seen.has(s) && !working.has(s)) throw new Error(`remove of ${kind} ${key}: the record was not read first (C3)`);
        if (mode !== 'user') throw new Error('a store removal arrived after its phase ended (an unawaited writer call)');
        working.set(s, { kind, key, text: null });
      },
      newId: async (kind) => {
        const next = (meta.idCounters[kind] ?? 0) + 1;
        meta = { ...meta, idCounters: { ...meta.idCounters, [kind]: next } };
        return `${meta.installationId}:${kind}:${next}`;
      },
      nextEventSeq: async () => {
        meta = { ...meta, eventSeq: meta.eventSeq + 1 };
        return meta.eventSeq;
      },
      raiseStoreEpoch: async () => {
        const storeEpoch = meta.storeEpoch + 1;
        meta = { ...meta, storeEpoch, identitySalt: identitySaltOf(meta.installationId, meta.storeNonce, storeEpoch) };
      },
    };

    let phase: 'fn' | 'kernel' | 'finalize' | 'done' = 'fn';
    const gated = (allowed: typeof phase): StoreWriter => {
      const check = (): void => {
        if (phase !== allowed) throw new Error('a store writer was used outside its transaction (C3)');
      };
      // Every call is tracked until it settles, so a call the caller did not await is caught.
      const track = <R>(op: () => Promise<R>): Promise<R> => {
        try {
          check();
        } catch (e) {
          return Promise.reject(e);
        }
        const p = op();
        inFlight.add(p);
        p.then(() => inFlight.delete(p), () => inFlight.delete(p));
        return p;
      };
      return {
        get: (kind, key) => track(() => writer.get(kind, key)),
        list: (kind, field, value) => track(() => writer.list(kind, field, value)),
        meta: () => track(() => writer.meta()),
        put: (kind, record) => track(() => writer.put(kind, record)),
        remove: (kind, key) => track(() => writer.remove(kind, key)),
        newId: (kind) => track(() => writer.newId(kind)),
        nextEventSeq: () => track(() => writer.nextEventSeq()),
        raiseStoreEpoch: () => track(() => writer.raiseStoreEpoch()),
      };
    };
    const inFlight = new Set<Promise<unknown>>();
    const settleInFlight = async (who: string): Promise<void> => {
      if (inFlight.size === 0) return;
      await Promise.allSettled([...inFlight]);
      throw new Error(`${who} returned while a store writer call was still running (an unawaited call): nothing is committed`);
    };

    try {
      await fn(gated('fn'));
      await settleInFlight('the transaction function');
    } finally {
      phase = 'kernel';
      mode = 'kernel';
    }

    // Every identity the commit carries must be written as that decision with that digest.
    for (const identity of identities) {
      const text = await currentText('Decision', identity.decisionId);
      const decision = text === undefined ? undefined : decodeStored('Decision', text);
      if (decision === undefined || decision.contentDigest !== identity.contentDigest) {
        throw new Error(`the commit carries decision ${identity.decisionId} but does not write it with its digest`);
      }
    }

    // A cycle is removed only once nothing still names it, so no later write can be wedged on it.
    for (const w of working.values()) {
      if (w.kind !== 'CycleState' || w.text !== null) continue;
      const naming = [
        ...(await writer.list('Allocation', 'occurrence', w.key)),
        ...(await writer.list('PendingManualPayment', 'occurrence', w.key)),
        ...(await writer.list('Decision', 'occurrence', w.key)).filter((d) => MONEY_RESULTS.has(d.result)),
      ];
      if (naming.length > 0) {
        throw new Error(`occurrence ${w.key}'s CycleState is removed while ${naming.length} record(s) still name it`);
      }
    }

    // Drop identical writes; what is left are the content changes.
    const changes: RecordChange[] = [];
    for (const [s, w] of working) {
      const beforeText = await backend.get(w.kind, w.key);
      if (beforeText === w.text || (beforeText === undefined && w.text === null)) {
        working.delete(s);
        continue;
      }
      changes.push({
        kind: w.kind, key: w.key,
        before: beforeText === undefined ? undefined : decodeStored(w.kind, beforeText),
        after: w.text === null ? undefined : decodeStored(w.kind, w.text),
      });
    }

    for (const change of changes) if (change.kind === 'Card') changedCards.add(change.key);

    // A removed cycle leaves its last revisions as a floor, so a cycle created again under its key
    // starts above them (no ABA on card stamps or plan revisions).
    for (const change of changes) {
      if (change.kind !== 'CycleState' || change.before === undefined || change.after !== undefined) continue;
      const gone = change.before as RecordOf<'CycleState'>;
      const prior = meta.cycleFloors !== undefined && Object.prototype.hasOwnProperty.call(meta.cycleFloors, change.key)
        ? meta.cycleFloors[change.key] : undefined;
      meta = {
        ...meta,
        cycleFloors: {
          ...(meta.cycleFloors ?? {}),
          [change.key]: {
            cycleRevision: Math.max(gone.cycleRevision, prior?.cycleRevision ?? 0),
            planRevision: Math.max(gone.planRevision, prior?.planRevision ?? 0),
          },
        },
      };
    }

    // Raise the C3a revisions, each at most once and by exactly 1 (S2 choice 7).
    const raises = await raisesOf(changes, { list: (kind, field, value) => writer.list(kind, field, value) });
    const openCycles = new Set<string>();
    for (const billId of raises.openOccurrencesOf) {
      for (const cycle of await writer.list('CycleState', 'billId', billId)) {
        if (cycle.closedBy === undefined) openCycles.add(cycle.occurrence);
      }
    }
    const raisedBills: Record<string, number> = {};
    for (const billId of [...raises.bills].sort()) {
      const state = await writer.get('BillEmailState', billId);
      const emailRevision = (state?.emailRevision ?? 0) + 1;
      await writer.put('BillEmailState', { billId, emailRevision });
      raisedBills[billId] = emailRevision;
    }
    const raisedCycles: Record<string, number> = {};
    for (const occurrence of [...new Set([...raises.occurrences, ...raises.removedOccurrences, ...openCycles])].sort()) {
      const cycle = await writer.get('CycleState', occurrence);
      if (cycle === undefined) {
        // A removal raises nothing that is gone, and a cycle removed in this commit has nothing left to
        // stamp; any other raise of an occurrence with no CycleState is a programming error (choice 9).
        const removedHere = (await backend.get('CycleState', occurrence)) !== undefined;
        if (removedHere || !raises.occurrences.has(occurrence)) continue;
        throw new Error(`a write raises occurrence ${occurrence}, which has no CycleState (S2 choice 9)`);
      }
      const cycleRevision = cycle.cycleRevision + 1;
      await writer.put('CycleState', { ...cycle, cycleRevision });
      raisedCycles[occurrence] = cycleRevision;
    }
    const raisedAttempts: Record<string, number> = {};
    for (const attemptId of [...raises.attempts].sort()) {
      const attempt = await writer.get('PaymentAttempt', attemptId);
      if (attempt === undefined) continue;
      const revision = attempt.revision + 1;
      await writer.put('PaymentAttempt', { ...attempt, revision });
      raisedAttempts[attemptId] = revision;
    }
    const raised: RaisedRevisions = {
      bills: raisedBills, occurrences: raisedCycles, attempts: raisedAttempts,
      bindingSettingsBills: [...raises.bindingSettingsBills].sort(),
      changed: changes.map((c) => ({ kind: c.kind, key: c.key })),
    };

    phase = 'finalize';
    mode = 'finalize';
    try {
      await this.options.finalize(gated('finalize'), raised);
      await settleInFlight('the finalizer');
    } finally {
      phase = 'done';
      mode = 'closed';
    }

    // Commit everything at once.
    const writes: BackendWrite[] = [...working.values()].map((w) => ({ kind: w.kind, key: w.key, text: w.text }));
    const metaText = encodeMeta(meta);
    await backend.commit(writes, metaText);
    this.metaCache = meta;

    const emailRevisions: Record<string, number> = {};
    for (const bill of expected.bills) emailRevisions[bill.billId] = raisedBills[bill.billId] ?? bill.emailRevision;
    Object.assign(emailRevisions, raisedBills);
    return { kind: 'committed', emailRevisions };
  }
}
