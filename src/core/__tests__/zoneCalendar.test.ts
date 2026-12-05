// Expected figures: items/FEAT-001-S1/scenarios S-12 to S-16, worked by hand from the IANA
// rules for America/New_York (2026: EST -5 until 2026-03-08 02:00, EDT -4 until 2026-11-01 02:00).

import { instantToMs } from '../time';
import { intlZoneCalendar } from '../zoneCalendar';

const NY = 'America/New_York';
const zc = intlZoneCalendar();
const sameInstant = (actual: string, expected: string) => expect(instantToMs(actual)).toBe(instantToMs(expected));

describe('[logic] intlZoneCalendar.civilDate', () => {
  it.each<[string, string, string]>([
    ['S-12 1', '2026-03-08T04:59:59Z', '2026-03-07'],
    ['S-12 2', '2026-03-08T05:00:00Z', '2026-03-08'],
    ['S-12 3', '2026-03-08T06:59:59Z', '2026-03-08'],
    ['S-12 4', '2026-03-08T07:00:00Z', '2026-03-08'],
    ['S-12 5', '2026-03-08T12:00:00Z', '2026-03-08'],
    ['S-12 6', '2026-03-09T03:59:59Z', '2026-03-08'],
    ['S-12 7', '2026-03-09T04:00:00Z', '2026-03-09'],
    ['S-12 8', '2026-03-07T12:00:00Z', '2026-03-07'],
    ['S-13 1', '2026-11-01T03:59:59Z', '2026-10-31'],
    ['S-13 2', '2026-11-01T04:00:00Z', '2026-11-01'],
    ['S-13 3', '2026-11-01T05:59:59Z', '2026-11-01'],
    ['S-13 4', '2026-11-01T06:00:00Z', '2026-11-01'],
    ['S-13 5', '2026-11-01T12:00:00Z', '2026-11-01'],
    ['S-13 6', '2026-11-02T04:59:59Z', '2026-11-01'],
    ['S-13 7', '2026-11-02T05:00:00Z', '2026-11-02'],
    ['S-13 8', '2026-10-31T16:00:00Z', '2026-10-31'],
    ['S-16 1', '2026-01-15T04:59:59Z', '2026-01-14'],
    ['S-16 2', '2026-01-15T05:00:00Z', '2026-01-15'],
    ['S-16 3', '2026-07-15T03:59:59Z', '2026-07-14'],
    ['S-16 4', '2026-07-15T04:00:00Z', '2026-07-15'],
    ['S-16 5', '2026-10-05T04:30:00Z', '2026-10-05'],
  ])('[%s] %s in New York is %s', (_id, at, expected) => {
    expect(zc.civilDate(at, NY)).toBe(expected);
  });

  it('[S-16 6, 7] one instant in two zones (SYNC-04), and UTC', () => {
    expect(zc.civilDate('2026-10-05T04:30:00Z', 'America/Los_Angeles')).toBe('2026-10-04');
    expect(zc.civilDate('2026-03-08T23:59:59Z', 'UTC')).toBe('2026-03-08');
  });

  it('[logic] refuses a wall date outside years 0001..9999 instead of dropping the era', () => {
    expect(() => zc.civilDate('0001-01-01T00:00:00Z', NY)).toThrow(RangeError);
    expect(() => zc.civilDate('9999-12-31T23:00:00Z', 'Asia/Tokyo')).toThrow(RangeError);
    expect(zc.civilDate('0001-01-01T12:00:00Z', NY)).toBe('0001-01-01');
    expect(zc.civilDate('9999-12-31T12:00:00Z', 'Asia/Tokyo')).toBe('9999-12-31');
  });

  it('[logic] accepts instants with milliseconds and refuses malformed ones', () => {
    expect(zc.civilDate('2026-03-08T04:59:59.999Z', NY)).toBe('2026-03-07');
    expect(() => zc.civilDate('2026-03-08T04:59:59', NY)).toThrow(RangeError);
    expect(() => zc.civilDate('2026-03-08T04:59:59Z', 'Not/AZone')).toThrow(RangeError);
  });
});

