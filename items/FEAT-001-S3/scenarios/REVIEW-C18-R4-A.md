# Comparing review A: S-79, S-77-C18, S-71-C18

This is the governing record wherever it differs from the writer's files. Compared: the writer's three expected files and `RESULT.md`, `ACCEPTANCE.md`, the earlier `S-71.md`, `S-77.md`, `REVIEW-C18-2.md` and `REVIEW-C18-4.md`, and my blind working (`REVIEW-BLIND.md`). Everything was worked by hand from the rules. No code was read or run. All data is synthetic. Dates are 2026; money is cents, written `remaining / settled / total`.

**Result.** No figure, end date or ended payment in the writer's files is wrong. One row I had left open (u-pair-26) is now settled in the writer's favour. One property (10aa part 2) needs a tighter meaning of "ended payments" before it can be tested. The inputs need the corrections in section 3.

"Alert on K" or "alert on L" below means `R6.open.alert`, outcome alert, on that cycle, with `payment_failed` high.

---

## 1. Agreed rows: the writer's figures and decisions stand

**S-79**
- U: u1, u2, u3, u-pair-25, in every listed form and both orders.
- U2: u2-a, u2-b, u2-c, u2-d, u2-a-shared, u2-b-shared, in every listed order. Read "ended" as in 2.2.
- V: v-100-d26, v-50-d15, v-50-d16, v-far-d14, v-far-d15.
- W: w1-paid, w1-sent, w1-cancel, w2-return-first, w2-statement-first; and w1-old except the one decision in 4.1. The W1 pairs and the W2 pair **disagree by order**, and a test must pin both results.
- X: x1, x1-exp, x2, x2-exp, x3-swap, x3-swap-exp, in forms H and E.
- AA: aa1-A, aa1-B, aa2-A, aa2-B, aa3-A, aa3-B, and properties 1 and 3.
- Every ordinary end and correction end the writer states.

**S-77-C18**: same-email-hypothetical (shape (a), and shape (b) at both indices); floor-open, floor-settled and floor-pair, each at Nov02 and Oct25; replay equal in every run.

**S-71-C18**: every case and focal event. The writer's nine "added" entries are the nine I marked independently: B focal 0; C focal 0 and 2; D event 4; I pastdue focal 1; I statement focal 0 and 2; I primary focal 0 and 2.

---

## 2. Differences

### 2.1 u-pair-26

- Writer: the 10000 return of Oct26 is untied.
- Mine (blind): not settled, because the rules I had did not say which half's date a pair is matched by.
- Settled by: C18-10u, "a pair is matched by its email half's date". This agrees with notes A21 (1), "counts once, as that attempt".

**Governing result, forms PL and PI, both orders.** The mark is Oct10, the end is Oct25, and Oct26 is later.

| Return | Decision | Effect |
|---|---|---|
| 10000 on Oct26 | alert on L (home cycle, opened Oct20) | nothing ends; no overlay, reversal or status change on either half |
| 5000 on Nov3 | alert on K | P50's pair ends Nov3, both halves |

K **10000 / no / 10000**. L 8000 / no / 0. The orders agree. K before the second return: 5000 / no / 15000 if the 10000 return is read first, 10000 / no / 10000 if the 5000 return is. The host half's own end would be Oct26, so a test that sees 20000 has matched the wrong half.

u-pair-25 ties under the same rule: mark Oct10, end Oct25, return Oct25. Both halves of P100's pair end Oct25.

### 2.2 Property 2 and "ended payments" (10aa part 2; also U2 and aa2)

- Writer: yes, the same remaining, settled, totals and ended payments in every order. The writer's U2 table heads the column "Ended or never counted".
- Mine: the money agrees, but the stored ended payments do not.
- Settled by: C10d and spec 03 "Watch period". A receipt read after a failure it ties to is kept as evidence, and a receipt kept as evidence stores no payment. So in return-first orders there is no payment to end.

**Governing result.** For each transfer, compare across orders whether it is **counted**, not whether a failed record exists. In every order assert the same remaining, settled and total, and the same set of counted transfers. The stored record depends on the pair's own order:

| Pair | Receipt read first | Return read first |
|---|---|---|
| **Tied** (u2-a and u2-d 10000; every F50; aa2-A 6000; aa2-B 5000) | `R9.ask`, recorded on K; then alert on K. One attempt, failed, `endedOn` = the return's date, allocation reversed | alert on L; then `R9.kept_as_evidence`, ignore. **No attempt, allocation or overlay** |
| **Untied** (u2-b and u2-c 10000; aa2-A 7000; aa2-B 8000) | `R9.ask`, recorded; then alert on L. One accepted attempt with a live allocation | alert on L; then `R9.ask`, recorded. The same accepted attempt |
| **Same email** (u2-a-shared and u2-b-shared 5000) | not applicable | either index: `R6.same_email`, ignore; `R9.kept_as_evidence`, ignore. No attempt, no alert |

