# Agent OS board standard

Version 1 · Agreed 2026-10-04 · Applies to new project/area boards and deliberate adoption of existing boards.

## Purpose and vision

One Agent OS board represents one effort, regardless of model, computer or screen.
**Spaces means OpenAI Codex Spaces:** its Pages present the work held in portable
local Agent OS records. Ben should be able to understand progress, find a ticket,
see what needs attention and obtain a grounded handoff without reconstructing work
from conversations. Delivery leads maintain those records; the coordinator and
visual presentations use the same recorded state.

A desktop Page and a mobile Page are **two presentations of one board**, not two
backlogs, lead assignments or sets of work records. The standard preserves common
meaning while allowing bugs, packs, testing and other efforts to show useful details.

## Adoption and current implementation

This is the shared setup and maintenance standard. It defines the agreed mobile
extension as well as existing behavior; it does not claim that every part is built.

| Capability | Status on 2026-10-04 |
|---|---|
| Portable VIEW, manual checkpoints, native-case reading, priority and evidence semantics | Implemented; Monitoring has three local boards |
| Interactive Spaces Page with explicit refresh and readback | Implemented for Monitoring Reliability / Bug fixes |
| Native mobile table and ticket text | Ben confirmed experiment A/B display on his phone; B appeared expanded despite collapse metadata |
| HTML board attachments on phone | Both static C and interactive D failed in that phone app; the original works in Mac app, Chrome and Safari as reported by Ben |
| Native mobile renderer, paired publication and managed ticket-detail Pages | Implemented as a session-driven flow; `VIEW.mobile_destination` opts in and every destination requires readback. See the publisher runbook for current operation. |
| Automatic refresh, cross-clone state synchronization and on-Page work controls | Not enabled by this standard |

