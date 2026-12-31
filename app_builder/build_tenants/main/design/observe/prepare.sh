#!/usr/bin/env bash
# Build a downstream consumer with a private copy of the verified beta kit.
set -euo pipefail
src="${STDO_PREFIX:?Source the Multiverse checkout helper first}/kit"
cache="${STDO_LEAN_PACKAGES:?Set to the directory of nine pinned Lake packages}"
out="${1:?Pass a fresh scratch path}"
mkdir "$out"
out=$(cd "$out" && pwd -P)
export GIT_ALLOW_PROTOCOL=file MATHLIB_NO_CACHE_ON_UPDATE=1 STDO_BETA_PYTHON_BIN="$STDO_PREFIX/manager/bin"
unset LEAN_PATH
python3.13 -IB - "$src" "$cache" "$out/kit" <<'PY'
import hashlib, json, shutil, subprocess, sys
from pathlib import Path
kit, deps, out = map(Path,sys.argv[1:])
manifest = (kit/'SHA256SUMS').read_bytes()
if hashlib.sha256(manifest).hexdigest() != 'c2bce2ce9ef12b40206dbbdd4c816c52776a4426082060a6b71125cedf1d9c45':
    raise SystemExit('Wrong beta kit inventory')
# Only copy listed files. Never install dependencies into the shared manager.
for line in manifest.decode().splitlines():
    digest, name = line.split('  ',1)
    src = kit/name
    if src.is_symlink() or not src.resolve().is_relative_to(kit.resolve()) or hashlib.sha256(src.read_bytes()).hexdigest()!=digest:
        raise SystemExit('Wrong kit member '+name)
    (out/name).parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(src,out/name)
(out/'SHA256SUMS').write_bytes(manifest)
pins=json.loads((out/'consumer/lake-manifest.json').read_bytes())['packages']
pkgs=[p for p in pins if p['type']=='git']
if len(pkgs)!=9:
    raise SystemExit('Wrong Lake dependency inventory')
for p in pkgs:
    repo=deps/p['name']
    def git(*args):
        return subprocess.check_output(['git','-C',repo,*args],text=True).strip()
    if git('rev-parse','HEAD')!=p['rev'] or git('status','--porcelain','--untracked-files=no'):
        raise SystemExit('Changed dependency '+p['name'])
print('Verified beta.4 kit and nine Lake revisions. The local cache is a trusted build input.')
PY
cd "$out/kit"
bin/setup > "$out/setup.log"
cd consumer
lean --version | grep -F 'version 4.35.0,'
mkdir .lake
if [ "$(uname)" = Darwin ]; then
  cp -cR "$cache" .lake/packages
else
  cp -R "$cache" .lake/packages
fi
lake --no-cache build > "$out/lean-build.log" 2>&1 || { tail -20 "$out/lean-build.log"; exit 1; }
tail -1 "$out/lean-build.log"
