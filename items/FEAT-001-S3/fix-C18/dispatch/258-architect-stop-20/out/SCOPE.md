## Triage 23

## Direction

**C12 is the right repair, but its answer to "which payments does a statement already count?" is not the right size.** I built it from the packet's text and ran it beside 9a63d7d. It gives the design's figure on all 38 histories of row C18-12 that I ran. It also gives **two new false "paid" results that no limit names**. Both sit in the clauses that gates 254 to 257 folded. A fifth check would rightly block on them.

**Make it smaller.** A smaller rule closes both and errs toward owing where the records cannot tell. On the same histories it is right slightly more often than the written one.

### The new wrong figures

Every order in which a payment is read before its own return. "Before" is `f91b06b`.

| | History | True | As built | C12 as written |
|---|---|---|---|---|
| **N1** | BillTap has the bill at $50, `fixed` or `unset`. Own statement $100 (Sep 28). $50 paid Oct 2, marked in BillTap Oct 4. Own statement $50 (Oct 3). $50 paid Oct 8. Own $0.00 (Oct 20). The Oct 8 payment is returned Oct 22 | $50 | $50 in all 360 | **$0 in all 360**, "the bill stays paid" |
| **N2** | BillTap $100. Own $130 (Sep 28). $30 paid Oct 2, marked Oct 4. Own $100 (Oct 3). $100 paid Oct 8. Next statement's $0.00 (Nov 5). The $100 is returned | $100 | $100 in all 360 | **$70 in all 360**; also with the first statement unread |
| **N5** | BillTap $100. $100 paid Oct 9. Own $0.00 (Oct 11). A new $100 charge, own $100 (Oct 14). $100 paid Oct 20. Next $0.00 (Nov 5). That payment is returned | $100 | $100 in all 360 | **$0 in 300, $100 in 60** |
| **N6** | N5 with an own $100 of Sep 28 read too | $100 | $100 in all 2,520 | **$0 in 2,100** |

- **N1 and N2** are gate 256's M1 and gate 257's ME-2 together. The five-day clause applies only where BillTap's amount is *not* the statement's. The payments to choose from are only those dated by the statement. A mark two days late falls through both. With the mark dated Oct 2, both histories are right.
- **N5 comes from the fold of 257's ME-1.** The payment that settled the $0.00 is "exactly the statement's amount", so it is taken to have crossed. Without that exception N5 is $100 in all 360.
- **N6** is older in the design: an own $0.00 is dropped from the list unless it is the first.
- **N7, close to a stated limit:** gate 256's own A2 with the $100 statement undated. True $50, as built $50, written $0, in all 360. The limit for an undated statement beside a dated one covers it only loosely.

**One concern drives all four gates and these.** The text asks the amounts to say which payments are inside, then adds a clause each time they cannot. The rule at its right scope: *a payment dated by a statement is inside it, unless the records show that it is not.* That is 03:161 and MN-62, read as they stand.

### The smaller rule

1. **Under a $0.00.** A statement's amount already counts every payment dated by it or in the five days after it. The one exception is a payment of exactly that amount, within five days either side, on a bill not marked as varying, where BillTap's amount *and every amount the cycle's own statements gave up to then* are that same amount. An own $0.00 and an undated amount count among those. Step 5 then works as today. An amount with no readable date, with no dated one beside it, is known only where they all agree.
2. **A later own statement** has taken in the payments that account for it to the cent. Where none do, it has taken in every payment dated by it.
3. **An own $0.00** has taken in every payment dated by it, wherever it stands in the list. Beside another amount of its own date it is left out: the larger stands, as today.
4. **All else in C12 stays:** the smaller of the two figures, the floor that only raises, the notices, the closures, the alerts, one order over amounts.

*It removes:* "nearest", the larger of two sums as near, the exception for a payment that crossed, "not a payment the statements show was taken in", the two five-day branches, and "a $0.00 only as the first".

*It stores* every own $0.00 in `ownStated`, and undated amounts, read only by the agreement test. No migration is owed: exposure: none held (DF-01, 2026-12-07).

*Tests.* 1,362 of 1,364 `src` tests pass, on the written rule and on this one. The two failures are the declared change lists, S-28 and S-75 G.

160,000 histories true to a biller's ledger, four reading orders each:

