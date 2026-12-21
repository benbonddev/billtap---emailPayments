# C18 Slice 2 amendment

The pure decision engine now uses semantic amounts, canonical nested memberships and reproducible cached-unit selection.

src/engine/canonical.ts — Normalize nested memberships and both recorded states before their consumers.
src/engine/claimOrder.ts — Share the unchanged kind ranks without an import cycle.
src/engine/decide.ts — Capture the original unit and its selection state and separate financial evidence from displayed amounts.
src/engine/owner.ts — Normalize direct ownership inputs and require semantic scheduled and credit operands.
src/engine/relate.ts — Select financial and displayed amounts under their distinct contracts.
src/engine/replay.ts — Decode v2 and replay the uniquely identified original unit.
src/engine/state.ts — Normalize supplied state before ordered updates read existing records.
src/engine/types.ts — Describe the exact event key and two-state replay envelope.

## C18 repair Slice 3

Receipt and credit ownership now uses the full qualifying payment group. Failure receipt decisions compare every matching failure date. Receipt, credit and correction questions list every payment occurrence they cover, while bill/cycle and displacement pickers list their distinct offered choices. The synthetic regression suite exercises retained and keyless allocations, number/amount precedence, all six credit attempt orders, host identity duplication, replay and original-displacement timing. See C18-S3-REPORT.md for entry-baseline differences and validation.

Final regression comparison on 80584e8 and the candidate: 41 entry failures and 32 entry passes, then all 73 pass. The final typecheck, guard and 615-test instrumented engine run passed. The census checked 7632 proposal returns and 3781 cards; provisional current-local references were distinguished from captured payment identities. No unresolved scenario or code finding remains for developer action before review.

### Not performed

The coordinator records the package-wide official repeat and dispatches fresh code review. The conditional build remains open pending that review and its disposition.

### Repair 3 reviewer handoff

Match receipt and credit groups before placement and carry full card coverage.

src/engine/decide.ts — Project every named payment's affected cycles onto questions and deduplicate selectable options.
src/engine/displace.ts — Offer each open occurrence once on a displaced payment picker.
src/engine/owner.ts — Select the full receipt or credit match group before determining placement and compare every linked failure date.

## C18 repair Slice 4

| Production file | Purpose |
| --- | --- |
| src/engine/decide.ts | Apply dated statement replacement, trial-zero closure and qualified earlier zero evidence. |
| src/engine/relate.ts | Compute the bounded correction endpoint from the next supplied occurrence and counted transfers. |
| src/engine/owner.ts | Use that endpoint for current-revision payment-dated failure/return amount matches on actual transfers. |

Synthetic S-75, S-76 with the approved supplement, and S-77 run through the pure engine and its existing Decision transport and replay. See C18-S4-REPORT.md for the original and candidate observations, preserved controls and validation. The configured parent checkpoint, independent review and integration were not performed by the developer.

### C11 S-14 reconciliation

On the original three host occurrences, the reconciled synthetic S-14 checks the full four-change multiset and the fields retained by the in-memory application. Only August stores a dated balance. September carries the dated closure and October carries its own statement. The combined reader reports remaining/spending of 0/10000, 0/0 and 10000/0 cents. The original owner, signer, digest, rule, result and empty effects and cards remain asserted. The C11 addendum in C18-S4-REPORT.md records the authority, isolated comparisons and preservation runs. Production and fixture inputs remained unchanged.

### Not performed in this dispatch

Renewed repair 3 implementation/proof is a separate assignment. Full repair 4 validation, kit reviews, findings records, gate disposition, checkpoint and authenticated publication belong to the coordinator and remain pending. No full package test run or integration was performed by the developer.

### C11 repair 3 — payment-question coverage

A Review, Reconcile or receipt/refund Ask now retains the full sorted set of affected occurrence keys. Actual attempt identities drive holder and allocation lookup before rendering references. A stored partner wins without fallback; implicit partners come from each allocation occurrence's complete payment map at the moment the question is evaluated. Explicit or selected user payment IDs reach all supplied listings. S-78/S-78-T distinguish O/N coverage from placement, disallow extra choices and financial writes, and preserve the genuine local-reference and cross-bill correction prefixes. C18-S3-REPORT.md gives the exact source, independent cases and proof counts.

### Not performed in the reopened repair 3 dispatch

The coordinator owns ordinary package-wide validation, independent kit reviews, return and gate recording, checkpoint/push and integration. Repair 3 review 2 and repair 4 full review remain pending. S6 action issuance, stale-answer checks and financial action execution are future obligations. Developer checks used synthetic module data only.

### Repair 3 review 2 follow-up

C18-S3-DISPOSITION-2.md reproduced both allocation-derived paths. The ruled C7 correction now projects a repeated actual attempt identity once on a question, in original first-encounter order. The entered amounts still come from every accepted allocation and the counted money is unchanged. The follow-up in C18-S3-REPORT.md records test evidence, candidate limits and preservation of previous work.

The developer did not perform package-wide validation, kit reviews, return or gate recording, Git checkpoint or authenticated publication. The coordinator owns those steps. Pure-engine proof does not exercise S6 token issuance, stale answers or action execution.

## Repair 4 first independent review

Keep a statement’s governing figure as of its date and preserve an earlier payment’s correction window and dated zero evidence.

src/engine/decide.ts — Apply dated statement balances and qualify zero evidence and closure per occurrence.

src/engine/owner.ts — Match payment-dated failed and returned claims against the eligible correction window.

src/engine/relate.ts — Calculate the bounded correction endpoint from the ordinary opening, provisional opening and counted-payment dates.
