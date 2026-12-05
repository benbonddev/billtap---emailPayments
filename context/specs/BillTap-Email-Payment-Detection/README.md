# BillTap — Email Payment Detection design package

Draft v2.13 · Nov 28, 2026

Start with the Overview. It covers vision, goals, principles, both diagrams and phasing, and it links to the detailed doc for each part. Each rule lives in exactly one doc, stated as it stands now.

| File | What it owns |
| --- | --- |
| [00-Overview.md](00-Overview.md) | The big picture, metrics, phasing, open questions |
| [01-Experience.md](01-Experience.md) | Flows A–H and every word the user sees |
| [02-Detection-and-trust.md](02-Detection-and-trust.md) | Engine, bindings, biller directory, sync, signature verification, role rules, extraction |
| [03-Decisions-and-scheduling.md](03-Decisions-and-scheduling.md) | Outcomes, matching, cycles, autopay settlement, watch period, scheduling, effects on the rest of BillTap |
| [04-Data-privacy-and-compliance.md](04-Data-privacy-and-compliance.md) | Mail connection, data model, Google verification and beta sign-in, the residency decision, security and user controls |
| [05-Testing-and-scenarios.md](05-Testing-and-scenarios.md) | Test layers, fixtures and conformance, contract and device tests, checks after every step, accuracy sets, the catalog as data, must-not cases, acceptance criteria |
| [06-Contracts-and-ownership.md](06-Contracts-and-ownership.md) | Component owners, contracts, mailbox error kinds, identity and time, starting limits |
| [07-BillTap-App-Integration.md](07-BillTap-App-Integration.md) | Work item: BillTap's enhancements, host contract, acceptance exercises and build order. Unlike 00–06, it names BillTap's files and code |
| images/ | The two Overview diagrams: bill lifecycle and on-device architecture |

The live versions are Claude docs in the "Email Payment Detection design" folder. These files are exports of those docs as of Nov 28, 2026; links between docs point to the files in this folder.
