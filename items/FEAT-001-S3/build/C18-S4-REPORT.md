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

## Repair 4 review entry after C11 repair 3 closure

**Ready for first independent repair 4 review on the source at 2b5c9f41da398091096dde3c6e7f57e5e35cbd2a.** Its source, tests, scripts and validation configuration match baa5d7c9a2d40520cb320217923307745d285579. The third repair closed at round 3 on that source. This entry supersedes the pending repair 3 status above. Repair 4 has used zero of fourteen reviews. Outer S3 remains at 18 of 31.

The C11 clearance at 0d39ef2 and freeze at 92065ac govern this review. The current DESIGN.md, 08_HANDOFF.md and APPROVAL.yaml are byte-identical to that freeze. DESIGN.md SHA-256 is d658235f7cdb4001717cffe3093d19e4938798be1926fac9ddc817267becb0e4. Conditional build authority remains AUTHORITY.md. C18-ACCEPTED.md includes the primary S-75–77 comparison, the separate 33-input S-76 comparison, and the final S-14-C18 comparison. Twenty files covering these inputs, hand workings, independent comparisons, original S-14 and S-42 match the S-14 comparison checkpoint at 27e608b.

| Frozen obligation | Current source and review evidence |
| --- | --- |
| C9, S-75, C18-9a–h | statementChanges writes own qualified metadata separately from the governing dated figure. A newer admitted amount replaces an earlier dated balance. A positive amount lifts a nothing_due closure. An equal-date equal-figure repeat keeps the balance and any later return, while a newer amountless statement can advance its own window date. The Nov 6 replacement probe still gave 13500 remaining, zero counted. Rereading the Oct 28 zero after the return preserved 10000 remaining and emitted only apply_statement. |
| C10 and C10b, S-76, C18-10a–g and 10o–q | zeroStatementChanges calculates remaining on a throwaway cleared-closure/dated-zero state. Closure and any required end of a hold depend on zero remaining. A positive remainder retains the dated zero. The earlier payment-settled path admits only qualified, strictly newer dated evidence on an eligible earlier occurrence with counted money. It emits the zero alone. Existing open, redacted, canceled, already closed, skipped, unreadable-date, statement-balance and minimum-only paths retain their respective bounds. The independent supplement distinguishes a statement’s readable sent date from a due date or an explicitly payment-dated correction. |
| C10a, S-77, C18-10r/s and X27/X32 | resolveCorrection uses the added endpoint only for current-binding failed/returned, payment-dated amount matches on transfers that went out or corrected host entries. correctionWatchEnd takes the later of the ordinary end and the 14–35-day bounded provisional end, raising its opening to the day after the latest counted payment when applicable. Earlier revisions, never-out payments, cancellations, hypothetical same-email receipts, reported failures and credits keep their existing routes. The Oct 23/25 X27 histories in both arrival orders still retained zero at Oct 20 on K and ended with 10000 remaining, zero counted. C18-10r/s also distinguish the added day from ordinary-only and exact-identifier paths, complete rivals and single-count linked pairs. |
| C18-10t, S-14-C18 | The same synthetic observation returned four changes. August retained only the zero dated Oct 1, September closed settled_per_statement as of Oct 1, October stored expected 10000 on the statement basis, and the binding gained statementSeen. September’s trial zero and an October balance assertion are absent. There was no hold end, payment, card or event. Remaining/spending were 0/10000, 0/0 and 10000/0 on August, September and October respectively. The exact payloads, applied records, signer, owner and windows remain asserted. |

The ten original S-75–77 direct probe outputs and the original S-14 direct probe output were byte-identical to the retained first repair 4 outputs on this candidate. The entry-to-candidate discrimination remains as recorded above. No stop condition surfaced from a newly discovered statement balance writer or a conflict between the C9 figure and C10 trial. The existing T-X15 same-date conflict and T-X16 sent-only ordering boundaries remain governed by the frozen handoff.

### Shared source and exact scope

The original repair 4 production paths are src/engine/decide.ts, src/engine/owner.ts and src/engine/relate.ts. The C11 change to the historical S-14 test is the only repair 4 edit in src/engine/__tests__/decideStatements.test.ts. owner.ts and relate.ts are byte-identical to the initial repair 4 candidate at 2c14f48. In decide.ts the source from zeroStatementChanges through the end of the file, including statementChanges, is byte-identical to that candidate. The original S-75–77 test block is also byte-identical. The S-14 test file matches its f3eb17e reconciliation. The intervening repair 3 work changed the shared decision-question producer and reviewCycle18.test.ts, and has been included in the validation and the fresh probes above.

The fresh inventory under .work/c18-r4-reentry separates the original repair 4 patch from a59f85b to 2c14f48 (ba418d7863b9d6a451107521cb7f5b8ee09ede96e9a74ab7dd5ead87bc66c46d), the C11 S-14-only patch (f905ed13f8627c90443cf581aff06d0834d8b13ebacc84d76ed9e02aaaa1849a), and the intervening repair 3 changes on shared paths. The full five-path net source/test patch from a59f85b through this re-entry has SHA-256 9a0da8e6c314e2967c76d35df77805d6d9668e1660c67e49807627fe0ef7d819. The inventory also contains before/after records, exact review-entry patch, file hashes and raw probe comparisons.

### Exit checks at review entry

I verified all 83 entries of the coordinator’s identical C18-C11-F1.before and .after manifests against both the live files and baa5d7c. The manifest SHA-256 is 2d5a453b5c6aa815e467676e75b570ca57a367ed54fc3dd2296890d36dba34b5. The paired eight-file fixture-guard manifests likewise matched at c9b4d0c0b812511c0de3c9fd40373e70780d7117398dede4cbc38c22ea96a11e.

C18-S3-VALIDATION.md and the two corresponding command logs record both TypeScript configurations, the 91-file repository check, 1060 passing tests in 34 suites, 67 fixture guards and the one live repository guard. All 1128 distinct tests in 35 suites passed. The source run explicitly passed combined, reviewCycle13, reviewCycle16, reviewCycle18 and decideStatements, covering the frozen S-42 and statement regressions, S-75–77, S-14-C18 and the other existing scenarios. Those results apply to the source presented for review. The coordinator owns the independent review and its gate, checkpoint and publication. No full suite, reviewer dispatch, gate decision or publication was performed by the developer in this re-entry.
