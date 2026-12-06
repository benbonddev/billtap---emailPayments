# C18 Slice 2, adjudication 1: the fallback amount under canonical order

Finding: the Slice 2 blind review's P2, "Sorting amounts by meaning name makes "balance" the preferred fallback, so a
scheduled notice holds the account balance" (`build/C18-S2-REVIEW.md`; supplied verbatim as `/tmp/c18adj2/finding.md`).
Design: `items/FEAT-001-S3/fix-C18/08_HANDOFF.md`, Slice 2 (C3). Code: commit `7fede55` (the slice's code is `d9f8ca0`;
`7fede55` adds tests and one comment).

## Verdict: the design is wrong

The code does what the handoff says. The handoff's rule is what produces the defect. The implementer cannot repair
this without leaving the handoff, so the design must be reopened before Slice 2 goes on.

## Evidence

### 1. The behaviour is real (demonstrated; high confidence)

I re-ran the finding's probe myself. The engine sources of `7fede55` and of the parent of the slice (`8dd04d1`) were
exported with `git archive` into scratch directories, and a throwaway jest case was run in each. The probe: a $100 bill,
an open Nov 15 cycle, and a verified scheduled notice dated Nov 10 carrying no `scheduled` amount.

| Amounts supplied | `8dd04d1` (before Slice 2) | `7fede55` (Slice 2) |
| --- | --- | --- |
| `[due 10000, balance 50000]` | pending: `create_attempt` 10000, `allocate` 10000, `set_hold` | notice: `create_attempt` 50000, `allocate` 50000, no hold |
| `[balance 50000, due 10000]` | notice: `create_attempt` 50000, `allocate` 50000 | notice: `create_attempt` 50000, `allocate` 50000, no hold |
| `[due 10000, minimum_due 2500]` (control) | pending, 10000, hold | pending, 10000, hold |

Slice 2 removes the order dependence, as it was meant to. It does so by always taking the balance. A verified notice
now records and allocates a $500 scheduled payment against a $100 cycle, and the reminder is not held.

### 2. The code follows the handoff exactly (built = specified)

- Amounts are keyed by `meaning`: the handoff, Seams, "Canonical order" (08_HANDOFF.md:303, "amounts by `meaning`").
  The code: `canonical.ts:44-49`, `canonicalClaim`.
- `anyAmount`: "unchanged in rule, over canonical order" (08_HANDOFF.md:316). The code: `relate.ts:169-172`, the first
  usable amount in canonical order.
- `claimAmount` ends with "then `anyAmount`" (08_HANDOFF.md:319). The code: `relate.ts:199`.

The fallback's preference among meanings is therefore plain text order of the meaning names: balance, credit, due,
minimum_due, paid, past_due, scheduled, statement_balance. This follows directly from two rules the handoff states.
It is not an implementation slip, so "the design holds" (triage as usual, inside the design) does not apply.

### 3. Why it is the design that is wrong, not merely incomplete

- **It contradicts C3's own aim.** Scope (08_HANDOFF.md:49) says C3 means "readers that choose say what they prefer".
  `anyAmount` chooses among meanings but states no preference. Its choice comes from the spelling of the meaning names.
- **The design names this exact hazard as a wrong repair, then builds it in for the fallback.** Slice 2's acceptance
  (08_HANDOFF.md:693-694) lists "sorting amounts by meaning text alone" as a wrong repair. Its cover, C18-3b and
  `claimAmount`, protects only readers whose own meaning is present. Every reader that falls back still sorts by
  meaning text alone.
- **Its impact analysis misclassifies the readers that move money.** 08_HANDOFF.md:593-596 marks `scheduledFacts`,
  `scheduledChanges`, `resolveScheduled` and `resolveCredit` as **holds** because they "name a meaning". Each of them
  falls back to `anyAmount` when its meaning is missing: `decide.ts:334`, `decide.ts:891`, `owner.ts:557`,
  `owner.ts:705`, and also `owner.ts:283` (`namesScheduled`). The "holds" disposition is therefore unsupported for
  exactly the inputs this finding concerns.
- **The resulting rule is not listed for the owner.** B2 (08_HANDOFF.md:234-241) lists C3's choices that no spec
  states, such as a minimum-due card target preferring the statement balance, or a receipt's card showing its paid
  amount. It does not list a fallback preference among meanings. Under CLAUDE.md ("Do not present an assumption or a
  proposed rule ... as an established contract"), "unchanged in rule" presents a new, unreasoned preference as if
  nothing had changed.
- **The chosen preference runs against the product intent.** The specs give no fallback order, but they do give
  direction:
  - 02 "Field meaning" (02:237): every amount keeps its meaning, and an email showing only an amount due or a balance
    "yields no payment" for a receipt.
  - Principle 4: evidence that changes a payment must be sound.
  - Principle 7: "Asking beats being wrong".
  - 03 "Enough money" (03:82): the hold compares "the amount the reminder is for".

  A rule that turns an account balance into a scheduled payment's amount, which is then created and allocated,
  conflicts with all four. The parent commit's order-dependent behaviour was also a defect, but for `[due, balance]`
  it did not produce this result. The design makes the worst choice uniform.
- **The design's checks cannot see it.** C18-3a's "no difference on existing inputs" (08_HANDOFF.md:443) and the Slice
  2 risk checkpoint (08_HANDOFF.md:853) only compare orders. The tests `7fede55` adds (`reviewCycle18.test.ts`,
  "claims with no amount of their own meaning") also assert only that the order does not matter. They deliberately
  leave the chosen amount open for this adjudication. No case in the design asserts which amount a fallback should
  read.

## Gaps and confidence

- **Reachability (gap; medium confidence on severity).** The claim extractor is unbuilt (S3's seam), so how often a
  scheduled notice or credit arrives with no amount of its own meaning and two or more other amounts is unknown.
  05:33 says mixed-content emails show balances and amounts due beside the event, so the input is plausible. The
  engine accepts it today.
- **Partly pre-existing.** Falling back to an amount of another meaning at all predates Slice 2 (see the parent
  commit's `[balance, due]` row). What Slice 2's design adds is fixing the balance as the choice for every order.
- **Readers I did not probe.** `receivedFacts` (`decide.ts:315`, `paid ?? anyAmount`) and `autoChanges`
  (`decide.ts:775`) also fall back. I did not probe their effect. The reopened design should classify them with the
  others.

## What the reopened design must settle (scope, not a prescribed answer)

- For each reader that falls back, either:
  - an explicit, reasoned preference among meanings, or
  - no fallback where the amount creates, allocates, reschedules or holds money. In that case the claim reads as
    having no amount, and the existing no-amount paths apply (ask or notice).
- The rule is recorded as a proposed rule in B2 for the owner.
- Keep, or explicitly rule on, NOTES:75-76 as pinned by C18-3l: a receipt with only an amount due shows that amount on
  its card.
- Correct the impact entry at 08_HANDOFF.md:593-596.
- Add regression cases asserting the expected amount and outcome, derived from the specs and not from the code:
  - the finding's probe, in both orders;
  - a credit without a `credit` amount;
  - a failure, return or cancellation without `paid` or `scheduled`.
- Settle whether C18-3a's "no difference" claim should be extended with a reachability check over fallback inputs.
