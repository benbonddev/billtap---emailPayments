// A32 to A36 (S-87; RULING-S-87 governs): the user's mark beside emails, a month the user deferred, one payment on two months,
// a second bounce. The rows are in `rowsS87.ts`. Each email is decided by `decide` from the records the ones before it left,
// and every decision is stored, read back and decided again (`balanceRows.ts`).

import { decodeStored, encode } from '../../records/codec';
import { combinedOf } from '../combine';
import type { EngineState } from '../types';
import { BILL, figures, lettersIn, lettersOf, monthsNamed, opening, parseSteps, playAsking, sectionsOf } from './balanceRows';
import type { Months, Played, Step } from './balanceRows';
import { S85 } from './rowsS85';
import { S86 } from './rowsS86';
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

/** A history of a fixed bill, each event with what it did. */
function after(events: string, months: Months = monthsNamed(events, 'M'), card?: 'statement_balance'): Played[] {
  let state = opening({ months, kind: 'F', ...(card === undefined ? {} : { card }) });
  return parseSteps(events).map((step) => { const p = playAsking(state, step, months); state = p.state; return p; });
}
const BEFORE = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0);';

describe('[logic] A32 to A36, beside the rows', () => {
  const says = (events: string, letters: string[]): string => figures(last(after(events)).state, monthsNamed(events, 'M'), letters);

  it('A32: a return with a number of its own fails the numbered payment and the mark that pairs with it', () => {
    expect(says(`${BEFORE} Rc(Oct5,10000,#Q1); u=U(K,Oct5,10000); Rt(Oct8,10000,#R7)`, ['K'])).toBe('K 10000');
  });
  it('A33: a mark made before the autopay was canceled is the payment made instead', () => {
    expect(says(`${BEFORE} Sch(Oct12,10000,#S1,sent Oct5); u=U(K,Oct8,10000); Cx(Oct10,#S1)`, ['K'])).toBe('K 0');
  });
  it('A35: one entry is the twin of one payment, and one payment has one twin', () => {
    expect(says('a=P(K,Oct1,10000); b=P(N,Oct2,10000); u=U(M,Oct2,10000)', ['M', 'K', 'N'])).toBe('M 0; K 0..10000; N 0');
    expect(says('a=P(M,Oct1,10000); u=U(K,Oct1,10000); v=U(N,Oct2,10000)', ['M', 'K', 'N'])).toBe('M 0; K 0..10000; N 0');
  });
  it('A36: a return within five days of the first one may be a second notice of it, so it asks', () => {
    const played = after(`${BEFORE} a=P(K,Oct2,10000); Rt(Oct8,10000); v=U(K,Oct9,10000); Rt(Oct12,10000)`);
    expect(played.map(did).slice(3)).toEqual(['reopened', 'silent', 'asks']);
  });
  it('87-43: the receipt that follows the return asks whether it is a new payment', () => {
    expect(did(read(S87.find((r) => r.id === '87-43') as MailRow, 'F')[4] as Played)).toBe('asks');
  });
});

describe('[logic] A34: what the biller says goes by its own dates, however far the user moved the month', () => {
  const deferred = S87.filter((r) => r.events.includes('Df(K,Nov3)')).flatMap((row) => row.kinds.map((kind) => ({ id: row.id, kind, row })));
  it.each(deferred)('[$id] $kind: to after the next month\'s due date, the same', ({ kind, row }) => {
    const far = { ...row, events: row.events.replace('Df(K,Nov3)', 'Df(K,Nov20)') };
    expect(owes(far, last(read(far, kind)).state)).toBe(row.want);
  });
  it('a deferral changes no month\'s figures, but for a $0.00 past due before the new day', () => {
    // Each history is read, and then October is deferred to after November's due date. September's and October's own bills may
    // show $0.00 past due: it speaks of an older month.
    const noZero = (events: string): boolean => parseSteps(events.replace(/[|*]/g, ';'))
      .every((x) => !x.args.includes('pd 0') || x.args[0] === 'K' || x.args[0] === 'M');
    const rows = [...S85, ...S86].filter((r) => r.second !== true && r.events.includes('S(K') && noZero(r.events));
    const beside = ['n=P(N,Oct22,5000); R(a,Nov4)', 'R(a,Oct20)'].map((x): (typeof rows)[number] =>
      ({ id: x, kinds: 'F', want: '', events: `m=P(M,Sep5,10000); S(K,Oct1,10000,pd 0); a=P(K,Oct5,15000); b=P(K,Oct25,5000); ${x}` }));
    const changed = [...rows, ...beside].flatMap((r) => {
      const kind = r.kinds.split(' ')[0] as Kind, months = monthsNamed(r.events, r.open), letters = Object.keys(months);
      const start = opening({ months, kind, ...(r.card === undefined ? {} : { card: r.card }) });
      const state = sectionsOf(r.events, kind).flatMap((x) => x.steps).reduce((s, x) => playAsking(s, x, months).state, start);
      const moved = parseSteps('Df(K,Nov20)').reduce((s, x) => playAsking(s, x, months).state, state);
      const was = figures(state, months, letters), now = figures(moved, months, letters);
      return was === now ? [] : [`${r.id}: ${was} -> ${now}`];
    });
    expect(rows.length).toBeGreaterThan(150);
    expect(changed).toEqual([]);
  });
  it('a past-due notice where no month follows is about the deferred one', () => {
    const { M, K } = monthsNamed('', 'M');
    const told = last(after(`${BEFORE} Df(K,Nov3); PD(K,Nov1,10000)`, { M, K }));
    expect(told.proposals.flatMap((p) => p.effects).map((e) => e.occurrence)).toEqual([`${BILL}@${K}`]);
  });
  it('a $0.00 past due on a card bill asks about the deferred month, due before it', () => {
    const events = `${BEFORE} Df(K,Nov3); S(N,Nov1,10000,pd 0)`, months = monthsNamed(events, 'M');
    const cards = last(after(events, months, 'statement_balance')).proposals.flatMap((p) => p.cards);
    expect(cards.filter((c) => c.kind === 'earlier_open').flatMap((c) => c.occurrences)).toEqual([`${BILL}@${months.K}`]);
  });
  it('a receipt that could be the next month\'s payment asks', () => {
    expect(did(last(after(`${BEFORE} Df(K,Nov20); a=P(K,Nov3,10000); Rc(Nov5,10000)`)))).toBe('asks');
  });
});
