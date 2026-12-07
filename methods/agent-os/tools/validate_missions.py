#!/usr/bin/env python3
"""Mission-file validator (design-questions output contract) — stdlib only.

Checks a sanitized missions file (02_MISSIONS.md) for:
  1. structure — every mission block carries Type, Directive, and an Answer contract;
  2. extractability — a mission is a dispatch unit: no cross-mission references;
  3. sanitization — no forbidden goal tokens (case-insensitive), supplied per run.

Usage:
  python3 validate_missions.py <missions.md> [--forbidden tok1,tok2,...]
Exit 0 = pass; exit 1 = any FAIL.
"""
import re, sys

args = sys.argv[1:]
if not args:
    print(__doc__); sys.exit(2)
path = args[0]
forbidden: list[str] = []
if "--forbidden" in args:
    forbidden = [t.strip().lower() for t in args[args.index("--forbidden") + 1].split(",") if t.strip()]

text = open(path, encoding="utf-8").read()
fails: list[str] = []

blocks = re.split(r"^### ", text, flags=re.M)[1:]
if not blocks:
    fails.append("no mission blocks found (expected '### M-<n> · Type ...' headings)")

ids = [re.match(r"(M-\d+)", b).group(1) for b in blocks if re.match(r"M-\d+", b)]
if len(ids) != len(blocks):
    fails.append("a mission heading lacks an M-<n> id")

for b in blocks:
    mid = (re.match(r"(M-\d+)", b) or [None, "?"])[1] if re.match(r"M-\d+", b) else "?"
    head = b.splitlines()[0]
    if not re.search(r"Type\s*[ABC]", head):
        fails.append(f"[{mid}] heading missing mission Type A|B|C")
    if not re.search(r"^Directive:", b, re.M):
        fails.append(f"[{mid}] missing 'Directive:'")
    if not re.search(r"^Answer contract:", b, re.M):
        fails.append(f"[{mid}] missing 'Answer contract:' — sufficiency needs it")
    # extractability: no references to other missions or relative pointers
    others = [i for i in ids if i != mid]
    for o in others:
        if re.search(rf"\b{o}\b", b):
            fails.append(f"[{mid}] cross-references {o} — missions must be individually extractable")
    if re.search(r"\bas in Mission\b|\bsee above\b|\bsee M-\b|\bprevious mission\b", b, re.I):
        fails.append(f"[{mid}] relative cross-reference — missions must be individually extractable")

low = text.lower()
for tok in forbidden:
    if tok in low:
        line_no = next(i + 1 for i, l in enumerate(text.splitlines()) if tok in l.lower())
        fails.append(f"sanitization: forbidden token '{tok}' present (line {line_no})")

print(f"missions: {len(blocks)}  fails: {len(fails)}")
for f in fails:
    print("FAIL", f)
sys.exit(1 if fails else 0)
