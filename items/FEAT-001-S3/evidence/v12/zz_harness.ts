// Disposable harness (mission M06 / M08 / M10). Builds inputs only and prints what the engine does.
import { decide } from '../decide';
import { applyChanges } from '../state';
import { combineFacts, cycleFacts, findOccurrence } from '../combine';
import type { ClaimView, DecideInput, DecisionProposal, EngineEvent, EngineState } from '../types';
import type { HostBill } from '../../ports/host';

export const B = 'bill-A';
export const K1 = 'bill-A@2026-11-06';
export const K2 = 'bill-A@2026-12-06';
export const NOW = '2026-11-20T15:00:00.000Z';

export type Kind = 'returned' | 'failed' | 'cancelled';
export type PKind = 'host' | 'email' | 'manual' | 'host+pending' | 'email-scheduled';

export interface Pay { id: string; cents: number; on: string; kind: PKind; conf?: string }
export interface Corr { name: string; pay: Pay; eff: string; kind: Kind; dateMeaning?: ClaimView['dateMeaning']; conf?: string }

export interface Setup {
  pays: Pay[];
  k2Statement?: string;          // recorded opening of the following cycle
  k1Cycle?: Record<string, unknown>; // statement figure etc. on the cycle
  older?: boolean;               // the correction is read under an older binding revision
  attemptRevision?: number;
  k2Due?: string;
  intent?: 'partial' | 'settled';
  amountKind?: 'fixed' | 'varies';
  k1Due?: string;
  now?: string;
}

export function world(s: Setup): EngineState {
  const hostPays = s.pays.filter((p) => p.kind === 'host' || p.kind === 'host+pending');
  const k2Due = s.k2Due ?? '2026-12-06';
  const occ = (dueDate: string, payments: any[]) => ({
    key: `${B}@${dueDate === k2Due ? '2026-12-06' : dueDate}`, fingerprint: 'fp', dueDate, owedCents: 20000,
    remainingCents: 20000 - payments.reduce((a, p) => a + p.amountCents, 0), reconciled: false, uncertain: false,
    state: 'open' as const, deferred: false, cancelling: false, payments, blockedBy: null, userPaymentCeilingCents: null,
  });
  const bill: HostBill = {
    billId: B, billName: 'Acme', status: 'active', captureComplete: true, amount: { kind: s.amountKind ?? 'fixed' },
    lastPaid: null, recurrence: { frequency: 'monthly', cycleDays: 30 }, debt: null,
    occurrences: [
      occ(s.k1Due ?? '2026-11-06', hostPays.map((p) => ({ paymentId: p.id, amountCents: p.cents, paidOn: p.on, intent: s.intent ?? 'partial' }))),
      occ(k2Due, []),
    ],
  };
  const att = s.pays.filter((p) => p.kind === 'email' || p.kind === 'manual' || p.kind === 'email-scheduled');
  const cycles: any[] = [];
  const base = (key: string, due: string) => ({ occurrence: key, billId: B, dueDate: due, closedRedacted: false, cycleRevision: 1, planRevision: 1, planDigest: '' });
  if (s.k1Cycle !== undefined) cycles.push({ ...base(K1, s.k1Due ?? '2026-11-06'), ...s.k1Cycle });
  if (s.k2Statement !== undefined) cycles.push({ ...base(K2, k2Due), statementDate: s.k2Statement });
  const view = {
    bindingId: 'bnd', billId: B, accountId: 'acct', revision: s.older ? 2 : 1, current: true, status: 'active' as const,
    senderDomain: 'acme.example', signingDomains: ['acme.example'], amountLocator: 'Payment amount', statementSeen: false,
    probation: false, autoLevel: 'auto' as const, demotedCyclesLeft: 0 as const, assumeAutopay: false, rangeIsWholeBill: false,
  };
  return {
    bindings: [view], host: [bill], cycles,
    attempts: att.map((p) => ({
      id: p.id, billId: B, revision: 1, bindingRevision: s.attemptRevision ?? 1, amountCents: p.cents, effectiveDate: p.on,
      source: p.kind === 'manual' ? 'manual' : p.kind === 'email-scheduled' ? 'scheduled' : 'reported',
      lifecycle: p.kind === 'email-scheduled' ? 'scheduled' : 'accepted', evidenceIds: [`obs-${p.id}`],
      ...(p.conf ? { confirmationNumber: p.conf } : {}),
    })),
    allocations: att.map((p) => ({ id: `al-${p.id}`, billId: B, attemptId: p.id, occurrence: K1, amountCents: p.cents })),
    overlays: [],
    pending: s.pays.filter((p) => p.kind === 'host+pending').map((p) => ({
      operationId: `op-${p.id}`, billId: B, occurrence: K1, amountCents: p.cents, amountSource: 'user' as const,
      countedEmailPayments: [], paidOn: p.on, paidAt: `${p.on}T12:00:00.000Z`, timeZone: 'America/New_York',
      settlementIntent: 'partial' as const, expectedFingerprint: 'fp', state: 'recorded' as const, result: { paymentId: p.id }, decisionId: null,
    })),
  };
}

