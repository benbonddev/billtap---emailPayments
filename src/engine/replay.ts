// Replay (04 "Three replay promises"; 05 "Checks after every step": Replay; S3 notes, item 20): a
// decision decided again from its stored claim, verdict and `DecisionInputs` alone gives the same
// outcome and rule ID. Nothing outside the arguments is read: no store, no host, no DNS, no clock.

import type { Verdict } from '../records/records';
import { bankingCalendar } from '../core/bankingCalendar';
import { canonicalContext, canonicalEvents, canonicalVerdict } from './canonical';
import type { DecideEnv } from './decide';
import { actsOn, decideUnit, refuseMalformed, unitsOf } from './decide';
import type { OutcomeFacts } from './facts';
import { checkFacts } from './facts';
import { KIND_RANK } from './claimOrder';
import { resolveEvent } from './owner';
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
  const proposal = replayProposal(storedVerdict, inputs);
  return { outcome: proposal.outcome, ruleId: proposal.ruleId, facts: proposal.inputs.facts };
}

/** Reconstruct the actual cached unit before evaluating it against its recorded pre-unit state. */
export function replayProposal(storedVerdict: Verdict, inputs: DecisionInputs): DecisionProposal {
  if (inputs.version !== 2) throw new Error('replay: unsupported decision inputs version');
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
  const selection = ctx.selectionState ?? ctx.state;
  const owner = resolveEvent({ event, state: selection, calendar: env.calendar, email: env.events, acts: actsOn(env), ...(sentAt !== undefined ? { sentAt } : {}) });
  const matches = unitsOf(event, owner).filter((u) => u.eventKey === ctx.eventKey && (u.claim?.kind ?? null) === ctx.claimKind);
  const unit = matches[0];
  if (matches.length !== 1 || unit === undefined) throw new Error('replay: the stored inputs do not give the decision they were recorded for');
  return decideUnit(unit, ctx.state, env, 0, selection);
}

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function hasKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).length === keys.length && keys.every((k) => Object.prototype.hasOwnProperty.call(value, k));
}

function stateShape(value: unknown): boolean {
  const arrays = ['bindings', 'host', 'cycles', 'attempts', 'allocations', 'overlays', 'pending'];
  return object(value) && arrays.every((k) => Array.isArray(value[k])) &&
    (!('reportedFailures' in value) || Array.isArray(value.reportedFailures));
}

/**
 * Reads the v2 engine envelope. The generic record codec continues to own transport of plain JSON.
 */
export function decodeDecisionInputs(value: unknown): DecisionInputs | null {
  if (!object(value) || !hasKeys(value, ['version', 'facts', 'context']) || value.version !== 2 || checkFacts(value.facts) === null) return null;
  const c = value.context;
  const required = ['eventIndex', 'eventKey', 'kind', 'interpretations', 'claimKind', 'observation', 'otherEvents', 'copyOf',
    'freshness', 'calendar', 'homeZone', 'now', 'state', 'selectionState'];
  if (!object(c) || !hasKeys(c, required) || c.kind !== 'claim' || typeof c.eventIndex !== 'number' || typeof c.eventKey !== 'string' ||
    !Array.isArray(c.interpretations) || !Array.isArray(c.otherEvents) || !stateShape(c.state) ||
    (c.selectionState !== null && !stateShape(c.selectionState)) ||
    (c.claimKind !== null && (typeof c.claimKind !== 'string' || !Object.prototype.hasOwnProperty.call(KIND_RANK, c.claimKind)))) return null;
  return value as unknown as DecisionInputs;
}
