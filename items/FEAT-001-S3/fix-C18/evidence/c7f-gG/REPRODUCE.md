# Reproduction record

Pinned application revision: 7fede5571de0c24d696acc5c96f7fd839d2dc526.

A disposable `out/disposable/` contained copies of the permitted src/, context/, scripts/ and package/config files. Registered source roots were never edited. The copy has been removed; only evidence artifacts remain.

1. `npm ci` in the disposable directory installed enough dependencies to run the probes but remained active; it was interrupted with exit 130. No completed install or typecheck is claimed.
2. Apply `INSTRUMENTATION.patch` only to the disposable src/engine/replay.ts. It records fallback entry and captures the existing proposal before public projection. Put PROBES.test.ts at disposable/src/engine/__tests__/dispatch139.test.ts.
3. The executed command was `npx jest src/engine/__tests__/dispatch139.test.ts --runInBand > ../PROBE-OUTPUT.txt 2>&1`. Four tests passed. PROBE-SUMMARY.txt condenses the original output; EVIDENCE.json contains its complete JSON inputs, live proposals, fresh candidates/resolutions and direct/decoded replay records. `decoded: true` in summary tuples means input nonnull; the tuple order is mode, input nonnull, fallback, public rule, internal owner, error.
4. Restore disposable src/engine/replay.ts byte-for-byte from the pinned source. Put PUBLIC-PROBES.test.ts at disposable/src/engine/__tests__/dispatch139public.test.ts. Keep EVIDENCE.json immediately beside disposable/ so the test relative require resolves.
5. The executed command was `npx jest src/engine/__tests__/dispatch139public.test.ts --runInBand > ../PUBLIC-PROBE-OUTPUT.txt 2>&1`. Four tests passed against unmodified replay. Each asserts the literal live and replayed focal rules, successful decode, and direct/decoded equality.

The test kit's fixture imports register an afterEach, but these probes call decide directly and do not queue decisions through fixture run(); there is no claim that existing fixtures certify these new cases. The explicit assertions and retained observations establish the stated branches.

No input contexts are rewritten before replay. The literals seed normalized engine states; these checks establish supported engine-call reachability, not deployed issuance or host/user reachability from a blank installation.
