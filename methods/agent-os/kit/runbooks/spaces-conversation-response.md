# Spaces conversation response pilot

Use this for a genuine manual board update or supported native answer requested through a Page conversation,
Dot, or another connected lead conversation. The first pilot is BillTap Monitoring
Reliability. This adapter supplies no local connection and no new authority. A status
question uses read commands only. Native answers use the bounded adapter below over
the owning case writer; acceptance retains its existing procedure. These adapters
cannot approve a patch or certify Done. Answering a native blocked question makes the
existing case eligible to continue under its runner policy; it is not a status update.

## Read and verify the instruction

Resolve the canonical backend on the connected computer. Read the Page and owning lead
guidance, then inspect the item:

```sh
.venv/bin/python -m tools.spaces.response inspect --view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --work-id MON-T19
```

The returned context binds project/area/board, work and ticket, lead, checkpoint digest
and observation time. Native work returns `owning-case-writer`; route it to the existing
case/decision procedure instead; ordinary blocked questions can use the native-answer
section below. Do not manufacture an update to prove the connection.

Verify Ben's actual instruction for this exact work and action, its provenance, current
version, existing handler and any later revocation or completed outcome. An instruction
from another conversation remains usable; cite its real source. A JSON instruction string
is attribution, not proof of authorization. If the instruction is missing, ask what to
record while continuing reads. Never infer acceptance from “done”.

## Record once through the existing checkpoint writer

Create a local request JSON with these exact fields:

- `schema`: `aos-board-response-v1`
- `request_id`: a fresh UUID for this instruction; retain it and the entire request on retry
- `context`: the unchanged object returned by `inspect`
- `instruction`: the verified human instruction in Ben's words
- `source`: its actual conversation/message or durable request reference
- `note`: a factual, attributed report
- `changes`: an object containing only requested `status`, `stage`, or `next_action` changes;
  use `{}` for a note. Completion reports use `reported-complete`, not `done`.

Keep this transport file under ignored `.local/spaces/` and pass its path, never interpolate
message content into shell code:

```sh
.venv/bin/python -m tools.spaces.response record --request .local/spaces/response-request.json --output .local/spaces/response-receipt.json
```

This uses the existing `work/<id>.md` writer and lock. The report and its idempotency
receipt are saved atomically in that checkpoint; there is no separate queue or activity
registry. Concurrent identical retries record once. Reusing an ID with changed content
is refused. A retry first reads the receipt from the original checkpoint, even if the
owning lead, selected native case or VIEW has since changed. That historical success
does not authorize another write. New writes recheck the owning lead and native case
discovery inside the checkpoint lock immediately before saving, as well as checking
the source revision and binding. A changed source or authority requires reconciling
the instruction before creating a new request. Retry the original request first after
a lost result; do not change its ID simply because the publication failed. Across
computers, the canonical checkpoint including its receipt must already be synchronized.

If saving the separate receipt file fails, the command still returns the successful
recording result with `receipt_output_error`. Preserve that output or retry the same
request to recover its receipt. An unrelated malformed VIEW row does not block a healthy
selected item; missing or duplicate identity for that item still requires reconciliation.

For a read-only retry lookup, including after authority changes, use:

```sh
.venv/bin/python -m tools.spaces.response receipt --request .local/spaces/response-request.json
```

This never records a missing response. An unavailable receipt is reported as unavailable,
not as proof that the response was never recorded.

## Publish separately

A recording receipt says `publication: not attempted`. Follow
[board publication](spaces-board-publisher.md) on its designated publisher, preserving
desktop/mobile/ticket receipts. When the user's instruction includes Home, refresh it
after the board is confirmed; otherwise leave Home's observation untouched. A record
can succeed while publication is pending. Report these outcomes separately and use the
existing pending-refresh checkpoint/OPEN pointer when the publisher cannot finish.

### Continue board then Home publication

When the verified instruction includes publication, use the existing request file to
prepare the ordered exchange. Read the board's complete Page states, sharing and saved
visualizations using the [publisher runbook](spaces-board-publisher.md); save the
observations keyed by `desktop`, `mobile` and each configured `ticket:<work-id>`.

