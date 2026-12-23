#!/bin/bash
# Assemble the tested offline layout from the selected Git source and release payloads.
set -euo pipefail
umask 077
if [ "$#" != 2 ] || [ "${2:0:1}" != / ] || [ -e "$2" ] || [ -L "$2" ]; then
    echo 'Use install-from-source.sh DOWNLOADS /absolute/new/prefix' >&2
    exit 2
fi
here=$(cd "$(dirname "$0")" && pwd -P)
download=$(cd "$1" && pwd -P)
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_ALTERNATE_OBJECT_DIRECTORIES
export GIT_ALLOW_PROTOCOL=file GIT_TERMINAL_PROMPT=0
src=$(mktemp -d)
trap 'rm -rf -- "$src"' EXIT
cp -R "$here/offline" "$src/kit"
cp "$here"/{BUILDER,ENGAGEMENT,LIMITS,MIGRATION,README,START}.md "$src/kit/"
mkdir "$src/kit/assets"
while read -r digest name; do
    cp "$download/$name" "$src/kit/assets/$name"
done < "$here/PAYLOAD.sha256"
(cd "$src/kit/assets" && shasum -a 256 -c "$here/PAYLOAD.sha256")
method=refs/tags/specification_methodology/v3.3.5
old=refs/tags/specification_methodology/v3.3.3
test "$(git -C "$here" rev-parse "$method")" = 31bd3669e7ea7a6a1d12c17358d090839fff3eb1
test "$(git -C "$here" rev-parse "$old")" = 45d56388ada82802310d8dcdd5b60a56a0949c76
git -C "$here" cat-file tag "$old" >"$src/kit/assets/stdo-v3.3.3-predecessor.tag"
git -C "$here" bundle create "$src/kit/assets/stdo-native-v3.3.5.bundle" "$method"
cd "$src/kit"
find . -type f ! -name CONTENTS.sha256 -print | LC_ALL=C sort |
    while IFS= read -r file; do shasum -a 256 "$file"; done >CONTENTS.sha256
bash install.sh "$2"
