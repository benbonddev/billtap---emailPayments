// The write-effect table (C3a, DD-23): what each content change raises. Shared by every store, so
// the memory and SQLite stores raise exactly the same revisions.

import type { BillId, OccurrenceKey } from '../core/types';
import type { RecordKind, RecordOf } from '../records/records';
import type { IndexValue } from './port';

/** One record's change in a commit: absent `before` is a creation, absent `after` a removal. */
export interface RecordChange<K extends RecordKind = RecordKind> {
  readonly kind: K;
  readonly key: string;
  readonly before: RecordOf<K> | undefined;
  readonly after: RecordOf<K> | undefined;
}

/** The commit's records as they will be after it, for the lookups a write effect needs. */
export interface EffectView {
  list<K extends RecordKind>(kind: K, field: string, value: IndexValue): Promise<RecordOf<K>[]>;
}

export interface Raises {
  readonly bills: Set<BillId>;
  /** Occurrences raised by name: their `CycleState` must exist (S2 choice 9). */
  readonly occurrences: Set<OccurrenceKey>;
  /** Occurrences raised only because a record of theirs was removed: raised if their `CycleState` remains. */
  readonly removedOccurrences: Set<OccurrenceKey>;
  /** Bills every open occurrence of which is raised. */
  readonly openOccurrencesOf: Set<BillId>;
  readonly attempts: Set<string>;
  readonly bindingSettingsBills: Set<BillId>;
}

/** Fields the store manages; a writer's value for them is replaced and never counts as a change. */
export const MANAGED_FIELDS: Partial<Record<RecordKind, readonly string[]>> = {
  CycleState: ['cycleRevision', 'planRevision', 'planDigest'],
  PaymentAttempt: ['revision'],
};

/** Fields whose change alone raises nothing (bookkeeping, C3a). */
const BOOKKEEPING: Partial<Record<RecordKind, readonly string[]>> = {
  BillEmailBinding: ['lastMatchedAt'],
  PaymentAttempt: ['firstShownAt', 'evidenceIds'],
  CycleState: ['dueDate'],
};

/** Money-changing results: a decision that changes money, a hold or a closure (S2 choice 10). */
export const MONEY_RESULTS = new Set(['applied', 'held', 'resolved_by_user']);

/** The names of the top-level fields whose values differ (by JSON value), ignoring managed fields. */
export function changedFields(kind: RecordKind, before: object | undefined, after: object | undefined): Set<string> {
  const managed = new Set(MANAGED_FIELDS[kind] ?? []);
  const a = (before ?? {}) as Record<string, unknown>;
  const b = (after ?? {}) as Record<string, unknown>;
  const out = new Set<string>();
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (managed.has(k)) continue;
    if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) out.add(k);
  }
  return out;
}

/** Evidence links count as bookkeeping only when they are stripped (C3a), not when evidence is added. */
const addsEvidence = (before: object | undefined, after: object | undefined): boolean => {
  const was = new Set(((before ?? {}) as { evidenceIds?: string[] }).evidenceIds ?? []);
  return (((after ?? {}) as { evidenceIds?: string[] }).evidenceIds ?? []).some((id) => !was.has(id));
};

const onlyBookkeeping = (kind: RecordKind, fields: Set<string>): boolean => {
  const bookkeeping = new Set(BOOKKEEPING[kind] ?? []);
  return [...fields].every((f) => bookkeeping.has(f));
};

/** What one commit's content changes raise, by C3a. Identical writes must already be dropped. */
export async function raisesOf(changes: readonly RecordChange[], view: EffectView): Promise<Raises> {
  const r: Raises = {
    bills: new Set(), occurrences: new Set(), removedOccurrences: new Set(), openOccurrencesOf: new Set(), attempts: new Set(),
    bindingSettingsBills: new Set(),
  };
  for (const change of changes) {
    const created = change.before === undefined;
    const removed = change.after === undefined;
    const fields = changedFields(change.kind, change.before, change.after);
    const sides = [change.before, change.after].filter((x) => x !== undefined) as Record<string, unknown>[];
    // A removal's occurrence is raised only if its cycle remains (a removal never requires one).
    const occurrences = removed ? r.removedOccurrences : r.occurrences;
    const each = (field: string, add: (v: string) => void): void => {
      for (const side of sides) {
        const v = side[field];
        if (typeof v === 'string') add(v);
      }
    };
    switch (change.kind) {
      case 'BillEmailBinding': {
        if (!created && !removed && onlyBookkeeping('BillEmailBinding', fields)) break;
        each('billId', (b) => r.bills.add(b));
        const guardingCycles = created || removed ||
          // The sender (its revision or any field that names it), its pause and its settings.
          ['revision', 'billId', 'senderDomain', 'signingDomains', 'kind', 'accountId', 'status', 'assumeAutopay', 'rangeIsWholeBill']
            .some((f) => fields.has(f));
        if (guardingCycles) {
          each('billId', (b) => {
            r.openOccurrencesOf.add(b);
            r.bindingSettingsBills.add(b);
          });
        }
        break;
      }
      case 'PaymentAttempt': {
        if (!created && !removed && onlyBookkeeping('PaymentAttempt', fields) && !addsEvidence(change.before, change.after)) break;
        each('billId', (b) => r.bills.add(b));
        if (!removed) r.attempts.add(change.key);
        for (const allocation of await view.list('Allocation', 'attemptId', change.key)) occurrences.add(allocation.occurrence);
        break;
      }
      case 'Allocation':
        each('billId', (b) => r.bills.add(b));
        each('occurrence', (o) => occurrences.add(o));
        break;
      case 'Overlay':
        // C3a also raises "the occurrence of its user payment"; an Overlay names none in C2, so S2
        // raises its bill only and S6 adds the occurrence when it builds overlays (S2 choice 10).
        each('billId', (b) => r.bills.add(b));
        break;
      case 'CycleState':
        if (!created && !removed && onlyBookkeeping('CycleState', fields)) break;
        each('billId', (b) => r.bills.add(b));
        if (!removed) r.occurrences.add(change.key);
        break;
      case 'PendingManualPayment':
        each('billId', (b) => r.bills.add(b));
        each('occurrence', (o) => occurrences.add(o));
        break;
      case 'Decision': {
        each('billId', (b) => r.bills.add(b));
        for (const side of sides) {
          if (MONEY_RESULTS.has(side.result as string) && typeof side.occurrence === 'string') occurrences.add(side.occurrence);
        }
        break;
      }
      case 'Card':
        for (const side of sides) for (const b of side.billIds as string[]) r.bills.add(b);
        break;
      case 'EmailAccount': {
        if (created || removed || !fields.has('homeTimeZone')) break;
        for (const binding of await view.list('BillEmailBinding', 'accountId', change.key)) {
          r.bills.add(binding.billId);
          r.openOccurrencesOf.add(binding.billId);
        }
        break;
      }
      case 'BillEmailState':
        throw new Error('BillEmailState is written by the store only');
      default:
        // Observation, Claim, ProcessedMessage, ReadLogEntry, MonitoringEvent, CompletedCheck,
        // PageCheckpoint, DkimKeyCache, EmailFingerprint, DisconnectOperation, FreshnessStamp and
        // DirectoryVersion raise nothing (C3a; the last two move their own guards).
        break;
    }
  }
  return r;
}
