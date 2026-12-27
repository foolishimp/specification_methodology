#!/bin/bash
set -euo pipefail
umask 077
cd "$(dirname "$0")"
src="$(pwd -P)"
[ "$#" = 1 ] && [ "${1:0:1}" = / ] && [ ! -e "$1" ] && [ ! -L "$1" ] || { echo "Use install.sh /absolute/new/folder" >&2; exit 2; }
dst=$1
for tool in git python3.13 shasum; do
    command -v "$tool" >/dev/null || { echo "Missing required program $tool" >&2; exit 2; }
done
shasum -a 256 -c CONTENTS.sha256
unset GIT_DIR GIT_WORK_TREE GIT_ALTERNATE_OBJECT_DIRECTORIES GIT_INDEX_FILE
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_ALLOW_PROTOCOL=file
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
mkdir "$scratch/scripts"
ln -s "$src/assets" "$scratch/assets"
cp scripts/install-native.sh "$scratch/scripts/"
git init -q --bare "$scratch/cut.git"
tag=refs/tags/specification_methodology/v3.3.6
git -C "$scratch/cut.git" fetch -q --no-tags "$src/assets/stdo-native-v3.3.6.bundle" "$tag:$tag"
bash "$scratch/scripts/install-native.sh" "$dst"
cp -R "$scratch/cut.git" "$dst/method.git"
set -eu
old=$(git -C "$dst/method.git" hash-object -w -t tag "$src/assets/stdo-v3.3.5-predecessor.tag")
test "$old" = 31bd3669e7ea7a6a1d12c17358d090839fff3eb1
git -C "$dst/method.git" update-ref refs/tags/specification_methodology/v3.3.5 "$old" ""
mkdir "$dst/bin" "$dst/products"
for f in assets/stdo-{skills,purpose-context}-v3.3.6.zip; do
    python3.13 -IB -m zipfile -e "$f" "$dst/products"
done
cp scripts/project.py "$dst/bin/setup-project"
cp scripts/delivery.py "$dst/bin/stdo-delivery"
chmod 755 "$dst/bin/stdo-delivery"
cat > "$dst/bin/stdo" <<'WRAPPER'
#!/bin/bash
set -eu
here="$(cd "$(dirname "$0")/.." && pwd -P)"
export STDO_STORE="$here/store" STDO_STATE="$here/state" PYTHONDONTWRITEBYTECODE=1
exec "$here/manager/bin/stdo" "$@"
WRAPPER
chmod 755 "$dst/bin/stdo" "$dst/bin/setup-project"
cp -R example "$dst/"
cp START.md ENGAGEMENT.md README.md MIGRATION.md BUILDER.md LIMITS.md "$dst/"
"$dst/bin/stdo" status --definition "$dst/example/stdo_trial.json" --verify >"$dst/verified-example.json"
printf '%s\n' offline >"$dst/INSTALLATION_MODE.txt"
printf 'STDO 3.3.6 installed in %s. Open START.md for the project plan.\n' "$dst"
