// Instants as text, without Date. The module accepts any ISO 8601 UTC instant ending in 'Z'
// with an optional fraction of up to 3 digits, and writes the one canonical form
// 'YYYY-MM-DDTHH:MM:SS.sssZ' (what Date.prototype.toISOString writes), so instants the module
// wrote compare lexically in time order (C1 Conventions).

import { civilFromDays, daysFromCivil, parseCivilDate } from './civilDate';
import type { Instant } from './types';

const INSTANT = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?Z$/;
const CANONICAL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const MS_PER_DAY = 86_400_000;

/** Milliseconds since 1970-01-01T00:00:00Z, or null when the text is not an accepted instant. */
export function parseInstant(value: string): number | null {
  const m = INSTANT.exec(value);
  if (m === null) return null;
  const date = parseCivilDate(m[1] as string);
  if (date === null) return null;
  const hour = Number(m[2]);
  const minute = Number(m[3]);
  const second = Number(m[4]);
  if (hour > 23 || minute > 59 || second > 59) return null;
  const fraction = m[5] === undefined ? 0 : Number((m[5] + '00').slice(0, 3));
  return (
    daysFromCivil(date.year, date.month, date.day) * MS_PER_DAY +
    ((hour * 60 + minute) * 60 + second) * 1000 +
    fraction
  );
}

export function isInstant(value: unknown): value is Instant {
  return typeof value === 'string' && parseInstant(value) !== null;
}

/** True when the text is an instant in the canonical form the module writes. */
export function isCanonicalInstant(value: unknown): value is Instant {
  return typeof value === 'string' && CANONICAL.test(value) && parseInstant(value) !== null;
}

/** Parses an instant or throws a RangeError (a programming error: callers validate input). */
export function instantToMs(value: Instant): number {
  const ms = parseInstant(value);
  if (ms === null) throw new RangeError(`not an ISO 8601 UTC instant ending in Z: ${JSON.stringify(value)}`);
  return ms;
}

function pad(n: number, width: number): string {
  return String(n).padStart(width, '0');
}

/** The canonical text of an instant given in milliseconds since the epoch (years 0001..9999). */
export function instantFromMs(ms: number): Instant {
  if (!Number.isSafeInteger(ms)) throw new RangeError(`instant milliseconds must be a safe integer: ${ms}`);
  const days = Math.floor(ms / MS_PER_DAY);
  let rest = ms - days * MS_PER_DAY;
  const { year, month, day } = civilFromDays(days);
  if (year < 1 || year > 9999) throw new RangeError(`instant out of range: ${ms}`);
  const hour = Math.floor(rest / 3_600_000);
  rest -= hour * 3_600_000;
  const minute = Math.floor(rest / 60_000);
  rest -= minute * 60_000;
  const second = Math.floor(rest / 1000);
  const milli = rest - second * 1000;
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}T${pad(hour, 2)}:${pad(minute, 2)}:${pad(second, 2)}.${pad(milli, 3)}Z`;
}

/** Rewrites any accepted instant in the canonical form. */
export function canonicalInstant(value: Instant): Instant {
  return instantFromMs(instantToMs(value));
}

/** Compares two instants by time (not by text): negative, zero or positive. */
export function compareInstants(a: Instant, b: Instant): number {
  return instantToMs(a) - instantToMs(b);
}