The [mobile experiment](https://chatgpt.com/space/page_2e737305c27c8191b4419a9147daa2e1)
is a frozen display test, not a maintained mobile board. Existing boards remain
usable while adopting this standard. Missing mobile publication never prevents
recording progress or using a working desktop board.

## One authority for each fact

| Fact | Authoritative home |
|---|---|
| Project, area, board purpose and responsible semantic lead | PROJECT.yaml, AREA.yaml and board.yaml |
| Work identity and source relationship | Queue pointer and VIEW.yaml; original ticket remains the specification |
| Priority, readiness and pins | Registered native queue and its sibling queue.yaml |
| Manual progress, next action and attributed reports | Board-relative work/<work_id>.md, updated through the checkpoint writer |
| Selected native-case lifecycle | Owning case through its existing writer and gates |
| Verification and acceptance | Evidence-backed records, separate from lifecycle and ordinary completion reports |
| Presentation profile, freshness threshold and membership | VIEW.yaml and the shared profiles |
| Host checkout roots and exact publication destinations | Ignored host configuration and destination policy |
| BOARD.md and Spaces Pages | Generated presentations; never independent state or priority authorities |

Identity is `(project, work_id)`. Default work_id to the original ticket filename
stem at creation; preserve it through moves and bind established IDs explicitly in
VIEW. One area may have several boards and a shared queue. Owned work is counted
once; aliases and work owned elsewhere remain references. Unknown or unlinked work
stays visible within approved board scope; contradictory scope is excluded. Preserve
other boards' entries and pins whenever changing a shared queue.

Manual working is **Reported working**, not proof of a live agent. An ordinary
completion report is **Reported complete / Verify**. Done requires the declared
deliverable's checked evidence and resolved acceptance requirement; missing proof
keeps it in Verify. Reviewed design and implemented fix are different deliverables.
Blocked is a flag that preserves meaningful progress; cancellation archives rather
than becoming Ready. Use the existing [state/evidence rules](../templates/board-view/README.md)
in every presentation; layouts do not interpret state independently.

## New-board setup

“Create a board for X” invokes the canonical `kit/skills/os-setup-board/SKILL.md`: one
request sets up the board, delivery lead and desktop/mobile Spaces as appropriate.
Discover defaults, reuse existing resources and ask only for material missing choices.
Setup does not start workers or activate a lead conversation. The shared day-to-day
loop is in `kit/skills/lead/references/board-operations.md`.

1. Select the project and area, board ID, purpose, owned scope and semantic lead.
   Register the board and its backlog in AREA.yaml (`boards`, `backlogs`, and
   `leads` as applicable), with a matching board.yaml. For this native board pattern,
   do not register through legacy backlog/backlog.yaml or create a second ranked
   backlog BOARD.md just to satisfy the legacy validator. The older area setup
   definition still contains that legacy append; this standard's native registration
   rule applies when creating a board under this pattern.
2. Create VIEW.yaml and manual records from the
   [board-view templates](../templates/board-view/README.md). Declare the queue,
   profile, item bindings, completion units and references. Annotate pointer tickets
   with explicit area, board and work_id. Use repository IDs plus relative paths;
   resolve host roots through .local/repositories.yaml.
3. Configure the lead for the effort. A familiar manual lead, a capable agent-running
   lead or a specialized lead can use the same board. Runtime, context, worker maps,
   agreements and execution authority belong to lead/agent configuration, not the
   visual profile. AREA.backlogs registers queues; lead context comes from LEAD.yaml
   and scope resolution. Choose useful context deliberately, not a mandatory narrow
   context. Setup does not silently enable an agent or schedule.
4. Choose the presentation profile and enabled views. Every new board supports the
   common data contract; mobile is an optional native presentation, enabled first for
   Monitoring. Keep the existing desktop destination and set optional
   `VIEW.mobile_destination` to the host's native destination alias. Bind its overview
   and optional ticket Pages as documented in the publisher runbook; unmapped tickets
   get native inline details. Do not clone VIEW/work records to simulate two views.
5. Bind each enabled Page to its exact destination, audience and policy. Link desktop
   and mobile counterparts with clear labels. A ticket-detail Page is also a published
   destination whose access must be checked, not an exemption from disclosure rules.
   New desktop boards include Refresh board… and a verified route to their own
   semantic lead's Codex chat. Follow the refresh-run runbook to set `refresh_button`
   and `refresh_chat`; verify thread/host identity, never infer it from the title or
   copy another board's route. Missing chat setup leaves a copy-request fallback and
   a reported pending connection. Create a new chat only on Ben's explicit request.
6. Check local records, preview, publish and read back through the supported workflow.
   Verify the actual target clients before calling either presentation usable. Add a
   link to this standard and any area-specific guidance in the board's reading path.

Legacy boards are adopted deliberately. Retain their history and mark the old board
as legacy with a pointer to the new owner; do not silently move work or infer that
previous reports constitute current verification.

## Presentation standard

Both presentations expose board identity, observation time, priority, meaningful
status, Needs you and next eligible work. Recency is an optional sort, never a new
priority source. Unknown dates stay unknown. Show board location and ticket-location
access without filling the overview with long absolute paths.

**Desktop:** interactive lanes (empty lanes use compact zero counts), search/filter, expandable cards, handoff and path
copy controls, plus Refresh board… opening a scoped draft in the board's delivery-lead
chat. Ben presses Send; the lead reports actual publication/readback. The tested route
is the native Mac app, not a guarantee for phones or browsers. Keep the existing working presentation while mobile is developed.

**Mobile:** a compact native Page table is the primary overview, as proven in test A.
Start with ID/title, state and queue priority; include a short detail/path link where
available. Last-report date is secondary and can live in detail if the table is too
wide. Essential content must remain useful without HTML attachments, scripts or
collapsed headings. Do not rely on B's collapse metadata to hide long ticket bodies.

**Conversation responses:** Front Door, Dot and leads use the
[shared text-response standard](../skills/_shared/text-response-standard.md): native
text briefings with source freshness and ordinary links to this same board's mobile
presentation. They create no separate work state. The tested phone client offers no
Page conversation composer; replies use a separate connected conversation. Do not
advertise custom card buttons or Page chat without verifying that client's support.

| Item state | Mobile detail requirement |
|---|---|
| Not started / Backlog / Ready | Compact ID, title, state and priority; access to copyable ticket path, with the generated Start prompt in Ready ticket details (linked from Next, or inline when unmapped), without a long body in the compact table |
| Working | Readable current stage, latest public progress summary, next step, blocker if any, ticket path and grounded handoff |
| Verify | What was reported complete, remaining verification/acceptance, next check, ticket path and handoff |
| Done | Compact verified entry with completion basis and evidence references accessible through detail |
| Unknown / Unlinked | Visible identity and what needs reconciliation; include a source path only when known and permitted |
| Cancelled / Archive | Accessible separately from active work and Done totals |

For Working/Verify, include a short next-action summary near the overview and link to
native ticket details for long text. Detail may use a linked native Page or a short
native section; select the reusable layout after phone testing. Long handoffs belong
in selectable/copyable native text. Latest progress means a deliberately public
summary, not a raw private lead log. Missing details are labeled, not invented.

Absolute paths are exported only through the existing owner-requested, per-destination
file-location option. Otherwise show a portable source reference. Label paths with
the publishing host: a Mac path does not open that file on a phone or resolve another
computer's checkout. Native text must provide a copy route without custom buttons;
do not promise Finder access or automatic device routing.

Profiles may select useful fields, labels and completion units for bugs, packs or
testing. They must not change the meaning of status, rank, ownership or verification.
Keep shared freshness rules in the portable profile, not host-specific settings.

## Update and refresh contract

The intended maintenance loop is **record once → capture once → render each enabled
presentation → publish and verify each destination → report the result**.

The manual control follows [Refresh from a board](../runbooks/spaces-refresh-runs.md#refresh-from-a-board).
An opened chat is not a completed refresh. Each request names this board and its owner;
the lead refreshes configured desktop, mobile and ticket Pages through the same existing
run adapter. A missing route or publication problem does not prevent recording work.
Route maintenance is deliberate: a fresh session/check-in does not silently replace
the chosen contact, and a computer transfer must verify the target chat on that host.

1. Read the current item and selected authority. Record ordinary manual reports using
   the checkpoint writer; native work retains its own writer. Preserve attributed
   history and newer evidence during a stale-write merge. Update priority only when
   requested, through the native queue. Refresh also follows changes to membership,
   source location, blockers, verification, acceptance or presentation configuration.
2. Regenerate the local convenience view as appropriate. A connected lead session
   performs an explicit Spaces refresh when requested, or once after a completed batch
   of public board changes before handing back. Status reads and private notes do not
   trigger publication. Session close may flush pending changes but is not the only trigger.
   If offline or publication is unavailable, retain the successful local update and
   report which views still need refresh. Do not claim background sync or roll back
   work because a Page failed to update.
3. For paired publication, capture authoritative records once and derive all outputs
   from that observation, applying each destination's disclosure policy. The same
   audience sees the same owned IDs, states, priority, counts and next-work result.
   Snapshots include a common `observation_id` for matching the two views,
   while retaining destination-specific payload identities. Do not reuse one hash
   for different payloads or capture each view independently and call them identical.
4. Refresh managed ticket-detail content and overview links along with the board.
   Keep detail links stable by work identity. State changes must move an item to its
   current presentation without leaving contradictory old detail. Unknown save
   outcomes require readback before retry; missing/failed detail must be reported
   and must not be advertised as updated. An unconfirmed ticket Page must not block
   an otherwise publishable overview: show that item inline from the same observation,
   replace its detail link with a visible availability note, and report the Page
   failure separately. Preserve unrelated Page content.
5. Read back each saved destination and confirm its source identity and content.
   Track confirmation separately for desktop, mobile and any managed detail Pages.
   Pages are not a cross-Page transaction: one may succeed while another fails.
   Report a partial refresh explicitly, retaining each destination's actual last
   confirmed observation. Do not mark all views current from one successful write.
6. Show the common observation time on each view and its own publication information.
   Use the profile's age warning. A disconnected publisher cannot put a new banner
   on an inaccessible Page; its old timestamp remains the truthful signal. Retrying
   must respect newer saved state and current source observations, not blindly replay
   an older successful payload over new work.

Use the [current publisher runbook](../runbooks/spaces-board-publisher.md) for both
the unchanged single-destination flow and opt-in paired preparation/readback. The
paired implementation uses one source observation and per-destination confirmations;
it is still driven by a connected session, not an automatic background sync.

Spaces does not synchronize separate local clones. Keep one designated publisher
per board and reconcile source records before transferring publication between hosts.
Use the publisher runbook’s `publisher-checkpoint` / `transfer-publisher` exchange;
`claim-publisher` is explicit recovery when the old host is unavailable. Paired moves
include desktop, mobile and configured ticket Pages, with per-Page readback. Keep
outgoing publication stopped, retain local root/account bindings on each computer,
and record the completed move under the board’s `transfers/`. A partial transfer is
reported as such; normal overview refresh still supports inline ticket fallbacks.
Neither a new presentation nor this standard changes existing worker/lead authority.

## Acceptance and evolution

A new maintained presentation is ready when a real progress update is recorded once
and appears correctly after refresh, with the same work identity, rank and evidence
meaning as its counterpart. Verify path access for an unstarted item, useful detail
and handoff for Working/Verify, missing-evidence behavior, and visible stale/partial
publication outcomes. Check mobile on the actual phone app; a narrow desktop browser
test is useful but insufficient. This is onboarding/changed-publisher validation,
not a new approval ritual for each note or refresh.

When the phone can display the interactive board reliably, test reading, expanding,
searching and copying there. Then point both devices to the interactive presentation
and mark the old native Page retired with a link to its successor. Stop refreshing
the retired presentation; retain history. No work-record migration is needed.

Change this document and the affected templates/runbook together when conventions
evolve. Keep area-specific guidance additive and link here instead of copying the
whole standard. Update real runtime schemas and tests when implementing new config
or publication behavior; this document alone does not enable that behavior.
