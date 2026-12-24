# Returns, receipts and payment identity when several claims are decided together

One email can carry several claims about one bill: receipts, returns and other failures. These missions establish how the engine orders and decides those claims, how it relates a receipt to a return, and what the bill, the stored records and the user's cards and alerts then show, compared with the same claims arriving in separate emails.

## Terms and shared rules

- **Return / failure**: a claim that a payment did not stand. **Receipt**: a claim that a payment was received. **End**: any date the code computes as the last date on which a receipt and a failure, or a receipt and a stored payment, may still be related. Use the code's own names in the report and map them to these.
- **Outcome** of a claim means: the rule or reason recorded, the record written or changed, the card, question or alert produced (or none), and the amount owed that a consumer reads afterwards.
- Identifiers that may help, whichever exist at the pinned revision: `claimOrder.ts`, `relate.ts`, `owner.ts`, `decide.ts`, `rules.ts`, `decide`, `assignReceipt`, `actedOn`, `namesReceived`, `reportedFailures`, `unrecorded`, `same_email`, `R6.same_email`. They are starting points, not limits. If one does not exist, say so.
- Code establishes behavior; `context/specs/` and the references in `CONTEXT.md` establish authority. Report the two separately, and report any disagreement.
- Figures obtained by running the engine are *observed*, never *expected*.
- End every answer with a coverage line, and use the reach words observed, enumerated, derived, excluded, unresolved.

---

## Group 1: Decision order and what each decision can see

**M01 · H (producer execution model).** Establish how the engine executes one `decide` call over an email with several claims: how claims are ranked and ordered, what breaks ties, which phases run once per email and which once per claim, and when the effect of one claim becomes visible to the next.
- *Sufficient evidence:* the full rank table for every claim kind; the tie-break; the phases in order; for each kind of effect (payment recorded, payment ended, failure noted, evidence attached, question raised), the point at which later claims see it; whether an outcome already chosen for a claim can be revised within the call; tests that pin the order.
- *Why it matters:* a claim's outcome depends on the state it is resolved against.

**M02 · B (contract).** Document every fact about the email's *other* claims that is available while one claim is being resolved, for each claim kind. Include precomputed sets, flags and lookups, whether they are built before the first claim is decided or updated along the way, and which claims each one includes or leaves out.
- *Sufficient evidence:* each structure with its fields, its builder, its membership test and its readers; for each, the state it was computed against; whether claims about other bills, undecided claims and already decided claims are present; what a claim could read but currently does not.
- *Why it matters:* relations between two claims of one email rest on these structures.

**M03 · C (assumption), with H.** Establish how the code determines whether a claim is one the engine acts on (`actedOn` or its equivalent). Cover the state each claim is tested against, whether claims are tested singly or together, how failures known from earlier emails (`reportedFailures` or its equivalent) enter that state, and what standing those failures are given.
- *Sufficient evidence:* the test's complete inputs and result values; every reason a claim is found not acted on; for each reason, whether two claims of the same email and same bill can differ on it (sender, signer, binding currency, amount, number, date, cycle, standing of a related failure); when `unrecorded` or its equivalent is set and who reads it; the result when one, two or more receipts of an email could each relate to one earlier failure.
- *Why it matters:* membership in the acted-on set feeds later relations and outcomes.

**M04 · E (resource holders), applied to a failure as the shared item.** For one failure, whether in the same email or known from an earlier one, establish how many receipts and stored payments it can be related to, and what, if anything, marks it as used.
- *Sufficient evidence:* every site that relates a failure to a receipt or payment; whether the relation is exclusive, counted or unlimited; where the use is recorded; whether the answer differs between receipts in one `decide` call and receipts in separate calls.
- *Why it matters:* one payment event and several reports can compete for the same relation.

---

## Group 2: Dates, reach and payment identity

**M05 · B (contract).** Document every computation of an end, or of any other date bound, used to relate a receipt, a stored payment and a failure. Cover both directions: a failure being resolved against receipts or payments, and a receipt being resolved against failures.
- *Sufficient evidence:* each formula with its inputs (due dates, statement dates, later cycles, day caps, kind of date on the claim); which formula applies under which condition; inclusive or exclusive bounds; every caller; whether the two directions give the same answer for the same pair; which stored records shift a bound; tests that pin each.
- Work the formulas for October due Oct 15 and November due Nov 15 with a stored November statement dated Oct 12, for receipts dated Sep 19, Sep 24, Oct 1 and Oct 8 and returns dated Oct 20 and Oct 25. Show each bound the code computes and which pairs fall inside it. Repeat without the November statement.
- *Why it matters:* these bounds select the pairs that can affect each other.