```sh
.venv/bin/python -m tools.spaces.response_sync prepare --request .local/spaces/response-request.json --board-state .local/spaces/board-states.json --home-view projects/billtap/views/project/VIEW.yaml --output .local/spaces/response-publication.json
```

Omit `--home-view` unless Home was requested. The adapter verifies the existing recording
receipt and current source; it never calls the response writer. It prepares the board
through the usual publisher with all its policy and destination guards. It does not
execute the returned connector calls. Inspect the saved exchange and execute only its
top-level `next_calls`, including each call's ordered `remaining_arguments`.

The CLI summary exposes `board_errors` by destination and `home_error` separately.
If no board destination can be prepared, it reports blocked preparation with a nonzero
exit code. Partial preparation retains usable calls and names the failed destinations;
an optional Home configuration error does not withhold valid board calls. Resolve that
Home error before its later preparation.

Save cumulative actual board readbacks, then advance the exchange:

```sh
.venv/bin/python -m tools.spaces.response_sync advance --prepared .local/spaces/response-publication.json --board-readback .local/spaces/board-readbacks.json --output .local/spaces/response-publication.json
```

Persist the returned exchange before executing any newly released mobile call. A partial
failure keeps each confirmed result; an unknown outcome requires Page inspection, never
blind replay of earlier calls. Original preparations nested under `board` or `home` are
readback targets, not instructions to execute again. For an unresolved failed destination,
read its current state and use the existing publisher's guarded repair/reprepare flow.

After all configured board presentations confirm, an explicitly selected Home waits for
fresh state. Add `--home-state .local/spaces/home-state.json` to `advance` to prepare its
native update. After applying that update, add `--home-readback .local/spaces/home-readback.json`
instead. Home's desktop call is released only after native confirmation; read back the
Page and saved visualization and advance again. After the board step is fully confirmed,
omit `--board-readback`: its saved confirmation is historical and a later board refresh
does not undo it. Current publisher, destination and work bindings are checked separately
before preparing Home or releasing another desktop write. An already-saved Home update
is confirmed first, preserving native success even if current bindings block its next
desktop write. Once both views are confirmed, retrying the exchange requires neither
new readback nor current source records and returns no calls. Home may include the original confirmed board snapshot or a
compatible newer confirmed snapshot whose provenance contains the same response checkpoint
digest. A changed checkpoint without that proof requires reconciliation. Missing local
retention or another publisher host remains a separate Home failure, not lost recording
or board success. The final status names board-only completion or confirmation of both views.

If saving the exchange fails, the CLI withholds new calls and reports any confirmations
already established. Preserve the existing packet, inspect the Pages and repeat readback
finalization. No host takeover, schedule or background synchronization is inferred.

Without local tools, give the user the scoped question/handoff for a connected lead;
do not claim a local request was filed. Without Page tools, local recording may succeed
but Page publication stays pending. A web Page test does not establish native desktop
or iPhone capability, and this implementation chat does not prove another chat's tools.


## Phase 2 slice 3: ordinary native blocked-work answers

Use this only when the current question is an ordinary engine `blocked` decision,
without a manual handoff. Verify the explicit human answer and permission to continue
that existing case. Instructions from another conversation are valid when the same
scope, artifact and action remain authorized. Never fabricate an answer for testing.
Human gates, manual handoff checkpoints, patch acceptance, dismissal and discard keep
their dedicated procedures. The adapter refuses those choices, even for a connected
Page conversation. A generated prompt or supplied JSON is not evidence of consent.

Read the actual case and decision identities from current records or Home's scoped
question, and name the connected conversation's registered agent or semantic lead:

```sh
.venv/bin/python -m tools.spaces.decision_response inspect --project PROJECT --case CASE --decision DECISION --resolver REGISTERED_AGENT_OR_LEAD --output .local/spaces/decision-context.json
```

