# Stage flow

A staged run (research, design, plan, plan review, implementation, code review) spends its time and tokens somewhere. The aim is to **shift left**: find the **rework** that a later stage caught and an earlier stage could have prevented, so research and design get it right the first time. This runs on successful sessions too; a run that passed can still have paid for its design twice.

The stages may span several sessions, subagents, or a case folder of stage reports. Read each one the run produced.

## Steps

1. Lay out the run's timeline: each stage, its share of wall time and tokens, and its cycle count for review stages. Take time from message timestamps and tokens from the log's usage records; where the record has neither, estimate from turns and tool calls and say so. Done when every stage has a row.

2. Name where the cost concentrated and why: a stage that was long because the work was hard is different from one that was long because it was redoing an earlier stage.

3. Assess plan review as a whole, not cycle by cycle. Up to three cycles is normal; at four or more, find where the struggle came from. Sort what it caught overall into:
   - **Research gaps**: facts about the codebase, data, or platform that research never established.
   - **Design gaps**: cases, constraints, or approaches the design never considered, or got wrong.
   - **Plan defects**: the design was sound but the plan was ambiguous, incomplete, or out of order.
   - **Review churn**: findings raised against text that had not changed, new standards appearing in later cycles, or the reviewer widening scope. Churn is the reviewer's cost, not the design's.

4. Assess code review the same way, with the same threshold. Sort its findings into:
   - **Implementation errors**: the plan was right and the code got it wrong.
   - **Incomplete implementation**: planned work left undone or half-done.
   - **Design-rooted**: implemented as designed, and the design was wrong.
   - **Regressions**: the change broke behaviour that worked before.
   - **Pre-existing**: the issue predates the change. Note whether review cycles were spent on it.

5. For each research gap, design gap, and design-rooted finding, ask why the early stage missed it: research never asked the question, asked but read the wrong place, the information was unavailable at that stage, or the stage's skill never asks for this class of thing. Done when each one has a cause quoted from the record, or _unknown_.

## Output

Present this before the other candidates:

- The timeline table from step 1.
- A short overall verdict on plan review and on code review: cycles, what dominated, and the struggle's source where cycles reached four.
- The **shift-left list**: each late catch an early stage should have made, its cause, and the change to the research or design skill, playbook, or hand-off that would front-load it. Shared causes first.
