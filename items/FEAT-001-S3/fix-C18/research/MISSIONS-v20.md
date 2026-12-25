# How a billing cycle's amount owed is formed and re-formed from statements, payments and returns

The email-payments engine turns statement, payment and returned-payment emails into an amount owed, a status and effects (cards, alerts, reminders) for one billing cycle of one bill. These missions document how each statement figure and each payment enters that result, what is retained afterwards, and how the result varies with email dates and with the order in which emails are read.

**For every mission**
- Application root and revision, other readable revisions, and the commands allowed are in your `CONTEXT.md`. Unless a mission names another revision, answer for the application root's.
- Report what the code does. Do not judge whether a figure is right, and do not derive an expected figure from the code.
- Names and line numbers below are starting points. The behavior may live elsewhere, or a name may not exist; say so when that is the case.
- "Own statement" of a cycle: a statement email the engine attributes to that cycle itself. "Next statement": one attributed to a later cycle, which may also carry a past-due figure about the earlier one.
- "Read order": the order in which emails are handed to the engine, as distinct from the dates they carry.
- End each answer with its coverage line, and say how far each claim reaches (observed, enumerated, derived, excluded, unresolved).

---

## Group 1: Forming the amount owed

### M01 · A path trace: from emails to the observed amount owed
- **Directive:** Start from what a consumer of the module observes for one cycle (amount owed, status, and any card, alert or reminder) and trace back to every calculation that produces it. Then trace forward from a statement email, a payment email and a returned-payment email to that same observation. Record every step in which an amount is chosen, replaced, reduced, restored or ignored.
- **Sufficient evidence:** the ordered path with `path:line`; for each step, its inputs, branches, defaults and fallbacks, and which source of the amount takes precedence over which; the point where the result leaves the module, and each reader of it up to that point; the tests that pin each branch.
- **Why it matters:** the order of these steps determines which figure is observed.

### M02 · D outcome writers: everything that can change one cycle's amount owed or status
- **Directive:** For the amount owed and status of one cycle, find every operation that can change either. Cover every kind of statement figure (own amount above zero, own $0.00, past-due amount above zero, past-due $0.00), every kind of payment evidence, every way a payment stops counting (returned, failed, refunded, reversed, corrected, merged as a duplicate, undone by the user, or any other found), direct user actions, and changes to the bill itself.
- **Sufficient evidence:** a table of operation → entry point → every record or field written → effect on the amount owed and status; the relative order of operations when several apply in one read; the bill kinds (fixed, variable, or others found) for which the behavior differs.
- **Why it matters:** each writer is a separate way for a later figure to displace an earlier one.

### M03 · C assumption, with J other deciders: how an own statement's amount is used
- **Directive:** Establish every use the engine makes of the amount on a cycle's own statement: for example as the cycle's expected amount, as a balance as of the statement's date, as both, or as neither. State the exact conditions that select each use, including whether a balance is already held, whether payments are counted, the statement's date relative to other evidence, whether the amount is $0.00, whether the statement is the first, and whether it is verified. `decide.ts` around lines 1067–1073 is one place that handles this; find all others.
- **Sufficient evidence:** each deciding site with its literal condition and result; a condition → use table covering all combinations the inputs allow; whether the sites agree for every accepted input.
- **Why it matters:** the same printed amount can enter the calculation in different roles.

### M04 · J other deciders: which payments a figure already takes into account
- **Directive:** Find every site that decides whether a given payment, or the return of a payment, is to be applied to a given figure (expected amount, balance as of a date, past-due amount). Record what each site compares: email date, payment date, statement date, read order, identity, or something else. Cover the case where the payment and the statement carry the same date, and cases where a date is missing.
- **Sufficient evidence:** each site with its comparison operator and the exact fields and granularity (instant, day, time zone) compared; behavior for before, same day, after and missing dates; whether all sites agree.
- **Why it matters:** this decides whether a payment reduces a figure once, twice or not at all.

### M05 · A path trace: what a $0.00 does, and what a later return then uses
- **Directive:** Trace what happens to every figure held for a cycle when each kind of $0.00 is read: the cycle's own statement of $0.00, and a next statement with $0.00 past due. Do this when the cycle holds no balance, a balance from a past-due figure, and a balance from an own statement. Then trace what the amount owed is calculated from when a payment dated before the $0.00 is returned after it, and when the $0.00 is read after a return dated later than it.
- **Sufficient evidence:** for each combination, the held state before and after with `path:line`; which earlier figures remain recoverable and from where; the rule and effect identifiers that the return produces, including the conditions that select `R6.failed.reopen` and `R6.failed.correct` and the confidence or severity attached to each.
- **Why it matters:** it establishes which figures are held when the return is read, and which one the result is calculated from.

---

## Group 2: Results of specific histories

