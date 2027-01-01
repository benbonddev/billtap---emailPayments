// The rows of S-88 (items/FEAT-001-S3/cycle20: S-88.inputs.md, S-88.md; RULING-S-88.md governs) as data: an autopay that the
// biller moved, a receipt one month behind, a card's figure, a reconciled month. Every email goes through the engine's own
// matching. The figures and what the last email does are worked there by hand, none by the engine.

import type { Months } from './balanceRows';
import type { MailRow } from './rowsS87';

export interface MoreRow extends MailRow {
  readonly card?: 'minimum_due' | 'statement_balance';
  /** The due dates of a bill of every week. */
  readonly weekly?: Months;
  /** What the row's first events leave: `[how many, what the months owe]`. */
  readonly then?: readonly [number, string];
  /** The last email asks whether it is the same payment or another one. */
  readonly question?: 'another_payment_email' | 'two_cycles';
}

const P = 'm=P(M,Sep5,10000)';
const B = `${P}; S(K,Oct1,10000,pd 0)`;
const N1 = 'Sch(Oct12,10000,#S1,sent Oct5)';
const N2 = 'Sch(Oct14,10000,#S1,sent Oct8)';
const U6 = 'u=U(K,Oct6,10000)';
const FL = 'Fl(Oct14,#S1)';
const BEHIND = 'S(K,Oct1,10000,pd 10000)';
const U8 = 'u=U(K,Oct8,10000)';
const U6M = 'u=U(M,Oct6,10000)';
const C = `${P}; Scard(K,Oct1,100000,4000,pd 0)`;

type More = Omit<MoreRow, 'id' | 'events' | 'want' | 'kinds'> & { readonly kinds?: MoreRow['kinds'] };
const row = (id: string, events: string, want: string, more: More = {}): MoreRow => ({ id, kinds: ['F', 'V'], events, want, ...more });
const card = (id: string, tracks: 'minimum_due' | 'statement_balance', events: string, want: string, more: More = {}): MoreRow =>
  ({ id, kinds: ['V'], card: tracks, events, want, ...more });

