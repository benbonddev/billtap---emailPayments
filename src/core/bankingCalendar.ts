// The US banking calendar (DD-05; 03 "Autopay"; 02 "Biller directory"): pure engine logic, not
// a port. Federal Reserve holidays are computed from their fixed rules for any year; the
// directory's added and corrected closures are applied on top; weekends are never banking days.
//
// Observance (the Federal Reserve's published rule): a holiday on a Sunday closes the following
// Monday; a holiday on a Saturday closes nothing extra (the Friday before stays a banking day).
// The eleven rules are applied to every year as they stand today; the module never judges a
// date before it was installed, so the history of when each holiday began is not modelled.

import { civilDateOfDay, dayNumber, daysFromCivil, daysInMonth, requireCivilDate, weekdayOfDay } from './civilDate';
import { sha256Hex, stableStringify } from './digest';
import type { CivilDate } from './types';

/** The version of the rule code below. Raise it whenever a rule or the observance changes. */
export const BANKING_RULES_VERSION = 'fed-holidays-1';

export interface BankingCalendarInput {
  readonly closuresAdded: readonly CivilDate[];
  readonly closuresRemoved: readonly CivilDate[];
}

export interface BankingCalendar {
  /**
   * The rule code's version plus a digest of the directory's closure lists (sorted and
   * de-duplicated), as one string. Every decision stores it with each deadline it computed, so
   * replay never recomputes a date with newer code.
   */
  readonly version: string;
  isBankingDay(date: CivilDate): boolean;
  /** The n-th banking day strictly after `date` (n a whole number, at least 1). */
  addBankingDays(date: CivilDate, n: number): CivilDate;
  /**
   * The civil date whose end ends a period of n banking days after `date` (03 "Autopay": the
   * end of the n-th banking day after S). On civil dates this is the same date as
   * `addBankingDays(date, n)`.
   */
  endOfNthBankingDayAfter(date: CivilDate, n: number): CivilDate;
}

const SUNDAY = 0;
const MONDAY = 1;
const THURSDAY = 4;
const SATURDAY = 6;

/** Day number of the k-th (1-based) given weekday of a month. */
function nthWeekday(year: number, month: number, weekday: number, k: number): number {
  const first = daysFromCivil(year, month, 1);
  const offset = (weekday - weekdayOfDay(first) + 7) % 7;
  return first + offset + (k - 1) * 7;
}

/** Day number of the last given weekday of a month. */
function lastWeekday(year: number, month: number, weekday: number): number {
  const last = daysFromCivil(year, month, daysInMonth(year, month));
  return last - ((weekdayOfDay(last) - weekday + 7) % 7);
}

/** The eleven Federal Reserve holidays of a year, as day numbers of their actual dates. */
export function federalReserveHolidays(year: number): number[] {
  return [
    daysFromCivil(year, 1, 1), // New Year's Day
    nthWeekday(year, 1, MONDAY, 3), // Martin Luther King Jr. Day
    nthWeekday(year, 2, MONDAY, 3), // Washington's Birthday
    lastWeekday(year, 5, MONDAY), // Memorial Day
    daysFromCivil(year, 6, 19), // Juneteenth National Independence Day
    daysFromCivil(year, 7, 4), // Independence Day
    nthWeekday(year, 9, MONDAY, 1), // Labor Day
    nthWeekday(year, 10, MONDAY, 2), // Columbus Day
    daysFromCivil(year, 11, 11), // Veterans Day
    nthWeekday(year, 11, THURSDAY, 4), // Thanksgiving Day
    daysFromCivil(year, 12, 25), // Christmas Day
  ];
}

/**
 * The weekday closures the holidays of a year cause, as day numbers: a weekday holiday closes
 * itself, a Sunday holiday the following Monday, a Saturday holiday nothing.
 */
export function federalReserveClosures(year: number): number[] {
  const closures: number[] = [];
  for (const day of federalReserveHolidays(year)) {
    const wd = weekdayOfDay(day);
    if (wd === SUNDAY) closures.push(day + 1);
    else if (wd !== SATURDAY) closures.push(day);
  }
  return closures;
}

function normalizedList(list: readonly CivilDate[], name: string): CivilDate[] {
  if (!Array.isArray(list)) throw new TypeError(`bankingCalendar: ${name} must be an array`);
  for (const d of list) requireCivilDate(d);
  return [...new Set(list)].sort();
}

/**
 * Builds a banking calendar. A date listed in both `closuresAdded` and `closuresRemoved` is a
 * contradiction in the directory's data and throws a RangeError, as does a malformed date; the
 * directory loader (FEAT-002) validates its file before it builds a calendar.
 */
export function bankingCalendar(input: BankingCalendarInput): BankingCalendar {
  const added = normalizedList(input.closuresAdded, 'closuresAdded');
  const removed = normalizedList(input.closuresRemoved, 'closuresRemoved');
  const removedSet = new Set(removed.map(dayNumber));
  const addedSet = new Set(added.map(dayNumber));
  for (const day of addedSet) {
    if (removedSet.has(day)) {
      throw new RangeError(`bankingCalendar: ${civilDateOfDay(day)} is both added and removed`);
    }
  }
  const version = `${BANKING_RULES_VERSION}+${sha256Hex(stableStringify({ added, removed }))}`;

  const closuresByYear = new Map<number, Set<number>>();
  function computedClosures(year: number): Set<number> {
    let set = closuresByYear.get(year);
    if (set === undefined) {
      set = new Set(federalReserveClosures(year));
      closuresByYear.set(year, set);
    }
    return set;
  }

  function isBankingDayNumber(day: number): boolean {
    const wd = weekdayOfDay(day);
    if (wd === SATURDAY || wd === SUNDAY) return false;
    if (addedSet.has(day)) return false;
    if (removedSet.has(day)) return true;
    const { year } = requireCivilDate(civilDateOfDay(day));
    // A Sunday holiday's Monday closure can only leave its year from a Dec 31 holiday (none
    // exists today); the previous year's closures are consulted too, so no rule relies on that.
    return !computedClosures(year).has(day) && !computedClosures(year - 1).has(day);
  }

  function nthAfter(date: CivilDate, n: number): CivilDate {
    if (!Number.isSafeInteger(n) || n < 1) {
      throw new RangeError(`banking-day count must be a whole number of at least 1: ${n}`);
    }
    let day = dayNumber(date);
    let counted = 0;
    while (counted < n) {
      day += 1;
      if (isBankingDayNumber(day)) counted += 1;
    }
    return civilDateOfDay(day);
  }

  return Object.freeze({
    version,
    isBankingDay: (date: CivilDate): boolean => isBankingDayNumber(dayNumber(date)),
    addBankingDays: nthAfter,
    endOfNthBankingDayAfter: nthAfter,
  });
}
