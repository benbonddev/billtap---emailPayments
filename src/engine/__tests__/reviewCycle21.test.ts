// A41, A42 and A39 made whole (S-89): a payment's number is read where the user's mark holds that payment; a second receipt
// asks also where several later months are open; a $0.00 beside a card's minimum settles. The rows are in `rowsS89.ts`. Each
// email is decided by `decide` from the records the ones before it left, and every decision is stored, read back and decided
// again (`balanceRows.ts`).

import { decodeStored, encode } from '../../records/codec';
import { figures } from './balanceRows';
import type { Played } from './balanceRows';
import { counts, did, last, monthsOf, owes, questions, read } from './mailRows';
import { S89 } from './rowsS89';

const cases = S89.flatMap((row) => row.kinds.map((kind) => ({ id: row.id, kind, row })));

describe('[logic] S-89 (A41, A42, A39): what the months owe, in the listed order', () => {
  it.each(cases)('[$id] $kind', ({ kind, row }) => {
    const played = read(row, kind), end = last(played).state;
    expect(owes(row, end, row.want)).toBe(row.want);
    if (row.counts !== undefined) expect(counts(row, end)).toBe(row.counts);
    for (const [n, want] of Object.entries(row.k ?? {})) expect([n, owes(row, (played[Number(n) - 1] as Played).state, 'K')]).toEqual([n, want]);
    for (const [n, want] of Object.entries(row.does ?? {})) expect([n, did(played[Number(n) - 1] as Played)]).toEqual([n, want]);
    for (const n of row.alerts ?? []) expect([n, (played[n - 1] as Played).proposals.flatMap((p) => p.effects).some((e) => e.priority === 'high')]).toEqual([n, true]);
    // No month's balance stands in question at the end.
    expect(Object.keys(monthsOf(row)).filter((m) => figures(end, monthsOf(row), [m]).includes('..'))).toEqual([]);
    const email = last(played.filter((p) => p.proposals.length > 0));
    if (row.last !== undefined) expect(did(email)).toBe(row.last);
    if (row.question !== undefined) expect(questions(email)).toEqual([row.question]);
  });

  it('the records of every row are stored and read back as they are', () => {
    for (const { kind, row } of cases) {
      const { attempts, overlays, cycles } = last(read(row, kind)).state;
      for (const a of attempts) expect(decodeStored('PaymentAttempt', JSON.parse(JSON.stringify(encode('PaymentAttempt', a))))).toEqual(a);
      for (const o of overlays) expect(decodeStored('Overlay', JSON.parse(JSON.stringify(encode('Overlay', o))))).toEqual(o);
      for (const c of cycles) expect(decodeStored('CycleState', JSON.parse(JSON.stringify(encode('CycleState', c))))).toEqual(c);
    }
  });
});

describe('[logic] A41, beside the rows: every other place that ties a mark to an email', () => {
  const play = (events: string): Played[] => read({ id: '', kinds: ['F'], events, want: '' }, 'F');
  const B = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0);';
  it('an autopay\'s receipt with another number than the mark\'s own receipt asks', () => {
    const asked = last(play(`${B} Sch(Oct12,10000,#S1,sent Oct5); u=U(K,Oct7,10000); Rc(Oct7,10000,#Q0); Rc(Oct12,10000,#Q1)`));
    expect([did(asked), questions(asked)]).toEqual(['asks', ['another_payment_email']]);
  });
  it('a receipt with another number than a notice gave the mark on a later month is another payment (A38)', () => {
    const end = last(play('S(K,Oct1,10000,pd 10000); u=U(K,Oct8,10000); Sch(Oct8,10000,#Q0); Rc(Oct14,10000,#Q1)'));
    expect([did(end), end.state.attempts.map((a) => a.confirmationNumber)]).toEqual(['silent', ['Q1']]);
  });
  it('a notice with another number than the mark\'s receipt is of another payment', () => {
    const end = last(play(`${B} u=U(K,Oct12,10000); Rc(Oct12,10000,#Q0); Sch(Oct14,10000,#Q1,sent Oct13)`)).state;
    expect(end.attempts.filter((a) => a.lifecycle === 'scheduled').map((a) => a.confirmationNumber)).toEqual(['Q1']);
  });
});
