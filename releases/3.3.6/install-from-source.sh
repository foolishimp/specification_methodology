#!/bin/bash
# Assemble the offline layout from a verified checkout and matched payloads.
set -euo pipefail
umask 077
mode=published
if [ "${1:-}" = --rehearsal ]; then
    mode=rehearsal
    expected=${2:?provide the selected source commit}
    shift 2
fi
if [ "$#" != 2 ] || [ "${2:0:1}" != / ] || [ -e "$2" ] || [ -L "$2" ]; then
    echo 'Use install-from-source.sh [--rehearsal CARRIER_COMMIT] DOWNLOADS /absolute/new/prefix' >&2
    exit 2
fi
here=$(cd "$(dirname "$0")" && pwd -P)
download=$(cd "$1" && pwd -P)
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_ALTERNATE_OBJECT_DIRECTORIES
export GIT_ALLOW_PROTOCOL=file GIT_TERMINAL_PROMPT=0
head=$(git -C "$here" rev-parse HEAD)
git -C "$here" diff --quiet HEAD -- . || { echo "Tracked release files differ from $head" >&2; exit 2; }
method=refs/tags/specification_methodology/v3.3.6
old=refs/tags/specification_methodology/v3.3.5
test "$(git -C "$here" rev-parse "$method")" = fafce960626295f5763ba449972a07dee8d2b986
test "$(git -C "$here" rev-parse "$old")" = 31bd3669e7ea7a6a1d12c17358d090839fff3eb1
if [ "$mode" = rehearsal ]; then
    test "$head" = "$expected" || { echo "Different source commit for rehearsal" >&2; exit 2; }
    echo "Private rehearsal of $head"
else
    python3.13 -IB - "$here" "$download" "$head" <<'PYTHON'
import json, subprocess, sys
from pathlib import Path
source, downloads, head = sys.argv[1:]
record = Path(downloads, "cohort-release-v3.3.6.json")
def require(value, reason):
    if not value:
        raise SystemExit(reason)
require(record.is_file(), "The published cohort record is required.")
data = json.loads(record.read_bytes())
require(data["kind"] == "stdo.release-cohort/1" and data["version"] == "3.3.6", "Wrong cohort")
def oid(name):
    return subprocess.check_output(["git", "-C", source, "rev-parse", "--verify", name], text=True).strip()
refs = {r["destination"]: r for r in data["refs"]}
for product in ("stdo_skills", "purpose_context", "specification_methodology"):
    tag = f"refs/tags/{product}/v3.3.6"
    row = refs[tag]
    require(row["object"] == oid(tag) and row["commit"] == oid(tag + "^{}"), "Different tag for " + product)
    if product != "specification_methodology":
        require(head == row["commit"], "Checkout differs from companion tags")
checks = {name: digest for digest, name in (x.split() for x in Path(source,"PAYLOAD.sha256").read_text().splitlines())}
require(len(data["assets"]) == len(checks) == 6, "Expected six cohort payloads")
require(checks == {row["name"]: row["sha256"] for row in data["assets"]}, "Published payload selection differs")
require(checks["stdo-v3.3.6-manifest.json"] == data["native_manifest_sha256"], "Native pin differs")
PYTHON
fi
src=$(mktemp -d)
trap 'rm -rf -- "$src"' EXIT
git -C "$here/../.." archive "$head:releases/3.3.6" offline PAYLOAD.sha256 BUILDER.md ENGAGEMENT.md LIMITS.md MIGRATION.md README.md START.md | tar -x -C "$src"
mv "$src/offline" "$src/kit"
mv "$src"/*.md "$src/kit/"
mkdir "$src/kit/assets"
while read -r digest name; do
    cp "$download/$name" "$src/kit/assets/$name"
done < "$src/PAYLOAD.sha256"
(cd "$src/kit/assets" && shasum -a 256 -c "$src/PAYLOAD.sha256")
git -C "$here" cat-file tag "$old" >"$src/kit/assets/stdo-v3.3.5-predecessor.tag"
git -C "$here" bundle create "$src/kit/assets/stdo-native-v3.3.6.bundle" "$method"
cd "$src/kit"
find . -type f ! -name CONTENTS.sha256 -print | LC_ALL=C sort |
    while IFS= read -r file; do shasum -a 256 "$file"; done >CONTENTS.sha256
bash install.sh "$2"
printf '%s %s\n' "$mode" "$head" >"$2/INSTALLATION_MODE.txt"
