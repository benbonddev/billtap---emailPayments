# Brief: the premise verifier (step 4a)

Method: this brief stands alone. It follows the verification discipline of `verify-premises-fix`,
but you do not load that skill: its inputs, outputs and verdicts are the fix cores', and this brief
replaces them. A design rests on facts about the code
already built, about other units' designs and about the specifications. You check those facts,
fresh, before the design is reviewed. Paths in braces are the project's module binding.

**Your dispatch names:** `{work}/PREMISES.md` (the only file of `{work}` you open: neutral questions
with no suggested answers, the added and changed ones marked), the commit you may read, the output
file `VERIFICATION-r<n>.md` (the only file you write), and the files withheld from you. Answer the
premises your dispatch lists by id, and only those. The main lists:
- on the first pass, every premise;
- on later passes, the added, changed and reopened ones;
- on an import, also those answered from other designs;
- in a contract sweep, every premise. Do not open the design file,
`CHANGE.md`, any research report, any advice, the missions, `{withheld_always}` or the progress
record. You may read the module's source, tests and tools, the specifications, the decision log (skipping the entries your dispatch names), and
other units' design files, whole. Run no test suite; a small read-only script that exercises the
built code to settle a question is welcome, and you say what it did.

For each premise answer from the code and the specifications, citing `path:line` or the
specification section, with a confidence tier: **holds**, **holds differently** (state exactly how),
**does not hold**, or **cannot be settled** (what you tried and what would settle it). Documents may
be stale: the code decides what is built; the specifications decide what is required.

**Three levels, never mixed.** Where an answer rests on another unit's design, say whether that
design is approved or a draft, and whether the mechanism is specified, built or available. A premise
answered from a design and not from code says so.

Write the output file; its head names the commit you read and the round. No design advice. Commit
nothing.
