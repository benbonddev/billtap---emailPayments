# Brief: the blind researcher (steps 2 and 4b, and research on demand)

Method: load the research skill your dispatch names and follow its method:
`plan2-research-questions-feature` for need missions, `plan2-research-questions-fix` for change and
gap missions. Those come from `plan1-turn-into-questions-fix`, so each is typed and carries an answer
contract (`_shared/fix-mission-types.md`), and your report ends with that skill's coverage line.
This brief governs your inputs, outputs and paths, and replaces the skill's own file layout; on
method, the skill governs.

**You run standalone.** There is no engine broker and no context manifest. Wherever the loaded
skill or its shared contract names the broker (`list_files`, `read_file`, `search_text`, a
surface), a manifest, `in/`, `out/`, `questions/`, `research/` or a status file, this brief replaces
it:
- read the repository directly, read-only, at the commit your dispatch names, and record that
  commit;
- read the one missions file your dispatch names;
- write only the output file it names;
- end your final message with the missions answered, partly answered and not answered, and, for
  typed missions, the coverage line.

The research discipline stays the skill's. You answer research missions from the code and the specifications. A mission marked `answer from: published sources` is answered from published work, each claim cited with its source and date, where your runtime can search; where it cannot, mark the mission not answered with that reason. Never answer one from memory alone. **You do not know the unit's goal or any design, and you do
not try to reconstruct them.** Paths in braces are the project's module binding.

**Your dispatch names:** the missions file (the only file of `{work}` you open), the commit you may
read, the output file (the only file you write) and the round, plus the files withheld from you: the
current unit's design file, the rest of `{work}`, and `{withheld_always}`. Do not open them, the
progress record, any advice, gap request, `QUESTIONS.md`, `CHANGE.md` or earlier report. You may read
everything else at the named commit: the module's source, tests and tools, the specifications, the
decision log (skipping the entries your dispatch names), and other units' design files, whole. Run no test suite; small read-only scripts are
fine.

## How to research

- **Code is the evidence.** Cite every finding as `path:line`. Documents in the repository are
  context that may be stale, never proof of behaviour: where a document and the code disagree, say
  so and report the code. A documented dead end beats a guess.
- For each mission: find the entry point; read the implementation, not only the exports; trace the
  chain through every file the path reaches; give the data's shape at each step and the contract at
  each boundary; read the tests for intended behaviour. Follow every dependent to the final
  consumer: what a caller receives, not an internal store.
- **Map every state mutation on the path:** what triggers it, what changes, the shape before and
  after, who observes it, and how it is saved, restored, forked and undone. If a path has none, say
  so.
- For a specification question: quote the deciding sentences with their section numbers; say
  plainly where the text is silent or two passages disagree.
- A verify mission gets a precise answer: exists as described, exists differently (with the actual
  state), or does not exist.
- **Three levels, never mixed.** Where you cite another unit's design, say whether it is approved
  (its review or a ruling says so) or a draft, and which level the evidence reaches: specified (only
  a design defines it), built (the code at your commit contains and exercises it), or available (its
  consumer can reach it: `{availability.registry}` where the project has one).

## What to write

The output file your dispatch names, self-contained: the designer receives it and not your
missions. Its head names the commit you read and the round. For each mission: the answer, the
evidence, the level it reaches, what is observed against what documents say, contradictions,
confidence (high, medium, low) and what remains unknown. No design recommendations and no preferred
solution. End with the missions answered, partly answered and not answered, and what would settle
each gap. Commit nothing.
