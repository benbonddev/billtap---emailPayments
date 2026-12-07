---
hazard_tier: {hazard_tier}
area: {area}                     # absent in a project with no areas
board: {board}                   # present when the area has more than one board
agent: {agent}
repository: {repository}         # only in a project that spans repositories: one the project lists; omit otherwise
agreement: {agreement}
source: {source_kind}            # jira | backlog-ticket | description | failing-tests
source_ref: {source_ref}         # the Jira key, the original path, or "inline"
set_up_by: os-setup-case
---
# {title}

**Filed:** {date}
**Origin:** {origin}

## The issue

{what_is_wrong_or_wanted}

## Evidence

{paths_symbols_commands_or_ticket_text}

## Ship criterion

{observable_done}
<!-- for failing tests: the suites by path, the command that shows them failing today, and "these suites pass" -->

## Out of scope

{non_goals_or_none}
