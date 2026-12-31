#!/bin/sh
set -eu
cd "$(dirname "$0")"
shasum -a 256 -c <<'PINS'
3ee3476d11ba3859649f5d3df4d6034d53ae287309c625923d1bef3e97ae6a66  ../03-intake/intake.py
ad834fe31ac11b3ca7a85cc9e9232917ca087681c0d7e0333605ada3f697d1c9  ../03-intake/verify.mjs
f1e0868fea94e45d687b6e838292f830d177271ce90d6c22fb5d6897c54ab8f0  ../03-intake/synthetic.mjs
PINS
cmp ../03-intake/synthetic.mjs synthetic.mjs
sed '308s/stdo-builder run \./stdo-builder run ../' ../03-intake/intake.py | cmp - intake.py
sed '60s/stdo-builder run \./stdo-builder run ../' ../03-intake/verify.mjs | cmp - verify.mjs
for file in intake.py verify.mjs; do
  if diff -U0 "../03-intake/$file" "$file"; then
    exit 1
  else
    test "$?" = 1
  fi
done
