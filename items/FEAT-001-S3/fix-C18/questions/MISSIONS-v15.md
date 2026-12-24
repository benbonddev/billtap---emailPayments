# How one email's receipts and returns for one bill are related, ordered and shown

The email-payments engine turns one email into several claims (receipts, returns, failures, statements) and decides each against a bill's payments, cycles and stored evidence. These missions document how claims in the same email affect one another, and what the user finally sees and owes, across amounts, confirmation numbers, dates and claim order.

**Root.** `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435`. Discovery is yours: symbols named below are identifiers to search for, not the only places a behavior may live. If a named symbol, value or rule does not exist at this revision, say so and document what does the job instead. Use the commands granted in `CONTEXT.md`, on a disposable copy only.

**Evidence for every mission.** Cite `path:line` with what is there; mark each claim *observed*, *enumerated*, *derived*, *excluded* or *unresolved*; name the tests that pin the behavior; end with a coverage line (directories, globs, searches and registrations read).

## Shared setup (used where a mission says "the shared setup")

- One bill. The October cycle is due Oct 15. November's statement of Oct 20 is already stored.
- One email from the bill's current sender carries all the claims below. All are verified. Say which settings make each claim one the engine acts on automatically, and use those; then say what differs under the other settings.
- **T**: a return of $100, payment date D, no confirmation number.
- **R1**: a $100 paid receipt, payment date Oct 10.
- **R2**: a second receipt, payment date Oct 10 unless a mission varies it.

---

## Group 1: Claims in one email, their fields and their order

### M01 · B contract: receipt and return claims
**Directive.** Document the exact shape of a receipt claim and a return or failure claim, from extraction output to what the decision code receives: every amount field (paid, due, returned or any other), confirmation number, dates, event index and verification verdict. For amounts and confirmation numbers, enumerate each representable state (absent, null, zero, malformed, several candidates, present) and which are accepted. Document every rule that compares two amounts or two confirmation numbers for equality, including normalization and what a missing value compares as.
**Sufficient evidence.** Every field with optionality, meaning, producers and validators; an enumerated list of the receipt shapes a supported input can produce, including a receipt with only a due amount and one with no amount, each with the test or producer showing whether it is supported; each comparison helper with its callers.
**Why it matters.** Relations between claims are computed from these fields, so an absent or unequal value selects a branch.

### M02 · H producer execution model: deciding several claims from one email
**Directive.** Establish how the claims of one email are processed: how they are grouped by bill, sorted and decided, what role the event index and claim kind play in the order, and what each decision can read about claims decided before it, claims not yet decided, and changes already emitted. Trace how a change emitted for one claim (`autoChanges` and any other source of changes) becomes visible to the next claim's decision. State what is atomic and what happens when the same email is processed again.
**Sufficient evidence.** The ordered phases with `path:line`; the exact sort key or its absence; the state carried between claims, field by field; at least one executed example per pair of claim kinds (receipt–receipt, receipt–return, receipt–failure) in both index orders.
**Why it matters.** A claim's result can depend on state produced earlier in the same pass.

### M03 · J other deciders: how claims of one email are counted, paired or grouped
**Directive.** Find every site that counts, filters, pairs or groups sibling claims of the same email for one bill, or that tests whether a sibling claim exists, however it is named. For each, give the exact inclusion test (kind, amount, number, date, verification, acted on or not, attribution to the bill or cycle) and what the result selects.
**Sufficient evidence.** An enumerated list of sites; for each, the treatment of a sibling receipt in every shape listed by M01, whose paid amount equals or differs from the other claims and whose number equals the return's, equals another receipt's, differs, or is absent; whether the sites agree with one another. If no such site exists, the searches that establish that.
**Why it matters.** Which siblings are considered fixes the inputs to every relation between claims in an email.

---

## Group 2: Relating a return or failure to a received payment

### M04 · A path trace: from a return to its result
**Directive.** Trace a return claim, and separately a failure claim, from the start of its decision to its final result (alert, question, ignore, stored evidence or change). Cover `namesReceived`, `R6.same_email`, `R6.open.alert` and every other R6 result. State each condition in the order it is tested, including what is read about receipts in the same email, receipts stored from earlier emails and recorded payments.
**Sufficient evidence.** The full ordered branch list with conditions, rule identifiers and resulting output; for each result, whether the user is told anything and through which output; the default when nothing matches.
**Why it matters.** The branch taken determines whether a return produces a user-visible output.

### M05 · C assumption: date limits between a receipt and a return
**Directive.** Establish every date window that relates a receipt to a later return, failure or correction: its start, end, inclusivity, the length constants, whether the end depends on the claim kind or on cycle or statement dates, and which callers use which window. For the shared setup, compute the end or ends that apply to R1 and give the result of T for D = Oct 23, 24, 25 and 26, with R1 as the only receipt. Where the rule differs at the comparison copy `/home/claude/ep-src` (`baa5d7c9a2d40520cb320217923307745d285579`), document both.
**Sufficient evidence.** Each window definition and all its callers; executed results for the four dates; the tests that pin the boundaries.
**Why it matters.** The date limit decides whether two claims are treated as concerning one payment.

### M06 · A path trace: from a receipt to its result when the email also reports a return or failure
**Directive.** Trace how a receipt is decided when the same email carries a return or failure for the same bill, decided either before or after the receipt. Document each state a receipt can be read as (such as `unrecorded`), what produces that state, and what changes it between the return's decision and the receipt's. Cover the outcome where a receipt is retained as evidence without a payment being recorded. For both the return and the failure kind, state which outputs have already been produced by the time the receipt is decided, and whether the receipt's result can alter, remove or replace them.
**Sufficient evidence.** The ordered path with state before and after each step; the full condition for retaining a receipt as evidence; executed examples for the return kind and the failure kind in both index orders.
**Why it matters.** Two claims about one payment can be read against different states in one pass.

