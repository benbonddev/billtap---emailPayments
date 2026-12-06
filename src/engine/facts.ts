// The facts the outcome table reads (S3 notes, section 2). The engine reduces each decision to one
// `OutcomeFacts` value; `OUTCOME_RULES` reads nothing else. Each role carries only the dimensions 03
// gives it, and `FACT_DOMAINS` lists every value of every dimension, so the table can be enumerated.

/** `mismatch` is 02's `failed` for a body-hash or signature mismatch: never verified, and never silent on a receipt (MN-45). */
export type Trust = 'verified_accepted' | 'verified_unaccepted' | 'unverified' | 'mismatch' | 'key_unavailable' | 'dup_header';
export type Mail = 'inbox' | 'spam' | 'trash' | 'set_aside' | 'copy';
export type OwnerCount = 'one' | 'early' | 'several' | 'none';
export type Source = 'label' | 'template_fresh' | 'template_stale' | 'other_template' | 'generic';

export interface CommonFacts {
  readonly trigger: 'claim';
  readonly trust: Trust;
  readonly mail: Mail;
  readonly bound: boolean;
  readonly revision: 'current' | 'earlier';
  readonly owner: OwnerCount;
  readonly uncertain: boolean;
  readonly agrees: boolean;
}

export type ReceivedRelation =
  | 'new' | 'same_payment' | 'confirms_scheduled' | 'user_payment_same' | 'user_payment_differs' | 'other_accepted'
  | 'failed_on_or_before' | 'failed_after';
export type ReceivedMatch = 'equal' | 'in_range_on' | 'in_range_off' | 'below' | 'above' | 'out_of_range' | 'no_basis';

export interface ReceivedFacts extends CommonFacts {
  readonly role: 'received';
  readonly relation: ReceivedRelation;
  readonly source: Source;
  readonly paid: boolean;
  readonly match: ReceivedMatch;
  readonly history: boolean;
  readonly demoted: boolean;
}

export interface ScheduledFacts extends CommonFacts {
  readonly role: 'scheduled';
  readonly relation: 'new' | 'same_payment';
  readonly source: Source;
  readonly templateBinding: boolean;
  readonly stampFresh: boolean;
  readonly money: 'equal' | 'in_range' | 'below' | 'above' | 'no_basis';
  readonly current: boolean;
}

export interface StatementFacts extends CommonFacts {
  readonly role: 'statement';
  readonly templateBinding: boolean;
  readonly stampFresh: boolean;
  readonly amount: 'none' | 'generic' | 'qualifying' | 'qualifying_zero';
}

export interface CorrectionFacts extends CommonFacts {
  readonly role: 'failed' | 'returned' | 'cancelled';
  readonly probation: boolean;
  /** `same_email`: the payment this email also schedules (cycle 3, P1). */
  readonly link: 'one' | 'several' | 'none' | 'same_email';
  readonly cycle: 'open' | 'closed';
  readonly coverage: 'covered' | 'uncovered';
  readonly target: 'scheduled_or_assumed' | 'accepted';
  readonly dateKnown: boolean;
  /** The tied payment has already failed or been cancelled (03: "Failed and cancelled are final"). */
  readonly ended: boolean;
}

export interface PastDueFacts extends CommonFacts {
  readonly role: 'past_due';
  readonly probation: boolean;
  readonly cycle: 'open' | 'closed';
  readonly contradicts: boolean;
  /** The statement's date can be read (a statement or sent date); a due date cannot stand for it (cycles 5, 6). */
  readonly dateKnown: boolean;
  /**
   * The cycle holds a counted payment (the user's or email's), which the statement's date would place before or after
   * it; with no such payment the date decides nothing about contradiction (cycle 6).
   */
  readonly paymentsHeld: boolean;
}

export interface CreditFacts extends CommonFacts {
  readonly role: 'credit';
  readonly matchesPayment: boolean;
}

export interface OtherFacts extends CommonFacts {
  readonly role: 'other';
}

/** The settlement-end row (03 "Autopay"); S4 drives it, S3 decides it. */
export interface SettlementEndFacts {
  readonly trigger: 'settlement_end';
  readonly setting: boolean;
  readonly checkCovers: boolean;
  readonly failureClaim: boolean;
  readonly stampOk: boolean;
  readonly uncertain: boolean;
}

export type ClaimFacts =
  | ReceivedFacts | ScheduledFacts | StatementFacts | CorrectionFacts | PastDueFacts | CreditFacts | OtherFacts;

