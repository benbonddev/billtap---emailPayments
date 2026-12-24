# Questions and coverage for the designer (round v13: C13-1, C13-2)

Both raises rest on code facts, so neither is recorded as `no code question`. As instructed, all missions are one research group. Nothing here was checked in source.

## Input notes
- `in/SOURCE.md` was not supplied, though the skill declares it. The raises were sufficient to write the missions, but the requirements below are quoted only as the raises state them, and their authority was not checked against the source.
- The permitted `/home/claude/ep-ref` copies were searched for the raises' terms. They contain no C10d, "acted on" or C18-10z, so the plan text (handoff lines 100, 853, 856) was not seen.
- `Candidate.acted`, the "acted on" list and the "correction end" are treated as plan terms and kept out of `MISSIONS.md`. M04 asks for every end-date computation, so it will show whether a second end exists in source at `baa5d7c`.

## C13-1, sorted

**Observed (traced by the reviewer, not run)**

| Statement | Missions |
|---|---|
| `other_accepted` and `user_payment_differs` are returned by `heldPayment` (`owner.ts:349-361`, called at `:533`) | M01, M10 |
| The same relations are returned for ties to a recorded payment: `:464`, `:518` (later open cycle); `:447`, `:449-450`, `:469`, `:506` (several or undone); `:445` (number, other amount); `confirmChecks` `:378-379` | M01, M02, M07 |
| `heldPayment` also fills `attemptIds`/`paymentId`, so they do not separate the routes | M01 |
| Return read alone: the Sep 19 payment's end is Oct 3, `link: 'none'` | M03, M04, M07 |
| Receipt read alone: within 5 days, `laterCycle` (`:244-251`) finds October, `other_accepted` | M02, M07 |
| End for the Sep 24 mark on October: ordinary Oct 12, correction Oct 25 | M04 |
| Today `namesReceived` is false and the return is `R6.open.alert` | M03, M07 |
| With `namesReceived` true, the return is `R6.same_email` and ignored | M03, M09 |
| User-entry form: the reported-failure stage (`:474-485`) runs before entries (`:493`), giving `R9.kept_as_evidence` | M02, M07 |
| Both claims ignored, user told nothing, payment still counted | M07, M09 |

**Requirement, as the raise states it:** a late copy of a recorded payment's receipt must not end a return's alert (quoted from the plan); C10d widens no form (handoff line 100). Mechanics: M03, M07, M09.

**Suspected explanation (claim under test):** the relation value does not identify the route that produced it, so a list of relation values admits receipts tied to recorded payments. M01, M02, M10.

**Proposed remedy (claim under test, withheld from missions):** define the receipt side by route (reached placement, T5), using an explicit in-memory marker or equivalent check. Its factual premises are in M01 (what a caller can tell), M05 (where such a value would be carried) and M09 (whether in-memory values affect replay).

**Must stay true:** the return is `R6.open.alert`, as when read alone; the Sep 19 payment is unchanged; the attempt form's receipt still asks; the entry form's receipt may stay as evidence. M07.

**Acceptance cases**

| Case | Missions |
|---|---|
| Main case, email attempt | M07 |
| Main case, user entry | M07 |
| Several-match or undone-payment tie | M02, M07 |
| `confirmChecks` tie (scheduled or assumed) | M02, M07 |
| Row (8) contrast: Sep 19 payment on October gives `same_payment` | M07 |
| Row (7) contrast: the return ties to the stored payment | M03 |

Whether C18-10z3 discriminates is a judgment of the plan and has no mission; the facts it rests on are above.

## C13-2, sorted

**Observed (traced by the reviewer, not run)**

| Statement | Missions |
|---|---|
| Resolving one claim still sees its siblings through `cand.claims` (`owner.ts:311`, `:699`) | M05 |
| Inside the ordinary end, the return is `same_email` and the receipt `failed_on_or_before` | M03, M08 |
| Candidates are cached from the selection state (`decide.ts:189-196`) | M06 |
| Secondary claims are resolved against the evaluation state (`:563-576`) | M06 |
| The statement is decided first and moves the end from Oct 25 to Oct 24 | M04, M06, M08 |
| The return alerts, the receipt is `new` and recorded if the Auto conditions hold, October owes $0 | M08, M09 |
| The same claims in separate events leave 10000 cents owed | M08 |
| Today's engine gives the same result | M08 |
| It needs a statement in the same interpretation, dated before the return | M08 (also run with a later statement) |

**Requirement, as the raise states it:** C18-10z requires 10000 cents owed "in any reading". M08.

**Suspected explanation (claim under test):** the test sets aside other events but not sibling claims, and its result is kept from the selection state while later claims read a changed state. M05, M06.

**Proposed remedy (claim under test, withheld from missions):** after the event's single owner is established, test each claim with its siblings set aside, for example through a candidate holding only that claim. Its premises: which candidate fields and readers depend on the claims list, and when the owner is fixed (M05, M06).

**Must stay true:** inside the ordinary end nothing changes, on the premise that the correction end is never earlier than the ordinary one. M04 covers source ends only. If the correction end exists only in the plan, the designer must establish that premise from the plan's own formula.

**Acceptance cases**

| Case | Missions |
|---|---|
| C18-10z with all three claims in one interpretation | M08 |
| Same claims in separate events | M08 |
| Replay check | M09 |

## Strengths of guarantee left open
- **C13-1, "any tie":** either every receipt matched to a recorded payment in any state is disqualified, or only one matched to a payment that still counts. The proposed wording says the first (live, scheduled, ended or undone).
- **C13-1, "told nothing":** either the return must alert, or it is enough that at least one of the two claims reaches the user. The expected result says the return must alert.
- **C13-2, "in any reading":** either every grouping and arrival order gives the same amount owed, or only the listed readings do. M08 covers grouping and order so either can be judged.
- **C13-2, "siblings set aside":** either all siblings, or only the return and receipt that relate to each other. A statement sibling changes state rather than the relation.

## Details the raises leave open
- C13-1 gives no arrival date for the email. M07 asks the researcher to state the one used and whether it matters.
- C13-2 gives no due date. M08 uses the 15th, carried over from C13-1's bill, and asks for any dependence on it.

## Product questions for the human
None. Both raises state the expected outcome, and neither asks for a product choice.
