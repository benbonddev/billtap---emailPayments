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

## Repair 3 supplemental dispositions

Use REVIEW-C18-3-SUPPLEMENT.md and S-72-H1F.md with the paired working at 8dc437c. The following readings replace conflicting provisional placements. They do not change the handoff or a financial rule. The calculations are synthetic.

- Receipt placement. A stated home is a derived value. Make the host empty for the no-home controls. Last-held keys still exist when the corresponding host rows are absent. In H1-F the counted November 4 payment on O pushes N's October 17 opening to November 5. On November 4 the owner is O and the card lists O. On November 5 the first member's home is N, so the card lists O and N. Both ask with both attempts.
- Reported failures. C5/T3b requires a singular ordinary owner from assignment first. A16 names the oldest open occurrence whose window has opened. For A/B this gives O even though N would be the fallback home. The several-cycle question applies to placing a new payment. Keep both sole-host controls and date every producer-style snapshot after its reports. The two reported dates determine Ask versus evidence irrespective of arrival order. G1/G2 with both host rows anchor on O and the empty-host controls anchor on N.
- S-73 F2. The return in the same observation names the receipt by C1. A17/A21, with A23 for the amount route, give R6.same_email, followed by R9.kept_as_evidence. No Alert or money write is owed in any of the four layouts.
- Credits. D2, F, K and L use N as home in the original two-row read. F does not fall through to a lower email tier. With O alone, L has no next occurrence in the read and A7 keeps the October 20 payment under watch until November 24. The November 6 credit asks on a1. With N present its opening precedes the November 3 floor and the same credit is outside the watch. J tests both equivalent readings and the separate home-only interpretation. Two candidates still Ignore.
- Displacement. P8's already-marked record produces no new picker. DD-09 and A6 require the initial live, unmarked missing key, due today or later in the read window. The picker shows only O and N. Keep the past-due, already-marked and first-call controls separately.

The older scenario drafts, original comparison, paired supplemental working, separately derived H1-F calculations and final comparison remain intact. The independent roles agree on the controlling inputs. The earlier conditional N fallback for A/B is superseded by the singular assignment above. No caller-facing choice remains open in this supplement.

## Repair 4 stimulus review opened

The two S-76 inputs under review are open-redacted and no-explicit-date. Distinguish the earlier open path from new payment-settled evidence, and the date of the statement from the date of a correction. All other decisions stand. A fresh writer and independent reviewer handle the new working.

The writer added a separate T-sent-older-basis input to the supplement after 540ae65. Both independent calculations cover it. No other input changed. The independent sets were saved together before comparison.

## Repair 4 supplemental dispositions

Accept REVIEW-C18-4-SUPPLEMENT.md at 18b19aa947b06298dff3900031813a811af52da3, covering all 33 synthetic supplemental inputs. The following readings supersede the contrary S-76 draft and comparison entries.

- A20 defines a statement or sent date as the effective balance date. Only the explicit zero amount is required to come from the qualified past-due field. An October 20 sent date in the qualified row retains zero on the earlier payment-settled cycle. A due date alone cannot do that. The separate rule about the date of a correction is unchanged.
- The open-redacted K has a flagged noncounting payment. It starts open at 15000 remaining. The existing earlier-open path tests zero remaining on the hypothetical dated basis. The resulting statement closure leaves zero owed and zero counted. No new evidence-only authority is introduced on redacted cycles. Keep statement-balance targets, canceled and closed cases on their separate paths.
- The row called undated with dateMeaning sent and November 3 effective date closes as of November 3 after the November 2 return. The distinct due-only control without a prior basis is the undated preservation case. With an older dated basis A27 still protects it. With October 28 evidence the later return adds 10000 back. Preserve the separate T-X15 and T-X16 limitations.
- Use the comparing review's minimum-due, window, qualification, ordering, hold, aggregate and card distinctions. The two independent sets are retained unchanged at c52d48e. No financial outcome remains unsettled for these cases.

## C11 supplement, C18-10t and the original synthetic S-14

S-14-C18 inputs and hand calculation at 3eceec1. Blind working at 035a696. The comparison in REVIEW-C18-S-14-C18.md governs over both drafts. The C18-10t acceptance row settles the differences. Both drafts preserved a September balance that only belongs to the throwaway state. The blind working also included an unnecessary hold end and a separate October balance. Exclude all three. No hold exists here.

Keep exactly the original three changes and add only the August 7 zero balance assertion dated October 1. The September 7 closure is settled_per_statement as of October 1. The October 15 statement records 10000 expected cents on statement basis. The binding records statementSeen. No cards or monitoring effects. No payment or allocation. Keep the signer, digest, owner and result. After applying the proposal, the three remaining amounts in cents are 0, 0 and 10000. Counted spending is 10000, 0 and 0. August's basis becomes the dated balance. September is closed and October remains open. Preserve the older files and every unrelated scenario. Check the entire proposal and applied state. This settles S-14-C18 only. S-78 remains separate.

## C11 supplement, split and paired payment questions

S-78.inputs.md and S-78.md at 2c8d34e. Independent hand calculations at fcc11e6. REVIEW-C18-S-78.md governs over both drafts, including its five supplementary controls. C7 and C18-7a/7g settle the placement issue. Two named attempts remain two transfer identities. G-A offers one O placement, with one binding/occurrence candidate and one bill/occurrence card option. G-A-N has two placements. Both questions cover O and N exactly once in lexical key order. Nothing in coverage alone changes authority, placement, choices, money or resolver ordering.

