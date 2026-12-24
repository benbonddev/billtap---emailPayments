# Writer B result

## Files (all in /home/claude/scn/wB/out/)
- `S-80.inputs.md`, `S-80.md`: C18-10y, 10z, 10z2
- `S-81.inputs.md`, `S-81.md`: C18-10z3, all fourteen numbered parts

## Rows
**S-80**
- 10y: A1 24 row stems (stored receipt, each run at 2 or 4 return dates); A2 24 row stems (receipt not stored); A3 4;
  A4 5; A5 5.
- 10z: 18 single rows; 2 third-email rows (six orders each); 2 one-email three-claim rows; 2 two-return rows.
- 10z2: 8 fixed-bill rows; 6 variable-bill rows.

**S-81** (row prefix = part): 01: 6 x 3 dates; 02: 7 x 3; 03: 1 x 3; 04: 4 x 2; 05: 3 checks; 06: 3; 07: 2 x 3;
08: 2 x 2; 09: 2; 10: 2; 11: 2; 12: 3 x 2 orders; 13: 2 dates + 3 scheduled-notice rows; 14: 7 x 2.

## Differences from ACCEPTANCE.md
No money figure in the required table differs. Points where the working qualifies or reads it:
1. **10z2 (1)**: with the $50 returned first, the $100 receipt does not ask; it is auto (a failed $50 is no accepted
   payment). No user Record arises there. Figures match (10000 / 0).
2. **10z3 (7)**, "decided as if the return were not in the email": the receipt is not paired with the return, but it is
   decided after the return's reopen, so in one email it is auto and K owes 0 at Oct25 (equal to return-first). If the
   return were literally absent, the old payment would still stand and the receipt would ask.
3. **10z3 (2) unaccepted**, "10000 in both separate orders with the question answered": holds when the answer comes
   before the return is read. Left unanswered at the return, then recorded, the direct result is 0 (before any
   `reevaluate`). 11 receipt-first is the same.
4. **10z3 (6)**: "keeps the ordinary end" holds for the pair in one email. With a stored payment, `resolveOwner` without
   `acts` still uses the correction end (C10d).
5. **10z3 (5)**: for `01-twobills` the replay that breaks without whole events is the receipt's, not the return's.
6. **10z2 variable bill**: the two figures are 10000 (receipt first) and 11000 (other readings) with the synthetic
   estimate of 11000; 6000 in all three when the $50 counts. Not to be asserted equal.

## Not settled by the rules
- **10z3 at Oct24** (pinned "present results", X43 / X48; those texts were not supplied):
  - 01-paused, 01-suffix, one email: the receipt's decision and money (whether a claim from a reading that is not a
    candidate is among the email's claims).
  - 01-earlier, one email: the return's rule (`R6.no_owner` or `R6.same_email`).
  - 02-paused, 02-suffix, 02-otheracct, one email: the return's rule (money settled, 10000).
  - The other Oct24 one-email results rest on reading "every claim the email gives for the candidate's bill" literally.
    Check them against X43 / X48.
- **10z3 (12)**: whether the `R8.notice` after a reported cancellation records a scheduled attempt.
- **10z3 (14)**: the cycle a "record" answer allocates to on the other-accepted cards, so those are left unanswered; the
  reason code of the undone-payment ask.
- **10z3 (13) @Oct26**: the $100 receipt's ask reason depends on decision order among receipts.

## Readings used
- "10u's statement" (10y) is read as L's statement dated Oct20; 10u was not supplied.
- "One failure inside the ordinary end and one beyond it are both read (C5)" is run as two return notices for one
  receipt (rows z-two-*); C5's text was not supplied.
- "The four replaced S-77 rows" are not identified in anything supplied; S-77 was not reworked.
- The Oct 1 form (10z) is run only with L's statement stored: a statement **email** dated Oct12 would be assigned to
  October, not November.
- 10z3 (10) "a copy of the receipt dated Oct11" is a second, separate receipt email (`copyOf null`), not a copy in the
  identity-key sense.
- 10y: a scheduled or withdrawn $50 does not make a $100 receipt ask.
- 10y with no statement and a counting $50: the November window opens Nov 2, so an untied return dated Oct 25 or 26
  has October as its home cycle (alert, or `R6.failed.reconcile` when the $50 alone settles it).
