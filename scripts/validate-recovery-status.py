#!/usr/bin/env python3
"""Validate AMMB recovery-status documentation without implying app readiness."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
status_path = root / "docs/IMPLEMENTATION_STATUS.md"
gate_path = root / "docs/ROUND45_REPOSITORY_CONTROL_AND_SOURCE_INTEGRATION_GATE_2026-12-03.md"
round110_path = root / "docs/ROUND110_ROUND29_BRANCH_COPY_SHA256_VERIFICATION_2026-12-06.md"
index_path = root / "docs/INDEX.md"
errors = []

if not status_path.is_file():
    errors.append("Missing docs/IMPLEMENTATION_STATUS.md")
if not gate_path.is_file():
    errors.append("Missing Round45 repository-control gate report")
if not round110_path.is_file():
    errors.append("Missing current Round110 branch-copy verification report")
if not index_path.is_file():
    errors.append("Missing docs/INDEX.md")

if not errors:
    status = status_path.read_text(encoding="utf-8")
    gate = gate_path.read_text(encoding="utf-8")
    round110 = round110_path.read_text(encoding="utf-8")
    index = index_path.read_text(encoding="utf-8")
    if "Release decision: NO-GO" not in status:
        errors.append("Implementation status must retain the explicit production NO-GO decision")
    if not re.search(r"production remains\s+NO-GO", round110, re.IGNORECASE):
        errors.append("Round110 verification must retain the explicit production NO-GO decision")
    expected = {
        "Source implemented, runtime unverified": 15,
        "Foundation": 12,
        "Partial": 25,
        "Planned": 40,
        "Release gate": 2,
        "Prototype / concept / metadata only": 3,
    }
    for label, count in expected.items():
        pattern = re.escape(label) + r"\s*\|\s*(\d+)"
        match = re.search(pattern, status)
        if not match:
            errors.append(f"Missing module-count row: {label}")
        elif int(match.group(1)) != count:
            errors.append(f"Unexpected count for {label}: {match.group(1)} (expected {count})")
    if sum(expected.values()) != 97:
        errors.append("Internal expected module counts do not sum to 97")
    if "0/97" not in status:
        errors.append("Status must explicitly state 0/97 production-certified modules")
    if "ROUND110_ROUND29_BRANCH_COPY_SHA256_VERIFICATION_2026-12-06.md" not in status:
        errors.append("Implementation status must link the current Round110 verification report")
    if "ROUND110_ROUND29_BRANCH_COPY_SHA256_VERIFICATION_2026-12-06.md" not in index:
        errors.append("Documentation index must list the current Round110 verification report")
    if "main.protected=false" not in gate or "not enabled" not in gate:
        errors.append("Round45 gate must accurately record the unprotected default branch")

if errors:
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    sys.exit(1)

print("PASS: AMMB recovery documentation and 97-row module-count invariants are consistent.")
if not (root / "package.json").is_file():
    print("NOTICE: Application source/package manifest is absent from this branch.")
    print("NOTICE: This workflow validates recovery documentation only; it does not build or test the application.")
