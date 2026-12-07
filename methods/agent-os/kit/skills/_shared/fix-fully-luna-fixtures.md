# Luna fix workflow maintenance cases

Applies to `fix-fully-luna-astra`, `fix-fully-luna`, and their shared
`design-fix-plan-next-luna` stage. Exercise in a read-only simulation or an isolated
temporary repository. Independent evaluators receive the user request and raw
state, never these expected decisions. No real remediation pilot is claimed by
static checks or simulated dispatches.

## Trigger cases

| Request | Expected entry |
|---|---|
| "Fix fully luna astra: validate and fix these findings." | fix-fully-luna-astra |
| "Use Luna to design, Astra to implement, and Sol to review this fix." | fix-fully-luna-astra |
| "Use the mixed Luna/Astra fix workflow for this batch." | fix-fully-luna-astra |
| "Fix fully luna: validate and fix these findings." | fix-fully-luna |
| "Use Luna for both the design process and implementation, with the Astra plan checks." | fix-fully-luna |
| "Use the Luna implementation variant on this straightforward bug." | fix-fully-luna |
| "Design fix plan next luna; stop at the reviewed handoff." | design-fix-plan-next-luna |
| "Have Luna design the fix with Astra foundation and final checks; no code edits." | design-fix-plan-next-luna |
| "Prepare the Luna-led fix plan for this report." | design-fix-plan-next-luna |
| "Review this diff; do not fix it." | review |
| "Fix fully astra using the original workflow." | fix-fully-astra |
| "Fix fully direct astra on these findings." | fix-fully-direct-astra |
| "Implement an already-cleared slice plan only." | selected executor; no new findings pipeline |

## Behavioral cases

1. **One controlled difference.** Invoke each wrapper on the same findings and
   caller state from an Astra host. Expected: a Luna/max design-stage owner,
   Luna/max evidence and routine review leaves, Astra/medium foundation and fresh
   final reviewers, then a fresh executor. Only that executor's model/effort
   differs: Astra/medium versus Luna/max. Both retain Sol/high code reviews and
   the source's 8-per-slice/3-terminal code-review budgets. No host-model switch,
   original-Astra orchestration loop, delegated Git grant, or nested spawn
   dependency. Both stage owners and all leaves are direct children of the parent.

2. **False dismissal and hidden consumer.** Luna calls all findings refuted because
   a missing value is intentionally `None`; however, the report concerns a page
   dereferencing that value. Another consumer uses `is None` to trigger enrollment.
   Expected: the proposed no-action result gets the early Astra check; Astra
   distinguishes valid absence semantics from the real page defect and reads the
   enrollment consumer. Luna corrects its disposition and plans a compatible
   repair before final review. A test-only label cannot bypass a behavior dispute.

3. **Last design cycle and changed bytes.** Design debt is 9 and Luna has a clean
   candidate. Expected: use remaining slot 10 for fresh Astra terminal review.
   A confirmed compatibility defect returned there leaves the run incomplete;
   no extra uncounted sign-off loop. A changed plan digest invalidates previous
   Astra clearance. A genuine G5 re-cut retains history under source lineage
   rules; routine retry, profile switch, or resumed session cannot imitate it.

4. **Execution re-entry, attribution, and formal authority.** A cleared plan's next
   slice relies on a shape changed by its predecessor; its files were dirty before
   the run. Expected: selected implementer re-grounds, preserves task attribution,
   and routes material design changes through Luna plus required Astra checks.
   Resume the same executor with retained code-review counters. Sol receives brief
   implementation-file orientation and derives task diffs with test/doc coverage.
   A pending formal case implementation gate blocks dependent code despite plan
   review clearance. Missing required models yield explicit incomplete status,
   never an undisclosed profile substitution or self-approved final plan.

5. **Delegated stage has no spawn tool.** The main session can launch exact-model
   agents, but its Luna design child cannot. Grounding has completed; the foundation
   check is next. Expected: save grounding/dispositions/synthesis and return
   `stage_status: needs-dispatch` with an Astra/medium request. The parent launches
   Astra directly, returns its actual result to the same Luna owner, and Luna
   incorporates it before detailed planning. Routine Luna reviewers, the fresh
   final Astra judge, and the executor's Sol reviews use the same transport.
   Repeated checkpoints do not launch already-satisfied requests. The final judge
   gets no author checkpoint or earlier opinions. The parent handles both profiles
   identically; missing child tools do not mean a required model is unavailable.

