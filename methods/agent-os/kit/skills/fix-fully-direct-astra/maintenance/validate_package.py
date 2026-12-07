#!/usr/bin/env python3
"""Validate this skill's packaging; never claim to test agent behavior.

Maintainer-only. Requires Python 3 and PyYAML. Reads files and writes JSON to stdout;
never edits the skill, repository, registry, or user configuration.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError:
    print("This optional maintainer check requires PyYAML.", file=sys.stderr)
    raise SystemExit(2)

ROOT = Path(__file__).resolve().parents[1]
EXPECTED_FILES = {
    "SKILL.md", "README.md", "references/investigation.md", "references/recovery.md",
    "fixtures/baseline-v0.3.1-traps.md", "fixtures/v2-cases.md",
    "maintenance/DESIGN-NOTES.md", "maintenance/CHANGELOG.md",
    "maintenance/VALIDATION.md", "maintenance/validate_package.py",
}
PRESERVED_HASHES = {
    "references/recovery.md": "0bbc94887cccef04f6f9f3bd6719d87a0c3a7f31badf6ef4dd54721047d889ed",
    "fixtures/baseline-v0.3.1-traps.md": "3f7386626c3c7c8eb450593eb0cd16e74cc71dcc1c2c538c5328222fc6c4158e",
}
KIT_REFERENCES = {
    "../fix-plan-review-red/SKILL.md", "../review/SKILL.md",
    "../_shared/reviewer-handoff.md", "../../guardrails/INTERACTIVE-GIT-GRANTS.md",
    "../_shared/investigator-handoff.md", "../investigate/SKILL.md",
}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--require-kit", action="store_true",
                        help="Also fail when the declared installed-kit files are absent.")
    args = parser.parse_args()
    errors: list[str] = []
    checks: dict[str, Any] = {}

    for rel in sorted(EXPECTED_FILES):
        if not (ROOT / rel).is_file():
            errors.append(f"Missing package file: {rel}")
    if errors:
        print(json.dumps({"status": "fail", "errors": errors}, indent=2))
        return 1

    texts = {rel: (ROOT / rel).read_text(encoding="utf-8")
             for rel in EXPECTED_FILES if rel.endswith(".md")}
    skill = texts["SKILL.md"]
    match = re.match(r"\A---\n(.*?)\n---\n", skill, re.S)
    metadata: dict[str, Any] = {}
    if match is None:
        errors.append("SKILL.md has no complete leading YAML frontmatter.")
    else:
        try:
            data = yaml.safe_load(match.group(1))
            if not isinstance(data, dict):
                errors.append("Frontmatter is not a YAML mapping.")
            else:
                metadata = data
        except yaml.YAMLError as exc:
            errors.append(f"Invalid frontmatter YAML: {exc}")

    name = metadata.get("name", "")
    if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9-]{1,64}", name):
        errors.append("Invalid skill name.")
    elif name != ROOT.name:
        errors.append("Skill name differs from its package directory name.")
    description = metadata.get("description", "")
    if not isinstance(description, str) or not (0 < len(description) <= 1024):
        errors.append("Description must contain 1–1024 characters.")
    if metadata.get("user-invocable") is not True or metadata.get("kind") != "instructions":
        errors.append("Expected existing kit metadata extensions were changed.")
    if "Version: 2.3.6 · lifecycle: candidate" not in skill:
        errors.append("Expected candidate version/maturity label is missing.")
    checks["frontmatter"] = {"name": name, "description_characters": len(description) if isinstance(description, str) else None,
                              "kit_extensions": ["user-invocable", "kind"]}

    preserved: dict[str, bool] = {}
    for rel, expected in PRESERVED_HASHES.items():
        actual = hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()
        preserved[rel] = actual == expected
        if actual != expected:
            errors.append(f"Preserved source bytes changed: {rel}")
    checks["preserved_source_hashes"] = preserved

    baseline = texts["fixtures/baseline-v0.3.1-traps.md"]
    baseline_ids = [int(n) for n in re.findall(r"^### (\d+)\.", baseline, re.M)]
    map_ids = [int(n) for n in re.findall(r"^\| B(\d{2}) \|", texts["maintenance/DESIGN-NOTES.md"], re.M)]
    case_ids = [int(n) for n in re.findall(r"^## V2-(\d{2}) —", texts["fixtures/v2-cases.md"], re.M)]
    for label, actual, count in [("baseline cases", baseline_ids, 37),
                                  ("preservation-map rows", map_ids, 37),
                                  ("v2 cases", case_ids, 44)]:
        if sorted(actual) != list(range(1, count + 1)):
            errors.append(f"Unexpected, missing or duplicate {label}: {actual}")
    checks["scenario_accounting"] = {
        "archived_baseline_cases": len(baseline_ids), "mapped_baseline_cases": len(map_ids),
        "additional_v2_cases": len(case_ids), "behavioral_execution": "not performed",
    }

    # The immutable archive contains historical kit links; these are not active
    # runtime dependencies. They are intentionally not rewritten or link-certified.
    archived = "fixtures/baseline-v0.3.1-traps.md"
    kit_status: dict[str, bool] = {}
    internal_links = 0
    for rel, text in texts.items():
        if rel == archived:
            continue
        if sum(1 for line in text.splitlines() if line.startswith("```")) % 2:
            errors.append(f"Unbalanced Markdown code fences: {rel}")
        for target in re.findall(r"\[[^\]\n]+\]\(([^)\n]+)\)", text):
            filepart = target.split("#", 1)[0]
            if not filepart or re.match(r"[a-z]+://", filepart):
                continue
            resolved = (ROOT / rel).parent.joinpath(filepart).resolve()
            try:
                resolved.relative_to(ROOT)
            except ValueError:
                if rel != "SKILL.md" or filepart not in KIT_REFERENCES:
                    errors.append(f"Undeclared external file link: {rel} -> {target}")
                else:
                    kit_status[filepart] = resolved.is_file()
            else:
                internal_links += 1
                if not resolved.is_file():
                    errors.append(f"Broken package link: {rel} -> {target}")
    if set(kit_status) != KIT_REFERENCES:
        errors.append("Active installed-kit dependency links differ from the declared set.")
    missing_kit = sorted(k for k, exists in kit_status.items() if not exists)
    if args.require_kit and missing_kit:
        errors.extend(f"Missing installed-kit file: {rel}" for rel in missing_kit)
    checks["active_local_links_checked"] = internal_links
    checks["declared_kit_files_present"] = kit_status
    checks["historical_archive_links"] = "not validated; preserved as historical source"
    checks["main_skill_size"] = {
        "lines": len(skill.splitlines()), "words": len(skill.split()),
        "utf8_bytes": len(skill.encode("utf-8")),
    }
    print(json.dumps({
        "status": "pass" if not errors else "fail", "checks": checks, "errors": errors,
        "limitations": [
            "Static package checks do not execute the skill or grade model behavior.",
            "A preservation-map row is accounting, not proof of semantic equivalence.",
            "Kit-file existence does not verify formatter/leaf semantics or model availability.",
        ],
    }, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
