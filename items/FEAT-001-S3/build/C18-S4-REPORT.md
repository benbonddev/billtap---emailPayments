# C18 repair Slice 4

## Authority and grounding at first repair 4 entry

Scope is the new repository's pure engine. DF-01 (2026-12-07): The new emailPayments repository has not saved payment-decision records outside repository tests. This fact does not cover the earlier BillTap implementation, its users or data.

The approved design digest in fix-C18/APPROVAL.yaml is SHA-256 3846af334270726113fab6d0ff2883b359a278d411258105719a764ca2dab556. The working DESIGN.md matches. Its state is review-cleared and AUTHORITY.md provides conditional build authorization. The original run baseline is f91b06b. Repair 4 entered at a59f85b645bc1e4f1274459d920df81b61123eee, after independent review cleared candidate b8f1d77. The 942-test, 35-suite repair 3 validation and S6 split-allocation follow-up remain recorded in the original reports. Coordinator changes to scenario and dispatch records during this repair are separate from the implementation.

Pre-edit comparison found that own expected metadata and the dated balance assertion could diverge. Statement code emitted a closure before computing what a zero balance would owe. A paid earlier cycle was bypassed entirely, so the return could subsequently reveal the original host obligation even though the dated zero included the payment. Ordinary correction matching could shorten after the next cycle acquired an earlier statement date. The existing combined view already handled paid-on-or-before, strictly later ends, subsequent counted payments, paired representations and flagged payments. No arithmetic, persisted record or replay format change was necessary.

## Implementation and acceptance

| Cases | Input and observable result |
| --- | --- |
| C18-9a–d, S-75 A–D | With the original transfer effective and end dates in either arrival order, the Nov06 replacement leaves remaining/spending 13500/0, 4500/6000, 15000/10000 and 8500/5000 respectively. The subsequent Nov10/Nov08 ends in B/D produce 10500/0 and 13500/0. Fresh rereads preserve the governing figures 4500 and 8500. |
| C18-9e–h, S-75 E–J | Rereading Oct28 zero leaves 10000 owing after the Nov02 return. An amount 5000 on the same date as the nothing-due closure lifts it and includes the earlier 10000 payment, leaving 5000/10000. G keeps balance date Nov06 while the amountless Nov09 updates only the own window. H keeps 8000@Nov06 with expected 8000 and minimum 2500. The supplied S-42 combined snapshots remain 1500/11000 and 500/12000. |
| C18-10a,c–g, S-76 Q | Q's Oct26 payment ending Nov02 adds 10000 to a retained Oct28 zero. Statement first closes then reopens. Return first retains zero without closure or end_hold. A supplied hold ends only on a successful closure. With no payment or a flagged payment alone, the trial remaining is zero and the ordinary own closure succeeds. A superseded Oct10 statement closure cannot mask the Oct28 host failure. The sent-date-only return's two arrival orders retain their pinned Reconcile vs ended outcomes. |
| C18-10b,o,p, S-76 K and L | Host-only, recorded email with whole-bill basis, existing linked pair, and inferred pair each give one underlying transfer. At Oct23 and Oct25, statement then return and return then delayed statement finish at 10000/0 on 0@Oct20, unsettled with the original transfer ended. L remains at 8000/0 with Oct20 own metadata. The paid-only qualified earlier path emits a single zero assertion, with no K closure, question, event or hold end. |
| C18-10q and S-76 supplement | Exercise strict earlier due, payment and end cutoffs, equal and newer balances, canceled state, closures, skipped and privacy markers, no counted payment, current revision, qualified locator and digest, trust/freshness, agreement, certainty, minimum-only and statement-balance targets. The existing open branch still asks on an unreadable date or statement-balance target when eligible. The additional payment-settled branch always requires actual counted money and a newer readable date. |
| C18-10r, S-77 | Inclusive Oct10 mark and Oct25 union end, Oct09/26 exclusions, later ordinary opening, both nonmonthly roundings, 14/35 bounds, absent bill/K/next and immediate canceled next. Oct25 ends a single underlying H/E/P/I transfer. Two actual 10000 rivals spanning the ordinary and additional range produce Reconcile naming both and retain 5000/20000. An exact ID can select e1 even on Oct26 without an amount, leaving 15000/10000. Conflicting IDs cannot select it. |
| C18-10s, S-77 | The day after a counted Nov01 payment raises the Oct10 mark's end to Nov02, including when K remains unsettled and when the 5000 transfer has two representations. Ending h1 gives 15000/5000 in all three variants, including h2's retained settled intent. Current vs earlier binding, scheduled and ended-scheduled, failed finality, kind and date meanings, credit, hypothetical same-email and reported-failure controls isolate the new endpoint. The corrected host amount/date test checks that neither original operand can make an unwanted match. |

