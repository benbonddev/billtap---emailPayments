// The executable outcome table (05 "Executable outcome table"; handoff S3): every combination of every
// facts variant gets exactly one outcome by first match over OUTCOME_RULES, and that outcome satisfies
// its row of 03's "All of these must hold" table, as an independent oracle (`oracle.ts`, written from
// 03's text by a hand that had not read the rule table), except for combinations a recorded decision
// covers (S3 design notes, section 3 and section 11). An overlap (two matching rules whose 03 rows both
// hold) is reported and must equal the recorded list.

import type { Outcome } from '../../records/records';
import { COMMON_DOMAINS, ROLE_DOMAINS, SETTLEMENT_END_DOMAINS } from '../facts';
import type { ClaimFacts, OutcomeFacts, Role } from '../facts';
import { OUTCOME_RULES, firstMatch } from '../rules';
import { ORACLE } from './oracle';

/** The recorded decisions that let a first-match outcome differ from its 03 row (S3 notes, sections 3 and 11). */
const EXCEPTIONS: readonly { id: string; covers: (f: OutcomeFacts, o: Outcome) => boolean }[] = [
  // E1: a verified receipt tied to a known payment is applied to it as evidence (03 "How emails relate"; SEQ-10, CYC-06, CYC-39).
  // Confirming a scheduled or assumed payment, or the user's entry, needs the Auto row's evidence conditions (A15).
  {
    id: 'E1', covers: (f, o) => {
      if (f.trigger !== 'claim' || f.role !== 'received' || o !== 'auto') return false;
      if (f.relation === 'same_payment') return true;
      const evidence = !f.uncertain && f.agrees && f.paid && (f.source === 'label' || f.source === 'template_fresh') && !f.demoted;
      return (f.relation === 'confirms_scheduled' || f.relation === 'user_payment_same') && evidence;
    },
  },
  // E2: kept as evidence, changing nothing (03 "Watch period"; an unverified receipt about a known payment). Never one
  // whose signature failed (05 MN-45).
  {
    id: 'E2', covers: (f, o) => claimOf(f)?.role === 'received' && claimOf(f)?.trust !== 'mismatch' && o === 'ignore' &&
      (rel(f) === 'failed_on_or_before' || ['same_payment', 'confirms_scheduled', 'user_payment_same', 'user_payment_differs'].includes(rel(f))),
  },
  // E3: no owner is logged and changes nothing (03 "Who owns a claim").
  { id: 'E3', covers: (f, o) => claimOf(f)?.owner === 'none' && o === 'ignore' },
  // E4: a return whose date can't be told against the statement reconciles (03 "Balance as of the statement").
  { id: 'E4', covers: (f, o) => o === 'reconcile' && (f as { dateKnown?: boolean }).dateKnown === false },
  // E5: a cancellation of an accepted payment is its failure; an ambiguous one reconciles (03 "Failed and cancelled are final").
  // A cancellation on a cycle still covered (by other payments or by the closure itself) is Correct whatever it
  // cancelled: the cycle stays closed (code review cycle 3).
  {
    id: 'E5', covers: (f, o) => claimOf(f)?.role === 'cancelled' &&
      ((o === 'reopen' && (f as { target?: string }).target === 'accepted') ||
        (o === 'correct' && (f as { coverage?: string }).coverage === 'covered') ||
        (o === 'reconcile' && (f as { link?: string }).link === 'several')),
  },
  // E7: a credit asks only when verified by its one owner's binding; otherwise rule 4's "otherwise Ignore" (03 rule 4).
  {
    id: 'E7', covers: (f, o) => claimOf(f)?.role === 'credit' && o === 'ignore' &&
      (claimOf(f)?.owner !== 'one' || claimOf(f)?.trust !== 'verified_accepted'),
  },
  // E8: a repeated notice of a known scheduled payment is kept as evidence (S3 notes, A1).
  { id: 'E8', covers: (f, o) => claimOf(f)?.role === 'scheduled' && o === 'ignore' && rel(f) === 'same_payment' },
  // E9: disagreeing HTML and plain text, or BillTap's uncertainty, keep an email from Auto and from a hold (02 "One interpretation"; DD-42).
  {
    id: 'E9', covers: (f, o) => {
      const c = claimOf(f);
      return c !== undefined && (!c.agrees || c.uncertain) &&
        ((c.role === 'received' && o === 'ask') || (c.role === 'scheduled' && o === 'notice'));
    },
  },
  // E10: a failure tied to one scheduled or assumed payment follows coverage like any payment (03 "A failure tied to a payment").
  {
    id: 'E10', covers: (f, o) => ['failed', 'returned'].includes(claimOf(f)?.role ?? '') && (o === 'reopen' || o === 'correct') &&
      (f as { target?: string }).target === 'scheduled_or_assumed',
  },
  // E11: a correction several bills could own could belong to more than one payment: Reconcile (03 rule 6).
  { id: 'E11', covers: (f, o) => claimOf(f)?.owner === 'several' && o === 'reconcile' },
  // E12: a returned claim is a failure for Alert (03 rule 6: "any of these on an open cycle: Alert").
  { id: 'E12', covers: (f, o) => claimOf(f)?.role === 'returned' && o === 'alert' },
  // E13: an email no bound binding reads changes nothing (every other row needs a bound sender; 03 "Turn off email checking").
  { id: 'E13', covers: (f, o) => claimOf(f)?.bound === false && o === 'ignore' },
  // E14: an earlier sender only corrects its own payments (03 "An earlier sender").
  { id: 'E14', covers: (f, o) => claimOf(f)?.revision === 'earlier' && o === 'ignore' },
  // E22: a failure or cancellation of the payment the same email schedules records nothing (03 "Still current"; cycle 3).
  { id: 'E22', covers: (f, o) => o === 'ignore' && (f as { link?: string }).link === 'same_email' },
  // E21: a correction tied to a payment that has already failed or been cancelled is kept as evidence (03: "Failed and
  // cancelled are final, and keep the date they took effect"; code review cycle 1).
  { id: 'E21', covers: (f, o) => o === 'ignore' && (f as { ended?: boolean }).ended === true && (f as { link?: string }).link === 'one' },
  // E15: a verified correction no bullet of rule 6 catches is Ignore, not contradicted (03 rule 6 "otherwise").
  {
    id: 'E15', covers: (f, o) => ['failed', 'returned', 'cancelled'].includes(claimOf(f)?.role ?? '') && o === 'ignore' &&
      claimOf(f)?.trust === 'verified_accepted',
  },
  // E16: a verified correction found in spam from a binding on probation gets Review (03 rules 2 then 5).
  { id: 'E16', covers: (f, o) => claimOf(f)?.mail === 'spam' && o === 'review' },
  // E17: a duplicated header is Ignore whatever the claim (03 rule 3).
  { id: 'E17', covers: (f, o) => claimOf(f)?.trust === 'dup_header' && o === 'ignore' },
  // E19: a receipt tied to a failed payment and dated after the failure asks whether it is a new payment (03 "Watch period").
  { id: 'E19', covers: (f, o) => claimOf(f)?.role === 'received' && o === 'ask' && rel(f) === 'failed_after' },
  // E20: a hold rests only on the owner's label or an Auto-eligible template under a fresh stamp (03 "The final owner's rules"; MN-59).
  {
    id: 'E20', covers: (f, o) => claimOf(f)?.role === 'scheduled' && o === 'notice' &&
      !['label', 'template_fresh'].includes((f as { source?: string }).source ?? ''),
  },
  // E18: at settlement's end without the setting or a covering check, the backup Ask fires (03 "Autopay").
  { id: 'E18', covers: (f, o) => f.trigger === 'settlement_end' && o === 'ask' },
];

