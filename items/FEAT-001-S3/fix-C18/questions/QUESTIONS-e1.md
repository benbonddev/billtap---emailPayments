# Round e1 coverage

The three questions in `in/GAPS.md` are this round's assignment. The original review's observations, probes, proposed fixes and gate rulings in `in/SOURCE.md` supply historical context. The gaps do not report a new reproduction or direct a repair. The current engine for code questions is the item branch through Slices 1 and 2 at `7fede55`. The three design copies remain historical references at the revision given in `CONTEXT.md`.

| Requirement or case from the gap | Missions |
|---|---|
| G1 “every code path in `src/engine`” that reads without naming the meaning or takes another meaning when none of the named meanings is present, including `Claim.amounts`, `ClaimView`, `anyAmount`, `claimAmount` and equivalents | M01 |
| Claim kinds, callers and the conditions under which each reaches the read | M01, M02 |
| Compared amount, record, proposal, payment creation/allocation/rescheduling/ending, reminder hold/ending, displayed card, chosen outcome or rule | M02 |
| Scheduled notice with `due` and `balance`, in both orders | M02 |
| Credit with `balance` and `paid`, in both orders | M02 |
| Failure with `due` and `balance`, in both orders | M02 |
| For every applicable path, two or more other meanings, and no amount at all | M01, M02 |
| Probe what reading leaves unsettled and “say which answers are observed and which are read” | M02 |
| G2 extraction rules, field-meaning rules and per-kind field lists across specs and fixed design references | M03 |
| Amount named by each of 03's scheduled notices, “Enough money” and holds, receipts and the Auto row, failures, returns and cancellations, credits, statements, past-due notices and cards | M03 |
| Missing named meaning, including whether text says ask, skip, use another meaning or something else; quotations, file/line and silence | M03 |
| G3 “every array, at any depth” written by `contextOf` or other recorded-input or replay-data writers, and whether order is sorted or supplied | M04 |
| Every engine, replay, store, records and codec reader, including whole-decision/input digests and comparisons, and its dependence on order | M05 |

**Claims under test.** G1 names `anyAmount` and the last step of `claimAmount` as possible examples of selection. Whether they select another meaning, which branches can reach them and whether their behavior generalizes remain research questions. G2 asks what behavior the texts actually specify. G3 asks which writers preserve or establish order and which readers observe it. The gaps propose no remedy.

**What must stay true.** Keep a written requirement distinct from an implementation observation. Keep a selected field's value and meaning distinct from its effect on the final outcome. Keep array field order, serialized bytes, comparison results and replay behavior distinct. Cite the source at its designated revision.

**Strength of guarantee.** A case exhibiting identical results after reordering supports that case alone. A class-wide statement about selection or order requires enumeration or a source invariant, with any ties and exceptions. Silence about missing meanings establishes no required fallback.

**Product questions.** None raised by this fact-finding round. Record any silence for the designer without choosing product behavior.
