# Two disputed points, for the scenario reviewers

The developer left these rows out of the tests and gave hand working. Rule on each from the texts, not from what any code does. You are not told which reading the coordinator prefers. Same limits as before. Write `out/DISPUTE.md`: for each point the governing rule with its source, the governing result of every row it touches (your own rows only), and any other row of yours the ruling changes. If the texts do not settle it, say so.

## Point 1: does a payment that does not settle a cycle move the next cycle's opening?

Rows: S-79 aa3-B ($100 returned Nov 2, Nov 3, and its ends); S-80 y-st-N-*-20000 and y-un-N-*-15000 at Oct 26, Nov 2 (and Nov 3); any other row with no statement date on the next cycle, an unsettled earlier cycle and a counted payment on it.

- Reading A: without a statement, a cycle opens the day after the previous cycle's latest counted payment (or due less lead, if later), whether or not that cycle is settled. October with $100 of Oct 10 and $50 of Nov 1 and money still owed: November opens Nov 2.
- Reading B: only when those payments settle the previous cycle. In that state November opens Oct 25.

Texts that bear on it:
1. Spec 03 "Check windows", line 140: "the later of the day after the previous cycle's paid mark and D−21". Line 155 uses "paid mark" too. Read how the specs use "paid", "marked paid", "closes" and "partial" elsewhere (03 "Outcomes", "Partial payments"; 07).
2. Notes section 0/4, `rules/S3-DESIGN-NOTES.md:266-269`: "the previous occurrence's paid mark (its latest counted payment's date)".
3. The frozen design, contract C10a, a passage left out of your rules excerpt because it holds figures: "October owes $200; $100 paid Oct 10 and $50 paid Nov 1 are returned Nov 2 and Nov 3, with November's statement of Oct 20 stored. October shows $100 owed in every order ... On a cycle the $50 payment settles, a Nov 2 return still ties only when November's statement is not yet stored, also as before."
4. The frozen design, C18-10w (1), whole amount 10000, no November statement: "10000 owed when the $100 correction is read first (settled, so November opens Nov2) and 0 when it is read last (the $50 has ended, so November opens Oct25)".
5. The accepted S-77, on the floor that repair 4 removes: "The floor works when host remainder is5000/unsettled and when it is0/settled; no settled prerequisite is permitted." That floor was an addition beside the ordinary opening, which the design says is unchanged.
6. The frozen design, C18-10y: "With no statement date on the next cycle, the correction end equals the ordinary end in each of those states."

## Point 2: S-80 y-un-N-entry/email-5000, return read first, at Oct 25 and Oct 26

The agreed result is an alert on L. The developer's working: K owes 5000, the $50 of Nov 1 settles it, so under the rows' own rules L opens Nov 2. On Oct 25 or 26 the latest cycle whose window has opened is K, which is closed. So the untied return is `R6.failed.reconcile` on K. Money and the receipt's decision are not disputed.
