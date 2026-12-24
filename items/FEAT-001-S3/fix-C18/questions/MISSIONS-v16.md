# Payment-received and payment-failure readings of one bill: association, email composition and reading order

The engine reads emails that can each hold several payment-received readings ("receipts") and payment-failure readings ("returns"), and associates a return with a receipt or a stored payment by number, amount and date limits. These missions establish how that association works at revision `f982b89`, what each reader is given, and what the bill finally shows for different email compositions and reading orders.

**For every group**
- Application root: `/home/claude/ep-cur` at `f982b898c2077fac6a09f3163da507efb5014435`, unless a mission names another copy. `CONTEXT.md` states the permitted reads and commands.
- Symbols named below are places to begin, not limits. Follow the behavior wherever it lives, and say so if a symbol does not exist or behaves differently from its name.
- Report what the code does. Where a value was computed by running it, label it as observed output, and give the inputs. Keep code behavior apart from what a spec or contract says.
- End each answer with a coverage line: directories, globs, searches, registrations and tests read.

---

## Group 1: outcomes by email composition and reading order

### M01 · A (path trace)
**Directive.** Trace, and where possible reproduce, how the two emails below become the final state of one bill's October occurrence, once read A then B and once read B then A. Begin at the engine's public entry point and end at what a consumer of the engine's result is given.

Fixture:
- October is due Oct 15 and owes $100. November is due Nov 15 and has a stored statement of Oct 20.
- Email A holds a $100 receipt dated Oct 10 and a $40 receipt dated Oct 12, both for this bill.
- Email B holds a $100 return with payment date Oct 25 and no payment number.
- The sender is current and accepted. The $100 receipt meets the conditions for automatic recording.

**Sufficient evidence.** For each order and each email: every decision with `path:line`, the value of every date limit compared, the state before and after, and everything passed from the first read to the second. Then, for October and November: amount owed, settled or not, recorded payments, and each alert, question or kept receipt. Give the script or test used, and state any fixture field that had to be chosen (year, time zone, email dates, statement contents).

**Why it matters.** It gives the complete state transition for one identity under two input orders.

### M02 · A (path trace)
**Directive.** Repeat M01's two reading orders while varying email A, and report the final state for each combination:
- the position of the two receipts within email A: each index order;
- the second receipt: absent; $40; no paid amount; $100 with a different date; from a sender in each state the engine distinguishes (such as current, earlier or ignored), wherever one email can produce that;
- the return: with no number; with a number matching one receipt; with a number matching none.

Then place the return in the same email as (a) one receipt and (b) two receipts, in each index order.

**Sufficient evidence.** A table with one row per combination, giving the same final-state fields as M01 and whether the row was run or traced. For each pair of rows that differ only in reading order or index order, state whether every field is equal and list those that differ. Mark combinations that cannot be constructed, with the code that prevents them.

**Why it matters.** It shows which input dimensions change the final state.

### M03 · A (path trace)
**Directive.** Run M01's fixture, in both orders, against the read-only copy at `/home/claude/ep-src` (revision `baa5d7c9a2d40520cb320217923307745d285579`). Also run it with the $40 receipt removed. Trace where the path differs from `/home/claude/ep-cur`.

**Sufficient evidence.** The final-state fields of M01 for each run at each revision, and each behavioral difference on the path with `path:line` in both copies. If the earlier revision takes different input shapes, state how the fixture was expressed.

**Why it matters.** It separates behavior common to both revisions from behavior present in only one.

### M04 · D (outcome writers)
**Directive.** For the amount owed and the settled status of one bill occurrence, find every operation that can change them because of a receipt or a return: automatic recording, answers to questions, reopening, undoing, keeping or setting aside a receipt, and any other.

**Sufficient evidence.** Each operation with its entry point, its conditions, every record it writes, and what later reading can change its effect. State how the operations are ordered within one email and across emails.

**Why it matters.** The owed amount may have more than one writer, and their order determines what the consumer sees.

---

## Group 2: how a return is associated with a receipt or a stored payment

### M05 · J (other deciders)
**Directive.** Find every site that decides whether a return concerns a given receipt, stored payment or occurrence. Include associations within one email, between a receipt being read and a return read earlier, and between a return being read and a payment stored earlier. `resolveReceived`, `src/engine/owner.ts` and `src/engine/relate.ts` are places to begin.

**Sufficient evidence.** For each site: its inputs, its number test, its amount test, its date limits, how it handles a missing number, amount or date, and what it does with zero, one or several candidates. State whether the sites agree for each kind of input the contract accepts, with a concrete input for each disagreement.

**Why it matters.** The same relation may be tested on different paths depending on which reading comes first.

### M06 · J (other deciders)
**Directive.** Find every site that computes or chooses the last date on which a return can be associated with a receipt or payment. Include `correctionWatchEnd` in `src/engine/relate.ts` and every other end-date computation used for this purpose.

**Sufficient evidence.** Each function's exact rule, inputs, fallbacks and boundary inclusivity, and every caller with the condition under which that caller uses it instead of another. Compute each end for a receipt dated Oct 10 on an occurrence due Oct 15, with the next due Nov 15, both with and without a stored next statement of Oct 20. Show which inputs move each result.

**Why it matters.** Callers using different limits can classify the same pair of dates differently.

### M07 · C (assumption)
**Directive.** Establish what happens when a return is read after a matching payment has been stored. Trace how the stored payment is selected, which date limit applies, and what changes on the payment, its occurrence and the return.

**Sufficient evidence.** The path with `path:line`, including the zero, one and several-match branches; the resulting state in each; and whether the presence of other receipts in the stored payment's original email is retained or consulted.

**Why it matters.** This is one of the reading orders by which a receipt and a return can meet.

