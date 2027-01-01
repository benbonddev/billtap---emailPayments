// C18-12, rows (80) to (84): every $0.00 past due is kept with its day (C10b), and money recorded on a later month that comes
// back may be owed for an older one (C12, rule 14). Scenario S-86, which RULING-S-86 governs; the rows and their figures are in
// `rowsS86.ts`. Each is read in every order it names, or in 60 spread over them, and every decision is stored, read back and
// decided again (`balanceRows.ts`). No figure expected here comes from the engine.

import { addDays } from '../../core/civilDate';
import { systemClock } from '../../core/systemClock';
import type { EngineState } from '../types';
import { cycleStateOrNew } from '../state';
import { ends as endsOfAll, endsOfSome, figures, inOrder, lettersIn, monthsNamed, opening, ordersOf, parseSteps, play } from './balanceRows';
import type { Months } from './balanceRows';
import { S86 } from './rowsS86';

const H = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0)';
/** Every order of a row; of a long one 60 spread evenly over them, and all with `npm run test:short-histories -- --deep`. */
const ends = process.env['DEEP'] === '--deep' ? endsOfAll : endsOfSome;
const wrongIn = (row: Omit<Parameters<typeof ends>[0], 'months'>, months: Months, kind: string, want: string): unknown[] =>
  ends({ ...row, months }, kind).map((e) => ({ order: e.order, owes: figures(e.state, months, lettersIn(want)) })).filter((e) => e.owes !== want);

describe('[logic] C18-12 rows (80) to (84), S-86: what the months owe in the reading orders the row names', () => {
  const cases = S86.flatMap((row) => row.kinds.split(' ').map((kind) => ({ id: row.id, kind, row })));
  it.each(cases)('[C18-12 $id] $kind', ({ kind, row }) => {
    const want = typeof row.want === 'string' ? row.want : row.want[kind] as string;
    expect(wrongIn(row, monthsNamed(row.events, row.open), kind, want)).toEqual([]);
  });

  it.each(['F', 'V'])('[C18-12 82-23] %s: in the other orders the higher figure is the same', (kind) => {
    const events = `* ${H}; S(N,Nov1,10000,pd 10000); PD(K,Nov9,4000); x=P(N,Nov10,6000); p=P(K,Nov11,4000); R(x,Nov12)`, months = monthsNamed(events);
    const high = ends({ events, months }, kind).map((e) => figures(e.state, months, ['K']).replace(/^K (\d+\.\.)?/, ''));
    expect([...new Set(high)]).toEqual(['6000']);
  });

  // As 84-01, where the email that may be October's old bill came before the skip; and a dated $0.00, which does clear October.
  it.each([
    ['F', 'Snd(Nov8,10000,pd 0) | Skip(K) | PD(K,Nov6,10000)', 'K 0..10000'], ['V', 'Snd(Nov8,10000,pd 0) | Skip(K) | PD(K,Nov6,10000)', 'K 0..10000'],
    ['F', 'PD(K,Nov4,10000) | Skip(K) | * PD(K,Nov6,10000); S(N,Nov8,10000,pd 0)', 'K 0'], ['V', 'PD(K,Nov4,10000) | Skip(K) | * PD(K,Nov6,10000); S(N,Nov8,10000,pd 0)', 'K 0'],
  ])('[C18-12 84-01] %s: a notice and a $0.00 after it, %s: %s', (kind, events, want) => {
    const row = { events: `* ${H} | ${events}` };
    expect(wrongIn(row, monthsNamed(row.events), kind, want)).toEqual([]);
  });

  it.each(['F', 'V'])('[C18-12 X55] %s: a month shown clear with no payment on record is never told as owing when a later payment comes back', (kind) => {
    // The month owes nothing; the payment may have gone to a later month (rule 13), so BillTap may ask.
    const events = `* ${H}; S(N,Nov1,10000,pd 0); b=P(K,Nov10,4000); S(Z,Dec1,10000,pd 0); R(b,Dec5)`, months = monthsNamed(events);
    expect(ends({ events, months }, kind).map((e) => figures(e.state, months, ['K'])).filter((k) => !/^K 0(\.\.|$)/.test(k))).toEqual([]);
  });
});

describe('[logic] the orders a long row is read in', () => {
  const row = (events: string) => ({ events, months: monthsNamed(events) });
  const textOf = (events: string): string[] => ordersOf(row(events), 'F').orders.map((o) => o.map((s) => s.text).join('; '));
  it('a short row in each of its orders, a return after its payment and a user\'s step in its place', () => {
    expect(textOf('* a=P(K,Oct5,6000); R(a,Oct9) | Skip(K) | * PD(K,Nov5,4000); S(Z,Dec1,10000)')).toEqual([
      'a=P(K,Oct5,6000); R(a,Oct9); Skip(K); PD(K,Nov5,4000); S(Z,Dec1,10000)',
      'a=P(K,Oct5,6000); R(a,Oct9); Skip(K); S(Z,Dec1,10000); PD(K,Nov5,4000)',
    ]);
  });
  it('a long one in 60, no two the same, the first and the last among them', () => {
    const steps = ['S(M,Sep1,10000)', 'S(K,Oct1,10000)', 'S(N,Nov1,10000)', 'S(Z,Dec1,10000)', 'PD(K,Nov5,4000)', 'PD(M,Oct5,4000)'];
    const some = textOf(`* ${steps.join('; ')}`);
    expect([ordersOf(row(`* ${steps.join('; ')}`), 'F').of, some.length, new Set(some).size]).toEqual([720, 60, 60]);
    expect([some[0], some[59]]).toEqual([steps.join('; '), steps.slice().reverse().join('; ')]);
  });
});

