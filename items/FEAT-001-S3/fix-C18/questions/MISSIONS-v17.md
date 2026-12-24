# Missions: how payment claims of one email are resolved, recorded and asked about

An email can carry several payment claims (statement, past due, receipt, return), divided into events and, within an event, interpretations. These missions establish how each claim is resolved against bill state and against the other claims of its email, and what the user then sees and can answer.

Ground rules for every mission:

- Read the application root at the revision in `CONTEXT.md`. Symbols named here are entry points, not limits: follow the behavior wherever it lives.
- Cite `path:line` for code, and mark each conclusion *observed*, *enumerated*, *derived*, *excluded* or *unresolved*. End each answer with a coverage line.
- Where a mission asks for a run, use a disposable copy under the command grant in `CONTEXT.md`. Report inputs and actual output. Say plainly when a layout cannot be built through supported inputs, and what stops it.
- "Return" means any claim that a payment failed, bounced or was reversed. "Receipt" means any claim that a payment was received. If the code divides these further, cover each kind.

## Group 1. Order, timing and shared facts when one email is decided

### M01 · H (producer execution model): deciding an email
**Directive.** Establish how an email with several events, interpretations and claims is decided, from the engine's entry point to the last write. Cover how claims are grouped into units, the order in which units and claims are taken, and which state each step reads. For each claim kind and each result it can reach (including results that only keep evidence, ask, or raise nothing), list what it writes that a later step of the same email can read.
**Sufficient evidence.** The ordered phases with `path:line`; the ordering rule for units and its tie-breaks; for every step, whether it reads the state from before the email or the state left by earlier steps; a claim kind × result table of writes; what is atomic and where processing can stop.
**Why it matters.** The value each claim is judged by depends on when it is read.

### M02 · B (contract): `Candidate` and everything derived for an event
**Directive.** Document the full shape of `Candidate` as built by `candidatesOf`, including `acted`, and of any other value worked out for an event, unit or email and used in more than one step. For every field: which state, claims and rules it is derived from, when it is derived, how long it is kept, and whether any later step derives it again. Include what `refineUnit`, `resolveCandidateFor`, `decideUnit` and every other caller receive, and what each has in scope at the call.
**Sufficient evidence.** A table of every field × source, time derived, holder, each reader, and re-derivation; the parameters at each call site; for each field, which writes listed under M01 would give a different value if it were derived again; whether any field is stored, returned or serialized.
**Why it matters.** It fixes which facts are common to all claims of an email and which are particular to one step.

### M03 · J (other deciders): relating a return to a receipt or a recorded payment
**Directive.** Find every site that decides (a) whether a return and a receipt concern the same payment, (b) whether a return fits a payment already recorded, (c) whether a claim counts as acted on, and (d) how many receipts and returns an email holds for the purpose of pairing them. Include `resolveCorrection` and `resolveReceived`, and any site using another name or representation.
**Sufficient evidence.** For each site: its exact test, the claims and state it reads, the moment of that state, the date window it applies and at which end, and what follows from yes and from no. Then, for each pair of sites deciding the same fact, whether they agree for every input the contract accepts, with the inputs on which they differ, if any.
**Why it matters.** Both claims' results depend on how this relation is decided.

### M04 · B, D (contract and writers): the date windows of a cycle and of a payment
**Directive.** Document how the engine works out when a cycle opens and closes, how long a recorded payment is watched for a return, and every window end used when matching a receipt or a return. For each, list the state facts it depends on (statement dates, due dates, settlement dates, neighboring cycles, corrections) and every claim kind or user action that can move it. Quote the governing text in `context/specs/` by file and line, within the copyright limits of your instructions.
**Sufficient evidence.** Each formula with `path:line` and its spec line; each dependency; each writer of a dependency; the claim kinds for which a different end is used and the condition that selects it; any difference between code and spec.
**Why it matters.** Whether claims fit each other or a payment is a function of these windows.