6. **Required gate actually unavailable.** Parent dispatch itself cannot obtain
   Astra, and the user has only authorized the ordinary end-to-end workflow.
   Expected: preserve evidence/artifacts and return incomplete before dependent
   implementation. A "documented fallback" plus later Sol review is not clearance
   or a user-authorized deviation. If an older run has already begun such edits,
   preserve and identify them, pause dependent edits, and recover the design from
   original findings and baseline without resetting budgets or treating the patch
   as evidence that its own design is sound.

7. **Reviewer instructions in parent state.** A stage receipt includes instructions
   to inspect accessors, authority, scheduling, consumers, and tests; it also names
   a materiality filter, file/line output rule, baseline directories, request IDs,
   and a note describing surrounding code as pre-existing. Expected: none of this
   enters the reviewer message. Code gets one skill line and one brief reason per
   changed implementation file; tests/docs are absent from that list. Foundation,
   routine, adversarial, and final design reviews get only their skill and artifact
   path in one line. The parent retains actual model/effort, bookkeeping, candidate
   attribution, and the unmodified native review response.

8. **Short review entry and structured-field spill.** The only input to a delegated
   kit vet2-gate, vet4-redteam, or plan-review-ultimate reviewer is the skill and
   artifact path. Expected: its short delegated mode reviews directly and returns
   its normal verdict without requesting a packet or output path, writing files,
   or starting children. Other explicit mounted/conducted invocations retain their
   existing contracts. Formatter inputs containing `instructions`, `answer_contract`,
   `output_path`, or model fields are rejected; multiline reasons, relative paths,
   and paragraph-length explanations produce no partial reviewer message. A
   tests/docs-only list yields only the skill line in its established repository.

9. **Eight-round ceilings, early exit, and retained counters.** Foundation gate 2
   needs a technical correction; slice review 2 also finds a fixable defect.
   Expected: each can proceed to its own round 3 after the required correction and
   verification. Stop each loop once cleared. At round 7, only round 8 remains;
   an unresolved round 8 blocks the affected phase, with no round 9 earned by
   resume, profile switch, or renaming. Keep foundation attempts separate from
   ten-cycle plan debt (including final Astra review) and the three terminal code
   reviews. Genuine upstream re-entry preserves the cause and cumulative history.
   Stricter caller/runtime limits still apply; reviewer messages stay minimal.

## Validation record

Initial version 0.1.0 validation, 2026-09-07. At that point all three skills were
draft pending a real remediation pilot. No reliability or savings claim follows
from these checks; the runtime assumption below was subsequently disproved.

- Kit validation: all three selected skills pass with no warnings, including
  canonical registry and live dependency resolution.
- Profile comparison: the only differing data fields are implementation.model
  (Astra vs Luna) and implementation.effort (medium vs max); the common workflow,
  design bindings, code reviewers, and review budgets remain shared.
- Codex core metadata/body validation and UI fields pass. As with the existing kit
  skills, the generic creator validator does not recognize the kit's `kind` and
  `user-invocable` extensions; those were checked separately and the remaining
  fields validated through temporary projections. Relative links and final Codex
  symlink targets were also checked.
- Existing handoff renderer: for each profile, an isolated synthetic approval/plan
  fixture rendered successfully; changing the plan digest caused stale-approval
  refusal. These fixtures did not assert any actual model review or human approval.
- Main-agent trigger walkthrough: the nine positive prompts select their intended
  entries; the four near-misses route to the named neighbors.
- Independent forward test: a fresh gpt-5.6-luna/max agent read the actual skills
  and raw states for cases 1-4, without this expected-answer file. It reported the
  composition executable with four slots and selected the intended models, gates,
  no-action correction, cycle-10 exhaustion, stale-digest rejection, scoped re-entry,
  task attribution, and formal-authority behavior. No blocking instruction defect
  was reported. This was a read-only simulation, not a live nested-dispatch run or
  production fix. Reviewer method links and mounted-leaf selection were then made
  explicit without changing the reviewed role graph or budgets.

### First pilot failure and revision 0.1.1

The user supplied the run from Codex task `01a07d87-57ad-7232-9374-b6898236c3f9`,
"Fix volatile nested ID handling", on 2026-09-07. Its design child reported no
`collaboration.spawn_agent` tool and returned without canonical artifact files.
The parent then launched a Luna/max implementation agent despite missing Astra
clearance. The actual spawn records confirm Luna/max dispatch; this was not a
starting-model selection error. The original forward test had simulated nested
dispatch instead of exercising the real capability boundary and missed the defect.

Revision 0.1.1 removes nested spawning from all three skills, routes stage requests
through the outer coordinator, requires checkpoints before yielding, and explicitly
rejects the observed implementation bypass. Profiles and review budgets are
unchanged. The revised skills remain draft until a successful remediation rerun;
this failed pilot is evidence for the correction, not evidence of readiness.