describe('[logic] C18-12 (80): which $0.00 is kept, and where (C10b)', () => {
  type Kept = Readonly<Record<string, readonly string[]>>;
  /** Each month's past-due amounts, as `<day> <cents> <marks>`. */
  const keptIn = (s: EngineState): Kept => Object.fromEntries(s.host.flatMap((b) => b.occurrences).map((o): [string, string[]] => [
    o.dueDate.slice(0, 7), (cycleStateOrNew(s, o.key).shownOwed ?? []).map((f) => [f.asOf, f.amountCents, ...(f.sent === true ? ['sent'] : []), ...(f.undated === true ? ['undated'] : [])].join(' ')).sort(),
  ]).filter(([, figures_]) => figures_.length > 0));
  const M = '2026-09', K = '2026-10', N = '2026-11', OCT1 = ['2026-10-01 0'];
  const rows: readonly [id: string, kept: Kept][] = [
    ['80-01', { [M]: OCT1, [K]: ['2026-11-01 0'], [N]: ['2026-12-01 0'] }],
    ['80-06', { [M]: OCT1, [K]: ['2026-11-01 0'] }],
    ['80-13', { [M]: OCT1, [K]: ['2026-11-01 0'], [N]: ['2026-12-01 0'] }],
    ['80-15', { [M]: OCT1, [K]: ['2026-11-02 5000', '2026-11-06 0'] }],
    ['80-19', { [M]: OCT1, [K]: ['2026-11-01 0 sent undated', '2026-11-08 0 sent undated'] }],
    ['80-22', { [M]: OCT1 }],
  ];
  it.each(rows)('[C18-12 %s] in each order', (id, kept) => {
    const row = S86.find((r) => r.id === id) as (typeof S86)[number];
    for (const kind of ['F', 'V']) {
      expect(ends({ ...row, months: monthsNamed(row.events, row.open) }, kind).map((e) => keptIn(e.state)).filter((k) => JSON.stringify(k) !== JSON.stringify(kept))).toEqual([]);
    }
  });

  it('[C18-12 80-23] a card tracked by its statement balance keeps none, and asks nothing about a balance', () => {
    const row = S86.find((r) => r.id === '80-23') as (typeof S86)[number];
    const read = inOrder({ ...row, months: monthsNamed(row.events) }, 'F');
    expect(keptIn((read[read.length - 1] as (typeof read)[number]).state)).toEqual({});
    expect(read.flatMap((r) => [...r.asked, ...r.proposals.flatMap((p) => p.cards).filter((c) => c.kind === 'balance_check')])).toEqual([]);
  });

  it('[C18-12 80] one figure for a bill however many older months it clears, the newest that is not canceled', () => {
    const noted = (events: string): string[] => {
      const read = inOrder({ events, months: monthsNamed(events, 'LM') }, 'F');
      return (read[read.length - 1] as (typeof read)[number]).proposals.flatMap((p) => p.changes).flatMap((c) => (c.kind === 'note_owed' ? [`${c.occurrence.split('@')[1]} ${c.amountCents}`] : []));
    };
    expect(noted('S(N,Nov1,10000,pd 0)')).toEqual(['2026-10-15 0']);
    expect(noted('Cancel(K); S(N,Nov1,10000,pd 0)')).toEqual(['2026-09-15 0']);
  });
});

describe('[logic] C18-12 (80) to (84): the time an email takes (C12)', () => {
  /** Each cycle's bill, its payment, and every ninth payment returned and made again; the longest that one of them takes. */
  const longest = (cycles: number, every: number): number => {
    const due = (n: number): string => addDays('2026-01-20', every * n);
    const months: Months = Object.fromEntries(Array.from({ length: cycles }, (_x, n) => [`W${n}`, due(n)]));
    const events = Array.from({ length: cycles }, (_x, n) => n).flatMap((n): [string, string][] => {
      const bill = addDays(due(n), 1 - Math.min(every - 1, 14)), paid = addDays(bill, 2), back = addDays(paid, 3), again = addDays(back, 1);
      return [[bill, `S(W${n},${bill},10000,pd 0)`], [paid, `p${n}=P(W${n},${paid},10000)`],
        ...(n % 9 === 8 ? [[back, `R(p${n},${back})`], [again, `q${n}=P(W${n},${again},10000)`]] as [string, string][] : [])];
    }).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    const clock = systemClock();
    let state = opening({ months, kind: 'F' }), most = 0;
    for (const [, text] of events) {
      const from = clock.monotonicMs();
      state = play(state, parseSteps(text)[0] as ReturnType<typeof parseSteps>[number], months, false).state;
      most = Math.max(most, clock.monotonicMs() - from);
    }
    expect(figures(state, months, Object.keys(months))).toBe(Object.keys(months).map((w) => `${w} 0`).join('; '));
    return most;
  };
  // Under a tenth of a second where this was written; the bound leaves room for a slow machine, not for work that grows
  // with every pair of months.
  it('26 weeks with a return every nine weeks, and two years of months', () => {
    expect(longest(26, 7)).toBeLessThan(1000);
    expect(longest(24, 30)).toBeLessThan(1000);
  });
});
