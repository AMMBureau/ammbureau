#!/usr/bin/env python3
"""Regression tests for the WooCommerce release package trust boundary."""
from __future__ import annotations

import os
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / "scripts" / "build_package.py"
VERIFIER = ROOT / "scripts" / "verify_package.py"
PLUGIN = ROOT / "ammb-for-woocommerce"


def run(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(args, cwd=ROOT, text=True, capture_output=True, check=False)


def main() -> int:
    with tempfile.TemporaryDirectory(prefix="ammb-woo-package-") as temp:
        temp_path = Path(temp)
        clean_zip = temp_path / "clean.zip"
        built = run(sys.executable, str(BUILDER), str(clean_zip))
        if built.returncode:
            raise SystemExit(f"Clean package build failed: {built.stdout}{built.stderr}")
        checked = run(sys.executable, str(VERIFIER), str(clean_zip))
        if checked.returncode:
            raise SystemExit(f"Clean package verification failed: {checked.stdout}{checked.stderr}")

        outside = temp_path / "outside-secret-sentinel.txt"
        outside.write_text("must-not-enter-release-package", encoding="utf-8")
        injected = PLUGIN / "includes" / "package-test-outside-link.txt"
        try:
            injected.symlink_to(outside)
        except (NotImplementedError, OSError) as error:
            raise SystemExit(f"Symlink regression test requires symlink support: {error}")
        try:
            rejected = run(sys.executable, str(BUILDER), str(temp_path / "unsafe.zip"))
            if rejected.returncode == 0 or "Symlinks are not allowed" not in rejected.stderr:
                raise SystemExit("Package builder did not reject a symlink inside the plugin tree")
        finally:
            injected.unlink(missing_ok=True)

        crafted = temp_path / "crafted-symlink.zip"
        with zipfile.ZipFile(clean_zip, "r") as source, zipfile.ZipFile(crafted, "w") as target:
            for entry in source.infolist():
                target.writestr(entry, source.read(entry.filename))
            link = zipfile.ZipInfo("ammb-for-woocommerce/includes/linked.php")
            link.create_system = 3
            link.external_attr = (0o120777 & 0xFFFF) << 16
            target.writestr(link, "../outside.php")
        rejected_archive = run(sys.executable, str(VERIFIER), str(crafted))
        if rejected_archive.returncode == 0 or "Non-regular file entry" not in rejected_archive.stderr:
            raise SystemExit("Package verifier did not reject a symlink ZIP entry")

    print("WooCommerce package trust-boundary tests passed (clean build, source symlink, ZIP symlink).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
