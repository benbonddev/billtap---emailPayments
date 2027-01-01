// A37 to A40 (S-88; RULING-S-88 governs): an autopay that the biller moved, a receipt one month behind, a card's figure and a
// reconciled month. The rows are in `rowsS88.ts`. Each email is decided by `decide` from the records the ones before it left,
// and every decision is stored, read back and decided again (`balanceRows.ts`).

import { decodeStored, encode } from '../../records/codec';
import { combinedOf } from '../combine';
import type { EngineState } from '../types';
import { figures, lettersIn, lettersOf, monthsNamed, opening, parseSteps, playAsking } from './balanceRows';
import type { Months, Played } from './balanceRows';
import { S88 } from './rowsS88';
import type { MoreRow } from './rowsS88';

type Kind = MoreRow['kinds'][number];
const monthsOf = (row: MoreRow): Months => row.weekly ?? monthsNamed(row.events, 'M');

function read(row: MoreRow, kind: Kind): Played[] {
  const months = monthsOf(row);
  let state = opening({ months, kind, ...(row.card === undefined ? {} : { card: row.card }), ...(row.weekly === undefined ? {} : { weekly: true }) });
  return parseSteps(row.events).map((step) => {
    const played = playAsking(state, step, months);
    state = played.state;
    return played;
  });
}
const last = <T>(list: readonly T[]): T => list[list.length - 1] as T;
const owes = (row: MoreRow, s: EngineState, want: string): string => figures(s, monthsOf(row), lettersIn(want));
const counts = (row: MoreRow, s: EngineState): number => combinedOf(lettersOf(s, monthsOf(row)).get('K') as string, s)?.countedPayments.length ?? -1;
/** The questions an email asks about a payment. */
const questions = (p: Played): string[] => p.proposals.flatMap((x) => x.cards).map((c) => c.kind).filter((k) => k !== 'payment_row' && k !== 'balance_check');

/** What an email did: it asks about a payment and records none; it reopened a month; it tells something; or it is silent. */
function did(p: Played): string {
  const events = p.proposals.flatMap((x) => x.effects);
  const records = p.proposals.flatMap((x) => x.changes).some((c) => c.kind === 'create_attempt' || c.kind === 'put_overlay');
  if (questions(p).length > 0) return records ? 'asks and records' : 'asks';
  if (p.proposals.some((x) => x.outcome === 'reopen') && events.some((e) => e.priority === 'high')) return 'reopened';
  return events.some((e) => e.priority !== 'silent') ? 'tells' : 'silent';
}

const cases = S88.flatMap((row) => row.kinds.map((kind) => ({ id: row.id, kind, row })));

