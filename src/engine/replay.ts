// Replay (04 "Three replay promises"; 05 "Checks after every step": Replay; S3 notes, item 20): a
// decision decided again from its stored claim, verdict and `DecisionInputs` alone gives the same
// outcome and rule ID. Nothing outside the arguments is read: no store, no host, no DNS, no clock.

import type { Verdict } from '../records/records';
import { bankingCalendar } from '../core/bankingCalendar';
import { canonicalContext, canonicalEvents, canonicalVerdict } from './canonical';
import type { DecideEnv } from './decide';
import { decideUnit, refuseMalformed, unitsOf } from './decide';
import type { OutcomeFacts } from './facts';
import { checkFacts } from './facts';
import { candidatesOf, resolveEvent } from './owner';
import type { DecisionInputs, DecisionProposal } from './types';

export interface Replayed {
  readonly outcome: DecisionProposal['outcome'];
  readonly ruleId: string;
  readonly facts: OutcomeFacts;
}

/**
 * Decides one stored decision again. `verdict` is the observation's stored verdict; the claims are the
 * ones `inputs.context.interpretations` carries (the stored claims of the event).
 */
export function replay(storedVerdict: Verdict, inputs: DecisionInputs): Replayed {
  // The same canonical order `decide` reads in, its rebuilt events included (principle 3; cycle 18).
  refuseMalformed([{ eventIndex: inputs.context.eventIndex, interpretations: inputs.context.interpretations }, ...inputs.context.otherEvents]);
  const ctx = canonicalContext(inputs.context);
  const verdict = canonicalVerdict(storedVerdict);
  const env: DecideEnv = {
    observation: {
      id: ctx.observation.id, location: ctx.observation.location, verdict,
      ...(ctx.observation.setAside ? { setAsideReason: 'replayed' } : {}),
      ...(ctx.observation.sentAt !== undefined ? { sentAt: ctx.observation.sentAt } : {}),
    },
    copyOf: ctx.copyOf,
    freshness: ctx.freshness,
    calendarClosures: ctx.calendar,
    calendar: bankingCalendar(ctx.calendar),
    homeZone: ctx.homeZone,
    now: ctx.now,
    events: canonicalEvents([{ eventIndex: ctx.eventIndex, interpretations: ctx.interpretations }, ...ctx.otherEvents]),
  };
  const event = { eventIndex: ctx.eventIndex, interpretations: ctx.interpretations };
  const sentAt = ctx.observation.sentAt;
  const units = unitsOf(event, resolveEvent({ event, state: ctx.state, calendar: env.calendar, email: env.events, ...(sentAt !== undefined ? { sentAt } : {}) }));
  let unit = ctx.claimKind === null ? units.find((u) => u.claim === null) : units.find((u) => u.kind === ctx.claimKind && u.claim !== null);
  // A later claim of a single owner's event keeps that owner and is resolved on its own (decide's refineUnit): rebuild
  // that unit when the event, resolved again at this later state, no longer gives it (cycle 5).
  const recorded = ctx.unitOwner;
  if (recorded.kind === 'single' && ctx.claimKind !== null && (unit === undefined || unit.owner.kind !== 'single')) {
    const cand = candidatesOf(event, ctx.state, env.events, sentAt).cands.find((c) => c.view.bindingId === recorded.bindingId && c.view.revision === recorded.revision);
    const claim = cand?.claims.find((c) => c.kind === ctx.claimKind);
    if (cand !== undefined && claim !== undefined) {
      const placeholder = { kind: 'owner' as const, binding: { bindingId: cand.view.bindingId, revision: cand.view.revision }, occurrence: '', early: false };
      unit = {
        event, eventKey: `${event.eventIndex}:${claim.kind}`, kind: claim.kind, claim,
        owner: { kind: 'single', res: { cand, owner: placeholder, occurrence: '', early: false, attemptIds: [] } },
      };
    }
  }
  if (unit === undefined) throw new Error('replay: the stored inputs do not give the decision they were recorded for');
  const proposal = decideUnit(unit, ctx.state, env, 0);
  return { outcome: proposal.outcome, ruleId: proposal.ruleId, facts: proposal.inputs.facts };
}

/**
 * Reads a stored `Decision.inputs` value (C2 keeps it as plain JSON): version 1, facts that fit the
 * domains, and a context with every part replay reads. Returns null when it does not fit.
 */
export function decodeDecisionInputs(value: unknown): DecisionInputs | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (v.version !== 1 || checkFacts(v.facts) === null) return null;
  const c = v.context;
  if (typeof c !== 'object' || c === null || Array.isArray(c)) return null;
  const ctx = c as Record<string, unknown>;
  const required = ['eventIndex', 'kind', 'interpretations', 'claimKind', 'unitOwner', 'observation', 'otherEvents', 'copyOf', 'freshness', 'calendar', 'homeZone', 'now', 'state'];
  if (Object.keys(v).length !== 3 || Object.keys(ctx).length !== required.length || !required.every((k) => k in ctx)) return null;
  const state = ctx.state as Record<string, unknown> | null;
  const parts = ['bindings', 'host', 'cycles', 'attempts', 'allocations', 'overlays', 'pending'];
  if (typeof state !== 'object' || state === null || !parts.every((k) => Array.isArray(state[k]))) return null;
  if ('reportedFailures' in state && !Array.isArray(state.reportedFailures)) return null;   // optional (A21)
  if (!Array.isArray(ctx.interpretations) || !Array.isArray(ctx.otherEvents) || typeof ctx.eventIndex !== 'number') return null;
  return value as DecisionInputs;
}
