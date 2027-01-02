// A41, A42 and A39 made whole (S-89): a payment's number is read where the user's mark holds that payment; a second receipt
// asks also where several later months are open; a $0.00 beside a card's minimum settles. A43 (S-90): before a receipt pays
// another month by itself, BillTap asks whether it is a payment it has. The number of a bounce stays on the
// mark it ended (S-91; A32). The rows are in `rowsS89.ts` to `rowsS91.ts`. Each
// email is decided by `decide` from the records the ones before it left, and every decision is stored, read back and decided
// again (`balanceRows.ts`).

import { decodeStored, encode } from '../../records/codec';
import { figures, monthsNamed } from './balanceRows';
import type { Played } from './balanceRows';
import { counts, did, last, monthsOf, owes, questions, read } from './mailRows';
import { S89 } from './rowsS89';
import { S90 } from './rowsS90';
import { S91 } from './rowsS91';

const cases = [...S89, ...S90, ...S91].flatMap((row) => row.kinds.map((kind) => ({ id: row.id, kind, row })));

describe('[logic] S-89 to S-91 (A41 to A43, A39, A32): what the months owe, in the listed order', () => {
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

describe('[logic] A43, beside the rows', () => {
  const week = (id: string, more: string): Played[] => {
    const row = S90.find((r) => r.id === id) as (typeof S90)[number];
    return read({ ...row, events: `${row.events}; ${more}` }, 'F');
  };
  it('one that the user called a second payment is not asked about again', () => {
    const again = last(week('90-04', 'Rc(Oct9,10000,#R1)'));
    expect([did(again), again.state.attempts.length]).toEqual(['silent', 2]);
  });
  it('the emails read the other way round: the first one is dated before the payment, and asks too', () => {
    const events = 'S(K,Oct1,10000,pd 10000); Rc(Oct8,10000,#R1); R1=P(K,Oct8,10000); Rc(Oct6,10000,#Q1)';
    expect(questions(last(read({ id: '', kinds: ['F'], events, want: '' }, 'F')))).toEqual(['another_payment_email']);
  });
  it('a mark goes by its own day all the same, where the email that confirmed it gives an earlier one', () => {
    const weekly = { M: '2026-10-05', K: '2026-10-12', N: '2026-10-19' };
    const asked = last(read({ id: '', kinds: ['F'], weekly, events: 'u=U(M,Oct9,10000); Rc(Oct5,10000,#Q1); Rc(Oct12,10000,#R1)', want: '' }, 'F'));
    expect(questions(asked)).toEqual(['another_payment_email']);
  });
  it('a mark that the user called the same payment goes by the day of its receipt too, and keeps the first one', () => {
    const events = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); u=U(K,Oct24,10000); Rc(Oct28,10000,#Q1); Same(K,u,#Q1,Oct28); S(N,Nov1,10000,pd 0); Rc(Nov2,10000,#R1)';
    const asked = last(read({ id: '', kinds: ['F'], events, want: '' }, 'F'));
    expect([questions(asked), asked.proposals.flatMap((p) => p.cards).flatMap((c) => c.payments ?? [])]).toEqual([['another_payment_email'], ['u']]);
    const again = last(read({ id: '', kinds: ['F'], events: `${events}; Same(K,u,#R1,Nov2)`, want: '' }, 'F'));
    expect(again.state.overlays.map((o) => [o.confirmationNumber, o.confirmedOn])).toEqual([['Q1', '2026-10-28']]);
  });
  it('a payment that came back stands no more: the next one asks only which week it pays', () => {
    const weekly = { M: '2026-10-05', K: '2026-10-12', N: '2026-10-19' };
    const played = read({ id: '', kinds: ['F'], weekly, events: 'Rc(Oct5,10000,#Q1); Rt(Oct7,#Q1); Rc(Oct8,10000,#R1)', want: '' }, 'F');
    expect(questions(last(played))).toEqual(['two_cycles']);
  });
});

describe('[logic] A32, beside the rows: the number that a bounce gives a mark', () => {
  const end = (events: string): Played => last(read({ id: '', kinds: ['F'], events: `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); ${events}`, want: '' }, 'F'));
  const owed = (p: Played): string => figures(p.state, monthsNamed('', 'M'), ['K']);
  it('is no conflict: the late receipt of that payment bears another one, and is evidence all the same', () => {
    const late = end('u=U(K,Oct5,10000); Rt(Oct8,10000,#R7); Rc(Oct5,10000,#Q1)');
    expect([did(late), owed(late), late.state.attempts.length]).toEqual(['silent', 'K 10000', 1]);
  });
  it('is not taken over by a confirmation after it', () => {
    const said = end('u=U(K,Oct5,10000); Rt(Oct8,10000,#R7); Same(K,u,#Q2,Oct9)');
    expect(said.state.overlays.map((o) => [o.status, o.confirmationNumber])).toEqual([['failed', 'R7'], ['confirmed', 'Q2']]);
  });
});