| Of 640,000 runs | As built | As written | Smaller |
|---|---|---|---|
| Right | 553,577 | 574,747 | **576,353** |
| Reads paid with money owed that an email showed | 11,738 | 5,482 | **4,747** |
| A paid bill reads owed | 14,365 | **7,411** | 7,876 |
| Newly too low, every charge shown | | 261 | 249 |
| Newly makes a paid bill owe | | **244** | 353 |
| Takes a paid bill to owing in silence | | 0 | 0 |

- Of the 249, 240 are BillTap's amount being wrong with no email showing more, a stated limit. The other 9 are N4 below, the same limit with a first statement never read, and one X55 case.
- The counts describe my grid, not how often a user meets a case. Few draws hit N1 or N5: I found N1 in the text and confirmed it by run.

**What it gives up.** Each is too much, never too little, and lasts until a later $0.00. A paid bill gets the high alert.

| History | True | As built | Written | Smaller |
|---|---|---|---|---|
| $100 paid Oct 4, own $110 of Oct 5 with a new charge; the payment had not posted | $10 | $10 | $10 | **$110** ($210 if that payment is then returned, true $110) |
| $100 paid, a new $30 charge paid the day before an own $30 shows it | $0 | $0 | $0 | **$30** ($60 if the $30 is then returned, true $30) |
| $80 paid on $100, then own $80 (a corrected bill) | $0 | $0 | $0 | **$80** |
| Fixed $100, own $100 of Sep 28, $60 paid Oct 1 and $40 Oct 2, $40 again Oct 10, $0.00, the last returned | $0 | $40 | $0 | **$40** |

In the first three the same emails also fit a payment that had posted and a new charge. The written rule guesses paid. It gains the other way: $95 owed after $100, $20 paid and a $15 fee reads $95, where the written rule pins $75.

**Other forms I tried.**
- *Every payment by its date, no sets:* fewer false "paid", but 109 runs in 60,000 make a paid bill owe, against 21. An ordinary crossing, gate 255's $60, is one of them. Rejected.
- *The nearest set, without the exception:* right on N5, still guesses paid near a payment's size.
- *All or nothing under a $0.00:* no safer, and it reopens more covered bills.

### Limits the text must state, with either rule

1. **N4. A second charge of exactly the payment's amount.** Own $100 (Sep 26), $100 paid Oct 7, own $100 (Oct 9) for a new charge, $100 paid Nov 2, $0.00, returned: $0 against a true $100, as built $100. **New, and too little.** The emails are the same as a reminder that crossed its payment, and MN-04 governs that one. The text now calls a near-size charge "as built"; under a $0.00 it is not.
2. **X60 with a late mark.** $100, own $40 of Oct 5, the $60 marked Oct 6: $0 against $40, as built. Older, and not stated. Letting an exact set reach five days past the statement closes it. Yours to decide; I would state it.
3. **A notice that crossed a payment.** The figure is as built only when read by date. In other orders it is newly $40 against $0: too much.
4. **An entry the user adds after the return, for the returned payment itself,** counts as a second payment: $0 against $100. As built $100 with a $0.00, and $0 without one.

### The three questions

1. **Right size?** No. Use the smaller rule above.
2. **Any wrong figure a check would rightly block on?** Yes: N1 and N5 (false "paid"), N6 with N5, and N2 (too low). All are new and unstated. The smaller rule gives the true figure on each in every order. After it, the new ones I found that no limit names are N4 and limit 4. Each needs a sentence.
3. **How much more?** Below, with the margin apart.

### What must still close inside S3, and in what order

1. **C12 in the smaller form, with C13 and X61's one line.** X61 is worse than its ticket says, and partly this repair's (its row).
2. **X55 with what is left of X56,** one design, with T-X15 and T-X16: all ask which date and figure a balance rests on.
3. **X62.** It is T-X2 (a) again. Merge them.
4. **X58.** It is T-X4 (ii) again. Merge them.

All four come before cycle 19's blind reviewer runs. D-008's gate passes only with nothing above P3.

### The stop

This is a resource stop, so no row here settles it. The recommendation is the owner's to take or leave:

> **FEAT-001-S3, cycle 18 repair**
>
> **Stage: design check of the $0.00 rule — stopped at its limit (24 of 24)**
>
> **Status: Decision needed**
>
> This repair made a paid bill show as owed when one of two payments is returned. The last four checks each found a gap in how the fix decides which payments a statement already counts. This review found two more, where a bill reads paid with money owed. A smaller rule closes them. Where the emails cannot tell, it says "owed", so a paid bill can sometimes show as owed, with an alert, until the next $0.00 statement.
>
> - **Raise:** use the smaller rule, and allow 6 more design checks (30 in all), 3 more review rounds (36) and 20 more assignments (285). About half of the checks and reviews is margin.
> - **Accept:** leave this part as built and list the false "owed" as a known limit. Two related gaps, where a bill reads paid with money owed, still need their own fixes.
> - **Hold:** leave the slice stopped. Nothing after it can start.
>
> **If you do nothing:** the slice stays stopped, with the false "owed" still in the unreleased code.
>
> **Recommended: Raise, with the smaller rule. The harm is this repair's own, and the smaller rule closes the gaps the checks found, at the price of the "owed" results above.**
>
> **Raise** · **Accept** · **Hold** · **Review**

**What the numbers rest on.** They are my estimate.

| | Left now | Expected | Margin | Ask |
|---|---|---|---|---|
| Design checks | 0 of 24 | 2 for C12, 1 for X55 and X56 | 3 | 30 |
| Review rounds | 2 of 33 | 2 for C12, 1 for X55 and X56 | 2 | 36 |
| Assignments | 7 of 265 after this one | 11 for C12, C13 and X61; 9 for the rest | 7 | 285 |
| Impact rounds | 3 of 20 | 1 for the changed stored set, 1 for X55 | 1 | no raise |

- **Do not read this as a promise.** Triages 21 and 22 each asked for 2 checks; 4 and 8 were used. Of the last 12 checks 2 cleared C12, and a closing review reopened it both times.
- Patching N1, N2, N5 and N6 into the written text needs the same steps, and keeps the clause that has failed four times.
- I assumed the work on X55 and X56 counts against these same limits. If cycle 19's fix has its own, ask for less.

**A line for the next gate, as counsel.** Under a $0.00, C12 may read lower than as built only where BillTap or the statements show the whole bill, or a stated limit says so. A new figure that is too low and unstated blocks. One that is too high blocks only if no limit names it or it comes in silence.

