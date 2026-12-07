# Runbook — dispatching work to Codex CLI headless (`codex exec`)

Species: RUNBOOK (procedure, exact commands, known traps). Scope: manual dispatches
only — reviews, one-shot consults, cross-model panels. The unattended path uses the
autonomy engine's current code-owned runtime descriptor; if you are a lane, you should
not be here.

## The working invocation

```bash
"/Applications/ChatGPT.app/Contents/Resources/codex" exec \
  --skip-git-repo-check \
  --sandbox read-only \
  -c 'model_reasoning_effort="xhigh"' \
  -C <working-root> \
  "Use <ABSOLUTE-review-SKILL.md> to review <ABSOLUTE-artifact>." \
  < /dev/null \
  > <ABSOLUTE-reserved-output-path> \
  2> <stderr-log>
```

**Every path in the command and prompt MUST be absolute.** The shell's cwd drifts
across a lead's `os case` calls; a relative redirect dies before codex launches, and
the background job still reports success — a failed dispatch is indistinguishable
from a completed one at the notification layer. Verify the ARTIFACT exists (and
hashes/parses) before advancing; never trust exit status or job completion alone.

Effort mapping: a playbook stage's `effort` renders as `model_reasoning_effort` —
`max` → `xhigh`, otherwise pass the value through (`high`, `medium`, `low`). Omit the
`-c` override only when the stage has no effort field.

## The traps, in failure order

1. **Trusted-directory refusal** — `Not inside a trusted directory and
   --skip-git-repo-check was not specified.` `codex exec` refuses any `-C` that is
   not a trusted git repo. Headless callers pass `--skip-git-repo-check`
   explicitly (deliberate opt-out, keep it visible in the command), or set `-C`
   inside a repo Codex already trusts.
2. **Stdin hang/`Reading additional input from stdin...`** — with an attached
   stdin, `codex exec` waits for more input. Scripted calls MUST close it:
   `< /dev/null`.
3. **Binary path** — on this host `codex` on PATH is a DANGLING Homebrew symlink
   (removed cask 0.128.0). The canonical executable is the ChatGPT.app bundle:
   `/Applications/ChatGPT.app/Contents/Resources/codex`. It can change when the app
   updates; command discovery failure is an ordinary runtime error, repaired by
   correcting the live descriptor/environment and retrying.
4. **Output contract** — stdout carries the agent's FINAL message only (progress
   goes to stderr). Redirect stdout to the reserved artifact path yourself and
   keep `--sandbox read-only` so the child cannot write anywhere; the caller
   placing the artifact preserves the reserved-outputs discipline at R1.
5. **Auth** — uses the ChatGPT session (`~/.codex/auth.json` semantics); no flags
   needed on this host. Model defaults to the session's (gpt-5.6-terra today);
   pin with `--model` only when the dispatch requires it.
6. **Use a fresh reviewer with the minimal handoff.** One line: the skill and the
   artifact; for code, the skill line and one why line per changed file. The selected
   skill owns investigation, and stdout redirected to the reserved path is the result. Configure actual filesystem/network access through the runtime;
   do not add a caller read checklist or prior case history to the prompt.

## Template prompt shape (opening review example)

```text
Use <absolute path to plan-review-ultimate/SKILL.md> to review <absolute design path>.
```

Use the actual skill. The design contains its repository and current requirements. The
caller captures stdout to the reserved output path and saves the response verbatim.
Runtime access is configured separately. No custom verdict, rubric or author commentary.

## Wiring

- The Board Lead's dispatch-draft renderer copies its codex commands from this
  runbook — drafts are paste-ready BECAUSE this file is right.
- `connections.yaml` codex row points here.
- Unattended dispatch belongs behind the engine; this runbook remains for
  manual/interactive use only.