describe('[logic] intlZoneCalendar.instantAt', () => {
  it.each<[string, string, number, string]>([
    ['S-14 1', '2026-03-07', 720, '2026-03-07T17:00:00Z'],
    ['S-14 2', '2026-03-08', 0, '2026-03-08T05:00:00Z'],
    ['S-14 3', '2026-03-08', 119, '2026-03-08T06:59:00Z'],
    ['S-14 4', '2026-03-08', 180, '2026-03-08T07:00:00Z'],
    ['S-14 5', '2026-03-08', 720, '2026-03-08T16:00:00Z'],
    ['S-14 6', '2026-03-08', 1439, '2026-03-09T03:59:00Z'],
    ['S-14 7', '2026-03-09', 0, '2026-03-09T04:00:00Z'],
    ['S-14 8', '2026-03-09', 720, '2026-03-09T16:00:00Z'],
    ['S-15 1', '2026-10-31', 720, '2026-10-31T16:00:00Z'],
    ['S-15 2', '2026-11-01', 0, '2026-11-01T04:00:00Z'],
    ['S-15 3', '2026-11-01', 720, '2026-11-01T17:00:00Z'],
    ['S-15 4', '2026-11-01', 1439, '2026-11-02T04:59:00Z'],
    ['S-15 5', '2026-11-02', 0, '2026-11-02T05:00:00Z'],
    ['S-15 6', '2026-11-02', 720, '2026-11-02T17:00:00Z'],
    ['S-16 8', '2026-01-15', 720, '2026-01-15T17:00:00Z'],
    ['S-16 9', '2026-07-15', 720, '2026-07-15T16:00:00Z'],
    ['S-16 10', '2026-10-05', 30, '2026-10-05T04:30:00Z'],
  ])('[%s] %s minute %i in New York', (_id, date, minute, expected) => {
    sameInstant(zc.instantAt(date, minute, NY), expected);
  });

  it('[S-16 11, 12] Los Angeles and UTC', () => {
    sameInstant(zc.instantAt('2026-10-05', 30, 'America/Los_Angeles'), '2026-10-05T07:30:00Z');
    sameInstant(zc.instantAt('2026-03-08', 720, 'UTC'), '2026-03-08T12:00:00Z');
  });

  it('[logic] writes the canonical instant form', () => {
    expect(zc.instantAt('2026-03-08', 720, NY)).toBe('2026-03-08T16:00:00.000Z');
  });

  it('[logic] a skipped wall minute moves forward by the gap; a repeated one takes the earlier instant', () => {
    // 02:30 on 2026-03-08 does not exist in New York: it reads as 03:30 EDT.
    expect(zc.instantAt('2026-03-08', 150, NY)).toBe('2026-03-08T07:30:00.000Z');
    // 01:30 on 2026-11-01 happens twice: the first (EDT) is chosen.
    expect(zc.instantAt('2026-11-01', 90, NY)).toBe('2026-11-01T05:30:00.000Z');
  });

  it('[logic] round-trips: the civil date of instantAt is the date given', () => {
    for (const date of ['2026-03-07', '2026-03-08', '2026-11-01', '2026-12-31']) {
      for (const minute of [0, 1, 720, 1438, 1439]) expect(zc.civilDate(zc.instantAt(date, minute, NY), NY)).toBe(date);
    }
  });

  it('[logic] refuses a minute outside 0..1439 and a malformed date', () => {
    expect(() => zc.instantAt('2026-03-08', 1440, NY)).toThrow(RangeError);
    expect(() => zc.instantAt('2026-03-08', -1, NY)).toThrow(RangeError);
    expect(() => zc.instantAt('2026-03-08', 1.5, NY)).toThrow(RangeError);
    expect(() => zc.instantAt('2026-02-29', 0, NY)).toThrow(RangeError);
  });
});

describe('[logic] intlZoneCalendar.isValidZone', () => {
  it.each<[string, string, boolean]>([
    ['S-16 13', 'America/New_York', true],
    ['S-16 14', 'America/Los_Angeles', true],
    ['S-16 15', 'UTC', true],
    ['S-16 16', 'Not/AZone', false],
    ['S-16 17', '', false],
    ['S-16 18', 'New York', false],
  ])('[%s] %p is %p', (_id, zone, expected) => {
    expect(zc.isValidZone(zone)).toBe(expected);
  });
});

describe('[logic] intlZoneCalendar.isValidZone: spelling', () => {
  it('[logic] refuses offsets and case variants, accepts IANA names and links as written', () => {
    expect(zc.isValidZone('+05:00')).toBe(false);
    expect(zc.isValidZone('america/new_york')).toBe(false);
    expect(zc.isValidZone('utc')).toBe(false);
    for (const z of ['us/eastern', 'etc/utc', 'gmt', 'est', 'uct', 'zulu', 'America/new_york']) expect([z, zc.isValidZone(z)]).toEqual([z, false]);
    // Documented limit: an upper-case variant of a link the runtime renames is accepted (no canonicalizing).
    expect(zc.isValidZone('US/EASTERN')).toBe(true);
    for (const z of ['Etc/UTC', 'GMT', 'EST', 'America/Argentina/Buenos_Aires', 'America/Port-au-Prince', 'Etc/GMT-14']) {
      expect([z, zc.isValidZone(z)]).toEqual([z, true]);
    }
    expect(zc.isValidZone('Etc/GMT+5')).toBe(true);
    expect(zc.isValidZone('Asia/Kolkata')).toBe(true);
    expect(zc.isValidZone('US/Eastern')).toBe(true);
  });
});
