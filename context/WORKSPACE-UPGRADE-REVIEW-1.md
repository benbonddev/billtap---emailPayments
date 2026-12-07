## Remediation workstreams

Three findings fit two focused fix plans. Resolve them before approving the prepared migration.

| Workstream | Findings | Fix-plan lane | Implementation lane | Wait condition |
| --- | --- | --- | --- | --- |
| A — S3 source binding | F1 | Trace e1 through the mandatory post-research closer | Wave 1 | None |
| B — Startup and historical records | F2, F3 | Review the two module-owned entry records together | Wave 1 | None |

The plans and edits can proceed in parallel because A changes the S3 item records and B changes shared startup and standing records. Rerender shared instructions after B and synchronize both item branches before doing the combined startup and recovery check.

## Detailed findings

### Workstream A — S3 source binding

**[F1][P1][incomplete fix] The active deep run still has a host-specific source record**

- The replacement can follow the new e1 instructions yet fail the mandatory closer's source audit or record it against the earlier source. The method supplies both `SOURCE.md` and `CONTEXT.md` to the e1 mission writer, then expressly runs `git -C` for the roots in `SOURCE.md` before every closer. A fresh host has a different path, and a surviving old checkout may be at the historical revision.
- The candidate explicitly repairs stale roots for the same live re-entry by mounting `7fede55` in `fix-C18/CONTEXT.md:3–17` and demoting old paths at lines 29–32. The baseline already kept `f91b06b` paths in both files. The candidate changes one file and leaves the second consumer on the stale path.
- Evidence is `items/FEAT-001-S3/fix-C18/SOURCE.md:242–249` and `methods/agent-os/kit/skills/_shared/fix-deep-orchestration.md:127–135,312–317,447–449`. `GAPS.md:3–4` identifies the revised source. I verified that the candidate leaves the application-roots section in `SOURCE.md` unchanged.
- Keep the original root list as historical evidence. Give the active record an explicit portable `7fede55` binding and require the replacement to record the resolved roots in `SOURCE.md` as well as each dispatch's `CONTEXT.md`. Trace the later audit to the same binding. Keep the fixed design inputs separately pinned to `f91b06b`.
- Confidence is high.

### Workstream B — Startup and historical records

**[F2][P2][regression] The primary startup command fails when run as shown**

- The startup section directs the replacement to run the commands under “Where skills come from.” The Bash snippet ends with `--runtime <claude|chatgpt>`. Pasting it causes the shell to treat the angle brackets and pipe as operators and reject the command before inspect runs. `bash -n` on the displayed block returned status 2 and a syntax error near the newline. With the explicit runtime selected, inspect succeeded.
- The baseline inspect command at `0677e29:AGENTS.md:64–65` was valid shell syntax. The candidate introduces the failing placeholder as part of the new startup block.
- Evidence is `AGENTS.md:25–33,122–126`, its generated mirror `CLAUDE.md:124–128`, and the unchanged pinned generator at `methods/agent-os/tools/module_workspace/cli.py:1737–1749`. `README.md:39–42` already gives a valid invocation from main.
- Provide an executable example for each runtime or direct readers to substitute the runtime token before running the block from the module-owned startup prose. Keep the vendored generator and generated section intact.
- Confidence is high.

**[F3][P2][regression] The upgrade removes setup provenance still cited by the workspace**

- `context/SETUP.md:11` points to a one-time GitHub publication exception documented in `STANDING.md`. The candidate replaces that text, so the surviving reference no longer explains the transport exception or original commit order. The owner asked to retain history as part of the migration.
- The complete “Initial GitHub publication” section is present at `0677e29:STANDING.md:7–9`. The current `STANDING.md:1–30` replaces it and the original gap-resolution clarification with the upgrade record.
- Retain the earlier sections and append the upgrade choice. The original publication reasoning can then remain discoverable from the setup record.
- Confidence is high.

## Review scope and verdict

**Changes requested.** The three records above need correction before the migration is ready for final review.

I reviewed independently as the `roles/chatgpt.yaml` code reviewer, dispatched as **gpt-6.2-sol, xhigh**, in a fresh context. I did not prepare the candidate or consult earlier migration reviews.

| Reviewed ref | Candidate | Comparison baseline |
| --- | --- | --- |
| Workspace main candidate | `1be87cbc4b873e482cf77b53a457ca104fb5ca64` | `0677e29316e9db3e8fa8fbcfe56c166db5569cd9` |
| Parked `item/FEAT-001` | `aad5d044af234c502946743eed9b528731457845` | `06940e8be696ad50f635a67be92001d520f33aa9` |
| Active `item/FEAT-001-S3` | `38b0a4727fd8e342f3a38a65c956d86f0acd0946` | `d0bbdd864110040a42894d4ab51ec893c7a67848` |
| Agent OS source | `22071a56b62fb8c48743b47790c2671233ac71be` | Authoritative source for the vendored files |

I independently compared all 518 vendored entries against the target snapshot's include/exclude configuration. File paths, blob IDs and modes match across all three candidates, and the manifest SHA-256 matches the lock. Both runtime files retain all 19 prior model and effort pairs and add two roles apiece. The two item records retain their prior methods, source commits, states, gates and all other fields outside the recorded agent-os move. Main retains its authority, queue, decisions, specs and product source. S3 retains its specs, product source, tests and configuration. The parked parent product and test paths match main's reviewed baseline exactly.

The bundled helper reported `ready to invoke` for the active S3 on ChatGPT and the explicit parked parent on Claude, with no holder and all three BillTap exclusions advertised. I verified that `7fede55` contains the declared source and context trees, the three `f91b06b` design files match their recorded historical SHA-256 values, and the named e1 artifacts are absent from the prior committed tree. The prior freeze remains superseded and the committed S3 gate state remains pending beyond scenarios.

The review covers the supplied local candidates. Final publication, synchronization against the actual merged commit, a postpublication fresh-clone walkthrough and later live workflow gates remain to be verified. I did not access BillTap, run product tests, send feature workers or make a product decision. The preserved ChatGPT Sol architect pin remains an explicit workspace exception. Any later consult needs to report its actual model and whether it satisfies the pinned skill's tier requirement.
