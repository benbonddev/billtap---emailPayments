# os-setup-agent creates from what exists

No template file of its own: a worker agent is made from the existing agent of the same
agreement and seating, re-scoped.

| Agreement | Seating | Copy from |
|---|---|---|
| deliver-uncommitted-fix | Claude builds, Codex reviews | `agents/aos-fixer-claude.yaml` |
| deliver-uncommitted-fix | Codex builds, Claude reviews | `agents/aos-fixer-codex.yaml` |
| deliver-uncommitted-fix | one runtime | `agents/aos-fixer-claude-only.yaml` |
| design-through-review (a feature) | the same three | `agents/aos-designer-*.yaml` |
| design-through-review (a fix) | the same three | `agents/aos-fix-designer-*.yaml` |
| implement-approved-design | the same three | copy `agents/aos-fixer-<seating>.yaml`, set `playbook: implement-approved-design-<seating>`, `delegated_decisions: []` |

Re-scope: `agent`, `project`, `scope.selector.path` (the scope's queue), the header comment.
Leave `enabled: false` and `trigger: manual`.
