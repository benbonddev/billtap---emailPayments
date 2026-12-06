# GAPS: round p2 (requested at the fold of closer C3)

One question of fact about the code, asked across a whole class. Its subject is the set of acceptance cases below,
quoted verbatim from the design under review (`DESIGN.md`, Contracts, "Cases"); each case names an input and an
observation stated for the engine after the planned change.

## G1. What does the engine at `f91b06bc17197723cd85dcfa5470a7666c38262e`, unchanged, produce for each case's input?

For every case row below (C18-1a to C18-10g), build its stated input against the engine as it is at the revision
(no planned change applied), and report, field by field, what the engine produces for each field the row's
observation names (outcome, rule, owner and its kind, occurrence, cards and their `occurrences`, `options`,
`attempts`, `payments`, proposal `candidates`, changes, facts, the combined view's `remainingCents`, `settled` and
rows, replay results, thrown errors, and the input's state after the call), and whether each such value equals the
row's stated observation. Where a row's input cannot be built against today's code (a function the plan adds, such as
`malformedEvidence` or `claimAmount`, or an input the row leaves underspecified), say so and say what is missing. Where
a row names several orders or variants, report each. The question is what today's code does, not whether the
observation is right.

### Cases

One row per affected or introduced case, grouped by required behavior. "Final consumer" is the engine's returned
value: the `DecisionProposal` (outcome, rule, owner, changes, cards, candidates, facts), the combined view
(`combinedOf`/`combineCycle`: remaining, settled, rows) and `replay`'s result. Nothing outside the engine consumes
them at this revision.

