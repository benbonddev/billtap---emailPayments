// The email store port (C3). Every store operation, reads included, runs through one queue (DD-17).

import type { BillId, OccurrenceKey } from '../core/types';
import type { RecordKind, RecordOf, StoreMeta } from '../records/records';

export interface StoreExpectation {
  readonly bills: readonly { readonly billId: BillId; readonly emailRevision: number }[];
  readonly account?: { readonly accountId: string; readonly generation: number };
  readonly stampSequence?: number;
  readonly directoryVersion?: number;
}

export interface CommitIdentity {
  readonly decisionId: string;
  readonly contentDigest: string;
}

export type ChangedGuard = 'bill' | 'generation' | 'stamp' | 'directory' | 'identity';

export type TransactResult =
  | { readonly kind: 'committed'; readonly emailRevisions: Readonly<Record<BillId, number>> }
  | { readonly kind: 'already_applied' }
  | { readonly kind: 'email_changed'; readonly what: readonly ChangedGuard[] };

/**
 * A value a store index can match: a top-level field, or a dotted path such as `subject.occurrence`.
 * Matching is strict equality of JSON values: the type must match (`true` never matches `1`), and an
 * absent field never matches `null`. Every store backend keeps this rule.
 */
export type IndexValue = string | number | boolean | null;

export interface StoreReader {
  /** The record stored under this key (its `id`, or its C2 key), or `undefined`. */
  get<K extends RecordKind>(kind: K, key: string): Promise<RecordOf<K> | undefined>;
  /** Every record of the kind, or those whose field (or dotted path) equals the value; in key order. */
  list<K extends RecordKind>(kind: K, field?: string, value?: IndexValue): Promise<RecordOf<K>[]>;
  meta(): Promise<StoreMeta>;
}

export interface StoreWriter extends StoreReader {
  /**
   * Writes a record. A record already stored must have been read (or written) in this transaction
   * first; otherwise `put` throws (C3). Store-managed fields (`emailRevision`, `cycleRevision`,
   * `planRevision`, `planDigest`, `PaymentAttempt.revision`) keep the store's values.
   */
  put<K extends RecordKind>(kind: K, record: RecordOf<K>): Promise<void>;
  remove(kind: RecordKind, key: string): Promise<void>;
  /** `${installationId}:${kind}:${counter}` from `StoreMeta.idCounters`. */
  newId(kind: RecordKind): Promise<string>;
  /** The next monitoring sequence number (DD-48); never lowered, never reused. */
  nextEventSeq(): Promise<number>;
  /** Raises `storeEpoch` and with it the identity salt (FEAT-002's data controls). */
  raiseStoreEpoch(): Promise<void>;
}

/** What a commit raised, for the finalizer (C3 "Finalizer"). */
export interface RaisedRevisions {
  /** Bills whose `emailRevision` rose, with the new value. */
  readonly bills: Readonly<Record<BillId, number>>;
  /** Occurrences whose `cycleRevision` rose, with the new value. */
  readonly occurrences: Readonly<Record<OccurrenceKey, number>>;
  /** Payment attempts whose `revision` rose, with the new value. */
  readonly attempts: Readonly<Record<string, number>>;
  /** Bills whose binding's sender, pause or settings changed. */
  readonly bindingSettingsBills: readonly BillId[];
  /** Every record the commit changed (identical writes dropped), so the finalizer can stamp the cards written. */
  readonly changed: readonly { readonly kind: RecordKind; readonly key: string }[];
}

/**
 * Runs inside every transaction after the revisions are raised and before the commit (DD-23). Its
 * writes carry no write effects of their own: it alone sets `planRevision`, `planDigest` and card
 * stamps, from the revisions already raised.
 */
export type Finalizer = (w: StoreWriter, raised: RaisedRevisions) => Promise<void>;

/**
 * Every operation runs in one queue, so a `read` or `transact` called from inside another operation's
 * callback (or the finalizer) waits for that operation to finish and never runs: never call the store
 * from inside a store callback.
 */
export interface EmailStore {
  read<T>(fn: (r: StoreReader) => Promise<T>): Promise<T>;
  transact(
    expected: StoreExpectation,
    identities: readonly CommitIdentity[],
    fn: (w: StoreWriter) => Promise<void>,
  ): Promise<TransactResult>;
  close(): Promise<void>;
}

export type SqlValue = string | number | bigint | Uint8Array | null;

/** The SQL driver port (C3): async, so an encrypted op-sqlite adapter (H-08) fits it. */
export interface SqlDriver {
  exec(sql: string, params?: readonly SqlValue[]): Promise<void>;
  all<R>(sql: string, params?: readonly SqlValue[]): Promise<R[]>;
  transaction<T>(fn: (tx: SqlDriver) => Promise<T>): Promise<T>;
}
