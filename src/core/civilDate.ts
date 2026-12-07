// Pure civil-date arithmetic on 'YYYY-MM-DD' strings, without Date (no ambient time, and no
// dependence on the device zone). Day numbers count days since 1970-01-01 (day 0, a Thursday).

import type { CivilDate } from './types';

const CIVIL_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface CivilParts {
  readonly year: number;
  readonly month: number; // 1..12
  readonly day: number; // 1..31
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

/** Parses a civil date, or returns null when it is not a real 'YYYY-MM-DD' date (years 0001..9999). */
export function parseCivilDate(value: string): CivilParts | null {
  const m = CIVIL_DATE.exec(value);
  if (m === null) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function isCivilDate(value: unknown): value is CivilDate {
  return typeof value === 'string' && parseCivilDate(value) !== null;
}

/** Parses a civil date or throws a RangeError (a programming error: callers validate input). */
export function requireCivilDate(value: string): CivilParts {
  const parts = parseCivilDate(value);
  if (parts === null) throw new RangeError(`not a civil date (YYYY-MM-DD): ${JSON.stringify(value)}`);
  return parts;
}

function pad(n: number, width: number): string {
  return String(n).padStart(width, '0');
}

export function formatCivilDate(year: number, month: number, day: number): CivilDate {
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

/** Days since 1970-01-01 for a proleptic Gregorian date (H. Hinnant's days_from_civil). */
export function daysFromCivil(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const mp = (month + 9) % 12; // March = 0
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/** The civil date of a day number (H. Hinnant's civil_from_days). */
export function civilFromDays(days: number): CivilParts {
  const z = days + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + (month <= 2 ? 1 : 0);
  return { year, month, day };
}

export function dayNumber(date: CivilDate): number {
  const p = requireCivilDate(date);
  return daysFromCivil(p.year, p.month, p.day);
}

export function civilDateOfDay(days: number): CivilDate {
  const p = civilFromDays(days);
  if (p.year < 1 || p.year > 9999) throw new RangeError(`civil date out of range (years 0001..9999): day ${days}`);
  return formatCivilDate(p.year, p.month, p.day);
}

/** 0 = Sunday .. 6 = Saturday. */
export function weekdayOfDay(days: number): number {
  return (((days + 4) % 7) + 7) % 7; // day 0 (1970-01-01) is a Thursday
}

export function weekday(date: CivilDate): number {
  return weekdayOfDay(dayNumber(date));
}

export function addDays(date: CivilDate, n: number): CivilDate {
  if (!Number.isSafeInteger(n)) throw new RangeError(`day count must be a safe integer: ${n}`);
  return civilDateOfDay(dayNumber(date) + n);
}