export function claimOf(c: Corr): ClaimView {
  return {
    kind: c.kind, amounts: [{ amountCents: c.pay.cents, currency: 'usd', meaning: 'paid', source: 'locator', locatorId: 'loc' }],
    effectiveDate: c.eff, dateMeaning: c.dateMeaning ?? 'payment', identifiers: [], plainTextAgrees: true,
    ...(c.conf ? { confirmationNumber: c.conf } : {}),
  } as ClaimView;
}

export function inputOf(state: EngineState, obs: string, events: EngineEvent[], now = NOW): DecideInput {
  return {
    ...state,
    observation: { id: obs, location: 'inbox', verdict: { class: 'verified', reasonCodes: [], verifiedSigners: [{ domain: 'acme.example', selector: 's1' }], verifiedAt: now, verifierVersion: 'v' } },
    events, copyOf: null, freshness: { sequence: 1, fresh: true }, calendar: { closuresAdded: [], closuresRemoved: [] },
    homeZone: 'America/New_York', now: { device: now, anchored: { at: now, source: 'google_date', skewMs: 0 } },
  };
}

export const interpOf = (older: boolean | undefined, claims: ClaimView[]) => ({ binding: { bindingId: 'bnd', revision: 1 }, claims });

let n = 0;
export function apply(state: EngineState, ps: DecisionProposal[]): EngineState {
  let next = state;
  ps.forEach((p, i) => { next = applyChanges(next, p.changes, i); });
  const tag = `d${++n}`;
  return JSON.parse(JSON.stringify(next).replace(/"@(\d+):(\d+)"/g, `"${tag}-$1:$2"`)) as EngineState;
}

export function status(state: EngineState, s: Setup): string {
  const view = (key: string) => {
    const f = findOccurrence(state, key);
    if (!f) return 'absent';
    const r = combineFacts(f.occurrence, cycleFacts(key, state));
    return `rem=${r.remainingCents / 100} settled=${r.settled} counted=[${r.countedPayments.map((p) => `${p.id}:${p.amountCents / 100}`).join(',')}] basis=${r.basis}`;
  };
  const att = state.attempts.map((a) => `${a.id}:${a.lifecycle}${a.endedOn ? `@${a.endedOn.slice(5)}` : ''}${a.linkedPaymentId ? `~${a.linkedPaymentId}` : ''} ev=[${a.evidenceIds.join(',')}]`);
  const al = state.allocations.map((a) => `${a.id}${a.reversedAt ? ':reversed' : ':live'}`);
  const ov = state.overlays.map((o) => `${o.paymentId}:${o.status}@${o.failedOn?.slice(5) ?? '-'} ev=[${o.evidenceIds.join(',')}]`);
  const cs = state.cycles.map((c) => `${c.occurrence.slice(7)}:{${['statementDate', 'closedBy', 'closedAsOf', 'balanceAssertion', 'expected', 'settledAmount'].filter((k) => (c as any)[k] !== undefined).map((k) => `${k}=${JSON.stringify((c as any)[k])}`).join(' ')}}`);
  return `K1[${view(K1)}] K2[${view(K2)}] attempts=[${att.join('; ')}] alloc=[${al.join(',')}] overlays=[${ov.join('; ')}] cycles=[${cs.join(' ')}]`;
}

