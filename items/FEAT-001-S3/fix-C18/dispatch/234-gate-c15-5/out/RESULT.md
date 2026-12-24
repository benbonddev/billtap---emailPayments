# Result: dispatch 234-gate-c15-5

- Verdict: **incomplete** (status `needs-decision`), in `05_GATE.md`.
- Scope judged: "Delta for this gate" only, against `/home/claude/ep-c12` at 9a63d7d.
- Missing element 1: a payment dated on its own statement's date is still owed again after another payment covers it.
  $100 against $0 before the repair, in both reading orders. This is the MN-04 defect the delta is meant to remove.
- Missing element 2: a past-due notice read late can turn a bill the user was told is paid into one that owes, under an
  `ignore` decision with no effect or card. Both earlier revisions raised a high-priority event.
- Method: ran f91b06b, 9a63d7d and my own build of the rule, in copies under `/tmp/g234`.
- Not covered: the order over statements, `redate` and moves were read, not built. The designer's patch, tests and run
  counts were withheld, so those counts are unverified.
- Registered roots and Git state untouched. No other files written outside `/tmp`. No agents dispatched.
