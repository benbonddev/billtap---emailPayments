#!/usr/bin/env python3
"""render-handoff — deterministic, residue-free handoff projection.

Two inputs, strictly typed (design-skill-system-design.md §5.4d, cycle-4 F2):
  1. DESIGN.md — the ONLY semantic source. The renderer opens no other workspace file,
     so residue-freedom holds by construction.
  2. The digest-bound approval record (aos-approval-record-v1) — the state authority.
     The handoff's approval stamp is a projection of this record; downstream execution
     verifies the record, not the stamp. An approval bound to different design bytes is
     stale and refused.

Output: 08_HANDOFF.md — provenance header + the implementer-facing sections copied
verbatim (claim labels intact). Decisions/rationale stay in DESIGN.md by design
(re-ground, don't archaeologize). Deterministic: same inputs -> identical bytes.

Review mode uses only DESIGN.md and writes the same Markdown body with review-only
provenance to a separate file under 07_CYCLES/.

Usage:
  render_handoff.py <workspace-dir> [--design F] [--approval F] [--out F]
  render_handoff.py <workspace-dir> --review-copy --out <workspace-dir>/07_CYCLES/C1.handoff.md
Exit 0 = rendered · 1 = structural refusal · 2 = approval refusal. Refusals write nothing.
"""
from __future__ import annotations

import argparse
import hashlib
import re
import sys
import uuid
from pathlib import Path

APPROVAL_SCHEMA_RELATIVE = Path(
    "autonomy/schemas/design-approval-record.schema.json"
)

# Implementer-facing sections, in canonical order. Everything else in DESIGN.md
# (Decisions, Current/Target State, ...) is deliberately NOT copied — linked instead.
# Aliases are ORDERED TUPLES and every match is collected (merged under the canonical
# heading) — a set here made output hash-seed-dependent and silently dropped sections
# when two aliases of one slot were both present (slice-4 blind review, H1).
CANONICAL_HEADINGS: tuple[str, ...] = (
    "Overview",
    "Scope",
    "Non-goals",
    "Conventions",
    "Contracts",
    "Slices",
    "Required Downstream Updates",
    "Verified Safe Without Changes",
    "Critical Path",
    "Risk Checkpoints",
    "Residual Risks Accepted",
)
SECTION_ALIASES: dict[str, tuple[str, ...]] = {
    "Overview": ("overview", "summary"),
    "Scope": ("scope", "scope & non-goals", "scope and non-goals"),
    "Non-goals": ("non-goals", "non goals"),
    "Conventions": ("conventions", "key conventions"),
    "Contracts": ("contracts", "seams", "seams and contracts"),
    "Slices": ("slices", "execution plan"),
    "Required Downstream Updates": ("required downstream updates",),
    "Verified Safe Without Changes": ("verified safe without changes",),
    "Critical Path": ("critical path", "sequencing rationale"),
    "Risk Checkpoints": ("risk checkpoints",),
    "Residual Risks Accepted": (
        "residual risks accepted",
        "residual risks",
        "assumptions",
        "assumption register",
        "residual risks accepted / assumptions",
        "residual risks accepted / assumption register",
        "residual risks accepted/assumptions",
    ),
}
SECTION_MAP: list[tuple[str, tuple[str, ...]]] = [
    (heading, SECTION_ALIASES[heading]) for heading in CANONICAL_HEADINGS
]
REQUIRED = {"Slices", "Contracts"}
# Deliberately design-only sections — never copied (re-ground, don't archaeologize),
# and never a refusal. Everything else that fails to map is a REFUSAL, not a silent
# drop: the start-goal pilot's `## Contracts (seams — exact)` heading would have been
# dropped without a trace — same defect class as the H1 alias-set bug.
IGNORED = {"decisions", "current state", "target state", "changelog",
           "requirements trace", "traceability matrix", "open questions"}


def norm_heading(name: str) -> str:
    """Lowercase and strip trailing parenthetical decoration, so canonical names may
    carry annotations — `## Contracts (seams — exact)` matches `contracts`."""
    n = name.strip().lower()
    return re.sub(r"\s*\([^)]*\)\s*$", "", n).strip()


def fail(code: int, msg: str) -> "None":
    print(f"REFUSE {msg}", file=sys.stderr)
    sys.exit(code)