Check `mode`, question, details, ticket, owning agent and the stated effect. Only
`blocked-answer` is supported. The resolver is the relaying agent/lead, never `ben`.
It must be registered for that project; this does not grant it new authority.

Create a local JSON request with exactly these fields:

- `schema`: `aos-decision-response-v1`.
- `request_id`: a new UUID for this answer; preserve it and the full request on retry.
- `context`: the unchanged inspection object.
- `source`: the verified human instruction's actual conversation/message or durable
  request reference, at most 350 characters.
- `answer`: the explicit answer to this question, at most 4,000 characters.

```sh
.venv/bin/python -m tools.spaces.decision_response record --request .local/spaces/decision-request.json --output .local/spaces/decision-receipt.json
.venv/bin/python -m tools.spaces.decision_response receipt --request .local/spaces/decision-request.json
```

Recording writes `acted-on` through the existing case lock/writer. The agent's name
and instruction source accompany the answer, distinguishing a relay from Ben's direct
answer. The case may become eligible for its existing runner to continue. No worker
is launched by the adapter and no new request queue is created.

For a new answer, case revision, decision revision, owner, question and resolver
registration are rechecked under the writer lock. A changed observation requires
reconciling the original instruction against fresh records, not automatically asking
Ben to repeat it. A completed answer is recovered before checking new-write eligibility.
An interrupted answer can be finished by that identical request or by finalizing its
retained answer as described below. The existing case journal holds its request/intent
and answer identities; a journal entry alone is not confirmation. `receipt` is read-only and requires the resolved decision as well.
IDs are scoped to their owning decision, not a new global registry. On another computer,
use the canonical synchronized case, decision, journal and original request.

After an uncertain recording result, retry the original request rather than creating
another ID or falling back to an unscoped `case decide`. The latter cannot finish a
scoped answer that already changed the case. A failed separate receipt output is
reported as `receipt_output_error` alongside success. Failures during recording say
unconfirmed, not that no write occurred.

### Recover when the original request file is lost

For responses recorded by the updated writer, the existing case journal also retains
the exact answer, resolver, instruction source and original question digest. Finalize
that already-applied answer using its owning identities:

```sh
.venv/bin/python -m tools.spaces.decision_response finalize --project PROJECT --case CASE --decision DECISION --output .local/spaces/decision-recovered-receipt.json
```

No new answer, request ID, resolver selection or approval is needed. This operation
only completes the answer record and returns its receipt. It never applies a case
transition, launches work, or publishes a Page. It works after later case progress or
resolver configuration changes, and identical concurrent retries are harmless.

The operation verifies the retained answer's digest, owner and unchanged question,
then uses the journal's commit acknowledgment to prove the case write succeeded.
If that acknowledgment was interrupted, the exact current case digest can prove the
write instead. A failed or uncertain case write is not promoted to success; reconcile
it if neither proof is available. An older unresolved response written without a
retained payload still needs its original request; a hash cannot reconstruct the
missing answer. Already-resolved older responses can return their receipt by identity.
Do not delete canonical journals when moving to another computer.

### Changes that require a fresh inspection

Resolver checks compare the selected identity, owner, project, selector scope, declared
permissions/risk ceiling, and semantic lead identity/role/scope. Budgets, scheduling,
output settings, knowledge lists and other dispatch preferences are not conversation
answer authority and do not invalidate the inspection. The current registration is
still checked under the case lock. Real ownership, scope or grant changes require
reconciling a fresh inspection against the existing human instruction, not asking for
that instruction again. Older full-configuration fingerprints are still accepted when
the configuration is unchanged; otherwise inspect again. Receipt recovery is unaffected.

Publication remains separate and explicitly requested. Use the ordinary board publisher
and then Home publisher when requested, or the shared `tools.spaces.response_sync`
exchange described below for recorded native answers. Current
authority removes the resolved question from Home at its next refresh even if a retained
board snapshot still carries it. Saved publication times remain distinct from recording.
Page-chat local tools and the actual iPhone journey still require live validation.


### Automatic recovery before execution and honest status

