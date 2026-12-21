# S-76 supplement inputs — earlier open states and readable statement dates

Every record is synthetic. These are independent input cases, with no expected answers. Original `S-76.inputs.md` is immutable. Each reference below incorporates the original complete base, absence defaults, qualification, host facts, representation H, clock/freshness conventions and replay instructions, except for the exact substitutions listed here. No implementation or previous expected answer supplied any input.

## Governing passages supplied with the inputs

`../scenario-in/C18-S4.md`, C10b:

> Keep the existing own-cycle C9/C10 qualification and hypothetical-zero arithmetic. For
> an earlier cycle, first determine the existing old-open eligibility separately from
> eligibility to retain evidence.

> A dated statement and a target other than statement_balance are required for the
> new evidence path. No missing-date or minimum-only substitute creates zero evidence.

> **Existing open path:** retain the C10 hypothetical-state test before a closure.
> Set zero assertion at the statement date on a throwaway state with no closure and
> compute remaining using the existing combined arithmetic. If remaining is zero,
> close/end-hold under the existing eligibility; otherwise retain zero assertion and
> emit no closure/end-hold. Preserve C9's own-cycle statement metadata and replacement
> logic. Existing earlier-open card conditions remain on this path alone.

> **New evidence-only path:** an earlier occurrence otherwise skipped because its
> combined result is payment-settled can retain zero assertion at this date. Require
> host not canceled, no closedBy, no closedRedacted or openRedacted, settled=true and
> at least one counted payment. This path admits no existing statement/user closure.
> Require the dated evidence to be newer than `balanceRestsOn` when that is present;
> an equal retained zero is an idempotent no-op, while equal-date conflicting figures
> remain T-X15's boundary.

> **Preservation:** older/newer retained evidence, canceled/redacted/user-skipped and
> already statement-closed earlier cycles keep their existing treatment.

> Undated and
> statement_balance-target statements do not gain evidence or settlement on the new
> path. The normal old-open card path still runs where it did before.

`items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`, §4 “Old open cycles”:

> A verified statement carrying an explicit $0.00 past-due amount from an
> Auto-eligible template with a locator ID, under a fresh stamp, closes each earlier open cycle whose due date is
> before the statement date as `settled_per_statement`, with no payment; on a card bill whose target is the
> statement balance it asks instead (`earlier_open` card).

`items/FEAT-001-S3/build/S3-DESIGN-NOTES.md`, A19 (3):

> Only a
> statement or sent date opens a window (`apply_statement.statementDate` optional); a past due dated only by a due
> date reconciles (`R6.past_due.date_unknown`; `PastDueFacts.dateKnown`).

Same file, A20 (1):

> **One rule for a statement's date** (`statementDateOf`): only a statement or sent
> date is the date a statement's balance is as of; a due date never stands for it. A claim dated only by its due date
> opens no window (A19 (3)), writes no balance assertion and settles no earlier cycle.

> An explicit $0.00 past due on such a
> statement asks about each earlier open cycle (`earlier_open`, reason `earlier_open_date_unknown`) instead of
> settling it.

Same file, A27 (1):

> **A cycle's balance
> rests on the newest statement evidence it holds** (`balanceRestsOn`): its own statement's date, its balance
> assertion's, or the statement that settled it. A statement-borne claim older than that, or one whose date can't be
> read, changes nothing about the cycle's balance (`olderThanBalance`; 03 "Arrival order never decides what happened to
> the money"; "A newer statement replaces the assertion").

