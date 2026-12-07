# Agent OS case dossier reference

This is the complete reference vocabulary for a delivery case. It is not a directory
tree to copy wholesale. `os-case-provision` reads the singleton templates here and
materializes only the initial paths named by `TEMPLATE.yaml`. Later trusted transitions
create review, decision, implementation, evidence, and archive artifacts when needed.

`SOURCE_TICKET.md` is special: a live case receives the exact admitted source bytes, not
the placeholder text in this reference. Repeated artifact families contain example
templates only; their final names are allocated by the owning transition.

Source-specific wrappers such as `os-jira-provision` normalize provenance and call the
same canonical provisioner. They never copy or fork this template.