export type OutcomeFacts = ClaimFacts | SettlementEndFacts;

export type Role = ClaimFacts['role'];

const B = [false, true] as const;

/** Every value of every common dimension. */
export const COMMON_DOMAINS = {
  trust: ['verified_accepted', 'verified_unaccepted', 'unverified', 'mismatch', 'key_unavailable', 'dup_header'],
  mail: ['inbox', 'spam', 'trash', 'set_aside', 'copy'],
  bound: B,
  revision: ['current', 'earlier'],
  owner: ['one', 'early', 'several', 'none'],
  uncertain: B,
  agrees: B,
} as const;

const SOURCES = ['label', 'template_fresh', 'template_stale', 'other_template', 'generic'] as const;

/** Every value of each role's own dimensions (S3 notes, section 2). */
export const ROLE_DOMAINS = {
  received: {
    relation: ['new', 'same_payment', 'confirms_scheduled', 'user_payment_same', 'user_payment_differs', 'other_accepted', 'failed_on_or_before', 'failed_after'],
    source: SOURCES,
    paid: B,
    match: ['equal', 'in_range_on', 'in_range_off', 'below', 'above', 'out_of_range', 'no_basis'],
    history: B,
    demoted: B,
  },
  scheduled: {
    relation: ['new', 'same_payment'],
    source: SOURCES,
    templateBinding: B,
    stampFresh: B,
    money: ['equal', 'in_range', 'below', 'above', 'no_basis'],
    current: B,
  },
  statement: {
    templateBinding: B,
    stampFresh: B,
    amount: ['none', 'generic', 'qualifying', 'qualifying_zero'],
  },
  failed: {
    probation: B, link: ['one', 'several', 'none', 'same_email'], cycle: ['open', 'closed'], coverage: ['covered', 'uncovered'],
    target: ['scheduled_or_assumed', 'accepted'], dateKnown: B, ended: B,
  },
  returned: {
    probation: B, link: ['one', 'several', 'none', 'same_email'], cycle: ['open', 'closed'], coverage: ['covered', 'uncovered'],
    target: ['scheduled_or_assumed', 'accepted'], dateKnown: B, ended: B,
  },
  cancelled: {
    probation: B, link: ['one', 'several', 'none', 'same_email'], cycle: ['open', 'closed'], coverage: ['covered', 'uncovered'],
    target: ['scheduled_or_assumed', 'accepted'], dateKnown: B, ended: B,
  },
  past_due: { probation: B, cycle: ['open', 'closed'], contradicts: B, dateKnown: B, paymentsHeld: B },
  credit: { matchesPayment: B },
  other: {},
} as const;

export const SETTLEMENT_END_DOMAINS = {
  setting: B, checkCovers: B, failureClaim: B, stampOk: B, uncertain: B,
} as const;

export const ROLES = Object.keys(ROLE_DOMAINS) as Role[];

/** The correction kinds of 03 rules 5 and 6. */
export const CORRECTION_ROLES: readonly Role[] = ['failed', 'returned', 'cancelled', 'past_due'];

export function isCorrectionRole(role: Role): role is 'failed' | 'returned' | 'cancelled' | 'past_due' {
  return role === 'failed' || role === 'returned' || role === 'cancelled' || role === 'past_due';
}

/**
 * Checks a stored facts value against the domains (S3 notes, item 20): every field of its variant present
 * with a value from its domain, and no other field. Returns the value typed, or null when it does not fit.
 */
export function checkFacts(value: unknown): OutcomeFacts | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  let domains: Record<string, readonly unknown[]>;
  if (v.trigger === 'settlement_end') {
    domains = { trigger: ['settlement_end'], ...SETTLEMENT_END_DOMAINS };
  } else if (v.trigger === 'claim' && typeof v.role === 'string' && Object.prototype.hasOwnProperty.call(ROLE_DOMAINS, v.role)) {
    domains = { trigger: ['claim'], role: [v.role], ...COMMON_DOMAINS, ...ROLE_DOMAINS[v.role as Role] };
  } else {
    return null;
  }
  const keys = Object.keys(v);
  if (keys.length !== Object.keys(domains).length) return null;
  for (const k of keys) {
    const domain = domains[k];
    if (domain === undefined || !domain.includes(v[k])) return null;
  }
  return value as OutcomeFacts;
}
