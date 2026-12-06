# CHIPS: concerns found along the way (cycle 18 fix)

Each is a backlog ticket as drafted; the scope triage decides where it belongs. Source keys are the research reports
under `research/` (`p1-gN` = `REPORT-p1-gN.md`, `p1f-gN` = `REPORT-p1f-gN.md`). Paths are at f91b06b.

## X1. A newer statement does not replace a balance assertion
- Observed: a cycle holding a `balanceAssertion` (from a past-due claim) receives a verified statement dated after the
  assertion's statement date, with an amount due. `apply_statement` writes `expected` and keeps the assertion
  (`src/engine/state.ts:142-151`; `src/engine/decide.ts:867-893`); `combineFacts` takes the balance branch whenever an
  assertion exists (`src/engine/combine.ts:148-159`). Probe: $0 assertion as of 09-20, statement of 10-01 with $150 due
  → remaining 0, settled (p1f-g1 Mission 2 table, row 2).
- Expected: spec 03 "Balance as of the statement": "A newer statement replaces the assertion."
- Acceptance: the probe reads remaining $150 (less payments counted against `expected`), basis `expected`; a statement
  dated on or before the assertion's date leaves the assertion in force; a $0.00 statement still closes.

## X2. The lineage move overwrites a successor's own state, resets its redaction flag and carries holds unchanged
- Observed: `move_cycle_state` overwrites each successor field the source holds, with no recency test; sets the
  successor's `closedRedacted` from the source's `false` even when the successor's own closure is redacted; moves
  `holdEndsAt`/`backupReminderAt` computed for the old due date without ending them (`src/engine/state.ts:184-199`;
  `src/engine/displace.ts:62-70`; p1f-g1 Mission 1 1a probes).
- Expected: DD-09: the open email state "moves to the replacing key in one commit, decided again under the new cycle's
  facts" (re-deciding is S6's `reevaluate`, NOTES section 7 item 19); 04 redaction is set only by Delete email data.
- Acceptance: a successor holding a newer statement keeps it; a successor's redacted closure stays redacted; a moved
  hold is either ended or re-decided, per the design's answer.

## X3. A scheduled notice matching several payments takes the first; an unallocated first match shadows an allocated one
- Observed: `resolveScheduled` S0, S1, S2 and S3 take the first match by (`effectiveDate`, `id`) or (cycle, date, id),
  with no several case; when S2's first match has no allocation, the notice proceeds as new and creates a duplicate
  scheduled payment with a hold, although a later match is allocated (probe G3) (`src/engine/owner.ts:564-608`;
  p1f-g3 3a G2-G7).
- Expected: 03 "Possible match": "Ask when it could belong to more than one payment"; principle 5.
- Acceptance: G3 creates no third payment; several matches do not pick one by position.

## X4. The several-bills path drops each bill's own several-payment identities and the past-due shift
- Observed: when one bill's own result is `link: 'several'` inside a several-bills list, `several()` keeps only that
  bill's first occurrence and drops attempt and entry identities (`src/engine/decide.ts:664-692`, `:672`; probe W2);
  the several path does not shift a past-due claim to the previous cycle as the single path does (probe W10b)
  (p1-g4 items 4, W2, W10b).
- Expected: 03 "Possible match"; DD-23 (a card names each occurrence its answer can act on); the single path's
  past-due rule (03 "Statements").
- Acceptance: W2's card names bill A's Nov occurrence, `att-A` and `p-1`; W10b's options name the cycle the single path
  would name.

## X5. "Last held" ranks by device-clock instants
- Observed: `reversedAt` is written from `now.device` (`src/engine/decide.ts:325, :841`; `src/engine/types.ts:87-89`);
  ranking an attempt's allocations by it can flip if the injected device clock steps back between two decisions
  (p1-g2 M09). `06-Contracts-and-ownership.md:59` lists the instants that use anchored time; reversal is not on it.
- Expected: principle 3; 06:57 "Every timestamp on a record comes from an injected clock, so replays and tests produce
  identical records."
- Acceptance: a reschedule followed by a failure ranks the failure's allocation last whatever the device clock did.

