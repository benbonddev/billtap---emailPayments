# Platform research access

The researcher investigates with live source tools in its own session. It starts with the project's packs, follows leads through registered repositories, scoped GitHub reads and documentation, and records its findings. The host executes each chosen read immediately and retains the actual observations as evidence when the stage completes. Routine reads need no collector or manager import. The separate collection/import path is a fallback for unavailable tools, restricted exports and human answers. Verification workers keep their independent retained-evidence context.

The designer has the same live read capability for its own investigation. It starts
from the ticket and the researcher's self-contained REPORT, without the preceding
agents' working notes or evidence corpus. It can inspect sources directly, challenge
reported findings and follow up without a stage round trip, or request focused
research. Design-owned observations are retained by the same engine path and become
available to the independent verifier. The report cites inherited observations;
reading a report does not mean the designer personally inspected every cited record.

A missing platform policy grants no access. Setup writes empty runtime and classification
grants; the owner configures them before work starts. If the project also has
`policy/DATA-RUNTIME-POLICY.yaml`, it must be active and sealed: its approved runtimes
and data classes are an additional ceiling, never overridden by platform grants.
The policy does not select or authenticate the provider account on the host.

The engine checks the project's allowed runtimes for every platform dispatch, even
when no raw evidence is supplied, and rechecks current policy immediately before
launch. Reports, designs and other derived outputs inherit the classifications of
evidence exposed to their producing stages, including live reads and collector
observations. Summarizing or rewriting an artifact does not declassify it.

Classification inheritance is reconstructed from existing engine-owned input
snapshots, output seals and host captures. Those records stay outside worker context;
the designer still receives the narrow handoff. This covers older cases without a
migration and still works when the live evidence corpus has changed or been removed.
Evidence that was never supplied or read does not classify an unrelated report.
Restore the applicable policy permission to proceed after a policy refusal.

## Live research sources

The `research-read` capability exposes `research_read` through the existing MCP connection. `operation: catalog` lists the current project packs and permitted source scopes. The researcher chooses individual files, queries and endpoints within those scopes; it does not submit a batch for another agent to execute.

- Packs come from `PROJECT.yaml`'s `packs` entries and support list/read/search. Read paths are project-relative. They are context and source pointers, not proof of current configuration.
- Repositories come from project registration. List/read/search/history/diff/refs execute Git reads. A ref defaults to HEAD and is resolved to a commit; use `revision: worktree` for current tracked regular files. Diff takes a file at a commit. Source files remain read-only.
- GitHub uses the host's authenticated `gh api` with GET and pagination. Configure a host plus `repos/OWNER/REPO` or `orgs/ORG` scope; the researcher chooses endpoints within it. An organization scope includes its repositories, so their settings can be inspected after discovering them. When GitHub answers with a 4xx, the read returns `status: http-error` with the HTTP status, GitHub's message and documentation_url, and the response is retained as evidence like any other read (a documented 403 is an observation, not an access refusal); a 5xx stays unavailable, with its status and message.
- Documentation uses HTTPS reads beneath a configured URL prefix. The researcher can follow links within that scope.
- Existing exact `sources` entries remain directly readable, including prepared exports.

Configure GitHub/documentation scopes once in `projects/PROJECT/policy/PLATFORM-DESIGN.yaml`, using [the template](../templates/platform-design-policy.yaml). The optional `research.repositories` list narrows project repositories; `[]` grants none. `research.classification` describes local packs/repository contents and must be permitted by the project's data/runtime policy. Each remote source declares its own classification. No workplace hostname or authorization is inferred.

Successful calls return an evidence path and digest, observation time and source locator. They also return a preview and a `full_text` filename readable on the `research-results` surface. The host keeps full observations and promotes their immutable records into the case alongside completed research or design, so the independent verifier can inspect the actual sources. Workers never write their own authoritative source records. Unavailable reads preserve an explicit gap and do not establish absence.

An unexpected host error returns `host-error`, distinct from source unavailability, and retains a sanitized diagnostic in the call response. The service continues answering other reads when possible. If the service stops, the broker reports the host error and the runner records it; a service timeout is not evidence of refused source access.

