# Accepted C18 scenario corrections

The three comparisons govern wherever the draft or blind working differs.
Keep those originals unchanged so a disagreement can be reproduced. All examples
and identifiers are synthetic. No result is taken from the engine. The source for
all C18 case names is the frozen fix-C18/08_HANDOFF.md at 3a94376. D-012 to
D-014, the product specs and the S3 design notes supply the independent rules.

| Repair slice | Cases | Blind working committed | Final comparison |
| --- | --- | --- | --- |
| 2 | S-69 to S-71 | 0924812 | REVIEW-C18-2.md at 2dbcb40 |
| 3 | S-72 to S-74 | f7b7284 | REVIEW-C18-3.md at 0924812 |
| 4 | S-75 to S-77 | dcb1335 | REVIEW-C18-4.md at 76ea52b |

## Slice 2

- S-69. C18-3d gives the statement balance priority over due when a minimum is
  absent. Use 50000 cents for T1 and the supplied 2500 minimum for T2. C18-3q
  permits receipt display fallback even for ambiguous ownership (R4). The
  displayed 50000 and its locator do not supply a paid amount. Use the comparison's
  explicit placeholder meanings for F3/F5/F8 and its zero and identifier controls.
- S-70. Keep exact diagnostics in a deterministic order, with no invented tie
  policy. Add the comparing review's three-event control so reordering the other
  events genuinely changes their input order. Keep the accepted signer domain.
- S-71. C18-11a requires both claims in the same event. Keep B/1, the generic
  statement and the locator receipt in one interpretation of event 0. The
  selection view is false and the evaluation view true. Require Auto and exact
  identity on reconstruction. The original two-event input is a different
  control, Ask with no basis and no distinct selection snapshot. Apply the
  explicit per-invocation identities and dated add-back in the comparison.
  Capture costs and transport bytes remain executable measurements in 11i.

## Slice 3

- S-72. Combined balances decide which cycles are open (notes §4 and A29(4)).
  C1 as written settles O, so a Nov 10 receipt in later N's window asks on N
  with the earlier attempt on O. Preserve both keys. Add the comparison's C1
  control moving the sole allocation to N to exercise the required attachment.
  I has no paid operand and only N open. It asks on N without writing money.
- S-73. Apply the full tier and failure-date comparison and the F5/H2 unmatched
  receipt controls. Treat the constructed clock cases as pure input snapshots.
  For a chronological history set the injected decision clock after the last
  relevant observation and stored audit instant. Preserve the original effective
  dates. No new filtering rule is warranted.
- S-74. C18-7b requires one selectable key and one occurrence when two
  interpretations offer the same choice. For P4/P5 use A30/A31 and project
  both keys even if the first named ID sorts differently from the first date.
  P6 pins deduplication and coverage, without inventing a new host identity rule.

## Slice 4

- S-75. Use the final amounts, metadata and E/F replacement controls in the
  comparison. A newer amountless statement can advance the window date without
  replacing the balance (A27). No same-date tie beyond D-013 is decided here.
- S-76. Use the qualified zero and counted-payment controls in both orders.
  Due on or after selects the actual own-cycle candidate (A9). With no live
  hold there is no hold-end write (A13). D-014 uses remaining rather than a
  settled flag. Retain C18-10d/e/f as written, including the different
  sent-only orders. Do not transform a sent date into an explicit payment date.
- S-77. Use the comparison's inclusive union endpoints, rivals and ordinary
  scheduled route. Exclusion from the extended route alone never suppresses an
  ordinary match. The settled-floor result is 15000 remaining and 5000 counted
  under DD-45. Follow the comparison's typed basis, locator and validity
  requirements. For issued stamps, use increasing sequence numbers when issue
  dates change. Preserve every stale or mismatched control.

These corrections change test stimuli and expected observations within the
frozen contract. They leave no financial decision pending for the selected
cases. T-X15 and wider T-X16, producer identity assumptions, card transport and
native capacity remain at the boundaries already recorded. Passing this gate
does not prove the code. Keep S-01 through S-68 and the original C18 cases.

## Amendment to S-71 I, primary only

The supplemental writer and reviewer records at 298a3e9 supersede both earlier
worked answers for this exact synthetic input. The unchanged S-71.inputs.md is
the complete stimulus. The original statement, identity and pastdue witnesses
and the single-interpretation date ordering case are unchanged.

The initial several-owner slot uses failed precedence. The B statement closes
the candidate for the new B schedule. At the actual event resolution both A
claims are retained. The main slot therefore processes the failure first, and
the original primary return runs in the tail under C18-11c. The resulting order
is 0:statement, 1:failed, 2:failed, 1:returned. This is distinct from C18-3f,
where both kinds already had their own slots.

AA ends on Oct 3, ALA reverses once, and the claim dated Oct 2 adds evidence
to an already-ended payment under A15/A22. Keep that claim's original identity
A/1, AA and the October occurrence. Do not change the end date or reverse a second
time. A owes 10000 cents and B owes 5000 from the dated zero plus BB's later
failure. The contract preserves scheduling. This corrects the synthetic answer
and requires no forward scheduling change.

## Repair 3 stimulus review opened

The prior rulings stand outside the setup questions below. Do not use a new expected result on the strength of an observed engine response. A fresh writer and independent two-step comparison address the disputed cases.

- S-72 H1/H3 and S-73 G1/G2/G4 need realizable hosts for home availability and allocation-only placement.
- S-73 A/B distinguish assignment for a reported failure from a generic home choice.
- S-74 D2/F/K/L need explicit window arithmetic. J must distinguish two equivalent binding readings from a separate home-only control. P8 must distinguish an initial live displacement from a previously suspended and displaced record.

The supplemental writer reported also opening the historical S3 design notes §§0–3 beyond the narrower §4 and amendments extract. Those sections describe pre-existing design outcomes and inputs. The writer excluded the extra sections from the calculation and reported no access to code, tests, earlier answers or reviews. This does not supply an implementation oracle. The fresh reviewer receives only scenario inputs.
