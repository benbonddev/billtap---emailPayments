#!/usr/bin/env python3
"""Module workspace helper.

  setup             create a module workspace's files and first items from the template
  intake            take inputs that arrive after setup: the source, bug reports
  inspect           report what the workspace can do next: `ready to invoke`, `waiting for inputs`,
                    `paused`, `blocked`, `nothing to start`, or `configured` (something is wrong
                    or missing)
  checkpoint-check  refuse staged files a checkpoint must not commit
  render            regenerate CLAUDE.md and the generated sections of AGENTS.md and
                    context/MODULE.md, views/BOARD.md, views/FACTS.md and decisions/IN-FORCE.md
  upgrade           bring a workspace onto a newer agent-os commit, between items

The layout and record formats are in kit/skills/_shared/module-workspace-contract.md; what a
checkpoint commits is in kit/skills/_shared/checkpoint-policy.md.
"""

from __future__ import annotations

import argparse
import fnmatch
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import textwrap
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable

import yaml

AGENT_OS_FROM_SCRIPT = Path(__file__).resolve().parents[2]
TEMPLATE_REL = Path("kit/templates/module-workspace")
SHARED_FILES = ("module-coordinator.md", "module-workspace-contract.md", "checkpoint-policy.md",
                "module-build.md", "scope-triage.md")
# A vendored workspace holds agent-os at the pinned commit, unchanged, under the lock's
# agent_os.path; this file in it lists every copied file as `git ls-tree -r` does.
MANIFEST_NAME = "MANIFEST.txt"
# Inputs setup may be told will arrive later; `intake` takes each when it does.
LATER_INPUTS = ("source", "bugs")
PAGE = "context/MODULE.md"
FILL = "<!-- fill:"
# The line that marks a module page section as the helper's: only such a section is rewritten.
GENERATED = "Generated from `WORKSPACE.yaml` by `render`."
DEFAULT_VENDOR_PATH = "methods/agent-os"
AGENT_OS_MODES = ("vendored", "checkout")

PLACEHOLDER = re.compile(r"\{([a-z][a-z0-9_]*)\}")
FRONT_MATTER = re.compile(r"\A---\r?\n(.*?)\r?\n---(?:\r?\n)?", re.S)
ITEM_ID = re.compile(r"^(BUG|FEAT|RV)-\d{3}(-S\d+)?(-[a-z0-9][a-z0-9-]*)?$")

ITEM_TYPES = ("bug", "feature", "slice", "review")
ITEM_STATES = ("queued", "active", "parked", "complete", "rejected", "backlog")
PURPOSES = ("fix", "feature", "review")

SCHEMAS = {
    "WORKSPACE.yaml": "module-workspace-v1",
    "agent-os.lock.yaml": "module-agent-os-lock-v1",
    "CONTROL.yaml": "module-control-v1",
    "QUEUE.yaml": "module-queue-v1",
}

GENERATED_CLAUDE_HEADER = (
    "<!-- Generated from AGENTS.md by module_workspace render. Edit AGENTS.md, not this file. -->\n\n"
)

DEFAULT_MAX_FILE_BYTES = 1_000_000
ENCODED_RUN = re.compile(r"[A-Za-z0-9+/=_-]{4097,}")
EXCEPTION_HINT = ("name it as an exception with the claim it supports, in its item's ITEM.yaml "
                  "or, for the module's own files, in WORKSPACE.yaml")