export function describeProposal(p: DecisionProposal): string {
  const f = p.inputs.facts as any;
  const matched = p.changes.filter((c: any) => c.kind === 'set_attempt_status').map((c: any) => `attempt ${JSON.stringify(c.attempt)}`)
    .concat(p.changes.filter((c: any) => c.kind === 'put_overlay').map((c: any) => `entry ${c.paymentId}`));
  const ch = p.changes.map((c: any) => {
    if (c.kind === 'set_attempt_status') return `set_attempt_status(${c.attempt.id},${c.lifecycle},endedOn=${c.endedOn.slice(5)}${c.linkedPaymentId ? `,linked=${c.linkedPaymentId}` : ''},obs=${c.observationId})`;
    if (c.kind === 'reverse_allocation') return `reverse_allocation(${c.allocationId})`;
    if (c.kind === 'put_overlay') return `put_overlay(${c.paymentId},${c.status},failedOn=${c.failedOn?.slice(5)},ev=${c.evidenceIds})`;
    if (c.kind === 'attach_evidence') return `attach_evidence(${c.attempt.id},${c.observationId})`;
    return JSON.stringify(c);
  });
  const cards = p.cards.map((c) => `${c.kind}{occ=${c.occurrences.map((o) => o.slice(7))},attempts=${JSON.stringify(c.attempts?.map((a: any) => a.id) ?? [])},payments=${JSON.stringify(c.payments ?? [])},amt=${c.amountCents},on=${c.paidOn?.slice(5)}}`);
  const facts = `link=${f.link ?? '-'} cycle=${f.cycle ?? '-'} coverage=${f.coverage ?? '-'} target=${f.target ?? '-'} dateKnown=${f.dateKnown ?? '-'} ended=${f.ended ?? '-'} owner=${f.owner} revision=${f.revision}`;
  return `${p.ruleId}/${p.outcome} key=${p.subject.kind === 'claim' ? p.subject.eventKey : ''} occ=${p.occurrence?.slice(7) ?? '-'} [${facts}] matched=[${matched.join(',')}] changes=[${ch.join(' ; ')}] cards=[${cards.join(' ; ')}] effects=[${p.effects.map((e) => e.event).join(',')}]`;
}

export function traceStart(): void { (globalThis as any).__T = []; }
export function traceTake(): string {
  const t: string[] = (globalThis as any).__T ?? [];
  (globalThis as any).__T = undefined;
  return [...new Set(t)].join(' | ');
}

/** One email per correction, in the given order. */
export function sequence(s: Setup, corrs: Corr[], full = true): { lines: string[]; state: EngineState; rules: string[] } {
  let state = world(s);
  const lines: string[] = [];
  const rules: string[] = [];
  if (full) lines.push(`  start: ${status(state, s)}`);
  for (const c of corrs) {
    traceStart();
    const ps = decide(inputOf(state, `obs-${c.name}`, [{ eventIndex: 0, interpretations: [interpOf(s.older, [claimOf(c)])] }], s.now));
    const t = traceTake();
    state = apply(state, ps);
    const d = ps.map(describeProposal).join(' || ');
    rules.push(`${c.name}:${ps.map((p) => `${p.ruleId}${p.changes.length ? '' : '(no change)'}`).join('+')}`);
    if (full) lines.push(`  ${c.name}(${c.kind} $${c.pay.cents / 100} eff ${c.eff.slice(5)}): ${d}\n      bounds: ${t}\n      after: ${status(state, s)}`);
  }
  return { lines, state, rules };
}