Property 1 starts from stored payments, so there the ended payments, with their end dates, must be strictly equal in every order.

**What a generator must respect**
- Part 1: distinct amounts; a statement date on every later cycle; one return or failure per payment, dated on or after its mark.
- Part 2: a statement date on the next cycle; two distinct amounts; each return dated on or after its receipt.
- Part 2, a receipt dated on or after the next cycle's statement date, which K and L could both own: draw its return either inside both cycles' ends or after both. The rules do not say which cycle's end an unstored receipt uses then. U2's R50 is safe: Nov3 is inside K's Nov15 and L's Dec6.
- Part 3: no condition. Correction end = ordinary end for every state and mark, including when there is no next cycle.

### 2.3 The shared-email rows: same result, corrected reason

- Writer: `R6.same_email` and `R9.kept_as_evidence`, because Nov3 is inside the ordinary end.
- Mine: the same.
- The restated rule in the inputs would give another answer if read literally. Read alone, R50 (Nov1) could belong to K or L, so it has no single owner (notes A13 (2)) and is not acted on. The inputs then say it explains nothing, which would leave F50 as an alert.
- Settled by C10d: when the condition is not met, "the ordinary end applies, as today".

**Governing result:** the writer's. Do not assert whether R50 is in the acted-on set.

---

## 3. Corrected inputs

### 3.1 Rule text, S-79 section 2 "Receipts (C10d)" and the same passage in S-77-C18

Replace "In one email, a receipt explains a correction only when both claims are acted on" and "A correction explains a receipt when the correction is acted on" with:

> In one email, a receipt explains a correction up to the **correction end** when both claims are acted on, and up to the **ordinary end** otherwise. A correction explains a receipt up to the **correction end** when the correction is acted on, and up to the **ordinary end** otherwise.

### 3.2 S-79

| Place | Problem | Use |
|---|---|---|
| Section 2, correction matching | no rule for halves with different dates | "A pair is matched by its email half's date" (C18-10u) |
| Section 2, correction matching | omits conflicting numbers | "by amount and date, with no conflicting confirmation number". No row depends on it |
| Section 2, combined view | "Settled = remaining 0" | "remaining 0 **and no payment flagged**". No row has a flagged payment |
| Section 2, closures (needed by property 1) | not restated | a closed cycle owes 0. A statement's closure is a 0 balance as of its date (notes A30). A reopen clears the closure (A15 (8)) |
| Section 3, form E and the E half of PL and PI | `revision`, `bindingRevision` missing | both 1. In w1-old, `bindingRevision` 1 is the **earlier** revision |
| Section 3, PL | "`mergedAt` on the date" is not an instant, and is unclear for u-pair rows | that date at 15:00:00.000Z; for the u-pair P100 pair, `2026-10-12T15:00:00.000Z`. Only its presence is read |
| Section 5, shared email | no sent date | sent `2026-11-03T13:00:00.000Z`. Not read by any result |
| Section 5, "records it" | the card's answer is not named | one accepted attempt for the receipt's amount and date, on K. **No settled amount** (it is not "That was the whole bill") |
| Section 6 | "both orders" for rows with one return | v-far-d14 and v-far-d15 are single runs |
| Section 7, W2 statement claim | date meaning not stated | kind `statement`, `effectiveDate` Oct20, `dateMeaning statement`, one amount `{usd, 8000, due, locator, loc-due}`, `plainTextAgrees` true. No past-due amount |
| Section 8, one email of three events | no sent date | sent `2026-11-21T13:00:00.000Z`. Not read by any result |
| Section 9, property 2 | conditions missing | those in 2.2; the stored statement date comes from C18-10aa |
| Section 9, aa1-B | "C has no expected amount" suggests aa1-A gave it one | C has no expected amount in **both**, and owes 10000 in both |

### 3.3 S-77-C18

| Place | Problem | Use |
|---|---|---|
| Base, `lastPaid {10000, Oct10}` | contradicts same-email-hypothetical, which has no stored payment | for that row `{10000, 2026-09-04}`. The floor rows may keep the given value; no row reads it |
| Floor rows, K owed 20000 with a bill amount of 15000 | looks contradictory | keep both. The occurrence's owed amount is the one read |
| "What it replaces" | incomplete | the list in 3.4 |

### 3.4 What the S-77 supplement replaces

I checked `S-77.md` and `REVIEW-C18-4.md`. **`S-77.inputs.md` was still not supplied, so its lines 10 and 16 are not checked.**

