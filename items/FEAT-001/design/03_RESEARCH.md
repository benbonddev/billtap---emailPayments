# 03_RESEARCH: evidence for the FEAT-001 stage design

Reports are in `research/M-<n>.md`, written by blind Sonnet researchers at BillTap commit
`e7a512b0aaf8094ba3b731859a12f80146a06fd5`. Lines describing earlier email-payments code were
redacted under D-003 before commit, and no finding about that code is used anywhere. Entries marked
**firsthand** were re-read by the main designer at that commit.

## 1. Mission status

| Mission | Subject | Contract | Main gaps |
| --- | --- | --- | --- |
| M-1 | Manual-payment lifecycle | partly met | some helper bodies read only from call sites |
| M-2 | Obligation reconstruction, windows, fingerprints | mostly met | amount helper precedence; two helpers untraced |
| M-3 | Write locks and binding writer | partly met | reentrancy hang derived from code, not executed; four `billMutex` sites unopened |
| M-4 | Bill, debt-link and amount fields | met | trends variability; materialization horizon |
| M-5 | Occurrence identity, dates, clocks | met | fingerprint field filter partly read |
| M-6 | Toolchain | partly met | `node_modules` absent, so the base React Native TS config is unreadable (TRAIL COLD) |
| M-7 | Real-SQLite test harness | partly met | per-suite runtime; most of the 3,578-line suite unread |
| M-11 | Reminder engine | mostly met | `runBindingRead` serialization |
| M-12 | Event bus and listeners | nearly met | four sinks traced one level |
| M-13 | Settlement precedence, debt replay | mostly met | `rebaseDebtInterestAccrual`, `debtPaymentPrincipalSplit` |
| M-14 | Persistence, backup, reset | partly met | op-sqlite `open()` and the on-device file location (no `node_modules`) |
| M-16 | Identity across schedule edits | met | nothing run; schedule edits against attempts, reconciliations and reversals have no pinning tests |

## 2. Decisive facts

### Host payment write path (M-1)
- A repeated request ID returns the stored attempt's status; the same ID with different content throws `payment_request_conflict`. **Firsthand:** `src/services-v2/services/billPaymentLifecycle.ts:110-115`.
- `terminal` is the only "owes nothing" result and is returned when the occurrence's remaining amount is 0 or no payment basis exists; a replay never returns it because the replay check runs first. **Firsthand:** `billPaymentLifecycle.ts:130,137`.
- A payment begins `provisional` with an in-app Undo deadline and becomes applied at finalize; a crash between begin and finalize is recovered by `billPaymentRecovery.ts:59-65`. Some finalize errors roll back instead of converting to `needs_reconciliation` (`billPaymentLifecycle.ts:641-656, 875-885`).
- The payment request carries `accountEpoch` (checked against `readAccountGeneration`), `expectedScope.target`, `paidAt`, `postedOn`, `timeZone`. **Firsthand** for the epoch and date checks: `billPaymentLifecycle.ts:107-121`.

### Host obligations and fingerprints (M-2)
- No `from` parameter exists. The window starts at "today" in the caller's `calendarAsOf` and time zone; `through` is clamped to at least that day. **Firsthand:** `src/services-v2/services/billCurrentObligations.ts:123-136`. A past `calendarAsOf` starts in the past (`currentBillCapture.ts:216`); occurrences before `from` can still be returned (`currentOccurrenceSlots.ts:82-98`).
- Paid, closed and canceled occurrences appear in `occurrences` and are excluded only from `open` (`openObligations.ts:328`); `remainingCents` is floored at 0.
- The payment-obligation fingerprint hashes the target's reconciliation facts and the full occurrence, not payment attempts or Undo deadlines. **Firsthand:** `billCurrentObligations.ts:170-182`. So a payment inside its in-app Undo window does not move it.
- There is no paid-amount field on the obligation output; a bill's last payment is reachable only through the source rows (`billObligationRepository.ts:16,105`).

### Host locks (M-3)
- Acquisition order on every money path: account lease, global topology mutex, sorted bill keys, SQL transaction (`billDebtWriteAuthority.ts:35-46`; `billService.ts:451-460,484-514`). No overlapping-order case found.
- The keyed mutex is a per-key promise chain with no timeout and no reentrancy: a nested acquire of a held key waits forever. **Firsthand:** `src/utils/keyedMutex.ts:13-38`.
- The lock set comes from an unlocked `getVirtualInstances` read and is retried at most 3 times on `BillOccurrenceLockSetChangedError` (`billService.ts:489-510`).

### Host bill model (M-4)
- Absent: amount kind, amount range, card target. Nearest: `plannedMinimumCents`, `plannedExtraCents` (`src/database/schema.ts:105-106`), `futureTerms.amountSteps`, debt minimum fields.
- Bill status is `'active' | 'canceled'` only; no paused state (`src/types/bill.ts:25`). Cancel is soft and unlinks the debt; delete is hard.
- The debt row carries balance, balance revision and balance as-of date (`schema.ts:231,236,237`); a plain balance write bumps the revision and nulls the as-of date by trigger (`debtBalanceSchema.ts:17-20`).
- A bill's paid fields are one overwritten slot per row; older payments survive only in `bill_inference_history`.