DUPLICATE_MIN_BYTES = 1024
ARCHIVE_SUFFIXES = (".zip", ".tar", ".tgz", ".gz", ".bz2", ".xz", ".zst", ".7z", ".rar")
ENV_ALLOWED_SUFFIXES = (".example", ".sample", ".template")
ARCHIVE_REFUSAL = "archives are never committed"
ENV_REFUSAL = ".env files are never committed"
# Name rules a named exception may waive. The secret scan and the private-key rule still apply.
WAIVABLE_REFUSALS = (ARCHIVE_REFUSAL, ENV_REFUSAL)
KEY_FILE_NAMES = {"id_rsa", "id_dsa", "id_ecdsa", "id_ed25519"}
# Refused: tokens with a distinctive shape, and private keys.
SECRET_PATTERNS = (
    ("a private key", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
    ("a GitHub token", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{50,})")),
    ("an Anthropic key", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{20,}")),
    ("an OpenAI key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}")),
    ("a Stripe live key", re.compile(r"\b[rs]k_live_[A-Za-z0-9]{16,}")),
    ("an npm token", re.compile(r"\bnpm_[A-Za-z0-9]{36}\b")),
    ("an AWS access key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("a Slack token", re.compile(r"\bxox[abprs]-[A-Za-z0-9-]{10,}")),
    ("a Google API key", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
)
# Warned about, not refused: values that may be secrets, which only a person can judge.
SECRET_NAME = r"(?<![A-Za-z0-9])(?:[A-Za-z0-9]+_)*(password|passwd|secret|api_?key|token)(?:_[A-Za-z0-9]+)*\b"
QUOTED_SECRET = re.compile(rf"(?i){SECRET_NAME}[\"']?\s*[:=]\s*[\"']([^\"'\s]{{8,}})[\"']")
CONFIG_SECRET = re.compile(rf"(?im){SECRET_NAME}\s*[:=]\s*([^\s\"'#,;]{{8,}})\s*$")
CONFIG_SUFFIXES = (".yml", ".yaml", ".env", ".ini", ".toml", ".properties", ".cfg", ".conf")
BEARER = re.compile(r"(?i)\bbearer\s+([A-Za-z0-9._~+/-]{20,})")
URL_CREDENTIALS = re.compile(r"\b[a-z][a-z0-9+.-]*://[^/\s:@]+:([^/\s@]{4,})@")
NOT_A_SECRET = re.compile(r"(?i)example|placeholder|changeme|dummy|redacted|password|your|xxxx|[<${(\[.]")


def placeholder_value(value: str) -> bool:
    """A reference or placeholder, such as `config.key`, `${TOKEN}`, `API_KEY` or `********`."""
    return bool(NOT_A_SECRET.search(value) or re.fullmatch(r"(.)\1+", value)
                or re.fullmatch(r"[A-Z][A-Z0-9_]*", value))


KEY_SUFFIXES = (".p12", ".pfx", ".jks", ".keystore")
RECEIPT_NAMES = ("receipt.json", "receipt.jsonl")
RECEIPT_MAX_BYTES = 4096


class WorkspaceError(Exception):
    """A problem the caller must fix; printed without a traceback."""


# --------------------------------------------------------------------------- helpers


def git(cwd: Path, *args: str, check: bool = True) -> subprocess.CompletedProcess:
    proc = subprocess.run(["git", *args], cwd=cwd, capture_output=True)
    if check and proc.returncode != 0:
        message = proc.stderr.decode("utf-8", "replace").strip()
        raise WorkspaceError(f"git {' '.join(args)} failed in {cwd}: {message}")
    return proc


def git_text(cwd: Path, *args: str, check: bool = True) -> str:
    return git(cwd, *args, check=check).stdout.decode("utf-8", "replace")


def is_git_repo(path: Path) -> bool:
    return path.is_dir() and git(path, "rev-parse", "--git-dir", check=False).returncode == 0


def load_yaml_file(path: Path) -> Any:
    try:
        return yaml.safe_load(path.read_text(encoding="utf-8"))
    except yaml.YAMLError as exc:
        raise WorkspaceError(f"{path} is not valid YAML: {exc}") from exc


def split_front_matter(text: str) -> tuple[dict | None, str]:
    match = FRONT_MATTER.match(text)
    if not match:
        return None, text
    try:
        header = yaml.safe_load(match.group(1))
    except yaml.YAMLError:
        return None, text
    if not isinstance(header, dict):
        return None, text
    return header, text[match.end():]


def write_bytes_if_changed(path: Path, data: bytes) -> bool:
    if path.is_file() and path.read_bytes() == data:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return True


def write_if_changed(path: Path, text: str) -> bool:
    if path.exists() and path.read_text(encoding="utf-8") == text:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    return True


def repo_slug_from_url(url: str) -> str | None:
    url = url.strip()
    if url.endswith(".git"):
        url = url[:-4]
    parts = [part for part in re.split(r"[/:]", url) if part]
    if len(parts) < 2:
        return None
    return f"{parts[-2]}/{parts[-1]}"


def cell(value: Any) -> str:
    if value is None or value == "":
        return "—"
    return str(value).replace("|", "\\|").replace("\n", " ").strip()


def today() -> str:
    return datetime.now(timezone.utc).date().isoformat()


# --------------------------------------------------------------------------- templates


def encode_value(value: Any, fmt: str, whole_line_indent: int | None) -> str:
    """Write a placeholder value into a `yaml` or `text` template."""
    if fmt == "yaml":
        if isinstance(value, list):
            if whole_line_indent is None:
                return flow(value)
            if not value:
                return "[]"
            return ("\n" + " " * whole_line_indent).join("- " + flow(entry) for entry in value)
        if isinstance(value, dict):
            return flow(value)
        if value is None:
            return "null"
        return json.dumps(str(value), ensure_ascii=False)
    if isinstance(value, list):
        return "\n".join(f"- {entry}" for entry in value) if value else "None."
    return "" if value is None else str(value)


def flow(value: Any) -> str:
    if isinstance(value, (dict, list)):
        return yaml.safe_dump(
            value, default_flow_style=True, sort_keys=False, width=10**9, allow_unicode=True
        ).strip()
    if value is None:
        return "null"
    return json.dumps(str(value), ensure_ascii=False)


def render_template(text: str, values: dict[str, Any], fmt: str, name: str) -> str:
    missing: set[str] = set()

    def inline(match: re.Match) -> str:
        key = match.group(1)
        if key not in values:
            missing.add(key)
            return match.group(0)
        return encode_value(values[key], fmt, None)

    lines = []
    for line in text.split("\n"):
        whole = PLACEHOLDER.fullmatch(line.strip())
        if whole and fmt == "yaml":
            key = whole.group(1)
            if key not in values:
                missing.add(key)
                lines.append(line)
                continue
            indent = len(line) - len(line.lstrip(" "))
            lines.append(" " * indent + encode_value(values[key], fmt, indent))
        else:
            lines.append(PLACEHOLDER.sub(inline, line))
    if missing:
        raise WorkspaceError(f"{name}: no value for {', '.join(sorted(missing))}")
    rendered = "\n".join(lines)
    if fmt == "yaml":
        try:
            yaml.safe_load(rendered)
        except yaml.YAMLError as exc:
            raise WorkspaceError(f"{name} rendered to invalid YAML: {exc}") from exc
    return rendered


def queued_item_text(header: dict, body: str) -> str:
    """A queued item: its header, then the body exactly as given."""
    front = yaml.safe_dump(header, sort_keys=False, allow_unicode=True, width=10**9)
    return f"---\n{front}---\n\n{body}"


def read_verbatim(path: Path) -> str:
    """Read a supplied file exactly, line endings included."""
    try:
        return path.read_bytes().decode("utf-8")
    except UnicodeDecodeError as exc:
        raise WorkspaceError(f"{path} is not UTF-8 text") from exc


def write_verbatim(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as handle:
        handle.write(text)


def normalized_source_path(raw: str) -> str:
    """The source path as a plain relative folder: no `.`, `..` or absolute paths."""
    import posixpath
    path = posixpath.normpath(raw.replace("\\", "/")).rstrip("/")
    if raw.startswith("/") or path in ("", ".") or path == ".." or path.startswith("../"):
        raise WorkspaceError(
            f"source path {raw!r} must be a folder inside the workspace, such as src/mymodule")
    return path


def queued_header(item_id: str, item_type: str, title: str, found_by: str = "owner") -> dict:
    header: dict[str, Any] = {"id": item_id, "type": item_type, "title": title, "state": "queued"}
    if item_type == "bug":
        header["severity"] = None
        header["confidence"] = None
    header["groups"] = []
    header["found_by"] = found_by
    header["parent"] = None
    return header


def title_from_report(text: str, fallback: str) -> str:
    heading = re.search(r"^#{1,6}\s+(.+?)\s*#*\s*$", text, re.M)
    if heading:
        return heading.group(1).strip()
    for line in text.splitlines():
        if line.strip():
            line = line.strip()
            return line if len(line) <= 80 else line[:77].rstrip() + "..."
    return fallback


# --------------------------------------------------------------------------- setup


@dataclass
class SetupResult:
    created: list[str] = field(default_factory=list)
    kept: list[str] = field(default_factory=list)
    rendered: list[str] = field(default_factory=list)
    gaps: list[str] = field(default_factory=list)
    first_item: str = ""
    first_runbook: str = ""


def checkout_root_problem(path: Path) -> str | None:
    """None when `path` is the top folder of its own Git checkout (a clone or a linked worktree).
    A folder inside another repository, such as a workspace's copy of agent-os, is not: its HEAD
    is that repository's."""
    if not path.is_dir():
        return f"no agent-os checkout at {path}"
    top = git(path, "rev-parse", "--show-toplevel", check=False)
    if top.returncode != 0:
        return f"no agent-os checkout at {path}"
    if Path(top.stdout.decode().strip()).resolve() != path.resolve():
        what = "a workspace's copy of agent-os" if (path / MANIFEST_NAME).is_file() else "a folder"
        return f"{path} is {what} inside the repository at {top.stdout.decode().strip()}, not an agent-os checkout"
    return None


def agent_os_commit(agent_os: Path) -> str:
    problem = checkout_root_problem(agent_os)
    if problem:
        raise WorkspaceError(f"{problem}; pass a clean agent-os checkout with --agent-os")
    status = git_text(agent_os, "status", "--porcelain")
    if status.strip():
        raise WorkspaceError(
            f"the agent-os checkout at {agent_os} has local changes; the lock must pin a clean commit"
        )
    return git_text(agent_os, "rev-parse", "HEAD").strip()


def agent_os_on_main(agent_os: Path) -> bool | None:
    """Whether the checkout's HEAD is on agent-os main; None when origin/main is unknown."""
    if git(agent_os, "rev-parse", "--verify", "--quiet", "refs/remotes/origin/main", check=False).returncode:
        return None
    return git(agent_os, "merge-base", "--is-ancestor", "HEAD", "refs/remotes/origin/main",
               check=False).returncode == 0


def agent_os_repo(agent_os: Path, given: str | None) -> str:
    if given:
        return given
    url = git_text(agent_os, "remote", "get-url", "origin", check=False)
    slug = repo_slug_from_url(url) if url.strip() else None
    if not slug:
        raise WorkspaceError("cannot tell the agent-os repository from its remote; pass --agent-os-repo")
    return slug


# --------------------------------------------------------------------------- the vendored copy


@dataclass
class VendorResult:
    files: int = 0
    added: int = 0
    changed: int = 0
    removed: int = 0
    manifest_sha256: str = ""
    strays: list[str] = field(default_factory=list)

    def summary(self) -> str:
        parts = [f"{count} {label}" for count, label in ((self.added, "added"), (self.changed, "changed"),
                                                           (self.removed, "removed")) if count]
        return f"{self.files} files" + (f": {', '.join(parts)}" if parts else ", unchanged")


def blob_id(data: bytes) -> str:
    """The Git blob id of a file's bytes, so a copied file can be compared with agent-os's."""
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def vendor_spec(agent_os: Path) -> tuple[str, list[str]]:
    """Where the copy goes and what it includes, from the checkout's template. An include entry
    may end with `!<pattern>` entries for files under it the copy leaves out."""
    spec = load_yaml_file(agent_os / TEMPLATE_REL / "TEMPLATE.yaml") or {}
    vendor = spec.get("vendor") or {}
    include = [str(entry).strip("/") for entry in vendor.get("include") or [] if str(entry).strip("/")]
    if not include:
        raise WorkspaceError("the agent-os template names nothing to copy (vendor.include in TEMPLATE.yaml)")
    include += [f"!{pattern}" for pattern in vendor.get("exclude") or []]
    return str(vendor.get("path") or DEFAULT_VENDOR_PATH).strip("/"), include


def vendored_root(workspace: Path, rel: str) -> Path:
    """The copy's folder: a plain relative path inside the workspace."""
    parts = rel.split("/") if rel else []
    if not parts or rel.startswith("/") or "\\" in rel or any(part in ("", ".", "..") for part in parts):
        raise WorkspaceError(f"agent_os.path {rel!r} is not a plain relative path in the workspace")
    root = (workspace / rel).resolve()
    if workspace.resolve() not in root.parents:
        raise WorkspaceError(f"agent_os.path {rel!r} leaves the workspace")
    return root


def vendor_entries(agent_os: Path, commit: str, include: list[str]) -> list[tuple[str, str, str]]:
    """(mode, blob id, path) of every file under `include` at `commit`, in Git's order, less any
    file a `!<pattern>` entry names."""
    excluded = [entry[1:] for entry in include if entry.startswith("!")]
    include = [entry for entry in include if not entry.startswith("!")]
    raw = git(agent_os, "ls-tree", "-r", "-z", commit, "--", *include).stdout
    entries = []
    for record in raw.split(b"\0"):
        if not record:
            continue
        meta, _, path = record.partition(b"\t")
        mode, kind, sha = meta.decode().split()
        name = path.decode("utf-8")
        if kind != "blob" or any(fnmatch.fnmatchcase(name, pattern) for pattern in excluded):
            continue
        if mode == "120000":
            raise WorkspaceError(f"agent-os {name} is a symbolic link, which the copy cannot hold")
        if "\n" in name or "\t" in name:
            raise WorkspaceError(f"agent-os {name!r} has a name the manifest cannot hold")
        entries.append((mode, sha, name))
    for wanted in include:
        if not any(name == wanted or name.startswith(wanted + "/") for _, _, name in entries):
            raise WorkspaceError(f"agent-os at {commit[:12]} has no {wanted}, which the copy includes")
    return entries


def read_blobs(repo: Path, shas: Iterable[str]) -> dict[str, bytes]:
    wanted = sorted(set(shas))
    if not wanted:
        return {}
    out = subprocess.run(["git", "cat-file", "--batch"], cwd=repo, input=("\n".join(wanted) + "\n").encode(),
                         capture_output=True, check=True).stdout
    blobs, at = {}, 0
    for _ in wanted:
        end = out.index(b"\n", at)
        sha, kind, size = out[at:end].decode().split()
        start = end + 1
        blobs[sha] = out[start:start + int(size)]
        at = start + int(size) + 1
    return blobs


def manifest_text(entries: list[tuple[str, str, str]]) -> str:
    return "".join(f"{mode} blob {sha}\t{name}\n" for mode, sha, name in entries)


def parse_manifest(text: str) -> dict[str, str]:
    """Path to blob id, from a manifest in `git ls-tree -r` form."""
    files = {}
    for number, line in enumerate(text.splitlines(), 1):
        if not line.strip():
            continue
        meta, tab, name = line.partition("\t")
        fields = meta.split()
        if not tab or len(fields) != 3 or fields[1] != "blob" or not re.fullmatch(r"[0-9a-f]{40}", fields[2]):
            raise WorkspaceError(f"{MANIFEST_NAME} line {number} is not `<mode> blob <id>\\t<path>`")
        files[name] = fields[2]
    return files


def vendored_strays(root: Path, names: set[str]) -> list[str]:
    """Files in the copy that agent-os does not have; Python's own caches are not counted."""
    strays = []
    for path in sorted(root.rglob("*")):
        if path.is_dir() or "__pycache__" in path.parts or path.suffix == ".pyc":
            continue
        rel = path.relative_to(root).as_posix()
        if rel != MANIFEST_NAME and rel not in names:
            strays.append(rel)
    return strays


def vendor_conflicts(root: Path, entries: list[tuple[str, str, str]], going: set[str]) -> list[str]:
    """What stands where agent-os now has a file or a folder, and is not the copy's to remove:
    found before anything changes, so a refused replacement leaves the copy whole."""
    conflicts = []
    for _, _, name in entries:
        target = root / name
        if target.is_dir():
            kept = [path.relative_to(root).as_posix() for path in sorted(target.rglob("*"))
                    if path.is_file() and "__pycache__" not in path.parts and path.suffix != ".pyc"
                    and path.relative_to(root).as_posix() not in going]
            if kept:
                conflicts.append(f"{name} is a file in agent-os, and the copy has a folder there holding {kept[0]}")
        for parent in Path(name).parents:
            if parent.as_posix() != "." and (root / parent).is_file() and parent.as_posix() not in going:
                conflicts.append(f"{parent.as_posix()} is a folder in agent-os, and the copy has a file there")
    return sorted(set(conflicts))


def attributes_line(rel: str) -> str:
    """The .gitattributes rule that keeps the copy's bytes as agent-os has them, on any host."""
    return f"/{rel}/** -text"


def ensure_attributes(workspace: Path, rel: str) -> bool:
    """Add the copy's rule to .gitattributes, keeping whatever else is there."""
    path = workspace / ".gitattributes"
    data = path.read_bytes() if path.is_file() else b""
    line = attributes_line(rel).encode()
    if line in data.splitlines():
        return False
    path.write_bytes(data + (b"" if not data or data.endswith(b"\n") else b"\n") + line + b"\n")
    return True


def vendor_copy(workspace: Path, agent_os: Path, commit: str, rel: str, include: list[str]) -> VendorResult:
    """Make `rel` hold agent-os's files under `include` at `commit`, exactly, with their manifest.
    Files an earlier copy's manifest lists and this one does not are removed; any other file
    is left in place and reported as a stray."""
    root = vendored_root(workspace, rel)
    entries = vendor_entries(agent_os, commit, include)
    result = VendorResult(files=len(entries))
    manifest_path = root / MANIFEST_NAME
    try:
        old = parse_manifest(manifest_path.read_text(encoding="utf-8")) if manifest_path.is_file() else {}
    except (WorkspaceError, UnicodeDecodeError):
        old = {}
    names = {name for _, _, name in entries}
    going = set(old) - names
    conflicts = vendor_conflicts(root, entries, going)
    if conflicts:
        shown = "; ".join(f"{rel}/{c}" for c in conflicts[:3]) + (f"; and {len(conflicts) - 3} more" if len(conflicts) > 3 else "")
        raise WorkspaceError(f"the copy cannot take agent-os {commit[:12]}: {shown}. Nothing was changed; move "
                             "those files out of the copy and run it again")
    blobs = read_blobs(agent_os, (sha for _, sha, _ in entries))
    for name in sorted(going):
        target = root / name
        if target.is_file():
            target.unlink()
            result.removed += 1
    # A folder that agent-os turned into a file now holds only Python's caches, if anything.
    for _, _, name in entries:
        if (root / name).is_dir():
            shutil.rmtree(root / name)
    for mode, sha, name in entries:
        target = root / name
        if target.is_file() and blob_id(target.read_bytes()) == sha:
            pass
        else:
            existed = target.is_file()
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(blobs[sha])
            if existed:
                result.changed += 1
            else:
                result.added += 1
        target.chmod(0o755 if mode == "100755" else 0o644)
    text = manifest_text(entries)
    root.mkdir(parents=True, exist_ok=True)
    write_bytes_if_changed(manifest_path, text.encode("utf-8"))
    for folder in sorted((p for p in root.rglob("*") if p.is_dir()), key=lambda p: len(p.parts), reverse=True):
        if not any(folder.iterdir()):
            folder.rmdir()
    result.manifest_sha256 = hashlib.sha256(text.encode("utf-8")).hexdigest()
    result.strays = vendored_strays(root, names)
    return result


def session_copy_problems(session_root: Path, inspected: Path | None) -> list[str]:
    """`inspect` runs on main, but a session reads the copy in the checkout it is in: with an item
    active, the item branch's. Check that copy too, against its own checkout's lock."""
    session_root = session_root.resolve()
    if inspected is None or session_root == inspected.resolve() or not (session_root / MANIFEST_NAME).is_file():
        return []
    top = git(session_root, "rev-parse", "--show-toplevel", check=False)
    if top.returncode != 0:
        return []
    checkout = Path(top.stdout.decode().strip())
    try:
        theirs = (load_yaml_file(checkout / "agent-os.lock.yaml") or {}).get("agent_os") or {}
    except WorkspaceError as exc:
        return [f"the copy this session reads, in {checkout}: {exc}"]
    if theirs.get("mode") != "vendored" or (checkout / str(theirs.get("path") or "")).resolve() != session_root:
        return []
    _, problems = vendored_problems(checkout, theirs)
    return [f"the copy this session reads, in {checkout}: {problem}" for problem in problems]


def vendored_problems(workspace: Path, agent: dict) -> tuple[Path | None, list[str]]:
    """Check a vendored copy against its manifest, and the manifest against the lock. Return the
    copy's folder, to read skills from, and what is wrong."""
    rel = str(agent.get("path") or "").strip("/")
    commit = str(agent.get("commit") or "")
    restore = f"restore it with `upgrade` from an agent-os checkout at {commit[:12]}"
    try:
        root = vendored_root(workspace, rel)
    except WorkspaceError as exc:
        return None, [f"agent-os.lock.yaml: {exc}"]
    manifest_path = root / MANIFEST_NAME
    if not manifest_path.is_file():
        return None, [f"{rel}/{MANIFEST_NAME} is missing, so the copy of agent-os cannot be checked; {restore}"]
    raw = manifest_path.read_bytes()
    problems = []
    if hashlib.sha256(raw).hexdigest() != str(agent.get("manifest_sha256") or ""):
        problems.append(f"{rel}/{MANIFEST_NAME} does not match the lock's manifest_sha256; {restore}")
    try:
        manifest = parse_manifest(raw.decode("utf-8"))
    except (WorkspaceError, UnicodeDecodeError) as exc:
        return root, problems + [f"{rel}/{MANIFEST_NAME}: {exc}"]
    edited, missing = [], []
    for name, sha in manifest.items():
        path = root / name
        if not path.is_file():
            missing.append(name)
        elif blob_id(path.read_bytes()) != sha:
            edited.append(name)
    for label, names in (("edited", edited), ("missing", missing),
                         ("not part of agent-os", vendored_strays(root, set(manifest)))):
        if names:
            shown = ", ".join(names[:5]) + (f" and {len(names) - 5} more" if len(names) > 5 else "")
            problems.append(f"{rel}: {len(names)} file{'s' if len(names) > 1 else ''} {label}: {shown}. The copy "
                            f"is agent-os at {commit[:12]} unchanged; {restore}")
    return root, problems


def build_first_items(args: argparse.Namespace, workspace: Path, template: Path, seeds: dict,
                      common: dict[str, Any], resuming: bool = False) -> list[tuple[str, str, str]]:
    """Return (item id, file text, queue reason) for each first item. When resuming an
    interrupted setup, items already present are this setup's own, so they neither renumber
    the reports nor count as IDs in use."""
    purpose = args.purpose
    seed = seeds[purpose]
    if purpose == "fix":
        if not args.bug and "bugs" in (args.later or []):
            return []
        if not args.bug:
            raise WorkspaceError("fix setup needs at least one --bug report, or --later bugs when they come "
                                 "after setup")
        existing = [] if resuming else existing_item_ids(workspace)
        reports = [(Path(report), read_report(report)) for report in args.bug]
        return bug_items(reports, existing, "Supplied by the owner; in the order given, not yet prioritized.")

    body_template = (template / seed["body_from"]).read_text(encoding="utf-8")
    values = dict(common)
    if purpose == "feature":
        if not args.spec and not args.request:
            raise WorkspaceError("feature setup needs a --request, at least one --spec design document, or both")
        for spec in args.spec:
            if not (workspace / spec).is_file():
                raise WorkspaceError(f"design document not found in the workspace: {spec}")
        values["specs"] = ([f"`{spec}`" for spec in args.spec] if args.spec
                           else ["None supplied: the architecture phase starts from the request above."])
        values["request"] = args.request or "Build what the design documents below describe."
        title = args.title or (f"Build {args.module} from its design documents" if args.spec
                               else f"Build {args.module}")
        reason = "The supplied design." if args.spec else "The owner's request."
    else:
        for doc in args.doc:
            if not (workspace / doc).is_file():
                raise WorkspaceError(f"overview document not found in the workspace: {doc}")
        values["docs"] = [f"`{doc}`" for doc in args.doc]
        values["request"] = args.request or f"Review the whole module, `{args.source_path}`."
        title = args.title or f"Review {args.module}"
        reason = "The requested review."
    body = render_template(body_template, values, "text", seed["body_from"])
    item_id = seed["id"]
    return [(item_id, queued_item_text(queued_header(item_id, seed["type"], title), body), reason)]


def read_report(report: str) -> str:
    path = Path(report)
    if not path.is_file():
        raise WorkspaceError(f"bug report not found: {report}")
    return read_verbatim(path)


def bug_items(reports: list[tuple[Path, str]], existing: list[str], reason: str) -> list[tuple[str, str, str]]:
    """(item id, file text, queue reason) for each bug report, in the order given: a report with an
    item header keeps its ID; any other is numbered after the highest BUG number in use."""
    items = []
    headers = [split_front_matter(text)[0] for _, text in reports]
    given = [str(h["id"]) for h in headers if h and h.get("id")]
    repeated = sorted({i for i in given if given.count(i) > 1} | (set(given) & set(existing)))
    if repeated:
        raise WorkspaceError(f"item IDs supplied twice or already in use: {', '.join(repeated)}")
    taken = set(existing) | set(given)
    number = max([int(m.group(1)) for m in (re.match(r"BUG-(\d+)", i) for i in taken) if m] or [0])
    for (path, text), header in zip(reports, headers):
        if header and header.get("id"):
            item_id = str(header["id"])
            if not ITEM_ID.match(item_id):
                raise WorkspaceError(f"{path}: item id {item_id!r} does not follow the contract")
            items.append((item_id, text, "Supplied with an item header; not yet prioritized."))
            continue
        number += 1
        item_id = f"BUG-{number:03d}"
        items.append((item_id, queued_item_text(queued_header(item_id, "bug", title_from_report(text, path.stem)), text),
                      reason))
    return items


def existing_item_ids(workspace: Path) -> list[str]:
    items_dir = workspace / "items"
    if not items_dir.is_dir():
        return []
    ids = []
    for path in items_dir.iterdir():
        if path.is_file() and path.suffix == ".md":
            ids.append(path.stem)
        elif path.is_dir():
            ids.append(path.name)
    return ids


def setup(args: argparse.Namespace) -> SetupResult:
    workspace = Path(args.workspace).resolve()
    agent_os = Path(args.agent_os).resolve()
    if not is_git_repo(workspace):
        raise WorkspaceError(f"{workspace} is not a Git repository; commit what was supplied first")
    if current_branch(workspace) != "main":
        raise WorkspaceError(
            f"{workspace} is on {current_branch(workspace) or 'a detached HEAD'}; setup works on main "
            "(rename the branch with `git branch -M main`)")
    template = agent_os / TEMPLATE_REL
    spec = load_yaml_file(template / "TEMPLATE.yaml")
    if args.purpose not in PURPOSES:
        raise WorkspaceError(f"purpose must be one of {', '.join(PURPOSES)}")

    result = SetupResult()
    seeds = spec["seeds"]
    result.first_runbook = seeds[args.purpose]["runbook"]
    # QUEUE.yaml is written last, after the first items, so it marks a finished setup. A
    # manifest without a queue is an interrupted setup: finish it, keeping what exists.
    already = (workspace / "QUEUE.yaml").exists()
    interrupted = not already and (workspace / "WORKSPACE.yaml").exists()

    commit = agent_os_commit(agent_os)
    if agent_os_on_main(agent_os) is False:
        result.gaps.append(f"agent-os {commit[:12]} is not on agent-os main; a branch commit can disappear")
    mode, vendored_rel = args.agent_os_mode, None
    lock_path = workspace / "agent-os.lock.yaml"
    if not already and lock_path.exists():
        # Finishing an interrupted setup keeps the lock it wrote, so the copy must follow that lock.
        pinned = (load_yaml_file(lock_path) or {}).get("agent_os") or {}
        if str(pinned.get("commit") or "") != commit:
            raise WorkspaceError(
                f"the interrupted setup pinned agent-os {str(pinned.get('commit'))[:12]}, and {agent_os} is at "
                f"{commit[:12]}; check out {str(pinned.get('commit'))[:12]} there and run setup again to finish it")
        mode = str(pinned.get("mode") or mode)
        vendored_rel = pinned.get("path")
    args.source_path = normalized_source_path(args.source_path)
    validation = list(args.validation or [])
    if not validation:
        result.gaps.append("no validation commands: the coordinator cannot check a builder's claim")
    handback = args.handback or None
    if not args.handback:
        result.gaps.append("handback method not chosen")
    later = list(dict.fromkeys(args.later or []))
    if "bugs" in later and args.purpose != "fix":
        raise WorkspaceError("--later bugs is for a fix workspace")
    source_here = (workspace / args.source_path).exists()
    if "source" in later and source_here:
        raise WorkspaceError(f"the source is already at {args.source_path}: leave out --later source")
    if not source_here and "source" not in later:
        if args.purpose == "feature":
            result.gaps.append(f"source path {args.source_path} does not exist yet")
        else:
            raise WorkspaceError(f"source path not found in the workspace: {args.source_path}; if it comes "
                                 "after setup, say so with --later source")
    if source_here:
        brought = git_text(workspace, "log", "-1", "--format=%H", "--", args.source_path).strip()
        source = {"state": "received", "commit": brought or None, "received_on": args.date or today()}
    else:
        source = {"state": "pending" if "source" in later else "not yet built", "commit": None,
                  "received_on": None}
    if args.domain_rules:
        rules_text = read_verbatim(Path(args.domain_rules)).strip()
        domain_rules = "### Module rules, from the supplied documents\n\n" + rules_text
    else:
        domain_rules = "No module rules were found in the supplied documents."

    common: dict[str, Any] = {
        "module_name": args.module,
        "repository": args.repository,
        "purpose": args.purpose,
        "source_path": args.source_path,
        "mandate": args.mandate,
        "set_on": args.date or today(),
        "supplied": args.supplied,
        "validation": validation,
        "handback": handback,
        "domain_rules": domain_rules,
        "agent_os_repo": agent_os_repo(agent_os, args.agent_os_repo),
        "agent_os_commit": commit,
        "requires": list(args.requires or ["python3", "git"]),
        "set_up_by": f"os-setup-module at agent-os {commit[:12]}",
        "agent_os_mode": mode,
        "source": source,
        "pending": later,
        "deployment_facts": "\n".join(
            f"- DF-{number:02d} ({args.date or today()}): {' '.join(str(fact).split())}"
            for number, fact in enumerate(args.deployment_fact, 1))
        or "None recorded yet. Until one is, a design that needs it asks you once.",
        "agent_os_path": None,
        "agent_os_manifest": None,
    }

    first_items = (build_first_items(args, workspace, template, seeds, common, interrupted)
                   if not already else [])
    if interrupted:
        result.gaps.append("finished an interrupted setup: kept the files it had written and made "
                           "any first items and the queue still missing")
    if already:
        ignored = [f"--{name} {value}" for name in ("bug", "spec", "doc")
                   for value in getattr(args, name) or []]
        if ignored:
            result.gaps.append("already set up, so these were not made into items: " + ", ".join(ignored))
    # A supplied bug already placed in the backlog keeps its file but takes no queue entry.
    queued_first = [(item_id, text, reason) for item_id, text, reason in first_items
                    if ((split_front_matter(text)[0] or {}).get("state") or "queued") != "backlog"]
    if queued_first:
        common["first_item"] = queued_first[0][0]
    elif "bugs" in later and not already:
        common["first_item"] = "the first bug, once the reports arrive"
    else:
        common["first_item"] = first_queued(workspace) or "the first item on the board"
    result.first_item = common["first_item"]
    common["first_runbook"] = result.first_runbook
    common["queue"] = [{"id": item_id, "reason": reason, "depends_on": []}
                       for item_id, _, reason in queued_first]

    # The copy is made once, with the workspace, after every input is checked; after that only
    # `upgrade` changes it.
    if mode == "vendored" and not already:
        rel, include = vendor_spec(agent_os)
        rel = str(vendored_rel or rel).strip("/")
        copied = vendor_copy(workspace, agent_os, commit, rel, include)
        if ensure_attributes(workspace, rel):
            result.created.append(f".gitattributes: {attributes_line(rel)}, so every clone keeps the copy's bytes")
        common["agent_os_path"] = rel
        common["agent_os_manifest"] = copied.manifest_sha256
        result.created.append(f"{rel}/: agent-os {commit[:12]}, {copied.summary()}")
        result.gaps += [f"{rel}/{stray}: not part of agent-os; move it out of the copy" for stray in copied.strays]

    runtimes = set(args.runtime or ["claude", "chatgpt"])
    def write_file(entry: dict) -> None:
        target = workspace / entry["to"]
        if target.exists():
            result.kept.append(entry["to"])
            return
        text = (template / entry["from"]).read_text(encoding="utf-8")
        rendered = render_template(text, common, entry["format"], entry["from"])
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(rendered, encoding="utf-8")
        result.created.append(entry["to"])

    entries = [e for e in spec["files"] if not (e.get("runtime") and e["runtime"] not in runtimes)]
    for entry in entries:
        if entry["to"] != "QUEUE.yaml":
            write_file(entry)

    for item_id, text, _ in first_items:
        target = workspace / "items" / f"{item_id}.md"
        if target.exists() or (workspace / "items" / item_id).exists():
            result.kept.append(f"items/{item_id}.md")
            continue
        write_verbatim(target, text)
        result.created.append(f"items/{item_id}.md")

    for entry in entries:
        if entry["to"] == "QUEUE.yaml":
            write_file(entry)

    result.rendered = render(workspace)
    return result


# --------------------------------------------------------------------------- intake


@dataclass
class IntakeResult:
    added: list[str] = field(default_factory=list)
    skipped: list[str] = field(default_factory=list)
    changed: list[str] = field(default_factory=list)
    to_fill: list[str] = field(default_factory=list)
    found: list[str] = field(default_factory=list)
    by_hand: list[str] = field(default_factory=list)
    rendered: list[str] = field(default_factory=list)


def set_top_level(text: str, key: str, value: Any, comment: str) -> str:
    """Set a top-level key whose value fits on its line, keeping every other line; add it, with
    its comment, where it is missing. Refused when the result would change anything else."""
    line = f"{key}: {flow(value)}"
    pattern = re.compile(rf"^{re.escape(key)}:[^\n]*$", re.M)
    found = pattern.findall(text)
    lines = text.split("\n")
    at = next((i for i, current in enumerate(lines) if re.match(rf"{re.escape(key)}:", current)), None)
    if len(found) > 1 or (at is not None and at + 1 < len(lines) and lines[at + 1].startswith((" ", "-"))):
        raise WorkspaceError(f"WORKSPACE.yaml: {key} is not a one-line value; set it to {flow(value)} by hand")
    updated = (pattern.sub(lambda _: line, text, count=1) if found
               else text.rstrip("\n") + f"\n# {comment}\n{line}\n")
    before, after = yaml.safe_load(text) or {}, yaml.safe_load(updated) or {}
    if after != {**before, key: value}:
        raise WorkspaceError(f"WORKSPACE.yaml: could not set {key} on its own; set it to {flow(value)} by hand")
    return updated


@dataclass
class FiledBug:
    """A bug report as the workspace holds it: its queued file, or the BUG.md it became."""
    text: str
    queued: bool


def filed_bugs(workspace: Path) -> dict[str, FiledBug]:
    """Every bug item's original report, by item ID. Feature and review requests are not bug
    reports, even where they quote one."""
    bugs = {}
    items_dir = workspace / "items"
    if items_dir.is_dir():
        for path in sorted(items_dir.iterdir()):
            if path.is_file() and path.suffix == ".md":
                header = split_front_matter(read_verbatim(path))[0] or {}
                if header.get("type") == "bug":
                    bugs[path.stem] = FiledBug(read_verbatim(path), header.get("state", "queued") == "queued")
            elif path.is_dir() and (path / "BUG.md").is_file():
                bugs[path.name] = FiledBug(read_verbatim(path / "BUG.md"), False)
    return bugs


def report_body(text: str) -> str:
    header, body = split_front_matter(text)
    return (body if header else text).strip()


def same_report(filed: str, report: str) -> bool:
    """Whether a filed bug began as this report: the same text, or the same text with the
    investigations a bug file gains appended below it."""
    held, given = report_body(filed), report_body(report)
    if not given:
        return False
    if held == given:
        return True
    return held.startswith(given) and held[len(given):].lstrip().startswith("## Investigation")


def queue_with_entries(text: str, entries: list[dict]) -> str:
    """QUEUE.yaml with entries added at the end of its items, every other line as it was."""
    lines = [f"- {flow(entry)}" for entry in entries]
    empty = re.compile(r"^items:[ \t]*(?:\n[ \t]+)?\[\][ \t]*$", re.M)
    rows = text.split("\n")
    key = next((i for i, row in enumerate(rows) if re.match(r"items:\s*$", row)), None)
    first = next((row for row in rows[key + 1:] if row.strip() and not row.startswith("#")), "") if key is not None else ""
    if empty.search(text):
        updated = empty.sub(lambda _: "items:\n" + "\n".join("  " + line for line in lines), text, count=1)
    elif key is not None and first.startswith("- "):
        # The list sits at the key's own indentation, as a plain YAML dump writes it: add after its
        # last entry, at the same column.
        last = key
        for i in range(key + 1, len(rows)):
            row = rows[i]
            if row.startswith("- ") or (row[:1] in (" ", "\t") and row.strip()):
                last = i
            elif row.strip() and not row.startswith("#"):
                break
        updated = "\n".join(rows[:last + 1] + lines + rows[last + 1:])
    else:
        updated = text
        for line in lines:
            updated = insert_under(updated, ("items",), line)
    before = yaml.safe_load(text) or {}
    try:
        after = yaml.safe_load(updated) or {}
    except yaml.YAMLError:
        after = None
    if after != {**before, "items": list(before.get("items") or []) + entries}:
        raise WorkspaceError("QUEUE.yaml: the entries could not be added in place; add them by hand at the end "
                             "of items, then run intake again:\n  " + "\n  ".join(lines))
    return updated


def relocated_texts(workspace: Path, old: str, new: str) -> tuple[dict[Path, str], list[str]]:
    """Where the planned source path is named: the files setup wrote, and queued feature and
    review requests, follow the source to where it landed; anything else that names it, a bug
    report the owner wrote included, is listed to be checked by hand."""
    planned = re.compile(r"`" + re.escape(old) + r"(?=[`/])")

    def moved(text: str) -> str:
        # One pass, so a new path that begins with the planned one is not moved twice.
        return planned.sub(lambda _: f"`{new}", text)

    updated: dict[Path, str] = {}
    for name in ("AGENTS.md", "README.md"):
        path = workspace / name
        if path.is_file() and moved(read_verbatim(path)) != read_verbatim(path):
            updated[path] = moved(read_verbatim(path))
    mentions = []
    items_dir = workspace / "items"
    for path in sorted(items_dir.glob("*.md")) if items_dir.is_dir() else []:
        text = read_verbatim(path)
        header = split_front_matter(text)[0] or {}
        if header.get("state", "queued") == "queued" and header.get("type") in ("review", "feature", "slice"):
            if moved(text) != text:
                updated[path] = moved(text)
        elif old in text:
            mentions.append(path.relative_to(workspace).as_posix())
    for folder in ("context", "decisions"):
        for path in sorted((workspace / folder).rglob("*")) if (workspace / folder).is_dir() else []:
            if path.is_file() and path.suffix in (".md", ".yaml") and path.relative_to(workspace).as_posix() != PAGE \
                    and old in path.read_text(encoding="utf-8", errors="replace"):
                mentions.append(path.relative_to(workspace).as_posix())
    return updated, mentions


def source_findings(workspace: Path, path: str) -> list[str]:
    """What the arrived source holds that setup would have read for the checks and the page:
    package scripts, make targets, build files and documents. Listed, never adopted: the session
    judges each."""
    root = workspace / path
    found = []
    package = root / "package.json"
    if package.is_file():
        try:
            scripts = sorted((json.loads(package.read_text(encoding="utf-8")).get("scripts") or {}).keys())
        except (ValueError, AttributeError):
            scripts = []
        found.append(f"{path}/package.json" + (f", scripts: {', '.join(scripts)}" if scripts else ", no scripts"))
    for name in ("Makefile", "makefile"):
        if (root / name).is_file():
            targets = re.findall(r"^([A-Za-z][\w-]*):", (root / name).read_text(encoding="utf-8", errors="replace"), re.M)
            found.append(f"{path}/{name}" + (f", targets: {', '.join(sorted(set(targets)))}" if targets else ""))
    for name in ("pyproject.toml", "setup.cfg", "tox.ini", "Cargo.toml", "go.mod", "pom.xml", "build.gradle"):
        if (root / name).is_file():
            found.append(f"{path}/{name}")
    documents = sorted(p.relative_to(workspace).as_posix() for p in root.iterdir()
                       if p.is_file() and p.suffix.lower() in (".md", ".txt", ".rst")) if root.is_dir() else []
    documents += [f"{path}/docs/"] if (root / "docs").is_dir() else []
    if documents:
        found.append("documents: " + ", ".join(documents))
    return found


def intake(workspace: Path, bugs: list[str], source: bool, source_path: str | None = None,
           more_bugs: bool = False, date: str | None = None) -> IntakeResult:
    """Take inputs that arrive after setup. `source`: record the source committed at the source
    path (or at `source_path`, where it landed instead). `bugs`: queue each report verbatim, in the
    order given; a report already an item adds nothing, so running it twice is safe. Everything is
    checked before anything is written."""
    require_main(workspace)
    if not bugs and not source:
        raise WorkspaceError("intake takes --source, --bug <file>, or both")
    result = IntakeResult()
    manifest_file = workspace / "WORKSPACE.yaml"
    manifest_text = manifest_file.read_text(encoding="utf-8")
    manifest = yaml.safe_load(manifest_text) or {}
    pending = [str(entry) for entry in manifest.get("pending") or []]
    control = load_record(workspace, "CONTROL.yaml", {})
    open_ids = [str(e.get("id")) for e in control.get("open_items") or [] if isinstance(e, dict)]
    updates: list[tuple[str, Any, str]] = []
    arrived = ""
    relocated: dict[Path, str] = {}

    if source:
        path = normalized_source_path(source_path or str(manifest.get("source_path") or ""))
        if not (workspace / path).exists():
            raise WorkspaceError(f"the source is not at {path}: commit it there first, or name where it landed "
                                 "with --source-path")
        if not git_text(workspace, "ls-files", "--", path).strip():
            raise WorkspaceError(f"{path} is not committed: commit the source as received, alone, then run intake")
        if git_text(workspace, "status", "--porcelain", "--", path).strip():
            raise WorkspaceError(f"{path} has uncommitted changes: the record names the commit that brought it in")
        brought = git_text(workspace, "log", "-1", "--format=%H", "--", path).strip()
        old = manifest.get("source") if isinstance(manifest.get("source"), dict) else {}
        if old.get("state") == "received" and old.get("commit") == brought and path == manifest.get("source_path"):
            result.skipped.append(f"the source: already recorded, at {path} in {brought[:12]}")
        else:
            # Only a source still to come arrives for the first time. A workspace set up before
            # sources were recorded holds the one it was set up with, as received.
            first = old.get("state") == "pending" or "source" in pending
            if not first and open_ids:
                held = (f"in {str(old['commit'])[:12]}" if old.get("commit")
                        else f"at {manifest.get('source_path')}")
                raise WorkspaceError(f"{', '.join(open_ids)} {'is' if len(open_ids) == 1 else 'are'} open on the "
                                     f"source {held}: record a new source when no item is open")
            if path != manifest.get("source_path"):
                updates.append(("source_path", path, "Where the module source and tests live in the workspace."))
                relocated, mentions = relocated_texts(workspace, str(manifest.get("source_path") or ""), path)
                result.by_hand += [f"{name} names the planned path, {manifest.get('source_path')}: check it"
                                   for name in mentions]
            updates.append(("source", {"state": "received", "commit": brought, "received_on": date or today()},
                            "The source: received, with the commit that brought it in, or pending."))
            result.changed.append(f"the source: {path}, received in {brought[:12]}")
            arrived = brought[:12]
            result.found = source_findings(workspace, path)
            pending = [entry for entry in pending if entry != "source"]

    queue_file = workspace / "QUEUE.yaml"
    queue_text = queue_file.read_text(encoding="utf-8")
    queue = load_yaml_file(queue_file) or {}
    if not isinstance(queue, dict) or not isinstance(queue.get("items") or [], list):
        raise WorkspaceError("QUEUE.yaml: items is not a list; repair it, then run intake again")
    queued_ids = {str(e.get("id")) for e in queue.get("items") or [] if isinstance(e, dict)}
    reason = "Supplied by the owner after setup; in the order given, not yet prioritized."
    new_items: list[tuple[str, str, str]] = []
    restored: list[str] = []
    if bugs:
        filed = filed_bugs(workspace)
        reports: list[tuple[Path, str]] = []
        for report in bugs:
            text = read_report(report)
            header = split_front_matter(text)[0] or {}
            given = str(header["id"]) if header.get("id") else None
            # A report's own ID is its identity; a report without one is matched against the
            # bug reports already filed, never against what another item quotes.
            if given is not None:
                match = given if given in filed and same_report(filed[given].text, text) else None
                if given in filed and match is None:
                    raise WorkspaceError(f"{report}: {given} is already a different bug report; give this one "
                                         "another ID, or none")
            else:
                match = next((item_id for item_id, bug in filed.items() if same_report(bug.text, text)), None)
            if match is None and any(text == earlier for _, earlier in reports):
                result.skipped.append(f"{report}: given twice in this intake")
                continue
            if match is None:
                reports.append((Path(report), text))
                continue
            # Filed already. A queued bug the queue lacks is from an intake that stopped before
            # the queue was written: its entry is restored.
            if filed[match].queued and match not in queued_ids and match not in open_ids and match not in restored:
                restored.append(match)
            else:
                result.skipped.append(f"{report}: already {match}")
        new_items = bug_items(reports, existing_item_ids(workspace), reason)
        if not more_bugs:
            pending = [entry for entry in pending if entry != "bugs"]
    queued = [(item_id, reason) for item_id in restored] + [
        (item_id, why) for item_id, text, why in new_items
        if ((split_front_matter(text)[0] or {}).get("state") or "queued") != "backlog"]
    if queued:
        queue_text = queue_with_entries(queue_text, [{"id": item_id, "reason": why, "depends_on": []}
                                                     for item_id, why in queued])

    if pending != [str(entry) for entry in manifest.get("pending") or []]:
        updates.append(("pending", pending, "Inputs still to come: source, bugs. `intake` takes each when it arrives."))
    for key, value, comment in updates:
        manifest_text = set_top_level(manifest_text, key, value, comment)

    # Everything is checked and prepared; now written: the items, then the queue, the manifest
    # and the page.
    for item_id, text, _ in new_items:
        write_verbatim(workspace / "items" / f"{item_id}.md", text)
        result.added.append(item_id)
    result.added += [f"{item_id}: its queue entry, which an earlier intake did not write" for item_id in restored]
    if queued:
        queue_file.write_text(queue_text, encoding="utf-8")
    if updates:
        manifest_file.write_text(manifest_text, encoding="utf-8")
    for path, text in relocated.items():
        write_verbatim(path, text)
    if relocated:
        result.changed.append("the planned source path, followed to where it landed, in: " +
                              ", ".join(p.relative_to(workspace).as_posix() for p in relocated))
    page = workspace / PAGE
    if arrived and page.is_file():
        # What the page says about the source was written before it came: mark it to be checked.
        text = page.read_text(encoding="utf-8")
        for heading in ("## What it is for", "## Read first", "## Where it sits in the app"):
            note = f"{FILL} the source arrived in {arrived}: check this section against it and update it. -->"
            match = re.search(rf"^{re.escape(heading)}\s*$(.*?)(?=^## |\Z)", text, re.M | re.S)
            if match and note not in match.group(1):
                text = text[:match.end()].rstrip("\n") + f"\n\n{note}\n\n" + text[match.end():].lstrip("\n")
                result.to_fill.append(heading[3:])
        page.write_text(text, encoding="utf-8")
    result.rendered = render(workspace)
    return result


def first_queued(workspace: Path) -> str | None:
    queue_path = workspace / "QUEUE.yaml"
    if not queue_path.exists():
        return None
    queue = load_yaml_file(queue_path) or {}
    for entry in queue.get("items") or []:
        if isinstance(entry, dict) and entry.get("id"):
            return str(entry["id"])
    return None


# --------------------------------------------------------------------------- items


@dataclass
class Item:
    id: str
    type: str | None = None
    title: str | None = None
    state: str | None = None
    severity: str | None = None
    parent: str | None = None
    branch: str | None = None
    gates: list = field(default_factory=list)
    method: str | None = None
    investigation: str | None = None
    disposition: str | None = None
    exposure: str | None = None
    group: str | None = None
    started_commit: str | None = None
    next_action: str | None = None
    cards: list[tuple[str, str]] = field(default_factory=list)
    where: str = ""
    problems: list[str] = field(default_factory=list)


def section(text: str, heading: str) -> str:
    match = re.search(rf"^## {re.escape(heading)}\s*$(.*?)(?=^## |\Z)", text, re.M | re.S)
    return match.group(1) if match else ""


ANSWERED = re.compile(r"^\s*(?:[-*]\s+)?(?:\*\*)?Answered(?:\*\*)?:", re.M)


def parse_next(text: str) -> tuple[str | None, list[tuple[str, str]]]:
    """The next action, and the decision cards still open: a card with an `Answered:` line is
    the owner's answered one, kept until the item folds it, and holds nothing up."""
    next_lines = [line.strip() for line in section(text, "Next action").splitlines() if line.strip()]
    next_action = next_lines[0] if next_lines else None
    cards = []
    for match in re.finditer(r"^### (DC-\d+):\s*(.+?)\s*$(.*?)(?=^### |\Z)", section(text, "Decision cards"),
                             re.M | re.S):
        if not ANSWERED.search(match.group(3)):
            cards.append((match.group(1), match.group(2)))
    return next_action, cards


def item_from_record(item_id: str, record: Any, next_text: str | None, where: str) -> Item:
    item = Item(id=item_id, where=where)
    if not isinstance(record, dict):
        item.problems.append(f"{where}: ITEM.yaml is not readable YAML mapping")
        return item
    item.type = record.get("type")
    item.title = record.get("title")
    item.state = record.get("state")
    item.severity = record.get("severity")
    item.parent = record.get("parent")
    item.branch = record.get("branch")
    item.gates = record.get("gates") or []
    item.investigation = record.get("investigation")
    item.disposition = record.get("disposition")
    item.exposure = record.get("exposure")
    item.group = record.get("group")
    started = record.get("started_on")
    item.method = started.get("method") if isinstance(started, dict) else None
    item.started_commit = (str(started.get("agent_os_commit")) if isinstance(started, dict)
                           and started.get("agent_os_commit") else None)
    if record.get("id") != item_id:
        item.problems.append(f"{where}: ITEM.yaml id {record.get('id')!r} does not match {item_id}")
    if next_text:
        item.next_action, item.cards = parse_next(next_text)
    return item


def item_from_queued(path: Path) -> Item:
    header, _ = split_front_matter(path.read_text(encoding="utf-8"))
    item = Item(id=path.stem, where=f"items/{path.name}")
    if header is None:
        item.problems.append(f"items/{path.name}: no item header")
        return item
    item.type = header.get("type")
    item.title = header.get("title")
    item.state = header.get("state")
    item.severity = header.get("severity")
    item.parent = header.get("parent")
    item.investigation = header.get("investigation")
    item.disposition = header.get("disposition")
    item.exposure = header.get("exposure")
    item.group = header.get("group")
    if header.get("id") != path.stem:
        item.problems.append(f"items/{path.name}: header id {header.get('id')!r} does not match the file name")
    return item


def parse_record(text: str) -> Any:
    try:
        return yaml.safe_load(text)
    except yaml.YAMLError:
        return "unreadable"


def read_from_ref(workspace: Path, ref: str, path: str) -> str | None:
    proc = git(workspace, "show", f"{ref}:{path}", check=False)
    if proc.returncode != 0:
        return None
    return proc.stdout.decode("utf-8", "replace")


def resolve_branch(workspace: Path, branch: str) -> str | None:
    if not is_git_repo(workspace):
        return None
    for ref in (f"refs/heads/{branch}", f"refs/remotes/origin/{branch}"):
        if git(workspace, "rev-parse", "--verify", "--quiet", ref, check=False).returncode == 0:
            return ref
    return None


def collect_items(workspace: Path, control: dict) -> dict[str, Item]:
    items: dict[str, Item] = {}
    items_dir = workspace / "items"
    if items_dir.is_dir():
        for path in sorted(items_dir.iterdir()):
            if path.is_file() and path.suffix == ".md":
                items[path.stem] = item_from_queued(path)
            elif path.is_dir() and (path / "ITEM.yaml").exists():
                next_path = path / "NEXT.md"
                next_text = next_path.read_text(encoding="utf-8") if next_path.exists() else None
                record = parse_record((path / "ITEM.yaml").read_text(encoding="utf-8"))
                items[path.name] = item_from_record(path.name, record, next_text, f"items/{path.name}")
    for entry in control.get("open_items") or []:
        if not isinstance(entry, dict) or not entry.get("id"):
            continue
        item_id = str(entry["id"])
        branch = entry.get("branch") or f"item/{item_id}"
        ref = resolve_branch(workspace, branch)
        if ref is None:
            item = items.get(item_id) or Item(id=item_id, where="CONTROL.yaml")
            item.problems.append(f"{item_id}: branch {branch} not found")
            item.branch = branch
            items[item_id] = item
            continue
        record_text = read_from_ref(workspace, ref, f"items/{item_id}/ITEM.yaml")
        if record_text is None:
            item = items.get(item_id) or Item(id=item_id, where=branch)
            item.branch = branch
            item.problems.append(f"{item_id}: {branch} has no items/{item_id}/ITEM.yaml")
            items[item_id] = item
            continue
        next_text = read_from_ref(workspace, ref, f"items/{item_id}/NEXT.md")
        item = item_from_record(item_id, parse_record(record_text), next_text, branch)
        item.branch = branch
        items[item_id] = item
    return items


# --------------------------------------------------------------------------- deployment facts

FACT_LINE = re.compile(r"^\s*[-*]\s*(DF-\d+)\s*\((\d{4}-\d{2}-\d{2})\)\s*:\s*(.*?)\s*$")
CITATION = re.compile(r"\b(DF-\d+),\s*(\d{4}-\d{2}-\d{2})\b")
REASSESSED = re.compile(r"^\s*[-*]\s*Reassessed:\s*`?([^\s`]+?)(?::\d+)?`?\s*[·|]\s*(DF-\d+)\s+(\d{4}-\d{2}-\d{2})\s*->\s*"
                        r"(\d{4}-\d{2}-\d{2}|removed)\b", re.M)
FACT_SCAN_ROOTS = ("items", "context", "decisions/IN-FORCE.md")
FACT_SCAN_SUFFIXES = (".md", ".yaml", ".yml")
# The architect's returns are advice: a call lives where it was applied, so only that place is
# checked. decisions/DECISIONS.md is history; the rulings in force are read from IN-FORCE.md.
ADVICE_RECORDS = re.compile(r"^(QUEUE-PASS|FACT-PASS|TERMINAL-TRIAGE|SCOPE|ADVICE-r\d+)\.md$")


@dataclass
class Fact:
    id: str
    date: str
    words: str
    was: list[str] = field(default_factory=list)   # earlier wordings kept under the same date


@dataclass
class Citation:
    path: str
    line: int
    fact: str
    date: str


@dataclass
class FactState:
    facts: dict[str, Fact] = field(default_factory=dict)
    citations: list[Citation] = field(default_factory=list)
    stale: list[tuple[Citation, str]] = field(default_factory=list)
    reassessed: dict[tuple[str, str, str], list[tuple[str, str]]] = field(default_factory=dict)
    problems: list[str] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)


def parse_facts(authority_text: str) -> tuple[dict[str, Fact], list[str], list[str]]:
    """The facts in AUTHORITY.md's "Deployment facts": (facts, problems, notes)."""
    facts: dict[str, Fact] = {}
    problems, notes = [], []
    current: Fact | None = None
    for line in section(authority_text, "Deployment facts").splitlines():
        match = FACT_LINE.match(line)
        if match:
            fact_id, date, words = match.groups()
            current = None
            if fact_id in facts:
                problems.append(f"AUTHORITY.md lists {fact_id} twice")
                continue
            current = facts[fact_id] = Fact(fact_id, date, " ".join(words.split()))
        elif current is not None and re.match(r"\s*(?:[-*]\s+)?was:", line):
            earlier = re.match(r'\s*(?:[-*]\s+)?was:\s*"?(.*?)"?\s*(?:\(until [^)]*\))?\s*$', line).group(1)
            current.was.append(" ".join(earlier.split()))
        elif line.strip().startswith(("- ", "* ")):
            current = None
            notes.append(f"AUTHORITY.md: a deployment fact without an id and date cannot be cited: "
                         f"{line.strip()[2:][:80]}")
        elif current is not None and line[:1].isspace() and line.strip():
            current.words = " ".join((current.words + " " + line).split())  # a wrapped fact
        else:
            current = None
    return facts, problems, notes


def reworded_facts(workspace: Path, facts: dict[str, Fact]) -> list[str]:
    """A fact whose words differ from a committed version's under the same id and date, without
    that earlier wording kept below it as `was:`: a rewording keeps its date only on the record."""
    if not is_git_repo(workspace):
        return []
    shas = git_text(workspace, "log", "--format=%H", "--", "AUTHORITY.md", check=False).split()
    problems: dict[str, str] = {}
    for sha in shas:
        text = read_from_ref(workspace, sha, "AUTHORITY.md")
        if text is None:
            continue
        for fact_id, old in parse_facts(text)[0].items():
            now = facts.get(fact_id)
            if now and now.date == old.date and now.words != old.words and old.words not in now.was \
                    and fact_id not in problems:
                problems[fact_id] = (f"AUTHORITY.md: {fact_id} changed under its date {old.date}: a changed "
                                     "fact takes a new date; a rewording keeps its date with the earlier wording "
                                     "below it, as `was: \"<earlier wording>\" (until <date>)`")
    return list(problems.values())


def citations_in(text: str, path: str) -> list[Citation]:
    """Every `(DF-01, 2026-12-01)` in a record, wherever it sits: an `exposure` line by convention,
    a table's column, or a line that wraps between the id and the date. The line is where the
    id is."""
    return [Citation(path, text.count("\n", 0, m.start()) + 1, m.group(1), m.group(2))
            for m in CITATION.finditer(text)]


def cited_record(rel: str) -> bool:
    """Whether a workspace path is a record whose fact citations are checked."""
    if not rel.endswith(FACT_SCAN_SUFFIXES) or rel.startswith("context/specs/"):
        return False
    if ADVICE_RECORDS.match(rel.rsplit("/", 1)[-1]):
        return False
    return rel == "decisions/IN-FORCE.md" or rel.startswith(("items/", "context/"))


def reassessed_in(citation: Citation, current: str, reassessed: dict[tuple[str, str, str], list[tuple[str, str]]]) -> str | None:
    """The pass record holding a mark that reassessed this citation against the fact's current
    date. A mark names a record, or a folder (ending in `/`) for every citation beneath it."""
    parts = citation.path.split("/")
    scopes = [citation.path] + ["/".join(parts[:n]) + "/" for n in range(len(parts) - 1, 0, -1)]
    for scope in scopes:
        for new, rel in reassessed.get((scope, citation.fact, citation.date), ()):
            if new == current:
                return rel
    return None


def stale_reason(citation: Citation, facts: dict[str, Fact], reassessed: dict[tuple[str, str, str], list[tuple[str, str]]]) -> str | None:
    fact = facts.get(citation.fact)
    if fact is not None and fact.date == citation.date:
        return None
    current = fact.date if fact is not None else "removed"
    if reassessed_in(citation, current, reassessed):
        return None
    if fact is None:
        return f"AUTHORITY.md no longer records {citation.fact}"
    return f"AUTHORITY.md now dates {citation.fact} {fact.date}"


def reassessments(workspace: Path) -> dict[tuple[str, str, str], list[tuple[str, str]]]:
    """Every `- Reassessed: <path> · DF-01 <old date> -> <new date>` line in the fact passes:
    `decisions/FACT-PASS.md` on main and each item's `FACT-PASS.md`. Every mark is kept, so a
    fact that changed twice is matched against the pass that reassessed its current date."""
    files = [workspace / "decisions" / "FACT-PASS.md"]
    items_dir = workspace / "items"
    if items_dir.is_dir():
        files += sorted(items_dir.rglob("FACT-PASS.md"))
    return marks_from((path.relative_to(workspace).as_posix(), path.read_text(encoding="utf-8", errors="replace"))
                      for path in files if path.is_file())


def marks_from(records: Iterable[tuple[str, str]]) -> dict[tuple[str, str, str], list[tuple[str, str]]]:
    marks: dict[tuple[str, str, str], list[tuple[str, str]]] = {}
    for rel, text in records:
        for m in REASSESSED.finditer(text):
            marks.setdefault((m.group(1), m.group(2), m.group(3)), []).append((m.group(4), rel))
    return marks


def staged_reassessments(workspace: Path) -> dict[tuple[str, str, str], list[tuple[str, str]]]:
    """The fact passes as the commit will hold them: read from the index, so an unstaged or
    untracked pass never clears a merge."""
    listing = git(workspace, "ls-files", "-z", "--", "decisions/FACT-PASS.md",
                  ":(glob)items/**/FACT-PASS.md", check=False).stdout.split(b"\0")
    records = []
    for raw in listing:
        rel = raw.decode("utf-8", "replace")
        blob = git(workspace, "show", f":{rel}", check=False) if rel else None
        if blob is not None and blob.returncode == 0:
            records.append((rel, blob.stdout.decode("utf-8", "replace")))
    return marks_from(records)


def fact_state(workspace: Path) -> FactState:
    state = FactState()
    authority = workspace / "AUTHORITY.md"
    text = authority.read_text(encoding="utf-8") if authority.exists() else ""
    state.facts, state.problems, state.notes = parse_facts(text)
    state.problems += reworded_facts(workspace, state.facts)
    state.reassessed = reassessments(workspace)
    paths: list[Path] = []
    for root in FACT_SCAN_ROOTS:
        target = workspace / root
        if target.is_file():
            paths.append(target)
        elif target.is_dir():
            paths += [p for p in sorted(target.rglob("*")) if p.is_file()]
    for path in paths:
        rel = path.relative_to(workspace).as_posix()
        if cited_record(rel):
            state.citations += citations_in(path.read_text(encoding="utf-8", errors="replace"), rel)
    for citation in state.citations:
        reason = stale_reason(citation, state.facts, state.reassessed)
        if reason:
            state.stale.append((citation, reason))
    return state


def facts_text(workspace: Path) -> str:
    state = fact_state(workspace)
    lines = [
        "# Deployment facts and what cites them",
        "",
        "Generated by `module_workspace render` from `AUTHORITY.md` and every record on `main` that",
        "cites a fact as `(DF-NN, <date>)`. Do not edit. A citation is stale when the fact's date has",
        "changed since, until the fact pass reassesses it (`_shared/scope-triage.md`).",
        "",
        "## Facts",
        "",
    ]
    if state.facts:
        lines += ["| Fact | Date | Says |", "| --- | --- | --- |"]
        lines += [f"| {f.id} | {f.date} | {cell(f.words)} |" for f in state.facts.values()]
    else:
        lines.append("None recorded.")
    lines += ["", "## Citations", ""]
    if state.citations:
        stale = {id(c): reason for c, reason in state.stale}
        lines += ["| Fact | Cited as of | Where | Status |", "| --- | --- | --- | --- |"]
        for c in sorted(state.citations, key=lambda c: (c.fact, c.path, c.line)):
            if id(c) in stale:
                status = f"stale: {stale[id(c)]}"
            elif c.date != (state.facts[c.fact].date if c.fact in state.facts else "removed"):
                current = state.facts[c.fact].date if c.fact in state.facts else "removed"
                status = f"reassessed in {reassessed_in(c, current, state.reassessed)}"
            else:
                status = "current"
            lines.append(f"| {c.fact} | {c.date} | {c.path}:{c.line} | {cell(status)} |")
    else:
        lines.append("None.")
    return "\n".join(lines) + "\n"


# --------------------------------------------------------------------------- render


def load_record(workspace: Path, name: str, default: Any) -> Any:
    path = workspace / name
    if not path.exists():
        return default
    data = load_yaml_file(path)
    return default if data is None else data


def current_branch(workspace: Path) -> str:
    return git_text(workspace, "symbolic-ref", "--quiet", "--short", "HEAD", check=False).strip()


def require_main(workspace: Path) -> None:
    """Shared records are read and rendered only on main (the main worktree while an item is active)."""
    if not is_git_repo(workspace):
        return
    manifest = load_record(workspace, "WORKSPACE.yaml", {})
    main = str((manifest.get("git") or {}).get("main") or "main")
    head = current_branch(workspace)
    if head != main:
        raise WorkspaceError(
            f"{workspace} is on {head or 'a detached HEAD'}, not {main}; shared records are read on "
            f"{main}: run this in the main worktree beside the repository")


def render(workspace: Path) -> list[str]:
    """Regenerate CLAUDE.md, views/BOARD.md, views/FACTS.md and decisions/IN-FORCE.md. Return
    what changed."""
    require_main(workspace)
    written = []
    agents = workspace / "AGENTS.md"
    if agents.exists():
        lock = lock_for_skills(workspace)
        if lock is not None and write_if_changed(
                agents, agents_with_skills(agents.read_text(encoding="utf-8"), lock, main_branch(workspace))):
            written.append("AGENTS.md (where skills come from)")
        if write_if_changed(workspace / "CLAUDE.md", claude_md(agents.read_text(encoding="utf-8"))):
            written.append("CLAUDE.md")
    page = workspace / PAGE
    if page.is_file():
        try:
            manifest = load_record(workspace, "WORKSPACE.yaml", {})
        except WorkspaceError:
            manifest = None
        if isinstance(manifest, dict) and write_if_changed(
                page, page_with_generated(page.read_text(encoding="utf-8"), manifest)):
            written.append(f"{PAGE} (generated sections)")
    # The rulings in force first: the board and the fact index read their citations.
    decisions = workspace / "decisions" / "DECISIONS.md"
    if decisions.exists():
        items = collect_items(workspace, load_record(workspace, "CONTROL.yaml", {}))
        text = in_force_text(decisions.read_text(encoding="utf-8"), items)
        if write_if_changed(workspace / "decisions" / "IN-FORCE.md", text):
            written.append("decisions/IN-FORCE.md")
    if write_if_changed(workspace / "views" / "BOARD.md", board_text(workspace)):
        written.append("views/BOARD.md")
    if write_if_changed(workspace / "views" / "FACTS.md", facts_text(workspace)):
        written.append("views/FACTS.md")
    return written


def claude_md(agents_text: str) -> str:
    return GENERATED_CLAUDE_HEADER + agents_text


# --------------------------------------------------------------------------- where skills come from

SKILLS_HEADING = "## Where skills come from"
# The rows every workspace has, whatever its lock: the rules each item runs under.
SHARED_ROWS = (("Every item", "Coordinator rules", "kit/skills/_shared/module-coordinator.md"),
               ("Every item", "Records and layout", "kit/skills/_shared/module-workspace-contract.md"),
               ("Every item", "Checkpoints", "kit/skills/_shared/checkpoint-policy.md"),
               ("Every item", "Scope triage: the architect's passes", "kit/skills/_shared/scope-triage.md"))
BUILD_RULES_ROW = ("Build", "Build rules, for bug and feature items", "kit/skills/_shared/module-build.md")


def lock_for_skills(workspace: Path) -> dict | None:
    """The lock, when it can be read; render and inspect leave the section alone otherwise."""
    path = workspace / "agent-os.lock.yaml"
    if not path.is_file():
        return None
    try:
        lock = load_yaml_file(path)
    except WorkspaceError:
        return None
    return lock if isinstance(lock, dict) else None


def lock_leaves(value: Any, keys: list) -> Iterable[tuple[list, str]]:
    if isinstance(value, dict):
        for key, child in value.items():
            yield from lock_leaves(child, keys + [str(key)])
    elif isinstance(value, list):
        for number, child in enumerate(value, 1):
            yield from lock_leaves(child, keys + [number])
    elif isinstance(value, str) and value.strip():
        yield keys, value.strip()


def step_label(keys: list) -> str:
    """`design_options, 1` reads `design option 1`; `options, 2, design_review` reads
    `option 2: design review`."""
    pieces, at = [], 0
    while at < len(keys):
        key = keys[at]
        if at + 1 < len(keys) and isinstance(keys[at + 1], int):
            name = str(key).replace("_", " ")
            name = name[:-1] if name.endswith("options") else name
            pieces.append(f"{name} {keys[at + 1]}".strip())
            at += 2
            continue
        pieces.append(str(key).replace("_", " "))
        at += 1
    label = ": ".join(pieces)
    return label[:1].upper() + label[1:]


def method_rows(lock: dict) -> list[tuple[str, str, str]]:
    """(work, step, path in agent-os) for the shared rules and every skill the lock names."""
    rows = list(SHARED_ROWS)
    by_runbook: dict[str, list[str]] = {}
    for item_type, skill in (lock.get("runbooks") or {}).items():
        if isinstance(skill, str) and skill.strip():
            by_runbook.setdefault(skill.strip(), []).append(str(item_type))
    for skill, types in by_runbook.items():
        work = " and ".join(types)
        rows.append((work[:1].upper() + work[1:], "Runbook", f"kit/skills/{skill}/SKILL.md"))
    for profile, body in (lock.get("profiles") or {}).items():
        work = str(profile)[:1].upper() + str(profile)[1:]
        rows += [(work, step_label(keys), f"kit/skills/{skill}/SKILL.md") for keys, skill in lock_leaves(body, [])]
    if lock.get("build"):
        rows.append(BUILD_RULES_ROW)
        rows += [("Build", step_label(keys), f"kit/skills/{skill}/SKILL.md")
                 for keys, skill in lock_leaves(lock["build"], [])]
    return rows


def find_main_command(main: str) -> str:
    """Shell that sets MAIN to the checkout on `main`: this one between items, the worktree beside
    it while an item is active."""
    return ("MAIN=\"$(git worktree list --porcelain | awk '/^worktree /{w=substr($0,10)} "
            f"$0==\"branch refs/heads/{main}\"{{print w; exit}}')\"")


def skills_section(lock: dict, main: str = "main") -> str:
    """The AGENTS.md section that says where every skill is, generated from the lock."""
    agent = lock.get("agent_os") or {}
    commit = str(agent.get("commit") or "")[:12]
    vendored = agent.get("mode") == "vendored"
    rel = str(agent.get("path") or DEFAULT_VENDOR_PATH).strip("/")
    lines = [SKILLS_HEADING, "",
             "This section is generated from `agent-os.lock.yaml` by `render`: change the lock, never this text.", ""]
    if vendored:
        lines += [
            f"Every skill, shared rule and helper this workspace uses is in this repository, in `{rel}/`: agent-os "
            f"at `{commit}`, copied unchanged and laid out as in agent-os. Never edit the copy: `inspect` checks "
            f"every file against `{rel}/{MANIFEST_NAME}`, and only `upgrade` changes it.",
            "",
            f"From the top folder of the checkout you are in, set the root to this checkout's copy, find `{main}` "
            f"(this checkout between items, the worktree beside it while an item is active) and check the "
            f"workspace there: `inspect` reads the shared records, which live on `{main}`.",
            "", "```bash", f'export AGENT_OS_ROOT="$PWD/{rel}"', find_main_command(main),
            'python3 "$AGENT_OS_ROOT/tools/module_workspace/cli.py" inspect --workspace "$MAIN" --runtime <claude|chatgpt>',
            "```", "",
            f"The helpers need Python with `yaml`, and `jsonschema` for a design handoff; "
            f"`{rel}/requirements-autonomy.lock` pins both.",
        ]
        prefix = f"{rel}/"
    else:
        repo = str(agent.get("repo") or "benbonddev/agent-os")
        lines += [
            f"Every skill, shared rule and helper this workspace uses comes from an agent-os checkout at `{commit}`, "
            "the commit `agent-os.lock.yaml` pins, and from no other commit. From the top folder of the checkout "
            f"you are in, get one if the host has none, find `{main}` (this checkout between items, the worktree "
            f"beside it while an item is active) and check the workspace there: `inspect` reads the shared "
            f"records, which live on `{main}`.",
            "", "```bash", f"git clone https://github.com/{repo}.git ../agent-os",
            "git -C ../agent-os checkout --detach \"$(awk '/^  commit:/ {print $2; exit}' agent-os.lock.yaml | tr -d '\"')\"",
            'export AGENT_OS_ROOT="$(cd ../agent-os && pwd)"', find_main_command(main),
            'python3 "$AGENT_OS_ROOT/tools/module_workspace/cli.py" inspect --workspace "$MAIN" --runtime <claude|chatgpt>',
            "```",
        ]
        prefix = "$AGENT_OS_ROOT/"
    lines += [
        "",
        "- Read each skill at its path below. A path a skill names under `kit/`, `tools/` or `autonomy/` is under "
        "`$AGENT_OS_ROOT`, and a skill it names another way (`/name`, `.claude/commands/name.md`) is "
        "`kit/skills/<name>/SKILL.md` there.",
        "- A method run for an item keeps its records and outputs where the item's runbook puts them, in "
        "`items/<ID>/`, even where the skill's own text names another place for standalone use (an agent-os "
        "project folder, `docs/00_backlog_agent/`). A defect it finds outside the item becomes a bug file in "
        "`items/`.",
        "- The lock moves only through `upgrade`: while no item is open, or with every open item moved onto the "
        "new commit on the record (`upgrade --move-open`).",
        "- Where a profile lists options, the runbook's \"Choosing the design method\" says which to use.",
        "- Models and effort for each role are in `roles/<runtime>.yaml`.",
        "", "| Work | Step | Read |", "| --- | --- | --- |",
    ]
    lines += [f"| {work} | {step} | `{prefix}{path}` |" for work, step, path in method_rows(lock)]
    return "\n".join(wrapped(lines)) + "\n"


# --------------------------------------------------------------------------- the module page


def validation_line(entry: Any) -> str:
    if isinstance(entry, dict):
        return str(entry.get("command") or entry.get("run") or flow(entry))
    return str(entry)


def page_sections(manifest: dict) -> list[tuple[str, str]]:
    """The module page's generated sections, from WORKSPACE.yaml: the source, the checks, and
    the inputs still to come."""
    note = GENERATED
    path = str(manifest.get("source_path") or "")
    source = manifest.get("source") if isinstance(manifest.get("source"), dict) else {}
    pending = [str(entry) for entry in manifest.get("pending") or []]
    if source.get("state") == "pending" or "source" in pending:
        where = (f"Still to come. It goes at `{path}`; once it is committed there, `intake --source` records "
                 "it (with `--source-path` if it landed somewhere else).")
    elif source.get("state") == "received":
        when = [f"received in `{str(source['commit'])[:12]}`" if source.get("commit") else "received",
                f"on {source['received_on']}" if source.get("received_on") else ""]
        where = f"`{path}`, {' '.join(part for part in when if part)}."
    else:
        where = f"`{path}`."
    checks = [validation_line(entry) for entry in manifest.get("validation") or []]
    checked = (["The module's checks: the coordinator runs them before any review, and verification runs "
                "them on the candidate entering `main`.", ""] + [f"- `{command}`" for command in checks]
               if checks else
               ["No validation command yet: a builder's claim cannot be checked until one is set in "
                "`WORKSPACE.yaml`. Investigation and design can go ahead."])
    handback = manifest.get("handback")
    checked += ["", f"How work goes back to the app: {handback}." if handback else
                "How work goes back to the app: not chosen yet; it is owed before the first final merge."]
    later = {
        "source": f"- The source, at `{path}`: commit it there as received, then run `intake --source`.",
        "bugs": "- Bug reports: commit them as they were supplied, then run `intake --bug <file>...`; each "
                "becomes a queued bug, in the order given.",
    }
    to_come = [later.get(entry, f"- {entry}") for entry in pending] or [
        "None: everything this workspace was set up for has arrived."]
    return [("## The source", "\n".join(["## The source", "", note, "", where])),
            ("## How it is checked", "\n".join(["## How it is checked", "", note, ""] + checked)),
            ("## Inputs still to come", "\n".join(["## Inputs still to come", "", note, ""] + to_come))]


def page_section(text: str, heading: str) -> str | None:
    match = re.search(rf"^{re.escape(heading)}\s*$.*?(?=^## |\Z)", text, re.M | re.S)
    return match.group(0) if match else None


def page_collisions(text: str) -> list[str]:
    """Sections of the page that carry a generated section's heading but not its note: someone
    wrote them, so they are kept, and the generated one waits for the heading to be free."""
    names = []
    for heading, _ in page_sections({}):
        current = page_section(text, heading)
        if current is not None and GENERATED not in current:
            names.append(heading[3:])
    return names


def page_with_generated(text: str, manifest: dict) -> str:
    """The page with its generated sections rewritten from WORKSPACE.yaml, always last, so that
    what an item branch adds above them and what `main` regenerates below never touch. A section
    under one of their headings without the generated note was written by hand: it stays where
    it is, as written, and that generated section waits for the heading to be free."""
    sections = page_sections(manifest)
    for heading, _ in sections:
        current = page_section(text, heading)
        if current is not None and GENERATED in current:
            text = text.replace(current, "", 1)
    text = text.rstrip("\n") + "\n"
    for heading, section in sections:
        if page_section(text, heading) is None:
            text = text.rstrip("\n") + "\n\n" + "\n".join(wrapped(section.split("\n"))) + "\n"
    return text.rstrip("\n") + "\n"


def add_page(workspace: Path, template_text: str) -> list[str]:
    """Give a workspace the module page, or the sections of it the kit has and it lacks, each with
    its fill note; `render` writes the generated ones."""
    page = workspace / PAGE
    manifest = load_record(workspace, "WORKSPACE.yaml", {})
    if not page.is_file():
        name = str(manifest.get("module") or workspace.name) if isinstance(manifest, dict) else workspace.name
        write_if_changed(page, render_template(template_text, {"module_name": name}, "text", PAGE))
        return ["added from the kit"]
    text = page.read_text(encoding="utf-8")
    added = []
    for match in re.finditer(r"^(## .+?)\s*$(.*?)(?=^## |\Z)", template_text, re.M | re.S):
        heading = match.group(1)
        if FILL in match.group(2) and not re.search(rf"^{re.escape(heading)}\s*$", text, re.M):
            text = text.rstrip("\n") + "\n\n" + match.group(0).rstrip("\n") + "\n"
            added.append(f"added {heading[3:]!r}")
    if added:
        page.write_text(text, encoding="utf-8")
    return added


def page_to_fill(text: str) -> list[str]:
    """The headings of the module page's sections that still hold a fill note."""
    names = []
    for match in re.finditer(r"^(## .+?)\s*$(.*?)(?=^## |\Z)", text, re.M | re.S):
        if FILL in match.group(2):
            names.append(match.group(1)[3:])
    return names


def wrapped(lines: list[str], width: int = 96) -> list[str]:
    """Prose and bullets wrapped like the rest of AGENTS.md; code and tables as they are."""
    out, code = [], False
    for line in lines:
        if line.startswith("```"):
            code = not code
        if code or line.startswith(("```", "|", "#")) or len(line) <= width:
            out.append(line)
            continue
        bullet = line.startswith("- ")
        out += textwrap.wrap(line, width, subsequent_indent="  " if bullet else "",
                             break_long_words=False, break_on_hyphens=False)
    return out


def main_branch(workspace: Path) -> str:
    manifest = load_record(workspace, "WORKSPACE.yaml", {})
    return str((manifest.get("git") or {}).get("main") or "main") if isinstance(manifest, dict) else "main"


def agents_with_skills(text: str, lock: dict, main: str = "main") -> str:
    """AGENTS.md with its skills section generated from the lock, added before "Workers" (or at
    the end) where it is missing."""
    section = skills_section(lock, main)
    updated = replace_section(text, SKILLS_HEADING, section)
    if updated is None:
        anchor = re.search(r"^## Workers\s*$", text, re.M)
        at = anchor.start() if anchor else len(text)
        updated = text[:at].rstrip("\n") + "\n\n" + section + "\n" + text[at:].lstrip("\n")
    return updated.rstrip("\n") + "\n"


def board_text(workspace: Path) -> str:
    manifest = load_record(workspace, "WORKSPACE.yaml", {})
    control = load_record(workspace, "CONTROL.yaml", {})
    queue = load_record(workspace, "QUEUE.yaml", {})
    items = collect_items(workspace, control)
    module = manifest.get("module") or workspace.name

    held = control.get("held_by")
    held_text = "nobody"
    if isinstance(held, dict):
        held_text = f"{held.get('session', 'a session')} since {held.get('since', 'an unknown time')}"
    elif held:
        held_text = str(held)
    active = control.get("active_item") or "none"
    authority_path = workspace / "AUTHORITY.md"
    authority = authority_path.read_text(encoding="utf-8") if authority_path.exists() else ""
    mandate = next((line.strip() for line in section(authority, "Default mandate").splitlines()
                    if line.strip()), "not recorded")
    pauses = [line.strip()[2:] for line in section(authority, "Pauses").splitlines()
              if line.strip().startswith("- ")]
    item_mandates = [line.strip()[2:] for line in section(authority, "Item mandates").splitlines()
                     if line.strip().startswith("- ")]

    children: dict[str, list[Item]] = {}
    for item in items.values():
        if item.parent:
            children.setdefault(str(item.parent), []).append(item)

    def title_of(item: Item) -> str:
        title = cell(item.title)
        kids = children.get(item.id)
        if kids:
            done = sum(1 for kid in kids if kid.state == "complete")
            title += f" (slices: {done} of {len(kids)} complete)"
        return title

    def type_of(item: Item) -> str:
        if item.type == "slice" and item.parent:
            return f"slice of {item.parent}" + (f", {cell(item.group)} group" if item.group else "")
        return cell(item.type)

    lines = [
        f"# Board: {module}",
        "",
        "Generated by `module_workspace render` from `CONTROL.yaml`, `QUEUE.yaml` and each item's",
        "own record. Do not edit: it is rewritten at every checkpoint.",
        "",
        f"Held by: {held_text}. Active item: {active}.",
        "",
        f"Mandate: {mandate}",
        "",
        "Item mandates: " + ("; ".join(item_mandates) if item_mandates else "none."),
        "",
        "Pauses: " + ("; ".join(pauses) if pauses else "none."),
        "",
    ]
    records = []
    if (workspace / "context/architecture/ARCHITECTURE.md").is_file():
        records.append("the frozen architecture, `context/architecture/ARCHITECTURE.md`")
    if (workspace / "context/SLICES.md").is_file():
        records.append("the slice plan, `context/SLICES.md`")
    if (workspace / "context/STATUS.md").is_file():
        records.append("what is specified, built and available, `context/STATUS.md`")
    if records:
        lines += ["Feature records: " + "; ".join(records) + ".", ""]
    lines += [
        "## Waiting on you",
        "",
    ]
    open_ids = [str(e["id"]) for e in control.get("open_items") or [] if isinstance(e, dict) and e.get("id")]
    cards = [(item_id, card, question) for item_id in open_ids
             for card, question in items.get(item_id, Item(id=item_id)).cards]
    if cards:
        lines += ["| Item | Card | Question |", "| --- | --- | --- |"]
        lines += [f"| {item_id} | {card} | {cell(question)} |" for item_id, card, question in cards]
    else:
        lines.append("Nothing.")

    facts = fact_state(workspace)
    if facts.stale:
        lines += ["", "## Stale fact citations", "",
                  "A deployment fact changed after these records cited it. Run the fact pass before the "
                  "next item starts or the next merge, whichever comes first (`_shared/scope-triage.md`). "
                  "`views/FACTS.md` lists each line.", "",
                  "| Fact | Cited as of | Where | Records | Why stale |", "| --- | --- | --- | --- | --- |"]
        groups: dict[tuple[str, str, str, str], set[str]] = {}
        for c, reason in facts.stale:
            parts = c.path.split("/")
            where = "/".join(parts[:2]) + "/" if parts[0] == "items" and len(parts) > 2 else c.path
            groups.setdefault((c.fact, c.date, where, reason), set()).add(c.path)
        lines += [f"| {fact} | {date} | {where} | {len(paths)} | {cell(reason)} |"
                  for (fact, date, where, reason), paths in sorted(groups.items())]

    lines += ["", "## Open items", ""]
    if open_ids:
        lines += ["| Item | Type | Title | State | Gates passed | Next action | Branch |",
                  "| --- | --- | --- | --- | --- | --- | --- |"]
        for item_id in open_ids:
            item = items.get(item_id, Item(id=item_id))
            passed = sum(1 for g in item.gates if isinstance(g, dict)
                         and g.get("result") in ("passed", "not applicable"))
            gates = f"{passed} of {len(item.gates)}" if item.gates else "—"
            lines.append(f"| {item_id} | {type_of(item)} | {title_of(item)} | {cell(item.state)} | "
                         f"{gates} | {cell(item.next_action)} | {cell(item.branch)} |")
    else:
        lines.append("None.")

    queue_entries = [e for e in queue.get("items") or [] if isinstance(e, dict) and e.get("id")]
    queued_ids = {str(e["id"]) for e in queue_entries}
    lines += ["", "## Queue", ""]
    if queue_entries:
        lines += ["| # | Item | Type | Severity | Title | State | Investigation | Waits on | Reason |",
                  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |"]
        for position, entry in enumerate(queue_entries, 1):
            item_id = str(entry["id"])
            item = items.get(item_id)
            waits = [str(d) for d in entry.get("depends_on") or []
                     if items.get(str(d)) is None or items[str(d)].state != "complete"]
            if item is None:
                lines.append(f"| {position} | {item_id} | — | — | — | missing | — | "
                             f"{cell(', '.join(waits))} | {cell(entry.get('reason'))} |")
                continue
            lines.append(f"| {position} | {item_id} | {type_of(item)} | {cell(item.severity)} | "
                         f"{title_of(item)} | {cell(item.state)} | {cell(item.investigation)} | "
                         f"{cell(', '.join(waits))} | "
                         f"{cell(entry.get('reason'))} |")
    else:
        lines.append("Empty.")

    def listing(state: str, heading: str) -> None:
        rows = [item for item in items.values() if item.state == state and item.id not in open_ids]
        lines.extend(["", f"## {heading}", ""])
        if not rows:
            lines.append("None.")
            return
        lines.extend(["| Item | Type | Title |", "| --- | --- | --- |"])
        lines.extend(f"| {item.id} | {type_of(item)} | {title_of(item)} |" for item in rows)

    backlog = [item for item in items.values() if item.state == "backlog" and item.id not in open_ids]
    lines += ["", "## Backlog", ""]
    if backlog:
        lines += ["| Item | Severity | Title | Disposition | Exposure |", "| --- | --- | --- | --- | --- |"]
        lines += [f"| {i.id} | {cell(i.severity)} | {title_of(i)} | {cell(i.disposition)} | {cell(i.exposure)} |"
                  for i in backlog]
    else:
        lines.append("Empty.")

    listing("complete", "Complete")
    listing("rejected", "Rejected")

    stray = [item for item in items.values()
             if item.id not in queued_ids and item.id not in open_ids
             and item.state not in ("complete", "rejected", "backlog")]
    if stray:
        lines += ["", "## Not in the queue", "", "| Item | Type | Title | State |", "| --- | --- | --- | --- |"]
        lines += [f"| {i.id} | {type_of(i)} | {title_of(i)} | {cell(i.state)} |" for i in stray]

    problems = [p for item in items.values() for p in item.problems] + facts.problems
    if problems:
        lines += ["", "## Record problems", ""] + [f"- {p}" for p in problems]
    return "\n".join(lines) + "\n"


@dataclass
class Ruling:
    id: str
    title: str
    fields: dict[str, str]
    body: str


RULING_HEADING = re.compile(r"^##\s+(D-\d+)\s*:\s*(.*?)\s*$", re.M | re.I)
RULING_FIELD = re.compile(r"^\s*[-*]\s*\**\s*([A-Za-z]+)\s*:?\s*\**\s*:?\s*(.*?)\s*$")
RULING_FIELDS = {"decider", "authority", "advice", "disposition", "reach", "item", "supersedes"}
REACHES = ("item", "module", "built")


def parse_rulings(text: str) -> list[Ruling]:
    rulings = []
    blocks = RULING_HEADING.split(text)
    for index in range(1, len(blocks) - 1, 3):
        ruling_id, title, rest = blocks[index].upper(), blocks[index + 1], blocks[index + 2]
        fields: dict[str, str] = {}
        body_lines: list[str] = []
        for line in rest.splitlines():
            match = RULING_FIELD.match(line)
            if not body_lines and match and match.group(1).lower() in RULING_FIELDS:
                fields[match.group(1).lower()] = match.group(2).strip("* ").strip()
            elif body_lines or line.strip():
                body_lines.append(line)
        if "reach" in fields:
            fields["reach"] = fields["reach"].lower()
        rulings.append(Ruling(ruling_id, title, fields, "\n".join(body_lines).strip()))
    return rulings


def unreadable_rulings(rulings: list[Ruling]) -> list[Ruling]:
    return [r for r in rulings if r.fields.get("reach") not in REACHES]


PENDING_DISPOSITION = re.compile(r"needs the owner|owner[- ]pending", re.I)


def is_settled(ruling: Ruling) -> bool:
    """A ruling awaiting the owner is a proposal: it is not in force and supersedes nothing."""
    return not PENDING_DISPOSITION.search(ruling.fields.get("disposition", ""))


def ruling_record(ruling: Ruling, awaiting: bool = False) -> list[str]:
    fields = ruling.fields
    lines = [f"### {ruling.id}: {ruling.title}", "",
             f"Reach: {fields.get('reach')} · Item: {fields.get('item', '—')} · "
             f"Decider: {fields.get('decider', '—')} · Disposition: {fields.get('disposition', '—')}",
             f"Authority: {fields.get('authority', '—')}", ""]
    if awaiting and fields.get("supersedes") and fields["supersedes"].strip().lower() != "none":
        lines[-1:-1] = [f"Would supersede, once decided: {fields['supersedes']}"]
    if ruling.body:
        lines += [re.sub(r"^(#{1,4}) ", r"\1## ", ruling.body, flags=re.M), ""]
    return lines


def in_force_text(decisions_text: str, items: dict[str, Item]) -> str:
    rulings = parse_rulings(decisions_text)
    settled = [r for r in rulings if is_settled(r)]
    superseded = {ref.upper() for ruling in settled
                  for ref in re.findall(r"D-\d+", ruling.fields.get("supersedes", ""), re.I)}

    def open_item(ruling: Ruling) -> bool:
        item = items.get(ruling.fields.get("item", ""))
        return item is None or item.state not in ("complete", "rejected")

    lines = [
        "# Rulings in force",
        "",
        "Generated by `module_workspace render` from `DECISIONS.md`. The ruling in `DECISIONS.md`",
        "wins over this list. Do not edit.",
        "",
        "## Module and built rulings",
        "",
    ]
    standing = [r for r in settled if r.id not in superseded
                and r.fields.get("reach") in ("module", "built")]
    if not standing:
        lines.append("None.")
    for ruling in standing:
        lines += ruling_record(ruling)
    lines += ["## Item rulings for items still open or queued", ""]
    item_rulings = [r for r in settled if r.id not in superseded
                    and r.fields.get("reach") == "item" and open_item(r)]
    if not item_rulings:
        lines.append("None.")
    for ruling in item_rulings:
        lines += ruling_record(ruling)
    awaiting = [r for r in rulings if not is_settled(r) and r.id not in superseded
                and (r.fields.get("reach") != "item" or open_item(r))]
    if awaiting:
        lines += ["", "## Awaiting the owner: not in force", "",
                  "Each is a proposal. The rulings above stay in force until the owner decides,",
                  "and nothing here supersedes them.", ""]
        for ruling in awaiting:
            lines += ruling_record(ruling, awaiting=True)
    unread = unreadable_rulings(rulings)
    if unread:
        lines += ["", "## Rulings render could not read", "",
                  "Each needs `- Reach: item`, `module` or `built` in its field list.", ""]
        lines += [f"- {r.id}: {r.title}" for r in unread]
    return "\n".join(lines).rstrip("\n") + "\n"


# --------------------------------------------------------------------------- checkpoint-check


@dataclass
class CheckResult:
    refusals: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    staged: int = 0
    staged_bytes: int = 0


@dataclass
class Staged:
    path: str
    status: str
    mode: str
    sha: str


def staged_changes(workspace: Path) -> list[Staged]:
    raw = git(workspace, "diff", "--cached", "--raw", "-z", "--no-renames", "--no-abbrev").stdout
    parts = raw.split(b"\0")
    changes = []
    index = 0
    while index < len(parts) - 1:
        meta = parts[index].decode()
        path = parts[index + 1].decode("utf-8", "replace")
        index += 2
        fields = meta.lstrip(":").split()
        if len(fields) < 5:
            continue
        changes.append(Staged(path=path, status=fields[4][0], mode=fields[1], sha=fields[3]))
    return changes


def blob_bytes(workspace: Path, sha: str) -> bytes:
    return git(workspace, "cat-file", "blob", sha).stdout


def checkpoint_settings(workspace: Path) -> tuple[int, dict[str, str], str | None, list[str]]:
    manifest_path = workspace / "WORKSPACE.yaml"
    notes = []
    if not manifest_path.exists():
        notes.append("no WORKSPACE.yaml: using the default size limit and no exceptions")
        return DEFAULT_MAX_FILE_BYTES, {}, None, notes
    manifest = load_yaml_file(manifest_path) or {}
    checkpoint = manifest.get("checkpoint") or {}
    limit = int(checkpoint.get("max_file_bytes") or DEFAULT_MAX_FILE_BYTES)
    named = [("WORKSPACE.yaml", entry) for entry in checkpoint.get("exceptions") or []]
    items_dir = workspace / "items"
    if items_dir.is_dir():
        for record_path in sorted(items_dir.glob("*/ITEM.yaml")):
            record = parse_record(record_path.read_text(encoding="utf-8"))
            if isinstance(record, dict):
                source = str(record_path.relative_to(workspace))
                named += [(source, entry) for entry in record.get("exceptions") or []]
    exceptions = {}
    for source, entry in named:
        if isinstance(entry, dict) and entry.get("path") and str(entry.get("claim") or "").strip():
            exceptions[str(entry["path"])] = str(entry["claim"])
        else:
            notes.append(f"{source}: exception {entry!r} ignored; it needs a path and the claim it supports")
    return limit, exceptions, manifest.get("source_path"), notes


def checkpoint_check(workspace: Path, design_merge: bool = False, supplied: bool = False) -> CheckResult:
    """Refuse staged files a checkpoint must not commit. With `supplied`, for the first setup
    commit, a file over the size limit is a warning instead of a refusal."""
    result = CheckResult()
    limit, exceptions, source_path, notes = checkpoint_settings(workspace)
    result.warnings.extend(notes)
    changes = staged_changes(workspace)
    merging = design_merge or git(workspace, "rev-parse", "-q", "--verify", "MERGE_HEAD",
                                  check=False).returncode == 0
    facts: dict[str, Fact] = {}
    marks: dict[tuple[str, str, str], list[tuple[str, str]]] = {}
    if merging or any(change.path == "AUTHORITY.md" for change in changes):
        index_authority = git(workspace, "show", ":AUTHORITY.md", check=False)
        authority_text = (index_authority.stdout.decode("utf-8", "replace") if index_authority.returncode == 0
                          else "")
        facts, fact_problems, _ = parse_facts(authority_text)
        if any(change.path == "AUTHORITY.md" and change.status in "AMT" for change in changes):
            result.refusals += fact_problems + reworded_facts(workspace, facts)
        marks = staged_reassessments(workspace)

    if merging:
        result.refusals += merged_item_citations(workspace, changes, facts, marks)

    if design_merge:
        if not source_path:
            result.refusals.append("design merge: WORKSPACE.yaml names no source_path to protect")
        else:
            root = normalized_source_path(str(source_path))
            for change in changes:
                if change.path == root or change.path.startswith(root + "/"):
                    result.refusals.append(f"{change.path}: a design merge must not change the source")

    deleted = {change.path for change in changes if change.status == "D"}
    tracked: dict[str, list[str]] = {}
    if git(workspace, "rev-parse", "--verify", "--quiet", "HEAD", check=False).returncode == 0:
        listing = git(workspace, "ls-tree", "-r", "-z", "HEAD").stdout.split(b"\0")
        for entry in listing:
            if not entry:
                continue
            meta, _, raw_path = entry.partition(b"\t")
            meta_fields = meta.decode().split()
            tracked_path = raw_path.decode("utf-8", "replace")
            if len(meta_fields) == 3 and meta_fields[1] == "blob" and tracked_path not in deleted:
                tracked.setdefault(meta_fields[2], []).append(tracked_path)

    vendored_rel, vendored_files, manifest_pinned = staged_vendored_copy(workspace)
    if vendored_rel and not manifest_pinned and any(
            change.path == "agent-os.lock.yaml" or change.path.startswith(vendored_rel + "/") for change in changes):
        result.refusals.append(f"{vendored_rel}/{MANIFEST_NAME}: not the manifest agent-os.lock.yaml pins "
                               "(manifest_sha256); the copy and its manifest change only through `upgrade`")
    staged_by_sha: dict[str, list[str]] = {}
    for change in changes:
        if change.status not in "AMT" or change.mode == "160000":
            continue
        result.staged += 1
        if vendored_rel and change.path.startswith(vendored_rel + "/") and change.path != f"{vendored_rel}/{MANIFEST_NAME}":
            # agent-os's own files are checked by identity, not by content: the copy is never edited.
            if vendored_files.get(change.path[len(vendored_rel) + 1:]) != change.sha:
                result.refusals.append(f"{change.path}: not agent-os's file as {vendored_rel}/{MANIFEST_NAME} lists it; "
                                       "the copy is never edited, and only `upgrade` changes it")
            continue
        refusal = path_refusal(change.path)
        if refusal and refusal in WAIVABLE_REFUSALS and change.path in exceptions:
            refusal = None
        if refusal:
            result.refusals.append(f"{change.path}: {refusal}")
            continue
        if change.mode == "120000":
            continue
        path = change.path
        parts = path.split("/")
        in_items = parts[0] == "items"
        size = int(git_text(workspace, "cat-file", "-s", change.sha).strip())
        result.staged_bytes += size
        excepted = path in exceptions
        if size > limit and not excepted:
            message = (f"{path}: {size:,} bytes is over the {limit:,}-byte limit; {EXCEPTION_HINT}, "
                       "or leave it out")
            if supplied:
                result.warnings.append(message)
            else:
                result.refusals.append(message)
                continue
        lower = parts[-1].lower()
        receipt = lower in RECEIPT_NAMES or lower.endswith(tuple("." + n for n in RECEIPT_NAMES))
        if in_items and receipt and size > RECEIPT_MAX_BYTES and not excepted:
            result.refusals.append(f"{path}: a receipt holds a path and a SHA-256, not a payload")
            continue
        data = blob_bytes(workspace, change.sha)
        text = data.decode("utf-8", "replace")
        unreadable = unreadable_record(parts, text)
        if unreadable:
            result.refusals.append(f"{path}: {unreadable}")
            continue
        secret = find_secret(text)
        if secret:
            result.refusals.append(f"{path}: contains {secret}")
            continue
        if merging and cited_record(path):
            for citation in citations_in(text, path):
                reason = stale_reason(citation, facts, marks)
                if reason:
                    result.refusals.append(
                        f"{path}:{citation.line}: cites {citation.fact} as of {citation.date}, but {reason}; "
                        "run the fact pass before this merge (_shared/scope-triage.md)")
        maybe = possible_secret(text, lower.endswith(CONFIG_SUFFIXES) or lower.startswith(".env"))
        if maybe:
            result.warnings.append(f"{path}: check by hand: {maybe}")
        if in_items and b"\0" not in data and not excepted and ENCODED_RUN.search(text):
            result.refusals.append(
                f"{path}: holds an encoded run over 4,096 characters; if it is evidence, {EXCEPTION_HINT}")
            continue
        if size >= DUPLICATE_MIN_BYTES:
            staged_by_sha.setdefault(change.sha, []).append(path)
            for other in tracked.get(change.sha, []):
                if other != path:
                    result.warnings.append(f"{path} duplicates the tracked file {other}")

    for paths in staged_by_sha.values():
        if len(paths) > 1:
            result.warnings.append("identical staged files: " + ", ".join(sorted(paths)))
    return result


def staged_vendored_copy(workspace: Path) -> tuple[str | None, dict[str, str], bool]:
    """The vendored copy's folder and manifest as staged, when the staged lock names one, and
    whether the staged manifest is the one the staged lock pins."""
    shown = git(workspace, "show", ":agent-os.lock.yaml", check=False)
    try:
        lock = yaml.safe_load(shown.stdout.decode("utf-8", "replace")) if shown.returncode == 0 else None
    except yaml.YAMLError:
        return None, {}, True
    agent = (lock or {}).get("agent_os") if isinstance(lock, dict) else None
    if not isinstance(agent, dict) or agent.get("mode") != "vendored" or not agent.get("path"):
        return None, {}, True
    rel = str(agent["path"]).strip("/")
    manifest = git(workspace, "show", f":{rel}/{MANIFEST_NAME}", check=False)
    pinned = manifest.returncode == 0 and \
        hashlib.sha256(manifest.stdout).hexdigest() == str(agent.get("manifest_sha256") or "")
    try:
        files = parse_manifest(manifest.stdout.decode("utf-8")) if manifest.returncode == 0 else {}
    except (WorkspaceError, UnicodeDecodeError):
        files = {}
    return rel, files, pinned


def merged_item_citations(workspace: Path, changes: list[Staged], facts: dict[str, Fact],
                          marks: dict[tuple[str, str, str], list[tuple[str, str]]]) -> list[str]:
    """Stale citations in the folder of each item this merge lands, including records an earlier
    merge already brought: a final merge may bring only source while the item's design, merged
    before, rests on a fact that has since changed. Records the merge brings are checked as
    they are staged; other items' records do not stop it."""
    brought = {change.path for change in changes}
    item_ids = {change.path.split("/")[1] for change in changes
                if change.path.startswith("items/") and change.path.count("/") >= 2}
    git_policy = load_record(workspace, "WORKSPACE.yaml", {}).get("git") or {}
    prefix = str(git_policy.get("item_branch_prefix") or "item/")
    heads = git_text(workspace, "for-each-ref", "--format=%(refname:short)", "--points-at", "MERGE_HEAD",
                     f"refs/heads/{prefix}", f"refs/remotes/origin/{prefix}", check=False).split()
    item_ids |= {head.split(prefix, 1)[1] for head in heads if prefix in head}
    # A slice builds its parent's design: the parent's records are its clearance too.
    for item_id in list(item_ids):
        parent = staged_parent(workspace, item_id)
        if parent:
            item_ids.add(parent)
    refusals = []
    for item_id in sorted(item_ids):
        listing = git(workspace, "ls-files", "-z", "--", f"items/{item_id}").stdout.split(b"\0")
        for raw in listing:
            path = raw.decode("utf-8", "replace")
            if not path or path in brought or not cited_record(path):
                continue
            blob = git(workspace, "show", f":{path}", check=False)
            if blob.returncode != 0:
                continue
            for citation in citations_in(blob.stdout.decode("utf-8", "replace"), path):
                reason = stale_reason(citation, facts, marks)
                if reason:
                    refusals.append(f"{path}:{citation.line}: {item_id} rests on {citation.fact} as of "
                                    f"{citation.date}, but {reason}; run the fact pass before this merge "
                                    "(_shared/scope-triage.md)")
    return refusals


def staged_parent(workspace: Path, item_id: str) -> str | None:
    """The parent an item names in its staged ITEM.yaml, or in its queued file's header."""
    record = git(workspace, "show", f":items/{item_id}/ITEM.yaml", check=False)
    if record.returncode == 0:
        data = parse_record(record.stdout.decode("utf-8", "replace"))
        return str(data["parent"]) if isinstance(data, dict) and data.get("parent") else None
    queued = git(workspace, "show", f":items/{item_id}.md", check=False)
    if queued.returncode == 0:
        header, _ = split_front_matter(queued.stdout.decode("utf-8", "replace"))
        return str(header["parent"]) if header and header.get("parent") else None
    return None


def unreadable_record(parts: list[str], text: str) -> str | None:
    """Why an item record cannot be read: a queued item's header or an ITEM.yaml."""
    if len(parts) == 2 and parts[0] == "items" and parts[1].endswith(".md"):
        header, _ = split_front_matter(text)
        if header is None or not header.get("id"):
            return "a queued item whose header cannot be read; quote any value with a colon"
    if len(parts) == 3 and parts[0] == "items" and parts[2] == "ITEM.yaml":
        if not isinstance(parse_record(text), dict):
            return "an ITEM.yaml that cannot be read as a YAML mapping"
    return None


def path_refusal(path: str) -> str | None:
    """Why a path is never committed, from its name alone; None when the name is fine."""
    parts = path.split("/")
    lower = parts[-1].lower()
    if parts[0] == ".work":
        return ".work/ is never committed"
    if parts[0] == "items" and "in" in parts[1:-1]:
        return "a worker in/ folder is never committed"
    if "node_modules" in parts[:-1]:
        return "dependency folders are never committed"
    if lower.endswith(ARCHIVE_SUFFIXES):
        return ARCHIVE_REFUSAL
    if lower in (".env", ".envrc") or (lower.startswith(".env.") and not lower.endswith(ENV_ALLOWED_SUFFIXES)):
        return ENV_REFUSAL
    if lower in KEY_FILE_NAMES or lower.endswith(KEY_SUFFIXES):
        return "looks like a private key or keystore"
    return None


def find_secret(text: str) -> str | None:
    """A token with a distinctive shape, or a private key: always refused."""
    for label, pattern in SECRET_PATTERNS:
        if pattern.search(text):
            return label
    return None


def possible_secret(text: str, config_file: bool) -> str | None:
    """A value that may be a secret: a warning for the coordinator to judge."""
    patterns = [("an assigned", QUOTED_SECRET)] + ([("an assigned", CONFIG_SECRET)] if config_file else [])
    for label, pattern in patterns:
        for match in pattern.finditer(text):
            if not placeholder_value(match.group(2)):
                return f"{label} {match.group(1).lower()}"
    for label, pattern in (("a bearer token", BEARER), ("a password in a URL", URL_CREDENTIALS)):
        for match in pattern.finditer(text):
            if not placeholder_value(match.group(1)):
                return label
    return None


# --------------------------------------------------------------------------- inspect


@dataclass
class Inspection:
    wrong: list[str] = field(default_factory=list)
    missing: list[str] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)
    next_item: str | None = None
    waiting: list[str] = field(default_factory=list)
    blocked: list[str] = field(default_factory=list)
    paused: list[str] = field(default_factory=list)

    @property
    def state(self) -> str:
        """configured: something is wrong or missing; waiting for inputs: the work needs an input
        still to come; paused: a pause in AUTHORITY.md holds the whole module; ready to invoke: the
        next item can run; blocked: work remains, but none of it
        can run until what holds it is resolved; nothing to start: no work is queued or open."""
        if self.wrong or self.missing:
            return "configured"
        if self.waiting:
            return "waiting for inputs"
        if self.paused:
            return "paused"
        if self.next_item:
            return "ready to invoke"
        return "blocked" if self.blocked else "nothing to start"


REQUIRED_FILES = ("README.md", "AGENTS.md", "CLAUDE.md", "WORKSPACE.yaml", "agent-os.lock.yaml",
                  "CONTROL.yaml", "AUTHORITY.md", "QUEUE.yaml", ".gitignore")


def tool_present(requirement: str) -> str | None:
    """Return a problem with a host requirement such as `python3` or `node>=20`, or None."""
    name, _, minimum = requirement.partition(">=")
    name = name.strip()
    if shutil.which(name) is None:
        return f"{name} is not on PATH"
    minimum = minimum.strip()
    if minimum:
        wanted = re.fullmatch(r"\d+(?:\.\d+)*", minimum)
        if not wanted:
            return f"requirement {requirement!r} is not name>=version"
        proc = subprocess.run([name, "--version"], capture_output=True, text=True)
        found = re.search(r"\d+(?:\.\d+)*", proc.stdout + proc.stderr)
        version = tuple(int(n) for n in found.group(0).split(".")) if found else None
        if version is None or version < tuple(int(n) for n in minimum.split(".")):
            return f"{name} {minimum} or later is needed"
    return None


PHASED_PARENT_GATES = ("architecture", "slice-plan", "foundation-design")
# A feature's own design gates: the single `design` gate of a feature designed once, or the three
# phase gates that replace it in the phased mode. While any is not passed, the feature has design
# work of its own to do, and its slices wait for it.
FEATURE_DESIGN_GATES = ("design",) + PHASED_PARENT_GATES


def design_open(feature: Item) -> bool:
    return any(isinstance(g, dict) and g.get("gate") in FEATURE_DESIGN_GATES
               and g.get("result") not in ("passed", "not applicable") for g in feature.gates)


def parent_design_cleared(item: Item, items: dict[str, Item]) -> bool:
    """A slice waits while its feature's design is open: before it clears, or while an amendment
    has set a design gate back to pending (the single `design` gate, or a phase gate). A slice
    without a known parent waits for nothing."""
    parent = items.get(str(item.parent)) if item.parent else None
    return parent is None or not design_open(parent)


CLAIM_FILE = "module-claim"


def claim_file(workspace: Path) -> Path | None:
    """Where a session keeps its claim token: in the clone's own Git folder, which no commit
    carries and every worktree of the clone shares, so it survives a compaction but not a reset."""
    found = git(workspace, "rev-parse", "--git-common-dir", check=False)
    if found.returncode != 0:
        return None
    common = Path(found.stdout.decode().strip())
    return (common if common.is_absolute() else (workspace / common)).resolve() / CLAIM_FILE


def claim_token(workspace: Path) -> str | None:
    path = claim_file(workspace)
    if path is None or not path.is_file():
        return None
    return path.read_text(encoding="utf-8").strip() or None


ITEM_IN_TEXT = re.compile(r"\b(?:BUG|FEAT|RV)-\d+(?:-[\w-]+)?\b")


def pause_lines(workspace: Path) -> list[str]:
    authority = workspace / "AUTHORITY.md"
    text = authority.read_text(encoding="utf-8") if authority.is_file() else ""
    return [line.strip()[2:] for line in section(text, "Pauses").splitlines() if line.strip().startswith("- ")]


def paused_ids(workspace: Path) -> set[str]:
    """The items a pause in AUTHORITY.md names."""
    return {match for line in pause_lines(workspace) for match in ITEM_IN_TEXT.findall(line)}


def module_pauses(workspace: Path) -> list[str]:
    """The pauses that name no item, and so hold the whole module."""
    return [line for line in pause_lines(workspace) if not ITEM_IN_TEXT.search(line)]


def resumable(item: Item, items: dict[str, Item], entry: dict | None, paused: set[str]) -> bool:
    """A parked item ready to go on: no open decision card, no pause naming it, and what it
    waits for done. A parked feature waits for its slices; any other parked item, for the
    dependencies its queue entry names, such as a corrective slice."""
    if item.state != "parked" or item.cards or item.id in paused:
        return False
    if item.type == "slice" and not parent_design_cleared(item, items):
        return False
    if item.type == "feature":
        # A feature with design work of its own (before its slices are cut, or an amendment)
        # goes on with it; one whose design is done waits for its slices.
        if design_open(item):
            return True
        slices = [i for i in items.values() if i.parent == item.id and i.type == "slice"]
        return bool(slices) and all(i.state in ("complete", "rejected") for i in slices)
    deps = [str(d) for d in (entry or {}).get("depends_on") or []]
    return all(items.get(d) is not None and items[d].state == "complete" for d in deps)


def next_item_id(control: dict, queue: dict, items: dict[str, Item], paused: set[str] = frozenset()) -> str | None:
    """The active item; else a parked item ready to resume, in queue order (open work is finished
    before new work starts); else the first queue entry that is not open and whose dependencies
    are complete."""
    if control.get("active_item"):
        # One item is active at a time: paused, it holds the module until it is parked.
        return None if str(control["active_item"]) in paused else str(control["active_item"])
    open_ids = {str(e.get("id")) for e in control.get("open_items") or [] if isinstance(e, dict)}
    entries = {str(e["id"]): e for e in queue.get("items") or [] if isinstance(e, dict) and e.get("id")}
    for item_id in list(entries) + sorted(open_ids - set(entries)):
        item = items.get(item_id)
        if item_id in open_ids and item is not None and resumable(item, items, entries.get(item_id), paused):
            return item_id
    for entry in queue.get("items") or []:
        if not isinstance(entry, dict) or not entry.get("id") or str(entry["id"]) in open_ids \
                or str(entry["id"]) in paused:
            continue
        item = items.get(str(entry["id"]))
        if item is not None and item.state in ("complete", "rejected", "parked", "backlog"):
            continue
        if item is not None and item.type == "slice" and not parent_design_cleared(item, items):
            continue
        deps = [str(d) for d in entry.get("depends_on") or []]
        if all(items.get(d) is not None and items[d].state == "complete" for d in deps):
            return str(entry["id"])
    return None


def blocked_work(control: dict, queue: dict, items: dict[str, Item], paused: set[str] = frozenset()) -> list[str]:
    """What holds up the work that remains when no item can run: open items waiting on a decision
    card, a pause, their slices or a dependency, and queued items waiting on others."""
    reasons = []
    open_ids = [str(e.get("id")) for e in control.get("open_items") or [] if isinstance(e, dict) and e.get("id")]
    entries = {str(e["id"]): e for e in queue.get("items") or [] if isinstance(e, dict) and e.get("id")}
    active = str(control.get("active_item") or "")
    if active and active in paused:
        return [f"{active} is active and paused (AUTHORITY.md): it holds the module until it is parked or the "
                "pause is lifted"]
    for item_id in open_ids:
        item = items.get(item_id)
        if item is None:
            reasons.append(f"{item_id} is open, but its record cannot be read")
        elif item.cards:
            cards = ", ".join(card for card, _ in item.cards)
            reasons.append(f"{item_id} is {item.state}, waiting on the owner's answer to {cards} (on the board)")
        elif item_id in paused:
            reasons.append(f"{item_id} is paused (AUTHORITY.md)")
        elif item.type == "slice" and not parent_design_cleared(item, items):
            reasons.append(f"{item_id} is {item.state}, waiting for {item.parent}'s design to clear (its phase "
                           "gates, such as an open amendment)")
        elif item.type == "feature" and not design_open(item):
            reasons.append(f"{item_id} is {item.state}, waiting for its slices")
        else:
            unmet = [str(d) for d in entries.get(item_id, {}).get("depends_on") or []
                     if items.get(str(d)) is None or items[str(d)].state != "complete"]
            reasons.append(f"{item_id} is {item.state}, waiting for {', '.join(unmet)}" if unmet else
                           f"{item_id} is {item.state}")
    for entry in queue.get("items") or []:
        if not isinstance(entry, dict) or not entry.get("id") or str(entry["id"]) in open_ids:
            continue
        item = items.get(str(entry["id"]))
        if item is not None and item.state in ("complete", "rejected", "backlog"):
            continue
        if str(entry["id"]) in paused:
            reasons.append(f"{entry['id']} is paused (AUTHORITY.md)")
            continue
        if item is not None and item.type == "slice" and not parent_design_cleared(item, items):
            reasons.append(f"{entry['id']} waits for {item.parent}'s design to clear")
            continue
        unmet = [str(d) for d in entry.get("depends_on") or []
                 if items.get(str(d)) is None or items[str(d)].state != "complete"]
        if unmet:
            reasons.append(f"{entry['id']} waits for {', '.join(unmet)}")
    return reasons


def skills_for(item_type: str | None, lock: dict, method: str | None = None,
               runtime: str | None = None) -> list[tuple[str, str]]:
    """(what, skill) pairs the item needs: its runbook; its design method, the one it started
    with or else its profile's default; its profile's other methods; and, for bug-fix and
    feature items, the build's implement skill for the runtime (every runtime's when none is
    named) and its code review skill."""
    needed = []
    runbook = (lock.get("runbooks") or {}).get(item_type or "")
    if runbook:
        needed.append(("runbook", runbook))
    profiles = lock.get("profiles") or {}
    if item_type == "bug":
        profile = profiles.get("bug-fix") or {}
        options = profile.get("design_options") or []
        needed.append(("design method", method or (options[0] if options else None)))
        if profile.get("handoff_review"):
            needed.append(("handoff review", profile["handoff_review"]))
        if profile.get("architect"):
            needed.append(("architect", profile["architect"]))
    elif item_type in ("feature", "slice"):
        options = [o for o in (profiles.get("feature") or {}).get("options") or [] if isinstance(o, dict)]
        chosen = next((o for o in options if o.get("design") == method), None) if method else None
        chosen = chosen or (options[0] if options else {})
        for key, skill in chosen.items():
            if key == "design" and method:
                continue
            needed.append((key.replace("_", " "), skill))
        if method:
            needed.append(("design method", method))
    elif item_type == "review":
        for key, skill in (profiles.get("review") or {}).items():
            needed.append((f"{key} method", skill))
    if item_type in ("bug", "feature", "slice"):
        build = lock.get("build") or {}
        implement = build.get("implement")
        if isinstance(implement, dict):
            chosen = [implement[runtime]] if runtime in implement else list(implement.values())
            needed += [("implement skill", skill) for skill in chosen]
        elif implement:
            needed.append(("implement skill", implement))
        if build.get("code_review"):
            needed.append(("code review", build["code_review"]))
        if build.get("architect"):
            needed.append(("build architect", build["architect"]))
    return [(what, str(skill)) for what, skill in needed if skill]


def inspect(workspace: Path, agent_os: Path, item_id: str | None = None,
            runtime: str | None = None) -> Inspection:
    require_main(workspace)
    report = Inspection()
    for name in REQUIRED_FILES:
        if not (workspace / name).exists():
            report.wrong.append(f"{name} is missing")
    records: dict[str, Any] = {}
    for name, schema in SCHEMAS.items():
        path = workspace / name
        if not path.exists():
            continue
        try:
            data = load_yaml_file(path)
        except WorkspaceError as exc:
            report.wrong.append(str(exc))
            continue
        if not isinstance(data, dict) or data.get("schema") != schema:
            report.wrong.append(f"{name} does not declare schema {schema}")
            continue
        records[name] = data
    manifest = records.get("WORKSPACE.yaml", {})
    lock = records.get("agent-os.lock.yaml", {})
    control = records.get("CONTROL.yaml", {})
    queue = records.get("QUEUE.yaml", {})


    agents = workspace / "AGENTS.md"
    if agents.exists() and (workspace / "CLAUDE.md").exists():
        if (workspace / "CLAUDE.md").read_text(encoding="utf-8") != claude_md(agents.read_text(encoding="utf-8")):
            report.wrong.append("CLAUDE.md does not match AGENTS.md; run render")
    named = re.search(r"Its source is at\s+`([^`]+)`", agents.read_text(encoding="utf-8")) if agents.exists() else None
    if named and manifest and named.group(1) != str(manifest.get("source_path")):
        report.wrong.append(f"AGENTS.md says the source is at {named.group(1)}, and WORKSPACE.yaml at "
                            f"{manifest.get('source_path')}: correct AGENTS.md, then render")
    if agents.exists() and lock:
        text = agents.read_text(encoding="utf-8")
        if agents_with_skills(text, lock, main_branch(workspace)) != text:
            report.wrong.append(f"AGENTS.md: {SKILLS_HEADING[3:]!r} does not match the lock; run render")
    page = workspace / PAGE
    if not page.is_file():
        report.wrong.append(f"{PAGE} is missing: `upgrade` adds it from the kit; then fill it in")
    else:
        page_text = page.read_text(encoding="utf-8")
        unfilled = page_to_fill(page_text)
        if unfilled:
            report.wrong.append(f"{PAGE}: still to fill in, from the supplied documents: " + "; ".join(unfilled))
        if manifest and page_with_generated(page_text, manifest) != page_text:
            report.wrong.append(f"{PAGE}: the generated sections do not match WORKSPACE.yaml; run render")
        for heading in page_collisions(page_text):
            report.wrong.append(f"{PAGE}: {heading!r} was written by hand, under the heading of a generated "
                                "section; give it another heading (its text stays as it is), then run render")
    pending = [str(entry) for entry in manifest.get("pending") or []] if manifest else []
    for entry in pending:
        if entry not in LATER_INPUTS:
            report.wrong.append(f"WORKSPACE.yaml: pending {entry!r} is not one of {', '.join(LATER_INPUTS)}")
    gitignore = workspace / ".gitignore"
    if gitignore.exists() and ".work/" not in gitignore.read_text(encoding="utf-8").split():
        report.wrong.append(".gitignore does not ignore .work/")

    source_missing = None
    if manifest:
        source = manifest.get("source_path")
        if not source or not (workspace / str(source)).exists():
            source_missing = source
        if not manifest.get("validation"):
            report.notes.append("no validation commands: a builder's claim cannot be checked")
        if not manifest.get("handback"):
            report.notes.append("handback method not chosen: owed before the first final merge")
        references = []
        for entry in manifest.get("depends_on") or []:
            if not isinstance(entry, dict) or not entry.get("repository") or not entry.get("revision"):
                report.wrong.append(f"WORKSPACE.yaml: depends_on entry {entry!r} needs a repository and a revision")
                continue
            use = entry.get("use") or "contract"
            if use not in ("contract", "reference"):
                report.wrong.append(f"WORKSPACE.yaml: depends_on {entry['repository']} has use {use!r}; "
                                    "it is contract or reference")
            references.append(f"{entry['repository']} at {str(entry['revision'])[:12]} ({use})")
        if references:
            report.notes.append("read-only roots for research: " + "; ".join(references))
        forbidden = manifest.get("forbidden")
        if forbidden is not None and (not isinstance(forbidden, list)
                                      or not all(isinstance(f, str) and f for f in forbidden)):
            report.wrong.append("WORKSPACE.yaml: forbidden is a list of sources no worker reads")
        elif forbidden:
            report.notes.append(f"forbidden to every worker: {'; '.join(forbidden)}")

    roles_dir = workspace / "roles"
    role_files = sorted(roles_dir.glob("*.yaml")) if roles_dir.is_dir() else []
    if not role_files:
        report.wrong.append("roles/ has no runtime file")
    for path in role_files:
        data = load_yaml_file(path) or {}
        roles = data.get("roles")
        if not isinstance(roles, dict) or not roles:
            report.wrong.append(f"roles/{path.name} names no roles")
            continue
        for role, binding in roles.items():
            if not isinstance(binding, dict) or not binding.get("model") or not binding.get("effort"):
                report.wrong.append(f"roles/{path.name}: {role} needs a model and an effort")
    if runtime and not (roles_dir / f"{runtime}.yaml").exists():
        report.missing.append(f"roles/{runtime}.yaml for the {runtime} runtime")

    items = collect_items(workspace, control) if control else {}
    for item in items.values():
        report.wrong.extend(item.problems)
        if item.type is not None and item.type not in ITEM_TYPES:
            report.wrong.append(f"{item.id}: type {item.type!r} is not one of {', '.join(ITEM_TYPES)}")
        if item.state is not None and item.state not in ITEM_STATES:
            report.wrong.append(f"{item.id}: state {item.state!r} is not one of {', '.join(ITEM_STATES)}")
        if not ITEM_ID.match(item.id):
            report.wrong.append(f"{item.id}: the ID does not follow the contract")

    open_ids = []
    for entry in control.get("open_items") or []:
        if not isinstance(entry, dict) or not entry.get("id"):
            report.wrong.append(f"CONTROL.yaml open item {entry!r} has no id")
            continue
        open_ids.append(str(entry["id"]))
        if entry.get("branch") != f"item/{entry['id']}":
            report.wrong.append(f"CONTROL.yaml: {entry['id']} should be on item/{entry['id']}")
    active = control.get("active_item")
    if active and str(active) not in open_ids:
        report.wrong.append(f"CONTROL.yaml: the active item {active} is not among the open items")
    held = control.get("held_by")
    mine = claim_token(workspace)
    if isinstance(held, dict):
        whose = ("this clone's session: its claim token matches" if mine and mine == str(held.get("session"))
                 else "another session, or this clone's before a reset: the claim token here does not match"
                 if mine is not None else "another session, or this clone's before a reset: there is no claim token here")
        report.notes.append(f"held by {held.get('session')} since {held.get('since')} ({whose})")
    else:
        report.notes.append("held by nobody")

    seen = set()
    for entry in queue.get("items") or []:
        if not isinstance(entry, dict) or not entry.get("id"):
            report.wrong.append(f"QUEUE.yaml entry {entry!r} has no id")
            continue
        entry_id = str(entry["id"])
        if entry_id in seen:
            report.wrong.append(f"QUEUE.yaml lists {entry_id} twice")
        seen.add(entry_id)
        if entry_id not in items:
            report.wrong.append(f"QUEUE.yaml lists {entry_id}, which has no item")
        elif items[entry_id].state == "backlog":
            report.wrong.append(f"QUEUE.yaml lists {entry_id}, which is in the backlog; a backlog item "
                                "returns to the queue with state: queued")
        for dep in entry.get("depends_on") or []:
            if str(dep) not in items:
                report.wrong.append(f"QUEUE.yaml: {entry_id} depends on {dep}, which has no item")

    board = workspace / "views" / "BOARD.md"
    if not board.exists() or board.read_text(encoding="utf-8") != board_text(workspace):
        report.wrong.append("views/BOARD.md is not current; run render")
    report.wrong.extend(binding_problems(workspace))
    for entry in control.get("open_items") or []:
        if isinstance(entry, dict) and entry.get("id"):
            branch = str(entry.get("branch") or f"item/{entry['id']}")
            ref = resolve_branch(workspace, branch)
            if ref:
                report.wrong.extend(binding_problems(workspace, ref, branch))
    fact_index = workspace / "views" / "FACTS.md"
    if not fact_index.exists() or fact_index.read_text(encoding="utf-8") != facts_text(workspace):
        report.wrong.append("views/FACTS.md is not current; run render")
    state = fact_state(workspace)
    report.wrong.extend(state.problems)
    report.notes.extend(state.notes)
    if state.stale:
        report.notes.append(f"{len(state.stale)} stale fact citation(s) on main: run the fact pass before the "
                            "next item starts or the next merge")
    decisions = workspace / "decisions" / "DECISIONS.md"
    if decisions.exists():
        for ruling in unreadable_rulings(parse_rulings(decisions.read_text(encoding="utf-8"))):
            report.wrong.append(f"DECISIONS.md: {ruling.id} has no reach render can read")

    commit = (lock.get("agent_os") or {}).get("commit")
    # The lock moves only while no item is open, so every open item runs on the lock's commit.
    open_ids = {str(e.get("id")) for e in control.get("open_items") or [] if isinstance(e, dict)}
    focus = {str(control.get("active_item") or ""),
             str(item_id or next_item_id(control, queue, items, paused_ids(workspace)) or "")}
    for entry in control.get("open_items") or []:
        if not isinstance(entry, dict) or not entry.get("id") or not commit:
            continue
        ref = resolve_branch(workspace, str(entry.get("branch") or f"item/{entry['id']}"))
        branch_lock = read_from_ref(workspace, ref, "agent-os.lock.yaml") if ref else None
        on_branch = str(((yaml.safe_load(branch_lock) or {}).get("agent_os") or {}).get("commit") or "") \
            if branch_lock else ""
        if on_branch and on_branch != str(commit) and items.get(str(entry["id"])) is not None \
                and items[str(entry["id"])].started_commit == str(commit):
            message = (f"{entry['id']} was moved onto agent-os {str(commit)[:12]}, but its branch still has the old "
                       "kit's AGENTS.md and lock: merge main into its branch before its next step")
            (report.wrong if str(entry["id"]) in focus else report.notes).append(message)
    for item in items.values():
        if (item.id in open_ids and item.started_commit and commit and item.started_commit != str(commit)):
            report.wrong.append(f"{item.id} started on agent-os {item.started_commit[:12]}, but the lock pins "
                                f"{str(commit)[:12]}: finish the move (upgrade --move-open, which skips items "
                                "already moved), or pin the lock back until the item ends")
    agent = lock.get("agent_os") or {}
    mode = str(agent.get("mode") or "checkout")
    methods_root: Path | None = None
    if mode not in AGENT_OS_MODES:
        report.wrong.append(f"agent-os.lock.yaml: agent_os.mode {mode!r} is not one of {', '.join(AGENT_OS_MODES)}")
    elif mode == "vendored":
        # The workspace runs on its own copy, whatever checkout the caller names.
        methods_root, problems = vendored_problems(workspace, agent)
        report.wrong.extend(problems)
        report.wrong.extend(session_copy_problems(agent_os, methods_root))
        attributes = workspace / ".gitattributes"
        rule = attributes_line(str(agent.get("path") or "").strip("/"))
        if rule.encode() not in (attributes.read_bytes().splitlines() if attributes.is_file() else []):
            report.wrong.append(f".gitattributes lacks `{rule}`, so a clone may change the copy's line endings; "
                                "`upgrade` at the lock's commit adds it")
        if methods_root is not None:
            report.notes.append(f"methods: the copy of agent-os {str(commit)[:12]} in {agent.get('path')}/")
            for name in SHARED_FILES:
                if not (methods_root / "kit/skills/_shared" / name).exists():
                    report.missing.append(f"kit/skills/_shared/{name} in the copy")
    elif checkout_root_problem(agent_os):
        report.missing.append(f"an agent-os checkout at {agent_os}")
    else:
        methods_root = agent_os
        head = git_text(agent_os, "rev-parse", "HEAD").strip()
        if commit and head != commit:
            report.missing.append(f"the agent-os checkout is at {head[:12]}; the lock pins {str(commit)[:12]}")
        if git_text(agent_os, "status", "--porcelain").strip():
            report.wrong.append(f"the agent-os checkout at {agent_os} has local changes")
        if agent_os_on_main(agent_os) is False:
            report.notes.append(f"agent-os {head[:12]} is not on agent-os main")
        for name in SHARED_FILES:
            if not (agent_os / "kit/skills/_shared" / name).exists():
                report.missing.append(f"agent-os kit/skills/_shared/{name}")

    for entry in (queue.get("items") or []):
        if not isinstance(entry, dict) or not entry.get("id"):
            continue
        waiting = items.get(str(entry["id"]))
        if waiting is not None and waiting.state in ("complete", "rejected"):
            continue
        rejected = [str(d) for d in entry.get("depends_on") or []
                    if items.get(str(d)) is not None and items[str(d)].state == "rejected"]
        if rejected:
            report.notes.append(f"{entry['id']} waits on {', '.join(rejected)}, rejected, so it never "
                                "starts: drop the dependency or reject it too")
    paused = paused_ids(workspace)
    report.paused = module_pauses(workspace)
    report.next_item = item_id or next_item_id(control, queue, items, paused)
    if report.next_item:
        item = items.get(report.next_item)
        if item is None:
            report.wrong.append(f"the item {report.next_item} does not exist")
        else:
            if source_missing is not None and item.type in ("feature", "slice") and "source" not in pending:
                report.notes.append(f"source path {source_missing!r} does not exist yet: a new module's "
                                    "feature is designed from its specs, and its slices create the source")
                source_missing = None
            if methods_root is not None:
                for what, skill in skills_for(item.type, lock, item.method, runtime):
                    if not (methods_root / "kit/skills" / skill / "SKILL.md").exists():
                        report.missing.append(f"{what} {skill} is not in the pinned agent-os")
    else:
        report.blocked = blocked_work(control, queue, items, paused)
    # A source the owner said is coming holds up every item, a feature's included: what it builds
    # on is still to arrive. Only a source not yet built is the feature's to create.
    if "source" in pending:
        report.waiting.append(f"the source, at {manifest.get('source_path')}: commit it there, then run "
                              "`intake --source`")
    elif source_missing is not None:
        report.missing.append(f"source path {source_missing!r} does not exist")
    if "bugs" in pending and report.next_item is None:
        report.waiting.append("bug reports: commit them as supplied, then run `intake --bug <file>...`")
    if not report.next_item and not report.blocked and not pending:
        report.notes.append("nothing is queued or open: `intake --bug` adds bug reports; any other work "
                            "starts from the owner's request")

    for requirement in lock.get("requires") or []:
        problem = tool_present(str(requirement))
        if problem:
            report.missing.append(problem)
    return report


# --------------------------------------------------------------------------- command line


def default_agent_os() -> str:
    return os.environ.get("AGENT_OS_ROOT") or str(AGENT_OS_FROM_SCRIPT)


def parser() -> argparse.ArgumentParser:
    top = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = top.add_subparsers(dest="command", required=True)

    s = commands.add_parser("setup", help="create a workspace's files and first items")
    s.add_argument("--workspace", required=True)
    s.add_argument("--purpose", required=True, choices=PURPOSES)
    s.add_argument("--module", required=True)
    s.add_argument("--repository", required=True, help="the workspace repository, owner/name")
    s.add_argument("--source-path", required=True)
    s.add_argument("--mandate", required=True, help="the owner's default mandate, in their words")
    s.add_argument("--supplied", required=True, help="what was supplied, and its provenance")
    s.add_argument("--validation", action="append", help="a validation command; repeat for each")
    s.add_argument("--handback", help="how work returns to the app")
    s.add_argument("--domain-rules", help="a file of rules never broken from the supplied documents")
    s.add_argument("--spec", action="append", default=[], help="feature: a design document in the workspace")
    s.add_argument("--deployment-fact", action="append", default=[],
                   help="what of the module is in use outside the repositories (real users, saved states, issued "
                        "files, compatibility promises), in the owner's words; 'nothing yet' is a fact too")
    s.add_argument("--later", action="append", choices=LATER_INPUTS, default=[],
                   help="an input that arrives after setup (source; bugs, for a fix workspace); `intake` takes it")
    s.add_argument("--doc", action="append", default=[], help="review: an overview document in the workspace")
    s.add_argument("--bug", action="append", default=[], help="fix: a bug report file")
    s.add_argument("--request", help="the owner's words for the first item")
    s.add_argument("--title", help="the first item's title")
    s.add_argument("--runtime", action="append", choices=("claude", "chatgpt"))
    s.add_argument("--requires", action="append", help="a host tool, such as node>=20; repeat for each")
    s.add_argument("--agent-os", default=default_agent_os())
    s.add_argument("--agent-os-mode", choices=AGENT_OS_MODES, default="vendored",
                   help="vendored (default): copy agent-os into the workspace; checkout: use a separate clone")
    s.add_argument("--agent-os-repo", help="owner/name; read from the checkout's remote when left out")
    s.add_argument("--date", help="the setup date, YYYY-MM-DD; today when left out")

    i = commands.add_parser("inspect", help="report readiness for the next item")
    i.add_argument("--workspace", required=True)
    i.add_argument("--agent-os", default=default_agent_os())
    i.add_argument("--item", help="inspect for this item instead of the next one")
    i.add_argument("--runtime", choices=("claude", "chatgpt"))

    c = commands.add_parser("checkpoint-check", help="refuse staged files a checkpoint must not commit")
    c.add_argument("--workspace", required=True)
    c.add_argument("--design-merge", action="store_true", help="also refuse any change to the source")
    c.add_argument("--supplied", action="store_true",
                   help="the first setup commit: a file over the size limit only warns")

    r = commands.add_parser("render", help="regenerate CLAUDE.md, the board and the rulings in force")
    r.add_argument("--workspace", required=True)

    k = commands.add_parser("intake", help="take inputs that arrive after setup: the source, bug reports")
    k.add_argument("--workspace", default=".")
    k.add_argument("--source", action="store_true", help="record the source, committed at the source path")
    k.add_argument("--source-path", help="where the source landed, when not at WORKSPACE.yaml's source_path")
    k.add_argument("--bug", action="append", default=[], help="a bug report, committed as supplied; repeat for each")
    k.add_argument("--more-to-come", action="store_true", help="more bug reports will follow: keep bugs pending")
    k.add_argument("--date", help="the date the source is recorded as received (default today)")

    u = commands.add_parser("upgrade", help="bring the workspace onto the agent-os checkout's commit, while no item is open")
    u.add_argument("--workspace", required=True)
    u.add_argument("--agent-os", default=default_agent_os())
    u.add_argument("--move-open", metavar="WHY",
                   help="move every open item onto the new commit on its own branch, recording why; "
                        "for a kit fix an open feature needs")
    u.add_argument("--vendor", action="store_true",
                   help="copy agent-os into the workspace: switch from a separate checkout, or replace a "
                        "copy this helper did not make")
    return top


# --------------------------------------------------------------------------- the feature binding

BINDING = "context/MODULE-BINDING.yaml"
# Where a phased feature's records appear in a module workspace: a key still `not yet` once its
# file exists has been left behind.
BINDING_PRODUCED = {("paths", "status"): "context/STATUS.md", ("context", "page"): "context/MODULE.md",
                    ("context", "architecture"): "context/architecture/ARCHITECTURE.md",
                    ("context", "vision"): "context/architecture/VISION.md",
                    ("context", "contracts"): "context/CONTRACTS.md"}
# paths.decisions and paths.state are left out: the run creates them when a new module has neither.
BINDING_INPUTS = (("module_root",), ("paths", "need"), ("paths", "status"), ("context", "page"),
                  ("context", "checks"), ("context", "vision"), ("context", "authority"),
                  ("context", "architecture"), ("context", "contracts"), ("availability", "registry"),
                  ("mandate", "source"), ("roles", "claude"), ("roles", "chatgpt"))


def binding_problems(workspace: Path, ref: str | None = None, branch: str | None = None) -> list[str]:
    """Input paths the phased feature's binding names that are not there: on `main`'s checkout,
    or, with `ref`, as the binding and the tree stand on that item branch, which is where a design
    run reads them. A key written `not yet: ...` or `none: ...`, or a path with a `{stage}` or
    `{unit}` placeholder, is not a path to check (`_shared/feature-deep/binding.md`)."""
    if ref is None:
        path = workspace / BINDING
        if not path.is_file():
            return []
        text = path.read_text(encoding="utf-8")
        exists = lambda rel: (workspace / rel).exists()
        where = BINDING
    else:
        text = read_from_ref(workspace, ref, BINDING)
        if text is None:
            return []
        exists = lambda rel: git(workspace, "cat-file", "-e", f"{ref}:{rel.rstrip('/')}",
                                 check=False).returncode == 0
        where = f"{BINDING} on {branch or ref}"
    try:
        data = yaml.safe_load(text) or {}
    except yaml.YAMLError:
        return [f"{where} is not readable YAML"]
    problems = []
    # The module's source path comes from the manifest; once it exists, module_root is filled, and
    # availability.registry must say where availability is decided, or `none: <reason>`.
    manifest = load_record(workspace, "WORKSPACE.yaml", {}) or {}
    source = str(manifest.get("source_path") or "").strip().rstrip("/")
    produced_here = dict(BINDING_PRODUCED)
    if source:
        produced_here[("module_root",)] = source
    root_value = str(data.get("module_root") or "").strip()
    # Keys still `not yet` are filled when their record lands on main, so only main is held to it:
    # a slice branch builds the source before the merge that fills module_root.
    on_main = ref is None
    source_exists = on_main and bool(source) and exists(source)
    registry = str((data.get("availability") or {}).get("registry") or "").strip()
    if source_exists and registry.startswith("not yet:") and not root_value.startswith("not yet:"):
        problems.append(f"{where}: availability.registry is still `{registry}`, but the module's source exists: "
                        "write the registry's path, or `none: <reason>`")
    used_runtimes = {path.stem for path in (workspace / "roles").glob("*.yaml")}
    for keys in BINDING_INPUTS:
        if keys[0] == "roles" and keys[1] not in used_runtimes:
            continue  # a runtime this workspace has no roles file for: the core never reads the key
        value: Any = data
        present = True
        for key in keys:
            present = isinstance(value, dict) and key in value
            value = value.get(key) if isinstance(value, dict) else None
        name = ".".join(keys)
        if present and (value is None or value == [] or (isinstance(value, str) and not value.strip())):
            problems.append(f"{where}: {name} is empty; write a path, `not yet: <what produces it>` or "
                            "`none: <reason>`")
            continue
        for entry in value if isinstance(value, list) else [value]:
            if not isinstance(entry, str) or not entry.strip():
                continue
            text = entry.strip()
            if text.startswith("not yet:"):
                produced = produced_here.get(keys)
                if on_main and produced and exists(produced):
                    problems.append(f"{where}: {name} is still `{text}`, but {produced} exists now: write its path")
                continue
            if text.startswith("none:") or "{" in text:
                continue
            if not exists(text.split("#", 1)[0].strip()):
                problems.append(f"{where}: {name} names {text}, which does not exist; write the "
                                "path it has now, or `not yet: <what produces it>`")
    return problems


# --------------------------------------------------------------------------- upgrade


@dataclass
class UpgradeResult:
    changed: list[str] = field(default_factory=list)
    by_hand: list[str] = field(default_factory=list)
    moved: list[str] = field(default_factory=list)
    commit: str = ""


AUTHORITY_HEADING = "## The order of authority"
REVIEWING_HEADING = "## Reviewing a design"
CONTINUITY_HEADING = "## Continuity"
START_HEADING = "## Start here"
# The AGENTS.md sections that are the kit's: an upgrade replaces each, or adds it where it is
# missing, before the heading named here (or at the end). "Where skills come from" is the kit's
# too, but `render` writes it from the lock.
KIT_SECTIONS = ((START_HEADING, AUTHORITY_HEADING), (CONTINUITY_HEADING, SKILLS_HEADING),
                (REVIEWING_HEADING, "## Git"))
# The keys agent_os may hold; the vendored ones are written by the upgrade that makes the copy.
AGENT_OS_KEYS = ("repo", "commit", "mode", "path", "manifest_sha256")


def replace_section(text: str, heading: str, new_section: str) -> str | None:
    """Replace a `## ` section, heading included, up to the next `## ` heading or the end."""
    match = re.search(rf"^{re.escape(heading)}\s*$.*?(?=^## |\Z)", text, re.M | re.S)
    if match is None:
        return None
    return text[:match.start()] + new_section.rstrip("\n") + "\n\n" + text[match.end():].lstrip("\n")


def template_section(text: str, heading: str) -> str:
    match = re.search(rf"^{re.escape(heading)}\s*$.*?(?=^## |\Z)", text, re.M | re.S)
    if match is None:
        raise WorkspaceError(f"the template has no section {heading!r}")
    return match.group(0)


def indent_of(line: str) -> int:
    return len(line) - len(line.lstrip())


def find_key(lines: list[str], path: tuple[str, ...]) -> int:
    """The line index of a nested block key, at whatever indentation the file uses."""
    index, parent_indent = -1, -1
    for key in path:
        found = None
        for i in range(index + 1, len(lines)):
            line = lines[i]
            if not line.strip() or line.lstrip().startswith("#"):
                continue
            if index >= 0 and indent_of(line) <= parent_indent:
                break
            if line.lstrip().startswith(key + ":") and indent_of(line) > parent_indent:
                found = i
                break
        if found is None:
            raise WorkspaceError(f"no {'.'.join(path)} block")
        index, parent_indent = found, indent_of(lines[found])
    return index


def insert_under(text: str, path: tuple[str, ...], snippet: str) -> str:
    """Append a snippet to the end of a block mapping or list, re-indented to the block's own
    child indentation."""
    lines = text.split("\n")
    at = find_key(lines, path)
    parent = indent_of(lines[at])
    end, child, last = at + 1, None, at
    while end < len(lines):
        line = lines[end]
        if line.strip() and not line.lstrip().startswith("#"):
            if indent_of(line) <= parent:
                break
            child = indent_of(line) if child is None else child
            last = end
        end += 1
    # Right after the block's last entry: comments and blank lines after it may introduce the next block.
    end = last + 1
    snippet_lines = [line for line in snippet.split("\n") if line.strip()]
    base = min(indent_of(line) for line in snippet_lines)
    target = child if child is not None else parent + 2
    lines[end:end] = [" " * target + line[base:] for line in snippet_lines]
    return "\n".join(lines)


def preserves(old: Any, new: Any) -> bool:
    """Every value in the old document is still in the new one: mappings may gain keys, and
    lists may gain entries at the end."""
    if isinstance(old, dict):
        return isinstance(new, dict) and all(k in new and preserves(v, new[k]) for k, v in old.items())
    if isinstance(old, list):
        return isinstance(new, list) and len(new) >= len(old) and all(
            preserves(a, b) for a, b in zip(old, new))
    return old == new


def guarded_edit(text: str, edit, expect, label: str, by_hand: list[str], hint: str) -> str:
    """Apply one edit only if the result still parses, keeps every value the file had, and has
    what the edit was for. Otherwise keep the file as it was and name the step to do by hand."""
    try:
        before = yaml.safe_load(text) or {}
        after_text = edit(text)
        after = yaml.safe_load(after_text) or {}
        if preserves(before, after) and expect(after):
            return after_text
    except (WorkspaceError, yaml.YAMLError, ValueError, StopIteration):
        pass
    by_hand.append(f"{label}: {hint}")
    return text


def upgrade_lock(text: str, commit: str, template: str) -> tuple[str, list[str]]:
    """Pin the new commit and add the keys a newer kit expects, keeping every line already there."""
    notes: list[str] = []
    data = yaml.safe_load(text) or {}
    old_commit = (data.get("agent_os") or {}).get("commit")

    def pin(current: str) -> str:
        lines = current.split("\n")
        at = find_key(lines, ("agent_os", "commit"))
        lines[at] = re.sub(r"^(\s*commit:\s*)\S+(.*)$", lambda m: m.group(1) + commit + m.group(2), lines[at])
        return "\n".join(lines)

    def pinned(after: dict) -> bool:
        return (after.get("agent_os") or {}).get("commit") == commit

    if old_commit != commit:
        before = yaml.safe_load(text) or {}
        try:
            after_text = pin(text)
            after = yaml.safe_load(after_text) or {}
            agent = dict(before.get("agent_os") or {})
            agent["commit"] = commit
            if pinned(after) and preserves({**before, "agent_os": agent}, after):
                text = after_text
            else:
                raise ValueError
        except (WorkspaceError, yaml.YAMLError, ValueError):
            notes.append(f"agent-os.lock.yaml: set agent_os.commit to {commit} by hand")

    profiles = data.get("profiles") or {}
    if "architect" not in (profiles.get("review") or {}):
        text = guarded_edit(
            text, lambda t: insert_under(t, ("profiles", "review"), "architect: project-architect  # the queue pass"),
            lambda d: ((d.get("profiles") or {}).get("review") or {}).get("architect") == "project-architect",
            "agent-os.lock.yaml", notes, "add `architect: project-architect` under profiles.review")
    if "architect" not in (data.get("build") or {}):
        text = guarded_edit(
            text, lambda t: insert_under(t, ("build",), "architect: project-architect  # the build's consultant, "
                                                       "the queue and fact passes"),
            lambda d: (d.get("build") or {}).get("architect") == "project-architect",
            "agent-os.lock.yaml", notes, "add `architect: project-architect` under build")
    options = (profiles.get("feature") or {}).get("options") or []
    if not any(isinstance(o, dict) and o.get("design") == "design-plan-next-deep" for o in options):
        deep = re.search(r"^\s*- design: design-plan-next-deep.*?(?=^\s*- |^\s{0,4}\S|\Z)", template, re.M | re.S)
        if deep is None:
            notes.append("agent-os.lock.yaml: the template has no design-plan-next-deep option to copy")
        else:
            # The comment that promised this option "when a module moves to it" is now wrong.
            text = re.sub(r"(?m)^[ \t]*# design-module-evolution \(agent-os #15, a future-state method\) is added here, with\n"
                          r"[ \t]*# plan-review-ultimate and project-architect, when a module moves to it\.\n", "", text)
            text = guarded_edit(
                text, lambda t: insert_under(t, ("profiles", "feature", "options"), deep.group(0)),
                lambda d: any(isinstance(o, dict) and o.get("design") == "design-plan-next-deep"
                              for o in ((d.get("profiles") or {}).get("feature") or {}).get("options") or []),
                "agent-os.lock.yaml", notes,
                "add the template's design-plan-next-deep option under profiles.feature.options")
    return text, notes


# The architect's tier per runtime (_shared/scope-triage.md, Independence; _shared/astra-runtime.md),
# and the role each family's architect weighs. The bug-fix architect weighs the coordinator
# session, whose model a roles file does not hold, so its record stays the template's rule.
ARCHITECT_TIER = {"claude": {"opus", "fable"}, "chatgpt": {"astra"}}


def model_family(model: str) -> str:
    """A model without its version: gpt-6.2-astra and gpt-6-astra are both Astra."""
    return re.sub(r"^gpt-[\d.]+-", "", model.strip().lower())
ARCHITECT_PAIRS = {"feature": ("module-architect", "designer"), "build": ("build-architect", "developer"),
                   "review": ("architect", "investigator")}
# The deep feature core's judges weigh the dispatched designer; their tier per runtime.
JUDGE_TIER = {"claude": {"opus", "fable"}, "chatgpt": {"sol"}}
DEEP_FEATURE_JUDGES = ("design-reviewer", "red-team-reviewer")


def independence_line(family: str, roles: dict, runtime: str) -> tuple[str, str | None]:
    """The truthful record for one family, from the file's own pins, and the problem if the pins
    break the independence rule."""
    architect, counterpart = ARCHITECT_PAIRS[family]
    a = str((roles.get(architect) or {}).get("model") or "")
    c = str((roles.get(counterpart) or {}).get("model") or "")
    status = "same-model" if model_family(a) == model_family(c) else "separate-model"
    line = f"{architect} ({a}) against {counterpart} ({c}); {status}"
    tier = ARCHITECT_TIER.get(runtime, set())
    if tier and model_family(a) not in tier:
        return line, f"{architect} runs on {a}, below the architect's tier: pin it to one of {', '.join(sorted(tier))}"
    if status == "same-model" and len(tier) > 1:
        other = sorted(tier - {model_family(a)})
        return line, (f"{architect} shares {counterpart}'s model ({a}) though the runtime offers another of "
                      f"the architect's tier: pin it to {other[0]}, or keep it; the record now says same-model, "
                      "and a later upgrade will not ask again")
    return line, None


def record_judges(text: str, name: str, by_hand: list[str], added: list[str] | None = None) -> str:
    """Write `judge_independence.feature-deep` from the file's own pins when it is missing, check it
    when it is there, and name any deep feature judge that shares the dispatched designer's model
    though the runtime offers another of the judges' tier."""
    data = yaml.safe_load(text) or {}
    roles = data.get("roles") or {}
    runtime = str(data.get("runtime") or "")
    designer = str((roles.get("designer") or {}).get("model") or "")
    judges = [j for j in DEEP_FEATURE_JUDGES if j in roles]
    if not designer or not judges:
        return text
    tier = JUDGE_TIER.get(runtime, set())
    statuses, problems = {}, []
    for judge in judges:
        model = str((roles[judge] or {}).get("model") or "")
        same = model_family(model) == model_family(designer)
        statuses[judge] = (model, "same-model" if same else "separate-model")
        others = sorted(ARCHITECT_TIER.get(runtime, set()) - {model_family(model)})
        if same and len(tier - {model_family(designer)}) >= 1 and others:
            # Move the designer, as the template does: the judges also serve design-plan-next, where
            # the coordinator session is the designer.
            problems.append(f"{name}: the deep feature core's designer shares {judge}'s model ({designer}): pin "
                            f"designer to {others[0]}, as the template does, or keep it; the record now says "
                            "same-model, and a later upgrade will not ask again")
    line = (", ".join(f"{j} ({m}) {st}" for j, (m, st) in statuses.items())
            + f" against designer ({designer})")
    record = data.get("judge_independence")
    if isinstance(record, dict) and "feature-deep" in record:
        recorded = str(record["feature-deep"])
        for judge, (_, status) in statuses.items():
            if f"{judge}" in recorded and status not in recorded:
                by_hand.append(f"{name}: judge_independence.feature-deep says {recorded!r}, but the pins give "
                               f"{judge} {status}: correct the record or the pins")
        return text  # a truthful record is the owner's accepted choice: nothing to ask again
    if isinstance(record, dict):
        edit = lambda t: insert_under(t, ("judge_independence",), f"feature-deep: {line}")
    else:
        def edit(current: str) -> str:
            lines = current.split("\n")
            roles_at = next(i for i, l in enumerate(lines) if re.match(r"^roles:", l))
            lines[roles_at:roles_at] = ["judge_independence:", f"  feature-deep: {line}", ""]
            return "\n".join(lines)
    after = guarded_edit(text, edit, lambda d: "feature-deep" in (d.get("judge_independence") or {}), name,
                         by_hand, f"add `feature-deep: {line}` under judge_independence")
    if after != text:
        if added is not None:
            added.append("judge_independence.feature-deep")
        by_hand += problems
    return after


def record_independence(text: str, template: str, name: str, added: list[str], by_hand: list[str]) -> str:
    """Write `architect_independence` from the file's own pins when it is missing; check it when it
    is there. Never copy a claim from the template that the file's pins do not bear out."""
    data = yaml.safe_load(text) or {}
    roles = data.get("roles") or {}
    runtime = str(data.get("runtime") or "")
    lines, problems = {}, []
    for family in ARCHITECT_PAIRS:
        if ARCHITECT_PAIRS[family][0] in roles and ARCHITECT_PAIRS[family][1] in roles:
            line, problem = independence_line(family, roles, runtime)
            lines[family] = line
            if problem:
                problems.append(problem)
    text = record_judges(text, name, by_hand, added)
    existing = data.get("architect_independence")
    if isinstance(existing, dict):
        for family, line in lines.items():
            recorded = str(existing.get(family) or "")
            status = line.rsplit("; ", 1)[1]
            if recorded and status not in recorded:
                by_hand.append(f"{name}: architect_independence.{family} says {recorded!r}, but the pins give "
                               f"{status}: correct the record or the pins")
        return text  # a truthful record is the owner's accepted choice: nothing to ask again
    bug_fix = str(((yaml.safe_load(template) or {}).get("architect_independence") or {}).get("bug-fix") or "")
    block = ["# Each architect runs at the architect's tier, on a model other than the role whose work it",
             "# weighs where one is offered (agent-os _shared/scope-triage.md, Independence). Written by",
             "# upgrade from this file's own pins.",
             "architect_independence:"]
    if bug_fix:
        block.append(f"  bug-fix: {bug_fix}")
    block += [f"  {family}: {line}" for family, line in lines.items()]

    def add_block(current: str) -> str:
        current_lines = current.split("\n")
        roles_at = next(i for i, line in enumerate(current_lines) if re.match(r"^roles:", line))
        current_lines[roles_at:roles_at] = block + [""]
        return "\n".join(current_lines)

    before = text
    text = guarded_edit(text, add_block, lambda d: isinstance(d.get("architect_independence"), dict), name,
                        by_hand, "add an architect_independence record of each family's architect and counterpart")
    if text != before:
        added.append("architect_independence")
    by_hand += [f"{name}: {problem}" for problem in problems]
    return text


def upgrade_roles(text: str, template: str, name: str = "roles") -> tuple[str, list[str], list[str]]:
    """Add the roles and the independence record the template has and the file lacks; keep every
    pin. Returns the text, what was added, and what to add by hand."""
    added: list[str] = []
    by_hand: list[str] = []
    data = yaml.safe_load(text) or {}
    pattern = yaml.safe_load(template) or {}
    template_lines = {m.group(1): line.strip() for line in template.split("\n")
                      for m in [re.match(r"^\s+([a-z][a-z0-9-]*):\s*\{", line)] if m}
    runtime = str(data.get("runtime") or "")
    counterparts = {architect: (counterpart, ARCHITECT_TIER.get(runtime, set()))
                    for architect, counterpart in ARCHITECT_PAIRS.values()}
    counterparts.update({judge: ("designer", JUDGE_TIER.get(runtime, set())) for judge in DEEP_FEATURE_JUDGES})
    for role in (pattern.get("roles") or {}):
        if role in (data.get("roles") or {}) or role not in template_lines:
            continue
        line = template_lines[role]
        counterpart, tier = counterparts.get(role, (None, set()))
        mine = str(((yaml.safe_load(text) or {}).get("roles") or {}).get(counterpart or "", {}).get("model") or "")
        pinned = str((pattern["roles"][role] or {}).get("model") or "")
        if counterpart and mine and model_family(mine) == model_family(pinned) and len(tier) > 1:
            # An architect this upgrade adds never shares its counterpart's model where another is offered.
            other = sorted(tier - {model_family(mine)})[0]
            line = re.sub(r"(model:\s*)[^,}\s]+", lambda m: m.group(1) + other, line, count=1)
        template_lines[role] = line
        before = text
        text = guarded_edit(text, lambda t, r=role: insert_under(t, ("roles",), template_lines[r]),
                            lambda d, r=role: r in (d.get("roles") or {}), name, by_hand,
                            f"add `{template_lines[role]}` under roles")
        if text != before:
            added.append(role)
    text = record_independence(text, template, name, added, by_hand)
    return text, added, by_hand


def moved_item_record(text: str, commit: str, note: str) -> str:
    """An item's ITEM.yaml with its start commit moved to `commit`, the old one kept under
    `started_on.moved_from` with the note. Raises when the record cannot be edited safely."""
    before = yaml.safe_load(text) or {}
    started = before.get("started_on")
    if not isinstance(started, dict) or not started.get("agent_os_commit"):
        raise WorkspaceError("its ITEM.yaml has no started_on.agent_os_commit")
    entry = json.dumps(f"{started['agent_os_commit']} until {note}")
    lines = text.split("\n")
    at = find_key(lines, ("started_on", "agent_os_commit"))
    lines[at] = re.sub(r"^(\s*agent_os_commit:\s*)\S+(.*)$", lambda m: m.group(1) + commit + m.group(2), lines[at])
    after_text = "\n".join(lines)
    if isinstance(started.get("moved_from"), list):
        after_text = insert_under(after_text, ("started_on", "moved_from"), f"- {entry}")
    else:
        after_text = insert_under(after_text, ("started_on",), f"moved_from:\n  - {entry}")
    expected = dict(before, started_on=dict(started, agent_os_commit=commit,
                                            moved_from=list(started.get("moved_from") or []) + [json.loads(entry)]))
    if yaml.safe_load(after_text) != expected:
        raise WorkspaceError("its ITEM.yaml could not be edited without changing anything else")
    return after_text


def started_commit_on_branch(workspace: Path, entry: dict) -> str | None:
    """The start commit an open item's record holds on its own branch, if it can be read."""
    branch = str(entry.get("branch") or f"item/{entry.get('id')}")
    ref = resolve_branch(workspace, branch)
    text = read_from_ref(workspace, ref, f"items/{entry.get('id')}/ITEM.yaml") if ref else None
    started = (yaml.safe_load(text) or {}).get("started_on") if text else None
    return str(started.get("agent_os_commit")) if isinstance(started, dict) and started.get("agent_os_commit") else None


def branch_worktrees(workspace: Path) -> dict[str, Path]:
    """Each local branch checked out in a worktree, and where."""
    held: dict[str, Path] = {}
    path = None
    for line in git_text(workspace, "worktree", "list", "--porcelain", check=False).splitlines():
        if line.startswith("worktree "):
            path = Path(line[len("worktree "):])
        elif line.startswith("branch refs/heads/") and path is not None:
            held[line[len("branch refs/heads/"):]] = path
    return held


def move_open_items(workspace: Path, control: dict, commit: str, note: str) -> list[str]:
    """Re-record each open item's start commit on its own branch, deliberately: the item goes on
    under the newer kit, and its record says when and why. Everything that could stop the move is
    checked before any branch is touched (each branch is in this clone, its record can be edited
    safely, and a worktree that holds it is clean), so a failure changes nothing."""
    held = branch_worktrees(workspace)
    plans, already = [], []
    for entry in control.get("open_items") or []:
        if not isinstance(entry, dict) or not entry.get("id"):
            continue
        item_id, branch = str(entry["id"]), str(entry.get("branch") or f"item/{entry['id']}")
        ref = resolve_branch(workspace, branch)
        if ref is None:
            raise WorkspaceError(f"{item_id}: {branch} is not in this clone; fetch it "
                                 f"(git fetch origin {branch}:{branch}) and run the upgrade again; nothing was moved")
        record = read_from_ref(workspace, ref, f"items/{item_id}/ITEM.yaml")
        if record is None:
            raise WorkspaceError(f"{item_id}: no items/{item_id}/ITEM.yaml on {branch}; nothing was moved")
        data = yaml.safe_load(record) or {}
        started = data.get("started_on") or {}
        if isinstance(started, dict) and started.get("agent_os_commit") == commit:
            already.append(f"{item_id} ({branch}, moved before)")
            continue  # a rerun after a partial move: listed so its branch is pushed too
        holder = held.get(branch) if ref.startswith("refs/heads/") else None
        if holder is not None and git_text(holder, "status", "--porcelain", check=False).strip():
            raise WorkspaceError(f"{item_id}: {branch} has uncommitted changes in {holder}; reach a checkpoint "
                                 "first; nothing was moved")
        try:
            text = moved_item_record(record, commit, note)
        except WorkspaceError as error:
            raise WorkspaceError(f"{item_id}: {error}; nothing was moved") from None
        plans.append((item_id, branch, ref, holder, text, str(data.get("state") or "open")))
    moved = []
    for item_id, branch, ref, holder, text, state in plans:
        message = (f"Move {item_id} onto agent-os {commit[:12]}\n\n{note}\n\n"
                   f"Item: {item_id}\nState: {state}, moved onto agent-os {commit[:12]}")
        if holder is not None:
            (holder / "items" / item_id / "ITEM.yaml").write_text(text, encoding="utf-8")
            git(holder, "add", f"items/{item_id}/ITEM.yaml")
            git(holder, "commit", "-q", "-m", message)
        else:
            temp = Path(tempfile.mkdtemp(prefix=f"move-{item_id}-"))
            tree = temp / "tree"
            add = (["worktree", "add", str(tree), branch] if ref.startswith("refs/heads/")
                   else ["worktree", "add", "--track", "-b", branch, str(tree), ref.replace("refs/remotes/", "", 1)])
            try:
                git(workspace, *add)
                (tree / "items" / item_id / "ITEM.yaml").write_text(text, encoding="utf-8")
                git(tree, "add", f"items/{item_id}/ITEM.yaml")
                git(tree, "commit", "-q", "-m", message)
            finally:
                git(workspace, "worktree", "remove", "--force", str(tree), check=False)
                shutil.rmtree(temp, ignore_errors=True)
        moved.append(f"{item_id} ({branch})")
    return moved + already


def set_agent_os_value(text: str, key: str, value: str, by_hand: list[str]) -> str:
    """Set one agent_os key, keeping the line's comment, or add the key where it is missing."""
    rendered = flow(value)

    def edit(current: str) -> str:
        lines = current.split("\n")
        try:
            at = find_key(lines, ("agent_os", key))
        except WorkspaceError:
            return insert_under(current, ("agent_os",), f"{key}: {rendered}")
        lines[at] = re.sub(rf"^(\s*{re.escape(key)}:\s*)(?:\"[^\"]*\"|'[^']*'|[^\s#]+)?(.*)$",
                           lambda m: m.group(1) + rendered + (m.group(2) if m.group(2).strip() else ""), lines[at])
        return "\n".join(lines)

    try:
        before = yaml.safe_load(text) or {}
        after_text = edit(text)
        after = yaml.safe_load(after_text) or {}
        expected = {**before, "agent_os": {**(before.get("agent_os") or {}), key: value}}
        if after == expected:
            return after_text
    except (WorkspaceError, yaml.YAMLError):
        pass
    by_hand.append(f"agent-os.lock.yaml: set agent_os.{key} to {rendered} by hand")
    return text


def upgrade(workspace: Path, agent_os: Path, move_open: str | None = None,
            today: str | None = None, vendor: bool = False) -> UpgradeResult:
    """Bring a workspace already set up onto the checkout's agent-os commit, while no item is open, or
    at the lock's own commit whenever it is (which moves no item). It
    moves the lock, adds the lock keys and role pins the newer kit expects, replaces the order of
    authority in AGENTS.md, and renders. It never touches AUTHORITY.md, CONTROL.yaml, QUEUE.yaml,
    an item, a pin already set, or any other part of AGENTS.md.

    With `move_open` (the reason), open items do not stop it: each, the active one included, is moved
    onto the new commit on its own branch, deliberately and on the record, its start record being
    the only part of it that changes. Run it at a step boundary: a worktree holding an item's
    branch must be clean.

    A vendored workspace's copy is made the checkout's files at its commit; `vendor` switches a
    workspace on a separate checkout to a copy, or replaces a copy not made by this helper."""
    require_main(workspace)
    control = load_record(workspace, "CONTROL.yaml", {})
    open_ids = [str(e["id"]) for e in control.get("open_items") or [] if isinstance(e, dict) and e.get("id")]
    if control.get("active_item") and str(control["active_item"]) not in open_ids:
        open_ids.insert(0, str(control["active_item"]))
    problem = checkout_root_problem(agent_os)
    if problem:
        raise WorkspaceError(f"{problem}: an upgrade copies from a clean agent-os checkout at the new commit; "
                             "pass it with --agent-os")
    if git_text(agent_os, "status", "--porcelain").strip():
        raise WorkspaceError(f"the agent-os checkout at {agent_os} has local changes")
    result = UpgradeResult(commit=git_text(agent_os, "rev-parse", "HEAD").strip())
    pinned = str((load_record(workspace, "agent-os.lock.yaml", {}).get("agent_os") or {}).get("commit") or "")
    # At the lock's own commit no item changes commit, so open items do not stop the upgrade: it
    # restores the copy and the kit's own sections, and makes a copy with --vendor.
    if open_ids and not move_open and pinned != result.commit:
        raise WorkspaceError(f"{', '.join(open_ids)} {'is' if len(open_ids) == 1 else 'are'} open: upgrade "
                             "when no item is open, so every item runs on one agent-os commit, or move the "
                             "open items onto the new commit deliberately with --move-open \"<why>\". An "
                             f"upgrade at the lock's own commit ({pinned[:12]}) runs while items are open")
    if move_open and pinned == result.commit and not any(
            started_commit_on_branch(workspace, entry) not in (None, result.commit)
            for entry in control.get("open_items") or [] if isinstance(entry, dict)):
        raise WorkspaceError(f"the agent-os checkout is at the lock's commit ({pinned[:12]}) and every open item "
                             "is on it: check out the commit with the fix first; nothing was moved")
    if open_ids and move_open:
        note = f"{today or datetime.now(timezone.utc).date().isoformat()}: {move_open.strip()}"
        result.moved = move_open_items(workspace, control, result.commit, note)
    template = agent_os / TEMPLATE_REL / "base"

    lock_path = workspace / "agent-os.lock.yaml"
    lock, notes = upgrade_lock(lock_path.read_text(encoding="utf-8"), result.commit,
                               (template / "agent-os.lock.yaml").read_text(encoding="utf-8"))
    result.by_hand += notes
    agent = (yaml.safe_load(lock) or {}).get("agent_os") or {}
    if vendor or agent.get("mode") == "vendored":
        default_rel, include = vendor_spec(agent_os)
        rel = str(agent.get("path") or default_rel).strip("/") if agent.get("mode") == "vendored" else default_rel
        copied = vendor_copy(workspace, agent_os, result.commit, rel, include)
        if copied.added or copied.changed or copied.removed or agent.get("mode") != "vendored":
            result.changed.append(f"{rel}/: agent-os {result.commit[:12]}, {copied.summary()}")
        if ensure_attributes(workspace, rel):
            result.changed.append(f".gitattributes: {attributes_line(rel)}")
        result.by_hand += [f"{rel}/{stray}: not part of agent-os; move it out of the copy" for stray in copied.strays]
        for key, value in (("mode", "vendored"), ("path", rel), ("manifest_sha256", copied.manifest_sha256)):
            if agent.get(key) != value:
                lock = set_agent_os_value(lock, key, value, result.by_hand)
        result.by_hand += [f"agent-os.lock.yaml: agent_os.{key} is not a lock key; remove it"
                           for key in agent if key not in AGENT_OS_KEYS]
    if write_if_changed(lock_path, lock):
        result.changed.append("agent-os.lock.yaml")

    for path in sorted((workspace / "roles").glob("*.yaml")):
        pattern = template / "roles" / path.name
        if not pattern.exists():
            continue
        text, added, by_hand = upgrade_roles(path.read_text(encoding="utf-8"),
                                             pattern.read_text(encoding="utf-8"), f"roles/{path.name}")
        result.by_hand += by_hand
        if write_if_changed(path, text):
            result.changed.append(f"roles/{path.name} (added {', '.join(added) or 'records'})")

    agents_path = workspace / "AGENTS.md"
    agents = agents_path.read_text(encoding="utf-8")
    section = template_section((template / "AGENTS.md").read_text(encoding="utf-8"), AUTHORITY_HEADING)
    replaced = replace_section(agents, AUTHORITY_HEADING, section)
    if replaced is None:
        result.by_hand.append(f"AGENTS.md has no {AUTHORITY_HEADING!r} section: add the template's by hand")
        replaced = agents
    # The kit's sections, like the order of authority: a newer kit's version replaces the
    # workspace's, so a fix to it arrives.
    template_agents = (template / "AGENTS.md").read_text(encoding="utf-8")
    for heading, before in KIT_SECTIONS:
        section_text = template_section(template_agents, heading)
        updated = replace_section(replaced, heading, section_text)
        if updated is None:
            anchor = re.search(rf"^{re.escape(before)}\s*$", replaced, re.M)
            at = anchor.start() if anchor else len(replaced)
            updated = (replaced[:at].rstrip("\n") + "\n\n" + section_text.rstrip("\n") + "\n\n"
                       + replaced[at:].lstrip("\n"))
        replaced = updated
    if write_if_changed(agents_path, replaced):
        result.changed.append("AGENTS.md (start here; the order of authority; continuity; how a design is reviewed)")

    added = add_page(workspace, (template / "context/MODULE.md").read_text(encoding="utf-8"))
    if added:
        result.changed.append(f"{PAGE} ({'; '.join(added)})")
        result.by_hand.append(f"{PAGE}: fill in what it marks, from the module's own documents")
    page = workspace / PAGE
    for heading in page_collisions(page.read_text(encoding="utf-8")) if page.is_file() else []:
        result.by_hand.append(f"{PAGE}: {heading!r} is the page's own, kept as written; give it another heading "
                              "so the generated section can be added, then render")

    binding_template = agent_os / TEMPLATE_REL / "feature" / "MODULE-BINDING.yaml"
    result.by_hand += binding_gaps(workspace, binding_template)
    for entry in control.get("open_items") or []:
        if isinstance(entry, dict) and entry.get("id"):
            branch = str(entry.get("branch") or f"item/{entry['id']}")
            ref = resolve_branch(workspace, branch)
            if ref:
                result.by_hand += binding_gaps(workspace, binding_template, ref, branch)
    result.changed += render(workspace)
    return result


def key_paths(data: Any, prefix: str = "") -> set[str]:
    if not isinstance(data, dict):
        return set()
    paths = set()
    for key, value in data.items():
        path = f"{prefix}.{key}" if prefix else str(key)
        paths.add(path)
        paths |= key_paths(value, path)
    return paths


def binding_gaps(workspace: Path, template_path: Path, ref: str | None = None,
                 branch: str | None = None) -> list[str]:
    """What a newer binding template has that the workspace's copied binding lacks: keys, and
    entries of withheld_always. Read on main, or on an open item's branch, where a feature's
    binding lives until its architecture freeze merges. The binding is the workspace's own, filled
    phase by phase, so the upgrade names the gaps and never edits it."""
    if ref is None:
        path = workspace / BINDING
        text = path.read_text(encoding="utf-8") if path.is_file() else None
        where = BINDING
    else:
        text = read_from_ref(workspace, ref, BINDING)
        where = f"{BINDING} on {branch or ref}"
    if text is None or not template_path.is_file():
        return []
    try:
        mine = yaml.safe_load(text) or {}
        pattern = yaml.safe_load(template_path.read_text(encoding="utf-8")) or {}
    except yaml.YAMLError:
        return [f"{where}: not readable YAML; compare it with the kit's binding template by hand"]
    gaps = [f"{where}: add `{key}`, which the kit's binding template now has"
            for key in sorted(key_paths(pattern) - key_paths(mine))
            if not any(key.startswith(missing + ".") for missing in key_paths(pattern) - key_paths(mine))]
    have = set(mine.get("withheld_always") or [])
    gaps += [f"{where}: add `{entry}` to withheld_always, which the kit's binding template now hides"
             for entry in pattern.get("withheld_always") or [] if entry not in have]
    return gaps


def main(argv: Iterable[str] | None = None) -> int:
    args = parser().parse_args(list(argv) if argv is not None else None)
    try:
        if args.command == "setup":
            result = setup(args)
            print(f"Set up {args.module} for {args.purpose} work.")
            for label, entries in (("Created", result.created), ("Kept as it was", result.kept),
                                   ("Rendered", result.rendered), ("Gaps", result.gaps)):
                if entries:
                    print(f"{label}:")
                    for entry in entries:
                        print(f"  - {entry}")
            print(f"First item: {result.first_item}; runbook: {result.first_runbook}.")
            print("Next: run checkpoint-check on the staged files, commit, push, then inspect.")
            return 0
        if args.command == "inspect":
            report = inspect(Path(args.workspace).resolve(), Path(args.agent_os).resolve(),
                             args.item, args.runtime)
            print(f"Workspace: {Path(args.workspace).resolve()}")
            print(f"Next item: {report.next_item or 'none'}")
            for label, entries in (("Wrong", report.wrong), ("Missing", report.missing),
                                   ("Waiting for", report.waiting), ("Paused", report.paused),
                                   ("Blocked", report.blocked),
                                   ("Notes", report.notes)):
                if entries:
                    print(f"{label}:")
                    for entry in entries:
                        print(f"  - {entry}")
            print(f"State: {report.state}")
            return 0 if report.state == "ready to invoke" else 3
        if args.command == "checkpoint-check":
            result = checkpoint_check(Path(args.workspace).resolve(), args.design_merge, args.supplied)
            for warning in result.warnings:
                print(f"WARN {warning}")
            for refusal in result.refusals:
                print(f"REFUSE {refusal}")
            print(f"{result.staged} staged files, {result.staged_bytes:,} bytes: "
                  + ("refused" if result.refusals else "ok"))
            return 1 if result.refusals else 0
        if args.command == "render":
            written = render(Path(args.workspace).resolve())
            print("Rendered: " + (", ".join(written) if written else "nothing changed"))
            return 0
        if args.command == "intake":
            result = intake(Path(args.workspace).resolve(), args.bug, args.source, args.source_path,
                            args.more_to_come, args.date)
            for label, entries in (("Recorded", result.changed), ("Added", result.added),
                                   ("Already here", result.skipped),
                                   (f"{PAGE}: check against the new source", result.to_fill),
                                   ("In the source, to read as setup would", result.found),
                                   ("Check by hand", result.by_hand), ("Rendered", result.rendered)):
                if entries:
                    print(f"{label}:")
                    for entry in entries:
                        print(f"  - {entry}")
            if result.found:
                print("Next: as setup would, set WORKSPACE.yaml's validation (and requires and handback, where the "
                      "source says) from what the source holds, never from a guess; fill in what the page marks; "
                      "render; then checkpoint-check, commit, push and inspect.")
            else:
                print("Next: fill in what the page marks, run checkpoint-check on the staged files, commit, push, "
                      "then inspect.")
            return 1 if result.by_hand else 0
        if args.command == "upgrade":
            result = upgrade(Path(args.workspace).resolve(), Path(args.agent_os).resolve(), args.move_open,
                             vendor=args.vendor)
            print(f"Upgraded to agent-os {result.commit[:12]}.")
            for label, entries in (("Moved onto the new commit, on their branches (push them)", result.moved),
                                   ("Changed", result.changed), ("Do by hand", result.by_hand)):
                if entries:
                    print(f"{label}:")
                    for entry in entries:
                        print(f"  - {entry}")
            print("Kept as they were: AUTHORITY.md, CONTROL.yaml, QUEUE.yaml, every pin already set, AGENTS.md "
                  "outside the kit's sections (start here, the order of authority, continuity, where skills come "
                  "from, how a design is reviewed), and every item"
                  + (", except each moved item's start record." if result.moved else "."))
            print("Next: run checkpoint-check on the staged files, commit and push, then inspect.")
            return 1 if result.by_hand else 0
    except WorkspaceError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    return 2


if __name__ == "__main__":
    sys.exit(main())