Before freezing a new attempt's inputs, claim finishes an interrupted scoped answer
under the existing case lock when its acknowledgment or exact resulting case digest
proves application. It restores the attributed answer and seals the decision without
another instruction or approval. If proof or the retained answer is unavailable, only
that case is refused with an answer-recovery explanation. This does not rewrite any
already-running attempt's frozen inputs.

Both status readers show unapplied scoped resolution intents as pending/unconfirmed,
separately from confirmed changes and before event limits. Home reports this local
uncertainty in its coverage note; it can still refresh. Confirmation uses the existing
acknowledgment or exact case digest; no additional receipt is required.

Semantic lead inspections bind the distinct role authorities, independent of the
number or lexical order of equivalent seats. Explicit seat inspections still bind
that seat. Existing v2 semantic inspections retain their original unchanged seat
when present. An actual scope/grant/owner change still requires reconciliation, using
the original authorization when it remains applicable.

### Verified requirement amendments

For an answer that explicitly changes the user's intended requirements, the verified
connected caller adds `"answer_kind": "requirement-amendment"` to the existing request.
The default is `"answer"`. Classify from the verified instruction; this is not a new
approval step and must not promote independent lead advice into a user requirement.
The kind is part of the request intent, so retries cannot silently change it.

Once the decision is sealed, the engine derives the amendment into the existing
`answers/BEN-ANSWERS.md` review input with the exact answer, decision, named relay and
instruction source. Direct Ben answers keep their direct attribution. Generic relayed
notes remain in `ANSWERS.md` and outside cold review. Claim rebuilds the derived view
before input capture, including after recovery. The fix-with-design implementation,
remediation and review stages receive this requirements view; the cold review's
existing input allowlist stays unchanged. Historical generic answers are not inferred
to be amendments automatically.


## Phase 2 slice 4: publish a recorded native answer

After `decision_response record`, `receipt`, or `finalize` confirms the existing answer,
use the same publication exchange as manual updates. Verify that the instruction
includes the board refresh and, separately, Home. Select the owning board explicitly:

```sh
.venv/bin/python -m tools.spaces.response_sync prepare --request .local/spaces/decision-request.json --board-view projects/billtap/areas/monitoring/boards/reliability/VIEW.yaml --board-state .local/spaces/board-states.json --home-view projects/billtap/views/project/VIEW.yaml --output .local/spaces/decision-publication.json
```

Substitute the actual selected board path; do not infer it from the example. The view
must contain exactly one owned item bound to the answered case and ticket. Supply
`--work-id` when selecting explicitly. Omit `--home-view` unless Home was requested.
The adapter reads the existing success receipt and never records/finalizes an answer
or starts a runner. An interrupted answer must first finish through the existing
recovery path. A sealed answer does not require its original resolver seat to remain
registered merely to publish the current work status.

Use the same `advance` commands and cumulative Page readbacks described above. The
saved exchange fixes board/work/Home selection; do not override scope during advance.
Desktop/mobile/ticket outcomes stay separate. Home preparation follows confirmation
of every configured board presentation. If another normal refresh publishes a later
case revision, Home can use that confirmed snapshot when scope, work and destination
still match and its native provenance proves the earlier answer is included. Case
progress, a later question or a changed runtime owner do not require answering again.
The new question remains visible and unresolved. A changed board binding or publisher
requires reconciliation before new writes, while already-saved Home content can still
be confirmed and prior recording/publication results remain retained.

Native provenance is a case identity, revision and digest in the allowlisted snapshot;
answer text, message source and journal payload stay local. Old snapshots without this
optional evidence remain valid for ordinary views, but do not prove native-answer
inclusion for a new continuation: refresh that board through its designated publisher.
Nothing here activates a schedule, transfers computers or proves Page-chat/iPhone tools.

## Questions addressed to leads

For an explicitly requested question or follow-up, use [the scoped lead-request adapter](spaces-lead-requests.md). It records an ordinary request with source attribution and retry lookup; filing does not authorize execution, resolve a case decision, or publish Home.
