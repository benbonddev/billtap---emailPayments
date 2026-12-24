# Governing rules for repair 4: C10a, C10d and C11's related-events rule

Copied from the frozen design (fix-C18/08_HANDOFF.md, 2026-12-24) with its worked figures removed. Where it names functions, read them as names of rules.

#### C10a. Correction-only stable matching endpoint (Slice 4)

The ordinary `windowOpens`, `watchEnds` and `watchEndsFor` semantics remain unchanged.
Introduce an internal correction endpoint beside them. For a payment mark `m`, bill
and last-held/host occurrence `K`, compute ordinary end `W` exactly as today. Find the
immediate next supplied occurrence in the existing due-date/key ordering (including a
canceled occurrence if supplied, as the present ordering does). If bill, K or next is
absent, return W, preserving its 35-day fallback. Otherwise compute:

- lead = 21 calendar days for monthly; otherwise round(0.7 * cycleDays);
- provisional opening = next.dueDate minus lead. **It reads no payment** (C12-1; the owner, 2026-12-23);
- provisional end = min(m + 35 days, max(m + 14 days, provisional opening));
- correction end = max(W, provisional end).

Use this endpoint only for **current binding revision**, kind failed/returned,
`dateMeaning: payment`, in the went-out email-attempt and corrected host-entry
amount/date routes of `resolveCorrection`. A mark must still be on/before the claim's
explicit date; both ends are inclusive. Accepted attempts and ended non-scheduled-source
attempts are the existing went-out class. Do not extend scheduled/never-out matching,
cancellation or credit watches. C10d applies the same end to the same claims where they
meet a receipt.
Earlier revisions retain their ordinary prefilter and ordinary amount watch. Exact
identifiers retain their existing precedence and conditions; no new identifier bound.

Ordinary and extra-window matches are collected in the same existing candidate pool.
One match cannot win before another is considered; multiple actual payments reconcile,
and linked host/email halves keep existing count-once deduplication. Trust, probation,
conflicting-number, correction finality, stale/balance-date and no-owner rules are
unchanged. No host field, stored deadline, persisted window snapshot or global window
policy is added. A later statement can still lengthen ordinary W; this bounded repair
does not promise invariance under arbitrary schedule/host/payment changes.

*What this gives.* Where the next cycle has a stored statement date, the whole correction end is a function of the mark, the cadence, the next due date and that date. With none stored, `windowOpens` starts from the same due-derived opening and only raises it, so the correction end **is** the ordinary end. A return later than its end does not tie.

**C10c** is withdrawn (the as-paid floor; the owner, 2026-12-23). Its reading is on file with X42.

**C10d. One function gives a correction its end date (X35).** One function now chooses the end by the correction's kind, date meaning and sender: the correction end for a payment-dated `failed` or `returned` claim from the current sender, otherwise the ordinary end. All three readers that tie a failure to a payment by amount use it: `resolveCorrection` for a stored payment, and `watchedAt` for `namesReceived` (a receipt in the same email) and the reported-failure branch of `resolveReceived` (a receipt read after the failure). `watchedAt` takes the correction claim for this. The cycle of a receipt that is not stored is still the one its date is assigned to in the current state. The allowance for a failure up to 5 days before a receipt is unchanged, and a match by confirmation number reads neither end nor sender.

*In one email a claim explains another only on the word of a claim the engine would act on (185-2; impact round c12; gate 193).* A stored payment is reached only after the return has passed 03's rules: a bound current sender, an accepted signature, a folder that counts, no probation. A receipt in the same email is not. If the later end applied to any pair, a return BillTap ignores could stop a real receipt from being recorded, and a receipt BillTap ignores could end the alert of a real return (`R6.same_email`), with nothing told to the user. Read in separate emails, neither happens. The two sides carry different risks, so each has its own condition; without it the ordinary end applies, as today.