### Host identity, dates, clock (M-5)
- The canonical occurrence identifier is `JSON.stringify(['bill-target:v1', rootBirthId, occurrenceSegmentId, originRawDueDay])`. **Firsthand:** `src/domain/bills/sourceTarget.ts:23-43`. `expectedScope.target` carries it.
- Editing a recurring root's anchor or frequency mints a new segment, so new slots get a new identifier (`sourceCalendar.ts:273-281`); amount edits, deferral and one-time reschedules keep it. Detail is M-16's subject.
- No persisted user time zone: it is read from the device per request (`useBillPayment.ts:132`). No global clock: time is passed by parameter or `asOf`.

### Identity across schedule edits (M-16)
- **No lineage link** from an old occurrence identifier to its replacement exists, and nothing is re-pointed: a schedule edit only rotates the root's current segment ID; birth columns never change (`billSourceCalendarParticipant.ts:146-175`; test `bindingEpisodes.test.ts:256-319`). Retired segments live only in the journal (`currentOccurrenceSlots.ts:50-77`).
- Old-segment slots are generated only **through yesterday**, and no edit date is stored (`currentOccurrenceSlots.ts:59-67`). So after an anchor or frequency edit, a past occurrence keeps its identifier, and an upcoming one disappears under its old identifier and reappears under a new one.
- The two obligation readers disagree on the new anchor slot: the journal reader emits it (`occurrenceState.ts:218-229`); `obligations.ts:463-470` suppresses it as covered by the root.

### Toolchain (M-6)
- TypeScript 5.8.3 (lockfile), Jest 29.7.0 with babel-jest, `better-sqlite3` 11.10.0 (dev), `@op-engineering/op-sqlite` 15.2.3 (runtime), `tsx` 4.21.0. Node v22.23.5 in this environment.
- `tsconfig.json` extends `@react-native/typescript-config` 0.80.1 (unreadable here), sets `@/*` → `src/*`, `resolveJsonModule`. App configs do not set `noUncheckedIndexedAccess` or `exactOptionalPropertyTypes`.
- Jest does not type-check; `jest/setup.js` mocks neither Web Crypto nor `fetch` nor op-sqlite; no crypto, keychain or secure-storage dependency exists.
- BillTap's checkout has no `node_modules`.

### Real-SQLite harness (M-7)
- No shared shim: each SQL suite `jest.mock('@/database/client')` with `drizzle(new Database(tmpFile))`, applies production `applyDatabaseSchema` per test, keeps the real writer lease, and fails a write with an inline `RAISE(ABORT)` trigger (`billPaymentLifecycle.sqlite.test.ts:100-170, 410-423`).

### Reminders (M-11)
- `ReminderReconciler` runs one reconcile at a time and replaces a queued older request, but compares no revision, and `requestReconcile` has no mutex: an older snapshot can apply after a newer one (`reconciler.ts:327-364`; `reminderRuntime.ts:154-236`).
- Caps: 64 iOS, 50 Android; rank by priority, then fire time (`engine/compile.ts:191-193, 229-237`).
- No OS background task registered; refresh is a JS interval (`NotificationBootstrap.tsx:197-205`). A settled bill yields no reminder input (`billsSource.ts:101-108`). Reminder records go to `billtap-v2.db`.

### Events (M-12)
- One emit site for `BILL_PAYMENT_STATUS_CHANGED` (`billService.ts:947`); the bus is fire-and-forget with isolated failures. The only durable listener writes `billPaymentEvents` (`rehearsal/paymentEvents.ts:149-158`). Monitoring ingress subscribes but maps nothing for it.
- Exhaustive switches over event names: `invalidationRules.ts:23`, `domainRevisionTracker.ts:20`, `eventNormalizer.ts:423`.

### Settlement and debt (M-13)
- An attached current obligation overrides `remainingCents` and `settled` only when its target key and display fingerprint match (`currentSettlement.ts:8-23,44-55`).
- "Already included in the stated balance" is a caller-declared inclusion kind checked by equal debt birth ID, balance revision and balance cents (`paymentOrchestrationService.ts:661-669,715`); **no payment-date-versus-balance-date comparison exists**. A 16-day observation window is enforced upstream (`cashReconciliationService.ts:~90-105`).
- `replayDebtInterest` is pure and takes members as plain data (`debtInterestReplay.ts:249-335`).

### Persistence (M-14)
- `billtap-v2.db` is the only SQLite file, opened with no encryption key (`src/database/client.ts:70,81`). No SQLCipher, keychain or secure-storage library.
- Android: `allowBackup="false"`; iOS: no backup exclusion. `billtap-derived`, `EmailDerived`, `readCombinedBills` do not exist.
- Account reset's table guard sees only `sqliteTable('…')` declarations (`accountResetStorageDispositionRatchet.test.ts:624-658`).

