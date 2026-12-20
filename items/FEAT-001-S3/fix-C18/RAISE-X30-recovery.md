# X30: older-revision past-due scope observation

Source: current coordinator source read, 2026-12-20, application 7fede55; this is a new source observation, not a recovered independent report or reproduced test.

At src/engine/owner.ts:167–187, past_due resolves through resolveStatement without the earlier-revision payment/watch filter used by resolveCorrection at :618–689. At rules.ts:66–68, earlier_sender excludes only roles that are not correction roles; past_due is a correction role. At decide.ts:503–528, the selected past-due cycle's retained balance/counts determine contradiction, with no matching attempt's binding-revision/watch envelope. The written earlier-sender restriction is spec 03's earlier-sender paragraph, also compared in REPORT-recovery-r1-g2.md M05. What scope and owning contract apply to an earlier-revision past-due claim that addresses a later cycle? No repair is proposed in C10 for this path.
