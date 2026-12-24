# Repair 4 review 3/14: disposition

| Finding | Ruling | What follows |
| --- | --- | --- |
| F1, P1 | The design holds (C18-S4-ADJ-4.md). The result is f91b06b's and baa5d7c's; only the unreleased form at 2c2174b differed, by hiding a genuine receipt (closing review C22) | X43, ninth and tenth forms, P1, required before release (DC-10). No production change |
| F2, P2 | The design holds (C18-S4-ADJ-4.md). Row "One email that is not a lone pair". The two-receipt example is not a defect | X42 (k), P1, required before release (DC-8). No production change |
| Minor, `toThrow()` loosened | Right | Restored |

Repair 4 review 3/14 **clears** on the src of this commit. Production code is unchanged since f0685cc, the commit reviewed; only `reviewCycle18.test.ts` changed: C10e's row for the user's entry, the restored refusal, and labels. The developer labelled seven X42 rows "changed by this repair", which is right: Residual Risks lists them so.

For the owner's list at S3's close, beside B2: one email with a payment, its return and its retry can show the bill paid with nothing said, as before this repair, until X43 is built.
