#!/bin/bash
# Install the exact retained stable cut and pinned runtime into a fresh private directory.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
package=$(pwd -P)
dest=${1:?choose a fresh absolute directory}
shift
test "$#" -eq 0 || { test "$#" -eq 2 && test "$1" = --manifest-sha256 && test "$2" = '7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4'; }
test "${dest:0:1}" = /
test ! -e "$dest" && test ! -L "$dest"
unset STDO_PREFIX STDO_BUILDER_PREFIX PYTHONPATH PYTHONHOME GIT_DIR GIT_WORK_TREE GIT_ALTERNATE_OBJECT_DIRECTORIES
export PATH=/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME="$dest/home" TMPDIR="$dest/tmp" TMP="$dest/tmp" TEMP="$dest/tmp" STDO_STORE="$dest/store" STDO_STATE="$dest/state"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 GIT_ALLOW_PROTOCOL=file GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 PYTHONDONTWRITEBYTECODE=1 PIP_NO_INDEX=1 PIP_DISABLE_PIP_VERSION_CHECK=1
archive=assets/stdo-manager-runtime-v3.3.5-macos-arm64-cp313.zip
test "$(shasum -a 256 "$archive" | cut -d' ' -f1)" = a6b5fb95803b2b0c8ab14b905f65d881c832e2175b16f40666a2a40f842e7a06
test "$(shasum -a 256 assets/stdo-v3.3.5-manifest.json | cut -d' ' -f1)" = '7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4'
test "$(git -C cut.git rev-parse refs/tags/specification_methodology/v3.3.5)" = '31bd3669e7ea7a6a1d12c17358d090839fff3eb1'
test -z "$(git -C cut.git remote)"
mkdir "$dest" && mkdir "$dest/home" "$dest/tmp"
python3.13 -IB -m zipfile -e "$archive" "$dest/runtime"
cmp assets/stdo_toolchain-3.3.5-py3-none-any.whl "$dest/runtime/wheels/stdo_toolchain-3.3.5-py3-none-any.whl"
cmp assets/stdo-manager-constraints-v3.3.5-python313.txt "$dest/runtime/constraints-python313.txt"
python3.13 -IB -m venv "$dest/manager"
"$dest/manager/bin/python" -IB -m pip install --no-index --no-cache-dir --find-links "$dest/runtime/wheels" --require-hashes --no-deps -r "$dest/runtime/requirements-macos-arm64-cp313.txt" > "$dest/install-pip.log"
"$dest/manager/bin/python" -IB -m pip check > "$dest/pip-check.log"
m="$dest/manager/bin/stdo"
"$m" --version | tee "$dest/version.log"
"$m" manifest v3.3.5 --repository "$package/cut.git" > "$dest/manifest.json"
"$m" install v3.3.5 --repository "$package/cut.git" --manifest-sha256 '7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4' > "$dest/install.json"
cmp assets/stdo-v3.3.5-manifest.json "$dest/store/releases/v3.3.5/manifest.json"
"$m" verify v3.3.5 --manifest-sha256 '7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4' > "$dest/verify.json"
"$m" resolve stdo://releases/v3.3.5/release/release-note.md > "$dest/note.json"
"$m" resolve stdo://releases/v3.3.5/plugins/spec/references/GETTING_STARTED.md > "$dest/guide.json"
printf 'Verified native manifest %s\n' '7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4'
