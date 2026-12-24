---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-23
---

<!-- gate_round uses the skill's vocabulary (1 | 2). The dispatch calls this scoped re-gate 8 of 8. -->

# Gate Verdict: C12-1, re-entry 3 (drop C10a's payment floor; one correction end for three readers)

**Verdict: (d) incomplete, with one missing element.** The engine mechanism fits, and I found no defect in it. What is
missing is the exact obligation on S6 for `reportedFailures`. The delta rewords that contract, and either way of reading
the new wording lets a returned payment read as paid in one reading order. The wording it replaces does not. No engine
code in this slice has to change to fix it.

## Proposal (verbatim summary)

C10a loses the step that raises a correction's end to the day after the cycle's latest counted payment. The end becomes
the later of the ordinary end and an end worked from the payment's date and the next due date. The three readers that tie
a failure to a payment by amount choose their end with one function. In one email, that later end applies only when the
return and the receipt are both "acted on", a test made on each event read alone. A stored decision keeps related events
whole so that replay can repeat the test. The S6 obligation behind `reportedFailures` is reworded "to the same rule".
Late returns (X42) stay open as the next piece of work and a condition of release, by the owner's decision DC-8.

## Inline Map

Inline, unreviewed. Read at `/home/claude/ep-src`, baa5d7c, clean before and after.

- `relate.ts:80-96` `windowOpens`: returns the stored statement date if there is one. Otherwise it starts from the
  due-derived opening and only raises it, by the previous cycle's last counted payment when that cycle is settled.
- `relate.ts:114-146`: ordinary end, and `correctionWatchEnd` with the payment floor at 140-143.
- `owner.ts:624-709` `resolveCorrection`: the stored reader. It already picks its end by current sender, kind and date
  meaning (642-643). Lines 699-705 give `same_email`.
- `owner.ts:293-332`, `474-485`: `namesReceived`, `watchedAt` and the receipt reader. All use the ordinary end.
- `owner.ts:93-98`: `emailClaims` drops the binding, revision and event a claim came from.
- `decide.ts:168-207`: each event is resolved once, against the state at that point. Order is statement, past due,
  failure, cancellation, receipt.
- `decide.ts:1127-1156` `contextOf`: keeps the complete state, but trims other events to the focal bills' readings.
  `replay.ts:50-59` rebuilds from it.
- `rules.ts:57-60`, `03:42`, `02:142`: a verified correction found in spam still counts. A receipt found in spam does not.
- `types.ts:61-67`: the S6 contract for `reportedFailures`. S6 is unbuilt.

## Assumption Ledger

I built the delta in a disposable copy (`/tmp/gate191/new`) and compared it with an unchanged copy
(`/tmp/gate191/base`). "Run" below means those copies. They are observations, not the slice's proof.

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | The payment floor causes C12-1; without it the example leaves $100 in every order | verified | `relate.ts:140-143`. Run, 24 orders, asks answered on October: base $200 in 2 and $100 in 22; new $100 in 24 |
| 2 | Where the next cycle has a statement date, the end depends only on the mark, cadence, next due date and that date | verified | `relate.ts:81-82`, `67-70`, `127-131`: no payment is read once the floor is gone |
| 3 | Where it has none, the correction end equals the ordinary end | verified | `relate.ts:83-95`: same start, only raised |
| 4 | D-014's named case survives | verified | Run, payment stored: Oct 25 return leaves $100 with the statement read before or after; Oct 26 leaves $0 both ways |
| 5 | X35: the readings of one receipt and its return agree | verified | Run, Oct 25 return: base $100 receipt-first and $0 otherwise; new $100 receipt-first, return-first, two events, one event. Oct 24 and Oct 26 also agree |
| 6 | The same-email reader needs the "acted on" test | verified | Run with the test removed: 40 of 20,000 random emails newly match no separate reading |
| 7 | With the test, no one-email result newly differs from every separate reading | verified | Run, 40,000 random emails over senders, probation, accounts, twin bindings, folders, signatures, a stored payment and a third claim: 0 new (143 and 136 older cases, identical on both builds) |
| 8 | Everything the engine would record as paid passes the test, so a return is not dropped while its receipt counts | verified, as far as sampled | `rules.ts:191-196` needs one owner, current sender, accepted signature, inbox and relation `new`: a subset of the test. No new case in row 7 |
| 9 | Replay needs related events whole, and that is enough | verified | Run with `contextOf` as built: replay fails on 124 of 20,000. With whole events: every decision replays after a JSON round trip, and reversed supply order changes nothing |
| 10 | State, version 2 and decoder need no change | verified | `contextOf` already stores every binding and bill; `replay.ts:78-88` checks only that `otherEvents` is an array |
| 11 | Exactly the S-71 expectation (five modes) and four S-77 rows change | verified | Run, full suite: 9 failures, those nine; 1,119 pass |
| 12 | The public `resolveOwner` can keep the ordinary end | verified | `owner.ts:114`; no caller in `src` outside tests. The new input field is optional |
| 13 | Limit: a late return on a later-settled cycle ties only while November's statement is not stored | verified | Run, Nov 2 return: $100 without the statement, $0 with it |
| 14 | Limit: a receipt's cycle can change with another payment, five orders to one | verified | Run, $80 receipt answered onto November: $80 in five orders, $0 in one, on both builds |
| 15 | **"The same rule" states S6's obligation correctly** | **wrong** | See Missing Elements |
| 16 | DC-8, P37, X38 to X43 and the designer's own sweep counts are as described | unverified | Their records are withheld from this gate. Not load-bearing: rows 1 to 14 rest on my own reading and runs, and DC-8 is taken as given |

