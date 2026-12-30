"""Test the staged CLI and library with synthetic actors. Run with the selected runtime."""

import json
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from copy import deepcopy

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
import demo
import builder as b

dist = Path(sys.argv[1]).resolve() / "dist/src"
env = dict(
    os.environ, PATH=str(Path(sys.executable).parent) + os.pathsep + os.environ["PATH"]
)
tmp = TemporaryDirectory()
root = Path(tmp.name)
for p in demo.DATA.glob("*.json"):
    shutil.copyfile(p, root / p.name)


def call(
    profile="", request=None, pin="", expect=0, time=420, library=False, reader="reader"
):
    options = dict(reader=reader, at=str(time), pin=pin, profile=profile)
    if request:
        demo.save(root / "in.json", request)
        options["request"] = "in.json"
    if library:
        code = """const {guide}=await import(process.argv[1])
const reply=await guide(process.argv[2],JSON.parse(process.argv[3]))
console.log(reply.words)
process.exitCode=reply.exitCode"""
        command = [
            "node",
            "--input-type=module",
            "-e",
            code,
            str(dist / "library/library.js"),
            str(root),
            json.dumps(options),
        ]
    else:
        command = ["node", str(dist / "programs/cli.js"), "guide", str(root)]
        for k, v in options.items():
            if v:
                command.extend(["--" + k, v])
    proc = subprocess.run(
        command, env=env, cwd=root, text=True, capture_output=True, timeout=30
    )
    assert proc.returncode == expect and not proc.stderr, (
        proc.returncode,
        proc.stdout[:400],
        proc.stderr[:300],
    )
    return json.loads(proc.stdout)


def check():
    catalog = call()
    assert catalog == call(library=True)
    assert len(catalog["software"]) == 9 and catalog["software"][0] == "induct-ticket"
    assert len(catalog["receiving"]) == 12
    assert catalog["basis"] == b.BASIS
    assert catalog["profiles"]["worldmodel"]["links"]["restricted"] == json.loads(b.encode(b.ENDPOINTS))
    assert "links" not in catalog["profiles"]["sdlc"]
    print(
        "installed reader",
        catalog["binding"],
        catalog["readerDigest"],
        catalog["governance"],
    )
    assert catalog["binding"] == b.IMPLEMENTATION
    assert (
        catalog["governance"]
        == "0bfc99792da0266ccdbf7b46562c698aec678b9cfabae6ad011072ead3d4902b"
    )
    trusted = {
        file: hashlib.sha256((here / file).read_bytes()).hexdigest()
        for file in ("guide.py", "maintenance.py")
    }
    assert (
        catalog["readerDigest"]
        == hashlib.sha256(
            json.dumps(trusted, sort_keys=True, separators=(",", ":")).encode()
        ).hexdigest()
    )
    print("catalog", catalog["basis"], catalog["software"], catalog["receiving"])
    items = {"worldmodel": demo.model(), "sdlc": demo.software()}
    registers = {}
    combined = {"action": "inspect"}
    for key, work in items.items():
        for step in catalog["profiles"][key]["stages"]:
            assert step["evidenceAt"] == [b.EVIDENCE[key][step["stage"]]]
            assert b.pointer(work, step["evidenceAt"][0]) is not None
        starter = call(
            key,
            dict(
                action="new",
                owner="team",
                author="writer",
                context="repository",
                subject="test",
                revision="1",
            ),
        )
        assert starter["purpose"]["question"] is None and not starter["returns"]
        demo.save(root / "starter.json", starter)
        bare = call(
            key, {"action": "inspect", key: dict(work="starter.json")}, expect=1
        )
        assert bare["assessment"]["next"]["question"] and not bare["mayLaunch"]
        reg = registers[key] = demo.simulate(work)
        demo.save(root / (key + ".json"), work)
        demo.save(root / (key + "-grants.json"), reg)
        files = combined[key] = dict(work=key + ".json", authority=key + "-grants.json")
        request = {"action": "inspect", key: files}
        pin = b.hash_of(reg)
        answer = call(key, request, pin)
        assert answer == call(key, request, pin, library=True)
        assert answer["standing"] == "assessed_handover" and not answer["mayLaunch"]
        assert len(answer["assessment"]["accepted"]) == 7
        print(key, "accepted", list(answer["assessment"]["accepted"]))
        assert "unverified authority" in call(key, request, "0" * 64, 2)["reason"]
        assert "inactive register" in call(key, request, pin, 2, 500)["reason"]
        if key == "worldmodel":
            denied = call(key, request, pin, 1, reader="unassigned")
            assert set(denied["measured"]["fields"].values()) == {"access_withheld"}
            assert pin == (demo.DATA / "demo.pin").read_text().strip()
        absent = deepcopy(work)
        if key == "worldmodel":
            absent["payload"]["challenge"]["affected"] = ["covered"]
            failure = "challenge"
        else:
            absent["payload"]["product"] = None
            failure = "product"
        other = demo.simulate(absent)
        demo.save(root / files["work"], absent)
        demo.save(root / files["authority"], other)
        assert failure in call(key, request, b.hash_of(other), 1)["assessment"]["held"]
        demo.save(root / files["authority"], reg)
        for field, value in (
            ("parents", {}),
            ("evidence", ["/payload"]),
            ("evidence", ["/scope/author"]),
            ("counterexample", b.GUIDANCE["assure"][1]),
        ):
            forged = deepcopy(work)
            row = next(r for r in forged["returns"] if r["stage"] == "assure")
            row[field] = value
            revised = deepcopy(reg)
            a = next(a for a in revised["assignments"] if a["stage"] == "assure")
            a["endorsement"] = b.hash_of(row)
            demo.save(root / files["work"], forged)
            demo.save(root / files["authority"], revised)
            held = call(key, request, b.hash_of(revised), 1)["assessment"]["held"]
            assert "assure" in held, field
        demo.save(root / files["authority"], reg)
        partial = deepcopy(work)
        partial["returns"] = partial["returns"][:2]
        demo.save(root / files["work"], partial)
        held = call(key, request, pin, 1)
        assert held["assessment"]["next"]["stage"] == b.RULES[key]["stages"][2]["stage"]
        partial["returns"] = work["returns"][2:]
        demo.save(root / files["work"], partial)
        assert not call(key, request, pin, 1)["assessment"]["accepted"]
        demo.save(root / files["work"], {"profile": key, "stage": "construct"})
        refused = call(key, request, pin, 2)
        assert "exchange" in refused["reason"] and not refused["mayLaunch"]
        assert refused["total"] == len(refused["issues"]) > 2 and not refused["omitted"]
        assert refused == call(key, request, pin, 2, library=True)
        demo.save(root / files["work"], work)
        bad = deepcopy(reg)
        next(a for a in bad["assignments"] if a["stage"] == "assure")["controller"] = (
            "delivery"
        )
        demo.save(root / files["authority"], bad)
        assert (
            "independence"
            in call(key, request, b.hash_of(bad), 1)["assessment"]["held"]["assure"][
                "reasons"
            ]
        )
        demo.save(root / files["authority"], reg)
        assert answer == call(key, request, pin)
    pair = b.hash_of(registers)
    assert call("combined", combined, pair)["standing"] == "assessed_pair"
    call("combined", combined, b.hash_of(registers["sdlc"]), 2)
    demo.save(root / "coverage.json", dict(complete=False))
    broken = call("combined", combined, pair, 1)["returns"]
    assert broken["sdlc"]["standing"] == "assessed_handover"
    assert broken["worldmodel"]["measured"]["reopen"]
    print(
        "combined pair, interrupted, out-of-order, fresh, altered observation, access withheld, schema rejection, missing product, lost challenge, bad parents, labels, independent checks passed"
    )


