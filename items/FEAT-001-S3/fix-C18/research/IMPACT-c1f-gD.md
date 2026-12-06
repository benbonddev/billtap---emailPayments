# REPORT: group gD (five missions)

Revision read: src and context roots at f91b06bc17197723cd85dcfa5470a7666c38262e (confirmed with `git rev-parse HEAD`). The design copies are from the same revision.

Citation notation: H:n = FEAT-001-design-08_HANDOFF.md line n. D:n = FEAT-001-design-04_DECISIONS.md line n. N:n = FEAT-001-S3-DESIGN-NOTES.md line n. Other paths are relative to /home/claude/billtap---emailpayments-src. Design text is repository prose: it says what is specified, never what is built.

Build state bounding every answer:
- src/app/ holds one file, types.ts, which is declarations only. src/testing/ holds only storeSuite.ts.
- There is no act, no finalizer implementation, no ingestEvidence, no decideCycles, no test host and no evidence producer. S6 and FEAT-002 are queued and not built (QUEUE.yaml:8-15).
- Built and exercised: src/engine/* (S3, pure), src/store/* and src/records/* (S2).
- Probes ran only in a disposable copy, /tmp/rq-gD (npm ci, plus one added file /tmp/rq-gD/src/engine/__tests__/probeGD.test.ts, run with npx jest). Repository roots and Git state were not touched. Probe cases are named A to F below.

Reach words: observed, enumerated, derived, excluded, unresolved.

## Mission 1. What a stamp covers when card `occurrences` omits occurrences named by `attempts`, `payments` or owner `options`

### Answer
**1a. Specified (derived from design text; nothing built).**
- The stored Card has these fields (H:201):
  - `occurrences`
  - `cycleRevisions: Record<OccurrenceKey, number>` ("post-commit values, DD-23")
  - `hostFingerprints: Record<OccurrenceKey, string>` ("from the same host read that supplied the card's amount")
  - an optional scalar `attemptRevision`
  - an optional scalar `bindingRevision`
- DD-23 says a card stores "the post-commit cycleRevision of each occurrence they show" (D:98). The only occurrence list on the card is `occurrences`, so this reads as `occurrences`.
- No text says the stamp keys equal `occurrences`. No text says they also include occurrences of attempts, payments or options. Those words appear in no stamp rule.
- Stamp rule by kind (H:342-347):
  - Question kinds compare decision revision, cycleRevisions, hostFingerprints and binding revision.
  - passive_receipt and payment_row compare only the attempt's `revision`.
  - displaced_payment compares the attempt's `revision` and the hostFingerprints "of the offered occurrences".
  - Offers compare binding revision only.
- act step 3 (H:326-331) says stale means stored stamps differ from current ones. The text does not say what is compared when a stored key has no current value, or when the current read has a key the card never stored.

**1b. Built (nothing stamps yet).**
- The finalizer is a hook the store calls with `RaisedRevisions` (src/store/port.ts:56-67; kernel.ts:519-523). `RaisedRevisions.occurrences` lists only occurrences raised in that commit.
- Its implementation is S6. The suites use noopFinalizer and recordingFinalizer (src/testing/storeSuite.ts:61-67).
- The kernel lets the finalizer rewrite cycleRevisions, hostFingerprints, attemptRevision, bindingRevision, decisionRevision and state on a card written in the same commit. It may also move an open card to stale (kernel.ts:318-331). It never creates a card (kernel.ts:320).
- The schema types both stamp maps as free dictionaries (records.ts:153-157: `dict(int)` and `dict(str)`).
  - Nothing in records.ts, schema.ts or kernel.ts relates their keys to `occurrences`.
  - `grep cycleRevisions src/store/kernel.ts` finds only line 324.
- The stored Card has no `attempts`, `payments` or `options` field. CardSpec has them (src/engine/types.ts:225-241), but the record keeps only billIds, occurrences and the scalars (records.ts:153-158).

**1c. Which card kinds name occurrences beyond `occurrences`.** Producers are decide.ts and displace.ts. I grepped every card-building site.

| Kind | `occurrences` is | Other occurrences the card also names | Reach |
|---|---|---|---|
| which_payment_failed, single owner with several ties (`link:'several'`) | `[res.occurrence]`, the first (decide.ts:609; owner.ts:680-686) | `attempts` for every tied email payment (decide.ts:611) and `payments` for every tied BillTap entry (decide.ts:612), each on its own occurrence. The Decision's `owner` is `candidates` with every occurrence (owner.ts:683-684). | observed (probe A) |
| another_payment_email with `payments` from several occurrences | first tied occurrence (owner.ts:497-502; decide.ts:767) | `payments` lists every tied entry across occurrences (decide.ts:765) | observed (probe D) |
| another_payment_email via `laterCycle` | the later cycle (owner.ts:450-452, 512) | the attempt or entry sits on the earlier cycle | derived (not run) |
| another_payment_email after several same-payment matches | occurrence of `same[0]` (owner.ts:454-456) | `attemptIds` for all matches, each on its own cycle | derived (not run) |
| refund_matches, failure_unverified or which_payment_failed carrying `paymentIds` | first refunded or tied occurrence (owner.ts:718-732, 497-502) | `paymentIds` for entries on other occurrences | derived (not run) |
| displaced_payment | the bill's open occurrences in the read (displace.ts:73, 86) | the one attempt (displace.ts:88) whose allocation is suspended on the displaced key. That key is absent from the read by construction (displace.ts:57), so it is never in `occurrences`. | enumerated (the only producer) |
| two_bills, two_cycles, and which_payment_failed or failure_unverified built for several owners | equals the `options` keys (decide.ts:672-674, 775-776) | none, but a key can appear twice (Mission 5) | enumerated |
| payment_row | `[res.occurrence]`, where the new attempt is allocated (decide.ts:748-756) | none | enumerated |
| ask, early_payment, partial, card_below_balance, receipt_differs, receipt_after_return, earlier_open, past_due_after_payments | one occurrence (decide.ts:767, 802-823, 921, 944) | none beyond that cycle | derived |
| re_ask, autopay_unconfirmed, reopened_after_delete, offer_*, catch_up_row, passive_receipt, payment_refused | no producer in built code | n/a | unresolved. RA.* settlement_end rules exist (rules.ts:206-208), but decide.ts builds only the claim trigger (decide.ts:187-202). |

- **Probe A (observed).**
  - Input: a failed $100 claim dated 2026-10-20; accepted $100 attempts `att-1` (allocated to bill-A@2026-10-15) and `att-2` (allocated to bill-A@2026-11-15); both cycles open.
  - Result: outcome `reconcile`, rule R6.several, owner `candidates` with both occurrences. One which_payment_failed card with `occurrences:['bill-A@2026-10-15']` and `attempts:[att-1, att-2]`.
- **Probe D (observed).**
  - Input: two settled occurrences (10-05 and 10-12), each holding one $100 BillTap entry (p-1 paid 10-03, p-2 paid 10-08); a $100 receipt dated 10-06.
  - Result: an another_payment_email card with `occurrences:['bill-A@2026-10-05']` and `payments:['p-1','p-2']`.

**1d. What follows for a stamp over `occurrences` (derived; S6 absent, so not verifiable in running code).**
- An attempt change raises the cycleRevision of every occurrence it is allocated to (H:285; effects.ts:108-112). In probe A, `att-2` raises only bill-A@2026-11-15. A stamp keyed to `occurrences` (10-15 only) would not see it.
- An Overlay raises its bill only (effects.ts:119-121; context/CONTRACTS.md:147,157). H:288 specifies "the occurrence of its user payment". Specified and built disagree today. How an overlay raises an occurrence is unresolved until S6. The `payments` a card names are not reached by any cycle revision through an overlay change now.
- `attemptRevision` is one scalar and is specified only for picker and payment-row cards (H:201). A question card that names two attempts has no attempt-level stamp in the specified shape.
- HostOccurrence.fingerprint is declared (src/ports/host.ts:8-9). Nothing else in non-test src uses a fingerprint beyond core/types.ts, ports/host.ts and core/digest.ts. The engine never reads it.

**1e. Contradiction inside the repository's own text.** D:98 (DD-23) says the finalizer "supersedes any open card made stale ... with a fresh one". D:127 (DD-26 clarified, C8-1) and H:321-324 say it never creates or re-stamps a card. kernel.ts:320 enforces the latter. The later ruling governs under the order of authority.

**Disconfirming cases checked.** I found no code or text tying stamp-map keys to `occurrences`. I found no card producer that adds an attempt's or payment's occurrence to `occurrences`.

**Coverage.** Greps and reads of decide.ts, owner.ts, displace.ts, combine.ts, store/{kernel,effects,port}.ts, records.ts, app/types.ts, ports/host.ts and context/CONTRACTS.md. Design: Card row, C3, C3a, act table, DD-09, 22, 23, 24, 26 and 29. Probes A and D.

**Surprise.** A single-owner `reconcile` card carries every tied occurrence on the Decision's owner but only the first on the Card.

## Mission 2. Fingerprint stamped on, or compared for, a card naming a key absent from the host read whose CycleState is stored

### Answer
**Specified: nothing defines a fingerprint for such a key.**
- hostFingerprints is "from the same host read that supplied the card's amount" (H:201). An absent key has no HostOccurrence and so no fingerprint value in that read. No sentinel, omission rule or fallback is stated.
- The cycleRevisions side can be stamped, because CycleState is stored and so a cycleRevision exists (H:209; records.ts:184).
- act step 3 "re-reads the host outside the store queue" for a fingerprint check (H:326-331). It does not say what is compared when the current read lacks a stored key, or has a key the stored map lacks.
- guardedCommit takes `{occurrence, fingerprint}[]` (ports/host.ts:86-90). A key without a fingerprint cannot be listed.

**Built: nothing stamps or compares a fingerprint.**

**A built producer can name such a key (observed).**
- `occurrenceOfAttempt` returns the live allocation's occurrence, else the last allocation's occurrence even if suspended or reversed (relate.ts:94-98).
- displace leaves a displaced key's CycleState stored with `displacedAt` and its allocation suspended (displace.ts:57-66, 79-84).
- Receipt resolution for that attempt uses the key and does not require it to be in the read (owner.ts:404-416, where `hostOcc` may be undefined). The same fallback feeds owner.ts:429, 450, 567, 586, 671 and 713.
- **Probe B.**
  - Input: the read holds 10-15 and 11-15. A stored CycleState for bill-A@2026-10-25 has `displacedAt`. Accepted $100 `att-s` (confirmation C-1) has its only allocation suspended on that key. A verified $90 receipt with confirmation C-1 arrives.
  - Result: outcome `ask`, rule R9.ask, owner `existing_attempt att-s`. The card is another_payment_email with `occurrences:['bill-A@2026-10-25']`, a key absent from the read.
- The same path serves which_payment_failed and failure_unverified (owner.ts:671-673), receipt_after_return (owner.ts:431) and refund_matches (owner.ts:713).
- Absence from a read is not always displacement. A key outside the read's window is also absent. displace requires the stored due date to be inside the window and today or later (displace.ts:55-57). The window is defined at H:414-418 and D:128 (DD-31).

**Reach:** observed (probe B) that a built producer yields such a card. Unresolved for what S6 stamps or compares.

**Disconfirming cases checked.** I found no stated sentinel, no absent-key stamp rule and no engine refusal to name an absent key. The only absent-key rule is the host's: a pending payment on a displaced key is refused `target_changed` (D:84, DD-09 (4)).

**Coverage.** `grep fingerprint` over non-test src; reads of relate.ts, the owner.ts resolvers, displace.ts and combine.ts needsPlacing; design grep for absent, disappear and no longer; probe B.

## Mission 3. Can BillTap's host reader at e7a512b list one payment ID under more than one occurrence?

**Status: trail cold for the host source. Module-side facts are answered.**

### Host reader: not established
- CONTEXT.md names no BillTap root and I had no web access.
- Searches tried, all negative inside the named roots:
  1. File search for billCurrentObligations*, currentSettlement* and debtInterestReplay*.
  2. Grep of the allowed roots for the host paths named in context/HOST-REFERENCE.md (hits are prose citations only).
  3. Check of design and context for embedded host source (none; the design cites files and lines only).
- Other workspace copies exist elsewhere on this machine, outside the named roots. I did not open any of them.
- context/HOST-REFERENCE.md says the host reader's behavior was not investigated at setup (only imports of one file were inspected).
- The observation that would settle it is the pinned host source for the occurrence and payment readers (the files cited at H:1118-1119).

### What the repository says (claims, not proof of host behavior)
- A payment ID is "the request ID" (H:565). "A paid tuple written outside the payment lifecycle is one payment with an adapter-made stable ID" (H:566; H:1118). Whether those IDs can repeat across occurrences is not stated.
- `lastPaid` "may be cumulative for that occurrence" (H:548). Whether a cumulative or partial figure is listed under several occurrences is not stated.
- BillTap settles an occurrence on any dated payment not classed partial (D:145). `intent` is `'settled'|'partial'` (ports/host.ts:22-27). Which occurrence a partial or deferred payment lists under is not stated.
- After an anchor or frequency edit "upcoming ones are re-keyed, with no lineage link". Past keys persist (D:60, P-1, marked verified; the source is not in my roots). Whether a payment appears under both old and new keys is not stated.

### Module side: what happens if one payment ID appeared under two occurrences (observed)
- Overlay carries billId and paymentId and no occurrence (records.ts:119; CONTRACTS.md:147). cycleFacts picks a cycle's overlays by the payment IDs the host lists under that occurrence (combine.ts:325-327).
  - **Probe E.** p-1 listed under bill-A@2026-10-05 and bill-A@2026-10-12, with one failed overlay on p-1. Both occurrences' facts carry the failed overlay.
- owner.ts:488-502 builds the tied list per (occurrence, payment) pair and `paymentIds` without de-duplication.
  - **Probe F.** p-1 under both occurrences gives an another_payment_email card with `payments:['p-1','p-1']` and one occurrence.
- Pairing and linking use a payment ID through `taken` (combine.ts:208-228) and `pairedTo` (owner.ts:657). A repeated ID there was not probed.
- No rule forbids a repeated ID, and the fake host the design calls for does not exist.

**Reach:** host reader unresolved (cold). Module behavior observed (probes E and F).

**Coverage.** File search; greps of src, context and design for paymentId, cumulative, partial, deferred and re-key; reads of ports/host.ts, combine.ts and the owner.ts entry loops. Host source not read.

## Mission 4. Where is a stored displaced_payment picker's option list recomputed after a displaced key returns?

### Answer
**Nowhere in built code (enumerated). The design promises it and names no mechanism.**

Built:
- Only `displace` builds a displaced_payment card. A grep of non-test src gives displace.ts:86 and 91, plus declarations at records.ts:29, 141 and 145 and engine/types.ts:245. decide builds none.
- At creation the options are the bill's `state==='open'` occurrences in that read (displace.ts:73), copied to `occurrences` (displace.ts:86).
- `options` is not persisted. The Card record has no such field (records.ts:153-158). The persisted list is `Card.occurrences` plus the stamp maps.
- When the displaced key returns, displace skips a key present in the read (displace.ts:57) and skips a key already marked `displacedAt` (displace.ts:58). Test S-64 j pins this: nothing proposed, `al-1` stays suspended, `att-1` still to place (src/engine/__tests__/displace.test.ts:285-291).
- needsPlacing is recomputed at read time for other open occurrences: suspended allocation, same bill, `a.occurrence !== key` (combine.ts:366-375). That is a different list (rows on occurrences), not the picker's.
- No function in src re-derives a picker card. reevaluate and act step 3 are S6 and absent.

Specified (design only):
- "A displaced key that later returns ... un-suspends nothing: suspension ends only by the user's picker answer, which may choose the returned key, or by lineage" (H:469-473). "The picker lists the returned key among its choices" (D:84, DD-09 (6)). No sentence says where or when the list is recomputed.
- The picker's stamp is the attempt's revision plus hostFingerprints of the offered occurrences (H:346). A returned key was not offered, so its return moves none of those stamps. No stamp rule marks the picker stale on a return.
- A replacement card "comes only from a new decision made with a fresh host read" (H:321-324; D:127).
- Re-decision eligibility is stated for claims (H:418-426). The picker's subject is a cycle subject (records.ts:140-145; engine/types.ts:243-246).
- The design is ambiguous about who builds the picker. H:460-463 gives it to `decideCycles`, which is not in src. H:464-476 gives it to `displace`. H:667-668 runs both in reevaluate. Only displace exists.
- Where a `pick` is checked against the offered list is unspecified. CardAction has `{kind:'pick'; occurrence}` (app/types.ts:28).

**Reach:** enumerated (all producers in src). Unresolved for S6.

**Disconfirming cases checked.** I looked for other writers or readers of a Card's `occurrences` as an option list. I found only the builders in decide.ts and displace.ts, and no reader.

**Coverage.** Greps for displaced_payment, displacedAt and needsPlacing over src; reads of displace.ts, combine.ts, records.ts and app/types.ts; design DD-09, 22, 23, 26, C3, C4a and C7.

## Mission 5. Does any evidence producer emit one event with two interpretations of the same bill?

### Answer
**No producer exists to examine. The contract does not exclude it. The engine accepts such an event and yields duplicate options (observed).**

- Producers:
  - ingestEvidence and FEAT-002's pipeline are not in src.
  - src/testing/evidence.ts is absent.
  - src/ports/feat002.ts declares only connector, verifier, key and directory ports.
  - `grep -rln interpretations src` hits only src/engine/**.
  - S6 and FEAT-002 are queued only (QUEUE.yaml:11-15).
- Contract text:
  - An interpretation is `{bindings:{bindingId,revision}[]; claims}` (H:636; D:99). The pipeline "extracts once per distinct label or template among the candidates".
  - Candidates are bound revisions (N:248-252).
  - Nothing in DD-24, DD-47 or C6 forbids two interpretations naming bindings or revisions of one bill. The seam refuses a repeated eventKey only within one interpretation (H:642; D:176).
- The store imposes no one-binding-per-bill rule (records.ts:83; no kernel rule). The engine view carries billId and revision (engine/types.ts:15-36). Existing twin-binding tests use different bills (decideOwners.test.ts:17-40; decideCombined.test.ts:134-150). No test pins two interpretations of one bill.
- Engine behavior:
  - candidatesOf makes one candidate per interpretation (owner.ts:80-109).
  - resolveEvent returns `several` for more than one resolved candidate, with no grouping by bill (owner.ts:131-140).
  - several() builds options from every candidate (decide.ts:672).
  - **Probe C.** Bindings bnd-A1 and bnd-A2 both belong to bill-A, one interpretation each. Result: ask, R9.ask, owner `candidates` listing both on bill-A@2026-10-05. The two_bills card has billIds `['bill-A']`, with `occurrences` and `options` each listing bill-A@2026-10-05 twice.
  - **Probe C2.** One binding bnd-A1 at revisions 1 and 2, one interpretation each. Same shape.
  - billIds is de-duplicated (decide.ts:673). `occurrences` and `options` are not (decide.ts:672, 674).
- Duplicate two_bills options need only two candidates resolving to the same bill and occurrence. Whether FEAT-002 can produce them is a property of a producer that does not exist.

**Reach:** producers derived (none built, contract silent). Engine observed (two probes), not enumerated.

**Coverage.** Greps for interpretations; `ls src/app src/testing`; reads of candidatesOf, resolveEvent and several(); design DD-24, DD-47, C6 and S3 section 4; grep for twin and same-bill in tests.

## Cross-mission discoveries
- Missions 1, 2 and 4 share one gap. The design keys stamps to Card.occurrences. The engine builds cards that name occurrences outside it: another occurrence of a named attempt or payment, a displaced key not in the read, or an option listed twice. The stored Card keeps no list other than `occurrences`.
- `occurrenceOfAttempt`'s fallback to the last (suspended or reversed) allocation is what lets cards name keys absent from the read (Mission 2). It is also a source of the attempt and occurrence mismatches in Mission 1.
- A repeated payment ID (Mission 3) and a repeated option (Mission 5) both pass through the engine without de-duplication.

## Partial or trail cold missions
- Mission 3, host half: trail cold, with the searches listed above. The settling observation is the pinned host source for the occurrence and payment readers.
- Missions 1, 2 and 4: the S6 half is unresolved because src/app has only declarations.

Files written: none. The disposable probe copy is /tmp/rq-gD, with probes in /tmp/rq-gD/src/engine/__tests__/probeGD.test.ts.

Memory: nothing new worth saving.