| Item | Disposition | Reason and evidence | Follow-up | decided-by |
|---|---|---|---|---|
| 254-1, a remainder stated twice | `fix-now` | **Right, and answered.** $50 in all 360 orders, written and smaller. **Counter-case:** a reminder can be the whole bill. Then the figure errs toward owing, as built. | Keep its rows. The smaller rule answers it with sentence 1 alone. This row clears no gate. | architect-recommendation |
| 254-2, when BillTap's amount can vouch | `fix-now` | **Right, and answered only in part.** Equality is needed but is not enough: N1 has equality and is wrong. **Counter-case:** an own $100 already tells BillTap that $50 is not the bill, and the written rule hears that only through payments dated by the statement. | Sentence 1: every own amount must agree too. Add N1 and N2 as rows, each in every order. | architect-recommendation |
| 254-3 to 254-5, which payments, the limits, the rows | `fix-now` | **Right, and met by text.** Two payments before one statement: $0 in all 60. **Counter-case:** none found. | Keep "every payment that fits". Rewrite the limits for the smaller rule. | architect-recommendation |
| 255-1, a send-dated return | `fix-now` | **Right, and answered.** $60 in all 60 orders, decided and not asked. **Counter-case:** none found. | Keep the text and row (40). | architect-recommendation |
| 255-2, a statement that crossed a payment | `fix-now` | **Right.** $0 in all 24 orders with either rule. With a new charge on top, the smaller rule reads $110 against $10. **Counter-case:** that is worse than as built, with a false alert. True, but the same emails also fit $110 owed, and principle 7 ranks the errors. | Sentence 2. State the $110 limit. (44)'s $10 becomes $110, and its $75 becomes $95. | architect-recommendation |
| 255-3, last month's payment | `fix-now` | **Right, and met by a stated limit.** The records are those of a bill paid twice, so MN-04 governs. **Counter-case:** it is a false "paid". Nothing on record can tell it apart. | Keep the limit. | architect-recommendation |
| 256 M1 | `fix-now` | **Right, and not closed.** Its own rows give $50 and $100. The same history with the mark dated two days late gives $0 (N1). An own $0.00 in the list opens N5 and N6. **Counter-case:** a late mark is the user's slip. 03:33 accepts it, and gate 257 called it ordinary. | Sentences 1 and 3. | architect-recommendation |
| 256 M2 | `fix-now` | **Right, and answered for one undated statement.** $30, $200 and $130 as true. With a dated one beside it, N7 remains. **Counter-case:** a stated limit nearly covers N7. But an email BillTap read showed $100, and one stored amount closes it. | Keep the text. Keep undated amounts for the agreement test. | architect-recommendation |
| 256 M3 | `fix-now` | **Right, and answered by a definition that is too large.** "Nearest" needs a tie rule, a floor and an exception. "To the cent, else all" needs only "the earliest first" for equal sums. **Counter-case:** nearest makes fewer paid bills owe (244 runs against 353). It also leaves more bills reading paid with money owed (5,482 against 4,747). | Sentence 2. | architect-recommendation |
| 257 ME-1 | `fix-now` | **The finding is right; its fold is not.** The exception gives $0 as asked and opens N5. **Counter-case:** an ordinary user pays a new charge as soon as they see it, and now reads $30 owed. The gate itself allowed a limit "with its direction (too much)". | Take the exception out. State the $30 limit. (46)'s first figures become $30 and $60. | architect-recommendation |
| 257 ME-2 | `fix-now` | **Right, and closed only where BillTap's amount differs from the statement's.** Its own histories give $40 in every order. N1 and N2 are the other half. **Counter-case:** where the amounts agree, a payment just after the statement usually pays it. The smaller rule still takes off one of exactly the amount. | Sentence 1. | architect-recommendation |
| 257, notes N1 to N4 | `fix-now` | **All right.** The first is answered: $130 in all 12. The other three are wording. **Counter-case:** none; they change no figure. | Keep them. Add the four limits in Direction. | architect-recommendation |
| C12 | `fix-now` | **Owed, in the smaller form.** This repair made the harm: $100 paid twice, $0.00, one returned, reads $100 as built and $0 with either rule, in all 60 orders. **Counter-case for keeping it as written:** it is drafted, tried, and leaves fewer paid bills reading owed. But it has two unstated false "paid" results that the engine as built does not have. **Counter-case for stopping here:** as built errs only toward owing. But MN-04 says "never", X60 stays a false "paid", and D-008's gate cannot pass. | The design owns it: rewrite "What a statement's amount leaves" and "What the newest own statement leaves", D-016's matching lines, C12e, and rows (36), (38), (44) and (46). One impact round for the stored set, then one scoped gate. List the four "owed" results for the owner (B2). This row clears no gate. | architect-recommendation |
| X55 | `ticket` | **Real, P2, older.** Form 1: $60 in 3 of 12 orders against $0, on all three trees. Form 2: right with C12. **Added:** it can read too low. $0.00 of Nov 13, $100 marked Nov 17, $0.00 of Nov 20, returned Nov 27: $0 in 5 of 12 orders, as built. That is wrong if the payment was made by Nov 13 and right if it was made on Nov 17. **Counter-case:** make it P1 for that. The figure rests on a late mark the records cannot show. | Ticket, P2. **Scope: S3, before cycle 19's reviewer, second.** With X56. Carry the row above and the one that breaks the prototype. | architect-recommendation |
| X56, what is left | `ticket` | **Real, P2, older.** (a) BillTap at $150: $20 or $150. (c) $100 or $200. (d) with a payment made the day before: $0 or $100, where $0 is true. All err toward owing. The false "paid" in (a) is closed by C12: $20 in all 12 orders. **Counter-case:** fold it now. It needs MN-01 weighed against 03:161, and would hold C12 up. | Ticket, P2. **Scope: S3, second, with X55,** T-X15 and T-X16. | architect-recommendation |
| X58 | `ticket` | **Real, P2, older, and already filed.** T-X4 (ii) asks for the outcome and the cycle of a past due that several bills could own. Not run again; Triage 22 ran it at this commit. **Counter-case:** it only asks. But every answer offered is the wrong cycle (02:201). | Merge into T-X4 (ii). **Scope: S3, fourth.** Direction as in Triage 22. | architect-recommendation |
| X61 | `fix-now` | **P1, silent, and partly this repair's.** One $100 transfer held by both sides, a next statement's $0.00, the return ($100), then the user deletes the returned entry in BillTap: **$0, paid, nothing said**, in all 3 orders. `f91b06b` gave $100 in the 2 orders that read the statement first. So "same at f91b06b" is wrong for an earlier cycle: C10b spread it there. On the cycle's own $0.00 it is older. **Counter-case:** S6 will end the link (DD-30). S6 is not built, and a planned boundary protects nothing yet. | The design owns it, in the same gate as C12. Direction: the engine ignores a link to an entry the host no longer lists. Tried as one line: $100 in every order, 1,105 of 1,105 engine tests pass. Not run: an accepted payment whose entry is deleted. This row clears no gate. | architect-recommendation |
| X62 | `ticket` | **Real, older, and T-X2 (a) again.** Raise it from P3 to P2: a replaced cycle closed at $0.00 (Oct 5) moves onto one that has read its own $45 (Oct 11), and that one then reads $0, closed. Same on all three trees. **Counter-case:** make it P1, since it is a false "paid". It needs the host's `replaces`, which BillTap does not send today (H-03), and a decision on the new key before the move runs. | Merge into T-X2 (a). **Scope: S3, third.** The cheaper half is S6's order: run displacement before any decision on the same read (B3). It is owed until one of the two exists. exposure: none held (DF-01, 2026-12-07). | architect-recommendation |

