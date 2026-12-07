# Resume a platform design manager

The manager is a role held by the current live session. A replacement session can continue on another model by reading durable state; no conversation fork is required.

1. Read `aos case status CASE --project PROJECT`, the pending engine decision, and `manager/STATE.md`, DECISIONS.md, OPEN.md and GLOSSARY.md if present. Read the current design/research/outline appropriate to the cursor and `answers/ANSWERS.md`. Do not mistake a stale draft or earlier review for the current stage's result.
2. If a worker claim remains active, wait for it. Use the existing case recovery command only when its process ended or its claim expired; do not steal a live stage's lock. `aos case recover CASE --project PROJECT` follows the engine's recovery checks. If the runtime is unreachable, follow the existing runtime-connectivity-recovery runbook.
3. If parked on a manual handoff, read the exact prompt/inputs in the retained attempt identified by `details.manual_handoff.attempt_id` and HANDOFF.json. Decide whether collection, a user discussion, or final delivery is due; at finalize, a requested change goes back with `--route revise`, a changed premise through `revalidate --reason`. Never answer a different checkpoint using an earlier “yes”. Record the actual speaker and authority. If input bytes drifted, the answer is refused: restore the exact retained bytes only if the edit was accidental, or supersede/discard the case and provision the changed request as a successor. Do not edit attempt records or bypass the digest check.
4. If a case resolution crashed before its decision record sealed, repeat the same `aos case decide` resolution, the **same answer note** and the same `--route` if one was given. The engine journal prevents applying a contradictory resolution twice and the answers file deduplicates the entry. Do not start another worker until the decision record is settled.
5. Resume with `aos case drive CASE --project PROJECT` on the execution host, or `aos run CASE --project PROJECT` through the configured host runner. Bounded loops park with the unresolved question; a manager may authorize another evidence-backed attempt, never relax facts to satisfy a counter. A completed design does not resume implementation automatically.

Manager notes are durable coordination, not engine authority. To update one safely:

```sh
./aos platform note CASE STATE.md --project PROJECT
# Read the current note if present. Use the printed digest, or absent for a new note.
./aos platform note CASE STATE.md --project PROJECT --file /tmp/manager-state.md --expect absent
```

Names are limited to STATE.md, DECISIONS.md, OPEN.md and GLOSSARY.md. Replacement refuses a stale expected digest and a live worker claim. Keep notes concise: current stage and next action, pending question IDs, settled choices and their authority, access/owner requests and dependencies. Do not put an answer only in a manager note: workers receive the engine-recorded checkpoint answer or imported evidence, not the manager's private narration.

Changing a worker model/effort affects the next claim, including all Plan 3 presets when its shared worker file is edited. Re-run doctor first. A pending manual checkpoint is bound to its own stage declaration and inputs; unrelated worker model changes do not rewrite its retained material.


## Expired evidence and collection recovery

Use `aos platform brief CASE --project PROJECT` for the exact retained checkpoint prompt. Lead status exposes the checkpoint name and whether collection review or your answer is needed. An answer addressed to `decision:<id>` can travel through the existing phone/front-desk `relay-answer` path; a general message to the case does not answer a checkpoint. The speaker allowlist, digest checks and actual-answer requirement still apply.

If material evidence expires before review or before delivery opens, run `aos platform revalidate CASE --project PROJECT`. A final answer that waited is accepted even if evidence aged meanwhile; run revalidate there only when something changed or the observations should be refreshed first. The engine records an evidence-stale decision, supersedes any waiting checkpoint without accepting it, and routes back to collection/research. It adds fresh observation requests from the old verifier's citations, including when the previous collection list was empty. Re-run the flow through design, verification and review; never just edit observed_at, override the stale gate, or replay the old acceptance. For a change someone reports while the evidence is still in date, import it as attributed human evidence and add `--reason '<the change>'`; the same reopening follows.

A collection error leaves unavailable results with reasons and no raw failed payload. Review `aos platform drafts`; fix the authorized source configuration or provide a scoped sanitized export at collect-evidence. The manager can record partial availability and let research make progress. A secret match requires redaction before import; broadening permissions or acknowledging credentials is not a recovery path.

Verdict spelling is normalized for case, spaces, underscores, hyphens and punctuation at either end when it maps to exactly one declared value. An unknown, ambiguous, missing or unreadable verdict keeps the stage's work and parks as `verdict-unrouted`: answer with `--route <word>` (one the decision offers), or without one to continue in playbook order (a round review reruns). Original worker output is retained. Structured request/premise/verification errors also remain malformed; fix the artifact through a fresh stage attempt, not by editing sealed records.