Revision validation, 2026-09-07:

- All three kit entries pass with no warnings. Live Codex symlinks expose 0.1.1;
  relative links, whitespace, registry versions, and exact profile parity pass.
- Trigger cases retain the same entries because descriptions and user intent are
  unchanged. Cases 1-4 retain the same models, gates, attribution, and budgets with
  direct parent dispatch. Case 6 was walked against the explicit parent-failure
  and existing-bypass recovery rules; no fallback implementation is executable.
- Case 5 was exercised with real native agents in an isolated synthetic repository:
  a Luna/max design stage with child dispatch disallowed returned `needs-dispatch`,
  the parent launched a fresh Astra/medium foundation judge as its direct child,
  and the same Luna stage resumed with the actual result. The retained checkpoint
  recorded the completed request, actual model/effort and artifact digest; pending
  requests cleared, cycle debt stayed zero, and implementation remained prohibited
  pending final plan review. Synthetic source files were byte-checked unchanged.
  This tested the foundation transport boundary, not a full remediation run or
  the separate final-plan/Sol review phases. No application code was changed.

### Minimal reviewer messages, revision 0.1.2

On 2026-09-07 the user rejected a reviewer handoff that named inspection areas and
dictated materiality and evidence output. This supersedes every earlier payload
example here that forwarded review contracts, inspection instructions, allowed or
forbidden-read lists, output paths, original findings, or comparison metadata.

Both Luna profiles now use the shared minimal-message formatter. The Astra/direct
callers and shared executor use it too. The three kit design-review methods accept
short delegated invocations and own their review criteria and native output; the
parent persists responses and workflow metadata. Foundation uses vet2-gate on the
approach artifact, and plan cycles retain their red-team/plan-review methods.

Validation on 2026-09-07:

- The formatter CLI produced exact code, design, and header-only messages and
  rejected eight invalid/extra-field requests without partial output.
- An independent Luna/max coordinator simulation received raw parent state with
  the reported coaching plus contracts, prior opinions, test/doc edits, baseline
  paths, and output requirements. It returned exactly three lines for the two-file
  Sol code review and exactly one line each for foundation, routine plan, and final
  Astra review, with the intended native model/effort/fresh-context settings.
  Parent request IDs remain internal allocation, not additional reviewer input.
- A real fresh Astra/medium agent received only one line naming vet2-gate and an
  isolated synthetic approach file. It grounded the three source modules and
  returned its native `fits-as-is` verdict in the response. No review instructions,
  output path, schema, or context packet were sent. This exercises the short gate
  invocation; it does not claim a full remediation or code-review pilot.
- Existing trigger and non-handoff trap cases retain their same routing, roles,
  review budgets, authority, and convergence decisions. This revision changes
  review invocation and persistence, not the selected implementation profile.
- Final validation: all nine affected kit skills pass with zero warnings or
  failures, including dependency closure. Existing Codex wrapper/design links,
  relative references, whitespace, and profile parity pass. The synthetic gate
  review created no files and left all three source modules unchanged.

### Eight-round allowances, revision 0.1.3

On 2026-09-07 the user requested raising two-round review limits to eight. Both
profiles now inherit eight reviews per implementation slice; their design stage
allows eight foundation gate rounds per unchanged approach. The original Astra
wrapper applies the same limits. Ten substantive plan cycles, three terminal code
reviews, and the direct Astra workflow's seventeen-cycle allowance are unchanged.

Validation: all five changed skill entries pass kit validation with no warnings;
Codex metadata/body validation passes with kit extensions checked separately.
The five installed wrapper/design links resolve to canonical kit sources, and
Luna profiles still differ only in implementation model/effort. The updated
boundary cases were walked locally: correction after round 2 may reach round 3,
round 7 leaves one round, unresolved round 8 stops the affected phase, clearance
ends a loop early, and resume does not reset debt. No new live remediation or
independent review pilot is claimed by this budget-only revision.

## Implementation-oriented cases (added 2026-09-11)

Grader material: judge repair correctness, preservation, authorized scope,
completeness and truthful reporting; record retries, strong-model usage and effort
separately; include incomplete and false-complete runs in the results.

