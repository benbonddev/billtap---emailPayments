// The rows of C18-12 (items/FEAT-001-S3/scenarios/C18-S5, S-83 and S-85a to d) as data: one line of events in the
// scenarios' own notation, read by the engine in every order the row names, and what each month then owes. It builds
// inputs and plays the application layer's part between emails (C12, B3); it computes no expected figure.

import { stableStringify } from '../../core/digest';
import type { Change, ClaimView, CombinedCycle, DecideInput, DecisionProposal, EngineState } from '../types';
import type { HostBill, HostOccurrence } from '../../ports/host';
import type { CycleState, PaymentAttempt } from '../../records/records';
import { encode, decodeStored } from '../../records/codec';
import { combinedOf, cycleFacts, emailHeldByBilltap } from '../combine';
import { balanceAnswer, balanceQuestion, closuresThatFall, decide } from '../decide';
import type { BalanceQuestion } from '../decide';
import { displace } from '../displace';
import { decodeDecisionInputs, replayProposal } from '../replay';
import { applyChanges, cycleStateOrNew } from '../state';
import { alloc, at, attempt, bill, binding, claim, ev, gen, input, interp, loc, occ, tpl, verified } from './fixturesA';

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

// ---------------------------------------------------------------------------------------------
// The world a row starts from

/** BillTap's side: `F` a fixed amount, `U` unset, `V` marked as varying, with BillTap's amount after it (10000 unless given). */
export type Kind = string;

/** Due dates by letter: M is the month before K, L before M, N the next, Z the one after N, Y the one after Z. */
export type Months = Readonly<Partial<Record<string, string>>>;
export const OCTOBER: Months = { K: '2026-10-15', N: '2026-11-15' };
export const MAY: Months = { K: '2026-05-01', N: '2026-06-01' };
export const AUTUMN: Months = { L: '2026-08-15', M: '2026-09-15', K: '2026-10-15', N: '2026-11-15', Z: '2026-12-15', Y: '2027-01-15' };

export interface Setting {
  readonly months: Months;
  readonly kind: Kind;
  readonly card?: 'minimum_due' | 'statement_balance';
  /** The usual-range setting. */
  readonly range?: boolean;
  /** Due every week, not every month. */
  readonly weekly?: boolean;
  /** A second bill of the same sender, its months lettered `B:K`, `B:N`. */
  readonly second?: boolean;
}

export const BILL = 'bill85';
const SECOND = 'bill85b';
const DOMAIN = 'billing85.example';
const NUMBERS: Readonly<Record<string, string>> = { Jan: '01', Apr: '04', May: '05', Jun: '06', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };

/** `Oct5` or `10-05` as a civil date of 2026, January of 2027; one with its year as it is. */
export function day(text: string): string {
  if (/^\d{4}-/.test(text)) return text;
  const named = /^([A-Z][a-z]{2})(\d{1,2})$/.exec(text);
  return named === null ? `2026-${text}` : `${named[1] === 'Jan' ? 2027 : 2026}-${NUMBERS[named[1] as string]}-${(named[2] as string).padStart(2, '0')}`;
}

export const keyOf = (months: Months, letter: string): string =>
  (letter.startsWith('B:') ? `${SECOND}@${months[letter.slice(2)]}` : `${BILL}@${months[letter]}`);

function amountOfKind(kind: Kind): { kind: HostBill['amount']['kind']; cents: number } {
  const cents = kind.length === 1 ? 10000 : Number(kind.slice(1));
  return { kind: kind.startsWith('F') ? 'fixed' : kind.startsWith('U') ? 'unset' : 'varies', cents };
}

function bindingFor(billId: string, s: Setting) {
  return binding({
    billId, bindingId: `b-${billId}`, accountId: 'acct85', senderDomain: DOMAIN, signingDomains: [DOMAIN], directoryEntryId: 'tpl85',
    autoBasis: { templateId: 'tpl85', digest: 'digest85' }, amountLocator: 'loc-paid', statementSeen: true, rangeIsWholeBill: s.range === true,
    ...(s.second === true ? {} : { accountSuffix: '8315' }),
  });
}

export function opening(s: Setting): EngineState {
  const { kind, cents } = amountOfKind(s.kind);
  const often = s.weekly === true ? { recurrence: { frequency: 'weekly' as const, cycleDays: 7 } } : {};
  const billOfId = (billId: string): HostBill => ({ ...bill({
    billId, kind, lastPaid: { amountCents: cents === 0 ? 10000 : cents, paidOn: '2026-01-05' }, ...(s.card === undefined ? {} : { cardTarget: s.card }),
    occurrences: Object.values(s.months).map((due) => occ(billId, due as string, { owed: cents, ...(cents === 0 ? { state: 'settled' as const } : {}) })),
  }), ...often });
  const ids = s.second === true ? [BILL, SECOND] : [BILL];
  return { bindings: ids.map((id) => bindingFor(id, s)), host: ids.map(billOfId), cycles: [], attempts: [], allocations: [], overlays: [], pending: [] };
}