function claimOf(f: OutcomeFacts): ClaimFacts | undefined {
  return f.trigger === 'claim' ? f : undefined;
}

function rel(f: OutcomeFacts): string {
  return (f as { relation?: string }).relation ?? '';
}

type Dims = readonly (readonly [string, readonly unknown[]])[];

function* combinations(dims: Dims, fixed: Record<string, unknown>): Generator<OutcomeFacts> {
  const f: Record<string, unknown> = { ...fixed };
  const n = dims.length;
  const idx = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) f[dims[i]![0]] = dims[i]![1][0];
  for (;;) {
    yield f as unknown as OutcomeFacts;
    let i = n - 1;
    while (i >= 0) {
      const [key, values] = dims[i]!;
      idx[i]! += 1;
      if (idx[i]! < values.length) {
        f[key] = values[idx[i]!];
        break;
      }
      idx[i] = 0;
      f[key] = values[0];
      i--;
    }
    if (i < 0) return;
  }
}

function variants(): { label: string; dims: Dims; fixed: Record<string, unknown> }[] {
  const out: { label: string; dims: Dims; fixed: Record<string, unknown> }[] = [];
  for (const role of Object.keys(ROLE_DOMAINS) as Role[]) {
    out.push({
      label: role,
      dims: [...Object.entries(COMMON_DOMAINS), ...Object.entries(ROLE_DOMAINS[role])],
      fixed: { trigger: 'claim', role },
    });
  }
  out.push({ label: 'settlement_end', dims: Object.entries(SETTLEMENT_END_DOMAINS), fixed: { trigger: 'settlement_end' } });
  return out;
}

interface Finding {
  readonly facts: OutcomeFacts;
  readonly ruleId: string;
  readonly outcome: Outcome;
}

function describeFacts(f: OutcomeFacts): string {
  return JSON.stringify(f);
}

