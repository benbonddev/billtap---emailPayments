// The decision engine (C4): pure. `decide`, `resolveOwner`, `acceptSigner`, the outcome table,
// matching, allocation, balance-as-of, the combined view, displacement and replay.

export type {
  BindingRevisionView, CalendarClosures, CardSpec, Change, ChangeKind, ClaimView, CombinedCycle, DecideInput, DecisionContext,
  DecisionInputs, DecisionProposal, DecisionSubject, Effect, EngineEvent, EngineNow, EngineState, Freshness, MonitoringKind,
  Reason, RecordRef, ReportedFailure,
} from './types';
export type {
  ClaimFacts, CommonFacts, CorrectionFacts, CreditFacts, Mail, OutcomeFacts, OwnerCount, PastDueFacts, ReceivedFacts,
  ReceivedMatch, ReceivedRelation, Role, ScheduledFacts, SettlementEndFacts, Source, StatementFacts, Trust,
} from './facts';
export { COMMON_DOMAINS, CORRECTION_ROLES, ROLES, ROLE_DOMAINS, SETTLEMENT_END_DOMAINS, checkFacts, isCorrectionRole } from './facts';
export type { OutcomeRule } from './rules';
export { OUTCOME_RULES, firstMatch, matchingRules, resultOf, ruleById } from './rules';
export { acceptSigner, holdMoney, matchAmount, samePaymentAsAttempt, usualRange, watchEnds, windowOpens } from './relate';
export type { OwnerInput } from './owner';
export { assignReceipt, resolveOwner } from './owner';
export type { BalanceQuestion, MalformedEvidence } from './decide';
export { balanceAnswer, balanceQuestion, closuresThatFall, decide, malformedEvidence } from './decide';
export type { EmailCycleFacts, OtherMonth } from './combine';
export { combineCycle, combineFacts, cycleFacts, emailHeldByBilltap, otherMonthsOwe, withinDays } from './combine';
export { applyChanges, provisionalId } from './state';
export type { CycleMove, DisplaceInput, DisplacementPlan, DisplacementProposal } from './displace';
export { displace } from './displace';
export type { Replayed } from './replay';
export { decodeDecisionInputs, replay } from './replay';
