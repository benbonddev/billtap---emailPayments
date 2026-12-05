// The executable store contract (C3, C3a): FEAT-001-S2 scenarios S-03 to S-29, run against any
// `EmailStore` a factory opens. Every expected value comes from the scenario files in
// `items/FEAT-001-S2/scenarios/` (FIXTURES, REVIEW, S-nn.md), never from running the code. Revisions are
// asserted as deltas from the values read after SEED-1 (FIXTURES A3). This file is the only place outside
// `src/app/openStore.ts` that constructs a store (guard rule R7).

import { RECORD_KINDS } from '../records/records';
import type {
  BillEmailBinding, CycleState, Decision, DirectoryVersion, FreshnessStamp, PageCheckpoint, PaymentAttempt, RecordKind, RecordOf,
  StoreMeta,
} from '../records/records';
import type { Random } from '../ports/random';
import { MemoryEmailStore, MemoryStorage } from '../store/memory';
import type {
  CommitIdentity, EmailStore, Finalizer, RaisedRevisions, StoreExpectation, StoreReader, StoreWriter, TransactResult,
} from '../store/port';

// ---------------------------------------------------------------------------------------------------
// Factory, random, finalizer
// ---------------------------------------------------------------------------------------------------

export type StoreFactory = (opts: {
  installationId: string;
  random: { bytes(n: number): Uint8Array };
  finalize: Finalizer;
  /** Names persistent storage: a store opened later with the same name (after closing) sees what was committed. */
  storage?: string;
}) => Promise<EmailStore>;

const memoryStorages = new Map<string, MemoryStorage>();

export const memoryStoreFactory: StoreFactory = async (opts) => {
  if (opts.storage === undefined) return new MemoryEmailStore(opts);
  let storage = memoryStorages.get(opts.storage);
  if (storage === undefined) {
    storage = new MemoryStorage();
    memoryStorages.set(opts.storage, storage);
  }
  return new MemoryEmailStore(opts, storage);
};

/** A deterministic `Random` (xorshift32) for tests; never a secure source. */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0 || 0x9e3779b9;
  return {
    bytes(n: number): Uint8Array {
      const out = new Uint8Array(n);
      for (let i = 0; i < n; i += 1) {
        state ^= state << 13;
        state >>>= 0;
        state ^= state >>> 17;
        state ^= state << 5;
        state >>>= 0;
        out[i] = state & 0xff;
      }
      return out;
    },
  };
}

/** FIXTURES A4: the scenarios run with a finalizer that does nothing. */
export const noopFinalizer: Finalizer = async () => {
  // Nothing: plan fields and card stamps are not asserted by the S2 scenarios.
};

/** A no-op finalizer that also keeps each `RaisedRevisions` it was given. */
export function recordingFinalizer(): { readonly finalize: Finalizer; readonly calls: RaisedRevisions[] } {
  const calls: RaisedRevisions[] = [];
  return {
    calls,
    finalize: async (_w, raised) => {
      calls.push(raised);
    },
  };
}

const INSTALLATION_ID = 'inst-test';

// ---------------------------------------------------------------------------------------------------
// Fixtures (FIXTURES.md)
// ---------------------------------------------------------------------------------------------------

/** A patch: some fields of a record, applied over the stored copy. */
type Loose<T> = T extends readonly (infer U)[] ? Loose<U>[] : T extends object ? { [P in keyof T]?: Loose<T[P]> } : T;

/** A record literal as C2 gives it, typed exactly (optional fields may be absent). */
function rec<K extends RecordKind>(_kind: K, value: RecordOf<K>): RecordOf<K> {
  return value;
}

const acc1 = rec('EmailAccount', {
  id: 'acc-1', provider: 'gmail', emailAddress: 'pat@example.com', recipientSet: ['pat@example.com'], tokenRef: 'tok-1',
  status: 'active', connectedAt: '2026-12-01T09:00:00.000Z', generation: 3, homeTimeZone: 'America/New_York',
});
const acc2 = rec('EmailAccount', {
  id: 'acc-2', provider: 'gmail', emailAddress: 'sam@example.com', recipientSet: ['sam@example.com'], tokenRef: 'tok-2',
  status: 'active', connectedAt: '2026-12-01T09:05:00.000Z', generation: 1, homeTimeZone: 'America/Chicago',
});
const bind1 = rec('BillEmailBinding', {
  id: 'bind-1', billId: 'B1', accountId: 'acc-1', revision: 1, kind: 'biller', senderDomain: 'power.example',
  signingDomains: ['power.example'], subjectPatterns: [], ignoreSubjects: [], positionCandidates: [], statementSeen: false,
  probation: false, boundBy: 'user', autoLevel: 'ask', assumeAutopay: false, rangeIsWholeBill: false, demotedCyclesLeft: 0,
  consecutiveMisses: 0, status: 'active', offers: { assumeAutopay: 'unoffered', usualRange: 'unoffered' },
});
const bind2: BillEmailBinding = {
  ...bind1, id: 'bind-2', billId: 'B2', senderDomain: 'water.example', signingDomains: ['water.example'],
};
const bind3: BillEmailBinding = {
  ...bind1, id: 'bind-3', billId: 'B3', accountId: 'acc-2', senderDomain: 'gas.example', signingDomains: ['gas.example'],
};
const csO11 = rec('CycleState', {
  occurrence: 'occ-B1-1', billId: 'B1', dueDate: '2026-12-10', closedRedacted: false, cycleRevision: 0, planRevision: 0,
  planDigest: '',
});
const csO12: CycleState = { ...csO11, occurrence: 'occ-B1-2', dueDate: '2027-01-10' };
const csO13: CycleState = { ...csO11, occurrence: 'occ-B1-3', dueDate: '2026-11-10', closedBy: 'skipped' };
const csO21: CycleState = { ...csO11, occurrence: 'occ-B2-1', billId: 'B2', dueDate: '2026-12-12' };
const csO31: CycleState = { ...csO11, occurrence: 'occ-B3-1', billId: 'B3', dueDate: '2026-12-15' };
const pa1 = rec('PaymentAttempt', {
  id: 'pa-1', billId: 'B1', revision: 0, bindingRevision: 1, amountCents: 7500, effectiveDate: '2026-12-03',
  source: 'reported', lifecycle: 'accepted', evidenceIds: ['ev-1'],
});
const pa2 = rec('PaymentAttempt', {
  id: 'pa-2', billId: 'B1', revision: 0, bindingRevision: 1, amountCents: 2500, effectiveDate: '2026-12-04',
  source: 'reported', lifecycle: 'accepted', evidenceIds: [],
});
const pa3 = rec('PaymentAttempt', {
  id: 'pa-3', billId: 'B1', revision: 0, bindingRevision: 1, amountCents: 1000, effectiveDate: '2026-12-06',
  source: 'scheduled', lifecycle: 'scheduled', evidenceIds: [],
});
const al1 = rec('Allocation', { id: 'al-1', billId: 'B1', attemptId: 'pa-1', occurrence: 'occ-B1-1', amountCents: 7500 });
const al2 = rec('Allocation', { id: 'al-2', billId: 'B1', attemptId: 'pa-2', occurrence: 'occ-B1-2', amountCents: 2500 });

const fs1 = rec('FreshnessStamp', {
  id: 'fs-1', sequence: 7, activeVersion: 12, fileDigest: 'fd-1', issuedAt: '2026-12-04T00:00:00.000Z', autoOn: true,
  minimumAppVersion: '1.0.0', signature: 'sig-1', fetchedAt: '2026-12-04T00:01:00.000Z',
});
const fs2: FreshnessStamp = { ...fs1, id: 'fs-2', sequence: 8, fileDigest: 'fd-2', signature: 'sig-2' };
const dv1 = rec('DirectoryVersion', {
  id: 'dv-1', version: 5, digest: 'dd-1', signature: 'dsig-1', installedAt: '2026-12-02T00:00:00.000Z', source: 'bundled',
  complete: true, templateDigests: [], closuresAdded: [], closuresRemoved: [],
});
const dv2: DirectoryVersion = { ...dv1, id: 'dv-2', version: 6, digest: 'dd-2', source: 'downloaded' };
const pc1 = rec('PageCheckpoint', {
  id: 'pc-1', accountId: 'acc-1', generation: 3, searchKey: 'sk-1', messageIds: [], savedAt: '2026-12-05T08:00:00.000Z',
});
const pc2: PageCheckpoint = { ...pc1, id: 'pc-2', searchKey: 'sk-2' };

/** FIXTURES `Decision dec-N` (choice 10's `billId` and `occurrence`); `inputs` is the smallest JSON value. */
function decision(n: number, contentDigest: string, patch: Partial<Decision> = {}): Decision {
  return rec('Decision', {
    id: `dec-${n}`, billId: 'B1', occurrence: 'occ-B1-1',
    subject: { kind: 'claim', eventKey: '0:received', observationId: `obs-${n}` }, revision: 1, ruleId: 'rule-test',
    rulesVersion: 'rules-test-1', current: true, candidates: [], outcome: 'ask', result: 'asked', reasons: [], inputs: {},
    contentDigest, decidedAt: '2026-12-05T12:00:00.000Z', ...patch,
  });
}

const BILLS = ['B1', 'B2', 'B3'] as const;

// ---------------------------------------------------------------------------------------------------
// Harness helpers
// ---------------------------------------------------------------------------------------------------

interface Revs {
  readonly bills: Record<string, number>;
  readonly cycles: Record<string, number>;
  readonly attempts: Record<string, number>;
}

interface Deltas {
  readonly bills?: Record<string, number>;
  readonly cycles?: Record<string, number>;
  readonly attempts?: Record<string, number>;
}

/** The value under a key, which the scenario requires to be there. */
function at(from: Readonly<Record<string, number>>, key: string): number {
  const v = from[key];
  if (v === undefined) throw new Error(`no value for ${key} in ${JSON.stringify(from)}`);
  return v;
}

