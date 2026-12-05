// Expected figures: items/FEAT-001-S1/scenarios S-04 to S-11, hand-worked from the Federal
// Reserve's published holiday schedule and settled at the scenarios gate.

import { bankingCalendar, federalReserveHolidays } from '../bankingCalendar';
import { addDays, weekday } from '../civilDate';

const base = () => bankingCalendar({ closuresAdded: [], closuresRemoved: [] });

function bankingDaysIn(year: number, cal = base()): number {
  let count = 0;
  for (let d = `${year}-01-01`; d <= `${year}-12-31`; d = addDays(d, 1)) if (cal.isBankingDay(d)) count += 1;
  return count;
}

describe('[logic] bankingCalendar: Federal Reserve closures', () => {
  it('[S-04] 2026: ten weekday closures; Saturday July 4 leaves Friday July 3 open; 251 banking days', () => {
    const cal = base();
    const closed = ['2026-01-01', '2026-01-19', '2026-02-16', '2026-05-25', '2026-06-19', '2026-09-07', '2026-10-12', '2026-11-11', '2026-11-26', '2026-12-25'];
    for (const d of closed) expect([d, cal.isBankingDay(d)]).toEqual([d, false]);
    const open = ['2025-12-31', '2026-01-02', '2026-01-16', '2026-01-20', '2026-07-03', '2026-07-06', '2026-11-10', '2026-11-12', '2026-11-27', '2026-12-24', '2026-12-28'];
    for (const d of open) expect([d, cal.isBankingDay(d)]).toEqual([d, true]);
    for (const d of ['2026-07-04', '2026-06-20', '2026-06-21', '2026-07-05', '2026-11-28', '2026-11-29']) {
      expect([d, cal.isBankingDay(d)]).toEqual([d, false]);
    }
    expect(bankingDaysIn(2026, cal)).toBe(251);
    // Exactly the ten listed weekdays are closed.
    const weekdayClosures: string[] = [];
    for (let d = '2026-01-01'; d <= '2026-12-31'; d = addDays(d, 1)) {
      const wd = weekday(d);
      if (wd !== 0 && wd !== 6 && !cal.isBankingDay(d)) weekdayClosures.push(d);
    }
    expect(weekdayClosures).toEqual(closed);
  });

  it('[S-05] 2027: Sunday July 4 closes Monday July 5; Saturday holidays close nothing; 252 banking days', () => {
    const cal = base();
    for (const d of ['2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31', '2027-09-06', '2027-10-11', '2027-11-11', '2027-11-25', '2027-07-05', '2027-07-04', '2027-07-03', '2027-06-19', '2027-12-25']) {
      expect([d, cal.isBankingDay(d)]).toEqual([d, false]);
    }
    for (const d of ['2027-07-02', '2027-07-06', '2027-06-18', '2027-06-21', '2027-12-24', '2027-12-27', '2027-11-26', '2027-05-28']) {
      expect([d, cal.isBankingDay(d)]).toEqual([d, true]);
    }
    expect(bankingDaysIn(2027, cal)).toBe(252);
  });

  it('[S-06] observance across year boundaries (2021 to 2023, 2027 to 2028); 251 banking days in 2028', () => {
    const cal = base();
    const expected: Record<string, boolean> = {
      '2021-12-31': true, '2022-01-01': false, '2022-12-25': false, '2022-12-26': false, '2022-12-27': true,
      '2023-01-01': false, '2023-01-02': false, '2023-01-03': true, '2023-01-16': false,
      '2027-12-30': true, '2027-12-31': true, '2028-01-01': false, '2028-01-02': false, '2028-01-03': true,
      '2028-01-17': false, '2028-11-10': true, '2028-11-11': false, '2028-11-13': true, '2028-12-25': false,
    };
    for (const [d, banking] of Object.entries(expected)) expect([d, cal.isBankingDay(d)]).toEqual([d, banking]);
    expect(bankingDaysIn(2028, cal)).toBe(251);
  });

  it('[logic] computes eleven holidays a year', () => {
    expect(federalReserveHolidays(2026)).toHaveLength(11);
  });
});

