# Fix mission types

<!-- kit/skills/_shared/ · v0.1.1 · The mission writer (plan1-turn-into-questions-fix)
     picks types from here; the researcher (plan2-research-questions-fix) answers each
     type's contract. One source for both, so the question asked and the answer owed
     cannot drift apart. -->

Each type is a discovery method. Each one finds what the others structurally miss, so
a mission set built from one type alone leaves predictable holes. Every answer ends
with a **coverage line**: the directories, globs, searches, registrations and history
actually read. A report without one has unknown reach.

| Type | Use when | Directive shape | The researcher returns |
|---|---|---|---|
| **A · path trace** | a behavior has to be understood end to end | Trace how `<input>` becomes `<observation>`, from `<entry>` to the final consumer, recording state, contracts, errors and tests on the way. | the path in order with `path:line` · every state change (trigger, before → after, who observes it) · branches, defaults and fallbacks · the tests that pin it |
| **B · contract** | something must satisfy or rely on an exact shape | Document the exact shape of `<type / API / record / event>` and every place it is produced and checked. | every field with optionality and meaning · producers · validators · version and serialization rules · anything that differs from what a reader would expect |
| **C · assumption** | the source asserts something exists or behaves a certain way | Establish whether `<thing>` exists as stated, and its actual state. | exists as stated / exists differently (how) / does not exist, with evidence · related assumptions bundled |
| **D · outcome writers** | an outcome a user or subscriber sees can be changed in more than one way | For `<outcome>` of one `<identity>` (an occurrence, account, payment intent or revision, not a row), find every operation that can change it, whatever record, queue or path it writes, with the entry points that start each. | each operation and every record kind it writes for that identity · its entry points · how operations order relative to each other where the consumer observes the outcome |
| **E · resource holders** | something must acquire a shared resource without waiting, within a bound, or exclusively | From every place the runtime starts or keeps work alive (launch, default and mounted screens, resume, background and scheduled tasks, request, queue, notification and push handlers, migrations, reset), find what acquires `<resource>` and how long it holds it. | each holder with its entry point · acquire and release points, suspension points · whether it can be live when `<moment>` happens · what waits on it |
| **F · container lifecycle** | a check, guard, migration, cleanup or recovery acts on a whole store, file, table, cache or queue | Walk `<container>` through absent → created (by anything sharing it) → valid → unreadable or older shape → removed (by the app, user or platform) → reset → recreated. | for each state: how it is reached, what every reader of every entry then sees, and the path back to valid |
| **G · already-issued state** | the defect could already have written bad data, or old shapes survive | Establish which shapes of `<record / token / checkpoint>` exist in stores today, which writer versions produced each (read history), and what the next operations do with each. | each shape with its producer and era · for each shape, whether it is **observed** in a store the researcher can read, or only **producible** by the code (the repositories cannot show what users or deployed devices hold) · which shapes are distinguishable from valid ones and by what · the next operations (restore, retry, reverse, reconcile, retire) applied to each literal shape |
| **H · producer execution model** | reasoning depends on how far an earlier execution could have got | Establish how `<producer>` executes: its phases, which steps run together, where it can legally stop or be interrupted, and in what order it processes inputs. | phases and their atomicity · legal stopping points · ordering guarantees · capacity limits and what counts against them |
| **I · joint consistency** | a conclusion rests on several retained facts together | Establish the rules relating `<records>` for one `<identity>`: which can come from the same event, which require distinct events, which compete for one identity, position or capacity, and which later operations erase or change them. | the coupling rules with evidence · combinations that cannot coexist in one valid history · histories that remain genuinely indistinguishable |
| **J · other deciders** | some fact is decided or tested in one place and might be decided elsewhere | Find every site that decides `<fact>`, however it is named or represented. | each site with its test · whether the tests agree for every input the contract accepts · representations of the same fact under other names |

**Directions for a proposed change.** In the change preset, every entry of
`CHANGE.md` is examined in five directions. Each direction is a family of types:

| Direction | Asks | Types |
|---|---|---|
| **relies on** | what the change trusts: state, authority, identity, evidence, a helper's guarantee | B, C, I |
| **depends on it** | who reads, transforms, caches, serializes, compares, generates from, shows or acts on the changed result, followed to the final consumer | A, B, J |
| **competes with** | other operations changing the same outcome or needing the same resource | D, E |
| **through time** | interruption, retry, restart, reset, migration, old data | F, G, H |
| **newly possible** | refusals, states, defaults, fallbacks or combinations the change creates, and who now receives them | A, D, F |

**The final consumer** is where behavior becomes visible to its audience: a screen, a
subscriber, an external API, a report. An adapter, view model, cache or stored record
that a later stage reads is a hop, not the end. A trace that stops at a hop is partial.
