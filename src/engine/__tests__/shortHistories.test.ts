// Every short history, as permanent regression tests (C12; Slice 5; D-020): each order of up to five steps after October's
// first bill, in six kinds and from a start of three months, with the biller's own account kept beside BillTap's figures and held against them after every
// step. Nothing is drawn at random. A history passes where BillTap says what is owed, or asks with the truth not above its
// higher figure. One that a stated limit lets read too low is excused only by its own line in `shortHistories.allowed.txt`,
// and only while the limit named there explains the amount from the history alone.
//
// `npm run test:short-histories -- --deep` goes to six steps, with every step each kind knows, on both sets of days.

import { linesOf } from '../../testing/textFile';
import { DEEP_RUNS, RUNS, holds, judge, limitOf, lineOf, loweredByRepeats, monthByMonth, walk } from './shortHistories';
import type { Run } from './shortHistories';
import { asB3Says, disagreements } from './viewAgrees';

const DEEP = process.env['DEEP'] === '--deep';

interface Found {
  readonly count: number;
  /** Histories that read too low, by their line, with the limit that explains each. */
  readonly low: ReadonlyMap<string, string>;
  /** Histories in one figure above what is owed, which the reminder covers: the stated limits allow up to `monthByMonth`. */
  readonly high: number;
  readonly wrong: readonly string[];
}

function search(run: Run, bill: string): Found {
  const low = new Map<string, string>();
  const wrong: string[] = [];
  let count = 0, high = 0;
  walk(run, bill, (at) => {
    count += 1;
    const j = judge(at), line = (): string => lineOf(run.kind, bill, at);
    if (!holds(j)) {
      if (j.truth > j.says) low.set(line(), limitOf(at, j) ?? 'NO STATED LIMIT');
      else if (j.says <= monthByMonth(at)) high += 1;
      else wrong.push(`${line()}: ${j.says}, and ${j.truth} is owed`);
    }
    for (const m of loweredByRepeats(at)) wrong.push(`${line()}: a repeated email lowers ${m}`);
    for (const d of disagreements(at.told, asB3Says)) wrong.push(`${line()}: the view differs, ${d}`);
  });
  return { count, low, high, wrong };
}

const allowed = new Set(linesOf('engine/__tests__/shortHistories.allowed.txt'));

describe('[logic] every short history (C12, D-020)', () => {
  const runs = (DEEP ? DEEP_RUNS : RUNS).flatMap((run) => run.kind.bills.map((bill) => ({ name: run.kind.name, steps: run.depth, run, bill })));
  it.each(runs)('$name, $bill, up to $steps steps', ({ name, run, bill }) => {
    const { count, low, high, wrong } = search(run, bill);
    const excused = [...low].map(([line, limit]) => `${limit} | ${line}`);
    const byLimit = new Map<string, number>();
    for (const limit of low.values()) byLimit.set(limit, (byLimit.get(limit) ?? 0) + 1);
    process.stdout.write(`  ${name}, ${bill}: ${count} histories; too high by a stated limit ${high}; too low ${low.size}${[...byLimit].map(([l, n]) => `; ${l} ${n}`).join('')}\n`);
    expect(wrong).toEqual([]);
    if (DEEP) {
      // The list holds the histories of `npm test`; here each needs a limit that explains its amount.
      expect(excused.filter((l) => l.startsWith('NO STATED LIMIT'))).toEqual([]);
      return;
    }
    expect(excused.filter((l) => !allowed.has(l))).toEqual([]);
    // A line whose history no longer fails goes from the list.
    expect([...allowed].filter((l) => l.includes(`| ${name} | ${bill} |`) && !excused.includes(l))).toEqual([]);
  }, DEEP ? 3_600_000 : 120_000);
});