**R1 · lineage (DD-09; 03:161; principle 7) · owner Slice 1**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-1a The review's probe: $100 receipt Oct 26 (Auto), $0.00 statement Oct 28, return Nov 2; a host read lists a successor replacing the key | `displace` lineage → `reallocate` of the reversed allocation + `move_cycle_state` → `cycleFacts`/`combineFacts` on the successor | Before the move the replaced cycle reads remaining 10000, not settled; after applying the plan the successor reads remaining 10000, not settled, with the failed row present |
| C18-1b A replaced key whose only email state is an ended payment (triage 3 probe G1: owed 10000, no expected amount, no balance figure; a $100 email payment Oct 17 returned Oct 19; the user's $40 entry Oct 20 with intent `settled`; a successor replacing the key). The fixture's host read lists the $40 entry on the successor (owed 10000): whether a host carries an entry there is H-03's and unstated (research v1 g5 M13); the case asserts what the engine computes from that read | the gate now admits a key holding any allocation when a successor exists; the moved ended row reaches the settle test | The plan holds one move; the successor reads remaining 6000, not settled, as the replaced cycle did. Derivation: HANDOFF C4a's settle table, "a payment of either side dated on or before P now counts for nothing" (the Oct 17 payment, returned) ends the $40 entry's settle, so BillTap's side is 10000 less the counting $40. Left behind, the ended row would let the entry settle the successor (0, settled: the false "paid") |
| C18-1c Reversed, suspended and merged allocations on the replaced key beside a live one | lineage branch | Every allocation of the key is re-keyed to the successor with its marks unchanged |
| C18-1d No successor, only a reversed allocation (S-64 case e) | gate | The plan is empty (no move, no proposal); the existing S-64 tests pass unchanged |
| C18-1e No successor, a live allocation (S-62) | picker branch | Unchanged: one picker per attempt, `suspend_allocation` on live allocations only |

**R6 and R2 · the last-held allocation (NOTES A29 (3), A30 (3); principle 3) · owner Slice 1**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-2a The review's probe: an ended attempt with two reversed allocations, Oct reversed first, Nov later, in both array orders | `occurrenceOfAttempt`, `cycleFacts` row | The decision's `occurrence` is Nov and the failed row is on Nov, in both orders |
| C18-2b A withdrawn attempt (supplied: a split payment partly displaced, then undone) with a live allocation L on one cycle and a suspended one S on another; both array orders and both id orders (S's `id` above and below L's) | `lastHeldAllocation`, `cycleFacts`' withdrawn row | In every order the withdrawn row (`withdrawnPayments`) is on L's cycle and `occurrenceOfAttempt` names L's cycle (NOTES A29 (3): live if any); today, with S's `id` above L's, the row is on no cycle |
| C18-2c Two allocations of one attempt reversed at one instant, one of them suspended before (a failure reversing a live and a suspended allocation together) | tie by meaning | The one without `suspendedAt` holds the row, in both array orders and both id orders |
| C18-2d seq2: a scheduled payment displaced (suspended), rescheduled (its suspended allocation reversed, a new live one allocated), then confirmed | `needsPlacing`, rows | The payment is a counted row on the new cycle and is not listed as needing placing anywhere |
| C18-2e Negative: a suspended allocation of an accepted payment (DD-09 (1)) | `needsPlacing` | Still listed on each other open occurrence until placed; the existing S-55 and displace tests pass |

**R2 · canonical order (principle 3; 03:21) · owner Slice 2**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-3a Every existing `run()` input of the suite, each supplied array permuted (reversed and one rotation per array, deterministically) | `decide`, `replay` | Equal proposals (outcome, rule, owner, changes, cards, candidates, facts) and equal replays across orders |
| C18-3b A receipt carrying a due and a paid amount, `[due 9999, paid 4000]` and `[paid 4000, due 9999]` | `claimAmount`, `amountFields`, `withSigner` | Both orders: matched as 4000, card amount 4000, recorded locator the paid amount's |
| C18-3c A failure `[balance 20000, paid 10000]` against an accepted $100 payment | `resolveCorrection` via `claimAmount` | Tied to the $100 payment in both orders |
| C18-3d A statement under a minimum-due target with `[due, statement_balance]` and the reverse, no minimum | `statementAmount` | `expected` is the statement balance in both orders; the recorded locator is that amount's |
| C18-3e A credit `[paid X, credit Y]` matching an accepted payment of Y | `claimAmount` | Card amount Y in both orders |
| C18-3f A failed and a returned claim in one interpretation (F 10-12, R 10-14), both supply orders | `unitsOf`, `compareUnits` | The earlier-dated decides first in both orders; the payment's `endedOn` is 10-12 in both |
| C18-3g Two duplicate `current` views of one binding (supplied), both orders; two verified signers, both orders | canonical bindings, signers | Equal proposals and recorded `acceptedSigner` across orders |
| C18-3h `replay` of a stored decision with its `otherEvents` reordered | `replay` canonical events | Replay returns the recorded outcome and rule |
| C18-3i Event indexes 9 and 10; binding revisions 9 and 10 | numeric comparison | Event 9's units decide before event 10's of the same rank; revision order is numeric |
| C18-3m Two `received` events of one email, index 0 dated Oct 6 and index 1 dated Oct 5 (different numbers, one amount), both supply orders | `compareUnits` across events | Index 0's unit is decided first in both orders, whatever the dates (its proposal comes first): the cross-event order stays as built (B2) |
| C18-3j A call of twelve proposals | provisional ids `@N:M` | Each decision replays to its recorded outcome and rule |
| C18-3k A deep-frozen input to `decide`, `replay`, `displace`, `applyChanges` | entry points | No throw; the input is byte-identical after the call; `applyChanges` keeps extra properties of its argument |
| C18-3l Negative: a receipt carrying only a due amount | `claimAmount` fallback | It asks; `paid` is false; the card shows the due amount (NOTES:75-76) |

**R3 · several possible payments (03 "Possible match"; NOTES A23 (1)) · owner Slice 3**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-4a The review's probe: undone `att-w` ($100, Nov 1, no number) and live `att-l` ($100, Nov 4, C123); a verified receipt naming C123 | `resolveReceived` step order | Attaches to `att-l` (same payment); no card about `att-w` |
| C18-4b Undone and live payments both tied by amount and date, no number | step 0 joins the possible matches | R9.ask, `another_payment_email` with `attempts` naming both; owner of kind `owner` on the first's last-held cycle |
| C18-4c Negatives: one live match, no undone payment; a number naming only an undone payment | | Attaches as today; asks about the undone payment as today |
| C18-4d Negative: an undone payment and a user's entry both tied by amount and date, no live attempt | entries are not possible matches here (X8) | Asks about the undone payment alone (`attempts` it, no `payments`), as today |
| C18-5a The review's probe: receipt Nov 10, $100; reported failures Nov 12 and Nov 8 tied to no payment; both supply orders | `resolveReceived` steps 3/3b collect every fitting failure | Equal proposals in both orders: R9.ask, relation `failed_after` (the receipt is after Nov 8, 03:153), a `receipt_after_return` card with no `attempts` (a reported failure has no id a card can name), owner of kind `owner` on the receipt's cycle |
| C18-5b Receipt dated on or before every fitting failure | | Kept as evidence (R9.kept_as_evidence, no card, no change; as today) |
| C18-5c A failed attempt ended Oct 2 and a cancelled one ended Oct 9 sharing the receipt's number; receipt Oct 5; both supply and both id orders | step 1 collects every ended numbered attempt | R9.ask, `failed_after`, `receipt_after_return` with `attempts` naming both, owner of kind `owner` on the first's last-held cycle, in every order |
| C18-5d A failed attempt (effective Oct 1, ended Oct 10) and a reported return dated Oct 3 both fit a receipt of Oct 5 (step 3 by the attempt's date, step 3b by the return's five days); control: the attempt ended Oct 3 instead | the relation reads every fitting failure's date | Both: R9.ask, `failed_after` (the receipt is after one failure, 03:153), owner `existing_attempt` of the failed attempt, card naming it alone; today the first reads kept as evidence |
| C18-5e One email: a return of accepted `a1` ($100, effective Oct 8) dated Oct 10, and a $100 receipt of Oct 12 with no number | the return decides first; the receipt fits `a1` (step 3) and the email's own return (step 3b), one failure | Owner `existing_attempt` `a1` (one collected attempt), R9.ask, `failed_after`, card naming `a1` alone: the same failure counts once |
| C18-6a A credit matching two accepted payments by amount within their watch | `resolveCredit` | Asks naming both |
| C18-6b A credit whose first match by (`effectiveDate`, `id`) has no allocation and a later match is allocated | | Tied to the allocated match, asks |
| C18-6c A credit naming one accepted payment's number while another accepted payment shares its amount | number names alone | Names only the numbered payment |
| C18-6d Negatives: one match; no match | | As today (ask; ignore) |

**R4 · cards list every cycle they name (DD-23) · owner Slice 3**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-7a The review's probe: a failure fitting an email payment on Oct and the user's entry on Nov | reconcile card, `candidates` | `which_payment_failed` lists occurrences [Oct, Nov], `options` for both, proposal `candidates` equal to the owner's options |
| C18-7b `several()` with two interpretations reaching one cycle | | The option and occurrence appear once |
| C18-7c Receipt and credit cards naming attempts or entries on several cycles | `askCard` | `occurrences` is the sorted, de-duplicated union of the unit's cycle and each named payment's cycle |
| C18-7d A payment the host lists under two occurrences named by a correction | `paymentIds` | Listed once, sorted |
| C18-7e Negative: the displacement picker (S-62), whose attempt's last-held allocation is the suspended one on the displaced key | `displace.ts:85-89`, outside C7 | Its `occurrences` and `options` are the open occurrences it offers, never the displaced key; S-62 passes unchanged |

**R5 · one key per decision; refusal (04; C6; DD-47) · owner Slice 2**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-8a The review's probe: two `received` claims ($100, $40) in one interpretation | `malformedEvidence`, `decide`, `replay` | `malformedEvidence` returns one `repeated_key` with `reason: 'malformed_evidence'`; `decide` throws naming it; `replay` of a context holding it throws |
| C18-8b Two events with one `eventIndex` | | One `repeated_event_index` (no `reason`); `decide` throws naming it |
| C18-8c Valid inputs that survive: one kind in two events; one kind in two interpretations of one event; both problems together | | `[]` for the first two; both problems, in order, for the third |

**R7 · a newer statement's figure (03:161; MN-62; D-012, D-013) · owner Slice 4**

Figures worked from 03:161 and MN-62 (`SCOPE.md`, Triage 2, "Newer figure held as of its date" column):

| Case | Path | Acceptance observation |
|---|---|---|
| C18-9a A: paid $100 Oct 26; $0.00 statement Oct 28; returned Nov 2; statement Nov 6, $135 due | C9 (a) or (b) | remaining 13500 |
| C18-9b D: paid $60 Oct 20 and $40 Oct 26; $0.00 statement Oct 28; the $40 returned Nov 2; statement Nov 6, $40 due | | remaining 4000; then the $60 returned Nov 10: remaining 10000 |
| C18-9c E: as A, then paid $100 Nov 4; statement Nov 6, $150 due | | remaining 15000 |
| C18-9d A payment taking effect on or before the newer statement and failing after it | add-back | remaining rises by its amount |
| C18-9e The same statement read again (same date and amount) after a return reopened the cycle | C9 (c) | Nothing changes: the cycle still owes the returned payment |
| C18-9f A stored $0.00 "nothing due" closure of D and a verified statement of D stating $50 due | C9 (d), D-013 | The closure lifts; remaining 5000 as of D |
| C18-9g Negatives: an older statement (`reviewCycle13.test.ts:62-75`); a newer statement that sets no amount; S-42 E and F | | Unchanged: no change, assertion kept, S-42 pass |
| C18-9h Negative: on a card bill, a verified past due dated D stating $80.00 (assertion 8000 as of D), then a statement dated D stating $80.00 due with a $25.00 minimum | C9 (c), a figure another email wrote | The assertion stands (8000 as of D, no new assertion or closure); `expected` 8000 and `minimumDue` 2500 are written, as today (D-013 governs the balance figure only) |

**R8 · the $0.00 statement (D-014) · owner Slice 4**

| Case | Path | Acceptance observation |
|---|---|---|
| C18-10a Q-A: receipt Oct 26 $100; $0.00 statement Oct 28; return Nov 2; both reading orders | C10 own cycle | remaining 10000, not settled, in both orders (statement first: reopen; return first: `set_balance_assertion` $0.00 as of Oct 28, no closure, no `end_hold`) |
| C18-10b The earlier-cycle variant: bill due Oct 15 and Nov 15; $100 paid Oct 10 on Oct; a template statement for Nov dated Oct 20 with an eligible $0.00 past due; return Oct 25; return read first | C10 earlier cycles | Oct is not closed `settled_per_statement`; it records $0.00 as of Oct 20 and reads remaining 10000 |
| C18-10c A $0.00 statement on a cycle with no ended payment (S-12 A, S-14) | | Closes `nothing_due` as today |
| C18-10d A flagged payment alone (remaining zero, not settled) | the remaining-zero test | Closes |
| C18-10e Negative: an undated $0.00 statement after a return (T-X16) | unchanged | Closes, as today (the outcome named; T-X16 decides) |
| C18-10f Negative: a return dated only by its sent time, read before a dated $0.00 statement (Q-K) | C10 | The statement records $0.00 as of its date and the cycle owes the payment with no question; statement first, the return reconciles (pinned, `reviewCycle16.test.ts:69-72`); the two orders differ (T-X16) |
| C18-10g A cycle closed `nothing_due` as of Oct 10 by an earlier $0.00 statement (stored); a $100 payment of Oct 20 on it; its return dated Oct 28; a $0.00 statement of the cycle dated Oct 25; both reading orders of the return and the statement | C10's own cycle, an older closure present | remaining 10000, not settled, in both orders (03:161: $0.00 as of Oct 25, plus the Oct 20 payment that failed after it). Return first: it is decided covered against the Oct 10 closure, then the statement lifts that closure (`clear_closure`) and records $0.00 as of Oct 25; statement first: it closes (nothing owed as of Oct 25), then the return reopens |
