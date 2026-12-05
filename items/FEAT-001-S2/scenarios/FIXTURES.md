# Shared fixtures for the FEAT-001-S2 scenarios

Written by the scenario-writer from the handoff (C2, C3, C3a) and 04 only; no code was read. Every scenario's
inputs file names the fixtures it uses and any deltas. Record kinds are written as a label before the
literal (`PaymentAttempt pa-1 {...}`) because the handoff does not say how a record carries its kind
(open point O-12). Optional fields not shown are absent (never `undefined`, never `null` unless shown).
Instants are canonical (`YYYY-MM-DDTHH:MM:SS.sssZ`), money is whole cents, civil dates are `YYYY-MM-DD`.
Decision IDs and digests are opaque literal strings the store compares for equality; none is computed
(the handoff does not say whether the store validates their format; the scenarios assume it does not, and list this under O-13).

## Standing assumptions (each is an open point; see INDEX)

- **A1 (O-1)** A bill the store has never written has `emailRevision` 0, and an expectation
  `{billId, emailRevision: 0}` is satisfied for it.
- **A2 (O-2)** In one commit a touched bill's `emailRevision` rises by exactly 1, however many of its
  records changed in that commit. Pinned assertions use only commits with one changed record per bill, where
  every reading of C3a agrees; the exact numbers that follow a multi-record seed commit are given under A1+A2
  and marked "(A)" and every pinned assertion is also stated as a delta.
- **A3 (O-4, O-5)** The store, not the writer, sets `emailRevision`, `cycleRevision` and a `PaymentAttempt`'s
  own `revision`; a writer puts the record carrying the value it read. After the seed commit a scenario
  reads the actual values and calls them `r1, r2, r3` (bill email revisions), `cO11, cO12, cO13, cO21, cO31`
  (cycle revisions of the occurrences below) and `ra1, ra2` (attempt revisions of `pa-1`, `pa-2`). The pinned
  statements are deltas from these. Under A1+A2, `r1 = r2 = r3 = 1` (A).
