---
phase: vet2
status: needs-decision
verdict: incomplete
gate_round: 2
map_source: inline-unreviewed
date: 2026-12-24
---

# Gate Verdict: a $0.00 balance on a cycle paid beyond its amount (C12), scoped re-gate

## Proposal (verbatim summary)

Where a cycle's balance is exactly $0.00 and its amount is known, `combineFacts` owes
`min(step 5 on the $0.00, max(amount less counted payments, step 5 on each figure shown))`. The figures shown are every
dated, verified past-due amount kept in a new set (`shownOwed`, change `note_owed`), and the statement amount in force
at its own date. The statement amount becomes the one from the newest own statement above $0.00, in any reading order.
A late figure that leaves a statement-closed cycle owing turns that closure into its $0.00 balance, with no card or alert.

Scope: only "Delta for this gate". The rest is cleared and was not re-judged.

## Inline Map

Inline, unreviewed, from `/home/claude/ep-c12` at 9a63d7d (clean). Confidence is not reduced for the withheld map.

- `combineFacts` (`src/engine/combine.ts:97-190`) is the only place that works out what a cycle owes. A balance replaces
  the amount entirely. Step 5 treats a payment dated **on or before** the balance's date as already in it. Step 4
  subtracts **every** counted payment from the expected amount, whatever its date.
- `cycleFacts` fills the facts from records. `combineCycle` is the same arithmetic for BillTap's reader (DD-06).
- `statementChanges` writes the amount (`decide.ts`, from line 1032). `zeroStatementChanges` tests a closure.
  `pastDueFacts` makes a notice older than the balance "not contradicted".
- `applyChanges` (`state.ts`) is the only applier. `MOVED_FIELDS` and `holdsEmailState` decide what a DD-09 move carries.
- `canonicalState` gives every collection on the state one order.
- A cycle's window opens on its statement's date (`relate.ts`, `windowOpens`), so that date is the first ordinary day
  a payment can belong to the cycle.

**What I ran.** Copies under `/tmp/g234` of f91b06b, 9a63d7d, and 9a63d7d plus my own build of the rule from the
delta's text: the zero arm, the figures shown, `note_owed`, and the closure change for a late notice. I did not build
the order over statements, `redate`, or the move of the new set. I did not open the designer's patch or tests, which
are withheld. On my build 1431 of 1432 built tests pass; the one failure is S-28's list of changes, as the delta says.

## Assumption Ledger

| # | Assumption | Status | Evidence |
|---|---|---|---|
| 1 | As built, a payment covered by another is owed again after a $0.00 balance; before the repair it was not | verified | Run: $100 bill paid twice, $0.00 statement, first payment returned: $100 at 9a63d7d, $0 at f91b06b. With two returns: $200 at 9a63d7d, $100 at f91b06b |
| 2 | One function works out what is owed, for the engine and BillTap's reader | verified | `combine.ts:97`, `combineCycle` in the same file; HANDOFF:370-371 |
| 3 | As built, which own statement is read first decides the amount | verified | `decide.ts:1047-1058`: an older statement is dropped whole, or loses its amount when older than the balance |
| 4 | `unset` is matched as fixed | verified | 03:108; 07:343; `matchAmount` in `relate.ts` |
| 5 | `applyChanges` is the only applier; the codec refuses unknown fields, so the schema must name each | verified | `state.ts`; `records.ts:184-202` |
| 6 | No reader of these figures sits outside `src/engine`; no decision record is stored | verified | Search of `src/`: only type declarations in `app/types.ts`; `context/MODULE.md:58` (DF-01) |
| 7 | A verified, dated past-due amount is decided by one of three rules, or none | verified | `rules.ts`: `R6.past_due.reopen`, `R6.open.alert`, `R6.not_contradicted`; undated ones that contradict go to `R6.past_due.date_unknown` |
| 8 | 07's own example ($20 past due, paid, $0.00, returned) owes $20 under the rule | verified | Run, notice read first, between and last: $20 each time |
| 9 | A restated amount ($100, $60 paid, $40, $40 paid, $0.00, the $40 returned) owes $40 | verified | Run: $40, also when the $60 payment and the $40 statement share a date |
| 10 | The rule restores MN-04 wherever another payment covers the bill, outside the stated limits | **wrong** | A payment dated on its own statement's date. Missing element 1 |
| 11 | A late figure needs no card or alert, "as when that amount is read first" | **wrong** | Read first, the return itself raises `payment_reopened`, high. Missing element 2 |
| 12 | The order-free results over 389,158 runs, and the truth check over 9,484 and 4,738 | unverified | The designer's evidence is withheld here. Row 10 is outside what those runs report |
| 13 | A view built without the new fields does not compile | unverified | My build made them optional |

