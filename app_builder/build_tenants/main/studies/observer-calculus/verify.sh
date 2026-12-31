#!/usr/bin/env bash
# Run with Lean 4.35.0, Lake, Python 3.13, Node 24, Git and the tenant dependencies.
set -euo pipefail
cd "$(dirname "$0")"
study="$PWD"
: "${STDO_LEAN_PACKAGES:?Set STDO_LEAN_PACKAGES to the directory of nine locked Lake packages}"
cache="$(cd "$STDO_LEAN_PACKAGES" && pwd -P)"
scratch="$(mktemp -d "${TMPDIR:-/tmp}/mv-observer.XXXXXXXX")"
trap 'rm -rf -- "$scratch"' EXIT
export GIT_ALLOW_PROTOCOL=file GIT_OPTIONAL_LOCKS=0 MATHLIB_NO_CACHE_ON_UPDATE=1
unset LEAN_PATH
python3.13 -IB ../../../../scripts/check_stdo4_l1.py --kit "$scratch/kit.tar.gz"
tar -xzf "$scratch/kit.tar.gz" -C "$scratch"
kit="$scratch/stdo-common-4.0.0-dev.l1"
(cd "$kit" && shasum -a 256 -c SHA256SUMS > "$scratch/verified")
python3.13 -IB - "$kit/consumer/lake-manifest.json" "$cache" <<'PY'
import json
from pathlib import Path
import subprocess
import sys
packages = [p for p in json.loads(Path(sys.argv[1]).read_text())["packages"] if p["type"] == "git"]
if len(packages) != 9:
    raise SystemExit("Unexpected dependency inventory")
for p in packages:
    dep = Path(sys.argv[2]) / p["name"]
    if subprocess.check_output(["git","-C",str(dep),"rev-parse","HEAD"],text=True).strip() != p["rev"]:
        raise SystemExit(f"Wrong dependency revision for {dep.name}")
print("Nine dependency revisions matched")
PY
node trial.mjs "$scratch/js"
(
  cd "$kit/consumer"
  mkdir .lake
  if [[ "$(uname)" == Darwin ]]; then
    cp -cR "$cache" .lake/packages || { rm -rf .lake/packages; cp -R "$cache" .lake/packages; }
  else
    cp -R "$cache" .lake/packages
  fi
  lean --version | grep -F 'version 4.35.0,'
  lake --no-cache build
  lake env lean -DwarningAsError=true Typed.lean
  lake env lean -DwarningAsError=true Transfer.lean
  lake env lean -DwarningAsError=true --run "$study/Observer.lean" "$scratch/js/queries.json" > "$scratch/js/lean.json"
)
cmp "$scratch/js/answers.json" "$scratch/js/lean.json"
node trial.mjs "$scratch/replay" "$scratch/js"
cmp "$scratch/js/evidence.json" "$scratch/replay/evidence.json"
cmp "$scratch/js/evidence.json" evidence/trial.json
echo "JavaScript, Lean replay and retained trial agree."
python3.13 -IB report.py "$scratch/index.html"
cmp "$scratch/index.html" index.html
node browser.mjs
