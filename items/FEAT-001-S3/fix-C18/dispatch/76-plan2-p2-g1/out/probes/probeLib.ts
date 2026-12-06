// Probe helpers for the C18 research (disposable copy only). No expected value is produced by the code under test:
// this file only builds inputs, calls entry points and records what comes back.
import fs from 'fs';
import { combinedOf, cycleFacts, combineFacts } from '../combine';
import { decide } from '../decide';
import { applyChanges } from '../state';
import { occurrenceOfAttempt } from '../relate';
import type { EngineState, DecideInput, DecisionProposal, Change } from '../types';
import type { HostOccurrence } from '../../ports/host';

export const OUT = '/tmp/w/out';
fs.mkdirSync(OUT, { recursive: true });

export function deepFreeze<T>(x: T): T {
  if (typeof x === 'object' && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x as Record<string, unknown>)) deepFreeze(v);
  }
  return x;
}
export const snap = (x: unknown): string => JSON.stringify(x);
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Rename this step's provisional ids ('@p:l') to unique stored ids, as S6 does with `${decisionId}:${local}`. */
export function renameProvisional(state: EngineState, step: string): EngineState {
  const re = /^@(\d+):(\d+)$/;
  const map = (id: string, prefix: string): string => {
    const m = re.exec(id);
    return m === null ? id : `${prefix}-${step}.${m[1]}.${m[2]}`;
  };
  return {
    ...state,
    attempts: state.attempts.map((a) => ({ ...a, id: map(a.id, 'att') })),
    allocations: state.allocations.map((a) => ({ ...a, id: map(a.id, 'al'), attemptId: map(a.attemptId, 'att') })),
    overlays: state.overlays.map((o) => ({ ...o, id: map(o.id, 'ov') })),
  };
}

export interface ViewOut {
  key: string;
  inHostRead: boolean;
  combined: unknown;
  facts: unknown;
}

export function viewOf(state: EngineState, key: string, hostSubstitute?: HostOccurrence): ViewOut {
  const combined = combinedOf(key, state);
  const facts = cycleFacts(key, state);
  const out: ViewOut = { key, inHostRead: combined !== undefined, combined: combined ?? null, facts };
  if (combined === undefined && hostSubstitute !== undefined) {
    (out as unknown as Record<string, unknown>).substituteCombinedWithOldHostOccurrence = combineFacts(hostSubstitute, facts);
  }
  return out;
}

export function proposalOut(p: DecisionProposal): Record<string, unknown> {
  const { inputs, ...rest } = p;
  return { ...rest, facts: inputs.facts };
}

export interface StepOut {
  label: string;
  argsBeforeEqualAfter: boolean;
  thrown?: string;
  proposals?: Record<string, unknown>[];
  stateAfter?: Record<string, unknown>;
}

export function stateSummary(s: EngineState): Record<string, unknown> {
  return {
    attempts: s.attempts,
    allocations: s.allocations,
    cycles: s.cycles,
    overlays: s.overlays,
    bindingsStatementSeen: s.bindings.map((b) => ({ id: b.bindingId, statementSeen: b.statementSeen })),
  };
}

/** One decide call on a state, its changes applied with applyChanges (proposal by proposal), ids renamed. */
export function decideStep(
  label: string, state: EngineState, input: DecideInput, step: string,
): { out: StepOut; after: EngineState; proposals: DecisionProposal[] } {
  const before = snap(input);
  deepFreeze(input);
  let proposals: DecisionProposal[] = [];
  let thrown: string | undefined;
  try {
    proposals = decide(input);
  } catch (e) {
    thrown = `${(e as Error).constructor.name}: ${(e as Error).message}`;
  }
  const equal = snap(input) === before;
  let after = state;
  if (thrown === undefined) {
    proposals.forEach((p, n) => { after = applyChanges(after, p.changes, n); });
    after = renameProvisional(after, step);
  }
  const out: StepOut = {
    label, argsBeforeEqualAfter: equal,
    ...(thrown !== undefined ? { thrown } : {}),
    proposals: proposals.map(proposalOut),
    stateAfter: stateSummary(after),
  };
  return { out, after, proposals };
}

export function write(name: string, data: unknown): void {
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify(data, null, 1));
}

export function occOf(state: EngineState, attemptId: string): string | undefined {
  return occurrenceOfAttempt(state, attemptId);
}

export type { Change };