### Decision records

- **C12.** The smaller rule. Scope: which payments a cycle's own statements already count, under a $0.00 and for a later own statement. Rationale: 03:161, 05 MN-62, principle 7; MN-04 where the records show the whole bill. Alternatives rejected: as written (N1, N2, N5, N6); as written with those four patched (a fifth patch of one clause); every payment by its date (an ordinary crossing makes a paid bill owe); stop at 9a63d7d (MN-04 and X60 stay wrong). decided-by: architect-recommendation. Premises: [S23-P1, S23-P2, S23-P3, S23-P4].
- **X61.** With C12. Alternatives rejected: `other-layer` alone (S6 is not built); `ticket` (C10b spread it). decided-by: architect-recommendation. Premises: [S23-P5].
- **X55 with X56; X62 as T-X2 (a); X58 as T-X4 (ii).** Tickets in S3, in that order. Alternatives rejected: `fix-now` (outside C12's required behavior); `unreachable` (supported operations produce each). decided-by: architect-recommendation. Premises: [S23-P5, S23-P6].

### Premises

- **S23-P1: verified (observed, run).** My build of the written rule passes 1,362 of 1,364 `src` tests, with the two declared failures. It gives the design's figure on 38 histories of row C18-12, out of a much longer row (`evidence/4-pinned-rows.txt`). The `scripts` tests were not run.
- **S23-P2: verified (observed, run, and read in the text).** N1 to N7 (`evidence/3-new-wrong-figures.txt`). The text: "Where BillTap has that amount too, a payment after the statement comes off it"; "those dated on or before the statement"; "payments that come to exactly the statement's amount are left out".
- **S23-P3: verified (observed, run).** The gates' histories in every order, on four engines (`evidence/2-named-rows.txt`).
- **S23-P4: verified (observed, run).** The comparison and its seeds (`evidence/6-`), other forms (`evidence/7-`). True figures are the ledger's or worked by hand, never an engine's.
- **S23-P5: verified (observed, run).** X55, X56, X61 and X62 (`evidence/5-`), and the one line tried for X61 (`evidence/1b-`).
- **S23-P6: verified (source).** 02:201, 03:33, 03:161, 05 MN-01, MN-04 and MN-62, DD-30 and H-03 in the handoff, `state.ts:184-199`.

### Limits

- **Reach.** One monthly bill, one sender, verified mail, payments placed on record rather than read as receipts, returns matched by number. Not run: linked pairs in the sweep, cards tracked by a minimum or a balance, probation, the record codec's new fields, C13.
- **One flaw, corrected.** In the earlier draws of `evidence/7-`, the true figure was wrong where an unseen payment equaled a known one posted the same day. `evidence/6-` has it right.
- **The copy is not proposed code.** It has test switches in it.
- **Packet coverage.** Read whole: the dispatch, `TRIAGE.md`, `CONTEXT.md`, `STOP-20.md`, gates 254 to 257, the owner's instructions, adjudication 5, D-016, `CHANGE.md` C12 to C13, Triage 22, row C18-12, Slices 5 and 6. In part: `APPROACH.md` (this delta and the second), `DESIGN.md` (C12, residuals), `SOURCE.md`, `CHIPS.md`, Triages 20 and 21. The research reports are not in the packet. That is short of the full read the preset asks for.
- **Also read.** Two files outside `in/`: the top of `/home/claude/s3/roles/claude.yaml` for the independence rule, and DF-01's line in the pinned root's `AUTHORITY.md`.
- **Independence.** This run is on Opus. The roles file pins the architect to another model when the coordinator runs on Opus. The packet does not name the coordinator's model, so independence cannot be stated.

### Provenance

```yaml
status: complete
consult_mode: delegated
model: claude-opus-5-6
requested_model: opus
requested_effort: xhigh
model_note: runtime model as reported to this session; the effort setting cannot be confirmed from inside it
tree:
  - repository: /home/claude/ep-c12
    head: "HEAD 9a63d7dda8f396226254044be333b8acb185de43"
    uncommitted_paths_read: []
    # clean; sha256: src/engine/combine.ts 83f0f173, decide.ts 804c6cfc, state.ts 95f2949c, rules.ts efcc23c6,
    # src/records/records.ts a465532f
    # also run: the src copy of f91b06bc17197723cd85dcfa5470a7666c38262e at /home/claude/ep-f91
  - repository: /home/claude/s3
    head: "HEAD 0ff6dc3423c188623e39c48d072aea8b92882a50"
    uncommitted_paths_read:   # under items/FEAT-001-S3/fix-C18/dispatch/258-architect-stop-20/; working-tree, uncommitted (untracked)
      - {path: in/APPROACH.md, sha256: fabb8929ea001deaf0e999788dd57869865206875fb4c11ec3d8e6e7c8f209aa}
      - {path: in/C18-ADJ-5.md, sha256: 55501d1efcfacb114fba6a96a7779cac69525387874f92e628c0c0d058588950}
      - {path: in/CHANGE.md, sha256: bacc8e58d3d80bf01033c427ceca8bad7f58a2e5dfd60b15673b674238fe4eaa}
      - {path: in/CHIPS.md, sha256: 0aa92efda279c63de9ff6a0ebf5db44c37ef4a30cbe0e1d974a68b04227afda7}
      - {path: in/CONTEXT.md, sha256: 55019af66123295c03fcc0841c542847b59334e0726f5490d2561ad27446d605}
      - {path: in/DESIGN.md, sha256: 989d699085c3b12d9189dcd4ed9f0f7b7e2a16c2c3a4fb0bd64e410d7c3dd2c0}
      - {path: in/GATE-254.md, sha256: 77ff362465f232652a2a8be405d583212b3ca2849cc0083dc2850d4852b356ed}
      - {path: in/GATE-255.md, sha256: a6c3e56ff371e57d7b0975a208806c9961b77dc82e58c94b91d7e78596a7c3e0}
      - {path: in/GATE-256.md, sha256: 77a3d8ce9537470ab59b27f59a5b83f94f817451e068a266a83dba57e5197624}
      - {path: in/GATE-257.md, sha256: 4b6a517d55825e9eafb49e424cab538016d411b0acb64d5ab90a7b814a013d83}
      - {path: in/OWNER-2026-12-24.md, sha256: bba05ea2628091024e0a4add57db82b7d0bebcd9c7108d3fd99979abbe29901e}
      - {path: in/SCOPE.md, sha256: 90e05cea1de0148126725de75f46177865d008ab9bccdd015c3eff3c0508457a}
      - {path: in/SOURCE.md, sha256: b72c51155af3ac55310a9734a811cb76941727cd1d397c24b5e2a886d02c2aef}
      - {path: in/STOP-20.md, sha256: 8bdae36c3283029a5fd29dcb6c63401a17e471433192e238691e001343299955}
      - {path: in/TRIAGE.md, sha256: 767ece76c178d9b20c249cf38114a699bf949a6770eaabc1f72cecabf5780ab4}
  - repository: /home/claude/ep-ref   # fixed copies, not a Git repository
    head: "Git unavailable"
    uncommitted_paths_read:
      - {path: D-014.md, sha256: 38d711df74d91b3b7aafc14250c47435afd6ed96db34d84886c5925996733513}
      - {path: D-016.md, sha256: 2b2cc823062fe6f8a59f4dc08e82c93cf8ae82c8c073941c670089062e133c2d}
      - {path: 08_HANDOFF.md, sha256: 8d879455896dc7c65c4d17e1f9339bfd7473627a3122a8552c21d2d954c168e1}
```

Heads and the digests of `combine.ts`, `decide.ts`, `state.ts`, `APPROACH.md`, `DESIGN.md`, `CHANGE.md`, `TRIAGE.md` and `CHIPS.md` were rechecked before return. None had moved.
