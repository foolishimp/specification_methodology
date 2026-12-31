"""Verify archived inputs and both returns. --live also compares the current workspace."""
import argparse
from datetime import datetime
from hashlib import sha256
from pathlib import Path
import gzip
import json
import subprocess

if not __debug__:
    raise SystemExit("Run without optimisation")
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("--live", action="store_true")
cli.add_argument("--consumer", action="append", type=Path, default=[])
args = cli.parse_args()
root = Path(__file__).resolve().parent
app = root.parents[2]


def digest(data):
    return sha256(data).hexdigest()


def check_list(folder, manifest):
    seen = set()
    for row in manifest.read_text().splitlines():
        expected, name = row.split("  ", 1)
        assert name not in seen and digest((folder / name).read_bytes()) == expected, name
        seen.add(name)
    return len(seen)


check_list(root, root / "SHA256SUMS")
subject = json.loads((root / "SUBJECT.json").read_bytes())
packet = gzip.decompress((root / "packet.txt.gz").read_bytes())
brief = (root / "ASSIGNMENT.md").read_bytes()
assert digest(brief) == subject["assignment"] and packet.startswith(brief)
assert digest(packet) == subject["packet"] and len(packet) == subject["bytes"]
sessions = set()
for name, model in [("codex", "gpt-6.3-astra"), ("fable", "claude-fable-5-2")]:
    r = json.loads((root / (name + ".json")).read_bytes())
    assert r["exit"] == 0 and r["effort"] == "max" and r["model"] == model
    assert r["packet"] == digest(packet) and r["input_bytes"] == len(packet)
    answer = (root / (name + ".md")).read_bytes()
    assert r["answer"] == name + ".md" and digest(answer) == r["sha256"] and r["output_bytes"] == len(answer)
    assert datetime.fromisoformat(r["start"]) < datetime.fromisoformat(r["end"])
    assert r["session"] and r["session"] not in sessions
    sessions.add(r["session"])
    e = r["evidence"]
    assert e["tool_calls_logged"] == 0
    if name == "codex":
        assert "reasoning effort: max" in e["client_header"] and e["packet_echo_matched"]
    else:
        assert e["live_process_arguments"] == {"--model": model, "--effort": "max"}
        assert e["init"]["per_turn_effort_active"] and e["reported_models"] == [model]
        assert 1 <= e["turns"] <= 1 + e["automatic_output_limit_continuations"]
        assert e["init"]["tools"] == e["init"]["mcp_servers"] == []
print("Archived packet and two distinct max-effort session records verified")

if args.live or args.consumer:
    assert check_list(app, root.parent / "T-051/SHA256SUMS") == 87
    check_list(app, root / "CONTROLS.sha256")
    rebuilt = brief
    for row in subject["sources"]:
        data = (app / row["source"]).read_bytes()
        lines = data.splitlines(keepends=True)
        excerpt = b"".join(lines[row["start"] - 1:row["end"]])
        assert digest(data) == row["whole"] and digest(excerpt) == row["excerpt"], row["source"]
        header = "\n\n--- {role} | {source} | lines {start}–{end} ---\n".format(**row)
        rebuilt += header.encode() + excerpt
    assert rebuilt == packet
    assert subprocess.check_output(["node", root / "projection.mjs"]) == (root / "projection.json").read_bytes()
    print("T-051, source reconstruction and Projects control verified")

for kit in args.consumer:
    import sys
    evidence = app / "specification/proposals/formal-induction/evidence"
    study = app / "build_tenants/main/design/induction/Return.lean"
    probe = subprocess.check_output([sys.executable, "-IB", root / "run-scope.py", kit])
    assert probe == (root / "run-scope.json").read_bytes()
    result = subprocess.check_output(["lake", "env", "lean", "-DwarningAsError=true", "--run",
                                      study, evidence / "requests.json"], cwd=kit)
    assert result == (evidence / "lean.json").read_bytes() and len(json.loads(result)) == 72
    print("Five identity cases and 72 retained decisions matched", kit.parent.name)
