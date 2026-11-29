set -e
cd "$(dirname "$0")"
rm -rf OUT select.out
CLI=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/index/purpose-context/skills/stdo-context/scripts/context.py
PIN=b5d71c0098677b30ac490f0a2ee23ade48ca43766b3d7ba44b5987030607ffa0
ROOT=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/store1/releases/v3.3.0-rc.6
ID=stdo-3.3.0-rc.6-sdlc-workflow-v1
Q=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/index/QUERY.json
PY=/opt/homebrew/bin/python3.13   # any Python 3.11 or later; /usr/bin/python3 is 3.9
$PY -B $CLI bind --index-id $ID --source-root $ROOT --method-uri stdo://releases/v3.3.0-rc.6/ --method-manifest-sha256 2d6c9aa040b6f18d6467dd71f700d50f7d56d049cf57e42442da9a2a5b4cf756 --public-manifest-sha256 $PIN --out OUT/context-work > /dev/null
$PY -B $CLI select --bundle OUT/context-work --query $Q --index-id $ID --public-manifest-sha256 $PIN > select.out
IDX=$($PY -I -c "import json;print(json.load(open('select.out'))['index_path'])")
$PY -B $CLI consume --bundle OUT/context-work --query $Q --index-id $ID --public-manifest-sha256 $PIN --trial-binding "T-008 package 1P repair trial, 30 Nov 2026" --byte-budget 131072 --out OUT/delivery > /dev/null
$PY -B $CLI check --bundle OUT/context-work --index $IDX --query $Q --trial-binding "T-008 package 1P repair trial, 30 Nov 2026" --byte-budget 131072 --context OUT/delivery/CONTEXT.json --markdown OUT/delivery/CONTEXT.md
cmp OUT/delivery/CONTEXT.md /Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/index/demo/served/delivery/CONTEXT.md && echo "CONTEXT.md byte-equal to demo delivery"
cmp OUT/delivery/CONTEXT.json /Users/jim/src/apps/specification_methodology-3.3-candidates/rc.6/index/demo/served/delivery/CONTEXT.json && echo "CONTEXT.json byte-equal to demo delivery"
