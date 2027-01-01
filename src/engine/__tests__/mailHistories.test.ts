// Drawn histories through the engine's own matching, against the biller's account (A32 to A42; `mailHistories.ts`). A
// history passes where BillTap's higher figures are not below what is owed after every email and every act of the user. One
// that reads too low needs a known defect or a stated limit that the history itself shows and that covers the amount.
// `npm run test:short-histories -- --deep` draws ten times as many.

import { cardHistory, cardTooLow, history, limitOf, playHistory, shortOf } from './mailHistories';

const DEEP = process.env['DEEP'] === '--deep';
const LOTS = 10;

describe('[logic] drawn histories whose emails go through `decide`', () => {
  const found = new Map<string, number>();
  // A bill of every month, and one of every week, where payments and their bounces lie within days of each other.
  const lots = [{ every: 'month', each: DEEP ? 4000 : 200 }, { every: 'week', each: DEEP ? 2000 : 150 }]
    .flatMap((x) => Array.from({ length: LOTS }, (_x, lot) => ({ ...x, lot })));
  it.each(lots)('every $every, lot $lot of $each', ({ every, each, lot }) => {
    const low: string[] = [];
    for (let seed = lot * each; seed < (lot + 1) * each; seed++) {
      const why = new Set<string>();
      // Of every fiftieth each decision is stored, read back and decided again too.
      playHistory(history(seed, every === 'week'), (at) => {
        if (shortOf(at) <= 0) return;
        const limit = limitOf(at);
        if (limit === undefined) low.push(`${seed}: ${shortOf(at)} too low, ${at.steps.join('; ')}`);
        else for (const one of limit.split(' + ')) why.add(one);
      }, seed % 50 === 0);
      for (const w of why) found.set(`${every}: ${w}`, (found.get(`${every}: ${w}`) ?? 0) + 1);
    }
    expect(low).toEqual([]);
  }, DEEP ? 3_600_000 : 120_000);
  afterAll(() => {
    process.stdout.write(`  ${lots.reduce((t, x) => t + x.each, 0)} drawn histories; too low at some time${[...found].sort().map(([l, n]) => `; ${l} ${n}`).join('')}\n`);
  });
});

describe('[logic] drawn histories of a card, in any reading order (A39)', () => {
  it('none reads below what the user tracks and still owes', () => {
    const low: string[] = [];
    for (let seed = 0; seed < (DEEP ? 20000 : 1500); seed++) low.push(...cardTooLow(cardHistory(seed), seed % 50 === 0).slice(0, 1).map((x) => `${seed} ${x}`));
    expect(low).toEqual([]);
  }, DEEP ? 3_600_000 : 120_000);
});