describe('[logic] bankingCalendar: banking-day arithmetic', () => {
  it('[S-07] the 03 Autopay example: the end of the third banking day after Wed Nov 25, 2026 is Tue Dec 1', () => {
    const cal = base();
    expect(cal.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-12-01');
    expect(cal.endOfNthBankingDayAfter('2026-11-25', 1)).toBe('2026-11-27');
    expect(cal.endOfNthBankingDayAfter('2026-11-25', 2)).toBe('2026-11-30');
    expect(cal.addBankingDays('2026-11-25', 3)).toBe('2026-12-01');
    expect(cal.isBankingDay('2026-11-26')).toBe(false);
    expect(cal.isBankingDay('2026-12-01')).toBe(true);
    expect(cal.isBankingDay('2026-12-02')).toBe(true);
  });

  it.each<[string, string, number, string]>([
    ['a', '2026-10-30', 1, '2026-11-02'],
    ['b', '2026-10-30', 2, '2026-11-03'],
    ['c', '2026-10-31', 1, '2026-11-02'],
    ['d', '2026-11-01', 1, '2026-11-02'],
    ['e', '2026-10-09', 1, '2026-10-13'],
    ['f', '2026-11-10', 1, '2026-11-12'],
    ['g', '2026-11-10', 2, '2026-11-13'],
    ['h', '2026-07-02', 1, '2026-07-03'],
    ['i', '2026-07-02', 2, '2026-07-06'],
    ['j', '2027-07-02', 1, '2027-07-06'],
    ['k', '2027-07-02', 2, '2027-07-07'],
    ['l', '2027-06-17', 1, '2027-06-18'],
    ['m', '2027-06-17', 2, '2027-06-21'],
  ])('[S-08 %s] %s plus %i banking days is %s', (_id, start, n, expected) => {
    const cal = base();
    expect(cal.endOfNthBankingDayAfter(start, n)).toBe(expected);
    expect(cal.addBankingDays(start, n)).toBe(expected);
    expect(cal.isBankingDay(expected)).toBe(true);
  });

  it.each<[string, string, number, string]>([
    ['a', '2026-12-23', 1, '2026-12-24'],
    ['b', '2026-12-23', 2, '2026-12-28'],
    ['c', '2026-12-23', 3, '2026-12-29'],
    ['d', '2026-12-23', 5, '2026-12-31'],
    ['e', '2026-12-23', 7, '2027-01-05'],
    ['f', '2026-12-31', 1, '2027-01-04'],
    ['g', '2026-12-31', 2, '2027-01-05'],
    ['h', '2027-12-23', 1, '2027-12-24'],
    ['i', '2027-12-23', 2, '2027-12-27'],
    ['j', '2027-12-29', 1, '2027-12-30'],
    ['k', '2027-12-29', 2, '2027-12-31'],
    ['l', '2027-12-29', 3, '2028-01-03'],
    ['m', '2027-12-31', 1, '2028-01-03'],
  ])('[S-09 %s] across a year boundary: %s plus %i is %s', (_id, start, n, expected) => {
    expect(base().endOfNthBankingDayAfter(start, n)).toBe(expected);
  });

  it('[S-09] adding n + 1 equals adding n then 1', () => {
    const cal = base();
    for (let n = 1; n < 7; n++) {
      expect(cal.endOfNthBankingDayAfter('2026-12-23', n + 1)).toBe(
        cal.endOfNthBankingDayAfter(cal.endOfNthBankingDayAfter('2026-12-23', n), 1),
      );
    }
  });

  it('[logic] refuses a count that is not a whole number of at least 1, and a malformed date', () => {
    const cal = base();
    expect(() => cal.addBankingDays('2026-11-25', 0)).toThrow(RangeError);
    expect(() => cal.addBankingDays('2026-11-25', -1)).toThrow(RangeError);
    expect(() => cal.addBankingDays('2026-11-25', 1.5)).toThrow(RangeError);
    expect(() => cal.isBankingDay('2026-02-30')).toThrow(RangeError);
    expect(() => cal.isBankingDay('2026-1-05')).toThrow(RangeError);
  });
});

describe('[logic] bankingCalendar: directory closures', () => {
  it('[S-10] added and removed closures change results; weekend entries change nothing; calendars are independent', () => {
    const control = base();
    const cal = (added: string[], removed: string[]) => bankingCalendar({ closuresAdded: added, closuresRemoved: removed });

    const c1 = cal([], ['2026-11-26']);
    expect(c1.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-11-30');
    expect(c1.isBankingDay('2026-11-26')).toBe(true);

    const c2 = cal(['2026-12-01'], []);
    expect(c2.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-12-02');
    expect(c2.isBankingDay('2026-12-01')).toBe(false);

    const c3 = cal(['2026-11-27'], []);
    expect(c3.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-12-02');
    expect(c3.isBankingDay('2026-11-27')).toBe(false);

    const c4 = cal([], ['2027-07-05']);
    expect(c4.endOfNthBankingDayAfter('2027-07-02', 1)).toBe('2027-07-05');
    expect(c4.isBankingDay('2027-07-05')).toBe(true);

    const c5 = cal([], ['2026-11-28']);
    expect(c5.isBankingDay('2026-11-28')).toBe(false);
    expect(c5.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-12-01');

    const c6 = cal(['2026-11-28'], []);
    expect(c6.isBankingDay('2026-11-28')).toBe(false);
    expect(c6.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-12-01');

    const c7 = cal(['2026-12-24'], []);
    expect(c7.endOfNthBankingDayAfter('2026-12-23', 1)).toBe('2026-12-28');
    expect(c7.isBankingDay('2026-12-24')).toBe(false);
    expect(c7.isBankingDay('2026-12-23')).toBe(true);

    const c8 = cal([], ['2026-12-25']);
    expect(c8.endOfNthBankingDayAfter('2026-12-23', 2)).toBe('2026-12-25');
    expect(c8.isBankingDay('2026-12-25')).toBe(true);

    const c9 = cal(['2026-12-01', '2026-12-02'], ['2026-11-26']);
    expect(c9.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-11-30');

    expect(control.endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-12-01');
    expect(control.isBankingDay('2026-11-26')).toBe(false);
    expect(base().endOfNthBankingDayAfter('2026-11-25', 3)).toBe('2026-12-01');
  });

  it('[logic] refuses a date both added and removed, and malformed closure dates', () => {
    expect(() => bankingCalendar({ closuresAdded: ['2026-12-24'], closuresRemoved: ['2026-12-24'] })).toThrow(RangeError);
    expect(() => bankingCalendar({ closuresAdded: ['2026-13-01'], closuresRemoved: [] })).toThrow(RangeError);
  });

  it('[logic] does not keep a reference to the caller\'s lists', () => {
    const added = ['2026-12-01'];
    const cal = bankingCalendar({ closuresAdded: added, closuresRemoved: [] });
    const version = cal.version;
    added.push('2026-12-02');
    expect(cal.isBankingDay('2026-12-02')).toBe(true);
    expect(cal.version).toBe(version);
  });
});

describe('[logic] bankingCalendar: version', () => {
  it('[S-11] the version is deterministic and changes when the closures change', () => {
    const make = (added: string[], removed: string[]) => bankingCalendar({ closuresAdded: added, closuresRemoved: removed }).version;
    const v1 = make([], []);
    const v1b = make([], []);
    const v2 = make(['2026-12-24'], []);
    const v2b = make(['2026-12-24'].slice(), []);
    const v3 = make(['2026-12-24', '2026-12-31'], []);
    const v4 = make([], ['2026-11-26']);
    const v5 = make([], ['2026-12-24']);
    const v6 = make(['2026-12-01'], ['2026-11-26']);

    for (const v of [v1, v2, v3, v4, v5, v6]) expect(typeof v === 'string' && v.length > 0).toBe(true);
    expect(v1).toBe(v1b);
    expect(v2).toBe(v2b);
    const distinct = [v1, v2, v3, v4, v6];
    expect(new Set(distinct).size).toBe(distinct.length);
    for (const other of [v2, v3, v4, v6]) expect(v5).not.toBe(other);

    const cal = bankingCalendar({ closuresAdded: ['2026-12-24'], closuresRemoved: [] });
    expect(cal.version).toBe(cal.version);
  });

  it('[logic] the version digests the sorted, de-duplicated lists, so order and repeats do not change it', () => {
    const a = bankingCalendar({ closuresAdded: ['2026-12-31', '2026-12-24'], closuresRemoved: [] }).version;
    const b = bankingCalendar({ closuresAdded: ['2026-12-24', '2026-12-31', '2026-12-24'], closuresRemoved: [] }).version;
    expect(a).toBe(b);
    expect(a.startsWith('fed-holidays-1+')).toBe(true);
  });
});