describe('[logic] S-88 (A37 to A40): what the months owe, in the listed order', () => {
  it.each(cases)('[$id] $kind', ({ kind, row }) => {
    const played = read(row, kind), end = last(played).state;
    expect(owes(row, end, row.want)).toBe(row.want);
    if (row.counts !== undefined) expect(counts(row, end)).toBe(row.counts);
    const asks = Object.keys(monthsOf(row)).filter((m) => figures(end, monthsOf(row), [m]).includes('..'));
    expect(asks.join('')).toBe(row.asks ?? '');
    const email = last(played.filter((p) => p.proposals.length > 0));
    if (row.last !== undefined) expect(did(email)).toBe(row.last);
    if (row.question !== undefined) expect(questions(email)).toEqual([row.question]);
    if (row.then !== undefined) expect(owes(row, (played[row.then[0] - 1] as Played).state, row.then[1])).toBe(row.then[1]);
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

const BEFORE = 'm=P(M,Sep5,10000); S(K,Oct1,10000,pd 0);';
/** A history of a fixed bill or a card, each event with what it did. */
function after(events: string, more: Partial<Pick<MoreRow, 'card' | 'weekly'>> = {}): Played[] {
  return read({ id: '', kinds: ['F'], events, want: '', ...more }, 'F');
}
const says = (events: string, want: string, more: Partial<Pick<MoreRow, 'card' | 'weekly'>> = {}): string =>
  figures(last(after(events, more)).state, more.weekly ?? monthsNamed(events, 'M'), lettersIn(want));

describe('[logic] A37, beside the rows', () => {
  it('a deferred month holds its autopay by the date in force', () => {
    expect(says(`${BEFORE} Sch(Oct12,10000,#S1,sent Oct5); u=U(K,Oct6,10000); Df(K,Nov3); Sch(Nov5,10000,#S1,sent Oct8); Fl(Nov5,#S1)`, 'K 0; N 0')).toBe('K 0..10000; N 10000');
  });
  it('a mark that the notice named stays that payment when the biller moves it', () => {
    const events = `${BEFORE} u=U(K,Oct6,10000); Sch(Oct10,10000,#S1,sent Oct5); Sch(Oct17,10000,#S1,sent Oct8); Fl(Oct17,#S1)`;
    expect(after(events).map(did).slice(-2)).toEqual(['silent', 'reopened']);
    expect(says(events, 'K 0; N 0')).toBe('K 10000; N 10000');
  });
  it('a payment keeps when its first notice was sent, whatever order they are read in', () => {
    const notices = ['Sch(Oct12,10000,#S1,sent Oct5)', 'Sch(Oct13,10000,#S1,sent Oct7)', 'Sch(Oct14,10000,#S1,sent Oct8)'] as const;
    for (const [a, b, c] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const) {
      const [attempt] = last(after(`${BEFORE} ${notices[a]}; ${notices[b]}; ${notices[c]}`)).state.attempts;
      expect([attempt?.effectiveDate, attempt?.noticeSentAt?.slice(0, 10), attempt?.firstNoticeAt?.slice(0, 10)]).toEqual(['2026-10-14', '2026-10-08', '2026-10-05']);
    }
  });
});

describe('[logic] A38, beside the rows', () => {
  const BEHIND = 'S(K,Oct1,10000,pd 10000);';
  it('names every mark the receipt may be', () => {
    const asked = last(after(`${BEHIND} u=U(K,Oct8,10000); v=U(N,Oct7,10000); Rc(Oct14,10000)`));
    expect(asked.proposals.flatMap((p) => p.cards).map((c) => [c.kind, c.payments])).toEqual([['another_payment_email', ['u', 'v']]]);
  });
  it('a mark on a later week asks on a weekly bill too; ten days ask and eleven do not', () => {
    const weekly = { M: '2026-10-08', K: '2026-10-15', N: '2026-10-22' };
    expect(did(last(after('S(M,Oct2,10000); u=U(K,Oct2,10000); Rc(Oct10,10000)', { weekly })))).toBe('asks');
    expect(did(last(after(`${BEHIND} u=U(K,Oct4,10000); Rc(Oct14,10000)`)))).toBe('asks');
    expect(did(last(after(`${BEHIND} u=U(K,Oct3,10000); Rc(Oct14,10000)`)))).toBe('silent');
  });
});

describe('[logic] A39, beside the rows', () => {
  const C = 'm=P(M,Sep5,10000); Scard(K,Oct1,100000,4000,pd 0);';
  it('a figure that stands in and is paid: the month reopens, with its alert, when the bill is read', () => {
    const played = after('m=P(M,Sep5,10000); Rem(Oct8,due 4000); Rc(Oct9,4000); Scard(K,Oct1,100000,4000,pd 0)', { card: 'statement_balance' });
    expect(played.map((p) => figures(p.state, monthsNamed('', 'M'), ['K'])).slice(1)).toEqual(['K 4000', 'K 0', 'K 96000']);
    expect(last(played).proposals.flatMap((p) => p.effects).map((e) => [e.event, e.priority])).toContainEqual(['payment_reopened', 'high']);
  });
  it('what the user changes the card to track is read from the figures kept', () => {
    const track = (events: string, was: 'minimum_due' | 'statement_balance', now: 'minimum_due' | 'statement_balance'): string => {
      const { state } = last(after(events, { card: was }));
      return figures({ ...state, host: state.host.map((b) => ({ ...b, cardTarget: now })) }, monthsNamed('', 'M'), ['K']);
    };
    expect(track(`${C} Rem(Oct8,balance 90000)`, 'minimum_due', 'statement_balance')).toBe('K 90000');
    expect(track(`m=P(M,Sep5,10000); Rem(Oct8,due 4000)`, 'statement_balance', 'minimum_due')).toBe('K 4000');
    // The minimum alone never stands for the balance: BillTap's own amount is left.
    expect(track(C, 'minimum_due', 'statement_balance')).toBe('K 10000');
  });
  it('a figure that stood in leaves nothing behind once the tracked one is read', () => {
    const events = 'm=P(M,Sep5,10000); Rem(Oct5,balance 0); Rem(Oct8,balance 100000); Rem(Oct6,minimum 4000)';
    expect(after(events, { card: 'minimum_due' }).map((p) => figures(p.state, monthsNamed('', 'M'), ['K'])).slice(1)).toEqual(['K 0', 'K 100000', 'K 4000']);
  });
  it('a figure that is left out takes the place of no word of the user\'s on the whole bill', () => {
    expect(says(`${C} Whole(K,Oct6,12000); Rem(Oct8,balance 100000)`, 'K 0', { card: 'minimum_due' })).toBe('K 12000');
  });
});

describe('[logic] A40, beside the rows', () => {
  it('no more is added back than the other payments leave open', () => {
    const twice = 'm=P(M,Sep5,10000); Recon(K); Sch(Oct12,10000,#S1,sent Oct5); u=U(K,Oct12,10000); v=U(K,Oct20,10000); Fl(Oct13,#S1)';
    expect(says(twice, 'K 0')).toBe('K 0');
  });
});
