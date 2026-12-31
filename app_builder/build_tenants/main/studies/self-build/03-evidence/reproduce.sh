#!/bin/sh
set -eu
cd "$(dirname "$0")"
shasum -a 256 -c inputs.sha256
node check.mjs
w=$(mktemp -d /private/tmp/mv039.XXXXXXXX)
echo "Private restore $w"
export TMPDIR="$w"
python3.13 -IB ../01-baseline/baseline.py restore "$w/seed"
t="$w/seed/app_builder/build_tenants/main"
s="$t/studies/self-build"
mkdir -p "$s"
cp -R ../02-model ../02-canvas "$s/"
ln -s "$PWD/../../../node_modules" "$t/node_modules"
cmp package/build_tenants/main/tests/projects.test.ts "$t/tests/projects.test.ts"
(cd "$s" && node 02-model/generate.mjs && node 02-model/check.mjs > "$w/read.json" &&
 node 02-canvas/build.mjs --static)
node check.mjs "$t" "$w/read.json"
