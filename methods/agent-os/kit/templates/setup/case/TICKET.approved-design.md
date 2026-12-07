---
hazard_tier: {hazard_tier}
area: {area}
board: {board}
agent: {agent}
repository: {repository}         # only in a project that spans repositories: one the project lists; omit otherwise
agreement: implement-approved-design
source: approved-design
approved_design: {origin_path_or_case}     # where the design came from: a path, or a designer case id
approved_design_digest: {sha256_of_the_design_bytes}
approved_by: ben
approved_at: {date}
set_up_by: os-setup-case
---
{the_approved_DESIGN_md_verbatim}
<!-- The body above is the approved design, byte for byte. The engine serves this whole file as SOURCE_TICKET.md to every
     stage, so no model copies the design. Editing this file after the case exists parks the case as source-changed:
     a changed design is a new approval. -->
