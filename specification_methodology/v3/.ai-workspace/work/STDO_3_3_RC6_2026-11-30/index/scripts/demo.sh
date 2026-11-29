#!/bin/bash
# Package 1P trial: the prepared reassessment query on the 3.3.0-rc.6 SDLC index.
# Every command runs in a replaced environment; outputs go to the demo directory.
set -u
I=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/index
W=/private/tmp/claude-501/-Users-jim-src-apps-specification-methodology/55bdcb69-3033-47d7-9a40-e660286de0f4/scratchpad/1p
ROOT=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/store1/releases/v3.3.0-rc.6
PIN=b5d71c0098677b30ac490f0a2ee23ade48ca43766b3d7ba44b5987030607ffa0
MSHA=2d6c9aa040b6f18d6467dd71f700d50f7d56d049cf57e42442da9a2a5b4cf756
URI=stdo://releases/v3.3.0-rc.6/
ID=stdo-3.3.0-rc.6-sdlc-workflow-v1
TRIAL="T-008 package 1P repair trial, 30 Nov 2026"
CLI=${I}/purpose-context/skills/stdo-context/scripts/context.py
D=${I}/demo
Q=${I}/QUERY.json
PY=(/usr/bin/env -i PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=${W}/ /opt/homebrew/bin/python3.13 -B "${CLI}")

run() { # name, then argv after the CLI
  local name=$1; shift
  "${PY[@]}" "$@" --response-bytes 1048576 > "${D}/runs/${name}.stdout" 2> "${D}/runs/${name}.stderr"
  echo "${name} exit=$?"
}
mkdir -p "${D}/runs" "${D}/served"
cd "${D}" || exit 9

run 10-indexes indexes --public-manifest-sha256 "${PIN}"
run 11-bind bind --index-id "${ID}" --source-root "${ROOT}" --method-uri "${URI}" --method-manifest-sha256 "${MSHA}" --public-manifest-sha256 "${PIN}" --out "${D}/served/context-work"
run 12-select select --bundle "${D}/served/context-work" --query "${Q}" --index-id "${ID}" --public-manifest-sha256 "${PIN}"
run 13-consume consume --bundle "${D}/served/context-work" --query "${Q}" --index-id "${ID}" --public-manifest-sha256 "${PIN}" --trial-binding "${TRIAL}" --byte-budget 131072 --out "${D}/served/delivery"
IDX=$(/opt/homebrew/bin/python3.13 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["index_path"])' "${D}/runs/12-select.stdout")
run 14-check check --bundle "${D}/served/context-work" --index "${IDX}" --query "${Q}" --trial-binding "${TRIAL}" --byte-budget 131072 --context "${D}/served/delivery/CONTEXT.json" --markdown "${D}/served/delivery/CONTEXT.md"