def parse_record(path: Path) -> dict:
    """Strict load: YAML + schema enforcement (slice-8 review F3). Without the
    validation deps this gate REFUSES rather than degrading to a lax parse — the
    hand-render degraded mode in the SKILL covers the no-python path."""
    try:
        import jsonschema  # type: ignore
        import yaml  # type: ignore
    except Exception:
        fail(2, "approval gate requires yaml+jsonschema (install requirements-autonomy.lock); "
                "without them, hand-render per the render-handoff degraded rules")
    try:
        rec = yaml.safe_load(path.read_text(encoding="utf-8"))
    except Exception as exc:
        fail(2, f"approval record unparseable: {exc}")
    if not isinstance(rec, dict):
        fail(2, "approval record root must be a mapping")
    import datetime as _dt
    rec = {k: (v.isoformat() if isinstance(v, (_dt.datetime, _dt.date)) else v)
           for k, v in rec.items()}  # YAML parses bare timestamps as datetimes
    schema_path = Path(__file__).resolve().parents[1] / APPROVAL_SCHEMA_RELATIVE
    import json as _json
    schema = _json.loads(schema_path.read_text(encoding="utf-8"))
    errors = list(jsonschema.Draft202012Validator(schema).iter_errors(rec))
    if errors:
        fail(2, f"approval record schema violation: {errors[0].message}")
    return rec


def _section_body(lines: list[str]) -> str:
    """Match the historical regex split exactly: one leading newline, then the
    content from its first non-blank line (leading blank lines collapse)."""
    while lines and not lines[0].strip():
        lines = lines[1:]
    return "\n" + "\n".join(lines)


def split_sections(body: str) -> tuple[str, list[tuple[str, str]]]:
    """Return (title, [(h2-name, section-body)…]) preserving order."""
    title_m = re.search(r"^#\s+(.+?)\s*$", body, re.M)
    title = title_m.group(1) if title_m else "Untitled design"
    # Walk lines so an "## X" inside a fenced example is content, never structure.
    sections: list[tuple[str, str]] = []
    name: str | None = None
    buf: list[str] = []
    fence: str | None = None
    for line in body.splitlines():
        stripped = line.lstrip()
        if fence is None and (stripped.startswith("```") or stripped.startswith("~~~")):
            fence = stripped[:3]
        elif fence is not None and stripped.startswith(fence):
            fence = None
        elif fence is None:
            m = re.match(r"^##\s+(.+?)\s*$", line)
            if m:
                if name is not None:
                    sections.append((name, _section_body(buf)))
                name, buf = m.group(1), []
                continue
        if name is not None:
            buf.append(line)
    if name is not None:
        sections.append((name, _section_body(buf)))
    return title, sections


def load_approval(approval_path: Path, design_path: Path, actual_digest: str) -> dict:
    if not approval_path.is_file():
        fail(2, f"approval record not found: {approval_path} — a handoff has no state without it")
    rec = parse_record(approval_path)
    if rec.get("design_path") not in (design_path.name, str(design_path)):
        fail(2, f"approval record binds design_path {rec.get('design_path')!r}, "
                f"but the design under render is {design_path.name!r}")
    if rec.get("design_digest") != actual_digest:
        fail(2, "stale approval: record is bound to "
                f"{rec.get('design_digest')} but DESIGN.md is {actual_digest} — "
                "stale approval is not approval; re-clear or re-approve the current bytes")
    if rec["state"] == "approved" and not (rec.get("approved_by") and rec.get("approved_at")):
        fail(2, "approved state requires approved_by and approved_at")
    return rec


