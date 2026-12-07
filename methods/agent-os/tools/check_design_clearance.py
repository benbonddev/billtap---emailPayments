#!/usr/bin/env python3
"""Mechanical guard for the one gate a coordinator once bypassed: no implementation
dispatch without a final design clearance bound to the current DESIGN.md bytes.

Usage: check_design_clearance.py <workspace-dir> [--final-role-model PREFIX]

Checks, in order:
  1. DESIGN.md exists; its sha256 is the current digest.
  2. APPROVAL.yaml exists, parses, `state` is review-cleared or approved, and
     `design_digest` equals the current digest (stale approval is not approval).
  3. Some 07_CYCLES/*.md artifact carries frontmatter `final_gate: true` (or
     `role: final-gate`) whose `reviewed_digest` / `plan_digest` equals the current
     digest — and, when --final-role-model is given, whose `model` starts with it.

Exit 0 = cleared. Exit 1 = not cleared (reason on stderr). Exit 2 = cannot evaluate.
The guard reads recorded state; it never infers clearance from prose."""
import argparse
import hashlib
import re
import sys
from pathlib import Path


def fail(code, msg):
    print(f"NOT CLEARED: {msg}" if code == 1 else f"CANNOT EVALUATE: {msg}", file=sys.stderr)
    sys.exit(code)


def frontmatter(text):
    m = re.match(r"^---\n(.*?)\n---", text, re.S)
    if not m:
        return {}
    out = {}
    for line in m.group(1).splitlines():
        km = re.match(r"^([A-Za-z_][A-Za-z0-9_]*):\s*(.*?)\s*(#.*)?$", line)
        if km:
            out[km.group(1)] = km.group(2).strip().strip('"').strip("'")
    return out


def main(argv):
    ap = argparse.ArgumentParser()
    ap.add_argument("workspace")
    ap.add_argument("--final-role-model", default=None,
                    help="required prefix of the final gate artifact's `model` (e.g. gpt-6-astra)")
    args = ap.parse_args(argv)
    ws = Path(args.workspace)
    design = ws / "DESIGN.md"
    if not design.is_file():
        fail(2, f"no DESIGN.md under {ws}")
    digest = "sha256:" + hashlib.sha256(design.read_bytes()).hexdigest()

    approval = ws / "APPROVAL.yaml"
    if not approval.is_file():
        fail(1, "no APPROVAL.yaml — a candidate without an approval record is not cleared")
    try:
        import yaml  # type: ignore
        rec = yaml.safe_load(approval.read_text())
    except ImportError:
        fail(2, "yaml unavailable — run with the project venv")
    except Exception as exc:  # noqa: BLE001
        fail(2, f"APPROVAL.yaml unparseable: {exc}")
    if not isinstance(rec, dict):
        fail(1, "APPROVAL.yaml root is not a mapping")
    if rec.get("state") not in ("review-cleared", "approved"):
        fail(1, f"approval state is {rec.get('state')!r}, not review-cleared/approved")
    if rec.get("design_digest") != digest:
        fail(1, f"stale approval: bound to {rec.get('design_digest')} but DESIGN.md is {digest}")

    cycles = ws / "07_CYCLES"
    candidates = sorted(cycles.glob("*.md")) if cycles.is_dir() else []
    for path in candidates:
        fm = frontmatter(path.read_text())
        is_final = fm.get("final_gate", "").lower() == "true" or fm.get("role") == "final-gate"
        if not is_final:
            continue
        reviewed = fm.get("reviewed_digest") or fm.get("plan_digest")
        if reviewed != digest:
            continue
        if args.final_role_model and not fm.get("model", "").startswith(args.final_role_model):
            continue
        print(f"CLEARED: {path.name} (model={fm.get('model', '?')}) is bound to {digest}")
        return
    want = f" by a `{args.final_role_model}*` model" if args.final_role_model else ""
    fail(1, f"no 07_CYCLES artifact with final_gate: true and reviewed_digest == {digest}{want}")


if __name__ == "__main__":
    main(sys.argv[1:])
