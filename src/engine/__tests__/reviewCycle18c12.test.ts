// C18-12, rows (1) to (57): what one month owes, under every reading its own statements allow (C12; D-016 to D-022;
// scenario S-83). The rows and their figures are in `rowsS83.ts`; each is read in every order it names, and every decision
// is stored, read back and decided again (`balanceRows.ts`).

import { MAY, OCTOBER, ends, figures, inOrder } from './balanceRows';
import { S83 } from './rowsS83';

describe('[logic] C18-12 rows (1) to (57), S-83: what K owes in every reading order the row names', () => {
  const cases = S83.flatMap((row) => row.kinds.split(' ').map((kind) => ({ id: row.id, kind, row })));
  it.each(cases)('[C18-12 $id] $kind', ({ kind, row }) => {
    const months = row.set === 'M' ? MAY : OCTOBER;
    const want = typeof row.want === 'string' ? row.want : row.want[kind];
    const wrong = ends({ ...row, months }, kind).map((e) => ({ order: e.order, owes: figures(e.state, months, ['K']) }))
      .filter((e) => e.owes !== `K ${want}`);
    expect(wrong).toEqual([]);
    if (row.each !== undefined) {
      const steps = inOrder({ ...row, months }, kind).map((s) => figures(s.state, months, ['K']).slice(2));
      expect(steps.join(' ')).toBe(row.each);
    }
  });
});