/** The base revisions raised by the given deltas; everything not named stays as in the base. */
function raised(base: Revs, d: Deltas): Revs {
  const add = (from: Record<string, number>, by: Record<string, number> | undefined): Record<string, number> => {
    const out = { ...from };
    for (const [k, v] of Object.entries(by ?? {})) out[k] = at(from, k) + v;
    return out;
  };
  return { bills: add(base.bills, d.bills), cycles: add(base.cycles, d.cycles), attempts: add(base.attempts, d.attempts) };
}

/** A bill never raised has `emailRevision` 0 (FIXTURES A1, choice 5). */
async function billRevision(r: StoreReader, billId: string): Promise<number> {
  return (await r.get('BillEmailState', billId))?.emailRevision ?? 0;
}

/** One `read`: B1..B3's email revisions, every `cycleRevision`, every attempt's own `revision`. */
async function revs(store: EmailStore): Promise<Revs> {
  return store.read(async (r) => {
    const bills: Record<string, number> = {};
    for (const b of BILLS) bills[b] = await billRevision(r, b);
    const cycles: Record<string, number> = {};
    for (const c of await r.list('CycleState')) cycles[c.occurrence] = c.cycleRevision;
    const attempts: Record<string, number> = {};
    for (const a of await r.list('PaymentAttempt')) attempts[a.id] = a.revision;
    return { bills, cycles, attempts };
  });
}

async function billRev(store: EmailStore, billId: string): Promise<number> {
  return store.read((r) => billRevision(r, billId));
}

async function getRecord<K extends RecordKind>(store: EmailStore, kind: K, key: string): Promise<RecordOf<K> | undefined> {
  return store.read((r) => r.get(kind, key));
}

/** A `StoreExpectation` on the named bills, plus any other guard. */
function expecting(
  bills: Readonly<Record<string, number>>,
  more: Omit<StoreExpectation, 'bills'> = {},
): StoreExpectation {
  return { ...more, bills: Object.entries(bills).map(([billId, emailRevision]) => ({ billId, emailRevision })) };
}

const NONE: StoreExpectation = { bills: [] };

/** FIXTURES P1/P2: get the stored record and put the copy with only the named changes. */
async function modify<K extends RecordKind>(
  w: StoreWriter,
  kind: K,
  key: string,
  patch: Loose<RecordOf<K>>,
): Promise<RecordOf<K>> {
  const current = await w.get(kind, key);
  if (current === undefined) throw new Error(`test setup: ${kind} ${key} is not stored`);
  const next = Object.assign({}, current, patch) as RecordOf<K>;
  await w.put(kind, next);
  return next;
}

function committedRevisions(res: TransactResult): Readonly<Record<string, number>> {
  if (res.kind !== 'committed') throw new Error(`expected a committed result, got ${JSON.stringify(res)}`);
  return res.emailRevisions;
}

type Settled<T> = { readonly status: 'fulfilled'; readonly value: T } | { readonly status: 'rejected'; readonly reason: unknown };

async function settle<T>(p: Promise<T>): Promise<Settled<T>> {
  try {
    return { status: 'fulfilled', value: await p };
  } catch (reason) {
    return { status: 'rejected', reason };
  }
}

interface Deferred<T> {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
}

