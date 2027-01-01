// Drawn histories through the engine's own matching, against the biller's account (A32 to A36; `mailHistories.ts`). A
// history passes where BillTap's higher figures are not below what is owed after every email and every act of the user. One
// that reads too low needs a known defect or a stated limit that the history itself shows and that covers the amount.
// `npm run test:short-histories -- --deep` draws ten times as many.

import { cardHistory, cardTooLow, history, limitOf, playHistory, shortOf } from './mailHistories';

const DEEP = process.env['DEEP'] === '--deep';
const LOTS = 10, EACH = DEEP ? 4000 : 300;

describe('[logic] drawn histories whose emails go through `decide`', () => {
  const found = new Map<string, number>();
  it.each(Array.from({ length: LOTS }, (_x, n) => n))(`lot %i of ${EACH}`, (lot) => {
    const low: string[] = [];
    for (let seed = lot * EACH; seed < (lot + 1) * EACH; seed++) {
      const why = new Set<string>();
      // Of every fiftieth each decision is stored, read back and decided again too.
      playHistory(history(seed), (at) => {
        if (shortOf(at) <= 0) return;
        const limit = limitOf(at);
        if (limit === undefined) low.push(`${seed}: ${shortOf(at)} too low, ${at.steps.join('; ')}`);
        else for (const one of limit.split(' + ')) why.add(one);
      }, seed % 50 === 0);
      for (const w of why) found.set(w, (found.get(w) ?? 0) + 1);
    }
    expect(low).toEqual([]);
  }, DEEP ? 3_600_000 : 120_000);
  afterAll(() => {
    process.stdout.write(`  ${LOTS * EACH} drawn histories; too low at some time${[...found].sort().map(([l, n]) => `; ${l} ${n}`).join('')}\n`);
  });
});

describe('[logic] drawn histories of a card, in any reading order (A39)', () => {
  it('none reads below what the user tracks and still owes', () => {
    const low: string[] = [];
    for (let seed = 0; seed < (DEEP ? 20000 : 1500); seed++) low.push(...cardTooLow(cardHistory(seed), seed % 50 === 0).slice(0, 1).map((x) => `${seed} ${x}`));
    expect(low).toEqual([]);
  }, DEEP ? 3_600_000 : 120_000);
});