describe('[logic] the executable outcome table', () => {
  const total = { combinations: 0 };
  const violations = new Map<string, { count: number; example: Finding }>();
  const overlaps = new Map<string, { count: number; example: OutcomeFacts }>();
  const excepted = new Map<string, number>();
  const usedRules = new Set<string>();
  const overlapsUsed = new Set<string>();

  beforeAll(() => {
    for (const v of variants()) {
      for (const f of combinations(v.dims, v.fixed)) {
        total.combinations++;
        const matching = OUTCOME_RULES.filter((r) => r.when(f));
        const first = matching[0];
        if (first === undefined) throw new Error(`no rule matched ${describeFacts(f)}`);
        usedRules.add(first.ruleId);
        if (!ORACLE[first.outcome](f)) {
          const exception = EXCEPTIONS.find((e) => e.covers(f, first.outcome));
          if (exception !== undefined) {
            excepted.set(exception.id, (excepted.get(exception.id) ?? 0) + 1);
          } else {
            const key = `${v.label} → ${first.ruleId}`;
            const seen = violations.get(key);
            if (seen === undefined) violations.set(key, { count: 1, example: { facts: { ...f }, ruleId: first.ruleId, outcome: first.outcome } });
            else seen.count++;
          }
        }
        // An overlap: a later matching rule with another outcome whose 03 row also holds for these facts.
        for (const later of matching.slice(1)) {
          if (later.outcome !== first.outcome && ORACLE[first.outcome](f) && ORACLE[later.outcome](f)) {
            const recorded = RECORDED_OVERLAPS_BY.find((o) => o.covers(first.ruleId, later.ruleId));
            if (recorded !== undefined) {
              overlapsUsed.add(recorded.id);
              continue;
            }
            const key = `${first.ruleId} / ${later.ruleId}`;
            const seen = overlaps.get(key);
            if (seen === undefined) overlaps.set(key, { count: 1, example: { ...f } });
            else seen.count++;
          }
        }
      }
    }
  }, 120_000);

  it('enumerates every combination of every facts variant', () => {
    expect(total.combinations).toBeGreaterThan(3_000_000);
  });

  it('gives every combination exactly one first-match outcome that satisfies its 03 row, or a recorded decision', () => {
    const report = [...violations].map(([k, v]) => `${k} (${v.count}): ${describeFacts(v.example.facts)}`);
    expect(report).toEqual([]);
  });

  it('reports overlaps only where two 03 rows both hold, and they equal the recorded list', () => {
    const report = [...overlaps.keys()].sort();
    expect(report).toEqual(RECORDED_OVERLAPS);
  });

  it('uses every recorded exception and overlap, so none is stale', () => {
    expect(EXCEPTIONS.filter((e) => (excepted.get(e.id) ?? 0) === 0).map((e) => e.id)).toEqual([]);
    expect(RECORDED_OVERLAPS_BY.filter((o) => !overlapsUsed.has(o.id)).map((o) => o.id)).toEqual([]);
  });

  it('reaches every claim rule from some combination', () => {
    const unreached = OUTCOME_RULES.map((r) => r.ruleId).filter((id) => !usedRules.has(id));
    expect(unreached).toEqual([]);
  });

  it('decides the settlement-end row only from settlement-end facts', () => {
    const f: ClaimFacts = {
      trigger: 'claim', role: 'other', trust: 'verified_accepted', mail: 'inbox', bound: true, revision: 'current', owner: 'one',
      uncertain: false, agrees: true,
    };
    expect(firstMatch(f).ruleId.startsWith('RA.')).toBe(false);
  });
});

/** Overlaps 03's rows genuinely have (two rows both holding for one combination), each resolved by 03's order. */
const RECORDED_OVERLAPS_BY: readonly { id: string; covers: (first: string, later: string) => boolean }[] = [
  // 03 rule 1 precedes every row; only Auto's row names "not a copy", and no other row names trash or set aside.
  { id: 'O1', covers: (first) => first.startsWith('R1.') },
  // The Ask row's credit alternative and the Notice row do not say "not from spam" or "not a duplicated header": rules 2 and 3 come first.
  { id: 'O2', covers: (first, later) => first === 'R2.spam' && later === 'R4.credit.ask' },
  { id: 'O3', covers: (first, later) => first === 'R3.duplicated_header' && later === 'R8.notice' },
  // An unverified past-due statement that contradicts nothing holds Review and Ignore: rule 5 comes first.
  { id: 'O4', covers: (first, later) => first === 'R5.review' && later === 'R6.not_contradicted' },
  // A failure that could belong to several payments on an open cycle holds Reconcile and Alert: rule 6's bullets put Reconcile first.
  { id: 'O5', covers: (first, later) => first === 'R6.several' && later === 'R6.open.alert' },
  // The Notice row's "or the stamp is stale" holds on a label binding where Pending's row does too: rule 8 tries Pending first.
  { id: 'O6', covers: (first, later) => first === 'R8.pending' && later === 'R8.notice' },
];
const RECORDED_OVERLAPS: string[] = [];
