# Case Ruling — first-class home for a mid-round decision

Authority: a RULING records an operator decision made OUTSIDE a gate — mid-round
(during panel/triage/fold/confirmation), mid-stage, or between stages — where
`apply-decision` cannot fire because no gate is pending. Without a ruling file, a
mid-round decision has no first-class home and survives only inside design prose.
Rulings fix that without touching gate machinery: they are lead-authored dossier
files, like decision cards — never core state, never a cursor move.

## Where

`<case>/decisions/RULING-<seq>-<slug>.md` — `<seq>` two digits from 01, in
decision order. Never edited after writing; a changed mind is a NEW ruling that
names the one it supersedes.

## Shape

```markdown
# RULING-01 — <one-line question>

At: <ISO timestamp> · Stage: <stage id / round id> · Asked by: <worker/lead>

## Question
<the fork, verbatim from the card>

## Ruling
<Ben's answer, verbatim — single word plus card option text is fine>

## Applied
<what the ruling changed: which artifact, which direction; one line per effect>
```

## The reconciliation annex (round registers)

Round artifacts (`reviews/plan/RND-*/…`) are IMMUTABLE once written — but a
DISPOSITIONS.md that says `needs_human_decision: 1` after the decision resolved
misleads every later reader. The annex closes that honestly:

- `reviews/plan/RND-<id>/ANNEX-reconciliation.md` is the ONE permitted post-round
  addition to a round dir. It is append-only, and contains ONLY pointers:
  one line per reconciled item — `<register item> → RULING-<seq> (<resolution>)`.
- No round artifact is ever edited to match; readers of a register learn (in the
  triage skill's output contract and here) to check the annex before trusting a
  register's open counts.
- Nothing else may be added to a closed round dir, ever.

## Who writes what

- The LEAD writes rulings and annex lines (attended flow; they are projections of
  Ben's in-chat answers, re-derivable from the card + reply).
- In unattended flows a mid-stage fork is NOT a ruling — the stage parks
  `needs-decision` and the needs-you ledger carries it; rulings are the attended
  fast path only.
