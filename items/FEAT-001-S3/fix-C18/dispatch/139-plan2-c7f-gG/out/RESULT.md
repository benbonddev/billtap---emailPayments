verdict: complete

G-F1: a supported decide batch caches A/revision2 but resolves the later credit state freshly to single B/revision2; replay selects B without fallback.
G-F2: live output reaches placeholder fallback for a delayed primary returned claim, a delayed primary statement, and a later past_due claim. The primary returned replays as alert/R6.open.alert instead of ignore/R6.already_ended; the statement preserves public rule/facts with internal occurrence empty string; past_due becomes owner none and ignore/R6.no_owner instead of alert/R6.open.alert.

Four instrumented witness tests passed (14 proposals, direct and JSON-decoded observation for each); four focal tests passed again against restored unmodified replay source. No deployment store was observed. No application source or Git state changed.