### M08 · I (joint consistency)
**Directive.** Establish how many receipts or payments one return can be associated with, and how many returns one receipt can be associated with, within one email and across emails.

Work through at least these: two $100 receipts dated Oct 1 and Oct 8 in one email with one $100 return read earlier; the same receipts in separate emails; and the same receipts with the return in their own email. Vary the return's payment date across each limit found in the code.

**Sufficient evidence.** Every rule that reserves, consumes, counts or reuses a return or a receipt, with `path:line`. For each worked input: which receipts the return can reach by number and by amount, the disposition of each receipt and the return (recorded, kept, asked, alerted or silent), and the amount owed. Identify any input in which a return produces no alert, or in which a second receipt's disposition changes because of the first.

**Why it matters.** It gives the coupling rules between receipts and returns when several could match.

---

## Group 3: returns carried from an earlier read into a later one

### M09 · B (contract)
**Directive.** Document the exact shape of `EngineState.reportedFailures`, or whatever carries an earlier-read return into a later engine call, and every place it is produced, supplied, validated and read. Include `reportedFailuresOf` in `src/engine/owner.ts`.

**Sufficient evidence.** Every field with optionality and meaning; which returns qualify and which do not; who must supply it (engine, store, runner, host or test harness); behavior when it is absent, empty, partial or duplicated; and any difference between the documented contract and the code.

**Why it matters.** It defines what a later read knows about an earlier return.

### M10 · A (path trace)
**Directive.** Trace one return from the email in which it is first read, through what is retained and supplied, to every effect it has when a later email holding one or more receipts is read. Include every marker showing that a return was already acted on, alerted or used.

**Sufficient evidence.** Each marker's writer, readers and effect; the date limit applied to a supplied return, and how it is selected; what happens to a receipt that a supplied return reaches and to one it does not; and whether any of this depends on the number or kind of other readings in the later email.

**Why it matters.** It establishes how a supplied return and a return in the current email are treated.

### M11 · F (container lifecycle)
**Directive.** Walk the retained returns through their lifecycle: none, first reported, supplied once, supplied to several later emails, associated with a receipt, and any expiry, dismissal, re-read of the same email or reset.

**Sufficient evidence.** For each state: how it is reached, what the next read sees, and whether the return can still be associated with another receipt. Separate what this repository implements from what it expects a caller to do.

**Why it matters.** Later reads depend on what remains available and on how repeated input is identified.

---

## Group 4: which receipts a bill sees in one email

### M12 · H (producer execution model)
**Directive.** Establish how one email holding several receipts and returns is processed: the phases, the order in which readings are taken, and what is known about the email's other readings when each receipt and each return is resolved.

**Sufficient evidence.** The phases with `path:line`; the ordering rule and whether source index affects it; what is computed for the whole email before any reading is resolved; what one resolution writes that a later one reads; and, at the point where a receipt is resolved, which facts about the other receipts (amount, number, date, sender state, bill) are available.

**Why it matters.** It shows whether a decision can depend on the whole email or only on readings already processed.

### M13 · J (other deciders)
**Directive.** Find every site that counts, filters or tests for the presence of receipts or returns in an email, or that decides whether a reading belongs to a bill, however named.

**Sufficient evidence.** For each site: what is counted, over which bindings and bills, and what the result controls. State whether each of these is included: a receipt of another amount, with no paid amount, from a current, earlier or ignored sender, already recorded, duplicated, or matched by more than one binding. Establish whether one email can yield receipts from more than one sender state or binding, and how.

**Why it matters.** Sites may use different populations when they refer to "the receipts in this email".

### M14 · B (contract)
**Directive.** Document how readings are attributed when two bills share one biller account or sender. Cover a receipt whose account suffix matches one bill, neither bill, or both, and a receipt with no suffix.

**Sufficient evidence.** The attribution rule and each stage at which a bill is ruled out; what the ruled-out bill's own resolution can still observe of that receipt (including through any whole-email collection found in the code); and the resulting state of each bill. Run or trace an email holding one receipt for each bill and one return.

**Why it matters.** It defines which readings can influence each bill's decisions.

---

## Group 5: stated contracts and existing coverage

### M15 · B (contract)
**Directive.** Document what the governing texts state about: whether arrival or reading order may affect an outcome; how a return and a receipt meet, and until when; several receipts in one email; one return that could concern several receipts; and what a bill ruled out by account sees of a reading. Read `context/specs/`, `context/CONTRACTS.md` and the governing references listed in `CONTEXT.md`.

**Sufficient evidence.** For each topic: the location, the statement's conditions and exceptions, the outcome it covers (owed amount, record, alert or question), and its place in the workspace's order of authority. Identify texts that differ from one another or leave the topic open. Do not infer code behavior from them.

**Why it matters.** It separates stated obligations from implemented behavior and records their exact reach.

### M16 · C (assumption)
**Directive.** Establish which existing tests exercise a receipt and a return for the same bill, and classify them by email composition and order.

**Sufficient evidence.** Each test with `path:line` and: receipts per email, whether amounts are the same, different or absent, sender states, number present or absent, return in the same or a separate email, reading orders run, index orders run, the return's date relative to each limit, and what is asserted. List the combinations of these dimensions that no test exercises. State whether shared helpers or generators fix any dimension to one value.

**Why it matters.** It shows which input combinations have pinned behavior and which have none.

---

## Missions that unblock the most others

1. **M10**, with **M09**: how an earlier-read return reaches a later receipt.
2. **M06**, with **M05**: which date limit and matching rule applies at each site.
3. **M12**: what is known about the whole email when one reading is resolved.
4. **M01**: the final state for the base fixture in both orders.