Correctly identified:
- `S-77.md:50-61`, the floor section.
- `S-77.md:98`, the same-email-hypothetical row. The inputs do not give its line; the writer's `RESULT.md` does.
- `S-77.md:107`, only the words "reported-failure ... extension", and only for payment-dated failures and returns. The credit half and the rest of the line stand. That line does not mention same-email receipts, as the writer says.

Also superseded, but **not named** by the supplement:
- `S-77.md:99`, reported-failure-watch. The **result** stands: no receipt, so no counted payment, end or add-back. The **reason** "Oct25 does not extend that ordinary Oct24 watch" does not: a payment-dated failure in `reportedFailures` now ties a later receipt up to the correction end. Do not assert that sentence.
- `REVIEW-C18-4.md:75`, the floor row (E Nov02, end Nov02, "Nov02 exactly"). Governing: W Oct24, provisional end Oct25, correction end **Oct25** in all three rows. Oct25 ties and Nov02 does not.
- `REVIEW-C18-4.md:77`, floor-settled. Its after-state, 15000 / no / 5000, is right, but it now follows the **Oct25** return, not Nov02.
- `REVIEW-C18-4.md:80`, "Same-email hypothetical receipts and reported failure evidence do not become stored actual-transfer candidates". Still true of stored candidates. It no longer means the correction end is not used for them.
- `REVIEW-C18-4.md:81`, the last sentence, on the "ordinary watch for same-email receipt/report pairs". For payment-dated failures and returns from the current sender it is now the correction end, on C10d's conditions.

Other mentions of the counted-date floor in `S-77.md` (base, minimum14, nonmonthly, canceled-next, rivals) no longer state a rule, but no figure there changes.

### 3.5 What the S-71 supplement replaces

Checked against `S-71.inputs.md` (as `ref-S-71.inputs.md`), `S-71.md` and `REVIEW-C18-2.md`.

Correctly identified:
- `S-71.inputs.md:26-28`, the "keep other interpretations ... dropping empty other events" clause.
- `S-71.md`, case D, "For related events ..." (lines 114-120).

Also superseded, but **not named**:
- `REVIEW-C18-2.md:50`, "only A1 of event4". Governing: event 4 whole, A then U.
- `REVIEW-C18-2.md:69`, "retain matching other interpretations in either". Governing: retain the whole event.

Unchanged:
- `REVIEW-C18-2.md` gives a **one-event** form of case A for C18-11a (statement and receipt both in event 0). It has no other event, so `otherEvents` is `[]`. The A rows in S-71-C18 are the literal two-event form. A test must not mix them.
- The S-70 control added by that review (events 9, 10, 11, all A1) keeps both other events for each focal event, as before.
- Case H is not in the inputs' list. Its valid inputs come from other cases and carry those cases' `otherEvents` under the new rule.

---

## 4. Not asserted

| # | Point the rules do not settle | Still assert |
|---|---|---|
| 4.1 | **w1-old, P50's return read first:** the rule, outcome, owner and event of the second decision, on the 10000 return. Spec 03 limits an earlier sender to correcting its own payments inside their watch; the notes give an untied correction to the home cycle. So `R6.no_owner` or `R6.open.alert` on L | the first decision is `R6.failed.correct`; P50 ended Nov3; P100 accepted with a live allocation; no payment change in the second decision; K 0 / yes / 10000; L 10000 / no / 0. The other order in full |
| 4.2 | **x1-exp, x2-exp, x3-swap-exp as one email:** which event is the reopen. 03 orders claims by kind, not among same-kind claims of different events | exactly one `R6.failed.reopen`; every other tied return is alert on K; in x2-exp the 5000 return is alert on M and never the reopen; final money and ended payments. As **separate** emails the first tied return read is the reopen: assert it |
| 4.3 | **Same-email pairs** (S-77-C18 same-email-hypothetical; the shared U2 rows): the occurrence written on the two decisions | both rules, both outcomes ignore, no change, card or monitoring event, and the money |
| 4.4 | **Shared U2 rows:** whether R50 counts as acted on | as 4.3 |
| 4.5 | **An unstored receipt two open cycles could own:** which cycle's end it uses | nothing for a return between the two ends; exclude it from the generator (2.2). U2's R50 in full |

`R6.same_email` has outcome **ignore**: it is evidence that changes nothing and tells the user nothing (C10d; notes A17; the pattern of exception E2). Assert it.

---

## 5. Differences from ACCEPTANCE.md

No required amount, end date or order result differs from the writer's or mine.

