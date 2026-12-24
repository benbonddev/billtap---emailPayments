# RESULT: 226-gate-c13-2

- **Verdict:** (d) incomplete. Status `needs-decision`, gate round 2. Full verdict in `05_GATE.md`.
- **Judged:** the section "Delta for this gate" of `in/APPROACH.md`, against `/home/claude/ep-c12` at 9a63d7d.
- **Direction:** right. The rule fixes the example, and all 1,432 built tests pass with it applied.

## What is missing

1. **Blocking: a new reading-order difference.** When October's own statement is read after November's $0.00, `decide.ts:1052-1057` drops its amount, and the new rule needs that amount. A varying bill of $100 paid twice, with one payment returned, owes $0 in three orders and $100 in the other three. As built it owes $100 in all six. With a low BillTap amount it can read $30 owed when $100 is. The delta's claim that its order differences are older is wrong.
   Keeping the late statement's amount, without touching the balance, removed the difference in all 120 cases tried, and the engine tests passed.
2. **To settle in the text: `assumed_from_range`.** The delta treats it as a known amount; D-016 says an estimate leaves the balance standing. It can read $0 owed when $20 is, and no stated limit says so.

## Checks not run

- The delta's own random histories (19,192 and 38,464 runs) were not rerun.
- The full test suite was run with the delta's rule. With the extra condition for item 1, only the `src/engine` tests were run.

Nothing was written outside this `out/` folder, except disposable copies and logs under `/tmp`.