**M06 · J (other deciders).** Find every site that decides whether two reports, or a report and a stored payment, concern the same payment, however it is named or represented.
- *Sufficient evidence:* each site with its exact test on confirmation number, date distance, amount, cycle and sender; how it treats equal numbers, conflicting numbers, one missing number and both missing; whether a date limit applies when numbers are equal; an agreement table over those cases at 0, 5, 6 and 7 days apart and further; whether the relation is applied pairwise or as a group, and what happens with three reports where the first matches the second and the second matches the third but the first does not match the third.
- *Why it matters:* identity decides whether a report creates, joins or leaves a payment.

**M07 · B (contract), authority.** Quote briefly, with location, what the governing documents say about: when two reports are the same payment, including how the alternatives combine (start at `03-Decisions-and-scheduling.md`, "Same payment"); when a returned payment must be shown to the user; when a report may be kept as evidence without asking; and whether claims in one email must give the result they would give in separate emails, and in which arrival order.
- *Sufficient evidence:* the passages from `context/specs/`, `context/CONTRACTS.md` and the authority references named in `CONTEXT.md`, each with document and line; silence reported as silence; conflicts listed.
- *Why it matters:* it separates required behavior from current behavior.

---

## Group 3: What becomes of a return and of a receipt

**M08 · D (outcome writers).** For the user-visible result of one returned payment, find every outcome a return or other failure can receive and every condition that selects it, from claim to final consumer.
- *Sufficient evidence:* each outcome and rule id, including `R6.same_email` or its equivalent; the action it maps to; the records written; whether a card, question or alert follows; every condition that leads to an outcome with no user-visible result; the boundary at which the module hands the result to its consumer, and what that consumer can observe; tests.
- *Why it matters:* the return's result is what the user learns about the payment.

**M09 · D (outcome writers).** For one reported payment, find every outcome a receipt can receive and every condition that selects it: recorded automatically, attached to an existing payment, kept as evidence, asked, ignored, or anything else.
- *Sufficient evidence:* each outcome with rule id, records written, user-visible result and effect on the amount owed; the conditions for automatic recording, including the state of the cycle's window and any stored statement; what happens to a receipt related to no failure and no payment; how a receipt's own standing (sender, signer, acceptance) affects each outcome, including when it is related to a failure; tests.
- *Why it matters:* the receipt's result sets the amount owed and the questions asked.

**M10 · G (already-issued state), with A.** Trace what remains after a return has been decided without a user-visible result, and after a receipt has been asked about or kept as evidence. Follow what later operations do with each: a tap answering the question, a later receipt or return in another email, a repeated email, undo, reprocessing.
- *Sufficient evidence:* the literal stored shape for each; whether a later operation can read the earlier return and does; what a tap checks before it records a payment; whether any later operation produces an alert for the earlier return; the final amount owed and visible result on each path; which shapes are observed in tests and which are only producible.
- *Why it matters:* the outcome visible to the user can be settled after the email is processed.

---

## Group 4: Changes to payment and cycle ownership during one email

**M11 · D (outcome writers).** Find every operation within one `decide` call that can change which bill cycle, stored payment or failure a not-yet-decided receipt of the same email resolves to, or can change the bounds used for it.
- *Sufficient evidence:* each operation (a payment recorded, ended, reversed or reduced; a cycle settled or reopened; a statement or due date added or changed; a failure noted; any other found); the state it changes; the claim kinds that start it; whether it runs before or after returns and receipts are decided; how it finds its target (number, amount, date, cycle).
- *Why it matters:* a relation computed at one point can be recomputed against a different state.

**M12 · A (path trace).** Trace how a receipt is assigned to cycles (`assignReceipt` or its equivalent), from the claim and bill state to the ordered list of candidate cycles and the bounds derived from it. Trace it for: all earlier cycles settled; an earlier cycle partly paid; an earlier cycle settled and then reopened by a failure in the same email.
- *Sufficient evidence:* the assignment rules in order; the effect of open, settled and reopened cycles; every point in a `decide` call where the assignment is computed or read, and against which state; whether two computations for one receipt in one call can differ, and what each reader then does; tests.
- *Why it matters:* cycle assignment is an input to both identity and date bounds.