---

## Group 3: Placing a receipt on a payment or cycle

### M07 · A path trace: the ordered stages of receipt placement
**Directive.** In the owner and placement code (`owner.ts` and everything it calls), document every stage a receipt passes through, in order, with its entry condition, return value and the claim fields it needs. Include the stages that use a confirmation number, an amount, a reported failure or return, and the stage reached when none of those apply (`new`, `match: no_basis`). State what each stage does with a receipt that has no paid amount.
**Sufficient evidence.** The ordered stage list with `path:line`; for each stage, which M01-style receipt shapes (paid amount present or absent, due amount present or absent, number present or absent) can enter and leave it; executed results for each combination of those three on an otherwise empty October cycle owing $100.
**Why it matters.** The first stage that returns fixes the receipt's owner, so stage order determines the result.

### M08 · J other deciders: receipts and attempts that share a confirmation number
**Directive.** Document every rule applied when a receipt's confirmation number matches one or more recorded attempts, for equal and unequal amounts and for each attempt state (scheduled, live, recorded, failed, returned, removed). Include `other_accepted`, `another_payment_email` and `separate_payment`. Then find every way an attempt can acquire or change a confirmation number, including `attach_evidence.confirmationNumber` and automatic recording, and say whether that can happen between two claims of one email.
**Sufficient evidence.** A table of number match × amount match × attempt state → result, each with `path:line`; an enumerated list of the writers of an attempt's confirmation number; one executed example each for an attempt recorded earlier in the same email and a stored scheduled $50 payment confirmed by a $50 receipt numbered C1, followed in each case by a $100 receipt numbered C1.
**Why it matters.** A number attached by one claim is an input to the next claim's placement.

### M09 · D outcome writers: what a receipt can do beyond its own cycle
**Directive.** For one bill's payment evidence, find every effect a receipt's decision can have: recording a payment, settling or part-settling a cycle, confirming a scheduled payment, attaching a number or evidence, opening, changing or closing a question, and changing how any other claim is later read. Cover receipts whose paid amount equals the amount owed, is less, is more, or is absent.
**Sufficient evidence.** Each effect with its trigger, record kind and readers; for each amount case, the complete set of effects observed or derived.
**Why it matters.** The full set of effects bounds how one receipt can influence another claim.

---

## Group 4: What the user sees, answers and owes

### M10 · A path trace: from a question or alert to its display and answer
**Directive.** Trace the outputs `R9.ask`, `R6.open.alert`, `R6.same_email` and the question raised for `another_payment_email` to the last point built in this repository, and name the consumer beyond it. For questions, cover `askCard`, `displayAmount`, the reasons (including `no_basis`), and the options offered (`record`, `whole_bill`, `separate_payment` and any others) with the amount each card shows for a receipt with a paid amount, only a due amount, and no amount. State whether a card carries any information about a return or failure in the same email. Establish what handles each answer: whether it is built, what it writes, what amount it uses, and whether it consults known returns or failures.
**Sufficient evidence.** Output shapes with `path:line`; card contents for the three receipt shapes; for every answer option, its handler or the searches showing none exists; each statement marked built, or only specified (with where it is specified).
**Why it matters.** The card, the alert and the answer handler are where the engine's result becomes visible and changes the balance.

### M11 · I joint consistency: whole-email results across claim combinations
**Directive.** Using the shared setup, run the engine on each email below, in every order of the claims' event indexes. For every claim report the rule, state, emitted changes, question or alert, and for the bill the recorded payments and amount owed afterward.

October owes $100, R1 with no number and again with number C1:
1. T and R1 only.
2. T, R1 and R2 with no number, where R2 has: only a due amount of $100; no amount; a paid amount of $100; a paid amount of $50.

October owes $50, R1 numbered C1:

3. T and R1 only.
4. T, R1 and R2 paid $50, where R2 is numbered C1, numbered C2, or has no number.
5. As 4, with a stored $50 scheduled October payment that has no number.

Run each with D = Oct 24 and D = Oct 25. Repeat 2 and 4 with R2 dated Oct 12, and report any difference. Repeat 1, 2 and 4 with a $100 failure in place of T, choosing a date the failure rules accept and stating it.
**Sufficient evidence.** An executed table covering every listed combination and order, with the harness entry point and settings used; every group whose results differ by index order, with the first point at which their state diverges; combinations that cannot be constructed from supported inputs, with the validator that rejects them.
**Why it matters.** Individual rules compose across one email, and only the combined result shows every output and the balance together.

### M12 · C assumption: existing tests over several claims in one email
**Directive.** Find every test and fixture that puts two or more receipt, return or failure claims for one bill in one email. For each, record claim kinds, amounts, numbers, dates, index orders and asserted results.
**Sufficient evidence.** An enumerated table with `path:line`, and which M11 combinations and orders have an asserted result and which have none.
**Why it matters.** Asserted results show the intended behavior these inputs already have.

---

## Missions that unblock the most others

1. **M02**: the order and carried state underlie M03, M06, M08 and M11.
2. **M01**: the claim shapes define the cases in M03, M07, M09 and M10.
3. **M04** and **M07**: the branch and stage orders explain the results in M11.
