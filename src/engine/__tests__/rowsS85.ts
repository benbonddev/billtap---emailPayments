// S-85a to d: rows (58) to (73) and (34) of C18-12 as data. Inputs from S-85a to d.inputs.md; what the months owe from
// their results as corrected by REVIEW-C18-S5-B.md and RULING-C18-S5.md. Every figure is worked there by hand.
//
// Events as in `rowsS83.ts`, with every month lettered (L, M, K, N, Z), and: `Sdue` a statement that prints only its due
// date, `Snd` an email that prints no date at all, `Ans` the user's answer, `Skip`, `Whole`, `Kept` a month's own statement
// of a day after its due date, `C#n` a refund that carries number n. A row is read in every order unless it says `listed`.

import type { Row } from './rowsS83';

export interface LetteredRow extends Omit<Row, 'set'> {
  /**
   * X55, still to be repaired: a month that a statement closed keeps the first $0.00's day. An order that reads both
   * $0.00s before the month's payment came back, or before its own bill, then gives this in place of `want`.
   */
  readonly x55?: string;
  /** Months listed though no event names them. */
  readonly open?: string;
  readonly second?: true;
}

type Short = readonly [id: string, kinds: string, events: string, want: Row['want'], more?: { open?: string; listed?: true; second?: true; x55?: string }];

const FV = 'F V';
const P12 = 'p1=P(K,Oct8,10000); p2=P(K,Oct12,10000)';