def check_portfolio():
    from test_maintenance import fixture, scan, allow, retain

    data, record = fixture()

    def submit(expected, at=4, pin=None, library=False):
        demo.save(root / "owner.json", record)
        return call(
            "worldmodel",
            {"action": "maintain", "record": "owner.json"},
            pin or b.hash_of(record),
            expected,
            at,
            library,
        )

    for name, content in data.items():
        demo.save(root / name, content)
    assert "unverified owner" in submit(2, pin="bad")["reason"]
    empty = submit(1)
    assert empty["lastComplete"] is None and len(empty["pairs"]) == 6
    scan(data, record)
    assert submit(0) == submit(0, library=True)
    record["scans"][0]["complete"] = False
    assert submit(1)["nextDue"] == 7
    record["scans"][0]["complete"] = True
    record["policy"]["readers"] = ["assigned"]
    assert "outside mandate" in submit(2)["reason"]
    record["policy"]["readers"] = ["reader"]
    allow(record)
    checked = submit(0)
    assert (
        checked["exposure"]["total"] == 3
        and checked["releaseBlocked"]
        and not checked["mayLaunch"]
    )
    record["commitments"].append(dict(record["commitments"][0], id="another"))
    assert submit(1)["exposure"]["total"] == 6
    record["commitments"].pop()
    assert "review overdue" in str(submit(1, at=14)["notify"])
    later = scan(data, record, 4)
    for i in (3, 0):
        later["comparisons"][i].update(result="shared", finding="finding")
    retain(later)
    withheld = submit(1)
    assert withheld == submit(1, library=True)
    assert "reassess allowance" in {item["reason"] for item in withheld["holds"]}
    (root / "D.json").unlink()
    assert submit(2)["notify"][0]["owner"] == "team"
    print(
        "cold portfolio, CLI and library agree, exposure, interrupted support and overdue alerts passed"
    )


if __name__ == "__main__":
    with tmp:
        check()
        check_portfolio()
