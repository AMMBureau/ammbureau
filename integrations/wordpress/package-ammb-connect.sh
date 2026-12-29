#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(git rev-parse --show-toplevel)"
PLUGIN_REL="integrations/wordpress/ammb-connect"
PLUGIN_DIR="$ROOT/$PLUGIN_REL"
TEMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TEMP_DIR"' EXIT

if ! command -v zip >/dev/null 2>&1 || ! command -v unzip >/dev/null 2>&1; then
  echo "zip and unzip are required." >&2
  exit 1
fi

if [[ ! -d "$PLUGIN_DIR" ]]; then
  echo "AMMB Connect plugin directory is missing." >&2
  exit 1
fi

PLUGIN_VERSION="$(sed -n 's/^ \* Version: *//p' "$PLUGIN_DIR/ammb-connect.php" | head -n 1 | tr -d '\r')"
README_VERSION="$(sed -n 's/^Stable tag: *//p' "$PLUGIN_DIR/readme.txt" | head -n 1 | tr -d '\r')"
if [[ -z "$PLUGIN_VERSION" || "$PLUGIN_VERSION" != "$README_VERSION" ]]; then
  echo "Plugin header version and readme Stable tag must match." >&2
  exit 1
fi

PACKAGE_FILES=(
  "$PLUGIN_REL/ammb-connect.php"
  "$PLUGIN_REL/includes/class-plugin.php"
  "$PLUGIN_REL/readme.txt"
  "$PLUGIN_REL/uninstall.php"
  "$PLUGIN_REL/blocks/portal/block.json"
  "$PLUGIN_REL/blocks/portal/index.js"
)
EXCLUDED_FILES=(
  "$PLUGIN_REL/README.md"
  "$PLUGIN_REL/tests/smoke.php"
  "$PLUGIN_REL/tests/test-public-text-normalization.php"
)

is_expected_path() {
  local candidate="$1"
  local item
  for item in "${PACKAGE_FILES[@]}" "${EXCLUDED_FILES[@]}"; do
    [[ "$candidate" == "$item" ]] && return 0
  done
  return 1
}

# Fail closed if the plugin tree gains an unclassified file or symlink.
while IFS= read -r -d '' absolute_path; do
  relative_path="${absolute_path#"$ROOT/"}"
  if ! is_expected_path "$relative_path"; then
    echo "Unclassified file in AMMB Connect package tree: $relative_path" >&2
    exit 1
  fi
done < <(find "$PLUGIN_DIR" -type f -print0)

if find "$PLUGIN_DIR" -type l -print -quit | grep -q .; then
  echo "Symlinks are not allowed in the AMMB Connect package tree." >&2
  exit 1
fi

for relative_path in "${PACKAGE_FILES[@]}" "${EXCLUDED_FILES[@]}"; do
  git -C "$ROOT" ls-files --error-unmatch "$relative_path" >/dev/null
done

build_archive() {
  local destination="$1"
  local stage="$2"
  mkdir -p "$stage/ammb-connect"
  for relative_path in "${PACKAGE_FILES[@]}"; do
    local plugin_path="${relative_path#"$PLUGIN_REL/"}"
    mkdir -p "$stage/ammb-connect/$(dirname "$plugin_path")"
    cp "$ROOT/$relative_path" "$stage/ammb-connect/$plugin_path"
  done

  # Normalize file permissions and timestamps for byte-for-byte reproducibility.
  find "$stage/ammb-connect" -type d -exec chmod 0755 {} +
  find "$stage/ammb-connect" -type f -exec chmod 0644 {} +
  find "$stage/ammb-connect" -type f -exec touch -d '@315532800' {} +

  (
    cd "$stage"
    find ammb-connect -type f -print | LC_ALL=C sort | zip -X -q "$destination" -@
  )
  unzip -tqq "$destination"

  local expected actual
  expected="$(printf '%s\n' \
    ammb-connect/ammb-connect.php \
    ammb-connect/blocks/portal/block.json \
    ammb-connect/blocks/portal/index.js \
    ammb-connect/includes/class-plugin.php \
    ammb-connect/readme.txt \
    ammb-connect/uninstall.php | LC_ALL=C sort)"
  actual="$(unzip -Z1 "$destination" | LC_ALL=C sort)"
  if [[ "$actual" != "$expected" ]]; then
    echo "Archive contents differ from the explicit package manifest." >&2
    printf 'Expected:\n%s\nActual:\n%s\n' "$expected" "$actual" >&2
    exit 1
  fi
}

FIRST="$TEMP_DIR/first.zip"
SECOND="$TEMP_DIR/second.zip"
build_archive "$FIRST" "$TEMP_DIR/build-one"
build_archive "$SECOND" "$TEMP_DIR/build-two"
if ! cmp -s "$FIRST" "$SECOND"; then
  echo "AMMB Connect package is not byte-for-byte reproducible." >&2
  exit 1
fi

OUTPUT="${1:-$ROOT/dist/ammb-connect-$PLUGIN_VERSION.zip}"
if [[ "$OUTPUT" != /* ]]; then
  OUTPUT="$ROOT/$OUTPUT"
fi
mkdir -p "$(dirname "$OUTPUT")"
cp "$FIRST" "$OUTPUT"
printf 'AMMB Connect package verified: %s\n' "$OUTPUT"
sha256sum "$OUTPUT"
