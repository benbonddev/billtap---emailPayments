# C18-S2-ADJ-2: adjudication of the Slice 2 review's test gap ("the permutation helper does not reorder nested arrays outside the design's key list"; the recorded context keeps them as supplied)

- Rule applied: agent-os `kit/skills/_shared/module-build.md`, "Adjudication".
- Inputs read:
  - the cleared handoff `items/FEAT-001-S3/fix-C18/08_HANDOFF.md` (digest cc93c498);
  - the finding, verbatim, from `/tmp/c18adj3/finding.md` (test gap plus the residual risk it refers to);
  - the code at the slice's commit `7fede55` (detached checkout `/home/claude/billtap---emailpayments-c18s1`).
- Also read, to place the finding against the design's own records:
  - `fix-C18/research/IMPACT-c4-g5.md`, M15 (the design's research on digests over engine data);
  - `build/C18-S2-REPORT.md`, DV-6 and "Test gap 3";
  - `build/C18-S2-REVIEW.md:43-54`.
- One probe was run, outside the repository (`/tmp/c18adj3-probe/probe.ts`, `tsx`, importing the checkout's
  `src` read-only). Nothing in either repository was changed.

## Verdict: **the design is wrong**

The finding is correct. The defect is in the handoff, not in the slice. The handoff makes two promises:

- the recorded context is canonical;
- whole proposals are equal under a permutation of every supplied array.

Its own canonical-order key list cannot deliver either promise. The build cannot resolve this inside the handoff:

- adding sort keys departs from the Seams list;
- narrowing the test, as DV-6 did, leaves the handoff's claims false.

So the design is reopened on this point before the slice goes on. The reopening is narrow. No decision the engine
makes is affected. Slice 2's built behavior for the keyed collections stands, and no slice code has to be undone.

## Evidence

### 1. The finding's facts hold (built, at 7fede55)

- `canonical.ts:95-124` sorts only the keyed collections. Each record is spread, so its nested plain-string arrays keep
  their supplied order. `canonicalInput` spreads `input`, so `calendar` passes through unsorted (`:109-115`).
- `contextOf` records those arrays verbatim (`decide.ts:1026-1065`):
  - `calendar: env.calendarClosures` at `:1052`, which is the input's `calendar` (`decide.ts:60`);
  - `state.bindings` (each with its `signingDomains`), `state.host` (each occurrence's `replaces`), `state.attempts`
    and `overlays` (`evidenceIds`), and `state.pending` (`countedEmailPayments`) at `:1055-1063`.
- `permute.ts:2-5, 28-56` permutes only the keyed collections. Its header says so.
- Every reader of these arrays uses a set or `.includes`, so no decision depends on their order:
  - `signingDomains`: `relate.ts:18, 25`;
  - `reasonCodes`: `relate.ts:31`;
  - `replaces`: `displace.ts:63`;
  - `countedEmailPayments`: `combine.ts:208, 227, 383`;
  - `evidenceIds`: `state.ts:102-119`;
  - the closures: `bankingCalendar.ts:86-110`, which sorts and de-duplicates them.
- `reasonCodes` never reaches the context. `contextOf` records no verdict (`decide.ts:1042-1045`); replay takes the
  verdict from the stored observation.
- The probe applied the same input in two orders: `closuresAdded` reversed, and one binding's `signingDomains`
  reversed. It reported:
  - outcome and rule were equal (`auto`, `R9.auto`);
  - the proposals without `inputs` were equal, and the replays were equal;
  - the whole proposals differed (`stableStringify` unequal). `inputs.context.calendar.closuresAdded` and
    `inputs.context.state.bindings[0].signingDomains` each kept the supplied order.

### 2. The handoff contradicts itself on this point

**The Seams key list.** "Canonical order (C3)" (`08_HANDOFF.md:296-307`) names its "keys per collection": attempts,
allocations, overlays, cycles, pending, bindings, host bills, occurrences and payments, reported failures, signers,
events, interpretations, claims, amounts and identifiers. It names no key for:

- calendar closures;
- `signingDomains`;
- `replaces`;
- `countedEmailPayments`;
- `evidenceIds`.

**The Seam closure.** The `DecisionInputs.context` row (`:543`) says "its arrays now canonical (`proposed — new`)".

**The acceptance at its strictest.** Conventions (`:118-121`) define two terms:

- "equal proposals" is "deep equality of every field … list order included";
- "in both orders" for a supplied array means "each array permuted alone and all together".

Slice 2's acceptance (`:689-691`) has C18-3a compare "whole proposals and replays", "reverse and one rotation per
array". C18-3a's row (`:443`) covers every input of C18-3b to C18-3h. C18-3g's input supplies bindings with two
`signingDomains` (`reviewCycle18.test.ts:552-553`).

- A helper built to that text permutes those domains and compares whole proposals, `inputs` included.
- Under the key list it fails, by the mechanism the probe shows.
- So the acceptance as written cannot be met by the seam as written.

**The Preserve argument.** The handoff says (`:835-836`): "a canonical output makes identical inputs give identical
records, so no spurious raise". That argument rests on the context being canonical. Section 1 shows it is not, for
these arrays.

### 3. The design had the fact in hand

The design's own research recorded the mechanism. `IMPACT-c4-g5.md`, M15 row 9: `DecisionContext.calendar` "stores
the raw `closuresAdded/closuresRemoved` lists as given, unsorted".

The same research established two more facts (rows 5 and 9):

- `Decision.contentDigest` is the only content identity the kernel compares. At `kernel.ts:206`, a different digest
  gives `email_changed`, and an equal one gives `already_applied`.
- Any digest over `Decision.inputs` depends on array order.

The codebase's own identity for the calendar ignores order: `BankingCalendar.version` digests the closures sorted and
de-duplicated (`bankingCalendar.ts:22-26, 88-110`). The context, beside it, records an order that identity ignores.

The handoff also treats host list order as unreliable: it sorts host bills, occurrences and payments. It leaves the
same host read's `replaces` in host order.

### 4. Why not the other two verdicts

- **Not "the finding is wrong".** Every factual claim of the finding is confirmed by reading and by the probe.
- **Not "the design holds".** Under that verdict the finding would be triaged within the handoff. It cannot be:
  - The build session declined to add sort keys, because doing so departs from the Seams list
    (`C18-S2-REPORT.md`, Test gap 3). That is correct.
  - Keeping the narrowed test leaves the handoff claiming a canonical context and a whole-proposal permutation it
    does not specify.
  - The slice report repeats the overstated claim: "The stored `DecisionInputs.context` is therefore canonical"
    (`C18-S2-REPORT.md:152`). CLAUDE.md requires "specified" and "built" to be kept apart, and this claim is true of
    neither.

### 5. What is not wrong (bounds of the reopening)

- No reader chooses by position among these arrays (section 1). Slice 2's stop condition "a reader that chooses by
  position not covered by Seams" is not triggered.
- Every decision field the C18-3a row lists is equal across orders: outcome, rule, owner, changes, cards, candidates
  and facts. Replays are equal too.
- No stored context exists yet, and no producer of `contentDigest` exists (handoff B6; `IMPACT-c4-g5.md` M13, M15).
  The exposure is an S6 obligation, not a present fault.
- `evidenceIds` is a recorded history, not a set. `applyChanges` appends to it in decision order
  (`state.ts:102-119`), which is deterministic. It need not be sorted.

## For the reopening (proposals, not rulings)

The design session chooses. Either option closes the contradiction.

- **(a) Extend C3's key list.** Sort as text the set-valued plain-string arrays that reach the recorded context:
  - the calendar's `closuresAdded` and `closuresRemoved`;
  - each binding's `signingDomains`;
  - each host occurrence's `replaces`;
  - each pending payment's `countedEmailPayments`.

  Keep `evidenceIds` in recorded order. Sort without de-duplicating, so the content is unchanged. Extend C18-3a's
  helper to permute these arrays too, and keep the Seam-closure claim as written.

  This option matches the calendar's own order-free identity and the handoff's existing treatment of host lists as
  unordered.
- **(b) Narrow the guarantee.**
  - The Seam closure says the context's keyed collections are canonical, and its plain-string arrays are recorded as
    supplied.
  - C18-3a's wording and the Conventions name the keyed collections.
  - B3 gains an obligation on S6: supply these arrays in their stored order, or canonicalize them before any digest
    over `Decision.inputs`.
  - `:835-836` is restated to match.

Either way, `C18-S2-REPORT.md:152` should be corrected to what is built.
