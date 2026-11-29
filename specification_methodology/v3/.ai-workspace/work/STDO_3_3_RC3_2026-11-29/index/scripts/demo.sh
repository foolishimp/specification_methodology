#!/bin/bash
# Package 1L demonstration: one served query and two refusals on the 3.3.0-rc.3 SDLC index.
# Every command runs in a replaced environment; outputs go to the demo directory.
set -u
I=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/index
W=/private/tmp/claude-501/-Users-jim-src-apps-specification-methodology/55bdcb69-3033-47d7-9a40-e660286de0f4/scratchpad/1l
ROOT=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/store1/releases/v3.3.0-rc.3
PIN=86bee9ca1b865c8e2ed761baf8ac61679b5e9f6402b382993670bd5b0e9db908
MSHA=a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2
URI=stdo://releases/v3.3.0-rc.3/
ID=stdo-3.3.0-rc.3-sdlc-workflow-v1
TRIAL="T-008 package 1L private trial of ${ID}; unassessed; covered false"
CLI=${I}/purpose-context/skills/stdo-context/scripts/context.py
D=${I}/demo
PY=(/usr/bin/env -i PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=${W}/ /opt/homebrew/bin/python3.13 -B "${CLI}")

run() { # name, then argv after the CLI
  local name=$1; shift
  "${PY[@]}" "$@" --response-bytes 1048576 > "${D}/runs/${name}.stdout" 2> "${D}/runs/${name}.stderr"
  echo "${name} exit=$?"
}
mkdir -p "${D}/runs"
cd "${D}" || exit 9

if [ "${1:-all}" = "all" ]; then
run 10-indexes indexes --public-manifest-sha256 "${PIN}"
run 11-bind bind --index-id "${ID}" --source-root "${ROOT}" --method-uri "${URI}" --method-manifest-sha256 "${MSHA}" --public-manifest-sha256 "${PIN}" --out "${D}/served/context-work"
run 12-select select --bundle "${D}/served/context-work" --query "${D}/served/QUERY.json" --index-id "${ID}" --public-manifest-sha256 "${PIN}"
run 13-consume consume --bundle "${D}/served/context-work" --query "${D}/served/QUERY.json" --index-id "${ID}" --public-manifest-sha256 "${PIN}" --trial-binding "${TRIAL}" --byte-budget 131072 --out "${D}/served/delivery"
IDX=$(/opt/homebrew/bin/python3.13 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["index_path"])' "${D}/runs/12-select.stdout")
run 14-check check --bundle "${D}/served/context-work" --index "${IDX}" --query "${D}/served/QUERY.json" --trial-binding "${TRIAL}" --byte-budget 131072 --context "${D}/served/delivery/CONTEXT.json" --markdown "${D}/served/delivery/CONTEXT.md"

fi

# Refusal: a scratch physical copy of the method root; one ground of a selected rule changed after binding.
# Attempt 1 used cp -R, which kept the store's read-only file modes, and the change could not be written.
# The copy is now bytes only (shutil.copyfile), so the scratch files are ordinary writable files.
SCR=${W}/changed-root-2
rm -rf "${SCR}"; mkdir -p "${SCR}"
/opt/homebrew/bin/python3.13 -I -c 'import shutil,sys; shutil.copytree(sys.argv[1], sys.argv[2], copy_function=shutil.copyfile)' "${ROOT}" "${SCR}/v3.3.0-rc.3"
run 20-bind-scratch bind --index-id "${ID}" --source-root "${SCR}/v3.3.0-rc.3" --method-uri "${URI}" --method-manifest-sha256 "${MSHA}" --public-manifest-sha256 "${PIN}" --out "${D}/refused/context-work"
/opt/homebrew/bin/python3.13 -I - "${SCR}/v3.3.0-rc.3/standards/ACTIVATION.md" > "${D}/runs/21-change-ground.stdout" <<'EOF'
import hashlib, sys
p = sys.argv[1]
b = open(p, "rb").read()
old = b"  to any of them makes it stale.\n"
new = b"  to any of them leaves it current.\n"
assert b.count(old) == 1
line = b[:b.index(old)].count(b"\n") + 1
before = hashlib.sha256(b).hexdigest()
b = b.replace(old, new)
open(p, "wb").write(b)
print({"file": p, "line": line, "before_sha256": before, "after_sha256": hashlib.sha256(b).hexdigest(),
       "old": old.decode().strip(), "new": new.decode().strip()})
EOF
echo "21-change-ground exit=$?"
run 22-select-after-change select --bundle "${D}/refused/context-work" --query "${D}/served/QUERY.json" --index-id "${ID}" --public-manifest-sha256 "${PIN}"
run 23-bind-changed bind --index-id "${ID}" --source-root "${SCR}/v3.3.0-rc.3" --method-uri "${URI}" --method-manifest-sha256 "${MSHA}" --public-manifest-sha256 "${PIN}" --out "${D}/refused/context-work-2"
