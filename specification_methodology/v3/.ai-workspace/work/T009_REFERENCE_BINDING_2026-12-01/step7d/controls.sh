#!/bin/bash
# Step 7d controls of the conserved-by-rule step, on copies of the predecessor tree:
# A: one citation in DESIGN_MODULE's lead rewritten from "ACTIVATION §6" to a link to that section;
# B: A plus one substantive sentence added to the same section.
set -e
S=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.8-work/step7d; T=/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v3/.ai-workspace/work/T009_REFERENCE_BINDING_2026-12-01; P=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.7/export-b2e21ad0a/specification_methodology/v3
PY=/opt/homebrew/bin/python3.13
rm -rf "$S/control-a" "$S/control-b"; mkdir -p "$S/control-a" "$S/control-b"
cp -R "$P/." "$S/control-a/"; cp -R "$P/." "$S/control-b/"
for d in control-a control-b; do
  $PY -I -B - "$S/$d/standards/DESIGN_MODULE.md" <<'PYEOF'
import sys
from pathlib import Path
p = Path(sys.argv[1]); t = p.read_text()
a = 'proportionality is ACTIVATION §6, the'
assert t.count(a) == 1
p.write_text(t.replace(a, 'proportionality is [ACTIVATION, Cost and proportionality](ACTIVATION.md#6-cost-and-proportionality), the'))
PYEOF
done
$PY -I -B - "$S/control-b/standards/DESIGN_MODULE.md" <<'PYEOF'
import sys
from pathlib import Path
p = Path(sys.argv[1]); t = p.read_text()
a = 'none of their objects again:'
assert t.count(a) == 1
p.write_text(t.replace(a, 'none of their objects again. A design record names its author.\nIt uses:', 1))
PYEOF
for d in control-a control-b; do
  /usr/bin/env -i HOME="$S/home-pr" PATH=/usr/bin:/bin $PY -I -B "$T/proof.py" record --root "$S/$d" --out "$S/proof-$d.json"
  /bin/bash "$S/derive2.sh" "$S/$d" "$S/proof-$d.json" "$S/keys-$d.json" "$S/conserved-$d.json" > "$S/runs/derive-$d.txt" 2>&1
  /usr/bin/env -i HOME="$S/home" PATH=/usr/bin:/bin $PY -I -B "$T/step7b/derive_dispositions.py" --predecessor "$P" --successor "$S/$d" \
    --predecessor-cohort /Users/jim/src/apps/specification_methodology-3.1-rc3/.ai-workspace/work/STDO_3_1_RC3_2026-11-18/assets/cohort-release-v3.1.0-rc.3.json \
    --predecessor-assets /Users/jim/src/apps/specification_methodology-3.1-rc3/.ai-workspace/work/STDO_3_1_RC3_2026-11-18/assets \
    --selection /Users/jim/src/apps/specification_methodology-3.3/releases/3.3.0-rc.7/COHORT_INPUTS.json \
    --retitles "$T/RETITLES.json" --list --keys-out "$S/keys-$d-norule.json" > /dev/null
  $PY -I -B -c "
import json
k = json.load(open('$S/keys-$d.json')); c = json.load(open('$S/conserved-$d.json')); n = json.load(open('$S/keys-$d-norule.json'))
print('$d', 'section claims with the rule:', [x['key'] for x in k if x['kind'] == 'changed section'],
      'conserved by rule:', [x['key'] for x in c], 'section claims without the rule:', [x['key'] for x in n if x['kind'] == 'changed section'])
"
done
