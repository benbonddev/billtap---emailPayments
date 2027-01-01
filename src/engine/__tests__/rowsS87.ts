// The rows of S-87 (items/FEAT-001-S3/cycle19: S-87.inputs.md, S-87.md; RULING-S-87.md governs) as data: the user's mark beside
// emails, a deferred month, one payment on two months, a second bounce. Every email goes through the engine's own matching.
// The figures and what the last email does are worked there by hand, none by the engine.

export interface MailRow {
  readonly id: string;
  /** `F` a fixed amount, `V` a bill that varies. */
  readonly kinds: readonly ('F' | 'V')[];
  readonly events: string;
  /** What M, K and N owe, and every other month the row names. */
  readonly want: string;
  /** How many payments K counts; absent where the scenario leaves it open. */
  readonly counts?: number;
  /** Which months' balance stands in question at the end. */
  readonly asks?: string;
  /** What the row's last email does, by what its cards and events say. */
  readonly last?: 'asks' | 'silent' | 'tells' | 'reopened';
  /** In a row without a user's step: the steps that are read before others, `[later, earlier]`. */
  readonly after?: readonly (readonly [number, number])[];
}

const P = 'm=P(M,Sep5,10000)';
const S1 = 'S(K,Oct1,10000,pd 0)';
const B = `${P}; ${S1}`;
const TWO = `${P}; S(K,Oct1,20000,pd 0)`;
const SCH = 'Sch(Oct12,10000,#S1,sent Oct5)';
const U12 = 'u=U(K,Oct12,10000)';
const FL = 'Fl(Oct13,#S1)';
const NB = 'S(N,Nov1,10000,pd 0)';
const NP = 'S(N,Nov1,10000,pd 10000)';
const DF = 'Df(K,Nov3)';
const UM = 'u=U(M,Oct1,10000)';

type More = Partial<Pick<MailRow, 'kinds' | 'counts' | 'asks' | 'last' | 'after'>>;
const row = (id: string, events: string, want: string, more: More = {}): MailRow => ({ id, kinds: ['F', 'V'], events, want, ...more });

