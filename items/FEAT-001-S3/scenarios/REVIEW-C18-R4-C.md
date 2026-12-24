# Scenario review: S-82, S-80-C18, S-81-C18 (dispatch 2, governing record)

This record governs wherever it differs from the writer's `S-82.md`, `S-80-C18.md` or `S-81-C18.md`. It rests on `rules/`, the inputs files, the writer's files and `ACCEPTANCE.md`. No source code was read and nothing was run. The three supplement inputs files in `in2/` are identical to the ones I worked from blind. `out/REVIEW-BLIND.md` is unchanged.

**Outcome.** The writer and I reached the same money on every row except `18-receipt`. Comparing also moved two of my blind results, `09-f100` (the receipt's rule) and `18-receipt`, from settled to not asserted; section 2 says why.

Short names: 03, 02, 05 = specs; R4R = `REPAIR-4-RULES.md`; NOTES = `S3-DESIGN-NOTES.md`; K = October, L = November, J = September. "Owes" = remaining, in cents.

---

# 1. Agreed rows: the writer's figures stand

Assert these as the writer's files give them, within the limits section 4 sets on cards and notices (4.2 to 4.4).

**S-82**
- Part 1: `01@10-20`, `01@10-23`, `01@10-25`.
- Part 2: `02@10-20`.
- Part 3: `03a@10-20`, `03a@10-25`.
- Part 4: `04-plain`, `04-numbered`.
- Parts 5 to 7: `05@10-25`, `06`, `07`.
- Part 8: `08-higher`, `08-demoted`.
- Part 9: `09-f70`.
- Parts 11, 12, 20: `11`, `12`, `20`.
- Part 13: all 20 rows, with the card limits in 4.4.
- Part 14: `14-due@10-24`, `14-none@10-24`, `14-plain@10-24`.
- Part 15: `15`, `15-nocancel`.
- Part 16: `16-40` unanswered and answered; `16-due`, `16-none`, `16-earlier` unanswered; card limits in 4.2.
- Part 17: `17-one`, `17-TR`, `17-TX`, `17-RX`, `17-three`.
- Part 18: `18-date`, `18-amount`, `18-number`.
- Part 19: `19-replay`.
- Part 21: all 11 rows.
- Part 22: all 19 rows, in every form the inputs list.
- Part 23: all 6 rows.

**S-80-C18:** `z-two-25/one-RFF`, `z-two-25/one-reverse`.

**S-81-C18:** `13-25/sep-A`, `13-25/sep-B`; `04-locator`, `04-template`, `04-digest` at both dates and in all four readings.

**Agreed on money, but only partly asserted (section 4):** `02@10-23`, `02@10-25`, `03b` (all four dates), `05@10-24`, `08`, `09-f100`, `10`, `14-due@10-25`, `14-none@10-25`, `14-num` (both dates), `14-plain@10-25`, `13-25` in one email.

**The replay and "inputs not mutated" checks.** My blind review listed these as not settled only because I could not run them. The rule is settled (NOTES section 8; R4R "Records and replay"). A test must assert, for every decision of every row, the same outcome and rule after encode, decode and replay, and unmutated inputs. That includes rows whose rule is not asserted by value: replay must equal the original, whatever it was.

---

# 2. Differences

## 2.1 `18-receipt`: the receipt's decision
- **Writer:** `R9.ask`, one decision `eventIndex:owner`; K owes 10000. **`ACCEPTANCE.md` (18):** the receipt asks.
- **Mine, blind:** `R9.auto`, dated 10-10; K owes 0.
- **For ask:** NOTES section 4 makes every bound revision an interpretation names a candidate, and restricts an earlier revision only for corrections. Two candidates with an owner give one decision that can only ask.
- **For auto:** 03 "Who owns a claim" matches a new receipt against "every active binding", and says an earlier sender's claims never create a payment. BND-18 and CYC-36 (05) point the same way.
- **Governing result: not settled.** The specs outrank NOTES, but they speak of an email from an earlier *sender*. They do not say that an earlier revision's reading of the current sender's email drops out of the owner count. My blind review called this settled from the source; that was too strong. The writer also reports it as unsettled.
- What to assert is in 4.1. It needs a recorded ruling before the receipt's rule or K's amount is pinned.

## 2.2 `09-f100`: the receipt's rule
- **Writer and mine, blind:** `R9.kept_as_evidence`.
- **For kept:** A21 (2) ties a receipt to "the email's own" failure without the condition it puts on failures read earlier.
- **Against:** 03 "A failure tied to a payment" ends "A receipt not tied to it is a new payment". F is tied to `e0` by S0 (7000, 09-10). R(10-01) is 10000, three weeks later, and is not tied to `e0`. Read so, it is new and asks `two_cycles`, as in `09-f70`.
- **Governing result: not settled**, because 03 outranks A21 and pulls the other way. Money is the same either way. `ACCEPTANCE.md` (9) requires only that the return alerts. What to assert is in 4.1.

## 2.3 `16-due` answered
- **Writer and mine, blind:** the same sequence results, working the answer as the inputs define it.
- **Governing result: withdrawn.** The answer stores a **due** amount as a payment. 02 "Field meaning" takes a received claim's amount "only from a paid amount", and MN-27 says a due amount never becomes a paid amount. What Record stores on such a card is not settled. Do not run the answered form. The unanswered form stands in full.

## 2.4 `03b@10-18`, `@10-20`, `@10-22`: "no card"
- **Writer:** "no card, no ask, no alert".
- **NOTES section 6 item 18:** an Auto that creates a payment makes a `payment_row` card (undo, remove; low).
- **Governing result:** no ask card, no `R9.ask`, no `R6.open.alert`. The `payment_row` card of the one Auto **is** expected. Money is as the writer has it.

## 2.5 `13-25/one-interpretation`
- **Writer:** "refused: no proposal, inputs not mutated". **Mine:** the refusal's form is not settled.
- **Governing result:** the call is refused, returns no proposal, and leaves its inputs unchanged. The form of the refusal is not asserted (4.1).

## 2.6 Additions that are not disagreements
- `13-one` reason `ask_unverified`: R4R (C10e) names it. Assert it.
- `21-reported`, `23-later-25` against `23-notice-first`, and `23-older` give results that depend on reading order or look odd to a user. Both of us reach them, `ACCEPTANCE.md` pins them as present behavior, and they are asserted as pinned.

---

# 3. Corrected inputs

Each value here replaces the inputs file's text.

1. **S-82, `16-due`.** Run unanswered only. The sentence "Run also **answered** for `16-40` and `16-due`" becomes "Run also **answered** for `16-40`".
2. **S-82, part 9.** `09-f100` is the acceptance form: the header of C18-10z4 makes every claim $100 unless said, so F(10-05)[S0] is 10000. `09-f70` (7000) is an extra row and stays.
3. **S-82, one-email rule: add** (R4R, closing review C20): "The resolvers offer every reading an event has for this bill to the other side, an earlier revision's reading included." `18-date` needs it.
4. **S-82, reported failures: add:** "The condition 'no payment on record that it tied to' is stated for failures read earlier. Whether it also applies to the email's own failures is not settled (`09-f100`)."
5. **S-82, owner rule: add:** "Whether an earlier revision's reading of a new receipt counts as an owner is not settled (`18-receipt`)."
6. **S-82, relation step 3: add:** "No precedence is stated when a receipt fits one failure before it and one after it (`05@10-24`)."
7. **S-82, relation step 2: add** (A29 (4)): "Within 5 days of a payment counted on one cycle, a receipt whose own date already falls in a later open cycle's window asks (`other_accepted`)." No S-82 row reaches it.
8. **S-82, `22-id-nov-failed`.** The setup governs: `s1` is live (lifecycle scheduled), dated 11-15, `scheduleId S5`. "Failed" is the claim's kind. Run F(10-25)[S5] only.
9. **S-82, part 22.** "Read alone" does not apply to `22-nov-cancel-first` and `22-nov-cancel-second`, which have a second email Q(10-25), or to the retry `-after` rows, which have the statement email.
10. **S-82, part 6.** `ACCEPTANCE.md` gives no amount for October. The inputs' 10000 stands.
11. **S-81, `13-26`.** The shape "one event with one interpretation holding the three claims" is the one S-81-C18 says the contract refuses. Treat it like `13-25/one-interpretation`: assert the refusal and nothing else. Its other shapes stay.
12. **S-80 and S-81, window rule.** Read "the previous cycle's paid mark" as "the date of its latest counted payment, when that cycle is settled" (R4R, ruled 2026-12-24). No C18 row changes.
13. **S-80 and S-81, other rules.** Read `R9.kept_as_evidence` with "and trust is not `mismatch`" (C10e). Read the later end inside one email with the lone-pair rule and with "a correction that belongs to a payment the same email schedules keeps the ordinary end" (C10d). No C18 row changes beyond those replaced.

**C18-10u** (a pair whose halves have different dates) does not arise: no row pairs a user's entry with an email payment.

---

# 4. Not asserted

## 4.1 Row by row

**`05@10-24`** (every index order)
- Must assert:
  - F(10-07) is `R6.open.alert` on K, nothing tied.
  - X(10-24) is `R6.same_email`; there is no alert on L.
  - No payment is stored or ended; K owes 10000, counted 0; L owes 8000.
  - The receipt is not `R9.auto`.
- Must not assert: whether the receipt is `R9.ask` or `R9.kept_as_evidence`, its relation, or any card. `ACCEPTANCE.md` (5) says it asks, as present behavior; no rule confirms it.

**`09-f100`** (every index order)
- Must assert:
  - F(10-05)[S0] is `R6.failed.reopen` on J; `e0` is failed with `endedOn` 10-05 and its allocation reversed.
  - X(10-25) is `R6.open.alert` on L, nothing tied.
  - No payment is created; the receipt is not `R9.auto`.
  - J owes 7000, counted 0; K owes 10000, counted 0; L owes 8000.
- Must not assert: whether the receipt is `R9.kept_as_evidence` or `R9.ask`, its relation, or any card.
- `09-f70` is asserted in full, including `R9.ask` with `two_cycles` naming J and K.

**`18-date`** (every index order): **settled, assert in full**, from R4R C20.
- X is `R6.open.alert` on L; the return's one owner is `b77`/1.
- The receipt is `R9.ask`, relation `failed_after`, card `receipt_after_return` (record, reject), naming no payment.
- Nothing stored or ended; K owes 10000; L owes 8000.

**`18-receipt`** (both index orders)
- Must assert:
  - X(10-25) is `R6.open.alert` on L, nothing tied.
  - The receipt is not `R9.kept_as_evidence`.
  - No payment is ended. At most one payment is stored; if there is one it is 10000 dated 10-10, never 10-03.
  - K's remaining plus counted is 10000; L owes 8000.
- Must not assert: `R9.ask` or `R9.auto`, the event key, the card, or K's remaining by itself.
- When a ruling is recorded, use one of these whole:
  - *Ask:* one decision `eventIndex:owner`, `R9.ask`, nothing stored, K owes 10000 (the card kind still needs naming in the ruling).
  - *Auto:* `R9.auto` by `b77`/1, one payment 10000 dated 10-10, K owes 0.

**`16-due`**
- Must assert, unanswered, in AB, BA and all six own-email sequences: R2 is `R9.ask` in every one, and K ends owing 10000, counted 0. R1's payment, where it was recorded, is failed with `endedOn` 10-25.
- Must not assert: anything after an answer to R2's card.

**`13-25/one-interpretation`** (and that shape of S-81 `13-26`)
- Must assert: the call is refused, no proposal comes back, the inputs are not mutated.
- Must not assert: the error's type, code or message, or which layer refuses.

## 4.2 Rows that depend on which of two receipts is decided first

No rule orders two claims of one kind. A test must assert the following in every index order, and must not tie either alternative to an index order.

| Row | Must assert | Must not assert |
| --- | --- | --- |
| `02@10-23`, `02@10-25` | X alert on L; exactly one receipt `R9.auto` and the other `R9.ask` with `another_payment_email`; one payment 10000; K owes 0 | which receipt is which; the payment's date beyond "10-01 or 10-08" |
| `03b@10-18`, `@10-20`, `@10-22` | X `R6.same_email`; R(10-03) `R9.auto`; one payment 10000 dated 10-03; no ask, no alert; K owes 0 | whether R(10-08) is `R9.same_payment` or `R9.kept_as_evidence` |
| `03b@10-25` | X alert on L; one `R9.auto`, one `R9.same_payment`; one payment 10000; K owes 0 | which is which; the date beyond "10-03 or 10-08" |
| `08` | X alert on L; one `R9.auto`, one `R9.same_payment`; one payment 10000; K owes 0 | which is which; the date beyond "09-19 or 09-24" |
| `10` | X alert on L; one `R9.auto`, one `R9.same_payment`; one payment 10000 with number C1; K owes 0 | which is which; the date beyond "10-01 or 10-08" |
| `14-due@10-25`, `14-none@10-25` | X alert on L; R1 `R9.auto` 10000; R2 `R9.ask`; K owes 0 | R2's relation and card |
| `14-num@10-25`, `14-plain@10-25` | X alert on L; R2 `R9.auto` 5000; R1 `R9.ask`; K owes 0 | R1's relation and card |
| `14-num@10-24` | X `R6.same_email`; R2 `R9.auto` 5000; one payment in all, and R1's 10000 is not stored; K owes 0 | whether R1 is `R9.kept_as_evidence` or `R9.ask`; its card |
| `13-25/events-A`, `events-B`, `shared-event` | X alert on L; R50 `R9.auto` 5000; R `R9.ask`; one payment; K owes 0 | R's relation and card |
| `16-40`, `16-due`, `16-none`, reading AB | R1 `R9.auto`; R2 `R9.ask`; X `R6.failed.reopen`; K owes 10000 unanswered (`16-40` answered: 6000) | R2's card |

**The cards are settled where the reading order fixes them, so assert them there:**
- R2's card in BA, `A1,B,A2`, `A2,A1,B`, `A2,B,A1`, `B,A1,A2`, `B,A2,A1`: `partial` for `16-40`, `ask` for `16-due` and `16-none`.
- R2's card in `A1,A2,B`: `another_payment_email`.
- `16-40` answered, `A2,A1,B`: R1 asks with `another_payment_email`.

## 4.3 Notices several cycles could own
In `21-control`, the `21-stored-*` rows, `21-reported`, the retry rows, `23-later-*` and `23-same`: assert `R8.notice` and that no scheduled payment or allocation is stored. Do not assert the event key in the one-interpretation shape, or how many `payment_scheduled` events there are.

## 4.4 Part 13 cards
- **`receipt_after_return` rows** (`13-rep*`, `13-stored*`): assert everything R4R C10e names: kind, `record` and `reject`, `verified: false`, reason `receipt_of_returned_payment`, and the payment named (`e100`, or none).
- **`13-one`:** assert `ask`, `verified: false`, reason `ask_unverified`.
- **`13-one-paid`, `13-one-twocycles`:** assert the card kind, `verified: false`, and the payment (`e1`) or cycles (J, K) named. Do not assert a reason code.
- **`13u-one@10-25`:** assert `ask` and `verified: false`. Do not assert the reason code: R4R names it only for a failed signature.
- **The return, in every `13-one*` and `13u-one` row:** assert `R5.review`, card `failure_unverified`, no change. Do not assert the occurrence or payment it names.

## 4.5 Not run
A numbered **return** naming a scheduled payment whose date has not come. The rules do not settle whether the date condition applies to a match by schedule ID. No row covers it.

---

# 5. Differences from `ACCEPTANCE.md`

| Case | Finding | Text wrong or loose |
| --- | --- | --- |
| (16) "With October's receipts recorded where they ask ... the same" | Holds for the $40 receipt. For "no paid amount" there is no paid amount to record. If the due $100 were stored, October would show 0 owed in most sequences, so the sentence cannot be required there | **Wrong as written** for that form. It should say: the $40 form only |
| (18) receipt read as 10-10 and 10-03: "the receipt asks" | Follows NOTES section 4; not confirmed by 03 | **Needs a ruling** (2.1) |
| (5) returned 10-24: "the receipt asks" | No rule gives a precedence between the two failures | **Needs a rule**; until then not asserted |
| (3) "nothing shown" | No ask and no alert, but the Auto has its `payment_row` card | **Loose** |
| (21) "`R6.failed.reopen` with its alert" | The decision is Reopen; its event is `payment_reopened` (high), not `R6.open.alert` or `payment_failed` | **Loose** |
| (8) "receipt terms short of Auto" | Does not say which terms. `08-higher` (20000 owed) and `08-demoted` both meet it | **Loose** |
| (6) | Gives no amount for October; 10000 is used | **Loose** |
| (9) | The failure's amount is only implied by the header ($100). The receipt's result is not stated | **Loose** |
| (22) "D-014's dates" | The D-014 in `rules/` gives no such dates. The dates in the case itself are complete, so they are used | **Loose** (reference only) |

Every other required outcome in C18-10z4 and in the changed parts of C18-10z3 matches both workings.

---

# 6. Synthetic records checked against what they stand in for

**Sound**
- **Failed `e100`** (lifecycle failed, `endedOn`, allocation reversed that day) matches 03's failed payment. Source `recorded` in the 20000 rows is right: a payment below what is owed cannot be Auto.
- **`e1`, `e0`, `e50`:** `recorded`, with live allocations no larger than the payment. J staying `open` on the host while email payments cover it is right: the host does not hold email payments.
- **`h0`:** intent settled, host K remaining 0 and settled. An ended entry is a failed overlay, not a host change.
- **Verdicts:** `mismatch` is class `failed` without `duplicated_header`; `unsigned` is its own class. Both match 02's table.
- **X, F and Q** carrying one amount with meaning `paid`: a correction uses its one amount whatever its meaning (NOTES item 8).
- **L expected 8000 against host 10000:** a statement's amount governs what is owed.

**Usable, with a limit**
- **`s1` on L dated 09-22 or 09-25 (part 22).** The engine would not place a notice of that date on November: November opens 10-12 or 10-25. `ACCEPTANCE.md` (22) states November, so keep it. Of the rows with those dates, only `22-id-0922` reads the cycle: `R6.open.alert` holds because `s1` is on L, which is open. The others match by amount and date alone.
- **No stored cycle for K, or for L in the no-statement form, while a payment is allocated there.** `FIXTURES-A.md` lists a stored cycle for every occurrence holding email state. A stored cycle with no statement date and no expected amount gives the same windows and amounts, so no result changes.
- **`b77/0` has `autoLevel auto` but no payment recorded under it.** The two disagree (`auto` means a recorded payment). No asserted result reads it.
- **`14-due` and `16-due`:** the due amount carries `loc-77`, the binding's paid label. A real due amount would come from another label. No result reads it, because the amount's meaning already bars Auto and any tie. Keep it as written.
- **`04-template`, `04-digest`:** a template amount on a label binding (no `directoryEntryId`, no `autoBasis`) is not a normal reading. It sits on the return, whose rule does not read the source, so it serves its purpose: showing the source is not compared. It must not be reused on a receipt that expects Auto.
- **The supplied reported failure** is described as "current sender". `ReportedFailure` carries no revision (R4R), so that is a condition the test's setup meets, not a field to set.
- **Answers in `16-40`** are built by the test as stored payments. They show how later reads treat such a payment, not what the card's action writes.
