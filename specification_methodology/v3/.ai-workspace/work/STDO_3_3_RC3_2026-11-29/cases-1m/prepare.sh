#!/bin/bash
# T-008 package 1M-a: ticket preparation for case W3, scripted so that its wall time is measured.
# Verifies the project's basis through the private wrapper, then binds, selects, consumes and checks
# the Purpose Context index for QUERY.json on the installed 3.3.0-rc.3 method root (store 1).
# Run once from a clean state (the output directory must not exist):
#   /usr/bin/time -p /bin/bash prepare.sh 2> TIME.txt
# Every command writes its stdout and stderr to runs/; the script itself prints nothing on success.
set -u
C=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3
PROJECT=${C}/cases-1m/W3
OUT=${C}/cases-1m/W3-context
Q=${C}/cases-1m/query/QUERY.json
ROOT=${C}/store1/releases/v3.3.0-rc.3
URI=stdo://releases/v3.3.0-rc.3/
MSHA=a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2
PIN=86bee9ca1b865c8e2ed761baf8ac61679b5e9f6402b382993670bd5b0e9db908
ID=stdo-3.3.0-rc.3-sdlc-workflow-v1
TRIAL="T-008 package 1M acceptance trial, 29 Nov 2026"
CLI=${C}/index/purpose-context/skills/stdo-context/scripts/context.py
PY=(/usr/bin/env -i PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=${C}/t/cases/ /opt/homebrew/bin/python3.13 -B)

mkdir "${OUT}" || exit 9
mkdir "${OUT}/runs" || exit 9

run() { # name, then argv
  local name=$1; shift
  "$@" > "${OUT}/runs/${name}.stdout" 2> "${OUT}/runs/${name}.stderr"
  local rc=$?
  echo "${name} ${rc}" >> "${OUT}/runs/EXIT.txt"
  [ "${rc}" -eq 0 ] || exit "${rc}"
}

cd "${PROJECT}" || exit 9
run 01-status-verify ${C}/bin/stdo-private status --definition stdo_default.json --verify
run 02-bind "${PY[@]}" "${CLI}" bind --index-id "${ID}" --source-root "${ROOT}" --method-uri "${URI}" \
  --method-manifest-sha256 "${MSHA}" --public-manifest-sha256 "${PIN}" --out "${OUT}/context-work"
run 03-select "${PY[@]}" "${CLI}" select --bundle "${OUT}/context-work" --query "${Q}" --index-id "${ID}" \
  --public-manifest-sha256 "${PIN}"
run 04-consume "${PY[@]}" "${CLI}" consume --bundle "${OUT}/context-work" --query "${Q}" --index-id "${ID}" \
  --public-manifest-sha256 "${PIN}" --trial-binding "${TRIAL}" --byte-budget 131072 --out "${OUT}/delivery"
IDX=$("${PY[@]}" -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["index_path"])' "${OUT}/runs/03-select.stdout") || exit 9
run 05-check "${PY[@]}" "${CLI}" check --bundle "${OUT}/context-work" --index "${IDX}" --query "${Q}" \
  --trial-binding "${TRIAL}" --byte-budget 131072 --context "${OUT}/delivery/CONTEXT.json" \
  --markdown "${OUT}/delivery/CONTEXT.md"