## Decide what may cross the boundary

Before collecting or importing, exclude credentials, private keys, session cookies, tokens, customer data, unnecessary personal information, and material restricted by an NDA or employer policy unless the applicable agreement explicitly permits disclosure to the selected provider. A public URL does not make an attached internal export public. Do not paste secrets into source configuration, request fields, scanner acknowledgements or owner-message drafts.

Freshness limits use positive integer hours or `null` for nonexpiring kinds. The project can restrict data classifications and worker runtimes in `projects/PROJECT/policy/PLATFORM-DESIGN.yaml`. Copy/adapt [the policy template](../templates/platform-design-policy.yaml); no employer policy is invented automatically. Defaults allow `public`/`unclassified` labels and the `claude-code` runtime only: a project that names no runtime permits that one, and an empty `allowed_runtimes` list permits none. These labels are declarations the manager must verify, not automatic content classification. `allowed_runtimes` names runner adapters (for example `claude-code`), not every provider/account behind one adapter; the execution host's approved provider/account setup remains necessary. Import and subsequent worker launches enforce these configured restrictions.

The pattern scan runs locally, with no model. It reports rule names and line numbers, never matched values. High-confidence credential matches are refused and cannot be acknowledged away. Only the low-confidence `encoded-value` rule may be acknowledged on manual import, with a recorded reason. A clean scan does not establish permission or guarantee absence of sensitive content.

```sh
./aos platform scan --file /tmp/sanitized-evidence.txt
```

Exit is nonzero when matches are found. Redact credentials locally and scan again. Collector reads are scanned before raw output enters the model's accessible surface; withheld output is not retained as a draft. Collection errors do not expose command stderr. The collector never receives credentials or an arbitrary command runner.

## Fallback collection sources

The researcher starts with packs through its live tool. `./aos platform packs PROJECT` remains useful for inspecting the configured pack inventory outside a worker session. Initial pack excerpts may also be imported when needed for the questions stage.

`research/REQUESTS.json` classifies requests as `vendor-doc`, `repo-read`, `cli-read`, `export` or `ask-owner`, separately from access readiness. Each request includes mission IDs, a neutral question, exact scope, completeness requirements, answer format and optionally an owner/source ID. The companion Markdown explains the request. Worker-supplied commands, endpoints, URLs and filesystem paths are never executed; JSON can select only a configured source ID of the same class and scope.

The optional project policy catalogue supports these fixed reads:

- `https` / `vendor-doc`: one exact public HTTPS document. No authentication or redirects. Reads are direct unless the policy sets `proxy: environment`, which uses only the execution host's `HTTPS_PROXY` (for a workplace that requires one); each connect and read waits up to 15 seconds; the original response is scanned before HTML text extraction.
- `git-file` / `repo-read`: one file at an immutable commit SHA in a repository registered to the project. Reads use `git cat-file`; the record proves that revision, not current deployed state.
- `github-api` / `cli-read`: one configured `repos/...` or `orgs/...` REST endpoint on the configured hostname. The engine uses `gh api --method GET --paginate --slurp`; the host's existing authentication stays outside worker inputs. Inherited policy may require multiple separate endpoints; pagination alone does not establish mission completeness.
- `file` / `export`: a prepared text export beneath the project directory, with its actual observation date (a quoted YAML string) or `unknown`. Symlinks and escaping paths are refused. Obtaining the export may still need a person.
- `ask-owner`: no adapter runs. The collector writes one ready-to-send message per owner in `research/OWNER-QUESTIONS.md`. The manager/user sends it only with explicit authorization.

Each observation is limited to 2 MB of nonempty UTF-8 text. A worker request batch has at most 20 entries. Engine refresh requests take priority, and collection processes at most 20 requests within a 120-second budget with bounded per-read time/output. Additional requests remain explicit `deferred` results for the next batch; none silently disappear. Colliding refresh IDs are renamed with their original ID recorded. Oversize, unavailable or timed-out sources stay partial; narrow the scope or supply a sanitized export. The engine retains the exact collection policy and result digests with the attempt. Source identifiers/scope descriptions are included in the neutral evidence context; avoid sensitive descriptions.

