#!/bin/sh
# Run at shared repository root with scripts/stdo-env.sh sourced.
# Pass the absolute path to a verified, built copy of the private kit.
set -eu
unset LEAN_PATH
: "${STDO_PREFIX:?source scripts/stdo-env.sh}"
kit=$(cd "$1" && pwd -P)
ev=$(cd "$(dirname "$0")" && pwd -P)
app="$PWD/app_builder"
b="$PWD/specification_methodology/v3/.ai-workspace/work/T-053/day/beta"
arc="$b/stdo-4.0.0-beta.1.tar.gz"
test "$(shasum -a 256 "$arc"|cut -d' ' -f1)" = dfca136f3e7fa267a77ef7d9937098ce6de70ffdc2e5037ccfee4f50018ad860
test "$(tar -xOzf "$arc" stdo-4.0.0-beta.1/SHA256SUMS)" = "$(cat "$kit/SHA256SUMS")"
(cd "$kit" && shasum -a 256 -c SHA256SUMS >/dev/null)
shasum -a 256 -c "$ev/INPUTS.sha256" >/dev/null
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
study="$app/build_tenants/main/design/induction"
previous="$app/specification/proposals/formal-induction/evidence"
python3.13 -IB "$app/.ai-workspace/work/T-051-architecture-red-team/check.py" --live
node "$study/journey.mjs" "$stage"
for file in requests.json actual.json cases.json;do cmp "$stage/$file" "$previous/$file";done
observer="$app/build_tenants/main/studies/observer-calculus"
node "$observer/trial.mjs" "$stage/host"
(
  cd "$kit/consumer"
  lake env lean -DwarningAsError=true --run "$study/Return.lean" "$stage/requests.json" >"$stage/return.json"
  lake env lean -DwarningAsError=true --run "$observer/Observer.lean" "$stage/host/queries.json" >"$stage/host/lean.json"
  lake env lean -DwarningAsError=true --run "$ev/Observe.lean" >"$stage/g7.json"
  lake env lean -DwarningAsError=true --run "$b/ReadBack.lean" >"$stage/back.json"
)
cmp "$stage/return.json" "$previous/lean.json"
python3.13 -IB - "$stage" <<'PY'
from pathlib import Path
import sys,json
p=Path(sys.argv[1])
assert json.loads((p/'return.json').read_bytes())==json.loads((p/'actual.json').read_bytes())
PY
cmp "$stage/host/answers.json" "$stage/host/lean.json"
node "$observer/trial.mjs" "$stage/trial" "$stage/host"
cmp "$stage/trial/evidence.json" "$observer/evidence/trial.json"
python3.13 -IB "$b/compare-back.py" "$kit" "$stage/back.json"
tar -xzf "$b/receiver.tar.gz" -C "$stage"
py="$STDO_PREFIX/manager/bin/python3"
"$py" -IB "$b/draft_probe.py" "$kit" "$stage/betacold/lab" >"$stage/cold.json"
"$py" -IB "$ev/review.py" "$kit" "$app" "$stage" >"$stage/results.json"
for file in results.json observe-draft.json clock-draft.json cycle-draft.json g7.json cold.json; do
  cmp "$ev/$file" "$stage/$file"
done
node "$ev/visits.mjs" "$app"
node "$ev/g7.mjs" "$app" "$stage/g7.json"
echo "All receiving controls reproduced on the verified kit."
