# Questions for the designer: C19-1 and C19-2, round v17

Withhold this file from researchers. Raises are testimony: "verified" below is the reviewer's word, not established here. Nothing in the repositories was read.

`in/` held no `SOURCE.md`, `GAPS.md`, or text of C10d, C10e or rows 10z to 10z4. Plan content below is only as the raises quote it.

## C19-1, sorted

**Observed.** Nothing was executed. The reviewer read the source and worked the counterexample by hand.

| Kind | Content | Missions |
|---|---|---|
| Requirement (the plan's C10d, as quoted) | `acted` is worked against the state the event is resolved in | M01, M02 |
| Requirement (the raise's; authority to confirm) | Never a dropped alert beside a recorded or asking receipt | M06, M07 |
| Requirement (the raise says the plan guarantees it) | Results hold in any reading order | M05, M07 |
| Must stay true | Replay gives the stored result | M08 |
| Must stay true | The later-email layout ties the return to the receipt and October owes $100 (raise's account) | M07 layout 5 |
| Suspected explanation | An event is resolved once at its first unit and cached; a later claim is re-resolved on newer state with the old `acted` | M01, M02 |
| Suspected explanation | The receipt and the return read different `acted` sets, so they take different window ends and disagree | M03, M04, M07 |
| Code claim | The lone-pair count does not prevent it | M03 |
| Code claim | The statement moves October's opening and the watch end of the Sep 15 payment (Oct 16 to Sep 29) | M04, M07 |
| Code claim | Correction end Oct 25, ordinary end Oct 15 | M04, M07 |
| Code claim | Result: `R6.same_email`, with the receipt recorded by `R9.auto` or asking; October reads $0 | M06, M07 |
| Code claim | Before the repair the same email raised `R6.open.alert` | M07, comparison revision |
| Code claim | The layout uses only supported inputs | M05 |
| Code claim | Built 10z rows use one interpretation or three events only | M09 |
| Proposed remedy | `refineUnit` rebuilds `acted` before `resolveCandidateFor` | M02 (what is in scope there and what else is derived) |
| Remedy's reliance | A return in a lone pair writes nothing, so both sides read the same set | M01 (writes by result), M06 |
| Remedy's reliance | `replayProposal` goes through `decideUnit`, with `acts` and the email's events reaching `refineUnit` | M02, M08 |
| Acceptance case | The example, both index orders: both tie and October owes $100, or neither ties and the return alerts | M07 layout 1 |
| Acceptance case | The same, on replay | M08 |

**Class covered.** The raise names one field, one intervening claim and one division. The missions ask about every derived value (M02), every intervening write (M01), every site deciding the relation (M03) and every reachable division and order (M05, M07).

**No code question.** That no 10z3 or 10z4 row specifies the layout is a statement about the plan's text. The designer can check it there.

## C19-2, sorted

**Observed.** Nothing was executed. The example is inferred.

| Kind | Content | Missions |
|---|---|---|
| Requirement (the plan's C10e, as quoted) | The receipt gets the unverified question it would have had alone | M10, M14 |
| Requirement (cited as 03:34) | Ask whether it is the same payment or a second one | M15 |
| Suspected explanation | `resolveReceived` returns before entries and placement when only a same-email claim reports the failure | M10, M11 |
| Suspected explanation | The receipt then falls through to amount-based cards that know nothing of open cycles, early payments or existing payments | M11, M12 |
| Code claim | Alone, the receipt gets `another_payment_email`, naming the Oct 1 payment, with same or separate payment | M12, M14 state b |
| Code claim | With its return, it gets the plain `ask` card with `record` and `reject` | M12, M14 state b |
| Code claim | Record can then count one payment twice | M13, M14 |
| Code claim | Two open cycles lose `two_cycles`; an early payment loses its card | M12, M14 states c and d |
| Code claim | The difference is passed in memory to `askCard` | M11 (including storage and replay) |
| Proposed remedy | Owner, relation and card come from resolving the receipt with its own email's claims set aside | M11 (every output that depends on them) |
| Acceptance case | Row with another accepted payment on the cycle | M14 state b, M16 |
| Acceptance case | Row with two open cycles | M14 state c, M16 |
| Existing case | 10z4 (13): October owing exactly $100 with nothing else | M14 state a, M16 |

**Class covered.** The raise names three lost facts and one verdict. The missions cover every exit, verdict, card, answer and place the return can come from.

**No code question.** Whether 10z4 (13) discriminates is a judgment of the plan. The facts under it (which card each state gives) are in M14 and M16.

## Strengths of guarantee left open

**C19-1**
1. The two sides agree for a lone pair in this layout.
2. They agree for every reachable layout and index order.
3. The same claims give the same final result however they are divided among events or emails. The raise's acceptance needs only agreement, so it does not require this, though its comparison with the later-email layout points toward it.

Also open: whether "worked against the state the event is resolved in" means the event's first resolution or each claim's own decision. The raise reads the plan's words the first way and proposes the second.

**C19-2**
1. The same card type as alone.
2. The same card, named payment, owner, relation and answers as alone.
3. As 2, and every answer leads to the same recorded state as alone, although a return is known.

Also open: whether "alone" sets aside only the same email's claims or stored returns too. The remedy says only its own email's.

## Product questions only the human may be able to answer

Check M15 and the existing rulings first; the scope triage sees these before the owner.

1. **C19-1:** the raise accepts two different results, tied with October owing $100, or untied with an alert. If the specs do not choose, which should the user see?
2. **C19-2:** if the user records an unverified receipt whose own email also reports its return, should the return have any effect or be mentioned on the card? "The question it would have had alone" suggests not, but the raise does not address what follows the tap.

The raise calls the C19-1 layout contrived. M05 can show only that it is reachable, not that anyone meets it. Whether that affects its priority is for the scope triage.
