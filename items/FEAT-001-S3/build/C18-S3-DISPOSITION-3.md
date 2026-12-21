# C18 repair 3, review 3 disposition

**Cleared on baa5d7c9a2d40520cb320217923307745d285579.** Round 3 reported no material defect in decide.ts, owner.ts or displace.ts. The independent return is preserved at 93b784ae5634708027ce4c3e964816252181032a. I confirmed that the reviewed code addresses round 2 F1/P2 on both affected cards. The remaining persistence and stale-answer work belongs to FEAT-001-S6. Three of fourteen repair 3 reviews have been used. Repair 4’s first full review and the outer S3 review at 18 of 31 remain open.

## Candidate identity

I compared the reviewed Git blobs with the working source, all eight files with the saved candidate manifest, and both patches from 13e12f9 with the exact patches used for developer proof. All comparisons matched. The scoped eight-file patch SHA-256 is e23a22e1c6026d5e84b4de21496c891b2ef56c39d608e408f0a3f5a8f7125f90. Its source/test patch SHA-256 is 6d01af802c70ebfa01c52269d414394b1883e0ed41600b22f36b9fab5077f43b.

| Reviewed file | SHA-256 |
| --- | --- |
| src/engine/decide.ts | b01d99f6db196f6292f4bed6e95b596c8c4ac1222fdc45419c2721bb4ab18ce6 |
| src/engine/owner.ts | 2f4d344b624b26a8fdc891094e7f6f1e635909b5c19d217d1e82286a47bef5e9 |
| src/engine/displace.ts | 5155b361d4110a483ca712ef3b54338f3feb80ab97398e3ff0fd165a7f9d204a |
| src/engine/__tests__/reviewCycle18.test.ts | 50e5c97e5d1e3cac4c20884f5d8294d9afb4bb80f7613adbdb1ec8e0c08cebfe |

## Findings and regression proof

**F1/P2 — confirmed, owed, addressed.** I reran the original synthetic developer probe on the reviewed bytes. DD-09 again moved both the 6000- and 4000-cent allocations onto one successor. The unmatched 5000-cent failure returned R6.failed.reconcile with which_payment_failed naming a1 once. The differing 5000-cent receipt returned R9.ask with another_payment_email naming a1 once. Each question kept its ordinary owner, actions, occurrence and effects, preserved both allocation rows, and left 10000 counted and zero remaining.

Across the twelve decisions, six previously repeated a1 and now name it once. The six preservation decisions and the separate displacement plan matched their pre-fix observations exactly. The comparison covered the distinct same-value transfers, the same-spelling host and email IDs, the genuine local payment_row, and the trusted exact-number correction that fails the attempt and reverses both allocations. All twelve candidate proposals reconstructed in full from JSON-decoded v2 inputs and the stored verdict. The separate seven committed regression tests also exercise the generic Decision codec. Three failed specifically on the repeated a1 at f4aef30 and all seven passed at the reviewed candidate. The probe, raw output and comparison are in .work/c18-r3-review3.

| Round 3 statement | Firsthand disposition |
| --- | --- |
| Named payments and selectable options | Confirmed. paymentCard preserves the first occurrence of each original attempt identity before rendering its reference. Both allocation-derived paths use it. The financial rows, distinct email IDs and separately named host IDs survive. True cycle/bill/displacement pickers retain their offered keys, while a payment_row keeps the reference to its own payment. The 57-test focused census examined 948 ordered lists, including 43 evaluations with repeated raw IDs. It found zero choice or occurrence-set disagreements. |
| Occurrence coverage | Confirmed on supplied evaluation state. Each named attempt contributes its C2 holder and every unreversed allocation occurrence. A stored user-payment link takes precedence even if its host row is missing. Otherwise the complete per-key held-payment map supplies the actual partner at the current evaluation prefix. The host join includes every supplied occurrence listing the directly named or selected user-payment ID. S-78/S-78-T cover cross-bill repeats, competitors, unrelated entries, absent links, and actual versus unmatched prior corrections. An additional coverage key grants no choice or write. |
| Receipt and credit groups, linked failure dates | Confirmed. owner.ts evaluates the numbered membership tiers before the relevant amount tiers and retains complete selected groups for placement and naming. A keyless selected credit group ends the email search. For a receipt tied to multiple failures the on-or-before relation requires every collected end date to be known and the receipt date to be on or before each. Report-only matches contribute dates without inventing attempt IDs. S-72–S-74 and the coordinator regression run exercise these paths. |
| Host and answer boundary | Confirmed carry-forward. The engine emits proposals from supplied host snapshots. The proof exercises projection, pure application of proposed changes and replay using synthetic inputs. FEAT-001-S6 still owes persisted card hydration, token and guard issuance, and stale-answer enforcement. Its split/paired-target acceptance case must vary just a secondary allocation, cycle revision or linked host fingerprint after issuance and exercise the offered answers. The present work establishes which keys are named and how the engine’s permitted proposals affect counts. It performs no host writes and supplies no evidence of executing a guarded user action. |

The coordinator confirmed that the reviewer’s separate focused Jest run exited 0 with all 421 tests passing in three suites and zero snapshots. Independently, C18-S3-VALIDATION.md records both TypeScript configurations, the 91-source repository check and 1128 distinct tests across 35 suites, all passing across complementary partitions. This disposition added no production or test changes. No additional full package run, checkpoint or publication was performed by the developer.