| Case | Point | Wrong or loose |
|---|---|---|
| C18-10aa (2) | "Every delivery order gives the same ... ended payments" fails as written from nothing stored: a return read first leaves no payment to end | **Loose.** Holds for counted transfers. Use 2.2 |
| C18-10aa (2) | does not require distinct amounts | **Loose.** Two equal receipts within 5 days are one payment by the same-payment test. Holds with distinct amounts |
| C18-10aa (2) | the parenthesis leaves a receipt's cycle to X42 but sets no bound for one that two open cycles could own | **Loose.** Holds under the bound in 2.2 |
| C18-10x | does not say which return belongs to which payment | **Loose, harmless.** All three end in the listed order and in the swap of the first two dates; both are pinned |
| C18-10w (1) | "two returns from an earlier sender each leave ... 0" | Right on the money. It does not name the last decision's rule, which stays open (4.1) |
| C18-10w | "each equals the result before this repair" | Not checked against the old build. By the rules it follows: the W1 ends equal the ordinary end in both states, and in W2 the ordinary end gives the same ties |
| S-77 amendment | says `S-77.md:107` holds the general same-email exclusion | **Loose citation.** Line 107 has the reported-failure sentence; the same-email row is line 98 |
| S-77 amendment | where another row mentions the floor "it is earlier than the due-derived opening" | **Loose.** In minimum14 and canceled-next it is **equal** (Oct11). No figure changes |
| Several | "differs by order at baa5d7c" | Not checkable without the code |

---

## 6. Synthetic records against the shapes they stand for

| Record | Check | Result |
|---|---|---|
| H host entry | `{paymentId, amountCents, paidOn, intent}` on the occurrence; host remaining = owed less host payments | Valid. Give each a distinct `paymentId`; the inputs name none |
| E email payment | one accepted attempt, source `recorded`, one live whole allocation; the host still shows the full amount | Valid. Not a scheduled source, so the correction end applies. Add the fields in 3.2 |
| PL linked pair | `linkedPaymentId`, merged allocation, `confirmed` overlay with no amount or date | Valid, and the same as S-71's F-explicit. Counts once, as the host entry |
| PI inferred pair | equal amount, within 5 days, no link, overlay or exclusion | Valid, including u-pair (2 days apart). Counts once |
| u-pair PL | the overlay carries no date, so the halves keep Oct12 and Oct10 | Valid. Money counts the host entry; matching uses the email half. Both end together |
| When a payment ends | host entry: `failed` overlay with `failedOn` = the claim's date. Attempt: status failed (or cancelled), `endedOn`, allocation reversed | Assert both halves for PL and PI, and only one add-back |
| Return, failure, cancellation claims | one amount of meaning `paid`, `dateMeaning payment` = the date it took effect | Valid. 13:00Z is the same calendar date in New York on every date used |
| w1-sent claims | `dateMeaning sent`, effective date = sent date | Valid. K has no statement or balance, so rule 14 (date unknown) does not apply |
| w1-old bindings | revision 1 `current false`, signer old79.example; revision 2 current | Valid. Supply **both** views, revision 1 still active so that it is bound |
| `reportedFailures` entries | only failures that tied to no payment, one owner, current sender, accepted signature, no probation, within 35 days | Valid in every U2 and aa2 order. The shared email's F50 is supplied too, although decided `R6.same_email`; it affects nothing later |
| Statement date with expected 8000 on L, M or B | a verified statement's date and amount | Valid. Not a balance assertion: these cycles use the expected basis |
| `-exp` rows: expected 18000, basis statement, no statement date on K | an expected amount without its date | Unusual but harmless. The returns are payment-dated, and K's own opening is not read |
| aa1-B's balance 8000 as of Oct20 on B | a dated balance that replaces what is owed | Valid. The 3000 (Nov18) is after it: subtracted while counted, never added back |
| v-far: next cycle due Dec15 on a monthly bill | November is missing | Deliberate, to reach the 35-day limit, as S-77's cap35 does. Supply no November occurrence |
| Late read dates (U Nov20, X Nov22, aa1-A Dec22) | spec 07's watch read goes back at most 35 days (Oct16, Oct18, Nov17) | These states are for the pure engine. Pass them directly to the decision; do not expect a host read on those dates to return every cycle |
| floor-settled | h1 `partial`, h2 `settled` on an unreconciled host cycle | Valid. h2 settles only while h1, dated before it, counts in full |
| floor-pair | e2 and h2 same amount and date, no link | Valid inferred pair, counts once. 5000 never matches the 10000 return |
| S-71 D and I records | duplicate A1 rows, historical A2, no host bill for U, only revision 2 views in I identity | Valid as synthetic states. The related-events rule reads views by binding ID over every revision, and never the host |
