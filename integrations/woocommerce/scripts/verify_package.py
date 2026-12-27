#!/usr/bin/env python3
"""Validate the structure and safety boundary of an AMMB WooCommerce ZIP."""
from __future__ import annotations

import sys
import zipfile
from pathlib import Path

EXPECTED = {
    "ammb-woocommerce/ammb-woocommerce.php",
    "ammb-woocommerce/includes/class-plugin.php",
    "ammb-woocommerce/readme.txt",
}
FORBIDDEN_PARTS = {".git", ".github", "tests", "scripts", "__pycache__", "node_modules"}

def main() -> int:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: verify_package.py <plugin.zip>")
    package = Path(sys.argv[1])
    if not package.is_file():
        raise SystemExit(f"Package not found: {package}")

    with zipfile.ZipFile(package) as archive:
        names = archive.namelist()
        if len(names) != len(set(names)):
            raise SystemExit("Package contains duplicate paths")
        actual = set(names)
        missing = EXPECTED - actual
        if missing:
            raise SystemExit(f"Package is missing required files: {sorted(missing)}")
        for name in names:
            parts = Path(name).parts
            if name.startswith("/") or ".." in parts or any(part in FORBIDDEN_PARTS for part in parts):
                raise SystemExit(f"Unsafe or non-release path in package: {name}")
            if not name.startswith("ammb-woocommerce/"):
                raise SystemExit(f"Unexpected top-level package path: {name}")
        entrypoint = archive.read("ammb-woocommerce/ammb-woocommerce.php").decode("utf-8")
        for marker in ("Plugin Name: AMMB WooCommerce Integration", "Version: 0.1.0", "Requires PHP: 7.4"):
            if marker not in entrypoint:
                raise SystemExit(f"Plugin header missing expected marker: {marker}")
    print(f"Package verification passed: {package}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