Every case is synthetic. Production changes are listed by file in CHANGE-SET.md. The end is calculated from current read inputs. For Oct10 with a Nov15 monthly next due, the provisional opening is Oct25. The next statement on Oct20 gives an ordinary end Oct24. If the next statement is Nov05 the union ends Nov05. An absent bill, key or next retains the ordinary 35-day fallback. Exact identifiers retain their existing precedence. No extra eligibility was introduced into credit, report, scheduled or earlier-revision watches.

The first line of defense for closure is the existing qualification. For eligible dated zeros a throwaway state contains no dominating closure and a new zero assertion. The proposal uses the combined remaining amount to choose whether to close. The dated evidence addition to a payment-settled earlier occurrence has separate admission criteria. C9 metadata is still written by the ordinary qualified statement path. User skips and financial trust remain governed by their existing rules.

## Independent scenario reconciliation and test corrections

S-75–77 inputs and expected figures are independent of implementation. REVIEW-C18-4.md governs the original comparison. REVIEW-C18-4-SUPPLEMENT.md resolves the original open-redacted, no-explicit-date and own “undated” S-76 language. The original and supplementary packets remain intact. A flagged host transfer makes the original earlier cycle financially open. An eligible zero closes it through the existing old-open branch. The card-target variant asks about K. Redaction still excludes new payment-settled admission. A20's admitted statement and sent dates both confer a readable as-of date, while a due date does not. The supplemental matrix checks K and L separately, including the due-only question and prior basis, Oct20 sent/Oct23 observed against a newer Oct21 basis, Oct23 sent replacing that basis, and the seven own Q rows before/after the Nov02 end. No change to T-X15 equal-date conflicts or wider T-X16 was inferred.

The first candidate's extra printed-statement-date check failed E-paid/T-sent and T-sent-newer-basis. Both failures and the exact pre-correction source are preserved. The old Q result still had 10000 owing, but an additional developer assertion incorrectly required the old settledAmount to survive a qualified own expected write. Spec 03 “Expected amount” and handoff line 609 authorize replacement of that override. The executable checks the new expected, retained zero, original end/reversal and final money. An initial rival/authority test also used the resolver's paymentIds and the event code as an effect kind. FEAT-001 C4, notes §5.17–18, the cleared C7 projection and CardSpec specify card.payments and a monitoring_event whose event is payment_needs_review. The corrected assertions retain both rival identities, the exact medium event and all monetary expectations. Pure inputs carry accepted freshness and binding-template qualification. Invalid stamp/file and unqualified-template rows use the facts furnished by their owning seams. Full installed-file signing and period extraction belong upstream of ClaimView.

## Before and after

A disposable runner exercised the same ten complete observations/sequences on source exports of f91b06b, a59f85b and the candidate. It records actual changes, rules, dated bases, closure, remaining, spending and settlement. Both older runs returned identical traces; candidate changes appear below.

| Synthetic observation | Both earlier revisions | Candidate |
| --- | --- | --- |
| Nov06 13500 after a reopened Oct28 zero | Left 0@Oct28 and 10000/0 owing | Writes 13500@Nov06, 13500/0 owing |
| Fresh Oct28 zero after Nov02 end | Reclosed nothing_due; 0/0 | Preserves open 10000/0, same dated figure |
| Dated own zero at Oct29 after stored Nov02 end | Reclosed; 0/0 | Retains 0@Oct29; open 10000/0 |
| K Oct23, zero then return / return then zero | 15000/0 open / 0/0 closed | Both 10000/0 open on 0@Oct20 |
| K Oct25, zero then return / return then zero | Missed return, 0/10000 settled / 0/0 closed | Both 10000/0 open on 0@Oct20 |
| Isolated M Oct24 / Oct25 / Oct26 | Ends / misses / misses | Ends / ends / misses. Successful corrections yield 15000/0; unchanged outside gives 0/10000. |

The financial probes execute real decide/apply/combined functions, separate from the candidate's assertions. The synthetic regression tests also reconstruct rule, facts and full proposal identity through JSON and the actual Decision record codec. Baseline copies, explicit absences, positive/negative traces and exact binary patches are kept under .work/c18-s4. The originals are independently reconstructible with git show at the two named revisions.

## Preservation challenge and developer validation

The combined candidate S-75–77 run passed all 131 tests. The same final test file on a59f85b passed 79 historical-behavior controls and failed 43 assertions on changed behavior. The nine tests directly calling the new endpoint were excluded from the baseline run. The case-by-case mapping is .work/c18-s4/case-results.tsv.

The separate historical preservation run found a conflict on synthetic S-14. Its Oct01 statement still closes the open September occurrence and sets October's own 10000 expected amount. The earlier August host occurrence is settled by one 10000 transfer on Aug05, with no email CycleState, closure, redaction or prior dated figure. C10b admits this host occurrence for evidence and adds 0@Oct01. S-14's existing hand-worked case explicitly expects August untouched. Its existing test therefore fails on one extra set_balance_assertion. The earlier-open September closure, both spending figures and October statement remain correct. The approved repair handoff's preservation requirement for S-14 and its enumeration of C10b guards were referred to the coordinator before changing any existing expectation or implementation. Neither absence of CycleState nor age of the host transfer is an enumerated C10b exclusion.

