# S-14-C18 independent hand calculation

The October 1 statement applies to the October 15 occurrence. Its two figures answer different questions. October owes 10000 cents on the statement. The explicit zero past due supplies dated evidence for August and September. Of those two, September alone qualifies for a new statement closure.

## Decision and proposal

The observation is in the inbox, with no copy or set-aside. The active account and current active binding admit the single verified interpretation. The accepted signer is `acmepower.example` with selector `s1`. The claim's effective date is explicitly a statement date, 2026-10-01. The first listed due date on or after it is 2026-10-15. The send and observation times do not select another cycle or date.

There is one proposal for `obs-1` (`acct-1`, message `msg-1`), event index 0, subject event key `0:statement`, binding `bnd-A1` revision 1, bill `bill-A`, own occurrence `bill-A@2026-10-15`. Rule 27, `R7.statement`, gives outcome `statement`, role `statement`, result `applied`. The zero is an amount in this claim. There is no second event or independent past-due proposal.

The Auto-eligible template is `t-acme`. Both amounts are USD template amounts with digest `D1`, matching the Auto basis. The two qualified locators are `loc-due` for 10000 due and `loc-pastdue` for 0 past due. Stamp sequence 7 is fresh, text agrees, and the own candidate is certain. The lack of a binding-level amount locator does not remove the template locators. The bill's card target is `none`. Both earlier due dates are strictly before October 1. Neither earlier cycle has a previous dated assertion to compare.

## Changes in working order

This is an ordered application of the changes, using the fixture's notation. Independent writes can commute. The inputs specify the eligibility and arithmetic dependencies but do not prescribe a unique array serialization across occurrences.

| Step | Proposed change | Derivation |
| --- | --- | --- |
| 1 | `apply_statement{bill-A@2026-10-15; 2026-10-01; expected=10000}` | Set October's statement metadata and open its window on October 1. No amount has meaning minimum due. |
| 2 | `set_balance_assertion{bill-A@2026-10-15; 10000; 2026-10-01}` | The own-cycle dated due figure is positive, with no older or equal-date figure to resolve. The zero applies to past due. |
| 3 | `update_binding{bnd-A1; statementSeen=true}` | The admitted binding previously had `statementSeen=false`. |
| 4 | `set_balance_assertion{bill-A@2026-08-07; 0; 2026-10-01}` | August is already payment-settled with a counted payment. It qualifies only for retained evidence. |
| 5 | `set_balance_assertion{bill-A@2026-09-07; 0; 2026-10-01}` | September is an eligible earlier open cycle. Its hypothetical unclosed remaining is zero. Retain the dated zero. |
| 6 | `set_closure{bill-A@2026-09-07; settled_per_statement}` | The September hypothetical calculation permits the existing closure. There is no settled amount or paid date attached. |
| 7 | `end_hold{bill-A@2026-09-07}` | The existing close/end-hold path leaves September without a hold. No hold was present on input. |

Card effects and monitoring effects are both empty. There is no payment creation, payment link, host paid mark, closure clearing, or timed work. The hypothetical zero calculation is a decision step, not an additional persisted mutation.

## Balances, evidence and spending

All amounts below are whole USD cents. The host owed amount is 10000 for each row. Statements and closures contribute zero counted spending.

| Occurrence | Before, remaining | Retained balance at 2026-10-01 | After, combined remaining | After, combined settled | Closure | Counted spending |
| --- | ---: | ---: | ---: | --- | --- | ---: |
| bill-A@2026-08-07 | 0 | 0 | 0 | true | absent | 10000 |
| bill-A@2026-09-07 | 10000 | 0 | 0 | true | settled_per_statement | 0 |
| bill-A@2026-10-15 | 10000 | 10000 | 10000 | false | absent | 0 |

**August.** Before the statement, 10000 owed less the one accepted, unflagged 10000 payment gives zero. The host is settled, uncanceled, and free of email closures and redactions. No stored CycleState is necessary for this eligibility test. Applying the evidence creates the August cycle's dated balance basis, with amount 0 resting on October 1. The August 5 payment predates that date, so the later-payment subtraction is 0. The return add-back is also 0. Remaining is `max(0, 0 − 0 + 0) = 0`. The original payment still counts 10000 in spending. August acquires neither statement ownership metadata nor closure authority, paid mark, hold action or settlement amount from this observation.

**September.** Its original open result is `10000 − 0 = 10000`. On a throwaway unclosed state the October 1 zero includes all earlier activity. With no counted payments, no later payments and no returns, hypothetical remaining is `max(0, 0 − 0 + 0) = 0`. The September CycleState therefore carries both the zero as of October 1 and the closure `settled_per_statement`. The closure determines the final zero. The closure provides no evidence of a payment amount or payment date. The outside bank bill pay supplies no transaction, attempt, allocation or spending. September has no own statement metadata from this call. Its ordinary no-statement opening date, if displayed, is August 17, the later of August 6 (day after the August paid mark) and August 17 (September 7 less 21 days).

**October.** The October CycleState records its own October 1 statement date, expected 10000, and stated due balance of 10000 as of that date. Its verified statement sets the opening date directly. The due date stays October 15. With no counted payments or returns, remaining is `max(0, 10000 − 0 + 0) = 10000`. It is open with zero spending. Zero past due does not reduce the October due figure. No minimum due, closure, hold or settlement amount arises.

Across the three rows, remaining falls from 20000 to 10000 cents. Counted spending remains 10000 cents ($100.00), all from `p-aug`. Two occurrences are now combined-settled. The host payment lists are still `[p-aug]`, `[]`, `[]`, and the sole bill-level `lastPaid` remains 10000 effective August 5. The host snapshots still say settled/open/open with raw remaining 0/10000/10000. September's email-side closure explains its different combined state. Attempts, allocations, pending records and overlays remain empty. The statement changes the binding's seen flag and supplies no change to its Auto basis. The claim/verdict and proposal inputs, including the admitted revision and signer, are the replay evidence.

## Boundaries and unspecified details

An equal-date, equal-figure reread is idempotent. An older figure cannot displace newer evidence and a conflicting equal-date figure falls under T-X15, subject to the stated nothing-due lifting exception. If the September hypothetical arithmetic had left a positive remainder, only the zero would be retained and no closure or hold end would follow. There is no return here. A canceled, redacted, user-skipped or already statement-closed earlier cycle does not gain August's evidence-only permission. Missing statement date, unqualified zero or a statement-balance card target cannot substitute for the qualified dated zero on that path. The earlier-open card treatment applies only under its existing conditions. No extra probation or earlier-cycle certainty test is required.

The fixture supplies all facts needed for the three financial results. It does not give store-assigned post-commit revisions, generated record wrappers, or an implementation-specific total ordering for independent writes. No July occurrence or paid mark is supplied for an exact August fallback window if a previous paid mark would move that window. Nothing in the October decision depends on it.