const refunds: readonly Short[] = [
  ['58-01a', FV, `S1; ${P12}; C(Oct18,10000); R(p1,Oct22)`, 'K 0..10000'],
  ['58-01b', FV, `S1; ${P12}; C(Oct18,10000); R(p2,Oct22)`, 'K 0..10000'],
  ['58-02a', 'F', `${P12}; C(Oct18,10000); R(p1,Oct22)`, 'K 0..10000'],
  ['58-02b', 'F', `${P12}; C(Oct18,10000); R(p2,Oct22)`, 'K 0..10000'],
  ['58-03a1', FV, `S1; ${P12}; C(Oct25,10000); Kept(K,Nov1,0); R(p1,Nov3)`, 'K 0..10000'],
  ['58-03a2', FV, `S1; ${P12}; C(Oct25,10000); Kept(K,Nov1,0); R(p2,Nov3)`, 'K 0..10000'],
  ['58-03a3', 'F', `${P12}; C(Oct25,10000); Kept(K,Nov1,0); R(p1,Nov3)`, 'K 0..10000'],
  ['58-03b1', FV, `S1; ${P12}; C(Oct25,10000); S(N,Nov1,0,pd 0); R(p1,Nov3)`, 'K 0..10000; N 0'],
  ['58-03b2', FV, `S1; ${P12}; C(Oct25,10000); S(N,Nov1,0,pd 0); R(p2,Nov3)`, 'K 0..10000; N 0'],
  ['58-04', FV, `S1; ${P12}; R(p1,Oct22); C(Oct18,10000)`, 'K 0..10000', { listed: true }],
  ['58-05', FV, `S1; ${P12}; R(p1,Oct22); C(Oct18,4000)`, 'K 0..4000', { listed: true }],
  ['58-06', FV, `S1; ${P12}; C(Oct18,10000)`, 'K 0'],
  ['58-07', FV, 'S1; p1=P(K,Oct8,10000); C(Oct18,10000)', 'K 0'],
  ['58-08', FV, `S1; ${P12}; C(Oct18,4000)`, 'K 0'],
  ['58-09', FV, `S1; ${P12}; R(p1,Oct22)`, 'K 0'],
  ['58-10', FV, `S1; ${P12}; C(Oct18,4000); R(p1,Oct22)`, 'K 0..4000'],
  ['58-11', FV, `S1; ${P12}; C(Oct17,4000); C(Oct18,4000); R(p1,Oct22)`, 'K 0..8000'],
  ['58-12', FV, `S1; ${P12}; C(Oct18,4000); c2=C(Oct18,4000); R(p1,Oct22)`, 'K 0..8000'],
  ['58-13', FV, `S1; ${P12}; C#77(Oct18,4000); c2=C#77(Oct18,4000); R(p1,Oct22)`, 'K 0..4000'],
  ['58-14a', FV, 'S1; p=P(K,Oct8,13000); C(Oct18,3000); R(p,Oct22)', 'K 10000..13000'],
  ['58-14b', 'F', 'p=P(K,Oct8,13000); C(Oct18,3000); R(p,Oct22)', 'K 10000..13000'],
  ['58-15', FV, `S1; ${P12}; p3=P(K,Oct16,10000); C(Oct18,10000); R(p1,Oct22)`, 'K 0'],
  ['58-16', FV, `S1; ${P12}; C(Oct18,10000); R(p1,Oct22); p3=P(K,Oct25,10000)`, 'K 0'],
  ['58-17', FV, 'S1; p=P(K,Oct4,10000); R(p,Oct9); q=P(K,Oct10,10000); C(Oct14,2000)', 'K 0'],
  ['58-18', FV, `S1; ${P12}; Cu(Oct18,10000); R(p1,Oct22)`, 'K 0'],
  ['58-19', FV, `S1; ${P12}; S(N,Oct20,0,pd 0); R(p1,Oct23)`, 'K 0..10000; N 0'],
  ['58-21', FV, 'S1; p=P(K,Oct8,13000); S(N,Oct20,7000,pd 0); R(p,Oct23)', 'K 10000..13000; N 7000'],
  ['58-22', FV, `S1; ${P12}; C(Oct18,4000); S(N,Oct20,4000,pd 0); R(p1,Oct23)`, 'K 0..10000; N 4000'],
  ...([['a', 8000], ['b', 10000], ['c', 12000]] as const).flatMap(([n, cents]): Short[] => ['p1', 'p2'].map((p) =>
    [`58-23${n}-${p}`, FV, `S1; ${P12}; S(N,Oct20,${cents},pd 0); R(${p},Oct23)`, `K 0..10000; N ${cents}`])),
  ['58-24', FV, `S1; ${P12}; S(N,Oct20,10000,pd 0); R(p1,Oct23); Ans(K,Oct25,0)`, 'K 0; N 10000'],
  ['58-25', FV, `S1; ${P12}; S(N,Oct20,10000,pd 0); R(p1,Oct23); Ans(K,Oct25,0); R(p2,Oct27)`, 'K 10000'],
  ['58-26', FV, `S1; ${P12}; S(N,Oct20,10000,pd 0); R(p1,Oct23); Ans(K,Oct25,10000)`, 'K 10000'],
  ['58-27', FV, `S1; ${P12}; S(N,Oct20,10000,pd 0); R(p1,Oct23); Ans(K,Oct25,10000); p3=P(K,Oct28,10000)`, 'K 0'],
  ['59-01', 'V F', 'p=P(K,Oct1,5000); S(K,Oct8,5000)', { V: 'K 0..5000', F: 'K 5000' }],
  ['59-02', 'V F', 'p=P(K,Oct1,5000); S(K,Oct3,5000)', { V: 'K 0', F: 'K 5000' }],
  ['59-03', 'V F', 'p=P(K,Oct1,5000); S(K,Oct3,5000); S(K,Oct5,5000)', { V: 'K 0..5000', F: 'K 5000' }],
  ['59-04', FV, 'p=P(K,Oct4,10000); S(K,Oct9,3000)', 'K 0..3000'],
  ['59-05', FV, 'p=P(K,Oct1,10000); S(K,Oct3,10000)', 'K 0'],
  ['59-06', FV, 'S1; p=P(K,Oct23,6000); PD(K,Oct22,4000)', 'K 4000'],
  ['59-07', FV, 'S1; p=P(K,Oct23,10000); PD(K,Oct22,500)', 'K 0..500'],
  ['59-08', FV, 'S1; PD(K,Oct22,10000); p=P(K,Oct24,10000)', 'K 0'],
  ['59-09', FV, 'S1; PD(K,Oct22,10000); p=P(K,Oct24,11000)', 'K 0'],
  ['59-10', FV, 'S1; PD(K,Oct22,11000); p=P(K,Oct24,5000)', 'K 6000..11000'],
  ['59-11', FV, 'Sdue(K,sent Oct8,0); p=P(K,Oct4,10000); R(p,Oct12)', 'K 10000'],
  ['59-12', 'F', 'p=P(K,Oct6,15000); q=P(K,Oct8,10000); R(p,Oct12)', 'K 0..5000'],
  ['59-13a', 'F', 'p=P(K,Oct6,15000); q=P(K,Oct8,10000); Kept(K,Nov1,0); R(p,Nov3)', 'K 0..5000'],
  ['59-13b', 'F', 'p=P(K,Oct6,15000); q=P(K,Oct8,10000); S(N,Nov1,0,pd 0); R(p,Nov3)', 'K 0..15000; N 0'],
  ['59-14a', 'F', 'p=P(K,Oct6,15000); q=P(K,Oct8,10000)', 'K 0'],
  ['59-14b', 'F', 'p=P(K,Oct6,15000); q=P(K,Oct8,10000); Kept(K,Nov1,0)', 'K 0'],
  ['59-14c', 'F', 'p=P(K,Oct6,15000); q=P(K,Oct8,10000); S(N,Nov1,0,pd 0)', 'K 0'],
  ['60-01', FV, 'S1; p=P(K,Oct2,6000); q=P(K,Oct2,4000); C(Oct5,10000); S(K,Oct8,10000)', 'K 10000'],
  ['60-02', FV, 'S1; p=P(K,Oct2,6000); q=P(K,Oct2,4000); C(Oct5,10000); S(K,Oct8,10000); r=P(K,Oct15,10000)', 'K 0'],
  ['60-03', FV, 'S1; p=P(K,Oct2,3000); q=P(K,Oct4,7000); C(Oct5,7000); S(K,Oct8,7000)', 'K 0..7000'],
  ['60-04', FV, 'S1; p=P(K,Oct2,10000); C(Oct4,10000); S(K,Oct13,10000)', 'K 10000'],
  ['60-05a', FV, 'S1; p=P(K,Oct2,10000); C(Oct5,4000); S(K,Oct8,4000)', 'K 4000'],
  ['60-05b', FV, 'S1; p=P(K,Oct4,10000); C(Oct5,4000); S(K,Oct8,4000)', 'K 4000'],
  ['60-06', FV, 'S1; p=P(K,Oct2,10000); C(Oct4,4000)', 'K 0'],
  ['60-07', FV, 'S1; p=P(K,Oct2,10000); S(K,Oct8,10000); C(Oct9,4000)', 'K 0..10000'],
  ['60-08', FV, 'S1; p=P(K,Oct2,10000); Sdue(K,sent Oct8,10000); C(Oct9,4000)', 'K 0'],
  ['60-09', FV, 'S1; p=P(K,Oct2,6000); C(Oct3,6000); q=P(K,Oct4,10000); C(Oct5,10000); S(K,Oct8,10000)', 'K 10000'],
  ['60-10', FV, 'p=P(K,Oct5,13000); C(Oct8,4000); S(K,Oct13,1000)', { F: 'K 1000', V: 'K 0..1000' }],
  ['60-12', FV, 'S1; p=P(K,Oct5,10000); C(Oct8,4000); q=P(K,Oct15,4000); R(q,Oct20)', 'K 0..4000'],
  ['60-13', FV, 'S1; p=P(K,Oct5,10000); S(K,Oct6,0); C(Oct8,4000); q=P(K,Oct15,4000); R(q,Oct20)', 'K 0..4000'],
  ['60-14', FV, 'S1; p=P(K,Oct5,10000); C(Oct8,10000); q=P(K,Oct15,10000); R(q,Oct20)', 'K 0..10000'],
  ['60-15a', FV, 'S1; p=P(K,Oct5,10000); C(Oct8,10000); q=P(K,Oct15,10000); Kept(K,Nov1,0); R(q,Nov3)', 'K 0..10000'],
  ['60-15b', FV, 'S1; p=P(K,Oct5,10000); C(Oct8,10000); q=P(K,Oct15,10000); S(N,Nov1,0,pd 0); R(q,Nov3)', 'K 0..10000'],
  ['60-16', FV, 'S1; p=P(K,Oct5,6000); q=P(K,Oct6,4000); C(Oct8,6000); R(q,Oct12)', 'K 4000..10000'],
  ['60-17', FV, 'S1; p=P(K,Oct4,10000); q=P(K,Oct6,10000); R(p,Oct10); C(Oct12,4000)', 'K 0..4000'],
  ['60-18', FV, 'S1; p=P(K,Oct4,13000); R(p,Oct10); C(Oct12,3000)', 'K 10000..13000'],
  ['60-19', FV, 'S1; a=P(K,Oct5,10000); b=P(K,Oct6,10000); R(a,Oct8); c=P(K,Oct9,10000); C(Oct12,10000); R(b,Oct14)', 'K 0..10000'],
  ['60-20', FV, 'S1; a=P(K,Oct5,10000); R(a,Oct8); b=P(K,Oct9,15000); C(Oct12,5000); R(b,Oct14)', 'K 10000..15000'],
  ['60-21', FV, 'S1; a=P(K,Oct5,10000); R(a,Oct8); b=P(K,Oct9,10000); C(Oct12,2000)', 'K 0'],
  ['60-22', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct8,none); R(a,Oct12)', 'K 0..10000'],
  ['60-23', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct8,none)', 'K 0'],
  ['60-24', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C#5(Oct8,4000); C#5(Oct9,4000); R(a,Oct12)', 'K 0..4000'],
  ['60-25', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct8,4000); c2=C(Oct8,4000); R(a,Oct12)', 'K 0..8000'],
  ['60-26a', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct10,10000); R(a,Oct12); Kept(K,Nov1,0)', 'K 0'],
  ['60-26b', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct10,10000); R(a,Oct12); S(N,Nov1,0,pd 0)', 'K 0'],
  ['60-27', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct8,10000); Ans(K,Oct10,0); R(a,Oct14)', 'K 0..10000'],
  ['60-28', FV, 'S1; p=P(K,Oct4,6000); C(Oct6,2000); S(K,Oct12,6000)', 'K 6000'],
  ['60-29', FV, 'S1; p=P(K,Oct4,6000); C(Oct6,2000); S(K,Oct12,6000); q=P(K,Oct13,6000)', 'K 0'],
  ['60-30', FV, 'S1; p=P(K,Oct4,10000); C(Oct6,4000); Ans(K,Oct10,4000)', 'K 4000'],
  ['60-31', FV, 'S1; a=P(K,Oct4,10000); R(a,Oct8); C(Oct9,10000)', 'K 10000'],
  ['60-32', FV, 'S1; a=P(K,Oct4,6000); b=P(K,Oct5,4000); R(a,Oct8); C(Oct9,6000)', 'K 6000..10000'],
  ['60-33', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); n=P(N,Oct18,10000); C#n(Oct19,10000); R(a,Oct22)', 'K 0..10000; N 0'],
  ['60-33c', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); n=P(N,Oct8,10000); C#n(Oct9,10000); R(a,Oct12)', 'K 0'],
  ['60-34', FV, 'S1; a=P(K,Oct26,10000); S(N,Nov1,10000); b=P(K,Nov2,10000); S(N,Nov10,0); R(a,Nov12)', 'K 0..10000; N 0'],
  ['60-35', FV, 'S1; a=P(K,Oct26,10000); S(N,Nov1,10000); b=P(K,Nov2,10000); R(a,Nov12)', 'K 0..10000; N 10000'],
  ['60-36', FV, 'S1; a=P(K,Oct26,13000); S(N,Nov1,10000); S(N,Nov10,7000); R(a,Nov12)', 'K 10000..13000; N 7000'],
  ['60-37', FV, 'S1; a=P(K,Oct26,11000); S(N,Nov1,8000); R(a,Nov12)', { F: 'K 10000..11000', V: 'K 10000..11000; N 8000' }],
  ['60-38a', FV, 'a=P(K,Oct1,10000); S(K,Oct10,10000); b=P(K,Oct12,10000); Kept(K,Nov1,0); R(b,Nov3)', { F: 'K 0..10000', V: 'K 10000' }],
  ['60-38b', FV, 'a=P(K,Oct1,10000); S(K,Oct10,10000); b=P(K,Oct12,10000); S(N,Nov1,0,pd 0); R(b,Nov3)', { F: 'K 0..10000; N 0', V: 'K 10000; N 0' }],
  ['60-39', 'F', 'PD(K,Oct22,10000); p=P(K,Oct23,10500)', 'K 0'],
  ['60-40', 'F', 'S1; PD(K,Oct22,10000); p=P(K,Oct23,10500)', 'K 0'],
  ['60-41a', 'F', 'PD(K,Oct22,11000); p=P(K,Oct23,11500)', 'K 0..11000'],
  ['60-41b', 'F', 'S1; PD(K,Oct22,11000); p=P(K,Oct23,11500)', 'K 0..11000'],
  ['60-42', FV, 'a=P(K,Oct10,10000); R(a,Oct14); u=U(K,Oct12,10000)', 'K 0..10000'],
  ['60-43', FV, 'a=P(K,Oct10,10000); R(a,Oct14); u=U(K,Oct12,9000)', 'K 1000'],
  ['60-44', FV, 'a=P(K,Oct10,10000); R(a,Oct14); u=U(K,Oct15,10000)', 'K 0'],
  ['60-45', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct8,10000); NotPaid(K,Oct9,a)', 'K 0'],
  ['60-46', FV, 'S1; a=P(K,Oct4,10000); b=P(K,Oct6,10000); C(Oct8,10000); NotPaid(K,Oct9,a); R(b,Oct14)', 'K 10000'],
];

const A12 = 'a=P(K,Oct5,10000); b=P(K,Oct12,10000)';

const others: readonly Short[] = [
  ['61-01', FV, `S1; ${A12}; S(N,Nov8,1000,pd 0); R(b,Nov12)`, 'K 0..10000; N 1000'],
  ['61-02a', FV, 'S1; a=P(K,Oct5,13000); S(N,Nov8,8500,pd 0); R(a,Nov12)', 'K 10000..13000; N 8500'],
  ['61-02b', FV, 'S1; a=P(K,Oct5,13000); S(N,Nov8,10000,pd 0); R(a,Nov12)', 'K 10000..13000; N 10000'],
  ['61-03', FV, `S1; ${A12}; S(N,Nov8,10000,pd 0); R(b,Nov12)`, 'K 0..10000; N 10000'],
  ['61-04a', FV, `S1; ${A12}; S(N,Nov8,0,pd 0); R(b,Nov12); S(N,Nov14,10000)`, 'K 0..10000; N 10000'],
  ['61-04b', FV, `S1; ${A12}; S(N,Nov8,0,pd 0); R(b,Nov12); S(N,Nov14,2000)`, 'K 0..10000; N 2000'],
  ['61-05', FV, `S1; ${A12}; S(N,Nov8,10000,pd 0); R(b,Nov12)`, 'M 0; K 0..10000; N 10000', { open: 'M' }],
  ['61-06', FV, `S1; ${A12}; S(N,Nov8,10000,pd 0)`, 'M 0; K 0; N 10000', { open: 'M' }],
  ['61-07', FV, 'S1; b=P(K,Oct12,20000); S(N,Nov8,10000,pd 0); R(b,Nov12)', 'M 0; K 10000..20000; N 10000', { open: 'M' }],
  ['61-08', FV, 'S1; b=P(M,Oct12,20000); S(N,Nov8,10000,pd 0); R(b,Nov12)', { F: 'M 10000..20000; K 0; N 10000', V: 'M 20000; K 0; N 10000' }],
  ['61-09', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov8,10000,pd 0); R(a,Nov12)', 'M 0; K 10000; N 10000', { open: 'M' }],
  ['61-10', FV, `S1; m=P(M,Sep10,10000); ${A12}; S(N,Nov8,10000,pd 0); R(b,Nov12)`, 'M 0; K 0..10000; N 10000'],
  ['61-11', FV, 'S1; p=P(K,Oct10,10000); PD(K,Oct22,10000)', 'K 10000'],
  ['61-12', FV, 'S1; p=P(K,Oct10,10000); PD(K,Oct22,10000); q=P(K,Oct23,10500)', 'K 0'],
  ['61-13', FV, 'S1; p=P(K,Oct10,3000); PD(K,Oct22,7000); q=P(K,Oct23,7500)', 'K 0'],
  ['61-14', FV, 'S1; a=P(K,Oct5,10000); b=P(K,Oct6,10000); C(Oct10,4000); R(b,Oct14)', 'K 0..4000'],
  ['61-15', FV, 'S1; a=P(K,Oct5,10000); b=P(K,Oct6,10000); C(Oct10,4000); R(b,Oct14); PD(K,Nov5,4000)', 'K 4000'],
  ['61-16', FV, 'S1; a=P(K,Oct5,10000); C(Oct10,4000); PD(K,Nov5,4000); R(a,Nov8)', 'K 14000'],
  ['61-17', FV, 'S1; p=P(K,Oct2,10000); C(Oct5,10000); StillPaid(K,Oct6); S(K,Oct8,10000)', 'K 0..10000'],
  ['61-18', FV, 'S1; p=P(K,Oct2,10000); C(Oct5,10000); StillPaid(K,Oct6)', 'K 0'],
  ['61-19a', FV, 'S(K,Oct1,10000); S(B:K,Oct1,10000); a=P(K,Oct4,10000); b=P(K,Oct6,10000); C2(Oct10,10000); R(a,Oct14)', 'K 0..10000; B:K 10000', { second: true }],
  ['61-20', FV, 'S(K,Oct1,10000); S(B:K,Oct1,10000); a=P(K,Oct4,10000); b=P(K,Oct6,10000); C2(Oct10,10000)', 'K 0; B:K 10000', { second: true }],
  ['61-21', FV, 'S(K,Oct1,10000); S(B:K,Oct1,10000); a=P(K,Oct4,10000); b=P(K,Oct6,10000); C2(Oct10,10000); R(a,Oct14); c=P(K,Oct15,10000)', 'K 0; B:K 10000', { second: true }],
  ['61-22', FV, 'S(K,Oct1,10000); S(B:K,Oct1,10000); p=P(K,Oct4,10000); C2(Oct6,10000); S(K,Oct10,10000)', 'K 0..10000; B:K 10000', { second: true }],
  ['61-23', FV, 'S1; p=P(K,Oct4,10000); C(Oct6,10000); S(K,Oct10,10000)', 'K 10000'],
  ['61-24', FV, 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,10000); S(N,Nov10,10000,pd 0)', 'K 0; N 0..10000'],
  ['61-25', FV, 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,10000); S(N,Nov10,10000,pd 0); R(p,Nov13)', 'K 0; N 10000..20000'],
  ['61-26', FV, 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,6000); S(N,Nov10,10000,pd 4000)', 'K 4000; N 4000..10000'],
  ['61-27', FV, 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,6000); S(N,Nov10,10000,pd 4000); R(p,Nov13)', 'K 4000; N 10000..16000'],
  ['61-28a', FV, 'S1; S(N,Nov4,10000,pd 10000); S(N,Nov10,10000,pd 0); u=U(N,Nov13,10000)', 'K 0; N 0..10000'],
  ['61-28b', FV, 'S1; S(N,Nov4,10000,pd 10000); S(N,Nov10,10000,pd 0); u=U(N,Nov13,10000); R(u,Nov19)', 'K 0; N 10000..20000'],
  ['61-29', FV, 'S1; S(N,Nov4,10000,pd 10000); S(N,Nov10,10000,pd 4000); u=U(N,Nov13,6000); R(u,Nov19)', 'K 4000; N 10000..16000'],
  ['61-30', FV, 'S1; S(N,Nov1,10000,pd 0); p=P(N,Nov5,10000); R(p,Nov9)', 'K 0; N 10000'],
  ['61-31', FV, 'S1; S(N,Nov1,10000,pd 0); u=U(K,Nov2,10000); p=P(N,Nov5,10000); R(p,Nov9)', 'K 0; N 10000'],
  ['61-32', FV, 'S1; p=P(N,Oct31,10000); S(N,Nov1,10000,pd 0); R(p,Nov9)', 'K 0; N 10000..20000'],
  ['61-33', FV, 'S1; Kept(K,Oct19,0); S(N,Nov6,7777,pd 0); p=P(K,Nov8,4000); R(p,Nov10)', 'K 0..4000; N 7777'],
  ['61-34', FV, 'S1; Kept(K,Oct19,0); S(N,Nov6,7777,pd 0); p=P(K,Nov12,4000); R(p,Nov14)', 'K 0; N 7777'],
  ['61-35', FV, `S1; ${A12}; S(N,Nov1,0); n=P(N,Nov5,10000); R(n,Nov8)`, 'K 0; N 0..10000'],
  ['61-36', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov1,0); n=P(N,Nov5,10000); R(n,Nov8)', 'K 0; N 10000'],
  ['61-37', FV, 'a=P(K,Oct10,10000); R(a,Oct14); u=U(K,Oct14,10000)', 'K 0'],
  ['61-38', FV, 'S1; p=P(K,Oct4,10000); C(Oct7,3000); q=P(K,Oct9,3000); R(q,Oct9)', 'K 0..3000'],
  ['62-01', 'F6000', 'S(K,Oct1,6000); p=P(K,Oct10,6000); S(N,Nov1,15000,pd 0); q=P(K,Nov2,6000); S(N,Nov8,9000,pd 0); R(q,Nov12)', 'K 0..6000; N 9000'],
  ['62-02', FV, 'S(M,Sep4,10000); p=P(K,Sep20,10000); Sdue(M,sent Sep24,0); S1; q=P(K,Oct10,10000); S(N,Nov1,10000,pd 0); R(q,Nov5)', { F: 'M 0; K 0..10000; N 10000', V: 'M 0; K 10000; N 10000' }],
  ['62-03', FV, 'S1; a=P(K,Oct5,10000); b=P(K,Oct6,10000); S(N,Nov4,12000,pd 0); R(b,Nov9)', 'K 0..10000; N 12000'],
  ['62-04a', FV, `S1; ${A12}; S(N,Nov8,10000,pd 0); R(b,Nov12); c=P(K,Nov12,10000)`, 'K 0..10000; N 10000'],
  ['62-04b', FV, `S1; ${A12}; S(N,Nov8,10000,pd 0); R(b,Nov12); c=U(K,Nov12,10000)`, 'K 0..10000; N 10000'],
  ['62-05', FV, `S1; ${A12}; S(N,Nov8,10000,pd 0); R(b,Nov12); c=P(K,Nov14,10000)`, 'K 0'],
  ['62-06', FV, 'S1; a=P(K,Oct28,10000); S(N,Nov1,10000,pd 0); R(a,Nov5); b=P(K,Nov6,10000)', 'K 0..10000; N 10000'],
  ['62-07', FV, 'S1; a=P(K,Oct28,10000); S(N,Nov1,10000,pd 0); R(a,Nov5); b=P(K,Nov8,10000)', 'K 0'],
  ['62-08', FV, `S1; ${A12}; R(b,Oct16); S(N,Nov8,10000,pd 0)`, 'K 0; N 10000'],
  ['62-09', FV, `S1; ${A12}; R(b,Nov12)`, 'K 0'],
  ['62-10', FV, `S1; ${A12}; R(b,Nov20)`, 'K 0..10000'],
  ['62-11', FV, `S1; ${A12}; R(b,Nov20); c=P(K,Nov21,10000)`, 'K 0'],
  ['62-12', FV, `S1; ${A12}; n=P(N,Nov3,3000); Whole(N,Nov3,3000); R(b,Nov12)`, 'K 0..10000; N 0'],
  ['62-13', FV, `S1; ${A12}; n=P(N,Nov3,10000); R(b,Nov12)`, 'K 0..10000; N 0'],
  ['62-14', 'F', `S1; ${A12}; n=P(N,Nov3,3000); R(b,Nov12)`, 'K 0..10000; N 7000'],
  ['62-15', FV, 'p=P(K,Sep20,10000); S(K,Oct1,10000,pd 0)', 'M 0; K 0..10000', { open: 'M' }],
  ['62-16', FV, 'S1; p=P(K,Oct23,5000); PD(K,Oct22,6000)', 'K 1000..6000'],
  ['62-17', FV, 'S1; PD(K,Oct22,6000); p=P(K,Oct23,5000); q=P(K,Oct26,1000)', 'K 0..6000', { listed: true }],
  ['62-18', FV, 'S1; p=P(K,Oct23,5000); q=P(K,Oct26,1000); PD(K,Oct22,6000)', 'K 4000..6000', { listed: true }],
];

const words: readonly Short[] = [
  ['63-01', FV, 'S1; a=P(K,Oct28,10000); S(N,Nov8,0); R(a,Nov9); b=P(K,Nov10,10000)', 'K 0..10000; N 0'],
  ['63-02', 'F', 'S1; a=P(K,Oct5,10000); b=P(K,Oct6,10000); Skip(M,Oct7); R(a,Oct20)', 'M 0; K 0..10000'],
  ['63-03', 'F', 'S(M,Sep2,10000); m=P(M,Sep4,10000); S(M,Sep5,11000); S1; a=P(K,Oct5,10000); c=P(K,Oct6,1000); Ans(M,Oct7,0); R(c,Oct20)', 'K 0..1000; M 0..1000'],
  ['63-04a', 'F', 'S1; m=P(M,Oct5,10000); a=P(K,Oct5,10000); b=P(K,Oct6,10000); R(a,Oct20)', 'K 0; M 0'],
  ['63-04a2', 'F', 'S1; m=P(M,Oct5,10000); a=P(K,Oct5,10000); b=P(K,Oct6,10000); R(b,Oct20)', 'K 0; M 0'],
  ['63-04b', FV, 'S1; m=P(M,Sep20,10000); a=P(K,Oct5,10000); b=P(K,Oct6,10000); R(a,Oct20)', 'K 0; M 0'],
  ['63-04b2', FV, 'S1; m=P(M,Sep20,10000); a=P(K,Oct5,10000); b=P(K,Oct6,10000); R(b,Oct20)', 'K 0; M 0'],
  ...(['Nov3', 'Nov10'] as const).flatMap((d): Short[] => ([2000, 3000] as const).flatMap((cents): Short[] => ['a', 'b'].map((x) =>
    [`63-05 ${d} ${cents} ${x}`, 'F', `S1; ${A12}; n=P(N,${d},${cents}); R(${x},Nov12)`, `K 0..10000; N ${10000 - cents}`]))),
  ['63-06', FV, `S1; ${A12}; Skip(N,Oct13); R(a,Oct25)`, 'K 0..10000; N 0'],
  // The notice is read once October is paid, so that it is about November; a notice read before is October's.
  ['63-07a', 'F', `S1; ${A12} | * Sched(N,sent Nov8,2000 on Nov14); R(b,Nov12)`, 'K 0..10000'],
  ['63-07b', 'F', `S1; ${A12}; Smin(N,Nov8,2500); R(b,Nov12)`, 'K 0..10000'],
  ['63-08', 'F', `S1; ${A12}; Smin(N,Nov8,2500); R(b,Oct16)`, 'K 0'],
  ['63-09', 'F', `S1; ${A12} | * Sched(N,sent Nov8,2000 on Nov14); R(b,Oct30)`, 'K 0..10000'],
  ['63-10', 'F', `S1; ${A12} | * Sched(N,sent Nov8,2000 on Nov14); R(b,Oct14)`, 'K 0'],
  ['63-11', 'F', `S1; ${A12}; Cancel(N); R(b,Oct25)`, 'K 0..10000'],
  ['63-12', 'F', `S1; ${A12}; Old(K,Oct14); R(b,Oct25)`, 'K 0'],
  ['63-13a', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov1,10000); b=P(K,Nov8,10000); R(a,Nov12)', 'K 0..10000; N 10000'],
  ['63-13b', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov1,10000); b=P(K,Nov8,10000); R(a,Nov19)', 'K 0..10000; N 10000'],
  ['63-14', 'F', 'S1; a=P(K,Oct28,10000); b=P(K,Nov2,10000); S(N,Nov1,0); n=P(N,Nov5,10000); R(n,Nov8)', 'K 0; N 0..10000'],
  ['63-15', 'F', 'S1; a=P(K,Oct28,10000); b=P(K,Nov7,10000); S(N,Nov1,0); n=P(N,Nov5,10000); R(n,Nov8)', 'K 0; N 10000'],
  ['63-16', FV, 'S1; a=P(K,Oct5,10000); Kept(K,Oct20,0); R(a,Oct25); PD(K,Oct28,10000); b=P(K,Oct30,6000)', 'K 4000'],
  ['64-01', 'F', 'p=P(K,Oct1,10000); S(K,Oct10,10000)', 'K 0..10000'],
  ['64-02', 'F', 'p=P(K,Oct4,10000); S(K,Oct10,10000)', 'K 0..10000'],
  ['64-03', 'F', 'p=P(K,Oct5,10000); S(K,Oct10,10000)', 'K 0'],
  ['64-04', 'F', 'p=P(K,Oct1,4000); S(K,Oct10,10000)', 'K 6000..10000'],
  ['64-05', 'F', 'p=P(K,Oct1,10000); q=P(K,Oct12,10000); S(K,Oct10,10000)', 'K 0'],
  ['64-06', 'F', 'p=P(K,Sep20,10000); S1; Skip(M,Oct3)', 'M 0; K 0..10000'],
  ['64-07a', FV, `S1; ${A12}; c=P(K,Oct20,10000); S(N,Nov8,0); R(a,Nov12); Ans(K,Nov13,0)`, 'K 0; N 0..10000'],
  ['64-07b', FV, `S1; ${A12}; c=P(K,Oct20,10000); S(N,Nov8,0); R(a,Nov12); Ans(K,Nov13,0); R(b,Nov20)`, 'K 0..10000; N 0..10000'],
  ['64-08a', 'F', `S1; ${A12}; Move(N,Dec10); R(b,Nov19)`, 'K 0..10000'],
  ['64-09', 'F', 'S1; S(N,Nov4,10000,pd 10000); p=P(N,Nov9,6000); S(N,Nov10,10000,pd 4000)', 'K 4000; N 4000..10000'],
  ['64-10', 'F', 'S1; a=P(K,Oct12,10000); S(N,Nov1,10000); b=P(K,Nov3,13000); R(a,Nov12)', 'K 0..10000; N 10000'],
  ['65-01', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov8,10000,pd 0); b=P(K,Nov14,10000); R(a,Nov20)', 'K 0..10000; N 10000'],
  ['65-02', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov8,10000,pd 0); b=P(K,Nov14,10000); R(b,Nov20)', 'K 0'],
  ['65-03', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov8,10000,pd 0); R(a,Nov12); b=P(K,Nov14,10000)', 'K 0'],
  ['65-04', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov8,10000,pd 0); R(a,Nov12); b=P(K,Nov14,10000); c=P(K,Nov15,10000); R(b,Nov20)', 'K 0..10000'],
  ['65-05', 'F', 'S1; a=P(K,Oct5,10000); e=P(K,Oct12,8000); R(e,Nov10); n=P(N,Nov12,2000); Whole(N,Nov12,2000)', 'K 0..8000; N 0'],
  ['65-06', 'F', 'S1; a=P(K,Oct5,10000); e=P(K,Oct12,8000); R(e,Oct14); n=P(N,Nov12,2000); Whole(N,Nov12,2000)', 'K 0'],
  ['65-07', 'F', 'S1; a=P(K,Oct13,10000); R(a,Oct17); b=P(K,Oct18,10000); n=P(N,Nov12,10000)', 'K 0'],
  ['65-08', 'F', `S1; ${A12}; R(b,Oct20); S(N,Nov8,10000); n=P(N,Nov12,10000)`, 'K 0'],
  ['65-09', FV, 'S(M,Sep3,10000); m=P(M,Sep20,10000); S(K,Oct1,10000,pd 0); a=P(K,Oct3,10000); b=P(K,Oct5,10000); R(b,Oct10)', 'M 0; K 0'],
  ['65-10', FV, 'S(M,Sep3,10000); S(K,Oct1,10000,pd 0); a=P(K,Oct3,10000); b=P(K,Oct5,10000); R(b,Oct10)', 'M 0; K 0..10000'],
  ['65-11', FV, `S1; ${A12}; C(Oct20,10000); R(b,Nov10)`, 'K 0..10000'],
  ['66-01a', 'F', 'p=P(K,Sep30,10000); S1; Skip(M,Oct2)', 'M 0; K 0..10000'],
  ['66-01b', 'F', 'p=P(K,Sep30,10000); Skip(M,Oct2); S1', 'M 0; K 0..10000'],
  ['66-02', 'F', 'p=P(K,Oct3,10000); S1; Skip(M,Oct4)', 'M 0; K 0'],
  ['66-03', 'F', 'm=P(M,Sep5,10000); p=P(K,Sep30,10000); S1', 'M 0; K 0'],
  ['66-04', 'F', 'p=P(K,Oct1,10000); S(K,Oct10,10000); S(N,Nov4,10000); n=P(N,Nov9,10000); Ans(K,Nov10,0); S(N,Nov12,10000)', 'K 0; N 0..10000', { open: 'M' }],
  ['66-05', 'F', 'u=Us(K,Oct5,10000); p=P(K,Oct12,10000); S(N,Nov8,0,pd 0); R(p,Nov12)', 'K 0..10000; N 0', { open: 'M' }],
  ['66-06', 'F', 'u=Us(K,Oct5,10000); p=P(K,Oct12,10000); C(Oct16,10000); R(p,Oct20)', 'K 0..10000', { open: 'M' }],
  ['66-07', 'F', 'p=P(K,Oct10,10000); R(p,Oct14); u=Us(K,Oct9,10000)', 'K 0..10000', { open: 'M' }],
  ['66-08', 'F', 'u=Us(K,Oct9,9000)', 'K 0', { open: 'M' }],
  ['66-09', 'F', `S(M,Sep3,10000); S1; ${A12}; R(b,Oct20); Kept(M,Oct22,0)`, 'M 0; K 0..10000'],
  ['66-10', 'F', `S(M,Sep3,10000); m=P(M,Sep20,10000); S1; ${A12}; R(b,Oct20); Kept(M,Oct22,0)`, 'M 0; K 0'],
  ['66-11', 'F', 'S1; a=P(K,Oct5,10000); e=P(K,Oct12,8000); R(e,Nov10); n=P(N,Nov12,2000); Kept(N,Nov19,3000)', 'K 0..8000; N 1000..3000', { open: 'M' }],
  ['66-12', 'F', 'PD(M,Oct3,11000); p=P(K,Oct6,10000); S(K,Oct10,10000); Skip(M,Oct11)', 'K 0..10000'],
  ['66-13', 'F', 'p=P(K,Oct6,6000); q=P(K,Oct20,4000); S(K,Oct10,10000); Skip(M,Oct21)', 'K 0..6000'],
  ['66-14', 'F', 'p=P(K,Oct1,4000); q=P(K,Oct7,6000); S(K,Oct10,10000); Skip(M,Oct11)', 'K 0..10000'],
  ['66-15', 'F', 'S1; a=P(K,Oct5,10000); e=P(K,Oct12,8000); R(e,Nov10); n=P(N,Nov12,2000); Whole(N,Nov12,2000)', 'K 0..8000; N 0', { open: 'M' }],
  ['66-16', 'F', 'Skip(L,Sep1); m=P(M,Sep5,10000); a=P(K,Oct3,10000); b=P(K,Oct5,10000); R(b,Oct10)', 'K 0..10000'],
  ['66-17', 'F', 'm=P(M,Sep5,10000); a=P(K,Oct3,10000); b=P(K,Oct5,10000); R(b,Oct10)', 'K 0'],
  ['66-18', 'F', 'Skip(M,Sep15); p=P(K,Sep30,10000); S1; n=P(N,Oct31,10000); S(N,Nov2,10000)', 'M 0; K 0..10000; N 0..10000'],
  ['66-19', 'F', 'Skip(M,Sep15); p=P(K,Sep30,10000); S1; Ans(K,Oct12,0); n=P(N,Oct31,10000); S(N,Nov2,10000)', 'K 0; N 0'],
];

const S2 = 'S1; p=P(K,Oct2,10000)';
const T30 = 't=P(K,Sep30,10000)';

const again: readonly Short[] = [
  ['67-01', FV, `${S2}; S(K,Oct8,10000)`, 'K 0..10000'],
  ['67-02', FV, 'S1; p=P(K,Oct6,10000); S(K,Oct8,10000)', 'K 0..10000'],
  ['67-03a', FV, `${S2}; S(K,Oct8,10000); S(K,Oct14,10000)`, 'K 0..10000'],
  ['67-03b', FV, 'S1; p=P(K,Oct6,10000); S(K,Oct8,10000); S(K,Oct14,10000)', 'K 0..10000'],
  ['67-04a', FV, `${S2}; Sdue(K,sent Oct8,10000)`, 'K 0'],
  ['67-04b', FV, 'S1; p=P(K,Oct6,10000); Sdue(K,sent Oct8,10000)', 'K 0'],
  ['67-05', FV, `${S2}; Sdue(K,sent Oct8,10000); S(K,Oct8,10000)`, 'K 0..10000'],
  ['67-06', FV, `${S2}; again=S(K,Oct1,10000)`, 'K 0'],
  ['67-07', FV, `${S2}; S(K,Oct8,10000); S(N,Nov5,10000,pd 0)`, 'K 0'],
  ['67-08', FV, `${S2}; S(K,Oct8,10000); S(K,Oct14,3000)`, 'K 3000'],
  ['67-09', FV, `${S2}; S(K,Oct8,10000); R(p,Oct20)`, 'K 10000..20000'],
  ['67-10', FV, `${S2}; S(K,Oct8,10000); q=P(K,Oct9,10000)`, 'K 0'],
  ['67-11', FV, `${S2}; S(K,Oct8,10000); q=P(K,Oct6,10000)`, 'K 0..10000'],
  ['67-12', FV, 'S1; p=P(K,Oct2,4000); q=P(K,Oct9,3000); S(K,Oct10,10000)', 'K 3000..10000'],
  ['67-13a', FV, 'S1; S(K,Oct3,10000); p=P(K,Oct5,10000)', 'K 0'],
  ['67-13b', FV, 'Sdue(K,sent Sep28,10000); S1; p=P(K,Oct5,10000)', 'K 0'],
  ['67-14', FV, 'S1; S(K,Oct5,10000); p=P(K,Oct5,10000)', 'K 0..10000'],
  ['67-15a', FV, 'S1; p=P(K,Oct2,4000); q=P(K,Oct6,6000); S(K,Oct8,6000)', 'K 0..6000'],
  ['67-15b', FV, 'S1; p=P(K,Oct2,4000); q=P(K,Oct6,6000); Sdue(K,sent Oct8,6000)', 'K 0..6000'],
  ['67-16', FV, 'S1; s=P(K,Oct2,6000); S(K,Oct5,4000); q=P(K,Oct6,4000); Sdue(K,sent Oct12,10000)', 'K 0..10000'],
  ['67-17', 'F', 's=P(K,Oct2,6000); S(K,Oct5,4000); q=P(K,Oct6,4000); Sdue(K,sent Oct12,10000)', 'K 0..10000'],
  ['67-18', FV, 'S1; s=P(K,Oct2,6000); S(K,Oct5,4000); Sdue(K,sent Oct12,10000)', 'K 4000..10000'],
  ['67-19', FV, 'S1; s=P(K,Oct2,6000); S(K,Oct5,4000); R(s,Oct8); Sdue(K,sent Oct12,10000)', 'K 10000'],
  ['67-20', FV, `${S2}; S(K,Oct8,10000); Ans(K,Oct9,0); Sdue(K,sent Oct14,10000)`, 'K 0..10000'],
  ['67-21', FV, `${S2}; S(K,Oct8,10000); Ans(K,Oct9,0); S(K,Oct14,10000)`, 'K 10000'],
  ['67-22', FV, `${S2}; S(K,Oct8,10000); Ans(K,Oct9,11000); q=P(K,Oct10,11000); Sdue(K,sent Oct18,11000)`, 'K 0'],
  ['67-23', FV, `${S2}; S(K,Oct5,0); Sdue(K,sent Oct12,10000)`, 'K 0..10000'],
  ['67-24', FV, `${S2}; R(p,Oct5); S(K,Oct8,10000)`, 'K 10000'],
  ['67-25', FV, `${S2}; R(p,Oct5); q=P(K,Oct6,10000); S(K,Oct14,10000)`, 'K 0..10000'],
  ['67-26a', FV, `${T30}; q=P(K,Sep30,5000); S(K,Oct1,0); R(t,Oct7)`, { F: 'K 5000', V: 'K 5000..10000' }],
  ['67-26b', FV, `${T30}; q=P(K,Sep30,5000); S(K,Oct1,0); R(t,Oct7); Sdue(K,sent Oct13,5000)`, 'K 5000'],
  ['67-27', FV, `${T30}; S(K,Oct1,0); R(t,Oct7); Sdue(K,sent Oct13,4000)`, 'K 4000'],
  ['67-28', FV, `${T30}; S(K,Oct1,0); R(t,Oct7); q=P(K,Oct8,6000); Sdue(K,sent Oct14,4000)`, 'K 4000'],
  ['67-29a', FV, `${T30}; S(K,Oct1,0); Sdue(K,sent Oct8,3000)`, 'K 3000'],
  ['67-29b', FV, `${T30}; S(K,Oct1,0); Sdue(K,sent Oct8,3000); R(t,Oct20)`, 'K 13000'],
  ['67-30a', FV, 'Sdue(K,sent Oct8,10000)', 'K 10000'],
  ['67-30b', FV, 'Sdue!(K,10000)', 'K 10000'],
  ['68-01a', FV, `${S2}; S(K,Oct7,1000); R(p,Oct11)`, 'K 1000..11000'],
  ['68-01b', FV, `${S2}; S(K,Oct7,1000); R(p,Oct11); Sdue(K,sent Oct12,1000)`, 'K 1000..11000'],
  ['68-02', FV, `${S2}; S(K,Oct7,1000); R(p,Oct11); Sdue(K,sent Oct12,1000); q=P(K,Oct13,1000)`, 'K 0..10000'],
  ['68-03', FV, 'p=P(K,Oct4,6000); S(K,Oct5,10000); Ans(K,Oct6,4000); q=P(K,Oct8,4000); R(p,Oct9); Sdue(K,sent Oct10,4000)', 'K 0..6000', { listed: true }],
  ['68-04', FV, 'S1; p=P(K,Oct2,6000); S(K,Oct5,4000); R(p,Oct8); Sdue(K,sent Oct10,4000)', 'K 4000..10000'],
  ['68-05', FV, `${S2}; q=P(K,Oct4,10000); C(Oct6,10000); R(q,Oct10); Sdue(K,sent Oct12,10000)`, 'K 0..10000'],
  ['68-06', FV, `${S2}; S(K,Oct9,1000); S(K,Oct11,0); R(p,Oct13)`, 'K 10000'],
  ['68-07', FV, `${S2}; S(K,Oct9,1000); S(K,Oct11,3000); R(p,Oct13)`, 'K 3000..13000'],
  ['68-08', FV, `${S2}; S(K,Oct9,1000); S(K,Oct11,3000); R(p,Oct13); q=P(K,Oct14,3000)`, 'K 0..10000'],
  ['68-09', FV, 'S1; n=P(N,Nov3,10000); S(N,Nov4,10000,pd 1000)', 'K 1000; N 0..10000'],
  // October's $10 is paid after the notice was read: read before it, it had answered it, and a notice lowers nothing (MN-01).
  ['68-10', FV, 'S1; n=P(N,Nov3,10000); S(N,Nov4,10000,pd 1000) | k=P(K,Nov6,1000)', 'K 0; N 0..10000'],
  ['68-11a', FV, 'S1; PD(K,Oct20,11000); n=P(N,Nov3,10000); S(N,Nov4,10000,pd 1000)', 'K 1000; N 0..10000'],
  ['68-11b', FV, 'S1; PD(K,Oct20,11000); n=P(N,Nov3,10000); S(N,Nov4,10000,pd 1000) | k=P(K,Nov6,1000)', 'K 0; N 0..10000'],
  ['68-12', FV, 'S1; n=P(N,Nov3,10000); S(N,Nov4,10000,pd 0); m=P(N,Nov10,10000); S(N,Nov12,0); R(m,Nov18)', 'K 0; N 0..10000'],
  ['68-13', FV, 'S1; S(N,Nov4,10000,pd 11000); n=P(N,Nov5,10000); PD(K,Nov9,1000)', 'K 1000; N 0..10000'],
  ['68-14', FV, 'S1; S(N,Nov4,10000,pd 11000); n=P(N,Nov5,10000); PD(K,Nov9,1000); R(n,Nov12)', 'K 1000..11000; N 10000'],
  ['68-15', FV, 'S1; S(N,Nov4,10000,pd 11000); n=P(N,Nov5,10000); PD(K,Nov9,1000) | k=P(K,Nov12,1000)', 'K 0; N 0..10000'],
  ['68-16', FV, 'S1; S(N,Nov1,10000,pd 10000); n=P(N,Nov5,6000); PD(K,Nov9,4000)', 'K 4000; N 4000..10000'],
  ['68-17', FV, 'S1; S(N,Nov1,10000,pd 10000); n=P(N,Nov5,6000); PD(K,Nov9,4000); R(n,Nov12)', 'K 4000..10000; N 10000'],
  ['68-18', 'F', 'S1; a=P(K,Oct20,10000); b=P(K,Oct26,6000); S(N,Nov1,4000,pd 0); R(a,Nov3); PD(K,Nov6,4000)', 'K 4000; N 4000..10000'],
  ['68-19', FV, 'S1; n=P(N,Oct30,10000); S(N,Nov4,7000,pd 0); m=P(N,Nov13,3000)', 'K 0; N 0..4000'],
  ['68-20', FV, 'S1; S(N,Nov1,10000,pd 0); n=P(N,Nov5,10000); R(n,Nov9)', 'K 0; N 10000'],
];

const MS = 'S(M,Sep1,10000)';
const MP = 'm5=P(M,Sep5,10000)';
const PAID3 = (m: string, k: string, n: string): string => `${MS}; S(K,Oct1,10000,pd 0); S(N,Nov1,10000,pd 0); m=P(M,${m},10000); k=P(K,${k},10000); n=P(N,${n},10000)`;

const older: readonly Short[] = [
  ['69-01', FV, `${MS}; S(K,Oct1,10000,pd 10000); k=P(K,Oct5,10000); n=P(N,Nov3,10000); S(N,Nov4,10000,pd 0)`, 'M 0; K 0; N 0..10000'],
  ['69-03', FV, 'S1; n=P(N,Nov1,10000); S(N,Nov1,10000,pd 0)', 'K 0; N 0..10000'],
  ['69-04', FV, 'S1; n=P(N,Nov1,10000); S(N,Nov1,10000,pd 1000)', 'K 1000; N 0..10000'],
  ['69-05', FV, 'S1; n=P(N,Nov2,10000); S(N,Nov1,10000,pd 0)', 'K 0; N 0'],
  ['69-06', FV, 'S1; n=P(N,Oct5,3000); k=P(K,Oct12,3000); m=P(N,Nov1,10000); S(N,Nov1,4000,pd 0)', 'K 0; N 0..4000'],
  ['69-07', FV, 'S1; S(N,Nov4,10000,pd 10000); n=P(N,Nov9,11000); S(N,Nov9,11000,pd 0)', 'K 0; N 0..11000'],
  ['69-08', FV, 'S1; n=P(N,Oct4,10000); S(K,Oct5,0); m=P(N,Nov1,10000); S(N,Nov9,0)', 'K 0; N 0'],
  ['69-09', FV, 'S1; n=P(N,Oct4,10000); S(K,Oct5,0); m=P(N,Nov1,10000); S(N,Nov9,0); R(m,Nov21)', 'K 0; N 0..10000'],
  ['69-10', FV, `${S2}; C(Oct5,10000); Sdue(K,sent Oct8,10000)`, 'K 0..10000'],
  ['69-11', FV, 'S1; p=P(K,Oct2,6000); q=P(K,Oct2,4000); C(Oct5,10000); Sdue(K,sent Oct8,10000)', 'K 0..10000'],
  ['69-12', FV, `${S2}; C(Oct5,4000); Sdue(K,sent Oct8,10000)`, 'K 0'],
  ['69-13', FV, 'Skip(M,Sep20); S1; p=P(K,Oct3,10000); Sdue(K,sent Oct8,10000)', 'K 0..10000'],
  ['69-14', FV, 'Skip(M,Sep20); p=P(K,Oct3,10000); Sdue(K,sent Oct8,10000)', 'K 0..10000'],
  ['69-15', FV, 'S1; p=P(K,Oct3,10000); Sdue(K,sent Oct8,10000)', 'K 0', { open: 'M' }],
  ['69-16', FV, `${MS}; ${MP}; Skip(M,Sep20); S1; p=P(K,Oct3,10000); Sdue(K,sent Oct8,10000)`, 'K 0'],
  ['69-17', FV, 'Skip(M,Sep20); S1; k=P(K,Oct5,10000); S(N,Nov4,10000,pd 0); n=P(N,Nov10,10000); s=P(N,Nov20,10000); R(s,Nov25)', 'K 0; N 0'],
  ['69-18a', FV, PAID3('Aug29', 'Sep28', 'Oct29'), 'M 0; K 0; N 0'],
  ['69-18b', FV, PAID3('Sep1', 'Oct1', 'Nov1'), 'M 0; K 0; N 0'],
  ['69-19a', FV, PAID3('X', 'Sep28', 'Oct29').replace(/ m=[^;]*;/, ''), 'M 0; K 0; N 0..10000'],
  ['69-19b', FV, PAID3('X', 'Oct1', 'Nov1').replace(/ m=[^;]*;/, ''), 'M 0; K 0; N 0..10000'],
  ['69-19k', FV, `${MS}; S(K,Oct1,10000,pd 0); k=P(K,Sep28,10000); n=P(N,Oct29,10000)`, 'M 0; K 0..10000'],
  ['69-20', FV, `${MS}; S(K,Oct1,10000,pd 0); k=P(K,Sep28,10000); Ans(K,Oct3,0); n=P(N,Oct29,10000); S(N,Nov1,10000,pd 0)`, 'M 0; K 0; N 0'],
  ['69-21', FV, `${MS}; S(K,Oct1,10000,pd 0); k=P(K,Sep28,10000); Skip(K,Oct3); n=P(N,Oct29,10000); S(N,Nov1,10000,pd 0)`, 'M 0; K 0; N 0..10000'],
  ['69-22', FV, `${MS}; S(K,Oct1,10000,pd 11000); k=P(K,Oct5,10000); PD(M,Oct9,1000); m=P(M,Oct20,1000); n=P(N,Oct29,10000); S(N,Nov1,10000,pd 0)`, 'M 0; K 0; N 0..10000', { listed: true }],
  ['69-23', FV, `${MS}; a=P(K,Sep28,10000); S(K,Oct1,10000,pd 0); b=P(K,Oct13,10000); R(a,Oct28); n=P(N,Nov1,10000); S(N,Nov1,10000,pd 0)`, 'M 0; K 0; N 0..10000', { listed: true }],
  ['69-24', FV, `${MP}; S1; S(N,Nov1,10000,pd 10000); m=P(N,Nov4,6000); PD(K,Nov6,4000); R(m,Nov9); q=P(N,Nov12,6000); PD(K,Nov15,4000); R(q,Nov20)`, 'K 4000..10000; N 10000', { listed: true }],
  ['69-25a', FV, `${MP}; S1; k=P(K,Oct5,6000); S(N,Nov1,10000,pd 4000); n=P(N,Nov9,10000); S(N,Nov9,10000,pd 0)`, 'K 0; N 0..10000'],
  ['69-25b', FV, `${MP}; S1; k=P(K,Oct5,10000); S(N,Nov1,10000,pd 0); n=P(N,Nov9,10000); S(N,Nov9,10000,pd 0)`, 'K 0; N 0..10000'],
  ['69-26', FV, `${MP}; S1; Ans(N,Oct22,0); n=P(N,Nov12,10000); S(N,Nov12,10000,pd 0)`, 'K 0; N 0..10000'],
  ['69-27', FV, `${MP}; S1; k=P(K,Oct5,10000); n=P(N,Nov1,10000); S(N,Nov1,10000,pd 0)`, 'K 0; N 0'],
  ['69-28a', FV, `${MP}; S1; S(N,Nov4,10000,pd 10000); k=P(K,Nov6,10000); n=P(N,Nov9,11000); S(N,Nov9,11000,pd 0)`, 'K 0; N 0..11000'],
  ['69-28b', FV, `${MP}; S1; S(N,Nov4,10000,pd 10000); k=P(K,Nov6,10000); n=P(N,Nov10,11000); S(N,Nov9,11000,pd 0)`, 'K 0; N 0'],
  ['69-29', 'F', `${MP}; S1; k=P(K,Oct3,10000); n=P(N,Oct4,10000); S(K,Oct5,0); m=P(N,Nov1,10000); S(N,Nov9,0); R(m,Nov21)`, 'K 0; N 0'],
];

const AB = `${MP}; S1; a=P(K,Oct4,10000); b=P(K,Oct8,10000)`;
const H = `${AB}; S(N,Nov1,0); R(b,Nov10)`;
const H3 = `${AB}; S(N,Nov1,0); R(b,Nov3)`;
const ZS = 'z=P(Z,Nov28,10000); S(Z,Dec1,10000,pd 0)';
const E11 = `${MP}; S1; a=P(K,Oct4,10000); e=P(K,Oct19,4000); S(N,Nov1,6000); R(a,Nov6)`;
const Q = `${AB}; C(Oct12,10000); R(b,Oct15)`;
const W = `${MP}; S1; a=P(K,Oct4,10000); b=P(K,Oct12,6000); S(N,Nov1,4000,pd 0); n6=P(N,Nov3,6000); n4=P(N,Nov3,4000); R(b,Nov7); Ans(K,Nov7,0)`;
const NPAID = 'n=P(N,Oct29,10000); S(N,Nov1,10000,pd 0)';
const listed = { listed: true } as const;
/** The same history with a skip and with "Nothing due" in its place. */
const either = (id: string, before: string, after: string, want: Row['want'], on = 'Nov5'): Short[] =>
  [[`${id} skip`, FV, `${before}; Skip(K,${on}); ${after}`, want, listed], [`${id} answer`, FV, `${before}; Ans(K,${on},0); ${after}`, want, listed]];

const answers: readonly Short[] = [
  ['70-01', FV, H, 'K 0..10000; N 0', listed],
  ['70-02', FV, `${H}; Ans(K,Nov14,0)`, 'K 0; N 0..10000', listed],
  ['70-03', FV, `${AB}; Sdue(N,sent Nov1,0); R(b,Nov10); Ans(K,Nov14,0)`, 'K 0; N 0..10000', listed],
  ['70-04', FV, `${H}; Ans(K,Nov14,10000)`, 'K 10000; N 0', listed],
  ['70-05', FV, `${H}; Ans(K,Nov14,4000)`, 'K 4000; N 0..6000', listed],
  ['70-06', FV, `${AB}; S(N,Nov1,0); n=P(N,Nov8,10000); R(b,Nov10); Ans(K,Nov14,0)`, 'K 0; N 0', listed],
  ['70-07', FV, `${AB}; S(N,Nov1,0); n=P(N,Nov8,10000); R(b,Nov10); Ans(K,Nov14,0); R(n,Nov17)`, 'K 0; N 0..10000', listed],
  ['70-08', FV, `${MP}; S1; a=P(K,Oct4,10000); e=P(K,Oct8,6000); S(N,Nov1,4000); n=P(N,Nov5,4000); R(e,Nov10); Ans(K,Nov14,0)`, { F: 'K 0; N 0..6000', V: 'K 0; N 0' }, listed],
  ['70-09', FV, `${AB}; c=P(K,Oct12,10000); S(N,Nov1,0); R(c,Nov10); Ans(K,Nov14,0)`, 'K 0; N 0..10000', listed],
  ['70-10', FV, `${AB}; S(N,Nov1,10000); R(b,Nov10); Ans(K,Nov14,0)`, 'K 0; N 10000', listed],
  ['70-11', 'F', E11, 'K 6000..10000; N 6000', listed],
  ['70-12', 'F', `${E11}; n=P(N,Nov19,10000); Ans(K,Nov20,0)`, 'K 0; N 0..6000', listed],
  ['70-13', 'F', `${E11}; n=P(N,Nov19,10000); Ans(K,Nov20,6000)`, 'K 6000; N 0', listed],
  ['70-14', FV, `${MS}; S(K,Oct1,10000,pd 10000); Skip(M,Oct2); k=P(K,Oct5,10000)`, 'M 0; K 0..10000', listed],
  ['70-15', FV, `${MS}; S(K,Oct1,10000,pd 10000); k=P(K,Oct5,10000); Skip(M,Oct6)`, 'M 0; K 0..10000', listed],
  ['70-16', FV, `${MS}; S1; PD(M,Oct4,10000); Skip(M,Oct4); k=P(K,Oct5,10000)`, 'M 0; K 0..10000', listed],
  ['70-17', FV, `${MS}; S(K,Oct1,10000,pd 10000); Skip(M,Oct2); k=P(K,Oct5,10000); S(N,Nov1,10000,pd 0)`, 'M 0; K 0; N 10000', listed],
  ['70-18', FV, `${MS}; S(K,Oct1,10000,pd 10000); Skip(M,Oct2); k=P(K,Oct5,10000); Ans(K,Oct6,0); S(N,Nov1,10000); n=P(N,Nov3,10000)`, 'M 0; K 0; N 0', listed],
  ['70-19', FV, `${MS}; S1; Skip(M,Oct2); k=P(K,Oct5,10000)`, 'M 0; K 0', listed],
  ['70-20', FV, `${MS}; Skip(M,Sep20); S(K,Oct1,10000,pd 10000); k=P(K,Oct5,10000)`, 'M 10000; K 0', listed],
  ['70-21', FV, `${H3}; Skip(K,Nov5)`, 'K 0; N 0..10000', listed],
  ['70-22a', FV, `${AB}; S(N,Nov1,0); Skip(K,Nov2); R(b,Nov3)`, 'K 0; N 0..10000', listed],
  ['70-22b', FV, `${AB}; Skip(K,Oct30); S(N,Nov1,0); R(b,Nov3)`, 'K 0; N 0..10000', listed],
  ['70-23', FV, `${H3}; Skip(K,Nov5); n=P(N,Nov8,10000)`, 'K 0; N 0', listed],
  ['70-24', FV, `${H3}; Skip(K,Nov5); n=P(N,Nov8,10000); R(n,Nov12)`, 'K 0; N 0..10000', listed],
  ['70-25', FV, `${AB}; S(N,Nov1,0); Skip(K,Nov5)`, 'K 0; N 0', listed],
  ...either('70-26', H3, ZS, 'K 0; N 0; Z 0..10000'),
  ...either('70-27', H3, `${ZS}; R(z,Dec20)`, 'K 0; N 0; Z 10000..20000'),
  ...either('70-28', H3, `n=P(N,Nov8,10000); ${ZS}`, 'K 0; N 0; Z 0'),
  ...either('70-29', H3, `n=P(N,Nov8,10000); R(n,Nov17); ${ZS}`, 'K 0; N 0; Z 0..10000'),
  ['70-30', FV, `${H3}; n=P(N,Nov9,10000); Ans(K,Nov9,0); R(n,Nov21); ${ZS}`, 'K 0; N 0; Z 0..10000', listed],
  ['70-31', FV, `${H3}; n=P(N,Nov9,10000); Ans(K,Nov9,0); R(n,Nov21); ${ZS}; y=P(Z,Dec5,10000)`, 'K 0; N 0; Z 0', listed],
  ['70-32', FV, `${H3}; n=P(N,Nov9,10000); Ans(K,Nov9,0); R(n,Nov21); ${ZS}; y=P(Z,Dec5,10000); R(y,Dec11)`, 'K 0; N 0; Z 0..10000', listed],
  ['70-33', FV, `${H3}; R(a,Nov4); PD(K,Nov6,10000); k=P(K,Nov10,10000); ${ZS}`, 'K 0; N 0; Z 0..10000', listed],
  ['70-34', 'F', `${E11}; n=P(N,Nov19,10000); Ans(K,Nov20,0); z=P(Z,Nov28,6000); S(Z,Dec1,10000,pd 0)`, 'K 0; N 0; Z 4000..10000', listed],
  ...either('70-35', H3, `Ans(N,Nov6,0); ${ZS}`, 'Z 0'),
  ...either('70-36', H3, 'z=P(Z,Nov28,10000); Ans(N,Nov29,0); S(Z,Dec1,10000,pd 0)', 'Z 0..10000'),
  ...either('70-37', H3, 'S(Z,Dec1,10000,pd 10000)', 'K 0; N 10000; Z 10000'),
  ['70-38a', FV, `${MP}; m2=P(M,Sep21,10000); S(K,Oct1,0); k=P(K,Oct13,10000); S(N,Nov1,0); R(k,Nov7); Ans(K,Nov7,0)`, 'K 0; N 0..10000', listed],
  ['70-38b', FV, `${MP}; m2=P(M,Sep21,10000); S(K,Oct1,0); k=P(K,Oct13,10000); S(N,Nov1,0); R(k,Nov7); Skip(K,Nov7)`, 'K 0; N 0..10000', listed],
  ['70-39a', FV, Q, 'K 0..10000', listed],
  ['70-39b', FV, `${Q}; ${NPAID}`, 'K 0; N 0..10000', listed],
  ['70-40', FV, `${AB}; R(b,Oct15); C(Oct16,10000); ${NPAID}`, 'K 0; N 0..10000', listed],
  ['70-41', FV, `${MP}; S1; a=P(K,Oct4,10000); C(Oct12,10000); Sdue(K,sent Oct13,10000); ${NPAID}`, 'K 0; N 0..10000', listed],
  ['70-42', FV, `${Q}; S(N,Nov1,10000,pd 10000); n=P(N,Nov5,10000); S(N,Nov6,10000,pd 0)`, 'K 0; N 0..10000', listed],
  ['70-43', FV, `${AB}; C(Oct12,10000); ${NPAID}`, 'K 0; N 0', listed],
  ['70-44', FV, `${Q}; c=P(K,Oct20,10000); ${NPAID}`, 'K 0; N 0', listed],
  ['70-45', FV, `${Q}; Ans(K,Oct16,0); ${NPAID}`, 'K 0; N 0', listed],
  ['70-46', FV, W, 'K 0; N 0', listed],
  ['70-47', FV, `${W}; R(n6,Nov9)`, 'K 0; N 0..6000', listed],
  ['70-48', FV, `${W}; R(n4,Nov9)`, 'K 0; N 0..4000', listed],
  ['70-49', FV, `${AB.replace('b=P(K,Oct8,10000)', 'b=P(K,Oct12,6000)')}; C(Oct20,6000); S(N,Nov1,10000,pd 0); n6=P(N,Nov3,6000); n10=P(N,Nov3,10000); R(b,Nov7); Ans(K,Nov7,0); R(n6,Nov9)`, 'K 0; N 0..6000', listed],
  ['70-50', FV, `${AB.replace('b=P(K,Oct8,10000)', 'b=P(K,Oct12,6000)')}; C(Oct20,6000); S(N,Nov1,10000,pd 0); n10=P(N,Nov3,10000); R(b,Nov7); Ans(K,Nov7,0); R(n10,Nov9)`, 'K 0; N 10000', listed],
];

const T = `${MS}; ${MP}; m10=P(M,Sep10,10000); r=P(M,Sep20,10000); S(K,Oct1,0); S(N,Nov1,0); R(r,Nov10)`;
const G = `${MS}; f=P(M,Sep5,10000); S(M,Sep14,0); g=P(M,Sep21,6000); h=P(M,Sep26,10000); S(K,Oct1,0)`;
const REM = 'Sdue(K,sent Oct25,10000)';

const leftOver: readonly Short[] = [
  ['71-01a', FV, `${MP}; S1; k=P(K,Oct5,10000); PD(K,Oct22,10000); ${REM}`, 'K 10000', listed],
  ['71-01b', FV, `${MP}; S1; k=P(K,Oct5,10000); ${REM}; PD(K,Oct22,10000)`, 'K 10000', listed],
  ['71-02', FV, `${MP}; S1; k=P(K,Oct5,10000); Sdue(K,sent Oct8,10000); PD(K,Oct22,10000); ${REM}`, 'K 10000', listed],
  ['71-03', FV, `${MP}; S1; k=P(K,Oct5,10000); PD(K,Oct22,10000); ${REM}; q=P(K,Oct29,10000)`, 'K 0', listed],
  ['71-04', FV, `${MP}; S1; PD(K,Oct22,11000); ${REM}; q=P(K,Oct28,10000)`, 'K 1000', listed],
  ['71-05', FV, `${MP}; S1; k=P(K,Oct5,10000); C(Oct10,4000); PD(K,Oct22,4000); ${REM}`, 'K 4000', listed],
  ['71-06', FV, `${MP}; S1; k=P(K,Oct5,10000); Sdue(K,sent Oct8,10000)`, 'K 0', listed],
  ['71-07', FV, T, 'M 0..10000; K 0; N 0', listed],
  ['71-08a', FV, `${T}; Ans(M,Nov11,0)`, 'M 0; K 0..10000; N 0..10000', listed],
  ['71-08b', FV, `${T}; Skip(M,Nov11)`, 'M 0; K 0..10000; N 0..10000', listed],
  ['71-09', FV, `${T}; Ans(M,Nov11,10000)`, 'M 10000; K 0; N 0', listed],
  ['71-10a', FV, `${T.replace('S(K,Oct1,0)', 'm15=P(M,Sep15,10000); S(K,Oct1,0)')}; Ans(M,Nov11,0)`, 'M 0; K 0..10000; N 0..10000', listed],
  ['71-10b', FV, `${T.replace('S(K,Oct1,0)', 'm15=P(M,Sep15,10000); S(K,Oct1,0)')}; R(m15,Nov10); Ans(M,Nov11,0)`, { F: 'M 0; K 0..10000; N 0..10000', V: 'M 0; K 0..20000; N 0..20000' }, listed],
  ['71-11', FV, `${T.replace('S(K,Oct1,0)', 'k=P(K,Sep28,10000); S(K,Oct1,0)')}; Ans(M,Nov11,0)`, 'M 0; N 0..10000; K 0', listed],
  ['71-12', FV, 'S(K,Oct1,10000,pd 10000); a=P(K,Oct5,10000); b=P(K,Oct10,10000); s=P(K,Oct15,10000); S(N,Nov1,0,pd 0); R(s,Nov10); Skip(K,Nov11)', 'K 0; N 0..10000; M 0', { listed: true, open: 'M' }],
  ['71-13', FV, `${G}; R(f,Oct11); Skip(M,Oct11)`, 'M 0; K 0..10000', listed],
  ['71-14', FV, `${G}; R(f,Oct11); Ans(M,Oct11,0)`, 'M 0; K 0..10000', listed],
  ['71-15', FV, `${G.replace(' g=P(M,Sep21,6000);', '')}; R(f,Oct11); Skip(M,Oct11)`, 'M 0; K 0..10000', listed],
  ['71-16', FV, G, 'K 0', listed],
  ['71-17', FV, `S(L,Aug1,10000); q=P(K,Sep1,10000); S(M,Sep1,10000,pd 0); m=P(M,Sep26,10000); S(K,Oct1,10000,pd 0); k=P(K,Oct5,10000); s=P(K,Oct13,10000); S(N,Nov1,0); R(s,Nov10); Skip(K,Nov11)`, 'N 0..10000; K 0; L 0; M 0', listed],
  ['71-18', FV, 'S(L,Aug1,10000); l1=P(L,Aug10,6000); l2=P(L,Aug14,10000); l3=P(L,Aug18,6000); S(M,Sep1,0); m1=P(M,Sep2,10000); S(M,Sep10,0); m2=P(M,Sep13,10000); R(m1,Sep14); S(K,Oct1,0); R(m2,Oct11); Skip(M,Oct12)', 'K 0..10000; M 0', listed],
  ['71-19', 'F', 'S(L,Aug1,10000); l1=P(L,Aug10,10000); m=P(M,Sep1,6000); S(M,Sep1,4000); m5=P(M,Sep5,6000); t=P(M,Sep18,6000); S(K,Oct1,2000); R(t,Oct12); Skip(M,Oct13)', 'K 2000..8000; M 0', listed],
  ['34-01', FV, 'a=P(K,Oct1,10000); b=P(K,Oct6,10000); S(K,Oct9,0); R(a,Oct14); Undo(b,Oct15)', 'K 10000'],
  ['34-02', FV, 'a=P(K,Oct1,10000); b=P(K,Oct6,10000); S(N,Nov5,10000,pd 0); R(a,Nov10); Undo(b,Nov11)', 'K 10000'],
  ['34-03', FV, 'a=P(K,Oct1,10000); u=U(K,Oct9,10000); S(K,Oct10,0); R(a,Oct14); Del(u,Oct15)', 'K 10000'],
  ['34-04', FV, 'a=P(K,Oct1,10000); u=U(K,Oct9,10000); S(N,Nov5,10000,pd 0); R(a,Nov10); Del(u,Nov11)', 'K 10000'],
  ['34-05', FV, 'a=P(K,Oct1,10000); b=P(K,Oct6,10000); S(K,Oct9,0); R(a,Oct14)', { F: 'K 0', V: 'K 0..10000' }],
  ['34-06', FV, 'a=P(K,Oct1,10000); b=P(K,Oct6,10000); S(N,Nov5,10000,pd 0); R(a,Nov10)', 'K 0..10000'],
  ['34-07', FV, 'a=P(K,Oct1,10000); S(K,Oct9,0); c=P(K,Oct16,10000); R(c,Oct18)', 'K 0'],
  ['34-08', FV, 'a=P(K,Oct1,10000); S(K,Oct9,0); Undo(a,Oct15)', 'K 0'],
];

const HH = `${MP}; S1`;
const C1 = `${HH}; a=P(K,Oct3,10000); S(K,Oct7,5000); b=P(K,Oct8,5000); S(K,Oct12,0)`;
const M3 = 'm1=P(M,Sep5,10000); m2=P(M,Sep10,10000); r=P(M,Sep20,10000)';
const M21 = 'S(M,Sep1,10000); m1=P(M,Sep3,10000); S(M,Sep10,10000); m2=P(M,Sep11,10000); r=P(M,Sep20,10000); S(K,Oct1,0); R(r,Oct10)';
const NB = 'S(N,Nov1,10000,pd 0)';
const NP = 'S(N,Nov1,10000,pd 10000)';
const K1 = `${HH}; k=P(K,Oct5,10000)`;
const NB8 = 'Snd(Nov8,10000,pd 0)';
const K0P = 'S(K,Oct1,10000,pd 0)';
const R20 = 'Snd(Oct20,10000,pd 0)';
const Q6 = `${HH}; q=P(K,Oct10,6000)`;
const O = `${K1}; S(K,Oct8,0); R(k,Oct10)`;
const SK = `${HH}; ${NP}; Skip(K,Nov4)`;
const SK2 = `${HH}; PD(K,Oct22,10000); ${NP}; Skip(K,Nov5)`;
const J = `${HH}; j=P(K,Oct11,10000)`;
const N8 = 'n=P(N,Nov8,10000)';
const N12 = 'n=P(N,Nov12,10000)';
const N22 = 'n=P(N,Nov22,10000)';

const last: readonly Short[] = [
  ['72-01', FV, C1, 'K 0'],
  ['72-02', FV, `${C1}; R(b,Oct14)`, 'K 0..5000'],
  ['72-03', FV, `${HH}; a=P(K,Oct3,10000); S(K,Oct7,5000); b=P(K,Oct8,5000); ${NB}; R(b,Nov3)`, 'K 0..5000'],
  ['72-04', FV, `${C1.replace('b=P(K,Oct8', 'b=P(K,Oct7')}; R(b,Oct14)`, 'K 0..5000'],
  ['72-05', FV, `${C1}; R(a,Oct14)`, 'K 5000..10000'],
  ['72-06', FV, `${C1}; R(a,Oct14); R(b,Oct14)`, 'K 10000..15000'],
  ['72-07', FV, `${HH}; a=P(K,Oct3,10000); S(K,Oct7,5000); c=P(K,Oct8,2000); d=P(K,Oct9,3000); S(K,Oct12,0); R(c,Oct14)`, 'K 0..2000'],
  ['72-08', FV, `${HH}; S(K,Oct3,5000); a=P(K,Oct7,10000); b=P(K,Oct8,5000); S(K,Oct12,0); R(b,Oct14)`, 'K 0..5000'],
  ['72-09', FV, `${HH}; S(K,Oct7,5000); b=P(K,Oct8,5000)`, 'K 5000'],
  ['72-10', FV, `${HH}; a=P(K,Oct3,10000); b=P(K,Oct7,5000); C(Oct8,5000); S(K,Oct12,5000)`, 'K 0..5000'],
  ['72-11', FV, `${HH}; a=P(K,Oct3,10000); b=P(K,Oct7,5000); C(Oct8,5000); S(K,Oct12,5000); c=P(K,Oct14,5000)`, 'K 0'],
  ['72-12', FV, `${HH}; a=P(K,Oct3,10000); S(K,Oct7,5000); b=P(K,Oct8,10000); C(Oct12,5000)`, 'K 0'],
  ['72-13', FV, `${HH}; a=P(K,Oct3,10000); S(K,Oct7,5000); b=P(K,Oct8,10000); C(Oct12,5000); R(a,Oct14)`, 'K 5000..10000'],
  ['72-14', FV, `${HH}; a=P(K,Oct2,6000); b=P(K,Oct2,4000); C(Oct5,10000); S(K,Oct8,10000)`, 'K 10000'],
  ['72-15', FV, `${HH}; a=P(K,Oct3,10000); S(K,Oct7,5000); Sdue(K,sent Oct7,10000)`, 'K 0..5000'],
  ['72-16', FV, `${HH}; a=P(K,Oct3,5000); S(K,Oct7,5000); b=P(K,Oct7,5000)`, 'K 0..5000'],
  ['72-17', FV, `${HH}; a=P(K,Oct3,5000); S(K,Oct7,5000); b=P(K,Oct8,5000)`, 'K 0'],
  ['72-18', FV, `${HH}; a=P(K,Oct3,5000); b=P(K,Oct12,5000); S(K,Oct12,10000)`, 'K 0..10000'],
  ['72-19', FV, `${M3}; C(Sep25,10000); S(K,Oct1,0); R(r,Oct10); Ans(M,Oct11,0)`, 'M 0; K 0..10000'],
  ['72-20', FV, 'S(M,Sep1,10000); S(M,Sep8,20000); m=P(M,Sep10,20000); r=P(M,Sep20,10000); S(K,Oct1,0); R(r,Oct10); Ans(M,Oct11,0)', 'M 0; K 0..10000'],
  ['72-21', FV, `${M21}; Ans(M,Oct11,0)`, 'M 0; K 0..10000'],
  ['72-22', FV, `${M21}; Skip(M,Oct11)`, 'M 0; K 0..10000'],
  ['72-23', FV, `${M3}; S(K,Oct1,0); R(r,Oct10); Ans(M,Oct11,0)`, 'M 0; K 0..10000'],
  ['72-24', FV, `${M3}; S(K,Oct1,0); k=P(K,Oct5,10000); R(r,Oct10); Ans(M,Oct11,0)`, { F: 'M 0; K 0', V: 'M 0; K 0..10000' }],
  ['72-25', FV, `${K1}; ${NB}; b=P(K,Nov2,10000); S(N,Nov4,0); S(N,Nov7,10000); c=P(K,Nov9,10000); S(N,Nov12,0); R(c,Nov18); Ans(K,Nov19,0)`, 'K 0; N 0..10000'],
  ['73-01', FV, `${K1}; ${NB}; R(k,Nov5); ${NB8}`, 'K 0..10000; N 10000', { x55: 'K 10000; N 10000' }],
  ['73-02', FV, `${K1}; ${NB}; R(k,Nov5); ${NB8}; n=P(N,Nov20,10000)`, 'K 0..10000; N 0', { x55: 'K 10000; N 0' }],
  ['73-03', FV, `${K1}; ${NB}; R(k,Nov5); Snd(Nov3,10000,pd 0)`, 'K 10000; N 10000'],
  ['73-04', FV, `${K1}; ${NB}; R(k,Nov5); ${NB8}; Snd(Nov10,10000,pd 0)`, 'K 0..10000; N 10000', { x55: 'K 10000; N 10000' }],
  ['73-05', FV, `${K1}; Snd(Nov1,10000,pd 0); R(k,Nov5); ${NB8}`, 'K 0..10000; N 10000', { x55: 'K 10000; N 10000' }],
  ['73-06', FV, `${K1}; ${NB}; R(k,Nov5); ${NB8}; S(N,Nov12,10000,pd 10000)`, 'K 10000'],
  ['73-07', FV, `${MP}; S(K,Oct1,8000); ${NP}; ${NB8}`, 'K 0'],
  ['73-08', FV, `${MP}; S(K,Oct1,8000); k=P(K,Oct5,10000); ${NP}; Snd(Nov3,10000,pd 0); R(k,Nov5); ${NB8}`, 'K 0..10000', { x55: 'K 10000' }],
  ['73-09', FV, `${HH}; ${NP}; ${NB8}`, 'K 0..10000'],
  ['73-10', FV, `${HH}; ${NP}; Snd(Nov8,15000,pd 0)`, 'K 0'],
  ['73-11a', FV, `${MP}; Snd(Nov1,10000,pd 0)`, 'K 0'],
  ['73-11b', FV, `${MP}; S(K,Oct1,8000); Snd(Nov1,10000,pd 0)`, 'K 0'],
  ['73-12', FV, `${MP}; ${K0P}; ${R20}`, 'K 0..10000'],
  ['73-13', FV, `${MP}; ${K0P}; k=P(K,Oct5,4000); ${R20}`, 'K 0..6000'],
  ['73-14', FV, `${MP}; ${K0P}; k=P(K,Oct5,10000); R(k,Oct18); ${R20}`, 'K 0..10000'],
  ['73-15', FV, `${MP}; ${K0P}; k=P(K,Oct5,10000); ${R20}`, 'K 0'],
  ['73-16a', FV, `${MP}; ${K0P}; ${R20}; ${NP}`, 'K 10000; N 10000'],
  ['73-16b', FV, `${MP}; ${K0P}; ${R20}; ${NB}`, 'K 0; N 10000', { x55: 'K 0..10000; N 10000' }],
  ['73-12x', FV, `${HH}; Snd(Oct20,10000)`, 'K 10000'],
  ['73-17', FV, `${MP}; S(K,Oct1,10000,pd 6000); Snd(Oct20,10000,pd 6000)`, 'K 6000..10000'],
  ['73-18', FV, `${K1}; S(K,Oct8,0); S(N,Nov1,10000); Snd(Nov5,0)`, 'K 0; N 0..10000'],
  ['73-19', FV, `${MP}; ${K0P}; k=P(K,Oct5,10000); S(N,Nov1,20000); Snd(Nov2,10000,pd 0)`, 'K 0; N 10000..20000'],
  ['73-21', FV, `${Q6}; PD(K,Oct22,4000); S(N,Nov1,10000,pd 4000); Snd(Nov16,pd 4000)`, 'K 4000; N 4000..10000'],
  ['73-22', FV, `${Q6}; PD(K,Oct22,4000); S(N,Nov1,10000,pd 4000); Snd(Nov16,pd 4000); k=P(K,Nov18,4000); n=P(N,Nov18,4000)`, 'K 0; N 0..6000', { listed: true }],
  ['73-23', FV, `${Q6}; PD(K,Oct22,4000); k=P(K,Oct25,4000); ${NB}; Snd(Nov20,pd 4000)`, 'K 0; N 4000..10000'],
  ['73-24', FV, `${Q6}; PD(K,Oct22,4000); k=P(K,Oct25,4000); ${NB}; Snd(Nov20,pd 4000); n=P(N,Nov22,4000)`, 'K 0; N 0..6000', { listed: true }],
  ['73-25', FV, `${Q6}; S(N,Nov1,10000,pd 4000); Snd(Nov16,pd 4000)`, 'K 4000; N 4000..10000'],
  ['73-26', FV, `${Q6}; PD(K,Oct22,4000); S(N,Nov1,10000,pd 4000); Snd(Nov10,pd 4000)`, 'K 4000; N 10000'],
  // X75, a known defect: the notice may mean October. The row pins what BillTap does until its repair.
  ['73-27 (X75)', FV, `${Q6}; PD(K,Oct22,4000); S(N,Nov1,10000,pd 4000); Snd(Nov16,pd 3000)`, 'K 4000; N 3000'],
  ['73-28', FV, `${MP}; ${K0P}; k=P(K,Oct5,5000); S(N,Nov1,15000,pd 5000); Snd(Nov19,15000,pd 5000); Snd(Nov28,10000,pd 0)`, 'K 0..5000; N 0..15000', { open: 'Z' }],
  ['73-29', FV, `${MP}; S(K,Oct1,10000,pd 6000); m8=P(M,Oct8,6000); S(K,Oct12,10000,pd 0); Snd(Oct12,pd 6000); ${R20}`, 'K 0..10000'],
  ['73-30', FV, `Snd(Sep1,10000); ${MP}; Snd(Oct1,10000,pd 0); k=P(K,Oct5,10000); Snd(Nov1,10000,pd 0); n=P(N,Nov5,10000)`, 'M 0; K 0; N 0'],
  ['73-31', FV, `${K1}; k2=P(K,Oct8,10000); S(N,Nov1,0,pd 0); R(k,Nov5); Snd(Nov8,0,pd 0)`, 'K 0..10000'],
  ['73-32a', FV, `${O}; Snd(Oct12,0)`, 'K 0..10000'],
  ['73-32b', FV, `${O}; Sdue(K,sent Oct12,0)`, 'K 0..10000'],
  ['73-33', FV, `${O}; Snd(Oct12,0); Snd(Oct14,0)`, 'K 0..10000'],
  ['73-34', FV, `${K1}; S(K,Oct8,0); Snd(Oct12,0)`, 'K 0'],
  ['73-35', FV, `${O}; k2=P(K,Oct11,10000); Snd(Oct12,0)`, 'K 0'],
  ['73-36', FV, `${O}; Snd(Oct12,0); S(K,Oct14,10000)`, 'K 10000'],
  ['73-37', FV, `${O}; S(K,Oct12,0)`, 'K 0'],
  ['73-38', FV, `${HH}; f=P(K,Oct5,5000); S(N,Nov1,10000,pd 5000); R(f,Nov5); Snd(Nov8,10000,pd 5000)`, 'K 5000..10000; N 10000'],
  ['73-39', FV, `${HH}; ${NP}; k=P(K,Nov3,10000); Snd(Nov8,10000,pd 10000)`, 'K 0..10000'],
  ['73-40', FV, `${K1}; Snd(Oct12,10000)`, 'K 0..10000'],
  ['73-41', FV, `${K1}; Sdue(K,sent Oct12,10000)`, 'K 0'],
  ['73-42', FV, `${K1}; Snd(Oct12,10000); Sdue(K,sent Oct12,10000)`, 'K 0..10000'],
  ['73-43', FV, `${HH}; Snd(Oct12,10000)`, 'K 10000'],
  ['73-44', FV, `${K1}; Snd(Oct4,10000)`, 'K 0'],
  ['73-45', FV, `${HH}; S(K,Oct5,5000); a=P(K,Oct6,10000); b=P(K,Oct8,5000); R(b,Oct10)`, 'K 0..5000'],
  ['73-46', FV, `${HH}; S(K,Oct5,5000); a=P(K,Oct6,10000); b=P(K,Oct8,5000); c=P(K,Oct13,5000); R(a,Oct15)`, 'K 0..5000'],
  ['73-47', FV, `${HH}; S(K,Oct7,10000); a=P(K,Oct8,5000); b=P(K,Oct10,5000)`, 'K 0'],
  ['73-48', FV, `${SK}; Snd(Nov20,10000); ${N22}`, 'K 0; N 0..10000', { open: 'Z' }],
  ['73-49', FV, `${SK}; ${N22}`, 'K 0; N 0..10000'],
  ['73-50', FV, `S(M,Sep2,0); S1; ${NP}; Skip(K,Nov4); Snd(Nov3,0); n=P(N,Nov5,10000)`, 'K 0; N 0..10000'],
  ['73-51', FV, `${SK}; n=P(N,Nov5,10000); S(N,Nov12,0)`, 'K 0; N 0'],
  ['73-52', FV, 'S(M,Sep1,10000); S(K,Oct1,10000,pd 10000); Skip(M,Oct2); Snd(Oct20,10000); k=P(K,Oct22,10000)', 'M 0; K 0..10000'],
  ['73-53', FV, 'S(M,Sep1,10000); S(K,Oct1,10000,pd 10000); Snd(Oct17,10000); Skip(M,Oct18); k=P(K,Oct23,10000)', 'M 0; K 0..10000'],
  ['73-54', FV, `${SK2}; Snd(Nov10,pd 10000); ${N12}`, 'K 0; N 0..10000'],
  ['73-55', FV, `${SK2}; ${N8}; Snd(Nov10,pd 10000)`, 'K 0; N 0..10000'],
  ['73-56a', FV, `${HH}; ${NP}; Skip(K,Nov5); Snd(Nov10,pd 10000); ${N12}`, 'K 0; N 0..10000'],
  ['73-56b', FV, `${HH}; ${NP}; Skip(K,Nov5); ${N8}; Snd(Nov10,pd 10000)`, 'K 0; N 0..10000'],
  ['73-57', FV, `${SK2}; Snd(Nov6,pd 10000); Snd(Nov10,pd 10000); ${N12}`, 'K 0; N 0..10000'],
  ['73-58', FV, `${SK2}; ${N8}; Snd(Nov18,pd 10000)`, 'K 0; N 0..10000'],
  ['73-59', FV, `${SK2}; Snd(Nov10,pd 10000)`, 'K 0; N 10000'],
  ['73-60a', FV, `${SK2}; PD(K,Nov10,10000); ${N8}`, 'K 10000; N 0'],
  ['73-60b', FV, `${SK2}; PD(K,Nov10,10000); ${N12}`, 'K 10000; N 0'],
  ['73-61', FV, `${SK2}; Snd(Nov10,pd 11000); ${N12}`, 'K 11000; N 0'],
  ['73-62', FV, `${J}; ${NB}; R(j,Nov3); Skip(K,Nov4); w=P(N,Nov9,10000)`, 'K 0; N 0..10000'],
  ['73-63', FV, `${J}; ${NB}; Skip(K,Nov2); R(j,Nov3); w=P(N,Nov9,10000)`, 'K 0; N 0..10000'],
  ['73-64a', FV, `${J}; R(j,Oct18); PD(K,Oct22,10000); S(N,Nov1,10000); Skip(K,Nov4); w=P(N,Nov9,10000)`, 'K 0; N 0..10000'],
  ['73-64b', FV, `${J}; R(j,Oct18); PD(K,Oct22,10000); ${NB}; Skip(K,Nov4); w=P(N,Nov9,10000)`, 'K 0; N 0'],
  ['73-65', FV, `${J}; R(j,Oct12); k=P(K,Oct14,10000); ${NB}; Skip(K,Nov4); w=P(N,Nov9,10000)`, 'K 0; N 0'],
  ['73-66a', FV, `${K1}; ${NB}; R(m5,Nov3); Skip(M,Nov4); ${N8}`, 'M 0; K 0; N 0..10000'],
  ['73-66b', FV, `${K1}; ${NB}; Skip(M,Nov2); R(m5,Nov3); ${N8}`, 'M 0; K 0; N 0..10000'],
  ['73-67', FV, `m5=P(M,Oct27,10000); S1; k=P(K,Oct5,10000); ${NB}; R(m5,Nov3); Skip(M,Nov4); ${N8}`, 'M 0; K 0; N 0..10000'],
  ['73-68', FV, `${K1}; ${NB}; R(m5,Nov3); Skip(M,Nov4); ${N8}; S(N,Nov12,0)`, 'M 0; K 0; N 0'],
  ['73-69', FV, `${K1}; ${NB}; R(m5,Nov3); Skip(M,Nov4); ${N8}; n2=P(N,Nov10,10000)`, 'M 0; K 0; N 0'],
  ['73-70', FV, `${K1}; n1=P(N,Nov3,10000); S(N,Nov6,0); R(k,Nov9); Skip(K,Nov10); R(n1,Nov12); n2=P(N,Nov14,10000)`, 'K 0; N 0..10000'],
  ['73-71', FV, `${K1}; n1=P(N,Nov3,10000); S(N,Nov6,0); PD(K,Nov9,10000); Skip(K,Nov10); R(n1,Nov12); n2=P(N,Nov14,10000)`, 'K 0; N 0..10000'],
  ['73-72', FV, `${HH}; S(N,Nov1,0,pd 10000); Skip(K,Nov4); S(N,Nov6,5000); n=P(N,Nov8,5000)`, 'K 0; N 0..5000'],
  ['73-73a', FV, `${K1}; ${NB}; R(k,Nov3); ${NB8}; Skip(K,Nov7); w=P(N,Nov9,10000)`, 'K 0; N 0..10000'],
  ['73-73b', FV, `${K1}; ${NB}; R(k,Nov3); Skip(K,Nov7); ${NB8}; w=P(N,Nov9,10000)`, 'K 0; N 0..10000'],
  ['73-74', FV, 'S(M,Sep1,10000); S(K,Oct1,10000,pd 10000); m=P(M,Oct8,10000); Skip(K,Oct9); Sdue(N,sent Nov1,10000,pd 10000)', 'K 10000; N 10000', { listed: true }],
  ['73-75', FV, 'S(M,Sep1,10000); S(K,Oct1,10000,pd 10000); m=P(M,Oct8,10000); Skip(K,Oct9); Sdue(N,sent Nov1,10000,pd 10000); Skip(K,Nov2); Sdue(N,sent Nov3,10000,pd 10000)', 'K 0; N 10000', { listed: true }],
  ['73-76', FV, `${HH}; ${A12}; R(a,Oct18); Snd(Oct22,10000); n=P(N,Oct31,5000)`, 'K 0..10000'],
  ['73-77', FV, `${HH}; ${A12}; R(a,Oct18); n=P(N,Oct31,5000)`, 'K 0..10000'],
  ['73-78', FV, `${HH}; ${A12}; R(a,Oct18); S(N,Oct22,12000,pd 0); n=P(N,Oct31,5000)`, 'K 0'],
];

/** Histories worked by the coordinator from the handoff and the biller's account, beside the scenarios. */
const checked: readonly Short[] = [
  // $300 billed since September and $200 stands: $100 is owed, and November's $0.00 of Nov 12 may have used it (rule 13).
  ['65-02 beside (worked by the coordinator)', FV, 'S1; a=P(K,Oct5,10000); S(N,Nov1,10000,pd 0); b=P(K,Nov2,10000); S(N,Nov4,0); S(N,Nov7,10000); c=P(K,Nov9,10000); S(N,Nov12,0); R(c,Nov18)', 'K 0..10000; N 0'],
  // $150, less $50, plus the return, is the $150 stated again: one real reading is enough (rule 2).
  ['rule 2 (worked by the coordinator)', FV, 'S(K,Sep20,10000); S(K,Sep22,15000); a=P(K,Sep26,5000); R(a,Sep27); S(K,Oct1,15000)', 'K 15000'],
  // September's $100 fell with nothing to explain it, and the payment of two days later may have been the one (rules 2, 14).
  ['rules 2 and 14 (worked by the coordinator)', 'F', 'S(K,Oct1,10000,pd 0); p=P(K,Oct3,10000); Sdue(K,sent Oct7,10000)', 'M 0; K 0..10000', { open: 'M' }],
  // Paid before the first reminder: a biller that has it and says twice that money is due should be asked about (rule 2).
  ['rule 2, two reminders (worked by the coordinator)', FV, 'S1; a=P(K,Oct3,10000); Sdue(K,sent Oct12,10000); Sdue(K,sent Oct19,10000)', 'K 0..10000'],
  // The $40 came after the reminder before, so that it is in the second is only possible: it comes off the $100.
  ['rule 2, $40 between them (worked by the coordinator)', FV, 'S1; a=P(K,Oct3,10000); Sdue(K,sent Oct19,10000); q=P(K,Oct21,4000); Sdue(K,sent Oct25,10000)', 'K 0..6000'],
];

/** Beside the scenarios, each worked from the rule it names. */
const beside: readonly Short[] = [
  // September fell to $0.00 by October's bill, which gave no amount, with nothing paid on it but October's $100 of Sep 28. That
  // money can't clear October as well, so November's bill, with $0.00 past due, shows October paid by November's of Oct 30.
  ['rule 14, one payment for two months', 'F', 'p=P(K,Sep28,10000); S(K,Oct1,pd 0); n=P(N,Oct30,10000); S(N,Nov1,10000,pd 0)', 'M 0; K 0; N 0..10000', { open: 'M' }],
];

const M_K = 'S(M,Sep1,10000); S(K,Oct1,10000,pd 10000)';
const PART = `${M_K}; a=P(K,Oct6,5000); PD(M,Oct9,5000)`;
const AHEAD = 'S1; a=P(K,Oct10,20000); S(N,Nov1,0); R(a,Nov5); S(N,Nov10,10000,pd 10000)';
const THREE_SUMS = 'S(K,Oct1,20000); a=P(K,Oct5,12000); b=P(K,Oct8,12000); R(b,Oct20)';
const TWICE_PAID = 'S1; a=P(K,Oct5,10000); b=P(K,Oct8,10000); R(b,Oct20)';
const NO_DATE = 'S(K,Sep20,10000); a=P(K,Sep22,10000); Snd(Nov1,10000,pd 0); b=P(K,Nov2,10000)';
const PAID_ANEW = 'S1; k=P(K,Oct6,10000); S(K,Oct12,10000); S(N,Nov1,10000); n=P(N,Nov3,10000); S(N,Nov9,10000)';
const USED = 'S1; a=P(K,Oct2,10000); b=P(K,Oct8,10000); S(N,Nov2,0)';
const TWO = 'm=P(M,Sep5,10000); k=P(K,Oct5,10000); S(N,Nov1,10000,pd 0); R(m,Nov3)';

/** What a part payment, a skip, a repeat or a return says of another month, each worked from the rule it names. */
const doubts: readonly Short[] = [
  // Rule 14, "One recorded late": $40 of September's is no whole of the $50 it fell by, so October's $50 may have gone there.
  ['late part, after it', FV, `${PART}; b=P(M,Oct11,4000)`, 'M 1000; K 5000..10000', { open: 'M' }],
  ['late part, paid later', FV, `${PART}; b=P(M,Oct15,4000)`, 'M 1000; K 5000..10000', { open: 'M' }],
  ['late part, at the end', FV, `* ${PART} | b=P(M,Oct11,4000); c=P(M,Oct20,1000); d=P(K,Oct20,6000)`, 'M 0; K 0..4000', { open: 'M' }],
  // The whole of the fall, recorded late, is what the notice had: September owes its $50 still, and nothing left October.
  ['late whole', FV, `${M_K}; a=P(K,Oct6,6000); PD(M,Oct9,4000); b=P(M,Oct11,6000)`, 'M 4000; K 4000', { open: 'M' }],
  ['late whole in two parts', FV, `${M_K}; a=P(K,Oct6,6000); PD(M,Oct9,4000); b=P(M,Oct11,2500); c=P(M,Oct12,3500)`, 'M 4000; K 4000', { open: 'M' }],
  // Rule 14, a skip: November's bill of Nov 10 counts the return of Nov 5 already, so October's $100 was open when it was skipped.
  ['skip after a bill that counts the return', FV, `* ${AHEAD} | Skip(K); n=P(N,Nov17,10000)`, 'K 0; N 0..10000'],
  ['the same, paid in two', FV, `* S1; a=P(K,Oct10,10000); b=P(K,Oct14,10000); S(N,Nov1,0); R(a,Nov5); R(b,Nov6); S(N,Nov10,10000,pd 10000) | Skip(K); n=P(N,Nov17,10000)`, 'K 0; N 0..10000'],
  // Rule 14: a month that had two figures when it was skipped still owed the higher.
  ['skip of a month that asks', FV, `* ${M_K}; a=P(K,Oct4,5000); PD(M,Oct7,5000); R(a,Oct14) | Skip(M); b=P(K,Oct23,10000)`, 'M 0; K 0..10000', { open: 'M' }],
  ['the same, and more paid', FV, `* ${M_K}; a=P(K,Oct4,5000); PD(M,Oct7,5000); R(a,Oct14) | Skip(M); b=P(K,Oct23,10000); c=P(K,Oct30,5000)`, 'M 0; K 0..5000', { open: 'M' }],
  // Rule 9: a past-due amount given before, in an email with only its due date, is read both ways.
  ['past due again, due date only', FV, 'S(M,Sep1,10000); a=P(M,Sep13,6000); S(K,Oct3,10000,pd 4000); R(a,Oct4); Sdue(K,sent Oct6,10000,pd 4000)', 'M 4000..10000; K 10000', { open: 'M' }],
  // The same bill once more settles nothing of what October's returned payment had paid of September: without it $60 to $100.
  ['past due again, after a newer notice', FV, 'S(M,Sep1,10000); p=P(M,Sep14,6000); S(K,Oct1,10000,pd 4000); a=P(K,Oct4,10000); R(p,Oct6); PD(M,Oct9,6000); Sdue(K,sent Oct14,10000,pd 4000); R(a,Oct20)', 'M 4000..10000; K 10000', { open: 'M' }],
  // It is August's amount that was the same, so for September it is a new word: $60 came in that BillTap never saw.
  ['the same amount past due for an older month', FV, 'k=P(L,Aug10,6000); S(M,Sep1,10000,pd 4000); l=P(L,Sep5,4000); a=P(M,Sep10,6000); R(a,Sep16); Sdue(K,sent Oct6,10000,pd 4000)', 'L 0; M 4000; K 10000', { open: 'LM' }],
  // Rule 14, "What was left over came back": the newest return is taken for November's $0.00, for December's bill came after the first.
  ['two returns after a $0.00', FV, '* S1; a=P(K,Oct10,10000); b=P(K,Oct14,10000); c=P(K,Oct20,10000); S(N,Nov8,0); R(a,Nov10) | Skip(K) | * S(Z,Dec2,10000,pd 0); R(b,Dec5)', 'K 0; N 0..10000; Z 10000', { open: 'Z' }],
  // Rule 14: no more left November than the $100 paid on it, whatever two figures of October show.
  ['no more than was paid', FV, '* S1; S(N,Nov1,10000,pd 10000); a=P(N,Nov6,6000); PD(K,Nov9,4000); S(N,Nov13,20000,pd 4000) | Skip(K); b=P(N,Nov19,4000)', 'K 0; N 16000..20000'],
  // Rule 14: October's returned payment explains nothing of what September took. The biller has $150 open for October.
  ['a returned payment explains nothing', FV, '* m=P(M,Sep9,10000); S(K,Oct4,10000,pd 0); k=P(K,Oct5,10000); R(m,Oct6); S(K,Oct7,5000,pd 10000); R(k,Oct10) | Skip(M); n=P(K,Nov3,10000)', 'M 0; K 0..15000', { open: 'M' }],
  // Rule 2, "the printed date of the statement before": the same bill read once more lifts no skip.
  ['the same bill once more after a skip', FV, '* S1; S(N,Nov1,10000,pd 10000) | Skip(K); again=S(N,Nov1,10000,pd 10000)', 'K 0; N 10000'],
  // What an answer is: $60 recorded eight days later completes the $100 that was stated before the $40.
  ['recorded late after an answer', FV, 'S1; S(K,Oct5,4000); Ans(K,Oct6,4000); p=P(K,Oct14,6000)', 'K 0..4000'],
  // Rule 1: the refund's email speaks against taking the only payment for the payment of the first bill.
  ['a refund before the first bill', FV, 'p=P(K,Oct4,7000); C(Oct5,7000); S(K,Oct8,7000)', 'K 0..7000'],
  // Rule 2: a mere reminder settles nothing, so the dated bill reads as it does without it.
  ['a reminder before a dated bill', FV, 'S1; p=P(K,Oct2,10000); Sdue(K,sent Oct6,10000); S(K,Oct8,10000)', 'K 0..10000'],
  // Rule 12: $200 is billed, $300 paid and $100 of it sent back. November had used $100, so the return leaves $100 owed.
  ['refund told after the next bill used the extra', FV, `${USED}; c=P(K,Nov12,10000); C(Nov16,10000); R(c,Nov22)`, 'K 0..10000; N 0'],
  ['the same, told after the return', FV, `${USED}; c=P(K,Nov12,10000); R(c,Nov14); C(Nov25,10000)`, 'K 0..10000; N 0'],
  // $50 comes back; November had $40 and $10 was sent back, so $50 of October's $100 may be open.
  ['the same with a part', FV, 'S1; a=P(K,Oct2,5000); b=P(K,Oct8,5000); e=P(K,Oct9,4000); S(N,Nov2,6000,pd 0); c=P(K,Nov12,1000); C(Nov16,1000); R(b,Nov22)', 'K 0..5000; N 6000'],
  // Nothing came back: a refund by itself asks nothing.
  ['the same, and nothing returned', FV, `${USED}; c=P(K,Nov12,10000); C(Nov16,10000)`, 'K 0; N 0'],
  // Rule 14, "The month that may be short": shown clear before the last word that the skipped month is owed, and no later month
  // can be the short one, so the last of them is asked about, also where it was paid while nothing of the skipped month was open.
  ['paid before the word on a skipped month', FV, `* ${TWO} | Skip(M)`, 'M 0; K 0..10000; N 10000'],
  ['the same, skipped before the return', FV, '* m=P(M,Sep5,10000); k=P(K,Oct5,10000); S(N,Nov1,10000,pd 0) | Skip(M) | R(m,Nov3)', 'M 0; K 0..10000; N 10000'],
  // Paid ahead for November while October's bill was open: at the biller it paid October, and November is short.
  ['paid while the skipped month was open', FV, '* S1; a=P(N,Oct4,10000); b=P(K,Oct8,10000); S(N,Nov1,0,pd 0); R(b,Nov3) | Skip(K)', 'K 0; N 0..10000'],
  ['shown clear, but paid while the skipped month was open', FV, '* S1; S(N,Nov1,10000,pd 10000); a=P(N,Nov3,10000); b=P(K,Nov8,10000); S(N,Nov13,0,pd 0); R(b,Nov18) | Skip(K)', 'K 0; N 0..10000'],
  // September paid twice over, and October paid ahead: $200 is billed and $100 stands, set against September. October owes $100.
  ['the overpayment of a skipped month comes back', FV, '* S(M,Sep1,10000); m=P(M,Sep3,20000); k=P(K,Sep25,10000); S(K,Oct1,0,pd 0); R(m,Oct5) | Skip(M)', 'M 0; K 0..10000', { open: 'M' }],
  ['the same, half of it over', FV, '* S(M,Sep1,10000); m=P(M,Sep3,15000); k=P(K,Sep25,10000); S(K,Oct1,0,pd 0); R(m,Oct5) | Skip(M)', 'M 0; K 0..10000', { open: 'M' }],
  ['the same, two payments that both come back', FV, '* S(M,Sep1,10000); m=P(M,Sep3,10000); n=P(M,Sep4,10000); k=P(K,Sep25,10000); S(K,Oct1,0,pd 0); R(m,Oct5); R(n,Oct6) | Skip(M)', 'M 0; K 0..10000', { open: 'M' }],
  // Rule 9: with its own date a bill or a notice opens the skipped month, also on the day of a mere reminder.
  ['a reminder and a dated notice of one day', FV, `* ${M_K} | Skip(M) | * Sdue(K,sent Oct12,10000,pd 10000); PD(M,Oct12,10000)`, 'M 10000; K 10000', { open: 'M' }],
  ['a reminder and a dated bill of one day', FV, `* ${M_K} | Skip(M) | * Sdue(K,sent Oct12,10000,pd 10000); S(K,Oct12,10000,pd 10000)`, 'M 10000; K 10000', { open: 'M' }],
  ['the same, the reminder without a date', FV, `* ${M_K} | Skip(M) | * Snd(Oct12,10000,pd 10000); PD(M,Oct12,10000)`, 'M 10000; K 10000', { open: 'M' }],
  ['the reminder read twice', FV, `* ${M_K}; Sdue(K,sent Oct12,10000,pd 8000) | Skip(M) | again=Sdue(K,sent Oct12,10000,pd 8000)`, 'M 0; K 10000', { open: 'M' }],
  // Rule 14: $100 stands for the $200 billed, and it pays October, the oldest. The user's answer had counted the return already.
  ['skipped after an answer that counts the return', FV, '* S1; a=P(K,Oct10,20000); S(N,Nov1,0); R(a,Nov5); S(N,Nov10,10000) | Ans(K,Nov12,10000); Skip(K); n=P(N,Nov17,10000)', 'K 0; N 0..10000'],
  ['the same, paid in two', FV, '* S1; a=P(K,Oct10,10000); b=P(K,Oct14,10000); S(N,Nov1,0); R(a,Nov5); R(b,Nov5); S(N,Nov10,10000) | Ans(K,Nov12,10000); Skip(K); n=P(N,Nov17,10000)', 'K 0; N 0..10000'],
  // An answer on the day of another month's email. $200 is billed and $100 stands. Of one day, the bill that shows nothing past
  // due and the answer are both read; a payment of up to five days before a bill may have posted after it.
  ['an answer, then a bill of its day', FV, '* S1; a=P(K,Oct10,20000); S(N,Nov1,0); n=P(N,Nov5,10000); R(a,Nov5) | Ans(K,Nov10,10000); S(N,Nov10,10000,pd 0)', 'K 0..10000; N 0..10000'],
  ['a bill, then an answer of its day, and later emails', FV, '* S1; a=P(K,Oct10,10000); b=P(K,Oct14,10000); S(N,Nov1,0); R(b,Nov5); S(N,Nov12,10000) | Ans(K,Nov12,0) | * r=Rec(N,Nov14,10000); C(Nov16,10000); PD(N,Nov20,10000)', 'K 0; N 10000'],
  ['two answers of one day', FV, `* ${PAID_ANEW} | Ans(K,Nov12,0); Ans(N,Nov12,0)`, 'K 0; N 0'],
  ['two answers of one day, and later emails', FV, `* ${PAID_ANEW} | Ans(N,Nov12,0); Ans(K,Nov12,0) | * R(n,Nov14); C(Nov16,10000); PD(N,Nov20,10000)`, 'K 0; N 10000'],
  // An answer for October alone says nothing of November, and November's notice nothing of October.
  ['an answer and a notice of one day', FV, '* S1; a=P(K,Oct10,20000); S(N,Nov1,0); n=P(N,Nov5,10000); R(a,Nov5) | Ans(K,Nov20,10000); PD(N,Nov20,10000)', 'K 10000; N 10000'],
  ['a notice and an answer of one day', FV, '* S1; a=P(K,Oct10,20000); S(N,Nov1,0); n=P(N,Nov5,10000); R(a,Nov5); PD(N,Nov20,10000) | Ans(K,Nov20,10000)', 'K 10000; N 10000'],
  // 03 rules 1 and 2: a refund's email that is a copy, in spam or set aside is no refund of its own. $200 billed, $240 paid and
  // $40 sent back; the $120 that comes back leaves $80 to $120 owed.
  ['a refund and its copy', 'F20000 V20000', `${THREE_SUMS}; C(Oct12,4000); Ccopy(Oct12,4000)`, 'K 8000..12000'],
  ['a refund, in spam once more', 'F20000 V20000', `${THREE_SUMS}; C(Oct12,4000); Cspam(Oct12,4000)`, 'K 8000..12000'],
  ['a refund, set aside once more', 'F20000 V20000', `${THREE_SUMS}; C(Oct12,4000); Caside(Oct12,4000)`, 'K 8000..12000'],
  ['no refund but a copy of one', FV, `${TWICE_PAID}; Ccopy(Oct12,10000)`, 'K 0'],
  ['no refund but one in spam', FV, `${TWICE_PAID}; Cspam(Oct12,10000)`, 'K 0'],
  ['no refund but one set aside', FV, `${TWICE_PAID}; Caside(Oct12,10000)`, 'K 0'],
  // The same email read twice is one refund, though a payment recorded between tells which month it is about: $280 paid, $40 sent
  // back, and the $120 that comes back leaves $40 to $80 owed.
  ['a refund read twice', 'F20000 V20000', 'S(K,Oct1,20000); a=P(K,Oct12,12000); b=P(K,Oct13,12000); c=P(K,Oct14,4000); C(Oct25,4000); C(Oct25,4000); R(b,Oct27)', 'K 4000..8000'],
  // Rule 9: a bill dated only by the day its email was sent is a mere reminder where its amount was given before, also where
  // another line of the email prints a date.
  ['a reminder dated by its sending', FV, 'S1; S(K,Oct5,8000); p=P(K,Oct7,8000); Ssent(K,Oct12,10000)', 'K 0..10000'],
  ['the same, of a paid bill', FV, 'S1; p=P(K,Oct5,10000); Ssent(K,Oct12,10000)', 'K 0'],
  // Rules 9 and 13: November's bill prints no date and gives what October's gave. It may be October's once more; as November's it
  // says that November's bill is out, so $100 paid on October after it may have gone there. $200 is owed where November had a new
  // charge of $100 by its second bill.
  ['a next bill with no date', FV, `${NO_DATE}; R(a,Nov8)`, 'K 0..10000; N 10000'],
  ['the same, and a second one', FV, `${NO_DATE}; Snd(Nov6,10000,pd 0); R(a,Nov8)`, 'K 0..10000; N 10000'],
  ['a next bill with no date, all paid once and more', FV, `${NO_DATE}; Snd(Nov6,10000,pd 0)`, 'K 0; N 10000'],
  // The later payment comes back. One of up to five days after the bill may have been made by it. One of a week after was not, and
  // is back before November is due. One of Nov 14 stood when it was: if the email was October's bill, only that day says it is out.
  ['a next bill with no date, and the later payment comes back', FV, `${NO_DATE}; R(b,Nov8)`, 'K 0..10000; N 10000'],
  ['a next bill with no date, and a payment of a week later comes back', FV, 'S(K,Sep20,10000); a=P(K,Sep22,10000); Snd(Nov1,10000,pd 0); b=P(K,Nov8,10000); R(b,Nov12)', 'K 0; N 10000'],
  ['a next bill with no date, and a payment that stood when November came due', FV, 'S(K,Sep20,10000); a=P(K,Sep22,10000); Snd(Nov1,10000,pd 0); b=P(K,Nov14,10000); R(b,Nov20)', 'K 0..10000; N 10000'],
  // October had a new charge of $50 by a bill with no date. $150 billed for it, $100 stands; $50 of it had gone to November.
  ['a next bill with no date, after a charge', FV, 'S(K,Sep20,10000); a=P(K,Sep22,10000); Snd(Oct12,5000); b=P(K,Oct24,10000); Snd(Nov2,5000,pd 0); R(a,Nov10)', 'K 5000..10000; N 5000'],
  // After it the user skips October, and November may be short of what is paid on it; or says what October owes.
  ['a next bill with no date, October skipped', FV, `* ${NO_DATE}; Snd(Nov6,10000,pd 0); R(a,Nov8) | Skip(K); n=P(N,Nov10,10000)`, 'K 0; N 0..10000'],
  ['a next bill with no date, October answered', FV, `* ${NO_DATE}; Snd(Nov6,10000,pd 0); R(a,Nov8) | Ans(K,Nov9,10000)`, 'K 10000; N 10000'],
  ['a next bill with no date, nothing due for October', FV, `* ${NO_DATE}; R(a,Nov8) | Ans(K,Nov9,0)`, 'K 0; N 10000'],
  // October's own bill again on Oct 22 with no date, which may be November's: a payment back before it settles, one after it asks.
  ['October again with no date, a payment back after it', FV, 'S1; a=P(K,Oct5,10000); b=P(K,Oct12,10000); Snd(Oct22,10000); R(a,Oct25)', 'K 0..10000'],
  ['October again with no date, a payment back before it', FV, 'S1; a=P(K,Oct5,10000); b=P(K,Oct12,10000); Snd(Oct22,10000); R(a,Oct18)', 'K 0'],
];

const rowOf = ([id, kinds, events, want, more]: Short): LetteredRow => ({
  id, kinds, events: more?.listed === true ? events : events.startsWith('* ') || events.includes('| *') ? events : `* ${events}`, want,
  ...(more?.open === undefined ? {} : { open: more.open }), ...(more?.second === undefined ? {} : { second: true as const }),
  ...(more?.x55 === undefined ? {} : { x55: more.x55 }),
});

/** S-85a, rows (58) to (62); S-85b, (63) to (67); S-85c, (68) to (71) and (34); S-85d, (72) and (73). */
export const S85: readonly LetteredRow[] = [...refunds, ...others, ...words, ...again, ...older, ...answers, ...leftOver, ...last, ...checked, ...beside, ...doubts].map(rowOf);
