# Code review 3 of repair 4

Transcribed verbatim by the coordinator (D-010) from the reviewer. The export's `3274d8d` is the src of f0685cc, its parent `c010a1a` the src of 2c2174b.

# Review of rv3 (`3274d8d`, compared with its parent `c010a1a`)

**Verdict: two regressions. Fix F1 before this lands.** Both let one verified email record a payment as paid when the same email says it was returned. The parent commit kept the receipt as evidence in every such case I ran. The new tests assert both outcomes, so the green suite does not catch them.

I did not open the rulings the tests cite (RULING-C18-R4-C, S-82). If a ruling knowingly accepts these outcomes, treat both findings as challenges to that ruling.

## Remediation workstreams

2 findings -> 1 recommended fix plan.

| Workstream | Findings | Why this batch | Fix-plan lane | Implementation lane | Wait condition |
|---|---|---|---|---|---|
| A: what a receipt may do when a return in the same email reaches it only by the later end | F1, F2 | Both come from `actedOn` in `owner.ts` and share the S-82 test tables | Plan now | Wave 1, one sequential change | Confirm whether the cited rulings intend the asserted figures |

Use one fix plan and one implementer. Nothing here can usefully run in parallel.

## Detailed findings

### Workstream A

**[F1][P1][regression] A return beside a same-day, same-amount scheduled payment is dropped silently, and the returned payment is recorded as paid**

**Impact:** The cycle closes as paid, and the return raises no alert, card or effect. That is the false "paid" principle 7 warns about, with no signal to the user.

**Reproduction:** One verified email, with October owing $100 and November's statement dated Oct 12:
- $100 received Oct 8
- $100 returned Oct 25
- $100 scheduled Oct 25, with no IDs

| Commit or packaging | Receipt | Return | October |
|---|---|---|---|
| Parent, one email | `R9.kept_as_evidence` | `R6.same_email` | $100 owed |
| Candidate, one email | `R9.auto` | `R6.same_email`, no effects | $0 owed, settled |
| Candidate, receipt first, then return and notice | `R9.auto` | `R6.failed.reopen` | $100 owed |
| Candidate, return and notice first, then receipt | `R9.kept_as_evidence` | `R6.same_email` | $100 owed |

- The result therefore depends on how the mail is packaged.
- Every index order of the one-email case gives the same result.
- A `failed` claim in place of the return behaves the same way. That reading is more ambiguous, because a scheduled payment can fail.
- If the scheduled date is Oct 26 instead, the receipt is kept.

**Classification:** `regression`. The parent's `actedOn` had no scheduled-claim exclusion, and I ran the same input on both commits.

**Evidence:**
- `src/engine/owner.ts:138` removes the return from `acted` when `namesScheduled` matches on amount and date alone.
- `owner.ts:379-384` and `546-551` then test the receipt against the ordinary end (Oct 22), so nothing ties it.
- `owner.ts:770-772` still ties the return to the scheduled claim, so `R6.same_email` silences it.
- The same file says at line 725 that money that never went out cannot come back.
- `src/engine/__tests__/reviewCycle18.test.ts:4610` and `4617-4618` (`21-returned-noid`) assert the wrong figure. Case `22-retry-noid` in the same file reads the same two claims as a return and its retry, and reopens the cycle.

**Fix:** For a `returned` claim, apply the exclusion only when both claims carry a schedule ID or both carry a confirmation number. I tried this in a scratch copy: 1103 of 1104 engine tests passed, and only `21-returned-noid` failed. For a `failed` claim matched by amount and date only, ask instead of using Auto.

**Confidence:** high on behavior; medium on how often such emails occur.

**[F2][P2][regression] Any third receipt or correction in the email turns a returned payment into an Auto payment**

**Impact:** The returned $100 settles October. The user does get a `payment_failed` alert, but it is on November, while October shows paid. I rated this P2 because of that alert. It also needs a return past the ordinary end but within the correction end.

**Reproduction:** One verified email, with November's statement dated Oct 20: $100 received Oct 10, $100 returned Oct 25, plus either extra claim below.

| Extra claim | Parent | Candidate |
|---|---|---|
| Unrelated $40 cancellation | receipt kept, $100 owed | `R9.auto`, $0 owed; return alerts on November |
| Second receipt showing only an amount due | receipt kept, $100 owed | `R9.auto`, $0 owed; return alerts on November |

- Without the extra claim, the candidate keeps the receipt.
- With the receipt email read first and the return in a later email, the candidate reopens October correctly.
- Two $100 receipts (Oct 1 and Oct 8) with one Oct 25 return, under an Oct 12 statement, also give one Auto payment.

**Classification:** `regression`. The parent had no lone-pair gate, and I ran the same inputs on both commits. The tests label rows `14-due@10-25` and `15` "X42, present behavior", but the parent does not behave that way.

**Evidence:**
- `src/engine/owner.ts:129` returns an empty `acted` set unless `lonePair` holds.
- That one set controls two decisions: whether the return's alert may be dropped (`owner.ts:772`), and whether the return reaches the receipt (`owner.ts:381`, `550`). The gate's stated reason, not hiding a third claim behind a dropped alert, covers only the first.
- `reviewCycle18.test.ts:4432` and `4440` assert the Auto outcome. Rows `02@10-23` and `02@10-25` do the same for two receipts.

**Fix:** Keep the lone-pair gate for dropping the alert. On the receipt side, when a return the engine acts on reaches the receipt by the correction end but there is no lone pair, ask or keep the receipt; never use Auto. I did not prototype this.

**Confidence:** high on behavior; medium on severity.

## Checked, no defect found

- **Failed signatures (`signatureFailed`, `R9.kept_as_evidence`, the new receipt card):** a receipt tied to a known return now asks, which fits 05 MN-45. Unsigned receipts are still kept. The new `failed_on_or_before` card is reached only when the signature failed.
- **Replay and `ownerInputOf`:** `decide`, later claims and `replay` build the same owner input. 2,500 random emails were decided, stored, decoded and replayed on each commit with no error or mismatch.
- **`refineUnit`:** recomputing `acted` in the current state is consistent with an email's own statement moving the tie.
- **`relate.ts`:** comments only, and they match the code.

## Validation

- Candidate engine suite: 27 suites, 1104 tests, all pass. The source and test type checks are clean.
- I ran only `src/engine` tests, not the rest of the repository.
- Probes ran in scratch copies, now deleted. `/home/claude/rv3` is unchanged.

## Open assumptions and residual risk

- A ruling that intends these figures could change the disposition of F1 or F2, but not the observed behavior or the provenance.
- My random emails rarely produced a same-day retry, so F1 rests on the direct reproduction, not on the fuzz run.
- Minor test gap: `reviewCycle18.test.ts:4300` was loosened from `toThrow('repeated_key')` to `toThrow()`, so any error now passes. The same claim shape still throws `repeated_key`, so the stricter check can be restored.

# Coordinator's facts for the adjudicator

Run on four trees (F1 with `returned` and with `failed`; F2 with the $40 cancellation and with the due-only receipt). At f91b06b, before any of this fix, and at baa5d7c, each gives the candidate's result: the receipt is recorded and October owes 0. At 2c2174b, the unreleased form between them, the receipt is kept and October owes 10000.
