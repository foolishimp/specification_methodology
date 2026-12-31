#!/usr/bin/env bash
# Run only the bounded Multiverse comparisons. All mutable stores, including
# the downstream Lean build and synthetic peer workspace, live in a new folder.
set -eo pipefail
umask 077
cd "$(dirname "$0")/../../.."
. ../scripts/stdo-env.sh
set -u
out="${1:?Pass a non-existing scratch directory}"
mkdir "$out"
out=$(cd "$out" && pwd -P)
d="$PWD/build_tenants/main/design"
s="$d/observe"
kit="$out/build/kit"
consumer="$kit/consumer"
export MATHLIB_NO_CACHE_ON_UPDATE=1 GIT_ALLOW_PROTOCOL=file
unset LEAN_PATH
multiverse_comparison_sources() {
  python3.13 -IB - "$d" <<'PY'
from hashlib import sha256
from pathlib import Path
import sys
root=Path(sys.argv[1]).relative_to(Path.cwd())
files=[Path('stdo_app_builder.json'),root/'verify-beta4.sh']
for part in ('observe','calculation','valuation','recourse','capacity','profiles','successor'):
    files.extend(p for p in (root/part).rglob('*') if p.is_file() and '__pycache__' not in p.parts)
for p in sorted(files):
    assert p.resolve().is_relative_to(Path.cwd()) and not p.is_symlink(),p
    print(sha256(p.read_bytes()).hexdigest()+'  '+str(p))
PY
}
multiverse_comparison_sources > "$out/sources.sha256"
shasum -a 256 "$out/sources.sha256" | awk '{print "Local comparison inputs SHA256", $1}'
"$STDO_PREFIX/bin/stdo" status --definition stdo_app_builder.json --verify > "$out/basis.log"
python3.13 -IB - <<'PY'
import hashlib, json
from pathlib import Path
raw=Path("stdo_app_builder.json").read_bytes()
assert json.loads(raw)["constitution"]["stdo"]["basis"]["uri"]=="stdo://releases/v4.0.0-beta.4/"
print("Multiverse beta.4 definition",hashlib.sha256(raw).hexdigest())
PY
node --version
bash "$s/prepare.sh" "$out/build"
for study in calculation valuation capacity; do (cd "$d/$study" && shasum -a 256 -c INPUTS.sha256); done
# Audit exactly the named theorems in each downstream file. Reject any
# unaccounted declaration or unexpected axiom, including sorryAx.
python3.13 -IB - "$d" "$out" "$consumer" <<'PY'
import re,subprocess,sys
from pathlib import Path
root,out,consumer=map(Path,sys.argv[1:])
standard={'Classical.choice','propext','Quot.sound'}
with (out/'axioms.log').open('w') as log:
    for part in ('observe/Observe','observe/Identity','calculation/Amount','recourse/Recourse','valuation/Valuation','capacity/Capacity'):
        text=(root/(part+'.lean')).read_text()
        ns=re.search(r'^namespace (Multiverse\.\w+)',text,re.M)[1]
        names=[ns+'.'+x for x in re.findall(r'^theorem (\w+)',text,re.M)]
        assert names and not re.search(r'\b(?:sorry|admit|axiom|native_decide)\b',text)
        target=out/(part.split('/')[1]+'.lean')
        target.write_text(text+'\n'+''.join('#print axioms '+n+'\n' for n in names))
        report=subprocess.check_output(['lake','env','lean','-DwarningAsError=true',target],cwd=consumer,text=True)
        log.write(report)
        for name in names:
            match=re.search("'"+re.escape(name)+"' (?:does not depend on any axioms|depends on axioms: \\[([^\\]]*)\\])",report)
            assert match and (not match[1] or set(match[1].split(', '))<=standard),report
        print(ns,len(names),'named theorems checked')
PY
node "$s/capture.mjs"
node "$s/occurrence.mjs"
mkdir "$out/trace"
for step in begin resume revoke; do node "$s/trace.mjs" "$step" "$out/trace" >"$out/$step.json"; done
cmp "$out/begin.json" "$out/resume.json"
MV_IMAGES="$out" node --test "$s/reader.test.mjs" "$s/browser.test.mjs"
node "$s/compare.mjs" "$consumer" "$out"
"$STDO_PREFIX/manager/bin/python" -IB "$s/exchange.py" "$kit" "$out/exchange" > "$out/exchange.log"
cp "$out/exchange/results.json" "$out/exchange.json"
node "$s/transfer.mjs" write "$out/exchange"
node "$s/transfer.mjs" read "$out/exchange"
node "$d/calculation/amount.mjs" "$consumer" "$out"
python3.13 -IB "$d/recourse/experiment.py" "$consumer" "$out/recourse.json"
node "$d/valuation/test.mjs" "$out/amount-results.json" "$consumer" "$out" >"$out/valuation.json"
node "$d/profiles/profiles.mjs" save "$out/profiles"
node "$d/profiles/profiles.mjs" restart "$out/profiles"
(cd "$d/.." && node --test tests/{queue-setup,schedule,simulation,stacks,inspection,handover,replay,replay-boundary,runner-change}.test.ts studies/lifecycles/model.test.mjs) > "$out/controls.log"
node "$d/capacity/diagram.mjs"
node "$d/capacity/test.mjs" "$consumer" "$out"
node "$d/capacity/test.mjs" replay "$out"
python3.13 -IB "$d/successor/check.py"
node "$d/../studies/self-build/05-first/check.mjs"
node "$d/../studies/self-build/05-results/challenge.mjs"
multiverse_comparison_sources > "$out/after.sha256"
cmp "$out/sources.sha256" "$out/after.sha256"
echo 'Comparison files matched before and after the run'
echo 'Completed local beta.4 comparisons'
