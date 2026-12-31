// C18-12, rows (58) to (73) and (34): refunds, other months, answers, skips and what an email gives again (C12; D-016 to
// D-022; scenarios S-85a to d). The rows and their figures are in `rowsS85.ts`; each is read in every order it names, and
// every decision is stored, read back and decided again (`balanceRows.ts`).

import { ends, figures, lettersIn, monthsNamed } from './balanceRows';
import { S85 } from './rowsS85';

describe('[logic] C18-12 rows (58) to (73) and (34), S-85: what the months owe in every reading order the row names', () => {
  const cases = S85.flatMap((row) => row.kinds.split(' ').map((kind) => ({ id: row.id, kind, row })));
  it.each(cases)('[C18-12 $id] $kind', ({ kind, row }) => {
    const months = monthsNamed(row.events, row.open);
    const want = typeof row.want === 'string' ? row.want : row.want[kind] as string;
    const wrong = ends({ ...row, months }, kind).map((e) => ({ order: e.order, owes: figures(e.state, months, lettersIn(want)) }))
      .filter((e) => e.owes !== want);
    // X55 apart: those orders are named by the row, and give what it says until the repair.
    expect(wrong.filter((e) => e.owes !== row.x55)).toEqual([]);
    expect(wrong.length > 0).toBe(row.x55 !== undefined);
  });
});
