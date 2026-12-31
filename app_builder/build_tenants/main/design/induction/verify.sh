#!/usr/bin/env bash
# Run with Lean 4.35.0, Lake, Python 3.13, Node 24, Git and the tenant dependencies.
set -euo pipefail
cd "$(dirname "$0")"
study="$PWD"
base="$(cd ../../../.. && pwd)"
proposal="$base/specification/proposals/formal-induction"
(cd "$base" && shasum -a 256 -c "$proposal/INPUTS.sha256" > /dev/null)
(cd "$proposal" && shasum -a 256 -c SHA256SUMS > /dev/null)
: "${STDO_LEAN_PACKAGES:?Set STDO_LEAN_PACKAGES to the directory of nine locked Lake packages}"
cache="$(cd "$STDO_LEAN_PACKAGES" && pwd -P)"
scratch="$(mktemp -d "${TMPDIR:-/tmp}/mv-return.XXXXXXXX")"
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
mkdir -p "$scratch/specification"
cp "$base/specification/PRODUCT.md" "$scratch/specification/"
(cd "$scratch" && patch -s -p1 < "$proposal/product.patch")
python3.13 -IB - "$base" "$proposal" "$scratch" <<'PY'
from pathlib import Path
import hashlib,sys
base,proposal,scratch=map(Path,sys.argv[1:])
source=(base/'specification/PRODUCT.md').read_bytes()
assert hashlib.sha256(source).hexdigest()=='9443a4fe7e2cdb6c1a4d647a545712f967f791d91c54b7469d620a84720fefae'
anchor=b'## How requirements evolve'
assert source.count(anchor)==1
addition=(proposal/'PRODUCT-addition.md').read_bytes().strip()
expected=source.replace(anchor,addition+b'\n\n'+anchor)
assert (scratch/'specification/PRODUCT.md').read_bytes()==expected
print("Exact candidate Product", hashlib.sha256(expected).hexdigest())
PY
node ../../studies/project-play/check.mjs > "$scratch/check.log"
tail -8 "$scratch/check.log"
node journey.mjs "$scratch"
cp Return.lean "$scratch/Proof.lean"
for law in Record.target_has_witness Record.target_complete Record.other_scope Visits.back_enter Inspection.{stale,different_event,unavailable,exact_source,live_choice,refusal_stays,return_exact}; do
  echo "#print axioms Multiverse.Return.$law" >> "$scratch/Proof.lean"
done
(
  cd "$kit/consumer"
  cmp lean-toolchain "$proposal/evidence/lean-toolchain"
  cmp lake-manifest.json "$proposal/evidence/lake-manifest.json"
  mkdir .lake
  if [[ "$(uname)" == Darwin ]]; then
    cp -cR "$cache" .lake/packages || { rm -rf .lake/packages; cp -R "$cache" .lake/packages; }
  else
    cp -R "$cache" .lake/packages
  fi
  lean --version | grep -F 'version 4.35.0,'
  lake --no-cache build > "$scratch/build.log" || { tail -60 "$scratch/build.log"; exit 1; }
  tail -1 "$scratch/build.log"
  lake env lean -DwarningAsError=true --run "$study/Return.lean" "$scratch/requests.json" > "$scratch/lean.json"
  lake env lean -DwarningAsError=true "$scratch/Proof.lean" > "$scratch/axioms.txt"
)
node compare.mjs "$scratch"
node browser.mjs "$scratch" --play-only
node model.mjs "$scratch"
node browser.mjs "$scratch"
for file in cases.json requests.json actual.json lean.json play.json browser.json comparison.json axioms.txt; do
  cmp "$scratch/$file" "$proposal/evidence/$file"
done
for file in models.json project.json; do
  cmp "$scratch/$file" "$proposal/project/$file"
done
echo "Checked 72 decisions, eleven Lean theorems, local Back, project exit, native review and direct file exchange."