function deferred<T = void>(): Deferred<T> {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

const macrotask = (): Promise<void> => new Promise<void>((resolve) => setTimeout(resolve, 0));

async function macrotasks(n: number): Promise<void> {
  for (let i = 0; i < n; i += 1) await macrotask();
}

function tracked<T>(p: Promise<T>): { readonly promise: Promise<T>; readonly settled: () => boolean } {
  let done = false;
  p.then(
    () => {
      done = true;
    },
    () => {
      done = true;
    },
  );
  return { promise: p, settled: () => done };
}

type DumpRecord = Record<string, unknown>;

/** FIXTURES P4: every record of every kind (so every `BillEmailState`) and `r.meta()`, in one `read`. */
interface Dump {
  readonly records: Record<RecordKind, DumpRecord[]>;
  readonly meta: StoreMeta;
}

async function dumpWith(r: StoreReader): Promise<Dump> {
  const records = {} as Record<RecordKind, DumpRecord[]>;
  for (const kind of RECORD_KINDS) records[kind] = (await r.list(kind)) as unknown as DumpRecord[];
  return { records, meta: await r.meta() };
}

async function dump(store: EmailStore): Promise<Dump> {
  return store.read(dumpWith);
}

/** A copy of the dump in which `change` maps every record of the kind (returning undefined drops it). */
function editDump(d: Dump, kind: RecordKind, change: (rec: DumpRecord) => DumpRecord | undefined): Dump {
  const records = { ...d.records };
  records[kind] = d.records[kind].map(change).filter((x): x is DumpRecord => x !== undefined);
  return { records, meta: d.meta };
}

const identity = (decisionId: string, contentDigest: string): CommitIdentity => ({ decisionId, contentDigest });

// ---------------------------------------------------------------------------------------------------
// The suite
// ---------------------------------------------------------------------------------------------------

export function describeEmailStore(name: string, open: StoreFactory): void {
  describe('[' + name + '-store] describeEmailStore', () => {
    const opened: EmailStore[] = [];

    afterEach(async () => {
      while (opened.length > 0) {
        const store = opened.pop();
        if (store !== undefined) await settle(store.close());
      }
    });

    async function fresh(): Promise<EmailStore> {
      const store = await open({ installationId: INSTALLATION_ID, random: seededRandom(20261205), finalize: noopFinalizer });
      opened.push(store);
      return store;
    }

    /** SEED-1 (FIXTURES): one transact putting the fourteen records in order; must commit. */
    async function seeded(): Promise<{ store: EmailStore; base: Revs }> {
      const store = await fresh();
      const res = await store.transact(expecting({ B1: 0, B2: 0, B3: 0 }), [], async (w) => {
        await w.put('EmailAccount', acc1);
        await w.put('EmailAccount', acc2);
        await w.put('BillEmailBinding', bind1);
        await w.put('BillEmailBinding', bind2);
        await w.put('BillEmailBinding', bind3);
        await w.put('CycleState', csO11);
        await w.put('CycleState', csO12);
        await w.put('CycleState', csO13);
        await w.put('CycleState', csO21);
        await w.put('CycleState', csO31);
        await w.put('PaymentAttempt', pa1);
        await w.put('PaymentAttempt', pa2);
        await w.put('Allocation', al1);
        await w.put('Allocation', al2);
      });
      expect(res.kind).toBe('committed');
      return { store, base: await revs(store) };
    }

    /** A transaction on one bill (fresh expectation read just before it). */
    async function onBill(store: EmailStore, billId: string, fn: (w: StoreWriter) => Promise<void>): Promise<TransactResult> {
      const rev = await billRev(store, billId);
      return store.transact(expecting({ [billId]: rev }), [], fn);
    }

    // ----- S-03 to S-08: committed and the guards ---------------------------------------------------

    it("[S-03] committed raises each touched bill's email revision by 1; an untouched expected bill is listed unraised", async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');
      const r3 = at(base.bills, 'B3');
      expect([r1, r2, r3]).toEqual([1, 1, 1]); // (A): choices 5 and 7

      const res1 = await store.transact(expecting({ B1: r1, B2: r2, B3: r3 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 2 });
      });
      expect(res1).toEqual({ kind: 'committed', emailRevisions: { B1: r1 + 1, B2: r2 + 1, B3: r3 } });

      const e1 = committedRevisions(res1);
      const res2 = await store.transact(expecting({ B1: at(e1, 'B1'), B2: at(e1, 'B2'), B3: r3 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', { statementSeen: true });
      });
      expect(res2).toEqual({ kind: 'committed', emailRevisions: { B1: r1 + 2, B2: r2 + 1, B3: r3 } });

      const after = await revs(store);
      expect(after.bills).toEqual({ B1: r1 + 2, B2: r2 + 1, B3: r3 });
      expect(after.cycles).toEqual(base.cycles);
    });

    it("[S-04] a stale bill expectation answers email_changed ['bill'] before fn runs; the retry commits", async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');

      const x = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
      });
      expect(x.kind).toBe('committed');

      let ran2 = 0;
      const fn2 = async (w: StoreWriter): Promise<void> => {
        ran2 += 1;
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 5 });
      };
      const y = await store.transact(expecting({ B1: r1 }), [], fn2);
      expect(y).toEqual({ kind: 'email_changed', what: ['bill'] });
      expect(ran2).toBe(0);
      expect((await getRecord(store, 'BillEmailBinding', 'bind-1'))?.consecutiveMisses).toBe(1);
      const afterY = await revs(store);
      expect(afterY.bills['B1']).toBe(r1 + 1);
      expect(afterY.cycles).toEqual(base.cycles);

      const fresh1 = await billRev(store, 'B1');
      const retry = await store.transact(expecting({ B1: fresh1 }), [], fn2);
      expect(committedRevisions(retry)['B1']).toBe(r1 + 2);
      expect(ran2).toBe(1);

      expect((await getRecord(store, 'BillEmailBinding', 'bind-1'))?.consecutiveMisses).toBe(5);
      expect(await billRev(store, 'B1')).toBe(r1 + 2);
    });

    it("[S-05] a stale account generation answers email_changed ['generation']; a generation raise moves no revision and is per account", async () => {
      const { store, base } = await seeded();

      const op1 = await store.transact({ bills: [], account: { accountId: 'acc-1', generation: 3 } }, [], async (w) => {
        await w.put('PageCheckpoint', pc1);
      });
      expect(op1).toEqual({ kind: 'committed', emailRevisions: {} });

      const op2 = await store.transact({ bills: [], account: { accountId: 'acc-1', generation: 3 } }, [], async (w) => {
        await modify(w, 'EmailAccount', 'acc-1', { generation: 4 });
      });
      expect(op2.kind).toBe('committed');

      let ran = 0;
      const op3 = await store.transact({ bills: [], account: { accountId: 'acc-1', generation: 3 } }, [], async (w) => {
        ran += 1;
        await w.put('PageCheckpoint', pc2);
      });
      expect(op3).toEqual({ kind: 'email_changed', what: ['generation'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-2')).toBeUndefined();

      const op4 = await store.transact({ bills: [], account: { accountId: 'acc-1', generation: 4 } }, [], async (w) => {
        await w.put('PageCheckpoint', { ...pc2, generation: 4 });
      });
      expect(op4.kind).toBe('committed');
      expect(await getRecord(store, 'PageCheckpoint', 'pc-2')).toBeDefined();

      const op5 = await store.transact({ bills: [], account: { accountId: 'acc-2', generation: 1 } }, [], async (w) => {
        await w.put('PageCheckpoint', { ...pc1, id: 'pc-3', accountId: 'acc-2', generation: 1 });
      });
      expect(op5.kind).toBe('committed');
      expect(await getRecord(store, 'PageCheckpoint', 'pc-3')).toBeDefined();

      const after = await revs(store);
      expect(after.bills).toEqual(base.bills);
      expect(after.cycles).toEqual(base.cycles);
    });

    it("[S-06] a stale stamp sequence answers email_changed ['stamp']; stamp writes raise nothing", async () => {
      const { store, base } = await seeded();

      expect((await store.transact(NONE, [], async (w) => w.put('FreshnessStamp', fs1))).kind).toBe('committed');

      let ran = 0;
      const op2 = await store.transact({ bills: [], stampSequence: 6 }, [], async (w) => {
        ran += 1;
        await w.put('PageCheckpoint', pc1);
      });
      expect(op2).toEqual({ kind: 'email_changed', what: ['stamp'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-1')).toBeUndefined();

      const op3 = await store.transact({ bills: [], stampSequence: 7 }, [], async (w) => w.put('PageCheckpoint', pc1));
      expect(op3.kind).toBe('committed');
      expect(await getRecord(store, 'PageCheckpoint', 'pc-1')).toBeDefined();

      const op4 = await store.transact({ bills: [], stampSequence: 7 }, [], async (w) => w.put('FreshnessStamp', fs2));
      expect(op4.kind).toBe('committed');

      const op5 = await store.transact({ bills: [], stampSequence: 7 }, [], async (w) => {
        ran += 1;
        await w.put('PageCheckpoint', pc2);
      });
      expect(op5).toEqual({ kind: 'email_changed', what: ['stamp'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-2')).toBeUndefined();

      const op6 = await store.transact({ bills: [], stampSequence: 8 }, [], async (w) => w.put('PageCheckpoint', pc2));
      expect(op6.kind).toBe('committed');
      expect(await getRecord(store, 'PageCheckpoint', 'pc-2')).toBeDefined();

      const after = await revs(store);
      expect(after.bills).toEqual(base.bills);
      expect(after.cycles).toEqual(base.cycles);
    });

    it("[S-07] a stale directory version answers email_changed ['directory']; directory writes raise nothing", async () => {
      const { store, base } = await seeded();

      expect((await store.transact(NONE, [], async (w) => w.put('DirectoryVersion', dv1))).kind).toBe('committed');

      let ran = 0;
      const op2 = await store.transact({ bills: [], directoryVersion: 4 }, [], async (w) => {
        ran += 1;
        await w.put('PageCheckpoint', pc1);
      });
      expect(op2).toEqual({ kind: 'email_changed', what: ['directory'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-1')).toBeUndefined();

      const op3 = await store.transact({ bills: [], directoryVersion: 5 }, [], async (w) => w.put('PageCheckpoint', pc1));
      expect(op3.kind).toBe('committed');
      expect(await getRecord(store, 'PageCheckpoint', 'pc-1')).toBeDefined();

      const op4 = await store.transact({ bills: [], directoryVersion: 5 }, [], async (w) => w.put('DirectoryVersion', dv2));
      expect(op4.kind).toBe('committed');

      const op5 = await store.transact({ bills: [], directoryVersion: 5 }, [], async (w) => {
        ran += 1;
        await w.put('PageCheckpoint', pc2);
      });
      expect(op5).toEqual({ kind: 'email_changed', what: ['directory'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-2')).toBeUndefined();

      const op6 = await store.transact({ bills: [], directoryVersion: 6 }, [], async (w) => w.put('PageCheckpoint', pc2));
      expect(op6.kind).toBe('committed');
      expect(await getRecord(store, 'PageCheckpoint', 'pc-2')).toBeDefined();

      const after = await revs(store);
      expect(after.bills).toEqual(base.bills);
      expect(after.cycles).toEqual(base.cycles);
    });

    it('[S-08] several stale guards are each named once, in the order bill, generation, stamp, directory', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');

      const op1 = await store.transact(NONE, [], async (w) => {
        await w.put('FreshnessStamp', fs1);
        await w.put('DirectoryVersion', dv1);
      });
      expect(op1.kind).toBe('committed');
      const op2 = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
      });
      expect(op2.kind).toBe('committed');
      const op3 = await store.transact({ bills: [], account: { accountId: 'acc-1', generation: 3 } }, [], async (w) => {
        await modify(w, 'EmailAccount', 'acc-1', { generation: 4 });
      });
      expect(op3.kind).toBe('committed');
      expect((await store.transact({ bills: [], stampSequence: 7 }, [], async (w) => w.put('FreshnessStamp', fs2))).kind)
        .toBe('committed');
      expect((await store.transact({ bills: [], directoryVersion: 5 }, [], async (w) => w.put('DirectoryVersion', dv2))).kind)
        .toBe('committed');

      let ran = 0;
      const probe = async (w: StoreWriter): Promise<void> => {
        ran += 1;
        await w.put('PageCheckpoint', pc1);
      };

      const a = await store.transact(
        expecting({ B1: r1, B2: r2 }, { account: { accountId: 'acc-1', generation: 3 }, stampSequence: 7, directoryVersion: 5 }),
        [],
        probe,
      );
      expect(a).toEqual({ kind: 'email_changed', what: ['bill', 'generation', 'stamp', 'directory'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-1')).toBeUndefined();

      const currentB1 = await billRev(store, 'B1');
      const b = await store.transact(
        expecting({ B1: currentB1, B2: r2 }, { account: { accountId: 'acc-1', generation: 4 }, stampSequence: 7, directoryVersion: 5 }),
        [],
        probe,
      );
      expect(b).toEqual({ kind: 'email_changed', what: ['stamp', 'directory'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-1')).toBeUndefined();

      const op8 = await store.transact(expecting({ B2: r2 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 1 });
      });
      expect(op8.kind).toBe('committed');
      expect(await billRev(store, 'B2')).toBe(r2 + 1);

      const c = await store.transact(expecting({ B1: r1, B2: r2 }), [], probe);
      expect(c).toEqual({ kind: 'email_changed', what: ['bill'] });
      expect(ran).toBe(0);
      expect(await getRecord(store, 'PageCheckpoint', 'pc-1')).toBeUndefined();
    });

    // ----- S-09 to S-12: identity and atomicity ---------------------------------------------------

    it('[S-09] the same decision ID and digest answers already_applied before expectations; fn never runs', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const dec1 = decision(1, 'g1');

      const op1 = await store.transact(expecting({ B1: r1 }), [identity('dec-1', 'g1')], async (w) => {
        await w.put('Decision', dec1);
      });
      expect(committedRevisions(op1)['B1']).toBe(r1 + 1);

      let ran2 = 0;
      const op2 = await store.transact(expecting({ B1: r1 }), [identity('dec-1', 'g1')], async (w) => {
        ran2 += 1;
        await modify(w, 'Decision', 'dec-1', {});
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 9 });
      });
      expect(op2).toEqual({ kind: 'already_applied' });
      expect(ran2).toBe(0);

      let ran3 = 0;
      const op3 = await store.transact(expecting({ B1: await billRev(store, 'B1') }), [identity('dec-1', 'g1')], async (w) => {
        ran3 += 1;
        await modify(w, 'Decision', 'dec-1', {});
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 9 });
      });
      expect(op3).toEqual({ kind: 'already_applied' });
      expect(ran3).toBe(0);

      const seen = await store.read(async (r) => ({
        decisions: await r.list('Decision'),
        misses: (await r.get('BillEmailBinding', 'bind-1'))?.consecutiveMisses,
      }));
      expect(seen.misses).toBe(0);
      expect(seen.decisions.map((d) => d.id)).toEqual(['dec-1']);
      expect(seen.decisions[0]?.contentDigest).toBe('g1');
      const after = await revs(store);
      expect(after.bills['B1']).toBe(r1 + 1);
      expect(after.cycles).toEqual(base.cycles);
    });

    it("[S-10] the same decision ID with another digest answers email_changed ['identity'] alone; the stored digest is unchanged", async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');

      const op1 = await store.transact(expecting({ B1: r1 }), [identity('dec-1', 'g1')], async (w) => {
        await w.put('Decision', decision(1, 'g1'));
      });
      expect(op1.kind).toBe('committed');
      const r1a = await billRev(store, 'B1');
      expect(r1a).toBe(r1 + 1);

      let ran = 0;
      const op2 = await store.transact(expecting({ B1: r1a }), [identity('dec-1', 'g-other')], async (w) => {
        ran += 1;
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 3 });
      });
      expect(op2).toEqual({ kind: 'email_changed', what: ['identity'] });
      expect(ran).toBe(0);
      expect((await getRecord(store, 'BillEmailBinding', 'bind-1'))?.consecutiveMisses).toBe(0);

      const op2b = await store.transact(expecting({ B2: r2 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 1 });
      });
      expect(op2b.kind).toBe('committed');
      expect(await billRev(store, 'B2')).toBe(r2 + 1);

      const op3 = await store.transact(expecting({ B1: r1, B2: r2 }), [identity('dec-1', 'g-other')], async () => {
        ran += 1;
      });
      expect(op3).toEqual({ kind: 'email_changed', what: ['identity'] });
      expect(ran).toBe(0);

      const op4 = await store.transact(expecting({ B1: r1a }), [identity('dec-2', 'g1')], async (w) => {
        await w.put('Decision', decision(2, 'g1'));
      });
      expect(op4.kind).toBe('committed');
      expect(await getRecord(store, 'Decision', 'dec-2')).toBeDefined();
      expect(await billRev(store, 'B1')).toBe(r1a + 1);

      const seen = await store.read(async (r) => ({
        dec1: await r.get('Decision', 'dec-1'),
        dec2: await r.get('Decision', 'dec-2'),
        misses: (await r.get('BillEmailBinding', 'bind-1'))?.consecutiveMisses,
        b1: await billRevision(r, 'B1'),
        b2: await billRevision(r, 'B2'),
      }));
      expect(seen.dec1?.contentDigest).toBe('g1');
      expect(seen.dec2).toBeDefined();
      expect(seen.misses).toBe(0);
      expect(seen.b1).toBe(r1 + 2);
      expect(seen.b2).toBe(r2 + 1);
    });

    it("[S-11] identities are checked in C3's order: repeated ID throws, differing digest, all equal, half-present throws", async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');

      const op1 = await store.transact(expecting({ B1: r1 }), [identity('dec-1', 'g1'), identity('dec-3', 'g3')], async (w) => {
        await w.put('Decision', decision(1, 'g1'));
        await w.put('Decision', decision(3, 'g3'));
      });
      expect(op1.kind).toBe('committed');
      const r1a = await billRev(store, 'B1');

      let ran = 0;
      const fn = async (w: StoreWriter): Promise<void> => {
        ran += 1;
        await w.put('Decision', decision(2, 'g2'));
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 7 });
      };
      const unchanged = async (label: string, b1: number, dec2Present: boolean): Promise<void> => {
        const seen = await store.read(async (r) => ({
          misses: (await r.get('BillEmailBinding', 'bind-1'))?.consecutiveMisses,
          dec2: await r.get('Decision', 'dec-2'),
          b1: await billRevision(r, 'B1'),
        }));
        expect({ label, misses: seen.misses, dec2: seen.dec2 !== undefined, b1: seen.b1 })
          .toEqual({ label, misses: 0, dec2: dec2Present, b1 });
      };
      const run = (ids: CommitIdentity[]): Promise<Settled<TransactResult>> =>
        settle(store.transact(expecting({ B1: r1a }), ids, fn));

      // a: (1) a repeated ID throws, although (3) would also apply.
      expect((await run([identity('dec-1', 'g1'), identity('dec-1', 'g1')])).status).toBe('rejected');
      await unchanged('a', r1a, false);
      // b: (1).
      expect((await run([identity('dec-2', 'g2'), identity('dec-2', 'g2')])).status).toBe('rejected');
      await unchanged('b', r1a, false);
      // c: (3) all present with equal digests.
      expect(await run([identity('dec-1', 'g1'), identity('dec-3', 'g3')]))
        .toEqual({ status: 'fulfilled', value: { kind: 'already_applied' } });
      await unchanged('c', r1a, false);
      // d: (4) some present and equal, some absent, throws.
      expect((await run([identity('dec-1', 'g1'), identity('dec-2', 'g2')])).status).toBe('rejected');
      await unchanged('d', r1a, false);
      // e: (2) precedes (4).
      expect(await run([identity('dec-1', 'gX'), identity('dec-2', 'g2')]))
        .toEqual({ status: 'fulfilled', value: { kind: 'email_changed', what: ['identity'] } });
      await unchanged('e', r1a, false);
      // f: (2) precedes (3).
      expect(await run([identity('dec-1', 'g1'), identity('dec-3', 'gY')]))
        .toEqual({ status: 'fulfilled', value: { kind: 'email_changed', what: ['identity'] } });
      await unchanged('f', r1a, false);
      // g: (1) precedes (2).
      expect((await run([identity('dec-1', 'gX'), identity('dec-1', 'gX')])).status).toBe('rejected');
      await unchanged('g', r1a, false);
      expect(ran).toBe(0);

      // h: all absent; expectation current.
      const h = await store.transact(expecting({ B1: r1a }), [identity('dec-2', 'g2')], async (w) => {
        await w.put('Decision', decision(2, 'g2'));
      });
      expect(h.kind).toBe('committed');
      await unchanged('h', r1a + 1, true);

      // d again: now all present with equal digests, (3).
      const dAgain = await settle(store.transact(expecting({ B1: r1a }), [identity('dec-1', 'g1'), identity('dec-2', 'g2')], fn));
      expect(dAgain).toEqual({ status: 'fulfilled', value: { kind: 'already_applied' } });
      expect(ran).toBe(0);
      await unchanged('d again', r1a + 1, true);
    });

    it('[S-12] a throw inside fn commits nothing, rolls back ID counters and does not burn the decision identity', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');
      const D0 = await dump(store);
      const dec5 = decision(5, 'g5');
      const ids = [identity('dec-5', 'g5')];

      const allPuts = async (w: StoreWriter): Promise<string> => {
        const id1 = await w.newId('PaymentAttempt');
        await w.put('PaymentAttempt', { ...pa3, id: id1 });
        await w.put('Allocation', rec('Allocation', {
          id: await w.newId('Allocation'), billId: 'B1', attemptId: id1, occurrence: 'occ-B1-2', amountCents: 1000,
        }));
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 4 });
        await modify(w, 'CycleState', 'occ-B1-1', { expected: { amountCents: 7500, basis: 'statement', decisionId: null } });
        await w.put('Decision', dec5);
        return id1;
      };

      // Op 1: throw after one macrotask.
      const boom = new Error('boom');
      let id1 = '';
      const op1 = await settle(store.transact(expecting({ B1: r1, B2: r2 }), ids, async (w) => {
        id1 = await allPuts(w);
        await macrotask();
        throw boom;
      }));
      expect(op1.status).toBe('rejected');
      if (op1.status === 'rejected') expect(op1.reason).toBe(boom);

      // Op 2: nothing committed.
      expect(await dump(store)).toEqual(D0);
      expect(await revs(store)).toEqual(base);

      // Op 3: throw right after the first put; and a returned rejected promise after the puts.
      const early = new Error('early');
      const op3a = await settle(store.transact(expecting({ B1: r1, B2: r2 }), ids, async (w) => {
        const id = await w.newId('PaymentAttempt');
        await w.put('PaymentAttempt', { ...pa3, id });
        throw early;
      }));
      expect(op3a.status).toBe('rejected');
      if (op3a.status === 'rejected') expect(op3a.reason).toBe(early);
      expect(await dump(store)).toEqual(D0);

      const rejected = new Error('rejected');
      const op3b = await settle(store.transact(expecting({ B1: r1, B2: r2 }), ids, (w) =>
        allPuts(w).then(() => Promise.reject(rejected))));
      expect(op3b.status).toBe('rejected');
      if (op3b.status === 'rejected') expect(op3b.reason).toBe(rejected);
      expect(await dump(store)).toEqual(D0);

      // Op 4: the retry commits; the identity was not burnt and the counter was not advanced.
      let id1b = '';
      const op4 = await store.transact(expecting({ B1: r1, B2: r2 }), ids, async (w) => {
        id1b = await w.newId('PaymentAttempt');
        await w.put('PaymentAttempt', { ...pa3, id: id1b });
        await w.put('Decision', dec5);
      });
      expect(op4).toEqual({ kind: 'committed', emailRevisions: { B1: r1 + 1, B2: r2 } });
      expect(id1).not.toBe('');
      expect(id1b).toBe(id1);

      // Op 5: D0 plus pa-3 (under id1b), dec-5, B1's raise and the PaymentAttempt counter step.
      const D5 = await dump(store);
      const storedPa3 = D5.records.PaymentAttempt.find((p) => p['id'] === id1b);
      expect(storedPa3).toBeDefined();
      const { revision: _ignored, ...pa3Content } = storedPa3 ?? {};
      const { revision: _ignoredToo, ...pa3Expected } = { ...pa3, id: id1b };
      expect(pa3Content).toEqual(pa3Expected);
      expect(D5.records.Decision).toEqual([dec5]);
      expect(D5.records.BillEmailState.find((s) => s['billId'] === 'B1')?.['emailRevision']).toBe(r1 + 1);
      const d0Counter = D0.meta.idCounters.PaymentAttempt;
      const d5Counter = D5.meta.idCounters.PaymentAttempt;
      expect(typeof d5Counter).toBe('number');
      if (d0Counter !== undefined) expect(d5Counter).toBeGreaterThan(d0Counter);

      let rest = editDump(D5, 'PaymentAttempt', (p) => (p['id'] === id1b ? undefined : p));
      rest = editDump(rest, 'Decision', () => undefined);
      rest = editDump(rest, 'BillEmailState', (s) => (s['billId'] === 'B1' ? { ...s, emailRevision: r1 } : s));
      const { PaymentAttempt: _p5, ...otherCounters5 } = D5.meta.idCounters;
      const { PaymentAttempt: _p0, ...otherCounters0 } = D0.meta.idCounters;
      expect(otherCounters5).toEqual(otherCounters0);
      expect({ ...rest, meta: { ...rest.meta, idCounters: otherCounters5 } })
        .toEqual({ ...D0, meta: { ...D0.meta, idCounters: otherCounters0 } });
    });

    // ----- S-13 to S-16: the one queue --------------------------------------------------------------

    it('[S-13] two concurrent transact calls on different bills never interleave; both commit', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');
      const log: string[] = [];
      const gate1 = deferred();
      const started1 = deferred();

      const t1 = store.transact(expecting({ B1: r1 }), [], async (w) => {
        log.push('t1:start');
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
        started1.resolve();
        await gate1.promise;
        log.push('t1:mid');
        await w.put('PageCheckpoint', pc1);
        log.push('t1:end');
      });
      await started1.promise;
      const t2 = store.transact(expecting({ B2: r2 }), [], async (w) => {
        log.push('t2:start');
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 1 });
        log.push('t2:end');
      });

      await macrotasks(10);
      const logA = [...log];
      expect(logA).toEqual(['t1:start']);

      gate1.resolve();
      const [res1, res2] = await Promise.all([t1, t2]);
      expect(log).toEqual(['t1:start', 't1:mid', 't1:end', 't2:start', 't2:end']);
      expect(committedRevisions(res1)['B1']).toBe(r1 + 1);
      expect(committedRevisions(res2)['B2']).toBe(r2 + 1);

      const seen = await store.read(async (r) => ({
        b1: await billRevision(r, 'B1'),
        b2: await billRevision(r, 'B2'),
        m1: (await r.get('BillEmailBinding', 'bind-1'))?.consecutiveMisses,
        m2: (await r.get('BillEmailBinding', 'bind-2'))?.consecutiveMisses,
        pc1: await r.get('PageCheckpoint', 'pc-1'),
      }));
      expect(seen.m1).toBe(1);
      expect(seen.m2).toBe(1);
      expect(seen.pc1).toBeDefined();
      expect(seen.b1).toBe(r1 + 1);
      expect(seen.b2).toBe(r2 + 1);
    });

    it("[S-14] the second concurrent transaction on the same bill answers email_changed ['bill'] and its fn never runs", async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const log: string[] = [];
      const gate1 = deferred();
      const started1 = deferred();

      const t1 = store.transact(expecting({ B1: r1 }), [], async (w) => {
        log.push('t1:start');
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
        started1.resolve();
        await gate1.promise;
        log.push('t1:end');
      });
      await started1.promise;
      const t2 = store.transact(expecting({ B1: r1 }), [], async (w) => {
        log.push('t2:start');
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 2 });
      });

      await macrotasks(10);
      expect([...log]).toEqual(['t1:start']);

      gate1.resolve();
      const [res1, res2] = await Promise.all([t1, t2]);
      expect(res1).toEqual({ kind: 'committed', emailRevisions: { B1: r1 + 1 } });
      expect(res2).toEqual({ kind: 'email_changed', what: ['bill'] });
      expect(log).toEqual(['t1:start', 't1:end']);

      expect((await getRecord(store, 'BillEmailBinding', 'bind-1'))?.consecutiveMisses).toBe(1);
      expect(await billRev(store, 'B1')).toBe(r1 + 1);
    });

    it('[S-15] a read issued while a committing transaction is suspended waits and sees all of it, never a mix', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');
      const four = (r: StoreReader): Promise<[number | undefined, number | undefined, number, number]> =>
        (async () => [
          (await r.get('BillEmailBinding', 'bind-1'))?.consecutiveMisses,
          (await r.get('BillEmailBinding', 'bind-2'))?.consecutiveMisses,
          await billRevision(r, 'B1'),
          await billRevision(r, 'B2'),
        ])();

      expect(await store.read(four)).toEqual([0, 0, r1, r2]);

      const gate = deferred();
      const started = deferred();
      const t = store.transact(expecting({ B1: r1, B2: r2 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
        started.resolve();
        await gate.promise;
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 1 });
      });
      await started.promise;
      const read1 = tracked(store.read(four));

      await macrotasks(10);
      expect(read1.settled()).toBe(false);

      gate.resolve();
      const [tRes, r1Res] = await Promise.all([t, read1.promise]);
      expect(tRes).toEqual({ kind: 'committed', emailRevisions: { B1: r1 + 1, B2: r2 + 1 } });
      expect(r1Res).toEqual([1, 1, r1 + 1, r2 + 1]);

      expect(await store.read(four)).toEqual([1, 1, r1 + 1, r2 + 1]);
    });

    it('[S-16] a read issued while a transaction that then throws is suspended sees none of its writes', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');
      const cO11 = at(base.cycles, 'occ-B1-1');
      const snapshot = (r: StoreReader): Promise<unknown[]> =>
        (async () => {
          const cs = await r.get('CycleState', 'occ-B1-1');
          return [
            (await r.get('BillEmailBinding', 'bind-1'))?.consecutiveMisses,
            (await r.get('BillEmailBinding', 'bind-2'))?.consecutiveMisses,
            cs?.expected,
            await billRevision(r, 'B1'),
            await billRevision(r, 'B2'),
            cs?.cycleRevision,
          ];
        })();
      const untouched = [0, 0, undefined, r1, r2, cO11];

      const gate = deferred();
      const started = deferred();
      const t = settle(store.transact(expecting({ B1: r1, B2: r2 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
        await modify(w, 'CycleState', 'occ-B1-1', { expected: { amountCents: 7500, basis: 'statement', decisionId: null } });
        started.resolve();
        await gate.promise;
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 1 });
        throw new Error('boom');
      }));
      await started.promise;
      const read1 = store.read(snapshot);
      const read1b = store.read(snapshot);

      await macrotasks(10);
      gate.resolve();
      const [tRes, a, b] = await Promise.all([t, read1, read1b]);
      expect(tRes.status).toBe('rejected');
      expect(a).toEqual(untouched);
      expect(b).toEqual(untouched);

      const cs = await getRecord(store, 'CycleState', 'occ-B1-1');
      expect(cs !== undefined && Object.prototype.hasOwnProperty.call(cs, 'expected')).toBe(false);
      expect(await store.read(snapshot)).toEqual(untouched);
    });

    // ----- S-17 to S-19: identical writes, one occurrence, reads ------------------------------------

    it('[S-17] identical writes raise no revision; a changed record in the same commit raises only its own bill', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');
      const D0 = await dump(store);

      const op1 = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', {});
        await modify(w, 'CycleState', 'occ-B1-1', {});
        await modify(w, 'CycleState', 'occ-B1-2', {});
        await modify(w, 'PaymentAttempt', 'pa-1', {});
        await modify(w, 'Allocation', 'al-1', {});
        await modify(w, 'EmailAccount', 'acc-1', {});
      });
      expect(op1).toEqual({ kind: 'committed', emailRevisions: { B1: r1 } });
      expect(await dump(store)).toEqual(D0);
      expect(await revs(store)).toEqual(base);

      const op3 = await store.transact(expecting({ B1: r1, B2: r2 }), [], async (w) => {
        await modify(w, 'PaymentAttempt', 'pa-1', {});
        await modify(w, 'CycleState', 'occ-B1-1', {});
        await modify(w, 'BillEmailBinding', 'bind-2', { consecutiveMisses: 1 });
      });
      expect(op3).toEqual({ kind: 'committed', emailRevisions: { B1: r1, B2: r2 + 1 } });
      const after3 = await revs(store);
      expect(after3.bills).toEqual({ B1: r1, B2: r2 + 1, B3: at(base.bills, 'B3') });
      expect(after3.cycles['occ-B1-1']).toBe(at(base.cycles, 'occ-B1-1'));
      expect(after3.attempts['pa-1']).toBe(at(base.attempts, 'pa-1'));

      const op5 = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        const stored = await w.get('BillEmailBinding', 'bind-1');
        if (stored === undefined) throw new Error('test setup: bind-1 is not stored');
        await w.put('BillEmailBinding', { ...stored, consecutiveMisses: 1 });
        await w.put('BillEmailBinding', { ...stored, consecutiveMisses: 0 });
      });
      expect(op5).toEqual({ kind: 'committed', emailRevisions: { B1: r1 } });
      expect(await billRev(store, 'B1')).toBe(r1);

      let expected5 = editDump(D0, 'BillEmailBinding', (b) => (b['id'] === 'bind-2' ? { ...b, consecutiveMisses: 1 } : b));
      expected5 = editDump(expected5, 'BillEmailState', (s) => (s['billId'] === 'B2' ? { ...s, emailRevision: r2 + 1 } : s));
      expect(await dump(store)).toEqual(expected5);
    });

    it("[S-18] a change on one occurrence raises that occurrence's cycleRevision only", async () => {
      const { store, base } = await seeded();

      expect((await onBill(store, 'B1', async (w) => {
        await modify(w, 'CycleState', 'occ-B1-1', { expected: { amountCents: 7500, basis: 'statement', decisionId: null } });
      })).kind).toBe('committed');
      expect(await revs(store)).toEqual(raised(base, { bills: { B1: 1 }, cycles: { 'occ-B1-1': 1 } }));

      expect((await onBill(store, 'B1', async (w) => {
        await modify(w, 'PaymentAttempt', 'pa-2', { amountCents: 3000 });
      })).kind).toBe('committed');
      expect(await revs(store))
        .toEqual(raised(base, { bills: { B1: 2 }, cycles: { 'occ-B1-1': 1, 'occ-B1-2': 1 }, attempts: { 'pa-2': 1 } }));

      expect((await onBill(store, 'B1', async (w) => {
        await modify(w, 'PaymentAttempt', 'pa-1', { amountCents: 8000 });
      })).kind).toBe('committed');
      expect(await revs(store)).toEqual(raised(base, {
        bills: { B1: 3 }, cycles: { 'occ-B1-1': 2, 'occ-B1-2': 1 }, attempts: { 'pa-1': 1, 'pa-2': 1 },
      }));
    });

    it('[S-19] read leaves every record, revision and ID counter unchanged, concurrent or failing reads included (MN-39)', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');

      const fullRead = async (r: StoreReader): Promise<unknown> => {
        const all = await dumpWith(r);
        const byBill: Record<string, unknown> = {};
        for (const b of BILLS) {
          byBill[b] = {
            bindings: await r.list('BillEmailBinding', 'billId', b),
            cycles: await r.list('CycleState', 'billId', b),
            attempts: await r.list('PaymentAttempt', 'billId', b),
            allocations: await r.list('Allocation', 'billId', b),
            state: await r.get('BillEmailState', b),
          };
        }
        const gets = {
          accounts: [await r.get('EmailAccount', 'acc-1'), await r.get('EmailAccount', 'acc-2')],
          bindings: [await r.get('BillEmailBinding', 'bind-1'), await r.get('BillEmailBinding', 'bind-2'), await r.get('BillEmailBinding', 'bind-3')],
          cycles: await Promise.all(['occ-B1-1', 'occ-B1-2', 'occ-B1-3', 'occ-B2-1', 'occ-B3-1'].map((o) => r.get('CycleState', o))),
          attempts: [await r.get('PaymentAttempt', 'pa-1'), await r.get('PaymentAttempt', 'pa-2')],
          allocations: [await r.get('Allocation', 'al-1'), await r.get('Allocation', 'al-2')],
        };
        return {
          all, byBill, gets,
          byOccurrence: {
            allocations: await r.list('Allocation', 'occurrence', 'occ-B1-1'),
            cycles: await r.list('CycleState', 'occurrence', 'occ-B1-1'),
          },
          byAttempt: await r.list('Allocation', 'attemptId', 'pa-1'),
          meta: await r.meta(),
        };
      };

      const D0 = await store.read(fullRead);

      for (let i = 0; i < 20; i += 1) {
        await store.read(async (r) => {
          await r.get('PaymentAttempt', i % 2 === 0 ? 'pa-1' : 'pa-2');
          await r.list('CycleState', 'billId', BILLS[i % 3] ?? 'B1');
          await r.get('BillEmailState', 'B1');
          await r.meta();
        });
      }

      await Promise.all([0, 1, 2, 3, 4].map((i) => store.read(async (r) => {
        await r.list('Allocation', 'attemptId', i % 2 === 0 ? 'pa-1' : 'pa-2');
        await r.get('BillEmailBinding', 'bind-1');
        return r.list('PaymentAttempt');
      })));

      const failing = await settle(store.read(async (r) => {
        await r.get('BillEmailBinding', 'bind-1');
        await r.list('CycleState');
        throw new Error('boom');
      }));
      expect(failing.status).toBe('rejected');

      const missing = await store.read(async (r) => ({
        attempt: await r.get('PaymentAttempt', 'pa-missing'),
        state: await r.get('BillEmailState', 'B-missing'),
      }));
      expect(missing.attempt).toBeUndefined();
      expect(missing.state).toBeUndefined();

      const D1 = await store.read(fullRead);
      expect(D1).toEqual(D0);
      expect(await revs(store)).toEqual(base);

      const op7 = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', { consecutiveMisses: 1 });
      });
      expect(committedRevisions(op7)['B1']).toBe(r1 + 1);
    });

    // ----- S-20 to S-28: the C3a rows ---------------------------------------------------------------

    it('[S-20] a binding sender change raises the bill and every open occurrence of it', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');

      const res = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        await modify(w, 'BillEmailBinding', 'bind-1', {
          revision: 2, senderDomain: 'electric.example', signingDomains: ['electric.example'],
        });
      });
      expect(committedRevisions(res)['B1']).toBe(r1 + 1);
      expect(await revs(store)).toEqual(raised(base, { bills: { B1: 1 }, cycles: { 'occ-B1-1': 1, 'occ-B1-2': 1 } }));
      const bind = await getRecord(store, 'BillEmailBinding', 'bind-1');
      expect(bind?.revision).toBe(2);
      expect(bind?.senderDomain).toBe('electric.example');
    });

    it('[S-21] binding pause, settings and resume each raise the bill and every open occurrence', async () => {
      const { store, base } = await seeded();
      const steps: Partial<BillEmailBinding>[] = [
        { status: 'paused' }, { assumeAutopay: true }, { rangeIsWholeBill: true }, { status: 'active' },
      ];
      let n = 0;
      for (const patch of steps) {
        n += 1;
        const res = await onBill(store, 'B1', async (w) => {
          await modify(w, 'BillEmailBinding', 'bind-1', patch);
        });
        expect(res.kind).toBe('committed');
        const now = await revs(store);
        const want = raised(base, { bills: { B1: n }, cycles: { 'occ-B1-1': n, 'occ-B1-2': n } });
        expect({ op: n, bills: now.bills, cycles: now.cycles }).toEqual({ op: n, bills: want.bills, cycles: want.cycles });
      }
    });

    it('[S-22] other binding fields raise the bill only; lastMatchedAt alone raises nothing', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const step = async (op: number, patch: Partial<BillEmailBinding>, b1Delta: number): Promise<TransactResult> => {
        const res = await onBill(store, 'B1', async (w) => {
          await modify(w, 'BillEmailBinding', 'bind-1', patch);
        });
        expect(res.kind).toBe('committed');
        const now = await revs(store);
        const want = raised(base, { bills: { B1: b1Delta } });
        expect({ op, bills: now.bills, cycles: now.cycles }).toEqual({ op, bills: want.bills, cycles: want.cycles });
        return res;
      };

      await step(1, { offers: { assumeAutopay: 'offered', usualRange: 'unoffered' } }, 1);
      await step(2, { consecutiveMisses: 1 }, 2);
      await step(3, { statementSeen: true }, 3);
      await step(4, { probation: true }, 4);
      await step(5, { demotedCyclesLeft: 2 }, 5);
      const op6 = await step(6, { lastMatchedAt: '2026-12-05T10:00:00.000Z' }, 5);
      expect(op6).toEqual({ kind: 'committed', emailRevisions: { B1: r1 + 5 } });
      expect((await getRecord(store, 'BillEmailBinding', 'bind-1'))?.lastMatchedAt).toBe('2026-12-05T10:00:00.000Z');
      await step(7, { lastMatchedAt: '2026-12-05T11:00:00.000Z', consecutiveMisses: 0 }, 6);
      expect((await getRecord(store, 'BillEmailBinding', 'bind-1'))?.lastMatchedAt).toBe('2026-12-05T11:00:00.000Z');
    });

    it("[S-23] a PaymentAttempt change raises its bill, its allocated occurrences and its own revision; bookkeeping raises nothing", async () => {
      const { store } = await seeded();
      expect((await onBill(store, 'B1', async (w) => w.put('PaymentAttempt', pa3))).kind).toBe('committed');
      const base = await revs(store); // rb1, cO11..cO31, ra1, ra2, ra3

      const step = async (op: number, key: string, patch: Partial<PaymentAttempt>, d: Deltas): Promise<void> => {
        const res = await onBill(store, 'B1', async (w) => {
          await modify(w, 'PaymentAttempt', key, patch);
        });
        expect(res.kind).toBe('committed');
        expect({ op, revs: await revs(store) }).toEqual({ op, revs: raised(base, d) });
      };

      await step(1, 'pa-1', { amountCents: 8000 }, { bills: { B1: 1 }, cycles: { 'occ-B1-1': 1 }, attempts: { 'pa-1': 1 } });
      await step(2, 'pa-1', { linkedPaymentId: 'pay-host-1' }, { bills: { B1: 2 }, cycles: { 'occ-B1-1': 2 }, attempts: { 'pa-1': 2 } });
      const afterOp3: Deltas = {
        bills: { B1: 3 }, cycles: { 'occ-B1-1': 2, 'occ-B1-2': 1 }, attempts: { 'pa-1': 2, 'pa-2': 1 },
      };
      await step(3, 'pa-2', { lifecycle: 'failed', endedOn: '2026-12-05' }, afterOp3);
      await step(4, 'pa-1', { firstShownAt: '2026-12-05T12:00:00.000Z' }, afterOp3);
      expect((await getRecord(store, 'PaymentAttempt', 'pa-1'))?.firstShownAt).toBe('2026-12-05T12:00:00.000Z');
      await step(5, 'pa-1', { evidenceIds: [] }, afterOp3);
      expect((await getRecord(store, 'PaymentAttempt', 'pa-1'))?.evidenceIds).toEqual([]);
      await step(6, 'pa-3', { amountCents: 1200 }, {
        bills: { B1: 4 }, cycles: { 'occ-B1-1': 2, 'occ-B1-2': 1 }, attempts: { 'pa-1': 2, 'pa-2': 1, 'pa-3': 1 },
      });
    });

    it('[S-24] an allocation allocate, reverse, suspend and merge each raise the bill and its occurrence', async () => {
      const { store } = await seeded();
      expect((await onBill(store, 'B1', async (w) => w.put('PaymentAttempt', pa3))).kind).toBe('committed');
      const base = await revs(store);
      const check = async (op: number, d: Deltas): Promise<void> => {
        const now = await revs(store);
        const want = raised(base, d);
        expect({ op, bills: now.bills, cycles: now.cycles }).toEqual({ op, bills: want.bills, cycles: want.cycles });
      };

      let allocationId = '';
      expect((await onBill(store, 'B1', async (w) => {
        allocationId = await w.newId('Allocation');
        await w.put('Allocation', rec('Allocation', { id: allocationId, billId: 'B1', attemptId: 'pa-3', occurrence: 'occ-B1-2', amountCents: 1000 }));
      })).kind).toBe('committed');
      await check(1, { bills: { B1: 1 }, cycles: { 'occ-B1-2': 1 } });

      expect((await onBill(store, 'B1', async (w) => {
        await modify(w, 'Allocation', allocationId, { reversedAt: '2026-12-05T13:00:00.000Z' });
      })).kind).toBe('committed');
      await check(2, { bills: { B1: 2 }, cycles: { 'occ-B1-2': 2 } });

      expect((await onBill(store, 'B1', async (w) => {
        await modify(w, 'Allocation', 'al-1', { suspendedAt: '2026-12-05T13:05:00.000Z' });
      })).kind).toBe('committed');
      await check(3, { bills: { B1: 3 }, cycles: { 'occ-B1-1': 1, 'occ-B1-2': 2 } });

      expect((await onBill(store, 'B1', async (w) => {
        await modify(w, 'Allocation', 'al-2', { mergedAt: '2026-12-05T13:10:00.000Z' });
      })).kind).toBe('committed');
      await check(4, { bills: { B1: 4 }, cycles: { 'occ-B1-1': 1, 'occ-B1-2': 3 } });

      const readable = await store.read(async (r) => [
        await r.get('Allocation', allocationId), await r.get('Allocation', 'al-1'), await r.get('Allocation', 'al-2'),
      ]);
      expect(readable.every((a) => a !== undefined)).toBe(true);
    });

    it('[S-25] CycleState guarded fields raise bill and occurrence; dueDate and plan fields alone raise nothing', async () => {
      const { store, base } = await seeded();
      const check = async (op: number, d: Deltas): Promise<void> => {
        const now = await revs(store);
        const want = raised(base, d);
        expect({ op, bills: now.bills, cycles: now.cycles }).toEqual({ op, bills: want.bills, cycles: want.cycles });
      };
      const put = async (billId: string, occurrence: string, patch: Partial<CycleState>): Promise<void> => {
        const res = await onBill(store, billId, async (w) => {
          await modify(w, 'CycleState', occurrence, patch);
        });
        expect(res.kind).toBe('committed');
      };

      await put('B1', 'occ-B1-1', { expected: { amountCents: 7500, basis: 'statement', decisionId: null } });
      await check(1, { bills: { B1: 1 }, cycles: { 'occ-B1-1': 1 } });
      await put('B1', 'occ-B1-1', { holdEndsAt: '2026-12-12T00:00:00.000Z' });
      await check(2, { bills: { B1: 2 }, cycles: { 'occ-B1-1': 2 } });
      await put('B1', 'occ-B1-1', { dueDate: '2026-12-11' });
      await check(3, { bills: { B1: 2 }, cycles: { 'occ-B1-1': 2 } });
      expect((await getRecord(store, 'CycleState', 'occ-B1-1'))?.dueDate).toBe('2026-12-11');

      const before4 = await getRecord(store, 'CycleState', 'occ-B1-1');
      await put('B1', 'occ-B1-1', { planRevision: 1, planDigest: 'pd-1' });
      await check(4, { bills: { B1: 2 }, cycles: { 'occ-B1-1': 2 } });
      const after4 = await getRecord(store, 'CycleState', 'occ-B1-1');
      expect([after4?.planRevision, after4?.planDigest]).toEqual([before4?.planRevision, before4?.planDigest]);
      expect([after4?.planRevision, after4?.planDigest]).toEqual([0, '']);

      await put('B1', 'occ-B1-2', { closedBy: 'settled_per_statement' });
      await check(5, { bills: { B1: 3 }, cycles: { 'occ-B1-1': 2, 'occ-B1-2': 1 } });
      await put('B2', 'occ-B2-1', { displacedAt: '2026-12-05T14:00:00.000Z' });
      await check(6, { bills: { B1: 3, B2: 1 }, cycles: { 'occ-B1-1': 2, 'occ-B1-2': 1, 'occ-B2-1': 1 } });
      await put('B1', 'occ-B1-1', { dueDate: '2026-12-12', minimumDue: { amountCents: 3500, decisionId: null } });
      await check(7, { bills: { B1: 4, B2: 1 }, cycles: { 'occ-B1-1': 3, 'occ-B1-2': 1, 'occ-B2-1': 1 } });
    });

    it('[S-26] a pending manual payment raises bill and occurrence; an asks-only Decision the bill only; a money-changing one also its occurrence', async () => {
      const { store, base } = await seeded();
      const check = async (op: number, d: Deltas): Promise<void> => {
        const now = await revs(store);
        const want = raised(base, d);
        expect({ op, bills: now.bills, cycles: now.cycles }).toEqual({ op, bills: want.bills, cycles: want.cycles });
      };
      const pending = rec('PendingManualPayment', {
        operationId: 'op:dec-9', billId: 'B1', occurrence: 'occ-B1-1', amountCents: 7500, amountSource: 'user',
        countedEmailPayments: [], paidOn: '2026-12-05', paidAt: '2026-12-05T15:00:00.000Z', timeZone: 'America/New_York',
        settlementIntent: 'settled', expectedFingerprint: 'fp-1', state: 'saving', decisionId: 'dec-9',
      });

      expect((await onBill(store, 'B1', async (w) => w.put('PendingManualPayment', pending))).kind).toBe('committed');
      await check(1, { bills: { B1: 1 }, cycles: { 'occ-B1-1': 1 } });

      expect((await onBill(store, 'B1', async (w) => {
        await modify(w, 'PendingManualPayment', 'op:dec-9', { state: 'recorded', result: { paymentId: 'pay-host-1' } });
      })).kind).toBe('committed');
      await check(2, { bills: { B1: 2 }, cycles: { 'occ-B1-1': 2 } });

      const dec1 = decision(1, 'g1');
      const op3 = await store.transact(expecting({ B1: await billRev(store, 'B1') }), [identity('dec-1', 'g1')], async (w) => {
        await w.put('Decision', dec1);
      });
      expect(op3.kind).toBe('committed');
      await check(3, { bills: { B1: 3 }, cycles: { 'occ-B1-1': 2 } });

      const dec2 = decision(2, 'g2', { outcome: 'auto', result: 'applied' });
      const op4 = await store.transact(expecting({ B1: await billRev(store, 'B1') }), [identity('dec-2', 'g2')], async (w) => {
        await w.put('Decision', dec2);
      });
      expect(op4.kind).toBe('committed');
      await check(4, { bills: { B1: 4 }, cycles: { 'occ-B1-1': 3 } });

      const stored = await store.read(async (r) => [await r.get('Decision', 'dec-1'), await r.get('Decision', 'dec-2')]);
      expect(stored).toEqual([dec1, dec2]);
    });

    it('[S-27] EmailAccount.homeTimeZone raises every bill and open occurrence on that account only; generation raises nothing', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const r2 = at(base.bills, 'B2');
      const r3 = at(base.bills, 'B3');
      const check = async (op: number, d: Deltas): Promise<void> => {
        const now = await revs(store);
        const want = raised(base, d);
        expect({ op, bills: now.bills, cycles: now.cycles }).toEqual({ op, bills: want.bills, cycles: want.cycles });
      };
      const afterOp1: Deltas = { bills: { B1: 1, B2: 1 }, cycles: { 'occ-B1-1': 1, 'occ-B1-2': 1, 'occ-B2-1': 1 } };

      const op1 = await store.transact(expecting({ B1: r1, B2: r2 }), [], async (w) => {
        await modify(w, 'EmailAccount', 'acc-1', { homeTimeZone: 'America/Los_Angeles' });
      });
      expect(op1).toEqual({ kind: 'committed', emailRevisions: { B1: r1 + 1, B2: r2 + 1 } });
      await check(1, afterOp1);

      const op2 = await store.transact({ bills: [], account: { accountId: 'acc-1', generation: 3 } }, [], async (w) => {
        await modify(w, 'EmailAccount', 'acc-1', { generation: 4 });
      });
      expect(op2).toEqual({ kind: 'committed', emailRevisions: {} });
      await check(2, afterOp1);
      const acc = await getRecord(store, 'EmailAccount', 'acc-1');
      expect(acc?.generation).toBe(4);
      expect(acc?.homeTimeZone).toBe('America/Los_Angeles');

      const op3 = await store.transact(expecting({ B3: r3 }), [], async (w) => {
        await modify(w, 'EmailAccount', 'acc-2', { homeTimeZone: 'America/Denver' });
      });
      expect(op3).toEqual({ kind: 'committed', emailRevisions: { B3: r3 + 1 } });
      await check(3, {
        bills: { B1: 1, B2: 1, B3: 1 }, cycles: { 'occ-B1-1': 1, 'occ-B1-2': 1, 'occ-B2-1': 1, 'occ-B3-1': 1 },
      });
    });

    it('[S-28] evidence-side records, FreshnessStamp and DirectoryVersion written together raise nothing', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const observation = rec('Observation', {
        id: 'obs-1', accountId: 'acc-1', providerMessageId: 'pm-100', discoveredVia: { bindingId: 'bind-1', revision: 1 },
        location: 'inbox', copyKeys: { signatureValues: [] },
        verdict: {
          class: 'unsigned', reasonCodes: [], verifiedSigners: [], verifiedAt: '2026-12-05T08:00:00.000Z', verifierVersion: 'v-1',
        },
        parserVersion: 'p-1', sentAt: '2026-12-04T17:00:00.000Z', observedAt: '2026-12-05T08:00:00.000Z',
      });
      const claim = rec('Claim', {
        id: 'cl-1', observationId: 'obs-1', eventIndex: 0, eventKey: '0:received', interpretation: { bindingId: 'bind-1', revision: 1 },
        kind: 'received', amounts: [{ amountCents: 7500, currency: 'usd', meaning: 'paid', source: 'generic' }],
        effectiveDate: '2026-12-03', dateMeaning: 'payment', identifiers: [], plainTextAgrees: true,
      });
      const readLog = rec('ReadLogEntry', {
        id: 'rl-1', billId: 'B1', observationId: 'obs-1', reasonCode: 'rc-test', params: {}, at: '2026-12-05T08:01:00.000Z',
      });
      const check = rec('CompletedCheck', {
        id: 'cc-1', accountId: 'acc-1', generation: 3,
        senders: [{ bindingId: 'bind-1', revision: 1, from: '2026-11-05T00:00:00.000Z', through: '2026-12-05T00:00:00.000Z' }],
        historyFrom: '2026-11-05T00:00:00.000Z', historyTo: '2026-12-05T00:00:00.000Z', cutoffAt: '2026-12-04T23:59:00.000Z',
        clockSkewMs: 0, spamIncluded: false, allPagesFetched: true, gaps: [], bindingVersion: 'bv-1', rulesVersion: 'rules-test-1',
        completedAt: '2026-12-05T08:02:00.000Z',
      });
      const fingerprint = rec('EmailFingerprint', { keyedDigest: 'kd-1', rejected: false });

      const res = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        await w.put('Observation', observation);
        await w.put('Claim', claim);
        await w.put('ReadLogEntry', readLog);
        await w.put('CompletedCheck', check);
        await w.put('PageCheckpoint', pc1);
        await w.put('EmailFingerprint', fingerprint);
        await w.put('FreshnessStamp', fs1);
        await w.put('DirectoryVersion', dv1);
      });
      expect(res).toEqual({ kind: 'committed', emailRevisions: { B1: r1 } });
      expect(await revs(store)).toEqual(base);

      const stored = await store.read(async (r) => [
        await r.get('Observation', 'obs-1'), await r.get('Claim', 'cl-1'), await r.get('ReadLogEntry', 'rl-1'),
        await r.get('CompletedCheck', 'cc-1'), await r.get('PageCheckpoint', 'pc-1'), await r.get('EmailFingerprint', 'kd-1'),
        await r.get('FreshnessStamp', 'fs-1'), await r.get('DirectoryVersion', 'dv-1'),
      ]);
      expect(stored).toEqual([observation, claim, readLog, check, pc1, fingerprint, fs1, dv1]);
    });

    // ----- S-29: newId and the blind put ------------------------------------------------------------

    it('[S-29] newId gives distinct, increasing IDs per kind; a blind put over a stored record throws and writes nothing', async () => {
      const { store, base } = await seeded();
      const r1 = at(base.bills, 'B1');
      const cO11 = at(base.cycles, 'occ-B1-1');
      const cO12 = at(base.cycles, 'occ-B1-2');
      const ra1 = at(base.attempts, 'pa-1');

      let a = '';
      let b = '';
      let c = '';
      const op1 = await store.transact(expecting({ B1: r1 }), [], async (w) => {
        a = await w.newId('PaymentAttempt');
        b = await w.newId('PaymentAttempt');
        c = await w.newId('Allocation');
        await w.put('PaymentAttempt', { ...pa3, id: a });
        await w.put('Allocation', rec('Allocation', { id: c, billId: 'B1', attemptId: a, occurrence: 'occ-B1-2', amountCents: 1000 }));
      });
      expect(op1.kind).toBe('committed');
      const attemptPrefix = `${INSTALLATION_ID}:PaymentAttempt:`;
      const allocationPrefix = `${INSTALLATION_ID}:Allocation:`;
      expect(a.startsWith(attemptPrefix)).toBe(true);
      expect(b.startsWith(attemptPrefix)).toBe(true);
      expect(c.startsWith(allocationPrefix)).toBe(true);
      expect(a).not.toBe(b);
      expect(Number(b.slice(attemptPrefix.length))).toBeGreaterThan(Number(a.slice(attemptPrefix.length)));
      const after1 = await store.read(async (r) => ({
        attempt: await r.get('PaymentAttempt', a),
        allocation: await r.get('Allocation', c),
        b1: await billRevision(r, 'B1'),
        cO12: (await r.get('CycleState', 'occ-B1-2'))?.cycleRevision,
      }));
      expect(after1.attempt).toBeDefined();
      expect(after1.allocation).toBeDefined();
      expect(after1.b1).toBe(r1 + 1);
      expect(after1.cO12).toBe(cO12 + 1);

      const state = async (): Promise<{ amount: number | undefined; b1: number; cO11: number | undefined; ra1: number | undefined }> =>
        store.read(async (r) => {
          const p = await r.get('PaymentAttempt', 'pa-1');
          return {
            amount: p?.amountCents, b1: await billRevision(r, 'B1'),
            cO11: (await r.get('CycleState', 'occ-B1-1'))?.cycleRevision, ra1: p?.revision,
          };
        });

      const blind = await settle(onBill(store, 'B1', async (w) => {
        await w.put('PaymentAttempt', { ...pa1, amountCents: 9999 });
      }));
      expect(blind.status).toBe('rejected');
      expect(await state()).toEqual({ amount: 7500, b1: r1 + 1, cO11, ra1 });

      const control = await onBill(store, 'B1', async (w) => {
        await modify(w, 'PaymentAttempt', 'pa-1', { amountCents: 9999 });
      });
      expect(control.kind).toBe('committed');
      expect(await state()).toEqual({ amount: 9999, b1: r1 + 2, cO11: cO11 + 1, ra1: ra1 + 1 });
    });
  });
  describeBackendContract(name, open);
}