## X6. Provisional record ids reach stored decision fields
- Observed: engine ids are `@N:M` (`src/engine/state.ts:9-11`), to be renamed by S6 to `${decisionId}:${local}`; they
  appear in proposals' `owner` and in stored `inputs` (p1f-g6 Mission 5); id tie-breaks compare provisional and
  stored ids as strings, so a tie can resolve one way within a call and another way once ids are renamed.
- Expected: 04 "Three replay promises"; S6's rename.
- Acceptance: S6's rename covers every field that can hold a provisional id, including `owner` and `inputs`.

## X7. A claim may carry two amounts of one meaning
- Observed: a claim's `amounts` may hold two entries of one `meaning`; the schema does not bound them and consumers take
  the first array match (`src/engine/relate.ts:140-142, :156-158`; `src/engine/decide.ts:676, :907`) (p1f-g6 Mission 1).
- Expected: the frozen design (HANDOFF:195): "a payment claim carries exactly one paid, scheduled, failed or credit
  amount; a statement may carry several"; C6's seam answers `malformed_evidence` for malformed input.
- Acceptance: such a claim is refused where C6 places the refusal, or the engine refuses it.

## Dispositions from scope triage 1 (`SCOPE.md`, Triage 1)

- X1: ticket T-X1, then carried by this repair as C9 by ruling D-011 (sent to triage again with the ruling).
- X2, X3, X4, X6, X7: tickets T-X2, T-X3, T-X4, T-X6, T-X7, filed as the triage drafted them (`SCOPE.md`, "Tickets",
  verbatim there); listed under the design's Non-goals. The triage corrected two drafted acceptances above: X6's (the
  replay promise, not a rename of every field) and X7's (refuse, or read as no amount so the receipt asks).
- X5: with F6's device-clock part, `other-layer` (S6 injects record instants that never run backwards); no ticket.

## X8. An email payment and a user's entry that both fit a receipt or a credit resolve to the earlier test's match
- Observed: `resolveReceived` tests email payments (steps 1 to 3b) before the user's entries (step 4), and
  `resolveCredit` tests email payments (K1) before entries (K2); when both fit, the entry is never examined
  (`src/engine/owner.ts:444-457` ahead of `:480`; `:711-714` ahead of `:717`; p1-g3 p4b to p4d; p1f-g3 F6). Raised in
  the Direction of scope triage 1 ("Chip it or take it on purpose").
- Expected: 03 "Possible match": "Ask when it could belong to more than one payment"; DD-27: an email payment and the
  user's entry of one transfer are linked and count once.
- Why chipped, not taken: their usual relation is one transfer recorded twice, which DD-27's link governs (S6, unbuilt);
  asking there would ask about the common case. What a receipt or credit does when an unlinked email payment and an
  entry both fit belongs with the link design.
- Acceptance: S6's link design states the outcome for a receipt and for a credit that fit an unlinked email payment and
  an entry, and a test pins it in both supply orders.

## Dispositions from scope triage 2 (`SCOPE.md`, Triage 2)

- X1: `fix-now` with C9; C9 revised by ruling D-012 (the newer statement's amount stands as the cycle's balance as of
  its date; the "nothing due" lift beside it, triage 2's case B, is in D-012's words and in C9 (b)). The acceptance
  line drafted under X1 above ("basis `expected`", "less payments counted against `expected`") is withdrawn; C9's
  acceptance is cases A, D, E and the late return, worked from 03 and MN-62, with the same-date and no-amount
  statements named.

## X9. A plain second statement on a cycle with an earlier statement and a payment between them
- Observed: statement of $100, the user's $60 entry of Nov 1, then a statement of Nov 8 with "$40 due": the cycle reads
  settled, because the second statement's `expected` ($40) is reduced by the $60 entry it may already reflect
  (`src/engine/combine.ts:160-163`; scope triage 2, case C, observed through `decide`).
- Expected: 05 MN-62 ("A statement's balance is never reduced again by payments it already reflects") against 07:378
  read to the letter (expected less the counted payments). The engine cannot tell a net amount due from a restated one.
- Why chipped: it needs a product decision on how a second statement's amount on a cycle with no earlier balance
  figure relates to payments before it (D-012 covers only a cycle whose balance already rests on an earlier statement
  figure).
- Acceptance: the decision recorded; the case reads what it says by rule, pinned in both arrival orders.
