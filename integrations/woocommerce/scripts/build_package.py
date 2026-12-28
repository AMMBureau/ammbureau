#!/usr/bin/env python3
"""Build a deterministic, installable AMMB WooCommerce plugin ZIP."""
from __future__ import annotations

import hashlib
import os
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "ammb-for-woocommerce"
VERSION = "0.1.0"
OUTPUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "dist" / f"ammb-woocommerce-{VERSION}.zip"
REQUIRED = (
    "ammb-woocommerce.php",
    "includes/class-plugin.php",
    "readme.txt",
)


def collect_release_files() -> list[Path]:
    """Collect regular files without following symlinks out of the plugin tree."""
    plugin_root = PLUGIN.resolve(strict=True)
    files: list[Path] = []
    for path in sorted(PLUGIN.rglob("*")):
        if path.is_symlink():
            raise SystemExit(f"Symlinks are not allowed in release packages: {path.relative_to(PLUGIN)}")
        if not path.is_file():
            continue
        resolved = path.resolve(strict=True)
        if os.path.commonpath((str(plugin_root), str(resolved))) != str(plugin_root):
            raise SystemExit(f"File resolves outside the plugin directory: {path.relative_to(PLUGIN)}")
        files.append(path)

    if not files:
        raise SystemExit("Plugin package is empty")
    return files


def main() -> int:
    if not PLUGIN.is_dir():
        raise SystemExit(f"Plugin source directory not found: {PLUGIN}")
    for relative in REQUIRED:
        if not (PLUGIN / relative).is_file() or (PLUGIN / relative).is_symlink():
            raise SystemExit(f"Required regular plugin file missing or unsafe: {relative}")

    files = collect_release_files()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            relative = path.relative_to(PLUGIN).as_posix()
            if relative.startswith(".") or "/." in relative:
                raise SystemExit(f"Hidden files are not allowed in release packages: {relative}")
            info = zipfile.ZipInfo(f"ammb-for-woocommerce/{relative}", date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = (0o100644 & 0xFFFF) << 16
            archive.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)

    digest = hashlib.sha256(OUTPUT.read_bytes()).hexdigest()
    print(f"Package: {OUTPUT}")
    print(f"SHA-256: {digest}")
    print(f"Files: {len(files)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