## Not performed at first repair 4 handoff

The coordinator owns the official full repeat, checkpoint, fresh blind review and gate disposition. The next Slice 4 review is 1 of 14, with outer S3 at 18 of 31. Design adjudication of the S-14 preservation conflict is pending. No developer Git writes, delegation, external source reads, host integration or real payment data were used.

## C11 addendum — S-14 preservation after adjudication

The independent C11 review at `0d39ef26946f81de022817ab8f2b109625f733e8` cleared the revised design. The freeze at `92065ac72f84a6ff60f836ed02186da366fc4559` carries the matching review and freeze copies, SHA-256 `e6da61753d866af26f6beb5c54936aa24df20047c72e9d63c79094a1c19754bc`. The review-cleared APPROVAL.yaml and DESIGN.md agree on `d658235f7cdb4001717cffe3093d19e4938798be1926fac9ddc817267becb0e4`. The standing mandate conditionally authorizes this build. The entry tree at `27e608b65823e1a2122306a15f5a40392b99ad81` has the same source as the first repair 4 candidate at `2c14f48eaf09eae9b39b6f4dfc52393a62337a0d`.

C18-10t and B7 replace the historical August no-write assertion and the corresponding exact count. The writer's synthetic inputs and hand calculation at 3eceec1, blind calculation at 035a696 and their corrections in REVIEW-C18-S-14-C18.md establish the expected results independently of the implementation. C18-ACCEPTED.md records the accepted comparison at 27e608b. The original fixture, both calculations and the historical S-14 files were preserved.

The revised test runs the existing templateStatement input through decide, then applies its only proposal in memory. It checks the original owner, binding revision, event, rule, result, template digest and signer, the accepted trust, and empty cards and effects. It checks the four complete change payloads as a multiset, allowing independent writes in any order. The binding records statementSeen. Each cycle's applied fields and combined result are checked separately.

| Synthetic occurrence | Stored evidence after application | Remaining / counted spending (cents) | Combined result |
| --- | --- | --- | --- |
| August 7 | New cycle carries only the 0 balance dated October 1. No own statement, closure or hold. | 0 / 10000 | Settled on balance basis. The counted row is the existing August 5 payment p-aug. |
| September 7 | Closure settled_per_statement as of October 1. The trial zero that permitted closure leaves no separate assertion. No hold exists to end. | 0 / 0 | Settled on closure basis. The fallback opening remains August 17. |
| October 15 | Own statement dated October 1 with 10000 expected on statement basis. No separate dated balance, minimum or closure. | 10000 / 0 | Open on expected basis. The window opens October 1. |

The exact change count and applied records exclude any other write, including a no-op hold end. Attempts, allocations, pending and overlays stay empty. The existing synthetic host input remains the source of the sole counted payment. The tested consumer is the pure engine's in-memory state and combined view. Host application and store-assigned revisions are outside this proof.

### Focused developer proof

All commands used locked Jest 29.7.0, `--runInBand` and the shared Node compile cache. The historical and reconciled S-14 filters each ran one test, with the eleven other tests in that file excluded. In the isolated baseline trees, only the test file was overlaid; the production source, Jest/Babel configuration and package lock came from the named commit.

| Run | Observed result |
| --- | --- |
| Historical S-14 on the pre-edit 27e608b tree | Failed. The fourth change was set_balance_assertion. |
| Reconciled S-14 on original run source f91b06b and repair 4 entry a59f85b | Failed on each, at the missing set_balance_assertion. Both older sources return the three historical kinds. |
| Reconciled S-14 on the retained repair 4 production | Passed. The fourth change contains exactly the August zero on October 1. The applied records, payment and combined amounts match the table. |
| Candidate decideStatements, combined (including S-42), reviewCycle13 and reviewCycle16 | 133 of 133 passed in four suites. |
| Candidate reviewCycle18, synthetic S-75–77 including S-76 controls | 131 of 131 selected cases passed. The 198 unselected cases were outside this run. |

The fresh evidence directory `.work/c18-c11-s14/` holds the original run, repair entry, pre-edit and result manifests, exact patch, candidate copies and log for each run. The historical test's extra change and the old sources' missing change were observed at assertions. No production edits were required.

### Not performed in the C11 addendum

Repair 3's renewed C11 proof and repair 4's full review remain pending. The developer performed no full package validation, independent kit review, coordinator return recording, gate disposition, checkpoint or publication. The coordinator owns those steps. Repair 4's next review remains 1 of 14 and outer S3 remains at 18 of 31.