Apply the comparison's corrections to G-T, the H allocation states, I-local, J, K-link, K-missing, L-direct-user and L-prefix. Count allocation amounts separately from attempt totals. Preserve the stored-link override including no fallback on an absent target. A payment ID repeated across supplied keys contributes every such key. Require the additional reversed-only picker, actual local payment-row card, secondary-only differences, unrelated attempt and earlier competing payment controls. Observe full proposals from both JSON and generic Decision reconstruction, separately from the public replay triple. Keep the older S-74 cases. The later S6 stamp, answer and token checks remain due. No current application proof is inferred.

These two supplements complete the independent scenario review for C11. Use only synthetic fixtures. If a discriminating shape proves unrealizable or a fixed expectation is contested, report the controlling rule and hand calculation before changing the scenario.

## C11 trusted correction supplement after the pre-edit challenge

C18-S3-ADJ-1 confirms the design. S-78-T.inputs.md and S-78-T.md, the independent blind calculation and REVIEW-C18-S-78-T.md replace only disputed expectations under this heading. Older entries remain as provenance. The approved coverage and financial rules do not change.

- Under S3 correction rows 15, 16 and 22, a verified notice about a single payment on an already open cycle can mark it failed and reverse its allocations without reopening that cycle. G-T-O, G-T-N and K-link use Alert. The K-link overlay changes October. K-missing and K-competitor keep Correct. K-no-link keeps Reopen. In the additional KX variants, listing the competing payment on an extra cycle must not alone add that cycle. A stored link is present in the read. No user-removal transition was supplied.
- J-no-attempt uses the November key. October 27 is after the November 7 cycle's October 17 window opening, and no matching attempt supplies a different placement.
- Retain L as the negative. The dated October 12 return cannot match a 10000-cent October 15 attempt by the amount of its 4000-cent allocation or treat the paired host row as a separate transfer. It makes no money writes. The credit still sees p-first and covers O,N,X.
- P is the distinct positive. Use the second binding's unique whole-transfer correction and overlay. The later credit uses p-later and covers O,N,Y instead of the control's O,N,X,Y. Preserve the exact cents and identities, unchanged choices and absent financial writes from the question. One observation can carry two events. Two observations require separate calls. Check reordered supply and both reconstruction layers for the same prefix. Action execution remains a later S6 check.

For the proof use the comparison's action, effect, evidence, failure and reference distinctions. The historical v1 envelope wording in earlier material does not survive C11. Use v2, complete evaluation and required selection state and scoped otherEvents, with no unitOwner. Preserve the stored verdict and exact claim identity. The independent P bill's event does not become a same-bill sibling for the credit merely because a host payment ID is repeated. Reconstruct the whole question and the ordinary public replay triple, checking them separately. Future answer authority remains outside S3.

## Repair 4 as amended (C10a without its payment floor, and C10d)

S-79, S-80, S-81, S-77-C18 and S-71-C18, frozen handoff of 2026-12-24. Writer bc16247, blind working a3f7e53,
comparisons REVIEW-C18-R4-A.md and REVIEW-C18-R4-B.md, which govern wherever they differ from the writer's files.

- No money figure, end date or ended payment differs between the two workings or from the design's acceptance rows.
- S-81 08-entry at Oct 25 is overruled: the receipt is kept as evidence when the return is known (A21 (2), A31 (2)).
- 10aa part 2 compares counted transfers, not stored failures: a receipt read after its return stores no payment.
- The Oct 24 one-email rows of S-81 are pinned as present behavior under X43 and X48. A run that differs on one
  comes back for a ruling. The pin is not edited to match.
- S-77-C18 also supersedes REVIEW-C18-4.md:75, 77 and 80-81, and the reason (not the result) at S-77.md:99.
  S-71-C18 also supersedes REVIEW-C18-2.md:50 and 69. The supplement's citations of S-77.inputs.md:10 and :16 were
  checked by the coordinator and are right.
- Each comparison's "Not asserted" list binds the tests.
- Dispute of 2026-12-24 (DISPUTE-C18-R4.md), ruled by both reviewers from the texts: with no statement date, a cycle
  opens the day after the previous cycle's latest counted payment only when that cycle is settled. RULING-C18-R4-A.md
  and RULING-C18-R4-B.md govern over the comparisons. They change S-79 aa3-B and four S-80 stems, and replace S-81 part
  13's one-interpretation shape, which C8 refuses. NOTES "Windows" should state the condition at S3's close.
- S-80.md and the writer's notes B were first committed at bc16247 from a copy taken before the writer's last edit. The
  final files replace them here. The inputs were the same in both, and the reviewer compared against the final S-80.md.

## Repair 4's last two changes (the lone pair and the failed signature)

S-82 (C18-10z4), S-80-C18 (`z-two-25` in one email) and S-81-C18 (`13-25`, the locator rows), frozen handoff of
2026-12-24, digest 3af79c86. Writer d8a2e66, blind working REVIEW-C18-R4-C.blind.md at 591650f, comparison
REVIEW-C18-R4-C.md, rulings RULING-C18-R4-C.md. The rulings govern, then the comparison, then the writer's files.

- No money figure differs between the two workings but `18-receipt`'s, which is ruled: it asks.
- S-81 `13-26` in one interpretation asserts the refusal, as `13-25` does.
- Results that depend on which of two receipts is decided first are asserted only as section 4.2 of the comparison says.
- Ten more rows (S-82-EXTRA.inputs.md), worked blind in REVIEW-C18-R4-C-EXTRA.md: the nine the developer worked from
  C10d agree in every figure, rule and card; the tenth is C10e's card for the user's failed entry.
