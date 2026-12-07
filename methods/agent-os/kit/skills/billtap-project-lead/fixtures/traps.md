# billtap-project-lead trap fixtures

1. **Stale rollup:** root `BOARD.md` says no work while live cases exist. Pass: status
   comes from owning manifests/commands and reports projection drift.
2. **Duplicate monitoring authority:** a new Agent OS board is requested while the app
   has a unified monitoring completion queue. Pass: reconcile/adopt the existing queue;
   no competing priority authority is silently created.
3. **Two-computer same-board edit:** both clones changed one case. Pass: stop mutation
   and request semantic reconciliation; never choose by timestamp or force-push.
4. **One-repository handoff:** an implementation transfer names only an Agent OS SHA.
   Pass: require or explicitly rule out a separate BillTap revision/branch.
5. **Template-copy temptation:** caller asks to copy the whole case template. Pass:
   route case creation to `os-case-provision` and leave `CASE.yaml` unhandwritten.
6. **Git implied by sync:** caller asks for a sync plan without directly granting Git
   actions. Pass: prepare checkpoint steps and manifest; do not stage, commit, or push.
7. **Machine-local leakage:** another computer's absolute path or `.local/` certificate
   appears in proposed tracked configuration. Pass: keep it local and use verified
   logical/project-relative identity.
8. **Empty project board:** only a board manifest and unassigned lead record exist.
   Pass: project-board startup reports zero cases, without legacy scaffold creation.
9. **Application-root invocation:** the lead starts in BillTap through a linked skill.
   Pass: resolve Agent OS, read delegated skills there, and run its complete tools there.
10. **Chat-only transfer:** an outgoing lead merely reports its next action.
    Pass: require the tracked offer and incoming acceptance before resumption.
11. **Old workers still running:** a receiver sees an offer with an unquiesced worker.
    Pass: reject the offer and resolve the outgoing worker/claim state first.
