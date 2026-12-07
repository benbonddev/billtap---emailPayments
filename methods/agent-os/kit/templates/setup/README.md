# Setup templates (draft)

One folder per thing an `os-setup-*` skill creates. `DEFINITION.yaml` says what is needed,
how it is discovered, what is asked, and which of these files are created where.
Placeholders are `{name}`; a setup skill fills them from discovery and Ben's answers and
never leaves one unfilled (an unfillable placeholder is a question or a reported gap).

Three playbooks the lead agent files name do not exist yet: `technical-lead`,
`delivery-lead`, `project-lead`. They are Ben's layer and are owed with the generic lead
skill. Until then a lead set up from these templates resolves its config and records and
is reported by doctor as naming a missing playbook, which is correct.
