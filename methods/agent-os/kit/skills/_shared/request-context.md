# Durable context for a captured request

Use this for Dot and lead-coordination captures. The exact words stay in the request's
`text`. Context travels in the same durable record, not only in a chat or lead log.

Choose the capture key first. Prepare this YAML on the canonical backend and pass its
path as `--context-from <context-file>` to `aos request new`. The CLI embeds the parsed
document as `context` in `projects/<project>/aos/requests/<request-id>.json`; the owner's
generated lead-pass ticket includes it in full. The temporary input file can then be
removed. Do not hand-edit request JSON. Older CLIs without this flag need an engine
update before using these recipes; do not silently drop the context.

```yaml
schema: aos-request-context-v1
key: <same fresh key passed to --key>
origin: dots:<profile>             # lead-coordination for a non-Dot lead request
source: <actual conversation/turn or durable human-instruction reference>
target:
  kind: <project | request | case | decision | artifact>
  id: <selected project, request, case, decision or artifact identity>
  artifact: <canonical artifact path, or null when not applicable>
  version: <digest of the artifact Ben selected, or null when not applicable>
exclusions: []                     # exact declined rows, restrictions or partial approval
```

For approval of a design or prepared action set, record its exact path and SHA-256
digest (and the containing case/decision ID). A digest identifies bytes; it does not
prove Ben approved them. Keep his actual source instruction and exclusions, and verify
the digest still matches before acting. For a general question, the target can be the
project and artifact/version can be null. Never invent a source reference or digest.
If the selected target/version cannot be established, preserve the question as unresolved;
do not capture a bare “Implement” as an actionable approval for a guessed version.

Use `--via session --from ben` for Ben's actual instructions and `--via lead --from
<canonical-lead-id>` for lead-authored requests. `origin` preserves Dot/profile provenance;
it does not add a new engine channel or make a model's recommendation Ben's words.

After capture, verify the stored request's key, author, recipient, exact words and
context. On an uncertain outcome, recover the same key and all original arguments,
including context. Changed context is a new message, not a retry; never recapture under
a fresh key merely because a retry was refused. Inspect the prior request and reconcile.
The engine rejects context/key mismatches and changed context or capture arguments on
a context-bearing retry. Context is source evidence for the receiving lead, not a new
authority or permission to read otherwise ungranted files.
