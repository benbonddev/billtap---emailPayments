import { addDays, civilFromDays, daysFromCivil, isCivilDate, weekday } from '../civilDate';
import { emailDerived, isEmailDerived, readEmailDerived } from '../emailDerived';
import type { EmailDerived } from '../emailDerived';
import { systemClock } from '../systemClock';
import { canonicalInstant, compareInstants, instantFromMs, isCanonicalInstant, isInstant, parseInstant } from '../time';

describe('[logic] civil dates', () => {
  it('[logic] validates real dates only', () => {
    expect(isCivilDate('2028-02-29')).toBe(true);
    expect(isCivilDate('2027-02-29')).toBe(false);
    expect(isCivilDate('1900-02-29')).toBe(false);
    expect(isCivilDate('2000-02-29')).toBe(true);
    expect(isCivilDate('2026-04-31')).toBe(false);
    expect(isCivilDate('2026-4-1')).toBe(false);
    expect(isCivilDate(20260401)).toBe(false);
  });

  it('[logic] day numbers round-trip and weekdays follow the epoch (1970-01-01 a Thursday)', () => {
    expect(daysFromCivil(1970, 1, 1)).toBe(0);
    expect(weekday('1970-01-01')).toBe(4);
    expect(weekday('2026-11-25')).toBe(3); // 03 "Autopay": Wed Nov 25, 2026
    for (const d of [-800_000, -1, 0, 1, 20_000, 2_900_000]) {
      const p = civilFromDays(d);
      expect(daysFromCivil(p.year, p.month, p.day)).toBe(d);
    }
  });

  it('[logic] adds days across months, leap days and years', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(() => addDays('9999-12-31', 1)).toThrow(RangeError);
    expect(() => addDays('0001-01-01', -1)).toThrow(RangeError);
  });
});

describe('[logic] instants', () => {
  it('[logic] accepts UTC Z instants with up to three fraction digits', () => {
    expect(isInstant('2026-03-08T04:59:59Z')).toBe(true);
    expect(isInstant('2026-03-08T04:59:59.5Z')).toBe(true);
    expect(isInstant('2026-03-08T04:59:59.123Z')).toBe(true);
    expect(isInstant('2026-03-08T04:59:59+00:00')).toBe(false);
    expect(isInstant('2026-03-08T24:00:00Z')).toBe(false);
    expect(isInstant('2026-02-30T00:00:00Z')).toBe(false);
    expect(parseInstant('2026-03-08T04:59:59.5Z')).toBe(parseInstant('2026-03-08T04:59:59.500Z'));
  });

  it('[logic] writes the canonical form, which matches toISOString and orders lexically', () => {
    expect(canonicalInstant('2026-03-08T04:59:59Z')).toBe('2026-03-08T04:59:59.000Z');
    expect(instantFromMs(0)).toBe('1970-01-01T00:00:00.000Z');
    expect(instantFromMs(-1)).toBe('1969-12-31T23:59:59.999Z');
    const ms = 1_788_000_123_456;
    expect(instantFromMs(ms)).toBe(new Date(ms).toISOString());
    expect(isCanonicalInstant(instantFromMs(ms))).toBe(true);
    expect(isCanonicalInstant('2026-03-08T04:59:59Z')).toBe(false);
    expect(compareInstants('2026-03-08T04:59:59Z', '2026-03-08T04:59:59.001Z')).toBeLessThan(0);
  });
});

describe('[logic] EmailDerived', () => {
  it('[logic] is a frozen, tagged box that only unwraps through readEmailDerived', () => {
    const box: EmailDerived<number> = emailDerived(1234);
    expect(Object.isFrozen(box)).toBe(true);
    expect(isEmailDerived(box)).toBe(true);
    expect(readEmailDerived(box)).toBe(1234);
    expect(isEmailDerived(1234)).toBe(false);
    expect(isEmailDerived({ value: 1 })).toBe(false);
    expect(isEmailDerived(null)).toBe(false);
    expect(() => readEmailDerived({ value: 1 } as unknown as EmailDerived<number>)).toThrow(TypeError);
    // @ts-expect-error a box is not the value it carries (07 "Residency": refused at compile time)
    const cents: number = box;
    void cents;
  });
});

describe('[logic] systemClock', () => {
  it('[logic] reads device time in the canonical instant form', () => {
    const clock = systemClock();
    expect(isCanonicalInstant(clock.now())).toBe(true);
    const a = clock.monotonicMs();
    const b = clock.monotonicMs();
    expect(b).toBeGreaterThanOrEqual(a);
  });
});
