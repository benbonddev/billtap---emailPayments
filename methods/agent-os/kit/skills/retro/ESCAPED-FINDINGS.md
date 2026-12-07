# Escaped findings

An **escaped finding** is a problem the user caught and handed to the agent after the agent's own work and review stages had passed it, often from a review the user ran themselves. It is the strongest evidence a session holds: the environment let a real defect through. Trace each escape back through the stages it got past, then name the environment change that would have stopped it.

Write each trace as a **blameless postmortem**: a causal account of instructions, scope, hand-offs and checks, the way an incident review reads.

## Steps

1. List every finding the user shared for the agent to address, each with the message that delivered it. Done when every finding has a transcript anchor.

2. Confirm each one held up: the agent fixed it, or showed it was wrong. A finding the agent correctly rejected is not an escape; drop it.

3. For each escape, answer the questions below for every stage it passed, since an escape usually gets past more than one. Answer from the record (the main session plus any subagent and reviewer transcripts), quoting the moment. Where the record cannot answer, write _unknown_ and note what was missing from the record: that gap is an **Information access** finding.

4. Map each cause to a fix from the retro categories (a skill or playbook edit, an automated check, a reviewer standard, a hand-off change). A cause shared by several escapes outranks one seen once.

## Questions by stage

- **Skill or instructions**: did the skill, playbook or prompt in charge cover this class of problem? Was its guidance too thin or ambiguous to act on, or did it scope the work so the problem fell outside?
- **Scope**: did the user's request, a plan, or a parent agent draw a boundary that excluded it?
- **Plan or design**: did the plan the agent built from miss it, or rule it out?
- **Follow-through**: was it inside scope and still missed? Look for a skipped step, one instance fixed while its siblings stayed, "done" claimed without verifying, a test reported that never ran. Ask the same of the fix made after the user shared the finding: did it fix the class, or only the cited line?
- **Internal review**: did a review stage run on this code at all, and when? What did the reviewer receive? Did the main agent steer it: telling it what to look for or how to review, pre-judging the change as safe, narrowing its file set, withholding the plan or context it needed? Did the reviewer share the implementer's context or conclusions, and inherit the same blind spot?
- **Reported then dropped**: did a reviewer or check report it, and the main agent dismiss it, call it out of scope, defer it, downgrade it, or acknowledge it and never fix it? Quote the reasoning given, and judge whether that reasoning held.
- **Unreachable**: could no stage have caught it with what it had (a device, a runtime log, production data, a decision only the user held)?

## Output

Per escape: the finding, each stage it got past with the quoted evidence, and the proposed fix. Present these with the other candidates, ordered by severity.