All dates and amounts are synthetic. Use a disposable copy as `CONTEXT.md` allows, and existing test builders where they fit (a test labelled `C18-9b` may share part of H1). For every run, give the script or test text, the amount owed, the status, the rule identifiers, and the cards, alerts and other effects.

### M06 · A path trace: history H1, step by step and across read orders
- **Directive:** A bill has a fixed amount of $100, with a cycle K due May 1. Run:

  | # | Email |
  |---|---|
  | 1 | $60 payment, Apr 14 |
  | 2 | $40 payment, Apr 16 |
  | 3 | K's own statement of $0.00, Apr 18 |
  | 4 | return of the $40, Apr 21 |
  | 5 | K's own statement of $45 due, Apr 24 |
  | 6 | $45 payment, Apr 26 |
  | 7 | next statement, May 10, with $0.00 past due |
  | 8 | return of the $45, May 12 |

  1. Report the result for K after each email in the listed order.
  2. Run every read order that keeps each payment before its own return, and report the count of orders for each distinct final result.
  3. Repeat both with #7 replaced by K's own statement of $0.00 dated Apr 28.
  4. For both forms, report separately the orders in which the last $0.00 is read after #8, including the result immediately before and after that read and any effect it raises.
- **Sufficient evidence:** the number of orders run, the distribution of final results, and for each distinct result one full order with its step-by-step output. Name any value you had to choose, such as the next cycle's own amount.
- **Why it matters:** it shows which results depend on dates and which on read order.

### M07 · A path trace: variants on the amount and number of own statements
- **Directive:** Starting from H1, in M06, vary one thing at a time:
  - (a) #5 gives $100;
  - (b) #5 gives $105;
  - (c) #5 gives $40;
  - (d) #3 is absent;
  - (e) one more own statement above $0.00 falls between #5 and the last $0.00, once with a lower and once with a higher amount than #5;
  - (f) #5 carries no usable date, if the engine accepts such a statement;
  - (g) #5 and the last $0.00 carry the same date.

  Report results as in M06, over all allowed read orders where feasible. Otherwise state how the orders were sampled.
- **Sufficient evidence:** the distribution of final results per variant, with a trace of one order per distinct result.
- **Why it matters:** H1 is one member of a class; the variants show which of its features the result depends on.

### M08 · A path trace: a second own statement after the first
- **Directive:** Run the histories below at the application root's revision and at `f91b06bc17197723cd85dcfa5470a7666c38262e`. In each, the cycle is due May 1 and its first own statement gives $100, dated Apr 2.
  - H2: $60 paid Apr 14; own statement of $40, Apr 20.
  - H3: $100 paid Apr 14; own statement of $100, Apr 20.
  - H4: nothing paid; own statement of $80, Apr 20.
  - H5: a payment dated Apr 2, the first statement's own date, once of $60 and once of $100; each with no second statement, with a second statement of the remainder on Apr 20, and with a second statement of $100 on Apr 20.
  - H6: $60 paid Apr 14; own statement of $100, Apr 20.
  - H7: H2, then own statement of $0.00 on Apr 28, then the $60 returned May 2.
  - H8: H2 with the second statement dated Apr 14, the payment's own date.

  Run each on a fixed $100 bill and, if the engine supports it, on a bill whose amount varies. Report the result after each email in date order, and the distribution of final results over all read orders that keep each payment before its return.
- **Sufficient evidence:** per history, bill kind and revision: the final result, the figure it was calculated from, and which payments were applied to it.
- **Why it matters:** it documents what a repeated, reduced or restated amount does under each payment state.

---

## Group 3: What is retained about statements and in what order

### M09 · B contract: the records that hold statement figures and balances
- **Directive:** Document every stored or returned record that holds, for a cycle, an expected amount, a balance, a past-due figure, the statement or email a figure came from, or the date a figure is as of. Include every change or effect kind that writes one, among them any named `note_owed` if it exists. For each statement email processed, establish exactly which of its extracted facts remain available later, including when the statement altered nothing else.
- **Sufficient evidence:** every field with optionality and meaning; its producers, readers and validators; whether a new value overwrites, appends to or coexists with an older one; when each change kind is written and when it is omitted; how the record is serialized and versioned.
- **Why it matters:** it shows what a later read has available besides the new email.

### M10 · I joint consistency: ordering and identity among a cycle's own statements
- **Directive:** Establish what the retained records allow a later read to determine about the set of own statements for one cycle: how many there were, each one's date and amount, and their relative order by date, whatever the read order. Cover $0.00 statements, statements read late but dated earlier, two with one date, undated ones, duplicates and resends of the same statement, statements later re-attributed to another cycle, unverified ones, and cycles created by a payment or by the bill's schedule before any statement was read.
- **Sufficient evidence:** for each case, the retained facts with `path:line` and what they do and do not distinguish; pairs of different histories that leave identical records; any existing tie-break.
- **Why it matters:** it shows how far a cycle's statement history can be told from its records.