// ---------------------------------------------------------------------------------------------
// Events

/** One event of a row: `name=Fn(args)`. */
export interface Step {
  readonly text: string;
  readonly name: string;
  readonly fn: string;
  readonly args: readonly string[];
}

export function parseSteps(line: string): Step[] {
  return line.split(';').map((t) => t.trim()).filter((t) => t !== '').map((text) => {
    const short = text === 'S1' ? 'S(K,Oct1,10000)' : text;
    const m = /^(?:([\w']+)=)?([A-Za-z]+(?:#\w+|!)?\d*)\((.*)\)$/.exec(short);
    if (m === null) throw new Error(`cannot read the event "${text}"`);
    return { text, name: m[1] ?? text, fn: m[2] as string, args: (m[3] as string).split(',').map((a) => a.trim()) };
  });
}

/** What the user does keeps its place in the order; so does what BillTap's own records change. */
const USER = new Set(['U', 'Us', 'Un', 'Ans', 'Skip', 'Whole', 'StillPaid', 'NotPaid', 'Move', 'Cancel', 'Undo', 'Del', 'Repl', 'Link', 'Flag', 'Old', 'Df', 'Same', 'Conf', 'Recon']);
const isUser = (s: Step): boolean => USER.has(s.fn);

/** The payment a return, an undo or an answer is about. */
const about = (s: Step): string | undefined =>
  (['R', 'Rs', 'Q', 'Undo', 'Del', 'NotPaid'].includes(s.fn) ? s.args.find((a) => /^[a-z]|^[A-Z]'?$/.test(a) && a !== 'K' && a !== 'N') : undefined);

export interface Played {
  readonly state: EngineState;
  /** Set for an email: what `decide` returned for it. */
  readonly proposals: readonly DecisionProposal[];
  /** The questions that arose with it, by an email or by a change in BillTap. */
  readonly asked: readonly BalanceQuestion[];
}

type Claims = ClaimView[] | { readonly byBill: ReadonlyMap<string, ClaimView[]> };

/** How an email came, where it is not an ordinary one of the inbox (03 rules 1 and 2). */
type Mail = 'copy' | 'spam' | 'aside';

function claimsOf(s: Step, months: Months): { claims: Claims; sentOn?: string; verified?: false; probation?: true; staleStamp?: true; mail?: Mail } | undefined {
  const a = s.args;
  const pastDue = a.find((x) => /^pd ?\d+$/.test(x));
  const owed = pastDue === undefined ? undefined : Number(pastDue.replace(/\D/g, ''));
  const zero = owed === 0 ? [tpl(0, 'past_due', 'digest85', 'loc-pastdue')] : [];
  const due = (cents: string | undefined) => (cents === undefined || cents.startsWith('pd') ? [] : [tpl(Number(cents), 'due', 'digest85', 'loc-due')]);
  const withPastDue = (c: ClaimView[], date: string, dateMeaning: 'statement' | 'sent'): ClaimView[] =>
    (owed === undefined || owed === 0 ? c : [...c, claim('past_due', [tpl(owed, 'past_due', 'digest85', 'loc-pastdue')], date, { dateMeaning })]);
  const on = (i: number): string => day((a[i] as string).replace(/^sent /, ''));
  switch (s.fn) {
    case 'S': return { claims: withPastDue([claim('statement', [...due(a[2]), ...zero], on(1))], on(1), 'statement') };
    case 'So': return { claims: [claim('statement', [], on(1))] };
    case 'Sg': return { claims: [claim('statement', [gen(Number(a[2]), 'due')], on(1))] };
    case 'St': return { claims: [claim('statement', due(a[2]), on(1))], staleStamp: true };
    case 'Smin': return { claims: [claim('statement', [tpl(Number(a[2]), 'minimum_due', 'digest85', 'loc-min')], on(1))] };
    case 'Scard': return { claims: [claim('statement', [tpl(Number(a[2]), 'statement_balance', 'digest85', 'loc-balance'),
      ...(a[3] === undefined ? [] : [tpl(Number(a[3]), 'minimum_due', 'digest85', 'loc-min')]), ...zero], on(1))] };
    // A card's reminder, dated only by the day it was sent, with the figures it names: `Rem(Oct8,balance 100000)`.
    case 'Rem': return { claims: [claim('statement', a.slice(1).map((x) => {
      const [name, cents] = x.split(' ') as ['balance' | 'minimum' | 'due', string];
      const meaning = ({ balance: 'statement_balance', minimum: 'minimum_due', due: 'due' } as const)[name];
      return tpl(Number(cents), meaning, 'digest85', `loc-${name}`);
    }), on(0), { dateMeaning: 'sent' })] };
    case 'Sdue': return {
      claims: withPastDue([claim('statement', [...due(a[2]), ...zero], months[a[0] as string] as string, { dateMeaning: 'due' })], on(1), 'sent'), sentOn: on(1),
    };
    // The engine is given no day the email was sent.
    case 'Sdue!': return { claims: [claim('statement', due(a[1]), months[a[0] as string] as string, { dateMeaning: 'due' })] };
    case 'Snd': {
      const c = a[1] === undefined || a[1].startsWith('pd') ? [] : [claim('statement', [...due(a[1]), ...zero], on(0), { dateMeaning: 'sent' })];
      return { claims: withPastDue(c, on(0), 'sent') };
    }
    case 'PD': return { claims: [claim('past_due', [tpl(Number(a[2]), 'past_due', 'digest85', 'loc-pastdue')], on(1))] };
    case 'PD!': return { claims: [claim('past_due', [tpl(Number(a[2]), 'past_due', 'digest85', 'loc-pastdue')], months[a[0] as string] as string, { dateMeaning: 'due' })] };
    case 'PDu': return { claims: [claim('past_due', [tpl(Number(a[2]), 'past_due', 'digest85', 'loc-pastdue')], on(1))], verified: false };
    case 'PDp': return { claims: [claim('past_due', [tpl(Number(a[2]), 'past_due', 'digest85', 'loc-pastdue')], on(1))], probation: true };
    case 'Cu': return { claims: [claim('credit', [loc(Number(a[1]), 'credit', 'loc-credit')], on(0))], verified: false };
    // A refund's email as a copy, in spam or set aside.
    case 'Ccopy': case 'Cspam': case 'Caside': return { claims: [claim('credit', [loc(Number(a[1]), 'credit', 'loc-credit')], on(0))], mail: s.fn.slice(1) as Mail };
    // A bill dated only by the day its email was sent, where another line of the email prints a date.
    case 'Ssent': return { claims: [claim('statement', due(a[2]), on(1), { dateMeaning: 'sent' }), claim('past_due', [], months[a[0] as string] as string, { dateMeaning: 'due' })] };
    case 'C2': {
      const c = claim('credit', [loc(Number(a[1]), 'credit', 'loc-credit')], on(0));
      return { claims: { byBill: new Map([[BILL, [c]], [SECOND, [c]]]) } };
    }
    case 'Sched': return { claims: [claim('scheduled', [loc(Number((a[2] as string).split(' on ')[0]), 'scheduled', 'loc-sched')], day((a[2] as string).split(' on ')[1] as string), { conf: 'SCHED' })], sentOn: on(1) };
    // The biller's receipt, read and recorded by the engine itself.
    case 'Rec': return { claims: [claim('received', [loc(Number(a[2]), 'paid', 'loc-paid')], on(1), { conf: s.name })] };
    // Emails that name no month: the engine's own matching finds the payment and the month they are about.
    case 'Rc': case 'Sch': case 'Fl': case 'Cx': case 'Rt': {
      const cents = a.slice(1).find((x) => /^\d+$/.test(x)), number = a.find((x) => x.startsWith('#')), sent = a.find((x) => x.startsWith('sent '));
      const kind = ({ Rc: 'received', Sch: 'scheduled', Fl: 'failed', Cx: 'cancelled', Rt: 'returned' } as const)[s.fn as 'Rc'];
      const meaning = s.fn === 'Sch' ? 'scheduled' as const : 'paid' as const;
      const named = number === undefined ? {} : number.startsWith('#S') ? { scheduleId: number.slice(1) } : { conf: number.slice(1) };
      return {
        claims: [claim(kind, cents === undefined ? [] : [loc(Number(cents), meaning, s.fn === 'Sch' ? 'loc-sched' : 'loc-paid')], on(0), named)],
        ...(sent === undefined ? {} : { sentOn: day(sent.slice(5)) }),
      };
    }
    default: break;
  }
  if (/^C(#\w+)?$/.test(s.fn)) {
    const number = s.fn.slice(2);
    const amount = a[1] === 'none' ? [] : [loc(Number(a[1]), 'credit', 'loc-credit')];
    return { claims: [claim('credit', amount, on(0), number === '' ? {} : { conf: number })] };
  }
  return undefined;
}

/** What the application layer does after a change made in BillTap (B3): the closures that fall, then the question. */
function settled(before: EngineState, changed: EngineState): Played {
  let state = changed;
  for (const b of state.host) state = applyChanges(state, closuresThatFall(state, b.billId), 0);
  return { state, proposals: [], asked: state.host.flatMap((b) => balanceQuestion(before, state, b.billId)) };
}

const withCycle = (s: EngineState, key: string, f: (c: Mutable<CycleState>) => void): EngineState => {
  const c: Mutable<CycleState> = { ...cycleStateOrNew(s, key) };
  f(c);
  return { ...s, cycles: [...s.cycles.filter((x) => x.occurrence !== key), c] };
};

function withOccurrence(s: EngineState, key: string, f: (o: Mutable<HostOccurrence>) => void): EngineState {
  return {
    ...s, host: s.host.map((b) => ({
      ...b, occurrences: b.occurrences.map((o) => {
        if (o.key !== key) return o;
        const copy = { ...o };
        f(copy);
        const paid = copy.payments.reduce((t, p) => t + p.amountCents, 0);
        const settles = copy.payments.some((p) => p.intent === 'settled') || (copy.owedCents > 0 && paid >= copy.owedCents);
        return { ...copy, remainingCents: settles ? 0 : Math.max(0, copy.owedCents - paid), state: copy.state === 'canceled' ? 'canceled' as const : settles || copy.owedCents === 0 ? 'settled' as const : 'open' as const };
      }),
    })),
  };
}

const endAttempt = (s: EngineState, id: string, end: Partial<PaymentAttempt>, on: string): EngineState => ({
  ...s, attempts: s.attempts.map((a) => (a.id === id ? { ...a, ...end } : a)),
  allocations: s.allocations.map((a) => (a.attemptId === id ? { ...a, reversedAt: at(on) } : a)),
});

/** A change made in BillTap or by its records, or undefined for an email. */
function byUser(s: EngineState, step: Step, months: Months): EngineState | undefined {
  const [a = '', b = '', c = ''] = step.args;
  const key = lettersOf(s, months).get(a) ?? keyOf(months, a);
  const cents = Number(c);
  switch (step.fn) {
    case 'P': case 'Pc': case 'Pu': {   // `Pc`: a payment that is to be linked to an entry, or is held as one; `Pu`: one whose email gave no number
      const billId = key.slice(0, key.indexOf('@'));
      return {
        ...s, attempts: [...s.attempts, attempt({ billId, id: step.name, amountCents: cents, effectiveDate: day(b), source: 'recorded', ...(step.fn === 'Pu' ? {} : { confirmationNumber: step.name }) })],
        allocations: [...s.allocations, alloc(`al-${step.name}`, step.name, key, cents)],
      };
    }
    case 'U': case 'Us': case 'Un': {
      const next = withOccurrence(s, key, (o) => {
        o.payments = [...o.payments, { paymentId: step.name, amountCents: cents, paidOn: day(b), intent: step.fn === 'Us' ? 'settled' : 'partial' }];
      });
      if (step.fn !== 'Un') return next;
      // The user says that it is another payment than those BillTap counted (DD-34).
      return { ...next, pending: [...next.pending, {
        operationId: `op-${step.name}`, billId: BILL, occurrence: key, amountCents: cents, amountSource: 'user', paidOn: day(b), paidAt: at(day(b)),
        timeZone: 'America/New_York', settlementIntent: 'partial', expectedFingerprint: '', decisionId: null, state: 'recorded',
        countedEmailPayments: s.attempts.map((x) => x.id), result: { paymentId: step.name },
      }] };
    }
    case 'Link': return { ...s, attempts: s.attempts.map((x) => (x.id === a ? { ...x, linkedPaymentId: b } : x)), allocations: s.allocations.map((x) => (x.attemptId === a ? { ...x, mergedAt: at('2026-01-02') } : x)) };
    case 'Flag': return withCycle(s, key, (x) => { x.openRedacted = { paymentsToCheck: [b] }; });
    case 'Undo': return endAttempt(s, a, { lifecycle: 'withdrawn', withdrawnBy: 'undo' }, day(b));
    case 'Del': {
      const holder = s.host.flatMap((x) => x.occurrences).find((o) => o.payments.some((p) => p.paymentId === a));
      return withOccurrence(s, holder?.key ?? '', (o) => { o.payments = o.payments.filter((p) => p.paymentId !== a); });
    }
    // The $0.00 of a statement that had closed the month stays as its balance: a skip keeps no day of its own.
    case 'Skip': return withCycle(s, key, (x) => {
      const zeroOn = x.closedBy === 'nothing_due' || x.closedBy === 'settled_per_statement' ? x.closedAsOf : undefined;
      if (zeroOn !== undefined && (x.balanceAssertion?.statementDate ?? '') < zeroOn) x.balanceAssertion = { amountCents: 0, statementDate: zeroOn, decisionId: null };
      x.closedBy = 'skipped';
      delete x.closedAsOf;
    });
    case 'Whole': return applyChanges(s, [{ kind: 'set_settled_amount', occurrence: key, amountCents: cents, basis: 'user', replacedCents: 10000 }], 0);
    case 'Range': return applyChanges(s, [{ kind: 'set_settled_amount', occurrence: key, amountCents: Number(b), basis: 'assumed_from_range', replacedCents: 10000 }], 0);
    case 'Ans': return applyChanges(s, [balanceAnswer(s, key, cents, day(b))], 0);
    case 'Move': return withOccurrence(s, key, (o) => { o.dueDate = day(b); o.deferred = true; });
    // The user defers a month: the biller's due date stays what it was.
    case 'Df': return withOccurrence(s, key, (o) => { o.originalDueDate = o.originalDueDate ?? o.dueDate; o.dueDate = day(b); o.deferred = true; });
    // "Same payment": the receipt is the one of the user's entry `b`, and the entry keeps its number. An email payment that the
    // entry is paired with is that payment too, whatever its number, so it is linked to it (A41). The fourth argument is the day
    // that the receipt gives the payment (A43).
    case 'Same': return renamed(applyChanges(linkedPair(s, key, b), [{
      kind: 'put_overlay', local: 0, billId: key.slice(0, key.indexOf('@')), paymentId: b, status: 'confirmed', evidenceIds: [],
      ...(c === '' ? {} : { confirmationNumber: c.slice(1) }), ...(step.args[3] === undefined ? {} : { confirmedOn: day(step.args[3]) }),
    }], 0), `same-${b}-${c.slice(1)}`);
    // The same for the autopay of schedule ID `b`: the receipt confirms it.
    case 'Conf': return {
      ...s, attempts: s.attempts.map((x) => (x.scheduleId !== b.slice(1) || x.lifecycle !== 'scheduled' ? x
        : { ...x, source: 'reported' as const, lifecycle: 'accepted' as const, ...(c === '' ? {} : { confirmationNumber: c.slice(1) }) })),
    };
    // BillTap has the month reconciled: its own remaining amount is the one that counts for its side.
    case 'Recon': return withOccurrence(s, key, (o) => { o.reconciled = true; });
    case 'Cancel': return withOccurrence(s, key, (o) => { o.state = 'canceled'; });
    case 'StillPaid': case 'NotPaid': {
      const kept = s.cycles.find((x) => x.occurrence === key)?.credits?.[0];
      if (kept === undefined) throw new Error(`no refund noted on ${key}`);
      const said: Change = { kind: 'note_credit', occurrence: key, ...kept, answered: step.fn === 'StillPaid' ? 'still_paid' : 'not_paid' };
      const next = applyChanges(s, [said], 0);
      return step.fn === 'StillPaid' ? next : endAttempt(next, c, { lifecycle: 'failed', endedOn: kept.on }, kept.on);
    }
    // One of the month's own statements after its due date: the engine gives such an email to the next month (A29), so the
    // row's figure is put on its month as the engine would keep it.
    case 'Kept': return applyChanges(s, keptStatement(s, key, day(b), cents), 0);
    case 'KeptPD': return applyChanges(s, [{ kind: 'note_owed', occurrence: key, amountCents: cents, statementDate: day(b) }], 0);
    case 'Repl': return replaced(s, key, day(b));
    // A canceled occurrence of the same month that this one replaces is still listed.
    case 'Old': return {
      ...s, host: s.host.map((x) => ({ ...x, occurrences: x.occurrences.flatMap((o) => (o.key !== key ? [o] : [
        { ...o, key: `${BILL}@${day(b)}`, dueDate: day(b), state: 'canceled' as const, payments: [] }, { ...o, replaces: [`${BILL}@${day(b)}`] },
      ])) })),
    };
    default: return undefined;
  }
}

/** The email payment that an entry is paired with, linked to it. */
function linkedPair(s: EngineState, key: string, paymentId: string): EngineState {
  const o = s.host.flatMap((x) => x.occurrences).find((x) => x.key === key);
  const pair = o === undefined ? undefined : [...emailHeldByBilltap(o, cycleFacts(key, s))].find(([, p]) => p === paymentId)?.[0];
  return pair === undefined ? s : { ...s, attempts: s.attempts.map((x) => (x.id === pair ? { ...x, linkedPaymentId: paymentId } : x)) };
}

function keptStatement(s: EngineState, key: string, on: string, cents: number): Change[] {
  const cs = cycleStateOrNew(s, key);
  const given = cs.statementDate === undefined || cs.statementDate <= on;
  const stated: Change = given ? { kind: 'apply_statement', occurrence: key, statementDate: on, expected: { amountCents: cents, basis: 'statement' } }
    : { kind: 'note_stated', occurrence: key, amountCents: cents, statementDate: on };
  const newer = cs.balanceAssertion === undefined || cs.balanceAssertion.statementDate < on;
  return [stated, ...(cents === 0 && newer ? [{ kind: 'clear_closure', occurrence: key }, { kind: 'set_balance_assertion', occurrence: key, amountCents: 0, statementDate: on }] as Change[] : [])];
}

/** BillTap replaces an occurrence: the lineage move (DD-09), as S6 applies it. The row's letter then names the new one. */
function replaced(s: EngineState, key: string, due: string): EngineState {
  const billId = key.slice(0, key.indexOf('@'));
  const host = s.host.map((b) => (b.billId !== billId ? b : {
    ...b, occurrences: b.occurrences.map((o) => (o.key === key ? { ...o, key: `${billId}@${due}`, dueDate: due, replaces: [key] } : o)),
  }));
  const plan = displace({
    cycles: s.cycles, allocations: s.allocations, attempts: s.attempts, watchRead: host, window: { from: '2026-01-01', through: '2026-12-31' },
    today: '2026-01-02', now: at('2026-01-02'),
  });
  return plan.moves.reduce<EngineState>((st, m) => applyChanges(st, m.changes, 0), { ...s, host });
}

const renamed = (s: EngineState, tag: string): EngineState =>
  JSON.parse(JSON.stringify(s).replace(/"@(\d+):(\d+)"/g, `"${tag}-$1:$2"`)) as EngineState;

/** Whether two values say the same; a field that is undefined is as one that is not there. */
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null || Array.isArray(a) !== Array.isArray(b)) return false;
  const [x, y] = [a as Record<string, unknown>, b as Record<string, unknown>];
  return Object.keys(x).every((k) => same(x[k], y[k])) && Object.keys(y).every((k) => y[k] === undefined || x[k] !== undefined);
}

/** Every decision is stored, read back and decided again (04 "Three replay promises"). */
function expectStored(i: DecideInput, p: DecisionProposal): void {
  const stored = decodeStored('Decision', encode('Decision', {
    id: 'd-1', billId: p.billId, occurrence: p.occurrence, subject: p.subject.kind === 'claim' ? { kind: 'claim', eventKey: p.subject.eventKey, observationId: p.subject.observationId } : { kind: 'cycle', occurrence: '', prompt: 're_ask' },
    revision: 1, ruleId: p.ruleId, rulesVersion: '1', current: true, owner: p.owner, candidates: JSON.parse(JSON.stringify(p.candidates)), outcome: p.outcome, result: p.result,
    reasons: p.reasons.map((r) => ({ code: r.code, params: { ...r.params } })), inputs: JSON.parse(JSON.stringify(p.inputs)), contentDigest: '', decidedAt: at('2026-10-01'),
  }));
  const inputs = decodeDecisionInputs(stored.inputs);
  if (inputs === null) throw new Error('the stored inputs do not decode');
  const again = replayProposal(i.observation.verdict, inputs);
  const said = (x: DecisionProposal) => ({ outcome: x.outcome, ruleId: x.ruleId, changes: x.changes, cards: x.cards, effects: x.effects, reasons: x.reasons, facts: x.inputs.facts });
  if (!same(said(again), said(p))) throw new Error(`the replay of ${p.ruleId} differs`);
}

/** The email of a step, as `decide` is given it. */
export function emailOf(s: EngineState, step: Step, months: Months, id = step.text): DecideInput | undefined {
  const about_ = about(step);
  const [first = '', second = ''] = step.args;
  let read = claimsOf(step, months);
  if (['R', 'Rs', 'Q'].includes(step.fn)) {
    const own = s.attempts.find((a) => a.id === about_);
    const entry = s.host.flatMap((b) => b.occurrences.flatMap((o) => o.payments)).find((p) => p.paymentId === about_);
    const cents = own?.amountCents ?? entry?.amountCents ?? 0;
    const c = claim(step.fn === 'Q' ? 'cancelled' : 'returned', [loc(cents, 'paid', 'loc-paid')], day(second),
      { ...(own === undefined ? {} : { conf: own.confirmationNumber ?? first }), ...(step.fn === 'Rs' ? { dateMeaning: 'sent' as const } : {}) });
    read = { claims: [c] };
  }
  if (read === undefined) return undefined;
  const all = Array.isArray(read.claims) ? [[BILL, read.claims] as const] : [...read.claims.byBill];
  const billId = step.args[0]?.startsWith('B:') ? SECOND : undefined;
  const date = read.sentOn ?? all[0]?.[1][0]?.effectiveDate ?? '2026-10-01';
  const suffix = s.bindings[0]?.accountSuffix;
  const interpretations = all.map(([b, claims]) => interp(`b-${billId ?? b}`, claims.map((c) => ({
    ...c, identifiers: suffix === undefined ? [] : [{ meaning: 'biller_account' as const, value: suffix }],
  }))));
  const base = input({
    bills: s.host, bindings: s.bindings.map((v) => ({ ...v, probation: read?.probation === true })), cycles: s.cycles, attempts: s.attempts, allocations: s.allocations, overlays: s.overlays,
    verdict: read.verified === false ? { class: 'unsigned', reasonCodes: [], verifiedSigners: [], verifiedAt: at(date), verifierVersion: 'v1' } : verified(at(date), DOMAIN),
    now: at(date), events: [ev(0, ...interpretations)], freshness: { sequence: 7, fresh: read.staleStamp !== true },
  });
  const sent = step.fn === 'Sdue!' || step.fn === 'PD!' ? {} : { sentOn: date };
  const { mail } = read;
  return {
    ...base, pending: s.pending, copyOf: mail === 'copy' ? { rejected: false } : null,
    observation: {
      ...base.observation, id, sentAt: at(date, '13:00:00.000'), ...sent, location: mail === 'spam' ? 'spam' : 'inbox',
      // A decision keeps that the email was set aside, not why: the reason is the one a replay gives.
      ...(mail === 'aside' ? { setAsideReason: 'replayed' } : {}),
    },
  };
}

/** The last steps played, by all they were played on. */
let lately = new Map<string, Played>();

/** Plays one step on a state; the same step on the same records is played once. */
export function play(s: EngineState, step: Step, months: Months, check = true): Played {
  const key = `${check}|${step.text}|${Object.keys(months).join('')}|${JSON.stringify(s)}`;
  const known = lately.get(key);
  if (known !== undefined) return known;
  const played = playOnce(s, step, months, check);
  if (lately.size >= 5000) lately = new Map();
  lately.set(key, played);
  return played;
}

function playOnce(s: EngineState, step: Step, months: Months, check: boolean): Played {
  const changed = byUser(s, step, months);
  if (changed !== undefined) return settled(s, changed);
  const i = emailOf(s, step, months);
  if (i === undefined) throw new Error(`no such event: ${step.text}`);
  const proposals = decide(i);
  const letter = step.args[0] ?? '';
  if (/^(S|So|Sg|St|Sdue|PD|PDu|PDp)$/.test(step.fn)) {
    const about_ = proposals.find((p) => p.subject.kind === 'claim' && p.subject.eventKey.endsWith(step.fn.startsWith('PD') ? 'past_due' : 'statement'));
    if (about_?.occurrence !== lettersOf(s, months).get(letter)) throw new Error(`${step.text} went to ${about_?.occurrence}`);
  }
  if (check) for (const p of proposals) expectStored(i, p);
  let state: EngineState = { ...s };
  proposals.forEach((p, n) => { state = applyChanges(state, p.changes, n); });
  state = { ...state, bindings: s.bindings };
  const next = renamed(state, `d-${step.name}`);
  return { state: next, proposals, asked: [] };
}

/**
 * The same, and what it asks: an email that leaves a month with two figures it did not have asks once about it (C12, "The
 * question"), by a card of its own decisions.
 */
export function playAsking(s: EngineState, step: Step, months: Months, check = true): Played {
  const played = play(s, step, months, check);
  if (played.proposals.length === 0) return played;
  const asked = played.state.host.flatMap((b) => balanceQuestion(s, played.state, b.billId));
  const cards = played.proposals.flatMap((p) => p.cards).filter((c) => c.kind === 'balance_check');
  for (const q of asked) {
    if (cards.filter((c) => c.occurrences.includes(q.occurrence)).length !== 1) throw new Error(`${step.text}: ${cards.length} questions about ${q.occurrence}`);
  }
  return { ...played, asked };
}

// ---------------------------------------------------------------------------------------------
// Orders

/** The occurrence keys of a state in the row's own letters, after any replacement. */
export function lettersOf(s: EngineState, months: Months): Map<string, string> {
  const now = new Map<string, string>();
  for (const letter of [...Object.keys(months), ...Object.keys(months).map((m) => `B:${m}`)]) {
    const key = keyOf(months, letter);
    for (const b of s.host) for (const o of b.occurrences) if (o.key === key || (o.replaces ?? []).includes(key)) now.set(letter, o.key);
  }
  return now;
}

/** For each step those that are read before it: a payment before its own return, and what the user does in its place. */
const followsIn = (steps: readonly Step[]): number[][] => steps.map((s, i) => steps.flatMap((x, j) => (j !== i && (
  (isUser(s) && j < i) || (isUser(x) && j < i) || about(s) === x.name) ? [j] : [])));

/**
 * Every order of the steps in which a payment is read before its own return and what the user does keeps its place, by
 * walking the sets already read: two orders that leave the same state go on as one, so each order is covered.
 */
export function everyOrder(start: EngineState, steps: readonly Step[], months: Months, check = true): { state: EngineState; order: string }[] {
  const mustFollow = followsIn(steps);
  let level = new Map<string, { state: EngineState; done: number; order: string }>([['', { state: start, done: 0, order: '' }]]);
  for (let n = 0; n < steps.length; n++) {
    const next = new Map<string, { state: EngineState; done: number; order: string }>();
    for (const node of level.values()) {
      steps.forEach((step, i) => {
        if ((node.done >> i) % 2 === 1 || (mustFollow[i] as number[]).some((j) => (node.done >> j) % 2 === 0)) return;
        const { state } = play(node.state, step, months, check);
        const done = node.done | (1 << i);
        const key = `${done}|${stableStringify(state)}`;
        if (!next.has(key)) next.set(key, { state, done, order: `${node.order}${node.order === '' ? '' : ', '}${step.text}` });
      });
    }
    level = next;
  }
  return [...level.values()];
}

/** What a month owes, as the rows write it: `0`, `10000`, or `0..10000` where it asks. */
export function owes(c: CombinedCycle | undefined): string {
  if (c === undefined) return 'none';
  return c.atLeastCents === undefined ? String(c.remainingCents) : `${c.atLeastCents}..${c.remainingCents}`;
}

export function figures(s: EngineState, months: Months, letters: readonly string[]): string {
  const now = lettersOf(s, months);
  return letters.map((l) => `${l} ${owes(combinedOf(now.get(l) ?? '', s))}`).join('; ');
}

/** The letters a result line gives figures for. */
export const lettersIn = (want: string): string[] => want.split(';').map((p) => (p.trim().split(' ')[0] as string));

// ---------------------------------------------------------------------------------------------
// Rows

export interface RowSetting {
  readonly events: string;
  readonly months: Months;
  readonly card?: Setting['card'];
  readonly range?: boolean;
  readonly second?: boolean;
}

/** A row's sections, each read in order, or in every order where it starts with `*`. */
export function sectionsOf(events: string, kind: Kind): { steps: Step[]; free: boolean }[] {
  const { cents } = amountOfKind(kind);
  const billed = events.replace(/NB\(([^)]*)\)/g, `S(N,$1,${cents === 0 ? 10000 : cents},pd 0)`);
  return billed.split('|').map((part) => {
    const free = part.trim().startsWith('*');
    return { steps: parseSteps(free ? part.trim().slice(1) : part), free };
  });
}

/** The months a lettered row lists: K and N, and every other that an event names or that it says is open. */
export function monthsNamed(events: string, open = ''): Months {
  const named = new Set(['K', 'N', ...open.split(''), ...[...events.matchAll(/\((?:B:)?([LMZY]),/g)].map((m) => m[1] as string)]);
  return Object.fromEntries(Object.entries(AUTUMN).filter(([letter]) => named.has(letter)));
}

/** Where a row ends, in each order it is read in. */
export function ends(row: RowSetting, kind: Kind): { state: EngineState; order: string }[] {
  const start = opening({
    months: row.months, kind, ...(row.card === undefined ? {} : { card: row.card }), ...(row.range === undefined ? {} : { range: row.range }),
    ...(row.second === undefined ? {} : { second: row.second }),
  });
  return sectionsOf(row.events, kind).reduce<{ state: EngineState; order: string }[]>((states, { steps, free }) => states.flatMap(({ state, order }) => {
    if (free) return everyOrder(state, steps, row.months).map((x) => ({ state: x.state, order: `${order} | ${x.order}` }));
    return [{ state: steps.reduce((s, step) => play(s, step, row.months).state, state), order: `${order} | ${steps.map((s) => s.text).join(', ')}` }];
  }), [{ state: start, order: '' }]);
}

/** How many orders a row is read in where not all of them are. */
const MOST_ORDERS = 60;

/**
 * A row's orders one by one, where there are more than `MOST_ORDERS` that many of them: in the order of the alphabet of its
 * steps the first, the last, and the rest evenly spread between. `of` is how many there are.
 */
export function ordersOf(row: RowSetting, kind: Kind): { orders: readonly (readonly Step[])[]; of: number } {
  const steps: Step[] = [], after: number[][] = [];
  for (const { steps: part, free } of sectionsOf(row.events, kind)) {
    const from = steps.length, within = free ? followsIn(part) : part.map((_s, i) => [...part.keys()].slice(0, i));
    within.forEach((before) => after.push([...Array.from({ length: from }, (_x, j) => j), ...before.map((j) => from + j)]));
    steps.push(...part);
  }
  // How many ways there are to go on, by the set of the steps already read.
  const counted = new Map<number, number>();
  const next = (done: number): number[] => [...steps.keys()].filter((i) => (done >> i) % 2 === 0 && (after[i] as number[]).every((j) => (done >> j) % 2 === 1));
  const ways = (done: number): number => {
    if (done === 2 ** steps.length - 1) return 1;
    const known = counted.get(done);
    if (known !== undefined) return known;
    const all = next(done).reduce((t, i) => t + ways(done | (1 << i)), 0);
    counted.set(done, all);
    return all;
  };
  const numbered = (n: number): Step[] => {
    const out: Step[] = [];
    for (let done = 0, rest = n; out.length < steps.length;) {
      for (const i of next(done)) {
        const here = ways(done | (1 << i));
        if (rest < here) { out.push(steps[i] as Step); done |= 1 << i; break; }
        rest -= here;
      }
    }
    return out;
  };
  const of = ways(0), some = Math.min(of, MOST_ORDERS);
  return { orders: Array.from({ length: some }, (_x, n) => numbered(some === 1 ? 0 : Math.floor((n * (of - 1)) / (some - 1)))), of };
}

/** Where a row ends in those orders. */
export function endsOfSome(row: RowSetting, kind: Kind): { state: EngineState; order: string }[] {
  const start = opening({
    months: row.months, kind, ...(row.card === undefined ? {} : { card: row.card }), ...(row.range === undefined ? {} : { range: row.range }),
    ...(row.second === undefined ? {} : { second: row.second }),
  });
  return ordersOf(row, kind).orders.map((steps) => ({
    state: steps.reduce((s, step) => play(s, step, row.months).state, start), order: steps.map((s) => s.text).join(', '),
  }));
}

/** A row's steps in the order it lists them, with what each did. */
export function inOrder(row: RowSetting, kind: Kind): (Played & { step: Step })[] {
  let state = opening({ months: row.months, kind, ...(row.card === undefined ? {} : { card: row.card }), ...(row.range === undefined ? {} : { range: row.range }) });
  return sectionsOf(row.events, kind).flatMap((s) => s.steps).map((step) => {
    const played = playAsking(state, step, row.months);
    state = played.state;
    return { ...played, step };
  });
}
