# C18 resource stop after gate 191

**Lifted 2026-12-23** by OWNER-2026-12-23.md, DC-9: re-gates 12, assignments 208.

**NOT READY.** Re-entry 3. No approved design. No source has changed since baa5d7c. The stop is **resource exhausted**: scoped re-gates 8 of 8.

## What was settled since STOP-14

- DC-8 applied: the payment floor is out of C10a. With a later statement stored, no reading order of payment-dated returns changes the money in any run. With none stored, every end state equals the one before the repair.
- One email's return and receipt explain each other past the ordinary end only when BillTap would act on both, each read alone. Impact round c12 and the designer's tests found this wider than gate 185's sender flag.
- Gate 190: a stored decision keeps a related event whole, so replay repeats that test.
- Gate 191: S6's known-failures set is stated exactly. Triage 18 found four further points in it, all folded.
- The designer's earlier sweeps used a poor random generator and their counts were overstated (DIAGNOSIS 51). The counts shown to the owner in DC-8 came from an exhaustive run and stand.

## Counters

| Counter | Used and limit |
| --- | --- |
| Scoped re-gates | **8/8, exhausted** |
| Assignments | 192/196, the stop assessment included |
| Impact rounds | 12/14 |
| Problem research, question set v12 | 1/7 |
| Deep review cycles and returns | 12/22 and 12/40. No closer has run in this re-entry |
| Repair 4 code review | 1/14 |
| Outer S3 review | 18/31 |

## Ready to run after DC-9

1. Gate on APPROACH.md, unless the owner skips it. Then closer C13, freeze.
2. The scenario supplement (four S-77 rows, one S-71 expectation, the new cases): independent writer, blind reviewer, comparison.
3. Build in repair 4, full validation, code review 2/14. Then the integrated review, outer cycle 19 and verification.

`../evidence/v12/candidate-no-floor.patch` is the throwaway build the checks ran on.

## Settled without the owner

None in Triage 18.

## Assessment 192

Verbatim in SCOPE.md, Triage 18. It ran on opus by the owner's instruction, the designer's model: architect-independence same-model.

## DC-9: More design reviews for repair 4, and what the late-return fix involves

The re-gates are spent, 8 of 8, and 192 of 196 assignments. Repair 4's design is folded and its mechanism has no known defect: gate 191 found none, and the stop assessment asks for nothing to be added or dropped. Gate 191 returned it for one sentence about what the storage layer (S6) must supply. That sentence is corrected. The method needs one more gate before the closing review.

- **Raise the limits (recommended).** Re-gates 8 to 12, assignments 196 to 208. Planned use is one gate and one closing review; the rest is margin, so that another small correction does not stop the run again. No other limit changes.
- **Skip the extra gate.** Go straight to the closing review, with assignments raised the same way. Faster, and the closing review reads the whole design. The last three gates each found a real mistake.

**Correction for the owner about X42.** The recheck was described as the way to the right balance in every reading order. Tried on a throwaway build, it fixes two of the five late cases. The example with $200 owed is not one of them. X42 also has to change how the watch window reads other payments, and add back a payment known only as evidence. It is still the next piece and still required before release, and is accepted on results. It is a larger piece of work than the owner was told.

X43's worst form is a P1 of the same family (a late copy of a recorded payment's receipt can silence that payment's late return). The design proposes it with X42, before release. DC-8 named only X42.