/** A33 and A32: the mark beside an autopay, and beside numbered emails. */
const marks: readonly MailRow[] = [
  row('87-01', `${B}; ${SCH}; ${U12}; ${FL}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-02', `${B}; ${SCH}; ${FL}; ${U12}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-03', `${B}; ${SCH}; u=U(K,Oct13,10000); ${FL}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-04', `${B}; ${SCH}; ${FL}; u=U(K,Oct14,10000)`, 'M 0; K 0; N 10000', { counts: 1 }),
  row('87-05', `${B}; ${SCH}; ${U12}; Cx(Oct10,#S1)`, 'M 0; K 0; N 10000', { counts: 1 }),
  row('87-06', `${B}; ${SCH}; ${U12}; ${FL}; ${NB}`, 'M 0; K 0; N 10000'),
  row('87-07', `${B}; ${SCH}; ${U12}; ${FL}; ${NP}`, 'M 0; K 10000; N 10000'),
  row('87-08', `${B}; ${SCH}; ${U12}; Rc(Oct12,10000,#Q1)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('87-09', `${B}; ${SCH}; ${U12}; Rc(Oct12,10000,#Q1); Rt(Oct16,10000,#Q1)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'reopened' }),
  row('87-10', `${B}; ${SCH}; ${U12}; Fl(Oct13,10000)`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-51', `${B}; ${SCH}; u=U(K,Oct5,10000); ${FL}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-52', `${B}; ${SCH}; u=U(K,Oct14,10000); Fl(Oct13,#S1,sent Oct15)`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-11', `${B}; u=U(K,Oct20,10000); Rc(Oct20,10000,#Q1); Rc(Oct26,10000,#Q1)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent' }),
  row('87-12', `${TWO}; u=U(K,Oct5,10000); Rc(Oct5,10000,#Q1); Rt(Oct8,#Q1); Rc(Oct12,10000,#Q2)`, 'M 0; K 20000; N 10000', { counts: 0, last: 'asks' }),
  row('87-13', `${B}; u=U(K,Oct8,10000); Rc(Oct5,10000,#Q1); Rt(Oct7,10000,#Q1)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'reopened' }),
  row('87-14', `${TWO}; u=U(K,Oct5,10000); Rc(Oct5,10000,#Q1); v=U(K,Oct12,10000); Rc(Oct12,10000,#Q2); Rt(Oct15,10000,#Q2)`,
    'M 0; K 10000; N 10000', { counts: 1, last: 'reopened' }),
  row('87-15', `${TWO}; u=U(K,Oct5,10000); Rc(Oct5,10000,#Q1); Rc(Oct7,10000,#Q2)`, 'M 0; K 10000; N 10000', { counts: 1, last: 'asks' }),
  row('87-16', `${B}; u=U(K,Oct8,10000); Rc(Oct5,10000,#Q1); Rt(Oct7,10000,#Q1); Rc(Oct9,10000,#Q1)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'asks' }),
  row('87-17', `${B}; u=U(K,Oct5,10000); Rc(Oct5,10000,#Q1); Rt(Oct8,10000,#R7)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'reopened' }),
  row('87-18', `${B}; ${U12}; ${SCH}; ${FL}`, 'M 0; K 10000; N 10000', { counts: 0, last: 'reopened' }),
];

/** A34: a month the user deferred. */
const deferrals: readonly MailRow[] = [
  row('87-21', `${B}; ${DF}; ${NP}`, 'M 0; K 10000; N 10000', { counts: 0 }),
  row('87-22', `${B}; u=U(K,Oct10,10000); ${DF}; ${NB}`, 'M 0; K 0; N 10000', { counts: 1 }),
  row('87-23', `${B}; ${DF}; S(N,Nov1,3000); u=U(N,Nov2,3000)`, 'M 0; K 10000; N 0', { kinds: ['V'], counts: 0 }),
  row('87-24', `${B}; ${DF}; S(N,Nov1,0,pd 10000)`, 'M 0; K 10000; N 0', { kinds: ['V'], counts: 0 }),
  row('87-25', `${B}; ${DF}; PD(K,Nov1,10000)`, 'M 0; K 10000; N 10000', { counts: 0 }),
  row('87-26', `${B}; ${DF}; Rc(Nov2,10000)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'asks' }),
  row('87-27', `${B}; ${NP}; ${DF}`, 'M 0; K 10000; N 10000', { counts: 0 }),
  row('87-28', `${B}; ${DF}; ${NB}`, 'M 0; K 0..10000; N 10000', { counts: 0, asks: 'K' }),
  row('87-29', `${B}; ${DF}; ${NB}; S(Z,Dec1,10000,pd 0)`, 'M 0; K 0; N 0; Z 10000', { counts: 0 }),
];

/** A35: one payment counted on two months. */
const twoMonths: readonly MailRow[] = [
  row('87-31', `${S1}; Rc(Oct1,10000); ${UM}`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-32', `${S1}; ${UM}; Rc(Oct1,10000)`, 'M 0; K 10000; N 10000', { counts: 0 }),
  row('87-33', `${S1}; Rc(Oct1,10000); ${UM}; ${NB}`, 'M 0; K 0; N 10000'),
  row('87-34', `${S1}; Rc(Oct1,10000); ${UM}; ${NP}`, 'M 0; K 10000; N 10000'),
  row('87-35', `${S1}; Rc(Oct3,10000); u=U(M,Sep20,10000)`, 'M 0; K 0; N 10000', { counts: 1 }),
  row('87-36', `u=U(M,Sep28,10000); Rc(Sep28,10000); ${S1}; Rc(Oct3,10000)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'asks' }),
  row('87-37', `Rc(Sep29,10000); ${S1}; u=U(K,Oct1,10000)`, 'M 0; K 0..10000; N 10000', { counts: 1, asks: 'K' }),
  row('87-38', `${S1}; Rc(Oct1,10000,#Q1); ${UM}; Rt(Oct6,10000,#Q1)`, 'M 0..10000; K 10000; N 10000', { counts: 0, asks: 'M' }),
];

/** A36: a second bounce. */
const bounces: readonly MailRow[] = [
  row('87-41', `${B}; Rc(Oct5,10000); Rt(Oct8,10000); Rc(Oct14,10000); Rt(Oct18,10000)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'reopened', after: [[3, 2], [5, 4]] }),
  row('87-42', `${B}; Rc(Oct5,10000); Rt(Oct8,10000); Rc(Oct14,10000); Rt(Oct8,10000,second)`, 'M 0; K 0; N 10000', { counts: 1, last: 'silent', after: [[3, 2], [5, 2]] }),
  row('87-43', `${B}; Rc(Oct5,10000); Rt(Oct8,10000); Rc(Oct10,10000); Rt(Oct12,10000)`, 'M 0; K 10000; N 10000', { counts: 0, after: [[3, 2], [5, 4]] }),
  row('87-44', `${B}; u=U(K,Oct5,10000); Rt(Oct8,10000); v=U(K,Oct14,10000); Rt(Oct18,10000)`, 'M 0; K 10000; N 10000', { counts: 0, last: 'reopened' }),
];

export const S87: readonly MailRow[] = [...marks, ...deferrals, ...twoMonths, ...bounces];