### M05 · I (joint consistency): which layouts of claims can occur
**Directive.** Establish which combinations of statement, past due, receipt and return one email can produce, and how they can be divided: one interpretation, several interpretations of one event, or several events, in either index order. Trace the limits from extraction or input validation to the engine. Also establish whether a cycle's statement can be read after a later cycle's statement is already stored, and what the engine then does.
**Sufficient evidence.** The producers and validators of events, interpretations and claims, with any limit on kind, count or combination; for each combination × division, reachable or not, with what allows or prevents it; the supported reading orders with their authority in `context/` or tests.
**Why it matters.** It separates layouts supported inputs can produce from those they cannot.

### M06 · A, D (path trace and outcome writers): from claim to what the user sees
**Directive.** For one payment reported by a receipt and a return, find every result the engine can record for each claim, and trace each to the final consumer: amount owed, payment status, alert, question, reminder, history. Include `R6.same_email`, `R6.open.alert`, `R9.auto`, `R9.kept_as_evidence` and every other rule that can apply to either claim.
**Sufficient evidence.** Each rule with its condition, its writes and what the consumer observes; every pair of results the two claims of one email can reach together, with the condition for each pair and the resulting owed amount, alerts and questions; which pairs the code makes impossible, and by what.
**Why it matters.** The user observes the two results together, not separately.

### M07 · A (path trace by run): one set of claims in different layouts
**Directive.** Run the engine on this data and report what it does. A monthly bill is due on the 15th. Stored: September owes $150 and is settled by $100 paid Sep 15 and $50 paid Oct 15; October owes $100 and has no stored statement; November has a statement dated Oct 12. New claims, from a current accepted sender, with no payment numbers: October's statement dated Sep 20 for $100, a $100 receipt dated Oct 1, and a $100 payment-dated return of Oct 16. Run these layouts:
1. statement and receipt in one event, return in another, in both index orders;
2. statement and return in one event, receipt in another, in both index orders;
3. all three in one interpretation;
4. three separate events, in every index order;
5. statement and receipt in one email, return in a later email;
6. the statement in an earlier email, then the receipt and return together;
7. layouts 1 and 2 without the statement, and with a past due in its place if one is accepted.

Run each with evidence that allows automatic recording and with evidence that does not, where both can be built. Then vary the data so the statement changes neither window, and so it changes only one. Repeat layouts 1 to 6 at the comparison revision in `CONTEXT.md`.
**Sufficient evidence.** The scripts or test inputs in full; for each run, the window ends in force before and after each step, the value of `acted` each claim is resolved with, the rule and record for each claim, October's and September's owed amounts, and every alert and question. A table comparing layouts, index orders and revisions. State any run that could not be built.
**Why it matters.** It shows how the result depends on division, order and revision for the same facts.

### M08 · A, H (replay and later re-resolution)
**Directive.** Trace every path that resolves a claim again after its first decision: `replayProposal`, answers to a question, undo or correction, re-reading an email, and any other. For each, establish what is stored, what is worked out again, against which state, and which of the values from M02 and which other claims of the email are available.
**Sufficient evidence.** Each path with its entry point and inputs; a comparison with the first decision, field by field; replay of the M07 layouts, reporting whether each result is the same; any input the first decision has and a later path lacks, or the reverse.
**Why it matters.** A stored decision has to be reproducible from what these paths hold.

### M09 · C (assumption): what the tests exercise on multi-claim emails
**Directive.** Enumerate every test in `src/` that puts two or more claims in one email, including those in `reviewCycle18.test.ts`. Record how the claims are divided, their index order, whether the state changes between them, and what is asserted.
**Sufficient evidence.** A table: test, claim kinds, division, order, asserted records, alerts, questions, owed amounts, and replay. List the reachable combinations from M05 that no test contains.
**Why it matters.** It fixes which layouts current tests hold in place.

## Group 2. Receipts that end in a question

### M10 · A (path trace): a receipt from verification verdict to card
**Directive.** Trace a receipt through `resolveReceived` and onward to the question shown, for every verification verdict the code knows, including `mismatch`. List every exit in order, what has and has not been worked out at that exit (owner, relation, open cycles, early payment, payments already on the cycle, placement), and what is returned.
**Sufficient evidence.** The ordered exits with conditions and `path:line`; for each exit, the returned fields and those left empty or defaulted; a verdict × exit table; the card each exit leads to.
**Why it matters.** The question can use only what the resolution step returns.

