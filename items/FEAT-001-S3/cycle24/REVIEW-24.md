# Outer cycle 24: three edits after the last deep search

**Verdict: clear.** The three edits are right, and I found nothing above P3. The new named limits hid none of the defects I planted. One of them often gives an untrue reason: a fault of the test, worth one line.

## 1. The three edits

They do what A32 says and no more: a mark that a bounce ends keeps the bounce's number; that number finds the same number and conflicts with no other; a later confirmation doesn't take it over.

Base: M paid, S1, `u=U(K,Oct4)` or `Oct5`. Old is the code I cleared.

| Events | Old | New |
| --- | --- | --- |
| Rt(Oct13,#Q1), Rc(Oct12,#Q1) | $0, silent | $100, kept as evidence |
| the same, then Rc(Oct20,#Q2) | asks | $0, recorded in silence |
| Rt(Oct8,#R7), then Rc(Oct5,#Q1) | $100, evidence | the same |
| Rt(Oct8,#R7), then Rc(Oct9,#Q2) | asks | the same |
| Rt(Oct13,#Q1), Rc(Oct16,#Q1) | $0, silent | asks, "after a return" |
| Rt(Oct8,#R7), a new mark of Oct 9, Rt(Oct15,#R7) | the **new** mark ended: $100 | $0: one return, told twice |

The last is a gain that S-91 doesn't list: a second letter about one bounce no longer ends the payment made since. It rests on one number meaning one payment (03). Where a biller prints one fixed reference on every bounce, a second real bounce is dropped; receipts have that risk already.

**Did anything become wrong?** Old and new over about 3,800 drawn accounts, 1,250 of them with early marks and receipts read after the return. One reads lower. There the new code is right at the step that changed, and the low figure is X79.

28 suites pass (621 tests, S-91 among them). Not run: short histories, `reviewCycle18`, the deep search.

## 2. The search's new named limits

**Do they hide a defect of another kind?** Three planted defects, and the code before A43, over about 12,000 histories:

| Planted | Caught | Excused only by a new name |
| --- | ---: | ---: |
| Some bounces dropped | 84 | 0 |
| A43 missing | 114 | 0 |
| A35 off | 7 | 0 |
| A38 off | 12 | 0 |

The *older* names hide some: they excuse by amount.

**Is each excuse true?**

| Name or condition | What I saw |
| --- | --- |
| Receipt read after the bounce, no number in common (19660) | True |
| Two payments, each marked on another month (15186) | True |
| The month already covered (33266) | True: an unanswered "which payment?" |
| A later mark taken for the payment that came back (9616) | True |
| A bounce with its own number ends the wrong mark (18464) | No history that I ran needed it |
| **A receipt taken for a payment that had come back, and then its own bounce** | **Mostly untrue** |

**T1 (P3, test only).** I followed 80 receipts excused by that last name in 8,000 histories. Ten were really kept as evidence, and two asked "after a return". The other 68 were recorded, attached or asked about as usual, so the low figure had another cause (`month 100171`: an open "which payment failed?"). The condition goes by days and amounts. *Repair:* require `R9.kept_as_evidence` at that receipt, as the harness already does for `left`. Only the four diagnosed histories need the name.

## 3. Four more histories with no name

In 12,243 fresh histories four read low with no name. **All four do so in the code I cleared,** too:

| Seed | Why |
| --- | --- |
| month 301440 | "Which payment failed?" is open, and a receipt then confirms the autopay: X71, X42 |
| month 304121 | The user leaves the "early payment" card, and the posted email pays December: X71 (m) |
| month 305708 | A bounce with its own number: X69, X71 |
| week 305592 | No numbers, two payments that fit: X71 |

They belong with those items.
