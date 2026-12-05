// Core value types and ports (C1). Names and shapes are the module's binding interface.

/** A safe integer of whole US cents; money is never fractional. */
export type Cents = number;
/** A civil date, 'YYYY-MM-DD', compared lexically. */
export type CivilDate = string;
/**
 * An instant, ISO 8601 UTC ending in 'Z'. The module writes every instant in the one canonical
 * form 'YYYY-MM-DDTHH:MM:SS.sssZ' (see `time.ts`), so instants it wrote compare lexically.
 */
export type Instant = string;
/** An IANA time zone name, e.g. 'America/New_York'. */
export type IanaZone = string;
export type BillId = string;
/** A payment the user entered in BillTap. */
export type PaymentId = string;
/** BillTap's opaque occurrence identifier, stored as-is (P-1). */
export type OccurrenceKey = string;
/** An email PaymentAttempt id. */
export type EmailPaymentRef = string;
/** A Card record id (DD-13). */
export type CardToken = string;

/** Anchored time (DD-15): the instant a decision is judged at, and where it came from. */
export interface AnchoredInstant {
  readonly at: Instant;
  readonly source: 'google_date' | 'none';
  /** Device clock minus anchored time, in milliseconds; 0 when source is 'none'. */
  readonly skewMs: number;
}

/** Device time only: run budgets and local-notification times (DD-05). */
export interface Clock {
  now(): Instant;
  monotonicMs(): number;
}

/** Instant to civil date and back in an IANA zone (DD-05; P-6). */
export interface ZoneCalendar {
  civilDate(at: Instant, zone: IanaZone): CivilDate;
  /** The instant of a wall-clock minute of a civil date in a zone; noon is minute 720. */
  instantAt(date: CivilDate, minuteOfDay: number, zone: IanaZone): Instant;
  isValidZone(zone: IanaZone): boolean;
}

/** Device-only secrets: survive app restarts, not reinstalls (DD-19). */
export interface SecretStore {
  /** 32 bytes. */
  fingerprintKey(): Promise<Uint8Array>;
  /** The store's ID prefix (06 "Fixed identity"). */
  installationId(): Promise<string>;
}