/** A37: the biller moves an autopay that the user marked. */
const moved: readonly MoreRow[] = [
  row('88-01', `${B}; ${N1}; ${U6}; ${N2}; ${FL}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('88-02', `${B}; ${N1}; ${N2}; ${U6}; ${FL}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('88-03', `${B}; ${N2}; ${N1}; ${U6}; ${FL}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('88-04', `${B}; ${N1}; ${U6}; ${N2}; Rc(Oct14,10000,#Q1)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('88-05', `${B}; ${N1}; ${U6}; ${N2}; Rc(Oct14,10000,#Q1); Rt(Oct18,10000,#Q1)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'reopened' }),
  row('88-06', `${B}; ${N1}; ${U6}; Sch(Nov10,10000,#S1,sent Oct8); Fl(Nov10,#S1)`, 'M 0; K 0; N 10000', { counts: 1, last: 'tells' }),
  row('88-07', `${B}; ${N1}; ${U6}; Sch(Oct12,9500,#S1,sent Oct8); Fl(Oct12,#S1)`, 'M 0; K 0; N 10000', { counts: 1, last: 'tells' }),
  row('88-08', `${B}; ${N1}; ${N2}; Fl(Oct14,#S1,sent Oct15); u=U(K,Oct16,10000)`, 'M 0; K 0; N 10000', { counts: 1 }),
];

/** A38: one receipt and a mark on another month. */
const behind: readonly MoreRow[] = [
  row('88-21', `${BEHIND}; ${U8}; Rc(Oct14,10000)`, 'M 10000; K 0; N 10000', { counts: 1, last: 'asks', question: 'another_payment_email' }),
  row('88-22', `${BEHIND}; ${U8}; Rc(Oct14,10000); Same(K,u)`, 'M 10000; K 0; N 10000', { counts: 1 }),
  row('88-23', `${BEHIND}; ${U8}; Rc(Oct14,10000); q=Pu(M,Oct14,10000)`, 'M 0; K 0; N 10000', { counts: 1 }),
  row('88-24', `${BEHIND}; ${U8}; Rc(Oct8,10000,#Q0); Rc(Oct14,10000,#Q1)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('88-25', `${BEHIND}; u=U(K,Oct1,10000); Rc(Oct16,10000)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('88-26', `${BEHIND}; u=U(K,Oct8,9000); Rc(Oct14,10000)`, 'M 10000; K 1000; N 10000', { counts: 1, last: 'asks', question: 'two_cycles' }),
  row('88-27', `${BEHIND}; ${U6M}; Rc(Oct14,10000)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'asks', question: 'another_payment_email' }),
  row('88-28', `${BEHIND}; ${U8}; Rc(Oct11,10000)`, 'M 10000; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('88-29', `S(K,Oct9,10000); ${U6M}; Rc(Oct14,10000)`, 'M 0; K 0; N 10000',
    { counts: 1, last: 'silent', weekly: { M: '2026-10-08', K: '2026-10-15', N: '2026-10-22' } }),
  // October's window is open by Oct 6, so the first receipt asks which it is (A29 (4)); "the same payment" confirms the mark.
  row('88-30', `${BEHIND}; ${U6M}; Rc(Oct6,10000,#Q0); Same(M,u,#Q0); Rc(Oct14,10000,#Q1)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('88-31', `${BEHIND}; ${U8}; Rc(Oct19,10000)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
];

/** A39: a card's amount is the figure the user tracks. */
const cards: readonly MoreRow[] = [
  card('88-41', 'minimum_due', `${C}; Rc(Oct5,4000); Rem(Oct8,balance 100000)`, 'M 0; K 0', { counts: 1, last: 'silent' }),
  card('88-42', 'minimum_due', `${P}; Rem(Oct8,balance 100000); Scard(K,Oct1,100000,4000,pd 0); Rc(Oct5,4000)`, 'M 0; K 0', { counts: 1, last: 'silent', then: [2, 'K 100000'] }),
  card('88-43', 'minimum_due', `${C}; Rem(Oct8,minimum 4500)`, 'M 0; K 4500', { counts: 0 }),
  card('88-44', 'minimum_due', `${C}; Rem(Oct8,balance 0)`, 'M 0; K 0', { counts: 0 }),
  card('88-45', 'statement_balance', `${C}; Rem(Oct8,due 4000)`, 'M 0; K 100000', { counts: 0 }),
  card('88-46', 'statement_balance', `${C}; Rem(Oct8,due 4000); Rc(Oct9,4000); q=Pu(K,Oct9,4000)`, 'M 0; K 96000', { counts: 1, last: 'asks', then: [4, 'K 100000'] }),
  card('88-47', 'statement_balance', `${P}; Rem(Oct8,due 4000); Scard(K,Oct1,100000,4000,pd 0)`, 'M 0; K 100000', { counts: 0, then: [2, 'K 4000'] }),
  card('88-48', 'statement_balance', `${C}; Rem(Oct8,due 0)`, 'M 0; K 100000', { counts: 0 }),
  card('88-49', 'statement_balance', `${P}; Rem(Oct8,due 0)`, 'M 0; K 10000', { counts: 0 }),
  card('88-50', 'minimum_due', `${C}; Rem(Oct8,due 0)`, 'M 0; K 0', { counts: 0 }),
];

/** A40: a month that BillTap has reconciled. */
const reconciled: readonly MoreRow[] = [
  row('88-61', `${P}; Recon(K); ${N1}; u=U(K,Oct12,10000); Fl(Oct13,#S1)`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('88-62', `${P}; Recon(K); u=U(K,Oct12,10000)`, 'M 0; K 0; N 10000', { counts: 1 }),
  row('88-63', `${P}; Recon(K); Rc(Oct10,10000); Rt(Oct14,10000); u=U(K,Oct12,10000)`, 'M 0; K 0..10000; N 10000', { kinds: ['F'], counts: 1, asks: 'K' }),
  // On a bill that varies BillTap asks before it records a receipt of a month with no amount.
  row('88-63', `${P}; Recon(K); Rc(Oct10,10000); a=Pu(K,Oct10,10000); Rt(Oct14,10000); u=U(K,Oct12,10000)`, 'M 0; K 0..10000; N 10000', { kinds: ['V'], counts: 1, asks: 'K' }),
];

export const S88: readonly MoreRow[] = [...moved, ...behind, ...cards, ...reconciled];