## 3. The spec's claims about BillTap, checked (Type C)

| Spec claim (07) | Finding | Status |
| --- | --- | --- |
| Today's obligations reader starts at today (`billCurrentObligations.ts:123-134`) | Starts at "today" of the caller's `calendarAsOf`; no `from` parameter | **holds**, with the nuance that a past `asOf` moves the start |
| `sourceFingerprint` covers only bill history; the payment obligation hashes reconciliation facts and debt evidence (`:156-185`) | The payment obligation hashes reconciliation facts and the full occurrence; attempts and Undo deadlines are not covered | **holds**; the spec's "plus whether a payment attempt is active" is confirmed missing |
| Locks: `withBindingWriter`, then `withBillOccurrencesLocks` over a sorted set (`billService.ts:483`); not reentrant | Order confirmed; non-reentrant with no timeout | **holds** |
| Lifecycle recognizes a repeated request ID (`billPaymentLifecycle.ts:110`) | Confirmed at `:110-115` | **holds** |
| `already_paid` is the lifecycle's `terminal` result | `terminal` is the only owes-nothing result | **holds** |
| `resolveCurrentBillSettlement` gives an attached obligation's `remainingCents` precedence (`currentSettlement.ts:44`) | Precedence holds only when target key and display fingerprint match | **holds, narrower** |
| Payment path's balance-as-of distinction (`paymentOrchestrationService.ts:648-668`) | No date comparison: inclusion is caller-declared and checked by revision | **does not hold**: becomes a future host obligation, not a verified host fact |
| Reminder files at `notifications/...` | They live at `src/services/notifications/...` | **path corrected** |
| iOS cap 64, by priority then time (`compile.ts:191`) | Confirmed; Android cap 50 | **holds** |
| Last update wins in the reconciler (`reconciler.ts:327`) | Confirmed: no revision comparison | **holds** |
| No background tasks | Confirmed | **holds** |
| Reminder records in `billtap-v2.db` (`reminderStateRepository.ts:33`) | Confirmed | **holds** |
| Bill has one amount; no amount kind, range or card target | Confirmed absent | **holds** |
| `billtap-v2.db` is backed up on iOS | No iOS exclusion found; Android disables backup | **holds** for iOS |
| About 126 places read paid columns | Not researched (mission dropped at adjudication) | **unverified**; the design cites it as the spec's figure only |

## 4. What the research establishes for the design (not decisions)

- Every host capability the spec says BillTap lacks is confirmed absent, plus one the spec thought present (balance-as-of by date). All become **future host obligations** with contract tests; none blocks module work, because the module talks to the host only through its own port.
- The host's occurrence identifier is an opaque, versioned string the module can store as-is; its stability under schedule edits is M-16's open question and affects how the email store keys per-cycle state.
- The host's write path already has the idempotence the module's `recordUserPayment` relies on (request ID with digest conflict), and its `terminal` result maps to `already_paid`.
- `guardedCommit` must run the email-store commit inside BillTap's non-reentrant locks, so nothing inside it may call back into BillTap writers: the module's commit must be self-contained.
- The module cannot rely on any platform crypto, secure storage or encrypted SQLite in BillTap today: encryption at rest and token storage are platform-adapter obligations behind module ports.
- BillTap's tests run on Jest 29 without type-checking, so the module's own type-check must be its own validation command.

## 5. Sufficiency (move 1d)

Mechanical: every answer contract is met or mostly met except the gaps in section 1, none of which a
foundation decision depends on (the unread base TS config is covered by choosing settings at least
as strict as BillTap's app configs and compiling under them; the op-sqlite file location is a
host-adapter fact).

Decision test: the material foundation decisions are (a) toolchain, layout and handback; (b) the
record model and email-store commit; (c) the host port shapes and the fake host; (d) cycle identity
in the email store. (a) to (c) are established. (d) depended on whether existing occurrences keep
their identifiers across schedule edits and whether any lineage link exists: M-16 established that
none exists and that upcoming occurrences are re-keyed, which DD-09 now designs for. Research is
sufficient for the gate.

## M-17 (class sweep, after cycle 10)

`research/M-17.md`: every field and method of 07's host contract against BillTap at `e7a512b`, and every return kind and thrown code on BillTap's payment path, classified. Firsthand re-verification by the coordinator: `billPaymentTarget.ts:211-249` (settlement law), `billPaymentLifecycle.ts:145-146, 292-318, 641-656, 866-885`, `paymentOrchestrationService.ts:625-665`, `billPaymentAttemptRepository.ts:100-118`. Folded as DD-38 to DD-42. Remaining open in M-17: errors thrown inside shared helpers it did not open are classed "unenumerated"; DD-39's final rule (`refused: other` when nothing was written) covers them without enumerating them.
