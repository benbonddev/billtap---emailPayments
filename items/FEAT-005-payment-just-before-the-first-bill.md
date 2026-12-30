---
id: FEAT-005-payment-just-before-the-first-bill
type: feature
title: Tell whether a payment just before the first bill is already counted in it
state: queued
groups: []
found_by: owner
parent: null
evaluate_before: release
---

## Request

The owner, 2026-12-30 (DC-22, D-022), on limit 9: "Accepted for implementation. Retain this for evaluation before release, particularly for variable bills and payments that may already be reflected in the first statement. Consider improving this behavior incrementally when additional evidence or a better decision mechanism becomes available."

Limit 9: a payment in the five days before the first bill that BillTap reads, or on its day, is taken as made for that bill. Where the biller had counted it already, the bill reads paid with money owed. To ask instead asks everyone whose autopay runs just before the bill, every month.

To evaluate: how often it happens on bills whose price varies; whether the biller's receipt, or the bill's own "previous balance" and "payments received" lines, tell the two apart.