def main(argv: list[str]) -> None:
    if not argv:
        print(__doc__)
        sys.exit(1)
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0], allow_abbrev=False)
    parser.add_argument("workspace", type=Path)
    parser.add_argument("--design", type=Path)
    parser.add_argument("--approval", type=Path)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--review-copy", action="store_true",
                        help="render a pre-clearance copy to --out <workspace>/07_CYCLES/*.handoff.md")
    args = parser.parse_args(argv)

    ws = args.workspace
    design_path = args.design or ws / "DESIGN.md"
    out_path = args.out or ws / "08_HANDOFF.md"
    if args.review_copy:
        if args.approval is not None:
            fail(1, "--review-copy does not take an approval record")
        if (out_path.parent.resolve() != ws.resolve() / "07_CYCLES"
                or not out_path.name.endswith(".handoff.md")
                or out_path.resolve() == design_path.resolve()):
            fail(1, "--review-copy requires --out <workspace>/07_CYCLES/*.handoff.md")

    if not design_path.is_file():
        fail(1, f"design not found: {design_path}")
    design_bytes = design_path.read_bytes()
    actual_digest = "sha256:" + hashlib.sha256(design_bytes).hexdigest()

    if args.review_copy:
        handoff_schema = "aos-handoff-review-v1"
        state = "review-only"
        approval_stamp = "pending review — review copy only"
        exclusions = []
    else:
        handoff_schema = "aos-handoff-v1"
        rec = load_approval(args.approval or ws / "APPROVAL.yaml", design_path, actual_digest)
        state = rec["state"]
        approval_stamp = (
            "review-cleared — awaiting approval"
            if state == "review-cleared"
            else f"approved-by: {rec['approved_by']} · {rec['approved_at']}"
        )
        exclusions = rec.get("scope_exclusions") or []

    text = design_bytes.decode("utf-8")
    fm = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    revision = "unknown"
    if fm:
        rev_m = re.search(r"^revision:\s*(\S+)", fm.group(1), re.M)
        if rev_m:
            revision = rev_m.group(1)
        text = text[fm.end():]

    title, sections = split_sections(text)
    # Every occurrence is kept, in document order, and merged under the canonical
    # heading — a repeated heading must never silently overwrite an earlier section.
    by_alias: dict[str, list[tuple[int, str]]] = {}
    for idx, (name, body) in enumerate(sections):
        by_alias.setdefault(norm_heading(name), []).append((idx, body))

    known = {a for _, aliases in SECTION_MAP for a in aliases}
    unmapped = [name for name, _ in sections
                if norm_heading(name) not in known and norm_heading(name) not in IGNORED]
    if unmapped:
        fail(1, f"unmapped section heading(s): {unmapped} — a silent drop is not an option; "
                "rename to a canonical heading (see SECTION_MAP) or, if the section is "
                "deliberately design-only, register it in IGNORED")

    picked: list[tuple[str, str]] = []
    for canonical, aliases in SECTION_MAP:
        found = sorted((i, b) for a in aliases for i, b in by_alias.get(a, []))
        bodies = [b.rstrip() for _, b in found]
        if bodies:
            picked.append((canonical, "\n\n".join(bodies)))
    have = {c for c, _ in picked}
    missing = REQUIRED - have
    if missing:
        fail(1, f"design missing required section(s): {sorted(missing)} — not renderable")

    exclusions_line = ", ".join(exclusions) if isinstance(exclusions, list) and exclusions else "none"

    out: list[str] = [
        "---",
        f"handoff: {handoff_schema}",
        f"rendered_from: {design_path.name}",
        f"design_digest: {actual_digest}",
        f"design_revision: {revision}",
        f"approval: {approval_stamp}",
        f"scope_exclusions: {exclusions_line}",
        "---",
        "",
        f"# Implementation Handoff — {title}",
        "",
        "> The approval record is the authority; the stamp above is a projection of it —",
        "> downstream execution verifies the record. Decision rationale stays in",
        f"> `{design_path.name}` (digest above): re-ground, don't archaeologize. Claim",
        "> labels are the worklist: verify `assumed` before code, spot-check `verified`",
        "> anchors, build `proposed` to spec, stop at `provisional`.",
        "",
    ]
    for canonical, body in picked:
        out.append(f"## {canonical}")
        out.append(body)
        out.append("")

    # Fixed exit-artifact footer — the handoff itself carries the worker's closing
    # obligation, so it holds even when no lead dispatch prompt restates it.
    out.extend([
        "## Exit artifact (mandatory)",
        "End by writing `implementation/WORK-REPORT.md` in the case dossier, per",
        "`kit/templates/work-report.md`: one-line overview, then one short line per",
        "changed-or-created file — `<path> — <short purpose>` (purpose, not",
        "explanation; test/doc files excluded unless tests were the purpose). It is",
        "the only thing the code reviewer receives.",
        "",
    ])

    if args.review_copy:
        out_path.parent.mkdir(exist_ok=True)
    tmp = out_path.with_name(f".{out_path.name}.{uuid.uuid4().hex}.tmp")
    try:
        tmp.write_text("\n".join(out).rstrip() + "\n", encoding="utf-8")
        tmp.replace(out_path)  # atomic swap — never a half-written handoff
    finally:
        tmp.unlink(missing_ok=True)
    print(f"rendered {out_path} ({state}; {len(picked)} sections)")


if __name__ == "__main__":
    main(sys.argv[1:])
