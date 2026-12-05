// The default ZoneCalendar (DD-05; P-6): instant <-> civil date and wall-clock minute in an IANA
// zone, on the runtime's Intl.DateTimeFormat (verified in use by BillTap; checked on Hermes by
// host obligation H-10).
//
// Wall-clock minutes that do not exist (a spring-forward gap) resolve to the instant the same
// number of minutes later on the clock, and minutes that happen twice (a fall-back overlap)
// resolve to the earlier instant: the "compatible" disambiguation of ECMAScript Temporal.

import { civilDateOfDay, civilFromDays, daysFromCivil, requireCivilDate } from './civilDate';
import { instantFromMs, instantToMs } from './time';
import type { CivilDate, IanaZone, Instant, ZoneCalendar } from './types';

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;
/** An IANA zone name's shape: letters first, segments separated by '/', no offsets or spaces. */
const IANA_NAME = /^[A-Z][A-Za-z0-9_+-]*(?:\/[A-Z][A-Za-z0-9_+-]*)*$/;

interface WallParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function intlZoneCalendar(): ZoneCalendar {
  const formatters = new Map<IanaZone, Intl.DateTimeFormat>();

  function formatter(zone: IanaZone): Intl.DateTimeFormat {
    let f = formatters.get(zone);
    if (f === undefined) {
      if (!isValidZone(zone)) throw new RangeError(`not a valid IANA time zone: ${JSON.stringify(zone)}`);
      f = new Intl.DateTimeFormat('en-US', {
        timeZone: zone,
        hourCycle: 'h23',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      formatters.set(zone, f);
    }
    return f;
  }

  function wall(ms: number, zone: IanaZone): WallParts {
    const parts: Partial<Record<string, number>> = {};
    for (const p of formatter(zone).formatToParts(new Date(ms))) {
      if (p.type !== 'literal') parts[p.type] = Number(p.value);
    }
    const { year, month, day, hour, minute, second } = parts;
    if (
      year === undefined || month === undefined || day === undefined ||
      hour === undefined || minute === undefined || second === undefined
    ) {
      throw new Error(`Intl.DateTimeFormat returned incomplete parts for ${zone}`);
    }
    return { year, month, day, hour: hour === 24 ? 0 : hour, minute, second };
  }

  /** The zone's offset from UTC at an instant, in milliseconds (wall time minus UTC). */
  function offsetAt(ms: number, zone: IanaZone): number {
    const w = wall(ms, zone);
    const wallMs =
      daysFromCivil(w.year, w.month, w.day) * MS_PER_DAY + ((w.hour * 60 + w.minute) * 60 + w.second) * 1000;
    const wholeSecondMs = ms - (((ms % 1000) + 1000) % 1000);
    return wallMs - wholeSecondMs;
  }

  /**
   * A zone the runtime knows, written in IANA spelling: every '/'-separated segment starts with a
   * capital letter (as every IANA zone and link name does), and a name the runtime resolves to
   * one differing only in case is refused. So offsets ('+05:00') and lower-case variants
   * ('america/new_york', 'us/eastern', 'utc') are refused on every runtime. This is not a
   * spelling canonicalizer: a link name ('Asia/Kolkata', 'US/Eastern') is accepted as written,
   * and so is an upper-case variant of a link the runtime resolves to another zone
   * ('US/EASTERN'). The module stores the device's own zone in the runtime's spelling and never
   * compares two spellings of one zone; a caller that must, canonicalizes through the runtime.
   */
  function isValidZone(zone: IanaZone): boolean {
    if (typeof zone !== 'string' || !IANA_NAME.test(zone)) return false;
    let resolved: string;
    try {
      resolved = new Intl.DateTimeFormat('en-US', { timeZone: zone }).resolvedOptions().timeZone;
    } catch {
      return false;
    }
    return resolved === zone || resolved.toLowerCase() !== zone.toLowerCase();
  }

  function civilDate(at: Instant, zone: IanaZone): CivilDate {
    const ms = instantToMs(at);
    const w = wall(ms, zone);
    // The wall date is the UTC date or a day either side (offsets are under a day). Choosing by
    // month and day ignores Intl's year, which it writes without an era, and civilDateOfDay
    // refuses a result outside years 0001..9999.
    const utcDay = Math.floor(ms / MS_PER_DAY);
    for (const day of [utcDay, utcDay - 1, utcDay + 1]) {
      const p = civilFromDays(day);
      if (p.month === w.month && p.day === w.day) return civilDateOfDay(day);
    }
    throw new Error(`Intl.DateTimeFormat gave ${w.month}/${w.day} for ${at} in ${zone}, not within a day of UTC`);
  }


  function instantAt(date: CivilDate, minuteOfDay: number, zone: IanaZone): Instant {
    if (!Number.isSafeInteger(minuteOfDay) || minuteOfDay < 0 || minuteOfDay > 1439) {
      throw new RangeError(`minute of day must be a whole number from 0 to 1439: ${minuteOfDay}`);
    }
    const p = requireCivilDate(date);
    // The wall time read as if it were UTC.
    const local = daysFromCivil(p.year, p.month, p.day) * MS_PER_DAY + minuteOfDay * MS_PER_MINUTE;
    // Offsets a day either side bracket any transition near this wall time.
    const before = offsetAt(local - MS_PER_DAY, zone);
    const after = offsetAt(local + MS_PER_DAY, zone);
    const candidates = [...new Set([before, after])]
      .map((offset) => local - offset)
      .filter((ms) => offsetAt(ms, zone) === local - ms)
      .sort((a, b) => a - b);
    const earliest = candidates[0];
    if (earliest !== undefined) return instantFromMs(earliest); // exists once, or twice: the earlier
    // A gap: the wall time does not exist. Move it forward by the gap, using the offset before.
    return instantFromMs(local - before);
  }

  return Object.freeze({ civilDate, instantAt, isValidZone });
}
