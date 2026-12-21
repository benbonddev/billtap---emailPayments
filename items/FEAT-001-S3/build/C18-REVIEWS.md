# C18 implementation review accounting

Continue the review allowances reconciled in fix-C18/BUDGET.md. The design review and implementation counters are separate. The kit review is dispatched through the coordinator under the build fallback.

- Repair 1 closed, 1/14 at 37088fa.
- Repair 2 round 1 at d9f8ca0 led to adjudication and amendment. Review 2/14 is assigned on this candidate, with an independent reviewer and no comparison materials. The review and disposition are due.
- Repairs 3 and 4 have used zero of 14 each.
- Integrated repair review pending. Outer S3 remains pending after 18 of 31 cycles.

- S2 review 2 returned on 1e2e58c5121b3f3ef80e67114d3b14fa1adac86a. See C18-S2-REVIEW-2.md. Developer disposition and gate decision pending.

- Repair 2 cleared at 1e2e58c5121b3f3ef80e67114d3b14fa1adac86a. Review 2/14 and the developer's disposition are in C18-S2-REVIEW-2.md and C18-S2-DISPOSITION-2.md. The reviewed source and tests are unchanged at closure.

- Repair 3 review 1/14 assigned to the candidate containing this line. Reviewer sees the three changed implementation files through the rendered minimal handoff. Repair 4 has no review yet.

- S3 review 1 returned on b8f1d77cb6c28b68f07880a65f42e2fbe97c5d81. See C18-S3-REVIEW-1.md. Developer disposition and gate decision pending.

- Repair 3 cleared at b8f1d77cb6c28b68f07880a65f42e2fbe97c5d81. Review 1/14 and the developer's disposition are in C18-S3-REVIEW-1.md and C18-S3-DISPOSITION-1.md. The reviewed source and tests are unchanged at closure.

The fresh split investigation distinguishes permitted generic construction from semantic production. Exported applyChanges can append two partial live allocations and a store with the requisite cycles can retain them. No current decide/displace writer was found to originate that split. The numbered refund matches by attempt, anchors on the C7 last-held key and emits no financial changes. Combined balances count each live portion. The amount-only route can depend on the next cycle's window. The developer separately proved this last distinction. See C18-S3-DISPOSITION-1.md. This is not a general assertion that split states are unreachable or that action safety has passed.
