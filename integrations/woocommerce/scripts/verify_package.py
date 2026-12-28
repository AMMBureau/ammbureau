#!/usr/bin/env python3
"""Validate the structure and safety boundary of an AMMB WooCommerce ZIP."""
from __future__ import annotations

import stat
import sys
import zipfile
from pathlib import Path

EXPECTED = {
    "ammb-for-woocommerce/ammb-woocommerce.php",
    "ammb-for-woocommerce/includes/class-plugin.php",
    "ammb-for-woocommerce/readme.txt",
}
FORBIDDEN_PARTS = {".git", ".github", "tests", "scripts", "__pycache__", "node_modules"}


def main() -> int:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: verify_package.py <plugin.zip>")
    package = Path(sys.argv[1])
    if not package.is_file():
        raise SystemExit(f"Package not found: {package}")

    with zipfile.ZipFile(package) as archive:
        entries = archive.infolist()
        names = [entry.filename for entry in entries]
        if len(names) != len(set(names)):
            raise SystemExit("Package contains duplicate paths")
        actual = set(names)
        missing = EXPECTED - actual
        if missing:
            raise SystemExit(f"Package is missing required files: {sorted(missing)}")
        for entry in entries:
            name = entry.filename
            parts = name.split("/")
            mode = (entry.external_attr >> 16) & 0xFFFF
            file_type = stat.S_IFMT(mode)
            if (
                name.startswith("/")
                or "\\" in name
                or any(part in ("", ".", "..") for part in parts)
                or any(part in FORBIDDEN_PARTS for part in parts)
            ):
                raise SystemExit(f"Unsafe or non-release path in package: {name}")
            if not name.startswith("ammb-for-woocommerce/"):
                raise SystemExit(f"Unexpected top-level package path: {name}")
            if entry.is_dir() or (file_type and file_type != stat.S_IFREG):
                raise SystemExit(f"Non-regular file entry is not allowed: {name}")
            if entry.flag_bits & 0x1:
                raise SystemExit(f"Encrypted package entries are not allowed: {name}")

        entrypoint = archive.read("ammb-for-woocommerce/ammb-woocommerce.php").decode("utf-8")
        for marker in ("Plugin Name: AMMB Integration for WooCommerce", "Version: 0.1.0", "Requires PHP: 7.4"):
            if marker not in entrypoint:
                raise SystemExit(f"Plugin header missing expected marker: {marker}")
    print(f"Package verification passed: {package}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