Run `./aos platform preflight PROJECT` after configuration changes. It checks declarations and worker plumbing without network calls, model runs or approval writes. Check actual account/read access on the execution host as needed; preflight does not authenticate providers or query services. Partial collection never establishes absence of a resource.

## Review and import

After the collector finishes, the case parks at collect-evidence. When no configured source could serve any request (every request is `ask-owner` or names no configured source), the collector is not launched: the engine writes the summary itself, no owner drafts exist, and the manager collects or asks. Otherwise read the compact summary and owner drafts, then inspect the immutable observations:

```sh
./aos platform drafts CASE --project PROJECT
./aos platform import-collected CASE --project PROJECT --attempt att_REPLACE --request R01 --expect sha256:REPLACE
```

Use the actual result's `record_digest`, not its content digest. The importer requires the latest completed collection batch and the exact reviewed record. It does not accept a collector's recommendation as approval, and it refuses imports during an active worker claim.

For manager-collected evidence, initial pack excerpts or attributed human replies:

```sh
./aos platform evidence CASE --project PROJECT --file /tmp/sanitized-evidence.txt --kind observed --source 'github.example.com/org/repo: read-only settings export' --scope 'org/repo' --observed-at '2026-09-19T15:00:00Z' --mission M01 --classification public
```

Replace the date with the actual observation time; future dates are refused. Kinds are `pack`, `observed`, `configuration`, `vendor`, `policy`, `precedent`, `human`. Repeat `--mission` as needed. Initial pack excerpts may have no mission tag. Retain method, version/commit, environment and completeness/permission limits in the source material; collected records also carry adapter provenance. A harmless public encoded test vector can use `--allow-pattern encoded-value --scan-reason 'Published test vector, verified public'`; this never overrides a credential match.

Imports are immutable, content-addressed records. Identical reimports are idempotent; a new observation creates a new record. Earlier contradictory records remain for research to reconcile. Imports are allowed before the first stage runs or at a checkpoint that explicitly accepts evidence. Later discoveries reopen research; they cannot silently change reviewed bytes.

## Resolve unknowns and drifting evidence

For “I don't know,” identify why the fact matters, who may know and the smallest answer/export needed. `OWNER-QUESTIONS.md` contains exact question drafts and answer criteria. Import replies as `human` evidence with attribution and scope; an informal answer does not automatically become organization policy. Continue independent research while waiting. At discuss, show material contradictions explicitly and distinguish facts from choices.

Research receives source-kind freshness rules and the engine's per-record assessment. Before review/delivery, the verifier's cited evidence is checked again. Stale observations force revalidation rather than relying on the age of the import. `aos platform revalidate CASE --project PROJECT` supersedes expired clearance and returns to research. The engine includes refresh requests and the original live read when available, even if the last REQUESTS.json was empty. The researcher repeats permitted observations directly; unavailable refresh sources use the export/owner fallback.

Live refresh entries carry `research_read` arguments and are not automatically added to collector batches. The researcher requests any necessary fallback explicitly. On return from collection, it receives its previous REQUESTS.md/REQUESTS.json plus `collection_answers` in EVIDENCE-CONTEXT.json: the notes, speakers and dates from answered evidence-collection checkpoints. Discussion and design-choice answers remain outside the research handoff.

Collection checkpoint notes pass the existing local scan before the case advances. A refused note leaves the checkpoint unchanged so it can be corrected and resubmitted. For older records, a scanner-triggering note is shown as a withheld marker naming the decision, rule and line; its requests remain unresolved until a sanitized answer is available. The engine also repairs the derived ANSWERS.md entry before later workers receive it. Original decision records and past attempt snapshots remain unchanged.

The final HANDOVER maps decisions to premises/evidence and reopening observations. Plan 3 contributes the case glossary. `PACK-UPDATES.md` proposes verified corrections or glossary additions with citations and scope; neither the researcher nor manager edits shared packs automatically.
