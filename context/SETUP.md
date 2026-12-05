# Setup provenance and readiness

- Purpose: new feature development for email payments detection.
- Setup skill: `os-setup-module`, agent-os `7956a2931a082567eda67bb1bea927310bc1b834` (main when inspected).
- Supplied archive: `BillTap-Email-Payment-Detection-v2.13.zip`.
- Archive SHA-256: `455b5b041586096b97bfb72eb9ec3af982ef154171879c916da12a53cfaaa5b3`.
- All 11 extracted files (9 Markdown, 2 PNG) are preserved byte for byte under `context/specs/BillTap-Email-Payment-Detection/`.
- The ZIP container is excluded under checkpoint policy; no extracted files were excluded.
- No implementation, package manifest, executable tests or live-mail corpus were supplied.
- The clean agent-os checkout is an exact sparse checkout of the pinned Git objects retrieved through the authenticated GitHub connection because direct Git cloning of the private repository had no terminal credential. Every restored blob, tree and signed commit was checked against its Git object hash. The lock remains `mode: checkout` at the original upstream commit; no agent-os file was changed.
- Initial GitHub publication uses the transport exception documented in `STANDING.md`; the complete supplied-only baseline remains separate from the setup.

## Defaults and work left to feature design

- `src` is a provisional source root for a new module, not supplied source.
- `validation: []`: the designer chooses actual commands with the toolchain; no executable validation command is claimed yet.
- `handback: null`: the designer chooses the module handback format within this repository; modifying BillTap is deferred.
- Both ChatGPT and Claude role files and all three workspace profiles are present. The first item is feature work; the pinned default feature method is `design-plan-next`.
- The first runbook is `module-coordinator-feature` on `FEAT-001`. Setup leaves it queued.

These are honest setup facts. They do not prevent a new feature stage from being designed from the supplied specs. They must be resolved at the design/build/landing gate that needs them.
