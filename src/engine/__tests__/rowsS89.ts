// The rows of S-89 (items/FEAT-001-S3/cycle21/DISPOSITIONS.md; 89-12 as cycle 22 changed it) as data: a payment's number beside the user's mark, a second
// receipt with several months open, a $0.00 beside the minimum. Every email goes through the engine's own matching. The figures
// and the questions are worked there by hand, none by the engine.

import type { MoreRow } from './rowsS88';

export interface NumberRow extends Omit<MoreRow, 'then'> {
  /** What K owes after an event, by its place in the row. */
  readonly k?: Readonly<Record<number, string>>;
  /** The places of the emails that raise a high alert. */
  readonly alerts?: readonly number[];
  /** What an email does, by its place in the row. */
  readonly does?: Readonly<Record<number, 'asks' | 'silent' | 'reopened' | 'tells'>>;
}

const B = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0)';
const FIRST = `${B}; Rc(Oct5,10000,#Q1); u=U(K,Oct5,10000); Rc(Oct9,10000,#Q2)`;
// Less than the month owes: BillTap asks before it records the first half ("partial").
const HALF = `${B}; Rc(Oct5,5000,#Q1); Q1=P(K,Oct5,5000)`;
const HALVES = `${HALF}; u=U(K,Oct7,5000); Rc(Oct7,5000,#Q2)`;
const BEHIND = 'S(K,Oct1,10000,pd 10000)';
const SAME = 'another_payment_email' as const;

const row = (id: string, events: string, want: string, more: Omit<NumberRow, 'id' | 'events' | 'want' | 'kinds'> & { readonly kinds?: NumberRow['kinds'] } = {}): NumberRow =>
  ({ id, kinds: ['F', 'V'], events, want, ...more });

export const S89: readonly NumberRow[] = [
  row('89-01', FIRST, 'M 0; K 0; N 10000', { counts: 1, last: 'asks', question: SAME }),
  row('89-02', `${FIRST}; Q2=P(K,Oct9,10000); Rt(Oct10,#Q1); Rt(Oct16,#Q2)`, 'M 0; K 10000; N 10000', { counts: 0, k: { 6: 'K 0', 7: 'K 0' }, alerts: [8] }),
  row('89-03', `${FIRST}; Rt(Oct10,#Q1); v=U(K,Oct9,10000); Rt(Oct16,10000,#Q2)`, 'M 0; K 10000; N 10000',
    { counts: 0, k: { 6: 'K 10000', 7: 'K 0' }, alerts: [6, 8] }),
  row('89-04', `${B}; Rc(Oct7,10000,#Q1); u=U(K,Oct7,10000); Rt(Oct12,#Q1); Rc(Oct12,10000,#Q2)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('89-05', `${B}; u=U(K,Oct5,5000); Rc(Oct5,5000,#Q1); Rc(Oct8,5000,#Q2); Q2=P(K,Oct8,5000); v=U(K,Oct8,5000); Rt(Oct13,5000,#Q2); Rt(Oct14,5000,#Q1)`,
    'M 0; K 10000; N 10000', { counts: 0, k: { 7: 'K 0', 8: 'K 5000' }, does: { 5: 'asks' }, alerts: [8, 9] }),
  row('89-06', HALVES, 'M 0; K 5000; N 10000', { counts: 1, last: 'asks', question: SAME }),
  row('89-07', `${HALVES}; Q2=P(K,Oct7,5000)`, 'M 0; K 0; N 10000', { counts: 2 }),
  row('89-08', `${HALVES}; Same(K,u,#Q2); Rt(Oct12,5000,#Q2)`, 'M 0; K 10000; N 10000', { counts: 0, k: { 7: 'K 5000' }, alerts: [8] }),
  row('89-09', `${HALF}; Rc(Oct7,5000,#Q2); Q2=P(K,Oct7,5000); u=U(K,Oct7,5000)`, 'M 0; K 0; N 10000', { counts: 2 }),
  row('89-10', `${BEHIND}; Rc(Oct22,10000); a=Pu(M,Oct22,10000); Rc(Oct27,10000)`, 'M 0; K 10000; N 10000', { counts: 0, does: { 2: 'asks' }, last: 'asks', question: SAME }),
  row('89-11', `${BEHIND}; u=U(M,Oct22,10000); Rc(Oct27,10000)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'asks', question: SAME }),
  row('89-12', `${BEHIND}; Rc(Oct22,10000,#Q1); Q1=P(M,Oct22,10000); Rc(Oct27,10000,#Q2)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'asks', question: SAME }),
  row('89-13', 'm=P(M,Sep5,10000); Scard(K,Oct1,100000,4000,pd 0); Rc(Oct5,4000); Rem(Oct12,minimum 4000,due 0)', 'M 0; K 0',
    { kinds: ['V'], card: 'minimum_due', counts: 1, last: 'silent' }),
];