### M11 · H producer execution model: reading, re-reading and out-of-order mail
- **Directive:** Establish how the engine processes emails: whether each read adjusts held state, recalculates from retained evidence, or both; what happens when an email dated earlier than held evidence is read; what happens when a return is read before its payment; and what happens when the same email is read again, or processing stops between emails or part-way through one.
- **Sufficient evidence:** phases and their atomicity; legal stopping points; the sort or comparison that places late evidence; which results the code or its tests state to be independent of read order, and by what mechanism.
- **Why it matters:** it shows how a result is formed when read order and date order differ.

### M12 · G already-issued state: record shapes across revisions
- **Directive:** Compare the record shapes from M09 as written by the application root's revision with those written at `baa5d7c9a2d40520cb320217923307745d285579` and at `f91b06bc17197723cd85dcfa5470a7666c38262e`. For each shape, establish what the application root's revision does with it on the next statement, payment, return, user action and restore or migration.
- **Sufficient evidence:** each shape with the revision that produces it; how shapes are told apart; any migration or version check; whether each is observed in a store you can read or only producible by the code.
- **Why it matters:** the same record may be read by a revision other than the one that wrote it.

---

## Group 4: What a statement email reveals, and what reads the change list

### M13 · B contract: the facts extracted from a statement email
- **Directive:** Document every field the engine can receive from a statement email about amounts and dates: total due, new charges, previous balance, payments received, past-due amount, remaining balance, minimum due, statement date, due date, reminder or correction markers, statement identifiers, and any others found. Establish which exist in the input contract, which are populated by a template or pattern, and which reach the decision step. State which of them, alone or together, differ between a bill repeated unchanged, a bill corrected to another amount, and a notice of what remains after a payment.
- **Sufficient evidence:** the full input shape with optionality and producers; for each of the three kinds of notice, the literal field values the engine would receive; which pairs the available fields cannot tell apart.
- **Why it matters:** it shows what the decision step receives for each kind of notice.

### M14 · A path trace, with B contract: when an own statement produces a change, and who reads it
- **Directive:** For an own statement that is newest by date, older than one already read, equal in date and amount to one already read, or $0.00, document the exact list of changes and effects the engine returns, including an empty list. Then trace every consumer of that list to where its result is observed: persistence, history or explanation, undo, cards, alerts, reminders, and host-facing contracts. Establish what each consumer does with an extra entry, a repeated entry and an empty list.
- **Sufficient evidence:** the literal list per case; each consumer with `path:line` and its handling; any rule about when a change may be written or must be omitted.
- **Why it matters:** the content of the list is itself an observable contract.

### M15 · C assumption: what the existing tests pin
- **Directive:** Enumerate the tests that exercise a cycle with two or more own statements, a $0.00 after a figure above zero, a return after a $0.00, or permuted read orders. Include any labelled `S-14`, `S-75` (its part `G`), and `C18-*`. For each, record the history, and whether it asserts an exact change list, a final amount, a status, effects, or a property over read orders. State whether any test has an own statement above $0.00 read while a balance is held, then a $0.00 of either kind, then a return.
- **Sufficient evidence:** a table of test → `path:line` → history → assertion kind and literal expectation; the searches used to establish that the enumeration is complete.
- **Why it matters:** it establishes which behaviors are fixed by an exact assertion and which histories no test exercises.

---

## Group 5: What the governing texts state

### M16 · B contract: the meaning of statement amounts, balances and payments
- **Directive:** From the specs under `context/specs/`, and any ruling texts your `CONTEXT.md` permits, document what is stated about: a verified statement's amount and the cycle's expected amount (including document 03 near line 108); a figure treated as a balance as of a date (including 03 near line 161); how the amount owed is calculated from payments (including the numbered steps in document 07); payments a statement's balance already reflects (including `MN-62` in document 05); a second, corrected, repeated or reduced statement for one cycle; a $0.00 own amount or past-due figure; a payment dated on its statement's date; what is restored when a payment is returned; when to ask the user instead of deciding; and whether a result may depend on read order.
- **Sufficient evidence:** each statement located by file and line and paraphrased closely, with short quotations only where wording decides the meaning; the scope each states for itself; topics on which no text was found, with the searches made; pairs of texts that give different answers for one history, with that history.
- **Why it matters:** it separates behavior a text fixes from behavior a text leaves open.

---

## Missions that unblock the most others

1. **M03**: the roles an own statement's amount can take. M05, M07, M08 and M10 are read against it.
2. **M09**: what is retained. M05, M10, M11, M12 and M14 depend on it.
3. **M06**: the literal results for H1 and its read orders.
4. **M16**: which of the documented behaviors a text governs. It needs no code result and can run first or in parallel.