## Verdict & Reasoning

**incomplete.** The direction fits. The change sits in the one function that owns the arithmetic, reuses step 5, adds no
second reader, and settles the headline case for a payment made after the statement's date. The smaller-of rule, the
known-amount order and the set of notices are the right shape. Two outcomes are neither handled nor stated. One is the
defect this delta exists to remove. The other changes a paid bill to unpaid without telling the user.

## Missing Elements

### 1. A payment dated on its statement's date is still owed again after another payment covers it

The statement amount in force is also a "figure shown", worked by step 5 at its own date. Step 5 takes a payment of that
same date as already inside the figure. Step 4, which the rest of the engine uses for this amount, subtracts it. So one
amount is read two ways in one formula, and the larger answer wins.

Case: statement Sep 28 for $100; $100 paid Sep 28; $100 paid Oct 6; $0.00 past due Oct 20; the first returned Oct 24.
The amount less the standing payment is $0. Step 5 on the statement is 100 + 100 - 100 = $100, and step 5 on the $0.00
is $100. The rule gives **$100**.

| First payment dated | f91b06b, before the repair | 9a63d7d, as built | The delta, my build |
|---|---|---|---|
| Sep 29, the day after | $0 | $100 | $0 |
| Sep 28, the statement's date | $0 | $100 | **$100** |
| Sep 28, own statement never read (fixed bill) | $0 | $100 | $0 |

- Both orders of the return and the $0.00 give $100, on `fixed` and on `varies`.
- With the return read first, BillTap tells the user the bill stays paid (`R6.failed.correct`). The biller's $0.00
  statement then makes it owe $100, with no effect or card.
- It is not a corner. The window opens on the statement's date, and a real receipt of that date is recorded by
  `R9.auto` (run). Any payment recorded early, before its statement, meets the same arithmetic.
- For a cycle with one own statement, this second kind of figure changes the answer **only** in these cases. For every
  later payment, step 5 and step 4 agree.
- The biller may really have netted that day's payment, and then $100 is right. A date cannot tell. But the engine has
  already read the same payment as paying that statement in full, and MN-04 is the requirement being repaired.
- Moving the date test alone does not settle it: a $40 restatement dated the same day as the $60 payment owes a true
  $40, which the present wording gets right and a strict "before" would read as $0.

Needed: a stated rule for payments dated on or before the statement whose amount is in force, consistent with step 4 or
with the reason it differs, that keeps both the case above and the restated case; or, if BillTap is to err toward owing
here, that choice as a named exception to MN-04 in the limits and in D-016, whose title now says the opposite. Either
way, expected results for the statement date, the day before and the day after, in both orders.

### 2. A late figure can turn a bill the user was told is paid into an unpaid one, silently

Case: two $50 payments on a $100 cycle; $20 paid Oct 18; $0.00 on Oct 20; the $20 returned Oct 24; then the $20
past-due notice dated Oct 17 is read.

| Revision | At the return | At the late notice | Owed |
|---|---|---|---|
| f91b06b | Correct, medium | Reopen, `payment_reopened`, high | $20 |
| 9a63d7d | Reopen, `payment_reopened`, high | Ignore, nothing changes | $20 |
| The delta, my build | Correct, medium: "the bill stays paid" | **Ignore, no effect, no card; $0 becomes $20** | $20 |

The money is right. What the user is told is not, and both earlier revisions told them.

- The delta's reason, "as when that amount is read first", does not hold. Read first, the return is a Reopen with a
  high-priority event.
- 03's Ignore row says "No bill change". Here an `ignore` decision, recorded with the result `ignored`, reopens a
  bill. The delta declares the revision bump but not this departure.
- By its own text the delta does the same for a late own statement whose larger amount leaves the cycle owing. I did
  not run that one.

Needed: say what outcome, reason and effect a decision has when reading it late makes a settled cycle owe, for both the
notice and the statement; or record silence as a ruled deviation from 03's Ignore and Correct rows, with its real reason.

## Notes, not blocking

- **A past-due notice dated on a payment's date** has the same effect as element 1: $100 owed at all three revisions
  when a second payment covers the bill. 03:161 says so literally, so the delta changes nothing here. The limits should
  name it, since the headline requirement is MN-04.
- **`shownOwed` is a stored list**, so it needs a place in the one canonical order (`canonicalCycles`), as
  `paymentsToCheck` has. Without it, "a set has no reading order" is true of the money but not of the record or replay.
- **S6's obligation (B3)** as described names `amountKind` and the figure dates. It should also say that `cycleViews`
  supplies `shownOwed` with the statement amount in force at its date: the view's `expected` carries no date.

## Resolution Record

[EMPTY]
