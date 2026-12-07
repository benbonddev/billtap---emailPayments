# Authority

The owner's standing mandate for this module. The coordinator reads it at session start and
before each merge to `main`, and at no other time. Anything the owner types into a session
applies at once.

## Default mandate

{mandate} ({set_on})

## Item mandates

None yet.

## Pauses

None. A pause naming items (`- BUG-004: until the audit`) holds those items; one naming none
holds the whole module.

## Deployment facts

What data exists outside the repositories (real users, saved states, issued files) and which
compatibility promises are in force, each in your words with an id and its date, for example
`- DF-01 (2026-12-01): No real users; no saved state exists outside the test fixtures.` A design
that turns on one reads it here and cites it as `(DF-01, 2026-12-01)`; that code could produce a
state does not mean anyone holds it. When a fact changes, give it the new date: every record that
cited the old date is then reassessed before its item merges. When only its wording changes, keep
the date and put the earlier wording on the line below it, indented, as
`was: "<earlier wording>" (until <date>)`.

{deployment_facts}