**M13 · I (joint consistency).** For one email with a return, one or more receipts, and one or more other failures about the same bill, establish the rules that relate them: which can refer to one payment event, which require separate events, and which change the bill state the others are resolved against. Say how claims about a different bill in the same email enter, if they do.
- *Sufficient evidence:* the coupling rules with citations; combinations whose outcome depends on claim index; combinations whose outcome the code makes independent of index, and by what; combinations that cannot occur in one valid history.
- *Why it matters:* it bounds the set of claim combinations whose results interact.

---

## Group 5: Observed outcomes, one email and separate emails

Use a disposable copy as `CONTEXT.md` grants. For each scenario, run the literal inputs and record, per claim, the full outcome, and at the end the amount owed, the stored payments and evidence, and every card, question and alert. State the value chosen for anything the scenario leaves open. Amounts owed are in minor units; $100 is 10000. Unless stated otherwise, claims have no confirmation number and come from one current accepted sender with a valid signature. "Return" means a return carrying the payment date; if the engine has other kinds of return date, repeat with each kind that changes a result.

For every scenario run: (a) one email, in every claim index order; (b) separate emails, in every arrival order. For each question raised, also record the result after the user confirms it.

**M14 · A (path trace, reproduced).** October is due Oct 15 and owes 10000. November is due Nov 15 with a stored statement dated Oct 12. Claims of $100: receipts dated Sep 19 and Sep 24, return dated Oct 25.
- Run with October's own statement of Sep 12 stored and the conditions for automatic recording met, and again with them not met.
- Repeat with each receipt alone, with the Sep 19 payment already stored, and with the first receipt's date moved day by day from Sep 17 to Sep 26.
- If revision `baa5d7c` can be read from the application root with read-only Git, run the base case on its `src/` in a second disposable copy. Otherwise mark that part unresolved.
- *Sufficient evidence:* the result table, the script or test used, and the code branch that produced each distinct outcome.
- *Why it matters:* it shows the results for receipts at different distances from one return.

**M15 · A (path trace, reproduced).** Same October and November. September is due Sep 15 and settled by a stored, numbered payment whose amount is not $100. Claims: a $100 return dated Oct 25; a failure naming the stored September payment by its number; a $100 receipt dated Oct 1.
- Repeat without the September failure, and with that failure naming a payment in a different cycle or bill.
- *Sufficient evidence:* as M14, plus the receipt's cycle assignment and date bounds each time they are computed.
- *Why it matters:* it shows the results when several claims of one email change or read the same bill state.

**M16 · A (path trace, reproduced).** Same October and November. Claims: $100 receipts dated Oct 1 and Oct 8, and an unnumbered $100 return dated Oct 25.
- Run with both receipts numbered C1; with numbers C1 and C2; with only one numbered; with neither numbered. Repeat each with the receipts 4, 5 and 6 days apart.
- *Sufficient evidence:* as M14, plus which identity test applied to each pair.
- *Why it matters:* it shows how number and date distance each affect the result.

**M17 · A (path trace, reproduced).** October is due Oct 15 and owes 20000, with November as above. A $100 return dated Oct 20 was processed in an earlier email. Then come $100 receipts dated Oct 1 and Oct 8.
- Run with both receipts in one email and with each in its own email. Repeat with the receipts 4 days apart, with the same number on both, and with no earlier return.
- For separate emails, record what the second receipt's decision can read about the first.
- *Sufficient evidence:* as M14, plus each receipt's acted-on result and any `unrecorded` flag.
- *Why it matters:* it shows how several receipts resolve against one failure already known.

**M18 · A (path trace, reproduced).** Same October and November, October owing 20000. Claims in one email: $100 receipts dated Oct 1 and Oct 8, and a $100 return dated Oct 25. Vary the second receipt's standing across every reason M03's question covers: for example, it is read under another current sender of the bill whose signer is not accepted.
- First establish whether claims in one `decide` call can differ in standing, and by what input. Where they cannot, say so and run the separate-email form only.
- *Sufficient evidence:* as M14, with a separate row for each receipt and for the return under each standing.
- *Why it matters:* it shows how a claim's standing affects its own result and the results of the claims beside it.

---

## Missions that unblock the most others

1. **M01** and **M02**: order and visibility underlie every other answer.
2. **M05** and **M06**: bounds and identity decide which claims interact.
3. **M03**: the acted-on test is an input to M09, M17 and M18.
4. **M11**: it bounds the class that M15 samples.

Each group can be worked alone. Group 5 does not need the other groups' reports.