/**
 * Store behaviour that depends on the backend and that no scenario pins (S2 review cycle 4): index
 * matching, the working set overlaid on index lookups, and store meta round-tripping through storage.
 * Every store reruns it, so the SQLite store (S7) is held to what the memory store does.
 */
function describeBackendContract(name: string, open: StoreFactory): void {
  describe('[' + name + '-store] describeEmailStore: backend contract', () => {
    const T = '2026-11-25T12:00:00.000Z';
    const mk = (): Promise<EmailStore> => open({ installationId: 'inst-c', random: seededRandom(11), finalize: noopFinalizer });
    const alloc = (id: string, occurrence: string, extra: Partial<RecordOf<'Allocation'>> = {}): RecordOf<'Allocation'> =>
      ({ id, billId: 'B1', attemptId: 'pa', occurrence, amountCents: 100, ...extra }) as RecordOf<'Allocation'>;
    const cyc = (occurrence: string): RecordOf<'CycleState'> => ({
      occurrence, billId: 'B1', dueDate: '2026-12-01', closedRedacted: false, cycleRevision: 0, planRevision: 0, planDigest: '',
    });
    const attemptRec: RecordOf<'PaymentAttempt'> = {
      id: 'pa', billId: 'B1', revision: 0, bindingRevision: 1, amountCents: 100, effectiveDate: '2026-11-25', source: 'reported',
      lifecycle: 'accepted', evidenceIds: [],
    };
    const ok = async (store: EmailStore, fn: (w: StoreWriter) => Promise<void>): Promise<void> => {
      expect((await store.transact({ bills: [] }, [], fn)).kind).toBe('committed');
    };

    it('[contract] index matching is strict: an absent field never matches null, a boolean never a number', async () => {
      const store = await mk();
      await ok(store, async (w) => {
        await w.put('CycleState', cyc('o1'));
        await w.put('PaymentAttempt', attemptRec);
        await w.put('Allocation', alloc('a1', 'o1'));
        await w.put('Allocation', alloc('a2', 'o1', { reversedAt: T }));
        await w.put('Card', {
          id: 'c1', kind: 'ask', decisionId: 'd', decisionRevision: 1, billIds: ['B1'], occurrences: ['o1'], cycleRevisions: {},
          hostFingerprints: {}, actions: [], state: 'open', wording: { reasonCode: 'r', params: {} },
        });
        await w.put('EmailFingerprint', { keyedDigest: 'k1', rejected: true });
      });
      await store.read(async (r) => {
        expect((await r.list('Allocation', 'reversedAt', null)).map((a) => a.id)).toEqual([]);
        expect((await r.list('Allocation', 'reversedAt', T)).map((a) => a.id)).toEqual(['a2']);
        expect((await r.list('EmailFingerprint', 'rejected', true)).length).toBe(1);
        expect((await r.list('EmailFingerprint', 'rejected', 1)).length).toBe(0);
        expect((await r.list('Card', 'wording.reasonCode', 'r')).length).toBe(1);
      });
      await store.close();
    });

    it('[contract] a writer index lookup sees its own uncommitted writes, moves and removals', async () => {
      const store = await mk();
      await ok(store, async (w) => {
        await w.put('CycleState', cyc('o1'));
        await w.put('CycleState', cyc('o2'));
        await w.put('PaymentAttempt', attemptRec);
        await w.put('Allocation', alloc('a1', 'o1'));
        await w.put('Allocation', alloc('a2', 'o1'));
      });
      await ok(store, async (w) => {
        const a1 = (await w.get('Allocation', 'a1')) as RecordOf<'Allocation'>;
        await w.put('Allocation', { ...a1, occurrence: 'o2' });
        await w.get('Allocation', 'a2');
        await w.remove('Allocation', 'a2');
        await w.put('Allocation', alloc('a3', 'o1'));
        expect((await w.list('Allocation', 'occurrence', 'o1')).map((a) => a.id)).toEqual(['a3']);
        expect((await w.list('Allocation', 'occurrence', 'o2')).map((a) => a.id)).toEqual(['a1']);
      });
      await store.read(async (r) => {
        expect((await r.list('Allocation', 'occurrence', 'o1')).map((a) => a.id)).toEqual(['a3']);
      });
      await store.close();
    });

    it('[contract] store meta and records survive closing and reopening the same storage', async () => {
      const storage = `reopen-${name}`;
      const first = await open({ installationId: 'inst-r', random: seededRandom(5), finalize: noopFinalizer, storage });
      let firstId = '';
      await ok(first, async (w) => {
        await w.put('CycleState', cyc('o1'));
        firstId = await w.newId('Card');
        await w.nextEventSeq();
        await w.raiseStoreEpoch();
      });
      await ok(first, async (w) => {
        await w.get('CycleState', 'o1');
        await w.remove('CycleState', 'o1');
      });
      const before = await first.read(async (r) => r.meta());
      await first.close();
      // A different installation ID and seed: what was stored must win over a fresh start.
      const second = await open({ installationId: 'inst-other', random: seededRandom(99), finalize: noopFinalizer, storage });
      const after = await second.read(async (r) => r.meta());
      expect(after).toEqual(before);
      let nextId = '';
      await ok(second, async (w) => {
        nextId = await w.newId('Card');
        expect(await w.nextEventSeq()).toBe(2);
        await w.put('CycleState', cyc('o1'));
      });
      expect(firstId).toBe('inst-r:Card:1');
      expect(nextId).toBe('inst-r:Card:2');
      expect((await second.read(async (r) => r.get('CycleState', 'o1')))?.cycleRevision).toBe(2);
      await second.close();
    });

    it('[contract] the event sequence, store epoch and cycle floors persist through storage', async () => {
      const store = await mk();
      await ok(store, async (w) => {
        await w.put('CycleState', cyc('o1'));
        await w.nextEventSeq();
        await w.raiseStoreEpoch();
      });
      await ok(store, async (w) => {
        await w.get('CycleState', 'o1');
        await w.remove('CycleState', 'o1');
      });
      const meta = await store.read(async (r) => r.meta());
      expect(meta.eventSeq).toBe(1);
      expect(meta.storeEpoch).toBe(1);
      expect(meta.cycleFloors).toEqual({ o1: { cycleRevision: 1, planRevision: 0 } });
      await ok(store, async (w) => w.put('CycleState', cyc('o1')));
      expect((await store.read(async (r) => r.get('CycleState', 'o1')))?.cycleRevision).toBe(2);
      await store.close();
    });
  });
}

