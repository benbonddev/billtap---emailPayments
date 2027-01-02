// The rows of S-91 (items/FEAT-001-S3/cycle24/RULING.md) as data: the number that a bounce gives the user's mark (A32). The
// figures and the questions are worked there by hand, none by the engine.

import type { NumberRow } from './rowsS89';

const ENDED = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); u=U(K,Oct4,10000); Rt(Oct13,10000,#Q1)';
const OWN = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); u=U(K,Oct4,10000); Rt(Oct13,10000,#R7)';
const row = (id: string, events: string, want: string, more: Partial<NumberRow>): NumberRow => ({ id, kinds: ['F', 'V'], events, want, ...more });

export const S91: readonly NumberRow[] = [
  row('91-01', `${ENDED}; Rc(Oct12,10000,#Q1)`, 'M 0; K 10000; N 10000', { counts: 0, does: { 4: 'reopened' }, last: 'silent' }),
  row('91-02', `${ENDED}; Rc(Oct12,10000,#Q1); Rc(Oct20,10000,#Q2)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('91-03', `${OWN}; Rt(Oct14,10000,#R7)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'silent' }),
];