## Verdict & Reasoning

**What fits.** Dropping the floor removes an input rather than adding one, and it restores 03:155 plus the due-derived
opening that D-014 needs. Choosing the end in one function matches how the stored reader already works. The "acted on"
test reuses `resolveEvent` instead of listing exclusions, and both negative controls show it and the whole-event context
are needed. The test exceptions are complete and correctly named. The limits I could check are accurate, and unchanged
where the delta says so. The rejected alternatives are real ones.

**What does not.** `reportedFailures` is a seam: S6 writes it, the engine reads it. The delta changes its contract in one
sentence, "only failures the engine acted on and tied to no payment, the same rule". That is not the right set under
either available reading, so the reader for "a receipt read after the failure" does not yet have a correct input
contract. Under the altitude contract an inexact seam blocks, and row 15 is load-bearing for that reader. That rules out (a).

It is not (b) or (c), because no pattern or boundary has to move. It is not (e), because no owner decision or discovery
is pending: 03:42 and 03:21 already settle the answer.

## Missing Elements (verdict d only)

### M1. The exact set of failures S6 must supply

October owes $100. All mail is verified and from the current sender. November's statement is dated Oct 20.

| Reading of the new sentence | Case | Receipt read first | Return read first |
|---|---|---|---|
| The four listed conditions, literally ("the email is in the inbox") | Return found in spam, dated Oct 20 or Oct 25; receipt of Oct 10 in the inbox | $100 owed | **$0 owed** |
| By outcome ("the engine acted on" it) | One email holds a return and its receipt, decided `R6.same_email`, outcome Ignore. A second receipt of that payment, dated Oct 11, arrives separately | $100 owed | **$0 owed** |

In the second case, "return read first" means the combined email is read before the second receipt.

- The inbox condition is right for the same-email reader, because the receipt shares the folder and a receipt in spam
  never counts. It is wrong for a stored failure: 03:42 and 02:142 let a verified return from spam count, and the engine
  alerts on it.
- "Acted on" by outcome drops a return that ended as `R6.same_email`, although it still tied to no payment on record.
- The present comment ("verified, that tied to no known payment") covers both cases. For a return inside the ordinary end
  (Oct 20 above) both orders give $100 today, so either reading would undo behavior that is right now.
- "Only" sets an upper limit. The engine needs S6 to supply all of them.
- Rewording is still justified: the present comment also admits a return from a sender on probation, which changes nothing.

**Wording that closes it.** With exactly this set, both cases above give $100 in both orders (run):

> Every failure, return and cancellation read earlier for the candidate bills, within 35 days of its effective date, whose
> own decision had one owner, that bill's current sender; a signature accepted for that sender; a sender not on
> probation; and no payment on record that it tied to. It counts whether it was found in the inbox or in spam, and also
> when it was decided `R6.same_email`. Trash, copies and set-aside mail are excluded.

The delta's sentence and the reworded `types.ts:61-67` comment should both say this in place of "the same rule". The S6
obligation should carry the two cases above as its acceptance rows.

## Notes (not findings; none changes the verdict)

- **N1. An unverified receipt read after a known return, between the two ends.** "Both claims are acted on" can be read as
  applying to this reader or not. One reading keeps the receipt as evidence, the other asks. Both leave $100 owed, and
  both pass the same tests. The build should pick one and pin it.
- **N2. D-014 with the receipt itself unread.** With the payment on record, the named case holds in both orders. When the
  receipt, the $0.00 past-due statement and the Oct 25 return are all still to be read, October ends at $100 in the two
  receipt-first orders and $0 in the other four. Both builds do this. The delta's guarantee excludes figures of this kind
  ("X38 to X41"), so it should not be cited as closing this case. Confirm that X42's scope includes it.
- **N3. Identity in replay.** Replay builds the focal event separately from the email's event list (`replay.ts:50-52`), so
  a test that matches claims by object identity must use the focal event's own objects. My build did, and replayed.

## Coverage and limits

The one-email comparison covers money owed on four cycles, not every card or notification. The random emails held two or
three claims, on monthly fixed bills only. Lineage moves, credits and schedules were covered only by the existing suite.
An earlier 45,000-email run used a faulty random generator and is not counted.

## Resolution Record

