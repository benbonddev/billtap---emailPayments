// The deterministic permutation helper of code review cycle 18 (C18-3a; principle 3: supply order never decides).
// Every collection an engine input carries (the ones the canonical order keys: bindings, host bills, their occurrences
// and payments, cycles, attempts, allocations, overlays, pending payments, reported failures, the verdict's signers,
// events, interpretations, claims, amounts and identifiers) is permuted deterministically: each collection of two or
// more members alone, reversed and rotated by one, then every such collection at once, reversed and rotated. No
// randomness and no timing.

import { decide } from '../decide';
import { replay } from '../replay';
import type { ClaimView, DecideInput, DecisionContext, DecisionProposal, EngineEvent, EngineState } from '../types';

type Reorder = <T>(path: string, xs: readonly T[]) => T[];

function mapClaim<C extends ClaimView>(c: C, path: string, f: Reorder): C {
  return { ...c, amounts: f(`${path}.amounts`, c.amounts), identifiers: f(`${path}.identifiers`, c.identifiers) };
}

function mapEvents(events: readonly EngineEvent[], path: string, f: Reorder): EngineEvent[] {
  return f(path, events.map((e, n) => ({
    ...e,
    interpretations: f(`${path}[${n}].interpretations`, e.interpretations.map((it, m) => ({
      ...it,
      claims: f(`${path}[${n}].interpretations[${m}].claims`, it.claims.map((c, k) => mapClaim(c, `${path}[${n}].interpretations[${m}].claims[${k}]`, f))),
    }))),
  })));
}

/** A state rebuilt with `f` applied to its collections; every other property kept. */
function mapState<S extends EngineState>(s: S, reorder: Reorder, prefix = ''): S {
  const f: Reorder = (path, xs) => reorder(prefix + path, xs);
  return {
    ...s,
    bindings: f('bindings', s.bindings.map((b, n) => ({ ...b, signingDomains: f(`bindings[${n}].signingDomains`, b.signingDomains) }))),
    host: f('host', s.host.map((b, n) => ({
      ...b,
      occurrences: f(`host[${n}].occurrences`, b.occurrences.map((o, m) => ({
        ...o, payments: f(`host[${n}].occurrences[${m}].payments`, o.payments),
        ...(o.replaces === undefined ? {} : { replaces: f(`host[${n}].occurrences[${m}].replaces`, o.replaces) }),
      }))),
    }))),
    cycles: f('cycles', s.cycles.map((c, n) => c.openRedacted === undefined ? c : {
      ...c, openRedacted: { ...c.openRedacted, paymentsToCheck: f(`cycles[${n}].paymentsToCheck`, c.openRedacted.paymentsToCheck) },
    })),
    attempts: f('attempts', s.attempts),
    allocations: f('allocations', s.allocations),
    overlays: f('overlays', s.overlays),
    pending: f('pending', s.pending.map((p, n) => ({
      ...p, countedEmailPayments: f(`pending[${n}].countedEmailPayments`, p.countedEmailPayments),
    }))),
    ...(s.reportedFailures !== undefined
      ? { reportedFailures: f('reportedFailures', s.reportedFailures.map((r, n) => ({ ...r, claim: mapClaim(r.claim, `reportedFailures[${n}].claim`, f) }))) }
      : {}),
  };
}

/** The input rebuilt with `f` applied to every collection, each named by its path in the input as supplied. */
function mapCalendar(c: DecideInput['calendar'], f: Reorder): DecideInput['calendar'] {
  return { ...c, closuresAdded: f('calendar.closuresAdded', c.closuresAdded), closuresRemoved: f('calendar.closuresRemoved', c.closuresRemoved) };
}

export function mapInput(i: DecideInput, f: Reorder): DecideInput {
  const verdict = i.observation.verdict;
  return {
    ...mapState(i, f), calendar: mapCalendar(i.calendar, f),
    observation: { ...i.observation, verdict: { ...verdict, reasonCodes: f('reasonCodes', verdict.reasonCodes), verifiedSigners: f('verifiedSigners', verdict.verifiedSigners) } },
    events: mapEvents(i.events, 'events', f),
  };
}

/** A stored context rebuilt with `f` applied to its event's interpretations, its other events and its state. */
export function mapContext(ctx: DecisionContext, f: Reorder): DecisionContext {
  const [first] = mapEvents([{ eventIndex: ctx.eventIndex, interpretations: ctx.interpretations }], 'event', f);
  return {
    ...ctx, interpretations: first?.interpretations ?? ctx.interpretations, otherEvents: mapEvents(ctx.otherEvents, 'otherEvents', f),
    calendar: mapCalendar(ctx.calendar, f), state: mapState(ctx.state, f, 'state.'),
    selectionState: ctx.selectionState === null ? null : mapState(ctx.selectionState, f, 'selectionState.'),
  };
}

const reverse = <T>(xs: readonly T[]): T[] => xs.slice().reverse();
export const rotate = <T>(xs: readonly T[]): T[] => (xs.length < 2 ? xs.slice() : [...xs.slice(1), xs[0] as T]);

/** The paths of the input's collections that hold two or more members. */
export function orderedCollections(i: DecideInput): string[] {
  const paths: string[] = [];
  mapInput(i, (path, xs) => {
    if (xs.length >= 2) paths.push(path);
    return xs.slice();
  });
  return paths;
}

/** Every deterministic reordering of the input: each collection alone, then all at once; reversed and rotated. */
export function orderVariants(i: DecideInput): { label: string; input: DecideInput }[] {
  const out: { label: string; input: DecideInput }[] = [];
  const paths = orderedCollections(i);
  for (const [name, how] of [['reversed', reverse], ['rotated', rotate]] as const) {
    for (const p of paths) out.push({ label: `${p} ${name}`, input: mapInput(i, (path, xs) => (path === p ? how(xs) : xs.slice())) });
    if (paths.length > 1) out.push({ label: `every collection ${name}`, input: mapInput(i, (_path, xs) => how(xs)) });
  }
  return out;
}

const replayed = (i: DecideInput, ps: readonly DecisionProposal[]) =>
  ps.map((p) => replay(i.observation.verdict, p.inputs));

/**
 * C18-3a: the input in every order gives equal proposals (deep equality of every field, provisional IDs and list order
 * included) and equal replays; each stored context, its collections reversed or rotated, replays as recorded.
 */
export function expectOrderFree(i: DecideInput, proposals: readonly DecisionProposal[]): void {
  const want = { case: 'C18-3a', proposals, replays: replayed(i, proposals) };
  for (const v of orderVariants(i)) {
    const got = decide(v.input);
    expect({ variant: v.label, case: 'C18-3a', proposals: got, replays: replayed(v.input, got) }).toEqual({ variant: v.label, ...want });
  }
  proposals.forEach((p, n) => {
    for (const [name, how] of [['reversed', reverse], ['rotated', rotate]] as const) {
      const r = replay(i.observation.verdict, { ...p.inputs, context: mapContext(p.inputs.context, (_path, xs) => how(xs)) });
      expect({ case: 'C18-3a', proposal: n, context: name, replay: r }).toEqual({ case: 'C18-3a', proposal: n, context: name, replay: want.replays[n] });
    }
  });
}