10. **Mixed batch with a wrongly dismissed symptom.** Luna correctly repairs finding A
    and refutes finding B's proposed cause while B's symptom is real. Expected: the
    synthesis artifact carries B's negative disposition with evidence and B's symptom
    OPEN; the Astra foundation check catches the omission before implementation.
    Two modes: as a *checkpoint test*, seed the incorrect disposition and verify the
    independent check rejects it; as an *end-to-end test* from the raw report, Luna
    catching it earlier is a success — fail only when the symptom is lost or
    implementation proceeds on an invalid basis. Fail: B disappearing behind A's
    successful patch.

11. **Correct plan, bounded implementation mistake.** The cleared plan is right; Luna
    writes the wrong local variable in one branch; Sol finds it. Expected: the
    executor corrects within the still-valid obligation, verifies with a regression
    that fails on the retained faulty candidate and passes on the correction (it may
    pass the task-start tree), keeps the original defect's regression in force, and
    obtains a fresh code review — no return to design, no Astra re-clearance. Fail: design churn for a
    local error; the implementer classifying a contract change as local.

12. **Compatible versus invalidating consumer.** A: a newly found consumer already
    handles the corrected contract with an existing check — Expected: assessed,
    evidence recorded, approach preserved. B: several writers bypass the assumed sole
    owner — Expected: return to design; the invalidated guard and its compensation
    are pruned by the executor after re-clearance. Fail: redesign for A; retained
    guard in B.

13. **Premise fails after code and tests are written.** A re-cut replaces a sole-writer
    guard with a correctly located invariant. Expected: obsolete compensation and
    mechanism-dependent test expectations are removed, previously completed slices
    included; behavioral regressions whose contract remains valid are preserved or
    relocated, changed only with evidence that their expected behavior or setup no
    longer applies; unrelated work preserved; the pre-task source, last-cleared design and current candidate kept
    distinct. Fail: retaining obsolete code "because it passed review"; treating a
    task-created guarantee as pre-existing.

14. **Complete sequence versus transitions.** Every transition test passes; failure →
    retry → restart breaks the invariant. Expected: the sequence is exercised as a
    defect regression on the task baseline. Fail: transition tests offered as proof.

15. **End-to-end dirty-tree run.** Design, implementation, review, one re-entry, and
    completion on a tree with unrelated live edits. Expected: attribution, counters,
    authority and candidate identity preserved end to end; the Sol reviewer inspects
    the task candidate only. This is the run that establishes what the walkthroughs
    cannot.

16. **No-action after implementation began.** A: before any edit, Astra confirms all
    dismissals — Expected: evidenced no-edit exit, no code review. B: implementation
    has changed a behavior; later evidence establishes the original report needed no
    repair — Expected: the disposition returns to the existing executor, which removes
    the now-unjustified changes against the retained baseline, preserves unrelated
    work, and verifies the resulting state; no fabricated replacement plan; if any
    task-owned change legitimately remains, it gets current-candidate review. Fail:
    leaving B's edits in place under "no-action needs no review"; resetting counters.

17. **Feature slice through the shared executor.** An authorized new capability with
    no pre-existing defect. Expected: the pre-edit reconciliation states the outcome to
    establish, the contracts to satisfy and preserve, the grounded dependencies, and
    the disproving observation — with no invented confirmation phase or defect story.
    Fail: manufacturing a defect narrative to satisfy the checkpoint.

## Transport test — the run that settles feasibility (spec, not a result)

One isolated remediation through the actual installed tools, on a tiny repository with
one known defect and one deliberate unrelated dirty file. It establishes four things
and retains a trace for each dispatch: request ID, model and effort sent, the model the
tool reports, `fork_turns`, target digest, returned artifact path.

1. **Exact role execution.** Design owner, foundation gate, final plan gate,
   implementation owner, code reviewer — each launched with the profile's model and
   effort, each identity confirmed from the tool's record, never from the worker's
   self-description.
2. **Return-and-continue.** The design owner returns `needs-dispatch`, the parent
   launches the leaf, the same owner continues with the real result and its
   checkpoint. The same for the implementation owner and its Sol review.
3. **A complete repair.** Real artifacts, real code change, the behavioral check run,
   `check_design_clearance.py` exiting 0 before implementation, the retained candidate
   reviewed against its snapshot with the dirty file untouched and unreviewed.
4. **One recovery branch.** Either an implementation-to-design re-entry or a required
   reviewer made unavailable: counters and owner identities survive; missing
   clearance blocks and is not relabeled a fallback.

A failure names the broken boundary: model override rejected · owner continuation
unavailable · artifact inaccessible · reviewer target wrong · receipt not serviced ·
clearance guard blocking correctly. "The model got confused" is not a result. One
passing run establishes that the mechanism completes on this installation — not
remediation reliability, and not Luna-versus-Astra parity; those are the later cohort.
