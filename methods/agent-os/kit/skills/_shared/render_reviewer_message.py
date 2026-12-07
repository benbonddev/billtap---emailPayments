#!/usr/bin/env python3
"""Render the minimal reviewer message from caller-owned JSON on stdin."""

import json
from pathlib import PurePosixPath
import sys


def one_line(value, label):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{label} must be nonempty text")
    if len(value.splitlines()) != 1 or any(c in value for c in "\r\n"):
        raise ValueError(f"{label} must occupy one physical line")
    return value.strip()


def absolute_path(value, label):
    value = one_line(value, label)
    if not PurePosixPath(value).is_absolute():
        raise ValueError(f"{label} must be absolute")
    return value


def multiline_text(value, label):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{label} must be nonempty text")
    return value


def render(payload):
    if not isinstance(payload, dict):
        raise ValueError("request must be an object")
    kind = payload.get("kind")
    targets = {
        "code": {"files"},
        "design": {"artifact"},
        "design-inline": {"repository", "assignment", "plan"},
    }
    if not isinstance(kind, str) or kind not in targets:
        raise ValueError("kind must be code, design or design-inline")
    required = {"kind", "skill"} | targets[kind]
    allowed = required | {"ruling"} if kind == "design" else required
    if set(payload) != required and not (
        kind == "design" and set(payload) == allowed
    ):
        raise ValueError("request contains missing or extra fields")
    ruling_line = render_ruling(payload["ruling"]) if "ruling" in payload else None
    skill = absolute_path(payload["skill"], "skill")
    if PurePosixPath(skill).name != "SKILL.md":
        raise ValueError("skill must name SKILL.md")
    if kind == "design-inline":
        repository = absolute_path(payload["repository"], "repository")
        assignment = multiline_text(payload["assignment"], "assignment")
        plan = multiline_text(payload["plan"], "plan")
        return (
            f"Use {skill} to review this inline plan.\n\n"
            f"Repository: {repository}\n\n"
            f"Original assignment:\n{assignment}\n\n"
            f"Current plan:\n{plan}"
        )
    if kind == "design":
        target = absolute_path(payload["artifact"], "artifact")
        head = f"Use {skill} to review {target}."
        return head if ruling_line is None else f"{head}\n{ruling_line}"
    files = payload["files"]
    if not isinstance(files, list):
        raise ValueError("files must be a list of implementation files")
    lines = [f"Use {skill}."]
    for item in files:
        if not isinstance(item, dict) or set(item) != {"path", "why"}:
            raise ValueError("each file accepts only path and why")
        path = absolute_path(item["path"], "file path")
        why = one_line(item["why"], "why")
        if len(why) > 160:
            raise ValueError("shorten why to one brief sentence (160 characters max)")
        lines.append(f"{path} — {why}")
    return "\n".join(lines)


def render_ruling(value):
    """The one permitted exception to the minimal message: a recorded human ruling that
    authorizes a departure from the assignment's framing, as one attributable line.
    Exact excerpt plus provenance; never a summary, never designer reasoning."""
    if not isinstance(value, dict) or set(value) != {"excerpt", "who", "when", "where"}:
        raise ValueError("ruling accepts only excerpt, who, when and where")
    excerpt = one_line(value["excerpt"], "ruling excerpt")
    if len(excerpt) > 240:
        raise ValueError("ruling excerpt must be the exact recorded words (240 characters max)")
    who = one_line(value["who"], "ruling who")
    when = one_line(value["when"], "ruling when")
    where = one_line(value["where"], "ruling where")
    return f"Ruling — \"{excerpt}\" ({who}, {when}, {where})"


if __name__ == "__main__":
    try:
        message = render(json.load(sys.stdin))
    except (ValueError, TypeError) as error:
        print(f"Invalid reviewer request: {error}", file=sys.stderr)
        sys.exit(2)
    print(message)
