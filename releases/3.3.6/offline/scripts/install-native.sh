#!/bin/bash
# Install the exact retained stable cut and pinned runtime into a fresh private directory.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
package=$(pwd -P)
dest=${1:?choose a fresh absolute directory}
shift
test "$#" -eq 0 || { test "$#" -eq 2 && test "$1" = --manifest-sha256 && test "$2" = '06f6eac808aa1a410c991345eee4be96992d50cc0f9c3f1221dd55ab441d345f'; }
test "${dest:0:1}" = /
test ! -e "$dest" && test ! -L "$dest"
unset STDO_PREFIX STDO_BUILDER_PREFIX PYTHONPATH PYTHONHOME GIT_DIR GIT_WORK_TREE GIT_ALTERNATE_OBJECT_DIRECTORIES
export PATH=/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME="$dest/home" TMPDIR="$dest/tmp" TMP="$dest/tmp" TEMP="$dest/tmp" STDO_STORE="$dest/store" STDO_STATE="$dest/state"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 GIT_ALLOW_PROTOCOL=file GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 PYTHONDONTWRITEBYTECODE=1 PIP_NO_INDEX=1 PIP_DISABLE_PIP_VERSION_CHECK=1
archive=assets/stdo-manager-runtime-v3.3.6-macos-arm64-cp313.zip
test "$(shasum -a 256 "$archive" | cut -d' ' -f1)" = 721fc9e4b87cc959c00b3f768454babdcbb00712320ac16d26bdb4dc40aeff79
test "$(shasum -a 256 assets/stdo-v3.3.6-manifest.json | cut -d' ' -f1)" = '06f6eac808aa1a410c991345eee4be96992d50cc0f9c3f1221dd55ab441d345f'
test "$(git -C cut.git rev-parse refs/tags/specification_methodology/v3.3.6)" = '7f2c5a99b16f077c1613fb6a2c69d0851cc4edd8'
test -z "$(git -C cut.git remote)"
mkdir "$dest" && mkdir "$dest/home" "$dest/tmp"
python3.13 -IB -m zipfile -e "$archive" "$dest/runtime"
cmp assets/stdo_toolchain-3.3.6-py3-none-any.whl "$dest/runtime/wheels/stdo_toolchain-3.3.6-py3-none-any.whl"
cmp assets/stdo-manager-constraints-v3.3.6-python313.txt "$dest/runtime/constraints-python313.txt"
python3.13 -IB -m venv "$dest/manager"
"$dest/manager/bin/python" -IB -m pip install --no-index --no-cache-dir --find-links "$dest/runtime/wheels" --require-hashes --no-deps -r "$dest/runtime/requirements-macos-arm64-cp313.txt" > "$dest/install-pip.log"
"$dest/manager/bin/python" -IB -m pip check > "$dest/pip-check.log"
m="$dest/manager/bin/stdo"
"$m" --version | tee "$dest/version.log"
"$m" manifest v3.3.6 --repository "$package/cut.git" > "$dest/manifest.json"
"$m" install v3.3.6 --repository "$package/cut.git" --manifest-sha256 '06f6eac808aa1a410c991345eee4be96992d50cc0f9c3f1221dd55ab441d345f' > "$dest/install.json"
cmp assets/stdo-v3.3.6-manifest.json "$dest/store/releases/v3.3.6/manifest.json"
"$m" verify v3.3.6 --manifest-sha256 '06f6eac808aa1a410c991345eee4be96992d50cc0f9c3f1221dd55ab441d345f' > "$dest/verify.json"
"$m" resolve stdo://releases/v3.3.6/release/release-note.md > "$dest/note.json"
"$m" resolve stdo://releases/v3.3.6/plugins/spec/references/GETTING_STARTED.md > "$dest/guide.json"
printf 'Verified native manifest %s\n' '06f6eac808aa1a410c991345eee4be96992d50cc0f9c3f1221dd55ab441d345f'
