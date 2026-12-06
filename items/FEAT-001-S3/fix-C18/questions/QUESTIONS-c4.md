# QUESTIONS: change set, round 4

Preset: change. `CHANGE.md` marks C3 as new this round. C2 is marked carried with one premise newly named; that premise
is a new reliance claim, so it gets a relies-on mission and nothing else. C1, C4 to C10 are carried unchanged and get
no missions this round.

## Entry → direction → missions

### C3. Canonical order for every state and input; readers that choose state a preference

| Direction | Missions | What they test |
|---|---|---|
| relies on | M01, M02, M04, M12 | The listed keys exist, have the stated types and compare as text as intended (M01); `stableStringify` exists and distinguishes distinct records (M02); overlays of one payment agree on amount and date, and how `correctionFor`/`overlayFor` combine them (M04); provisional ids `@N:M` and stored ids compare as text the same within a call and in its replay (M12) |
| depends on it | M05, M06, M07, M08, M09, M10, M14, M15 | Every order-dependent reader of evidence (M05) and of state and environment (M09); the unit and claim deciding sequence (M06); every reader of a claim's amount to its final consumer (M07); `statementAmount` and the card target (M08); `applyChanges` output and its callers (M10); readers of output order outside the engine and tests (M14); digests and fingerprints over arrays (M15) |
| competes with | M11, M10 | Other constructors of `EngineState`, input or environment, and direct callers of engine readers that bypass `decide`/`replay`/`displace` (M11); mutation and sharing of caller-supplied or returned arrays (M10, M11). No shared runtime resource (lock, connection, queue) is named by the entry; E-type holders are not asked for that reason |
| through time | M13, M12 | Stored decision contexts already written in supply order, and what replay does with them (M13); the execution model of one call and provisional id assignment across a call and its replay (M12). No container lifecycle (store, file, cache) is changed by the entry; F is not asked for that reason |
| newly possible | M06, M07, M08, M01 | Earlier-dated of `failed`/`returned` decided first (M06); receipt with amount paid and amount due, failure with amount paid and another amount, statement locator (M07); minimum-due card target with statement balance and amount due (M08); collections whose keys repeat, where the serialization tiebreak becomes decisive (M01) |

### C2. Named premise only

| Direction | Missions | Reason |
|---|---|---|
| relies on | M03 | The newly named premise: `reversedAt`/`mergedAt` written from injected time, record instants never running backwards within one store, instants canonical so text order is time order, allocation ids unique |
| depends on it, competes with, through time, newly possible | none | The entry's mechanics are unchanged from earlier rounds; only a premise was named |

## Claims under test (C3 and the C2 premise)

- C3: "a canonical serialization exists (`src/core/digest.ts` `stableStringify`)" and suffices to make each order
  total: M02.
- C3: "overlays of one payment agree on amount and date (`applyChanges` keeps them agreeing; the persisted write of
  `put_overlay` is S6's)": M04.
- C3: "provisional ids (`@N:M`) and stored ids compare as text, the same within a call and in its replay": M12.
- C3: "putting a stored context in canonical order changes nothing" (follows only if every stored context was produced
  from canonical state): M13, M10.
- C3: "Ids and keys compare as text" for every listed key, including `eventIndex`, `revision`, and date fields: M01.
- C3, implicit: the listed collections are every collection the engine reads: M01 (enumeration), M05, M09.
- C3, implicit: the named readers are every reader that chooses an amount or element by position: M05, M07, M09.
- C2: `reversedAt`/`mergedAt` come from injected time; one store's record instants never run backwards; instants are
  canonical, so text order is time order; allocation ids are unique: M03.

## Strengths of guarantee the entry leaves open

- **Where canonical order holds.** (a) Every entry point canonicalizes its input once; (b) every state any reader sees,
  including mid-call state after `applyChanges`, is canonical; (c) every stored context is canonical, including
  contexts written before this change. The entry states (a) and (b); (c) for old contexts rests on M13.
- **"Arrival order never decides."** (a) Order of evidence within one email; (b) order of records within supplied state;
  (c) order in which emails arrive across calls. Canonical sorting addresses (a) and (b); (c) depends on decisions
  already committed and is outside what sorting can give. The designer should state which the entry claims.
- **Equal keys.** Whether a serialization tiebreak is a deterministic but arbitrary choice (stable across runs) or is
  meant to carry meaning. Where M01 finds reachable repeats, the chosen element is decided by serialized text.
- **Preference order for a claim's amount.** Whether "the claim's own meanings first, then any usable amount" is a
  fallback that may show an amount of another meaning on a card, or whether a claim with no amount of its own meaning
  should be treated as having none.

## Questions for the human

None from this round. The per-kind meaning preferences (received: `paid`; failed, returned or cancelled: `paid` then
`scheduled`; minimum-due target taking the statement balance) are proposed rules: the designer reviews them against
03 and A28 and records the rationale under the owner's mandate. If research (M07, M08) shows a case where the product
intent does not settle which amount a user should see, that case becomes a product question then.
