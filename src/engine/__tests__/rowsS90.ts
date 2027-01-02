// The rows of S-90 (items/FEAT-001-S3/cycle22/DISPOSITIONS.md) as data: a biller that gives a payment a new number when it
// posts (A43). The figures and the questions are worked there by hand, none by the engine. The weeks A, B and C of the
// scenario are the letters M, K and N here.

import type { NumberRow } from './rowsS89';

const WEEKS = { M: '2026-10-05', K: '2026-10-12', N: '2026-10-19' };
const SAME = 'another_payment_email' as const;
const TWICE = 'Rc(Oct5,10000,#Q1); Rc(Oct8,10000,#R1)';
// "The same payment" records nothing: the email payment has its number, and the second number is kept nowhere.
const SECOND = `${TWICE}; Rc(Oct12,10000,#Q2)`;
const LATE = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0)';

const week = (id: string, events: string, want: string, more: Partial<NumberRow> = {}): NumberRow => ({ id, kinds: ['F'], weekly: WEEKS, events, want, ...more });
const month = (id: string, events: string, want: string, more: Partial<NumberRow> = {}): NumberRow => ({ id, kinds: ['F', 'V'], events, want, ...more });

export const S90: readonly NumberRow[] = [
  week('90-01', TWICE, 'M 0; K 10000', { counts: 0, last: 'asks', question: SAME }),
  week('90-02', SECOND, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  week('90-03', `${SECOND}; Rc(Oct15,10000,#R2)`, 'M 0; K 0; N 10000', { counts: 1, last: 'asks', question: SAME }),
  week('90-04', `${TWICE}; R1=P(K,Oct8,10000)`, 'M 0; K 0', { counts: 1 }),
  week('90-05', 'Rc(Oct5,10000,#Q1); u=U(M,Oct5,10000); Rc(Oct8,10000,#R1)', 'M 0; K 10000', { counts: 0, last: 'asks', question: SAME }),
  // The mark has no number, so the receipt is its own. The week of Oct 12 is open by Oct 8, so it asks all the same (A29 (4)).
  week('90-06', 'u=U(M,Oct5,10000); Rc(Oct8,10000,#R1)', 'M 0; K 10000', { counts: 0 }),
  week('90-07', 'Rc(Oct8,10000,#R1); R1=P(M,Oct8,10000); Rc(Oct5,10000,#Q1)', 'M 0; K 10000', { counts: 0, does: { 1: 'asks' }, last: 'asks', question: SAME }),
  // The mark is six days older than the second email. The first one confirms it in silence, and its day is kept.
  week('90-11', 'u=U(M,Oct2,10000); Rc(Oct5,10000,#Q1); Rc(Oct8,10000,#R1)', 'M 0; K 10000', { counts: 0, does: { 2: 'silent' }, last: 'asks', question: SAME }),
  month('90-08', `${LATE}; u=U(K,Oct28,10000); Rc(Oct28,10000,#Q1); S(N,Nov1,10000,pd 0); Rc(Nov2,10000,#R1)`, 'K 0; N 10000', { counts: 1, last: 'asks', question: SAME }),
  // November's window is open by Oct 28 too, so the first receipt asks which month it pays: October.
  month('90-09', `${LATE}; Rc(Oct28,10000,#Q1); Q1=P(K,Oct28,10000); S(N,Nov1,10000,pd 0); Rc(Nov2,10000,#R1)`, 'K 0; N 10000', { counts: 1, does: { 3: 'asks' }, last: 'asks', question: SAME }),
  month('90-10', 'S(K,Oct1,10000,pd 10000); Rc(Oct6,10000,#Q1); Q1=P(K,Oct6,10000); Rc(Oct8,10000,#R1)', 'M 10000; K 0', { counts: 1, does: { 2: 'asks' }, last: 'asks', question: SAME }),
];