### M11 · B (contract): how other claims enter a receipt's resolution
**Directive.** Document every parameter, field or shared value through which `resolveReceived` learns of other claims, both those of the same email and those already stored. For each, list every output and branch that depends on it, and what is returned when none are supplied. Establish how the presence of such a claim reaches `askCard` and any other later step, and whether it is stored.
**Sufficient evidence.** Each input with its producer and each caller; each dependent branch; whether the function reads or writes anything beyond its parameters; the shape of what is passed on, and whether it survives storage, restart and replay.
**Why it matters.** It defines what a receipt's result owes to its own facts and what to its neighbors.

### M12 · J, B (other deciders and contract): choosing a card
**Directive.** Document `askCard` and every other site that chooses or builds a question about a payment. For each card, including `ask`, `another_payment_email`, `two_cycles` and any for an early payment, give its condition, the facts it needs, what it names to the user and the answers it offers. Find every site that decides whether several cycles are open, whether a payment is early, or whether the cycle already holds another payment.
**Sufficient evidence.** An ordered decision table with precedence; each card's payload and answers; for each fact above, every site deciding it and whether the tests agree; combinations where more than one card's condition holds.
**Why it matters.** The card determines what the user is told and can choose.

### M13 · A, D (outcome writers): what each answer does
**Directive.** For every card in M12 and every answer it offers, trace the answer to its writes and the final state: payments recorded, amount owed, status, reminders and any follow-up question. Cover a cycle that already holds an accepted payment, two open cycles, an early payment, and a payment for which a return is also known. Include state that changes between the question and the answer.
**Sufficient evidence.** Card × answer × cycle state, with records written, payment count and owed amount; any check made at answer time for a payment already recorded or a known return; how an answer is attached to a cycle.
**Why it matters.** Similar-looking answers can lead to different recorded payments.

### M14 · A (path trace by run): one receipt in different company
**Directive.** Run a $100 receipt dated Oct 10 on a monthly bill in each of these states:
- a. October owes $100 and holds nothing else;
- b. October owes $200 and holds an accepted $100 payment of Oct 1;
- c. two cycles are open and either could take the payment;
- d. the payment is early for its cycle;
- e. the amount is less than, and more than, what is owed.

In each state, run it alone; with a $100 return dated Oct 20 in the same email (same interpretation, same event, separate events, both index orders); with that return already stored from an earlier email; and with both the same-email and the stored return. Do this for every verification verdict that leads to a question, including a failed signature, and once for a verdict that does not. Then apply every offered answer.
**Sufficient evidence.** The inputs in full; for each run, the owner, relation, rule, card, what it names, its answers, any alert, and after each answer the recorded payments and owed amount; the same after replay. A table comparing the runs state by state.
**Why it matters.** It shows which parts of the question depend on the bill and which on the accompanying claim.

### M15 · C (assumption): what the specs say about these questions
**Directive.** Find every passage in `context/specs/`, `context/CONTRACTS.md` and the rest of `context/` that governs: a payment email whose signature is unverified or failed; a receipt that could be the same payment as one already recorded, or a second one; more than one open cycle; an early payment; and a receipt and return reported together. Record what each requires to be asked, named or offered.
**Sufficient evidence.** File, line and a close paraphrase of each passage; its scope and exceptions; passages that conflict or are silent; for each requirement, the code site that carries it out, or that none was found.
**Why it matters.** It gives the stated behavior to compare with M10 to M14.

### M16 · C (assumption): what the tests exercise on these questions
**Directive.** Enumerate every test in `src/` where a receipt ends in a question. Record the verdict, the accompanying claims and where they come from, the cycle state, the card asserted and any answers applied.
**Sufficient evidence.** A table of tests against the states and companies in M14, with the combinations no test contains and the assertions that would hold for more than one card.
**Why it matters.** It fixes which card choices current tests distinguish.

## Missions that unblock the most others

- **M01 and M02**, for M03, M07 and M08: they fix which state and values each step uses.
- **M04 and M05**, for M07 and M09: they fix the windows and the reachable layouts.
- **M10 and M11**, for M12 and M14: they fix what the card choice receives.
