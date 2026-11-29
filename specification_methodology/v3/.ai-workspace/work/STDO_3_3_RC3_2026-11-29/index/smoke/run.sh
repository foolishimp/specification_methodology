set -e
cd "$(dirname "$0")"
CLI=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/index/purpose-context/skills/stdo-context/scripts/context.py
PIN=86bee9ca1b865c8e2ed761baf8ac61679b5e9f6402b382993670bd5b0e9db908
ROOT=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/store1/releases/v3.3.0-rc.3
ID=stdo-3.3.0-rc.3-sdlc-workflow-v1
PY=/opt/homebrew/bin/python3.13   # any Python 3.11 or later; /usr/bin/python3 is 3.9
$PY -B $CLI bind --index-id $ID --source-root $ROOT --method-uri stdo://releases/v3.3.0-rc.3/ --method-manifest-sha256 a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2 --public-manifest-sha256 $PIN --out OUT/context-work
$PY -B $CLI select --bundle OUT/context-work --query QUERY.json --index-id $ID --public-manifest-sha256 $PIN > select.out
IDX=$($PY -I -c "import json;print(json.load(open('select.out'))['index_path'])")
$PY -B $CLI consume --bundle OUT/context-work --query QUERY.json --index-id $ID --public-manifest-sha256 $PIN --trial-binding "smoke test of README commands, package 1L" --byte-budget 131072 --out OUT/delivery
$PY -B $CLI check --bundle OUT/context-work --index $IDX --query QUERY.json --trial-binding "smoke test of README commands, package 1L" --byte-budget 131072 --context OUT/delivery/CONTEXT.json --markdown OUT/delivery/CONTEXT.md