> Every such claim reads the one test: a past due (it
> contradicts nothing, replacing A24 (3)'s comparison; an undatable past due is still asked about, 03 "Statements"); a
> statement's expected amount, minimum due and "nothing due" closure on its own cycle; and an explicit $0.00 past due's
> settling of, or asking about, each earlier open cycle, each judged by that cycle's own evidence.

Same file, A30 (1):

> A statement's closure is a $0.00 balance as of its date, whatever closed the
> cycle

> a payment returned or cancelled after the $0.00 statement adds its amount back and
> reopens the cycle, one dated on or before it stays in the balance, and one dated only by a later sent time
> reconciles (03 Statement row, "Balance as of the statement"). A closure whose statement gave no readable date can't
> show the failed payment was in its $0.00, so a failure or return tied to one payment there reconciles (E4).

`decisions/DECISIONS.md`, D-014 (adopted proposed rule for this exercise):

> A verified statement with a statement date and an explicit $0.00 amount closes its cycle as "nothing due" (and the
> earlier cycles a $0.00 past due would close, as "settled per statement") only when the cycle owes nothing as of that
> date: read as a $0.00 balance of that date would read it, its remaining amount is zero. Otherwise the statement records
> $0.00 as the cycle's balance as of its date and closes nothing, so a payment that took effect on or before the date and
> failed after it is owed whichever order the statement and the failure are read in. A flagged payment alone does not
> stop a closure.

`context/specs/BillTap-Email-Payment-Detection/03-Decisions-and-scheduling.md`, “Balance as of the statement”:

> From then on, the cycle owes that amount less payments that took effect after the statement date; earlier payments are already in the balance and are never subtracted again, and processing the same statement again changes nothing. When an earlier payment is returned, a return dated after the statement adds its amount back, and one dated on or before it is already in the balance. A return whose email gives only the date it was sent counts as on or before the statement when it was sent then; sent later, its date can't be told, and it goes to Reconcile.

Same spec, Statement outcome:

> an explicit $0.00 from such a locator closes the cycle as nothing due: reminders cancelled, no re-ask, and no miss counted against the binding.

`context/specs/BillTap-Email-Payment-Detection/07-BillTap-App-Integration.md`, “The combined view”:

> A payment in `toCheck` is flagged "Check this payment".

> Accepted payments count. Failed, cancelled and flagged payments stay in history and count for nothing.

> The occurrence is settled when it is $0 and no payment is flagged.

## 1. Earlier-cycle state controls

Use original complete base H with Z20 alone and no return. Z20's own occurrence remains L, uniquely identified by the supplied period Nov01–Nov30 as well as its original candidate facts. Each row resets all records. No row supplies a prior balance assertion except where expressly stated.

| Case | Exact substitutions from original H base |
| --- | --- |
| E-paid | None. |
| E-open | Set h100 intent partial; K host state open and remaining5000. |
| E-open-redacted | Set K openRedacted `{paymentsToCheck:[h100]}`; retain h100 intent settled and K host settled/remaining0. |
| E-canceled | Use E-open, then set K host state canceled; retain remaining5000. |
| E-skipped | Use E-open, then add K closedBy `{reason:skipped,userDecision:skip76supp}`. |
| E-closed-redacted | Use E-open, then set K closedRedacted true. |
| E-statement-closed | Use E-open, then add K closedBy `{reason:settled_per_statement,statementDate:Oct18,decision:older76supp}` and closedAsOf Oct18. |
| E-nothing-due-closed | Use E-open, then add K closedBy `{reason:nothing_due,statementDate:Oct18,decision:older-zero76supp}` and closedAsOf Oct18. |
| E-no-counted | Remove h100; host K owed0/remaining0/state settled; no settledAmount or closure. This is a supplied zero host obligation with no asserted producer history. |
| E-card-open | Use E-open; bill76 is a card with target statement_balance; replace own due8000 with statement_balance8000 at loc-own-balance; add minimum_due2000 at loc-min; retain past_due0. |
| E-card-open-redacted | Apply E-card-open's card/amount substitutions to E-open-redacted instead of E-open. |
| E-card-paid | Apply E-card-open's card/amount substitutions to E-paid instead of E-open. |

## 2. Statement-date controls on each earlier-cycle path

Run every combination of state E-paid, E-open and E-open-redacted from §1 with each statement form below. Z20 alone; no correction claim is supplied. The own occurrence L remains uniquely identified by period Nov01–Nov30. A due date does not displace that supplied own-candidate identity. All amount/template/signer/agreement/certainty facts remain original base facts.

| Statement form | Exact substitutions from Z20 |
| --- | --- |
| T-statement | None: explicit statement date Oct20, dateMeaning statement, qualified loc-statement result. |
| T-sent | Remove explicit statement date and qualified loc-statement result. Claim effective date Oct20, dateMeaning sent; sentAt Oct20T13:00Z, observedAt Oct20T15:00Z. No printed statement date was extracted. |
| T-due-only | Remove explicit statement date and qualified loc-statement result. The claim's only admitted effective date is Nov15 with dateMeaning due. No readable statement or sent date is available to `statementDateOf`; sentAt/observedAt remain Oct20T13:00Z/Oct20T15:00Z as observation metadata. |

Additional independent controls:

| Case | Exact reference and substitutions |
| --- | --- |
| T-sent-newer-basis | E-paid + T-sent, with stored K balanceAsOf `{3000,Oct21}`, h100 paidOn Oct22, bill lastPaid `{10000,Oct22}`; sent/observed/now Oct23 at original times, so claim effective date is Oct23/dateMeaning sent. |
| T-sent-older-basis | E-paid + T-sent, with stored K balanceAsOf `{3000,Oct21}`, h100 paidOn Oct22, bill lastPaid `{10000,Oct22}`; sent/effective date remains Oct20/dateMeaning sent, observed/now Oct23T15:00Z. |
| T-due-existing-basis | E-open + T-due-only, with stored K balanceAsOf `{3000,Oct19}`. |
| T-sent-card-open | E-card-open + T-sent. |
| T-due-card-open | E-card-open + T-due-only. |

## 3. Own-cycle “undated” wording and actual unreadable as-of date

Reference original §4 Q setup and its `undated` row. In every row below q100 is already failed, endedOn Nov02, its whole allocation reversed Nov02T15:00Z, and the stored user_whole_bill settledAmount10000 remains. There is no closure, balance assertion or stored statementDate unless the row expressly adds one. Q host owed/remaining10000/10000/open/no host payments. There is no earlier occurrence and no past_due field. Qualified own due0 is the sole amount. Q is uniquely identified by supplied period Nov01–Nov30. Process just the statement on Nov03T15:00Z, now.device=now.anchored=that time, signed/accepted current fresh stamp issued Nov03T00:00Z, all original qualification intact.

| Case | Exact date substitutions |
| --- | --- |
| Q-statement-after-end | Explicit statement date Nov03/dateMeaning statement, from loc-statement; sent Nov03T13:00Z. |
| Q-sent-after-end | Original §4 `undated`: no explicit statement date or date-locator result; effective date Nov03/dateMeaning sent, sent Nov03T13:00Z. |
| Q-due-only-after-end | No explicit statement date or date-locator result. Effective date Nov15/dateMeaning due; no readable statement or sent date is available to `statementDateOf`. Observation sentAt remains Nov03T13:00Z as metadata. |
| Q-statement-before-end | Explicit statement date Oct28/dateMeaning statement from loc-statement; sent Oct28T13:00Z, observed Nov03T15:00Z. |
| Q-sent-before-end | No explicit statement date or date-locator result; effective date Oct28/dateMeaning sent; sent Oct28T13:00Z, observed Nov03T15:00Z. |
| Q-sent-prior-basis | Q-sent-after-end plus stored Q balanceAsOf `{0,Oct28}`. |
| Q-due-prior-basis | Q-due-only-after-end plus stored Q balanceAsOf `{0,Oct28}`. |

The correction date is the stored failed attempt's endedOn Nov02, never inferred from the statement's sent time. Statement sentAt and correction endedOn remain separate input facts. No newly processed return claim is supplied in §3.

## 4. Wording supplied for adjudication

Original S-76's pinned obligations use the phrase:

> K.dueDate is strictly before explicit statement date S

Its §3 `no-explicit-date` input expressly supplies `dateMeaning sent`, and its §4 `undated` input also expressly supplies `dateMeaning sent`. The date forms in §§2–3 above supply the admitted date meaning and readable-date facts separately. Resolve the cases using the quoted governing passages, and report any actual disagreement among authorities without converting a case label into a date rule.

After each run replay the stored claims and verifier verdicts against the same full input snapshot. Report earlier-cycle and own-cycle effects separately.