- *A receipt explains a correction* (`namesReceived`, link `same_email`): the alert is given up, so the correction end applies only when **both** claims are *acted on*.
- *A correction explains a receipt* (`resolveReceived`'s reported-failure branch): the receipt is kept as evidence and the correction's own decision stands, so the correction end applies when **the correction** is acted on, whatever the receipt's own standing. Asking instead would let a tap record a payment already returned.

- *Acted on*, for each event of the email read alone: `resolveEvent({ event, state, calendar })`, without the email or `acts`, gives a single owner whose candidate is this bill's and not `earlier`; `acts(view, kind)` holds; and the claim, resolved by `resolveCandidateFor` against a candidate whose `claims` is that claim alone, **fits no payment on record**. For a correction that is `link: 'none'`. For a receipt it is the route, not the relation: it reached placement (source pointer removed), `new`, or held by a different payment on its cycle). `other_accepted` and `user_payment_differs` are also returned when the receipt fits a recorded payment (a later open cycle, several or undone payments, a number with another amount, `confirmChecks`; REPORT-v13 M01), so `CandidateResolution` gains an in-memory `unrecorded?: true`, set only by the two placement returns (`:532`). Siblings are set aside because a return and its receipt in one interpretation would otherwise resolve each other (`same_email`, `failed_on_or_before`) and disqualify both, on a state a statement in the same email then changes (C13-2). A claim that belongs to a recorded payment says nothing about another: a return that ended an older payment must not also stop a new receipt, and a late copy of a recorded payment's receipt must not end a return's alert.
- `actsOn(env)` in `decide.ts` builds `acts` from the functions the facts already use: `mailOf(env)` is `inbox` (in spam a receipt is ignored, R2, so no pair stands there); `trustOf(verdict, [view])` is `verified_accepted`, for the receipt's view as for the correction's; and, for any kind but a receipt, the view is not on probation (R5).
- `OwnerInput` gains optional `acts`. Both `resolveEvent` calls in `decide` and the one in `replayProposal` pass it. Without it nothing is acted on and no event is resolved again, so the inner call does not recurse and the public `resolveOwner` keeps the ordinary end unless its caller supplies it. S6 passes it, or does not compare that answer with a stored decision's owner (B3).
- `Candidate` gains `acted`, the set of the email's claims that pass, worked in `candidatesOf` against the state the event is resolved in. `candidatesOf` takes an `OwnerInput`. `emailClaims`, and `scheduledFacts` which reads it, do not change.
- A stored payment keeps its reader's present condition: the correction end unless the candidate is `earlier` (source pointer removed). Its own decision applies the rest.
- A failure from `EngineState.reportedFailures` counts as acted on (B3). It ties a receipt read after it up to the correction end whatever the receipt's own signature or folder. The condition is the one a failure in the same email meets (Triage 18, gate 193).
- For the builder (gate 191): the set is matched by object identity, and replay builds the focal event apart from the email's list (source pointer removed). Use the focal event's own claims, and the other events from the list.

*What this guarantees.* For a payment-dated failure or return and a receipt that the engine acts on, the three readers compute the same end **for the same mark on the same cycle** where the next cycle has a stored statement date. A receipt not yet recorded takes the cycle its date is assigned to, and another payment can change that cycle by settling an earlier one (X42). For that mark and cycle, no other payment, no payment's end and no settlement moves the end. With no statement stored, all three use the ordinary end, and what a stored receipt adds to that end is X42.

*What this does not change.* Every other correction (dated only by when it was sent, a cancellation, any other date meaning, an earlier sender) keeps the ordinary end on the current state in every reader, and so does a pair in one email that does not meet its side's condition. The guarantee is about the date, not every figure. A receipt kept as evidence stores no payment, so a dated balance gets no add-back (X40) and a variable bill's amount is not fixed by it (X38). A receipt several open cycles could own asks (X39). A payment already scheduled has its own 35 days (X41). All predate this repair and none is entered by it.

*Records and replay (gate 190).* `Candidate` and `acts` are built in memory on each call and never stored. Replay works `acts` from the stored verdict and the context's folder. It must also resolve the email's other events as `decide` did, and whether an event has one owner depends on all its readings. So `contextOf` keeps a related event whole (C11, "For related events"). Shape, version and decoder do not change. B3 states one input exactly (gate 191). `reportedFailures` is every failure, return and cancellation read earlier for the candidate bills, within 35 days of its effective date, whose own decision had one owner, that bill's current sender, who is still its current sender when the failure is supplied; a signature accepted for that sender; a sender not on probation; and no payment on record that it tied to. It counts whether it was found in the inbox or in spam, and also when it was decided `R6.same_email`. Trash, copies and set-aside mail are excluded. It is not the same-email rule: a verified return in spam counts (03:42), and one decided `R6.same_email` still answers a later copy of its receipt. The engine cannot check the sender: `ReportedFailure` carries no revision. The set has two readers, a receipt's relation and a scheduled notice's "still current" (source pointer removed), and one list serves both. The reported route is built in the engine and available only once S6 supplies `reportedFailures`. The same-email route is one `decide` call.


#### C11, the related-events rule (Slice 2, amended)

For related events only, union all bills of all views for focal interpretation
binding IDs across both instants. A related event is one with an interpretation whose
binding ID has a view on those bills in either state. Keep it **whole**, with its
interpretations for other bills, and drop every other event. Keep all focal
interpretations. This preserves the email claims selected by (source pointer removed)–100 (V7), and
what C10d reads: whether a related event, read alone, has one owner (gate 190). Until
C10d, only the related interpretations were kept, because nothing read the others. Canonicalize both states under C3. Store `selectionState: null` exactly
when the canonical serialized states agree (stableStringify after C3, including
ordered sequences), otherwise retain both complete states.
A difference outside a focal bill counts. If a later unit used a provisional record
introduced earlier, replay reads its retained value and identity directly. No
prior proposal is reapplied. Hypothetical changes within evaluation start with
the same lookup populations as in forward execution.
