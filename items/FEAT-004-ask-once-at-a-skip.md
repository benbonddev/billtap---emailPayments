---
id: FEAT-004-ask-once-at-a-skip
type: feature
title: When the user skips a month, ask once whether it was paid some other way
state: queued
groups: []
found_by: owner
parent: null
---

## Request

The owner, 2026-12-30 (DC-22, D-022), with limit 10: "I support the proposed future enhancement of asking the user once, when skipping a month, whether that month was paid another way. Record this as future feature work."

Limit 10: an older month was never paid, and no email said so. The user skips it. The biller uses the next month's payment for it, and that month reads paid. One question at the skip tells BillTap what no email does, and spares a question about each later month.

Belongs to S6 (cards and what the user does in BillTap). A "no" counts as the biller's word that the month is owed (C12, rule 14).
