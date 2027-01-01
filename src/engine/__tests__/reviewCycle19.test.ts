// A32 to A36 (S-87; RULING-S-87 governs): the user's mark beside emails, a month the user deferred, one payment on two months,
// a second bounce. The rows are in `rowsS87.ts`. Each email is decided by `decide` from the records the ones before it left,
// and every decision is stored, read back and decided again (`balanceRows.ts`).

import { decodeStored, encode } from '../../records/codec';
import { combinedOf } from '../combine';
import type { EngineState } from '../types';
import { figures, lettersIn, lettersOf, monthsNamed, opening, parseSteps, playAsking } from './balanceRows';
import type { Played, Step } from './balanceRows';
import { S87 } from './rowsS87';
import type { MailRow } from './rowsS87';

type Kind = MailRow['kinds'][number];
const monthsOf = (row: MailRow) => monthsNamed(row.events, 'M');

function read(row: MailRow, kind: Kind, steps: readonly Step[] = parseSteps(row.events)): Played[] {
  let state = opening({ months: monthsOf(row), kind });
  return steps.map((step) => {
    const played = playAsking(state, step, monthsOf(row));
    state = played.state;
    return played;
  });
}
const last = <T>(list: readonly T[]): T => list[list.length - 1] as T;
const counts = (row: MailRow, s: EngineState): number => combinedOf(lettersOf(s, monthsOf(row)).get('K') as string, s)?.countedPayments.length ?? -1;
const owes = (row: MailRow, s: EngineState): string => figures(s, monthsOf(row), lettersIn(row.want));
const isEmail = (p: Played): boolean => p.proposals.length > 0;

/** What an email did: it asks about a payment and records none; it reopened a month; or it raised nothing. */
function did(p: Played): string {
  const cards = p.proposals.flatMap((x) => x.cards).map((c) => c.kind).filter((k) => k !== 'payment_row' && k !== 'balance_check');
  const events = p.proposals.flatMap((x) => x.effects);
  const records = p.proposals.flatMap((x) => x.changes).some((c) => c.kind === 'create_attempt' || c.kind === 'put_overlay');
  if (cards.length > 0) return records ? 'asks and records' : 'asks';
  if (p.proposals.some((x) => x.outcome === 'reopen') && events.some((e) => e.priority === 'high')) return 'reopened';
  return events.some((e) => e.priority !== 'silent') ? 'tells' : 'silent';
}

const cases = S87.flatMap((row) => row.kinds.map((kind) => ({ id: row.id, kind, row })));

describe('[logic] S-87 (A32 to A36): what the months owe, in the listed order', () => {
  it.each(cases)('[$id] $kind', ({ kind, row }) => {
    const played = read(row, kind), end = last(played).state;
    expect(owes(row, end)).toBe(row.want);
    if (row.counts !== undefined) expect(counts(row, end)).toBe(row.counts);
    // A month asks where it has two figures, and no other does.
    const asks = Object.keys(monthsOf(row)).filter((m) => figures(end, monthsOf(row), [m]).includes('..'));
    expect(asks.join('')).toBe(row.asks ?? '');
    if (row.last !== undefined) expect(did(last(played.filter(isEmail)))).toBe(row.last);
  });

  it.each(['F', 'V'] as const)('[87-32] %s: the receipt that fits the mark of the month before is recorded as no second payment', (kind) => {
    const row = S87.find((r) => r.id === '87-32') as MailRow;
    expect(last(read(row, kind)).state.attempts).toEqual([]);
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

describe('[logic] S-87 (A36): the rows of emails alone, in every other order', () => {
  /** What the biller has October owing: 87-42's second payment stands, the others' both came back. */
  const TRUE: Readonly<Record<string, number>> = { '87-41': 10000, '87-42': 0, '87-43': 10000 };
  const orders = (row: MailRow): Step[][] => {
    const steps = parseSteps(row.events), after = row.after ?? [];
    const go = (done: readonly number[]): number[][] => (done.length === steps.length ? [[...done]] : steps.flatMap((_s, i) =>
      (done.includes(i) || after.some(([later, earlier]) => later === i && !done.includes(earlier)) ? [] : go([...done, i]))));
    // September's payment and October's bill first: the payments are about a month that BillTap knows.
    return go([0, 1]).map((o) => o.map((i) => steps[i] as Step));
  };
  it.each(cases.filter(({ row }) => row.after !== undefined))('[$id] $kind: never lower than the biller has it', ({ id, kind, row }) => {
    const low = orders(row).map((steps) => ({ order: steps.map((s) => s.text).join('; '), owes: combinedOf(lettersOf(last(read(row, kind, steps)).state, monthsOf(row)).get('K') as string, last(read(row, kind, steps)).state)?.remainingCents ?? -1 }))
      .filter((e) => e.owes < (TRUE[id] as number));
    expect(low).toEqual([]);
  });
});

describe('[logic] A32: what an entry keeps of its emails', () => {
  const keeps = (events: string): unknown => {
    const row: MailRow = { id: '', kinds: ['F'], events: `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); ${events}`, want: '' };
    return last(read(row, 'F')).state.overlays.map(({ status, confirmationNumber, scheduleId }) => ({ status, confirmationNumber, scheduleId }));
  };
  it('the first number, also where a second receipt and a return come after it', () => {
    expect(keeps('u=U(K,Oct5,10000); Rc(Oct5,10000); Rc(Oct6,10000,#Q1); Rt(Oct9,10000,#R7)'))
      .toEqual(['failed', 'confirmed'].map((status) => ({ status, confirmationNumber: 'Q1', scheduleId: undefined })));
  });
  it('the schedule ID of a notice, which confirms nothing, and then the receipt\'s number', () => {
    expect(keeps('u=U(K,Oct12,10000); Sch(Oct12,10000,#S1,sent Oct5)')).toEqual([{ status: undefined, confirmationNumber: undefined, scheduleId: 'S1' }]);
    expect(keeps('u=U(K,Oct12,10000); Sch(Oct12,10000,#S1,sent Oct5); Rc(Oct12,10000,#Q1)')).toEqual([{ status: 'confirmed', confirmationNumber: 'Q1', scheduleId: 'S1' }]);
  });
});

describe('[logic] A33: the mark that may be the autopay', () => {
  const end = (events: string): string => {
    const row: MailRow = { id: '', kinds: ['F'], events: `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); ${events}`, want: 'K 0' };
    return owes(row, last(read(row, 'F')).state);
  };
  it('a payment made after the failure pairs with its own receipt, not with that mark', () => {
    // The autopay failed; the payment of Oct 17 was made, marked, and came back: $100 is owed.
    expect(end('Sch(Oct12,10000,#S1,sent Oct5); u=U(K,Oct12,10000); Fl(Oct13,#S1); Q2=P(K,Oct17,10000); v=U(K,Oct18,10000); Rt(Oct21,#Q2)')).toBe('K 0..10000');
  });
  it('marked on the notice\'s day, before its receipt or after it: one payment', () => {
    expect(end('Sch(Oct12,10000,#S1,sent Oct5); u=U(K,Oct5,10000); Rc(Oct12,10000,#Q1); Rt(Oct16,#Q1)')).toBe('K 10000');
    expect(end('Sch(Oct12,10000,#S1,sent Oct5); Rc(Oct12,10000,#Q1); u=U(K,Oct5,10000); Rt(Oct16,#Q1)')).toBe('K 10000');
  });
});