- **A4 (O-20)** Scenarios run on `MemoryEmailStore` built with a no-op finalizer; `planRevision`, `planDigest`
  and card stamps are never asserted (they belong to the module's finalizer, C3 "Finalizer", built later).

## Records

```
EmailAccount acc-1 { id:'acc-1', provider:'gmail', emailAddress:'pat@example.com',
  recipientSet:['pat@example.com'], tokenRef:'tok-1', status:'active',
  connectedAt:'2026-12-01T09:00:00.000Z', generation:3, homeTimeZone:'America/New_York' }
EmailAccount acc-2 { id:'acc-2', provider:'gmail', emailAddress:'sam@example.com',
  recipientSet:['sam@example.com'], tokenRef:'tok-2', status:'active',
  connectedAt:'2026-12-01T09:05:00.000Z', generation:1, homeTimeZone:'America/Chicago' }

BillEmailBinding bind-1 { id:'bind-1', billId:'B1', accountId:'acc-1', revision:1, kind:'biller',
  senderDomain:'power.example', signingDomains:['power.example'], subjectPatterns:[], ignoreSubjects:[],
  positionCandidates:[], statementSeen:false, probation:false, boundBy:'user', autoLevel:'ask',
  assumeAutopay:false, rangeIsWholeBill:false, demotedCyclesLeft:0, consecutiveMisses:0, status:'active',
  offers:{ assumeAutopay:'unoffered', usualRange:'unoffered' } }
BillEmailBinding bind-2 = bind-1 with id:'bind-2', billId:'B2', senderDomain:'water.example', signingDomains:['water.example']
BillEmailBinding bind-3 = bind-1 with id:'bind-3', billId:'B3', accountId:'acc-2', senderDomain:'gas.example', signingDomains:['gas.example']

CycleState cs-O11 { occurrence:'occ-B1-1', billId:'B1', dueDate:'2026-12-10', closedRedacted:false,
  cycleRevision:0, planRevision:0, planDigest:'' }
CycleState cs-O12 = cs-O11 with occurrence:'occ-B1-2', dueDate:'2027-01-10'
CycleState cs-O13 = cs-O11 with occurrence:'occ-B1-3', dueDate:'2026-11-10', closedBy:'skipped'   // the one closed occurrence
CycleState cs-O21 = cs-O11 with occurrence:'occ-B2-1', billId:'B2', dueDate:'2026-12-12'
CycleState cs-O31 = cs-O11 with occurrence:'occ-B3-1', billId:'B3', dueDate:'2026-12-15'

PaymentAttempt pa-1 { id:'pa-1', billId:'B1', revision:0, bindingRevision:1, amountCents:7500,
  effectiveDate:'2026-12-03', source:'reported', lifecycle:'accepted', evidenceIds:['ev-1'] }
PaymentAttempt pa-2 { id:'pa-2', billId:'B1', revision:0, bindingRevision:1, amountCents:2500,
  effectiveDate:'2026-12-04', source:'reported', lifecycle:'accepted', evidenceIds:[] }
PaymentAttempt pa-3 { id:'pa-3', billId:'B1', revision:0, bindingRevision:1, amountCents:1000,
  effectiveDate:'2026-12-06', source:'scheduled', lifecycle:'scheduled', evidenceIds:[] }   // never seeded; scenarios that use it add it
Allocation al-1 { id:'al-1', billId:'B1', attemptId:'pa-1', occurrence:'occ-B1-1', amountCents:7500 }   // live
Allocation al-2 { id:'al-2', billId:'B1', attemptId:'pa-2', occurrence:'occ-B1-2', amountCents:2500 }   // live
```

## SEED-1 (operation 0 of most scenarios)

One `transact`: `expected = { bills: [ {B1,0}, {B2,0}, {B3,0} ] }` (A1), `identities = []`, `fn` puts, in this
order: `acc-1, acc-2, bind-1, bind-2, bind-3, cs-O11, cs-O12, cs-O13, cs-O21, cs-O31, pa-1, pa-2, al-1, al-2`.
Result must be `committed`. After it the scenario reads `r1, r2, r3, cO11..cO31, ra1, ra2` (A3) and uses those.
The seed's exact figures under A1+A2: `r1 = r2 = r3 = 1` (A).

Occurrence map after SEED-1: bill B1 has open occurrences `occ-B1-1`, `occ-B1-2` and one closed
`occ-B1-3`; B2 has `occ-B2-1`; B3 (on account `acc-2`) has `occ-B3-1`. Account `acc-1` carries B1 and B2
(through `bind-1`, `bind-2`); `acc-2` carries B3. Attempt `pa-1` is allocated (live) to `occ-B1-1` only,
`pa-2` to `occ-B1-2` only.

## Other records used by named scenarios

```
FreshnessStamp fs-1 { id:'fs-1', sequence:7, activeVersion:12, fileDigest:'fd-1', issuedAt:'2026-12-04T00:00:00.000Z',
  autoOn:true, minimumAppVersion:'1.0.0', signature:'sig-1', fetchedAt:'2026-12-04T00:01:00.000Z' }
FreshnessStamp fs-2 = fs-1 with id:'fs-2', sequence:8, fileDigest:'fd-2', signature:'sig-2'
DirectoryVersion dv-1 { id:'dv-1', version:5, digest:'dd-1', signature:'dsig-1', installedAt:'2026-12-02T00:00:00.000Z',
  source:'bundled', complete:true, templateDigests:[], closuresAdded:[], closuresRemoved:[] }
DirectoryVersion dv-2 = dv-1 with id:'dv-2', version:6, digest:'dd-2', source:'downloaded'
PageCheckpoint pc-1 { id:'pc-1', accountId:'acc-1', generation:3, searchKey:'sk-1', messageIds:[], savedAt:'2026-12-05T08:00:00.000Z' }
PageCheckpoint pc-2 = pc-1 with id:'pc-2', searchKey:'sk-2'      // a probe: a non-bill record whose presence shows a fn ran and committed
Decision dec-N { id:'dec-N', subject:{kind:'claim', eventKey:'0:received', observationId:'obs-N'}, revision:1,
  ruleId:'rule-test', rulesVersion:'rules-test-1', current:true, candidates:[], outcome:'ask', result:'asked',
  reasons:[], inputs:<placeholder; shape open, O-13>, contentDigest:'<g-N>', decidedAt:'2026-12-05T12:00:00.000Z' }
```

`Decision dec-N` stands for dec-1, dec-2, ... with `observationId` `obs-1`, ... and digest literals given by
each scenario. Its `outcome:'ask'`, `result:'asked'` make it a Decision that only asks; a scenario that needs
a money-changing one says `outcome:'auto'`, `result:'applied'`.
