# REVIEW-A: comparing scenario review, group A (S-01 to S-39)

Role: scenario-reviewer, second (comparing) dispatch. Slice FEAT-001-S3, branch `item/FEAT-001-S3`. Dispatch commit
`a147695`; the working tree was at `bcf0982` (group B's comparing review). Among the files this review may read,
the only difference between the two commits is section 11's A10 in the design notes. I read A10 and applied it.
It is consistent with every group A figure: it makes exact that a scheduled attempt's live allocation counts toward
`scheduled` and that a failed one shows in no row (S-08, S-18 A, S-23 B, S-26 A).

## 1. What I read

- `CLAUDE.md` (its worker rules).
- Group A: `S-01` to `S-39`, both `.inputs.md` and `.md`; `FIXTURES-A.md`; `INDEX-A.md`; `INDEX.md`;
  `REVIEW-BLIND-A.md`.
- `build/S3-DESIGN-NOTES.md`, all sections including section 11 (A1 to A10).
- `REQUEST.md`; `items/FEAT-001/design/08_HANDOFF.md`: Conventions, C2, C4, C4a, C5 (host port and degraded
  trust), C7, and slice S3.
- `context/specs/BillTap-Email-Payment-Detection/`: 03 and 05 in full; 01's flows and Wording table; 02's
  statement, field-meaning and sender-change passages; 04's binding and claim fields; 07's API types, "Every
  button has one action", "How a decision is applied", "The combined view" and "Reminders".
- `decisions/IN-FORCE.md`; `context/CONTRACTS.md`.

**Not opened:** anything under `src/` or `scripts/`; any group B file (S-40 to S-68, FIXTURES-B, INDEX-B,
REVIEW-BLIND-B, REVIEW-B); any other item's folder; any BillTap code.

Weekdays and holidays were checked by computing them, not from memory. 2026-01-01 is a Thursday; 10-05 and 10-12
are Mondays; 10-12 is Columbus Day; 10-19 Mon, 10-20 Tue, 10-21 Wed; 11-01 Sun; 11-26 Thu. FIXTURES-A section 2 is
right.

## 2. How outcomes are classified

- **Settled (a):** a cited passage of the specs or the handoff fixes it.
- **Reading stated (b):** the passages leave it open, and a stated design choice fixes it. The choice is cited by
  the notes' section, rule or amendment, and I found it consistent with the passages.
- **Pin removed (c):** neither settles it. The scenario no longer asserts it, and a one-line note says why.

A stated choice I found inconsistent with the passages is not treated as a reading (section 6 below). Points the
writer had left open and section 11 has since answered are now asserted, marked "reading stated", wherever the
answer is consistent with the passages. That is not a pin removal or a correction.

**Status per scenario**, one each, by precedence: **corrected** (an outcome or figure in `S-nn.md` was wrong under
the passages or the stated choices), then **pins removed**, then **agrees**. Input corrections are listed
separately (section 4). Every scenario file now ends with a "Comparing review (REVIEW-A)" block that gives its
status, its settled items with passages, its readings with references, and its removed pins.

**Standing classifications** (FIXTURES-A section 1 and section 4 record them, and each scenario block cites them
as "standing readings"):

| Item | Class | Source |
| --- | --- | --- |
| Rule IDs | (b) | section 3 table (with A8's fix) |
| `result` values | (b) | section 6 item 15 (C2's list has no value of its own for Notice) |
| Card kinds and card priorities | (b) | section 6 item 18 (C7 `CardKind`) |
| Card actions where 07 "Every button has one action" has the card's row | (a) | 07 |
| Card actions otherwise (the variable-bill `ask` card) | (b) | section 6 item 18 |
| Monitoring kind and priority per outcome | (a) | 03 "Monitoring events" |
| Event for an evidence-only attach | (c), not asserted | A9 conflicts with 03 (section 6) |
| Proposal order within an email | (a) | 03 "Outcomes"; HANDOFF C4 |
| `eventKey` `n:kind` / `n:owner` for several bindings | (a) | HANDOFF C2 |
| `n:owner` for several cycles of one bill | (b) | section 4 "New payments" |
| Owner of a correction tied to one payment | (b) | A9: `existing_attempt`; occurrence = that payment's cycle |
| Owner of an untied correction | (b) | section 4 "Corrections": home cycle |
| Owner kind for an attach, kept evidence, receipt after a return, credit | (c), not asserted | no passage or choice; the occurrence stays asserted |
| Statement placement | (b) | A9: the first occurrence due on or after its date |
| DD-28 past-due placement | (a) | HANDOFF C4 "Past-due statements"; 02 "Statements" |
| The number in `{local: n}` | (c), pin removed | section 6 item 16 gives no base; the cross-reference is asserted |
| `attach_evidence` on a correction | (c), not asserted either way | no passage or choice |
| `reversedAt` = the decision instant | (a) | C4a; device = anchored in every group A input, so section 6 item 16's device reading gives the same value |
| Window and watch-period formulas | (a) | 03 "Check windows", "Watch period"; HANDOFF C4 |
| `set_hold` carries the scheduled date only | (b) | section 0 item 2 |
| Scheduled-amount allocation | (b) | section 4 "Allocation"; A10 |

## 3. Scenario by scenario

Counts: **agrees 34, corrected 2, pins removed 3.** "NS-n" and "G-x" are the blind reviewer's labels.

| ID | Status | Writer vs blind reviewer, and resolution |
| --- | --- | --- |
| S-01 | pins removed | The outcomes agree. E's input claim carried a `due` amount, which C2's `Claim` does not allow; corrected to a paid-meaning amount with no `amountCents`. E stays Ask with no change and nothing pre-filled (03 rule 9; 05 EXT-05; 02 "Field meaning"; MN-27). E's card kind and actions are removed: section 6 item 18 picks the card from the match, and a claim with no amount has none (the blind's NS-12). |
| S-02 | agrees | Same outcomes and range. The record is `set_settled_amount` (A3, consistent with 03's records table and 05 CYC-37) and resolves NS-11. The card's actions resolve NS-6 (section 6 item 18). |
| S-03 | agrees | Same. Partial and card-below-balance answers are settled by 07. |
| S-04 | agrees | Same. A's owner is `candidates`, key `0:owner` (section 4; resolves NS-13). The September `CycleState` is S6's record write, not a `Change`. |
| S-05 | agrees | Same attach. Outcome Auto (E1) resolves NS-1's outcome. The event stays unasserted: A9 says none, 03 says Auto raises `payment_confirmed`. |
| S-06 | agrees | Same. NS-9: the number of `payment_scheduled` events is not asserted, only the kind. |
| S-07 | agrees | Same. The blind adds `attach_evidence`, which is not asserted either way. Owner `existing_attempt` (A9). |
| S-08 | pins removed | Same Alert and `end_hold`. NS-14 is resolved by A9: att-1 failed on 10-06 and alloc-1 reversed, now asserted. "cards: none" is removed: 07 "Reminders" makes an Alert an attention item carrying a `CardToken`, while section 6 item 18 makes no card. |
| S-09 | agrees | Same. B's representation (NS-15) is resolved by A9: a facts-layer case. The input line was updated to that reading. C's owner `existing_attempt` (A9). |
| S-10 | agrees | Same. NS-16: the 35-day link (section 4) ties att-1, and 05 CYC-16 fixes Reopen either way. |
| S-11 | agrees | Same. |
| S-12 | corrected | The writer had C's changes as "`apply_statement` only" and left B's `statementSeen` open. The blind has `statementSeen true` in all three cases. Resolved by 04 ("the binding has produced a verified statement"): true in B and C. 03's stale-stamp "a statement only opens its window" limits template-resting outcomes, not the binding's history. A's `expected 0` resolves NS-17 (A9). |
| S-13 | agrees | Same. NS-6 is resolved by section 6 item 18. |
| S-14 | agrees | Same closure. The statement's cycle is October 15 by A9 (resolves NS-5; the writer had it open). NS-18, the Undo surface, is not asserted. |
| S-15 | agrees | Same. A9 now places each statement: A on September 07, with expected 10000, B on October 15, C on bill-C 10-18. C's `earlier_open` card is in the statement's proposal (A9; resolves NS-19 and O-8). |
| S-16 | agrees | Same. Owner (A9). |
| S-17 | agrees | Same. "None of these" is `reject` (07). The card lists att-1 (A9). The owner is the home cycle (section 4; resolves NS-3). |
| S-18 | agrees | Same suffix results, Pending, Notices and upgrade. NS-7 is resolved by section 4 "Allocation". NS-1 for E is resolved by E1, and `payment_confirmed` holds under E1, 03 and A9 alike. NS-2 is not asserted. |
| S-19 | agrees | Same. |
| S-20 | agrees | Same. NS-11 is resolved by A3. |
| S-21 | agrees | Same. NS-27: B is Ignore, settled by 03 "An earlier sender" ("never create one"), 05 BND-18 ("creates nothing") and 03's Ask row ("Bound sender"); the rule ID is section 3 rule 8 (E14). B's working now cites A2 instead of the dropped twin-binding clause. Input `statementSeen` corrected. |
| S-22 | agrees | Same. NS-1 is resolved by E1 and A9; NS-2 is not asserted. Input `statementSeen` corrected. |
| S-23 | agrees | Same. NS-20 is resolved by A9: B records a scheduled 8999 attempt allocated to October 30, now asserted. |
| S-24 | pins removed | Same outcomes. The writer's "absent: `attach_evidence`" is removed (not settled; the blind lists it). B's stored state was corrected to what case A leaves (the blind's G-b). |
| S-25 | agrees | Same. att-B's input source corrected. |
| S-26 | agrees | Same, including 9000 not yet scheduled. NS-7 is resolved by section 4 "Allocation". |
| S-27 | agrees | Same overlay. A: E1; the overlay carries no amount or date (A9); the event stays unasserted. B: NS-21 is resolved by E2 (Ignore), consistent with 03 "How emails relate" for this `unsigned` input. |
| S-28 | corrected | The outcomes agree, but under A9 the old dates (25th) put the statement on October 25 and the past-due claim on September 25, paid before the statement: a Reopen, against SEQ-13. This is the blind's reading (ii). The writer's "open cycles: Nov only" placement was not A9's. The input dates were corrected to the 15th, and the working and keys follow. |
| S-29 | agrees | Same. Inputs: sources made `recorded`; att-2's number removed (B continues from A's numberless receipt). B's event stays unasserted. |
| S-30 | agrees | Same. |
| S-31 | agrees | Same. B's input now lists November, as the C4 watch read would (G-c). NS-22: 05 SEQ-21 names this receipt and expects "Update your $100.00 entry?", and section 4 step 4 places it on October, so nothing names November. |
| S-32 | agrees | Same. NS-28: the HANDOFF S3 test list fixes this Reopen, and neither 03's Reopen row nor section 2 reads the past-due amount's source. Input sources corrected. |
| S-33 | agrees | Same. A9 resolves O-14 and NS-1: no change at all; Ignore (E2). |
| S-34 | agrees | Same. A and B as S-33; C is Ask. NS-3 for C is not asserted. |
| S-35 | agrees | Same. Owner (A9). |
| S-36 | agrees | Same figures. The input binding was corrected to a template binding (NS-23); see section 4. |
| S-37 | agrees | Same. NS-24 is resolved by section 4 "One owner per event" (verified only if every remaining candidate accepts). |
| S-38 | agrees | Same. NS-25 is resolved by section 4 and section 6 item 18 (`two_bills`, `[pick, reject]`). |
| S-39 | agrees | Same. NS-3 and NS-26 are not asserted. |

## 4. Test-data checks

Each piece of data was checked against the shape or rule it stands for. Inputs were edited only where one
contradicted it, and each edit says so in the file.

| Scenario | Check | Finding and action |
| --- | --- | --- |
| all | Calendar (FIXTURES-A section 2) | Correct (computed). |
| all | Standard windows and watch period (FIXTURES-A sections 2 and 3) | Correct (03 "Check windows", "Watch period"; HANDOFF C4). |
| S-02, S-13, S-20 | ±15% bounds in integer cents | Correct (8500 to 11500; 6375 to 8625); no amount on a bound. |
| S-18 E, S-22 | Same-payment window for a scheduled or assumed payment | Correct: 10-03 to 10-13 (Mon 10-12 is a Federal Reserve holiday). |
| S-08 | Stipulated hold instants | Correct for an autopay on Mon 10-05 (end of Thu 10-08 New York = 10-09T03:59:59.999Z; noon Fri = 16:00Z); not asserted. |
| S-01 E | Claim shape (C2: "a payment claim carries exactly one paid, scheduled, failed or credit amount") | A received claim carried a `due` amount. **Corrected** to a paid-meaning amount with no `amountCents`. |
| S-07 etc. | Returned, failed and cancelled claims carry `paid` or `scheduled` meaning | Allowed by C2 (INDEX-A O-9). |
| S-09 B | Trash on an `Observation` (C2: `inbox` or `spam`) | **Input line updated** to A9's facts-layer representation. |
| S-21, S-22 | `statementSeen` versus a stored verified-statement date on the binding's cycle | Was false. **Corrected** to true (04). S-21's revision 2 stays false (02 "Sender changes"). No outcome reads it. |
| S-24 B | Stored state for a copy of an already processed return | Showed att-1 still accepted. **Corrected** to the state case A leaves (failed 10-06, allocation reversed). |
| S-25, S-29, S-32 | A payment's `source` against how it could have been accepted | $50 partials and second payments ask, so they are `recorded`, never `reported`. **Corrected**; no outcome reads it. |
| S-29 B | Continuation from A | att-2 carried `R-2`, but A's receipt had no number. **Corrected.** |
| S-28 | SEQ-13 shape: the past-due cycle is due before the Monday statement and paid on Tuesday | October 25 was not past due on 10-19. **Corrected** due dates to the 15th (see S-28). |
| S-36 | Binding shape: one captured `statementLabel` (C2, 04), and 03's Statement-row source rule | A minimum due with `source: locator` on a label binding whose label is "Statement balance" cannot occur. **Corrected** to a template binding (`dir-acmecard`, `autoBasis` D2, both amounts from D2, fresh stamp). |
| S-31 B | Watch read (C4: through today + `cycleDays`) | November was missing although inside the read. **Added**; the outcome is unchanged. |
| S-07, S-09 A-C, S-11, S-16, S-17, S-18 E, S-29, S-34 C | Watch read completeness | The next occurrence is omitted. No outcome depends on it (its window opens after the claim's date, and corrections and attaches resolve to the existing payment). Recorded in FIXTURES-A section 3; not edited. |
| S-05, S-15 A | Occurrences past the read's end | Harmless; noted. |
| S-28, S-32 | Past-due amount `source locator` (`loc-pastdue`) on a label binding whose one captured label is "Amount due" | Not a shape C2's single `statementLabel` produces. Left as is: section 2 has no source fact for `past_due`, 03's Reopen row names none, and the HANDOFF S3 test fixes S-32's Reopen. Raised as a point for the slice's close (section 6). |
| S-03 B, C | Stored `minimumDue` on a label binding | Consistent with section 4 "Expected amount" ("kept ... whenever present"). |
| S-29 | 8 days between the two $50 payments | A choice SEQ-14 leaves open, consistent with its shape (INDEX-A O-13). |
| S-35 | Two events in one email | A valid C2 shape (`eventIndex`); one event or two stays a parser question (O-12). |

## 5. Stated choices relied on

All are consistent with the passages except those named in section 6.

- **Section 0:** item 2 (`set_hold` date only; S4's instants); item 3 (`copyOf` input); item 4 (watch-period
  date math).
- **Section 1:** item 5; item 6 (bound); item 7 (`acceptSigner`); item 8 (amount used); item 9 (amount source,
  Auto-eligible template, template binding).
- **Section 2:** the `OutcomeFacts` dimensions used in the workings (`relation`, `match`, `link`, `cycle`,
  `coverage`, `target`, `dateKnown`, `contradicts`, `matchesPayment`, `money`, `amount`).
- **Section 3:** rule IDs; rules 1 to 37; E1 (rules 31, 32: an attach is Auto); E2 (rules 33, 34: kept as
  evidence is Ignore); E7 (rule 9); E14 (rule 8, the earlier sender); A8's rule fix.
- **Section 4:** suffix rule; candidates; one owner per event (role order, trust only if every candidate
  accepts); windows; new payments (`candidates`, `early`); relations steps 1 to 6; corrections (link rules,
  35 days, home cycle); matching; the hold's amount; expected amount (statement), with bases and `minimumDue`; old
  open cycles; balance as of the statement; allocation.
- **Section 5:** item 12 with A10 (scheduled allocations count toward `scheduled`; a settled amount reads as the
  expected amount).
- **Section 6:** items 15 to 18.
- **Section 8:** `inputs.facts` equality across discovery orders (S-37).
- **Section 9:** `CycleState.statementDate`.
- **Section 10:** S6 builds Notice display.
- **Section 11:** A2 (candidates from interpretations only); A3 (usual-range close writes `set_settled_amount`,
  replacing `owedCents`); A7 (inclusive range); A9, each clause except the attach-event clause (section 6); A10.

## 6. Stated choices found inconsistent or in tension with the passages

1. **A9, "an attach raises `payment_confirmed` only when it upgrades a scheduled or assumed payment", together
   with E1 (an attach's outcome is Auto).** 03 "Monitoring events" raises `payment_confirmed` for "Auto or a
   recorded Ask". With E1 naming the outcome Auto, A9's "no event" for an evidence-only attach contradicts that
   row. The event is not asserted in S-05, S-27 A and S-29 B. S-18 E and S-22 (upgrades) keep `payment_confirmed`,
   where all three agree.
2. **Section 6 item 18, "Alert ... make[s] no card".** 07 "Reminders" makes an Alert an attention item, "one
   actionable notification at the item's priority, carrying its `CardToken`". The passages disagree with each
   other (HANDOFF C7's `CardKind` has no Alert kind, and 01 and 07 give an Alert no answers), so S-08's card list
   is not asserted.
3. **E2 (rule 34, `R9.unverified_evidence`), in its reach.** It makes every receipt about a known payment whose
   trust is not `verified_accepted` an Ignore, including a `failed` verdict (a signature mismatch). MN-45 ("A
   signature mismatch on a receipt is never silent") and 05 SIG-02 ("Ask with unverified wording") forbid that
   silence. Group A's only case, S-27 B, is `unsigned`, outside MN-45, so its outcome stands as a reading.

**Points for the slice's close.** These are consistent with the passages, but each has a consequence or gap
worth ruling:

- A9's early Notice (S-23 B): with the full amount scheduled and allocated to its one (early) cycle, 07 "The
  combined view" step 7 leaves 0 not yet scheduled. The reminder that CYC-44 says "still fires" then names $0.00.
- Section 1 item 8 ("a received claim with no paid amount uses its first amount for display") presupposes a claim
  shape C2 does not allow, which is why S-01 E's input was corrected. For a received claim with no amount,
  section 6 item 18 names no card. Separately, a `record` that recorded a displayed due amount would breach MN-27,
  and that is S6's to prevent.
- A past-due amount's source (S-28, S-32): 03 "The final owner's rules" asks every automatic action to rest on the
  owner's label or template. A label binding keeps one statement label, so it cannot capture both "Amount due"
  and a past-due label. Whether a past-due Reopen counts as such an action is not ruled, and the notes read no
  source for it.
