"""Probe the retained local Lean resolver. Pass the prepared L1 kit's consumer directory."""
from copy import deepcopy
from pathlib import Path
import json
import subprocess
import sys
import tempfile

home = Path(__file__).resolve().parent
app = home.parents[2]
study = app / "build_tenants/main/design/induction"
evidence = app / "specification/proposals/formal-induction/evidence"
kit = Path(sys.argv[1]).resolve()
for name in ("lake-manifest.json", "lean-toolchain"):
    assert (kit / name).read_bytes() == (evidence / name).read_bytes()
assert "revision:q.trial" in (study / "journey.mjs").read_text()
original = json.loads((evidence / "requests.json").read_bytes())
assert original[2]["current"]["scope"]["revision"] == "run-51/hard@1"
assert original[2]["offeredEvent"] == "start" and original[2]["choice"] == "R@3"

# Contrast a different trial with an indistinguishable local identifier.
# The second case violates the host premise about provenance on purpose.
other = deepcopy(original[2])
other["disclosed"]["revision"] = "another-trial"
same = deepcopy(original[2])
for row in same["rows"]:
    if row == {"event": "start", "kind": "producer", "producer": "R@3"}:
        row["producer"] = "second-source"
same["choice"] = "second-source"
other_source = deepcopy(same)
other_source["disclosed"]["revision"] = "another-trial"
cases = {"retained": original[2], "differentTrial": other,
         "differentTrialAndSyntheticRow": other_source, "sameScopeAndSyntheticRow": same,
         "receiptWithNoProducer": original[0]}
with tempfile.TemporaryDirectory() as tmp:
    batch = Path(tmp) / "scope.json"
    batch.write_text(json.dumps(list(cases.values())))
    raw = subprocess.check_output(["lake", "env", "lean", "-DwarningAsError=true", "--run",
                                   str(study / "Return.lean"), str(batch)], cwd=kit)
result = dict(zip(cases, json.loads(raw), strict=True))
assert [r["targets"] for r in result.values()] == [["R@3"], [], [], ["second-source"], []]
assert [r["moved"] for r in result.values()] == [True, False, False, True, False]
assert result["receiptWithNoProducer"]["selected"] == "P.in"
print(json.dumps(result, indent=2))
