verdict: partial

Read pinned application revision `7fede5571de0c24d696acc5c96f7fd839d2dc526`. Isolation: procedural. No registered source root was changed; no runtime or external/deployment access was used.

F01: partial / external producer trail cold. Local input shapes, uniqueness limits, direct-owner/decide/apply preprocessing and returned-state transitions are cited; the application producer is absent from the permitted source inventory.

F02: partial / external identity producer trail cold. Local proposal/context/replay/codec/identity-consumer paths are cited. Actual production digest inputs, proposal persistence and persisted-ID renaming remain unresolved.

F03: deployment precondition unmet. No deployed records were observed; schema-accepted and local code-producible shapes are explicitly separated from deployment facts.

Further work: F01 requires an authorized external application producer implementation.
Further work: F02 requires an authorized Decision writer/identity/ID-mapping implementation and its retry/replay consumers.
Further work: F03 applies only with authorized deployed-store records and writer-version metadata.
