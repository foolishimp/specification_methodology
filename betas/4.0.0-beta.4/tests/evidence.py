"""Exercise the installed reader. All records, reviewers and grants are synthetic."""
from copy import deepcopy
from hashlib import sha256
from pathlib import Path
import json
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "builder/dist/src/method/standards/candidate/development/guided"))
import builder as codec

if not __debug__:
    raise RuntimeError("enable checks")


def save(p, value):
    p.write_text(json.dumps(value, sort_keys=True, indent=2) + "\n")


def inspect(root, work, reader="test-reader"):
    # Simulate the host independently selecting a case, a register and a reader.
    register = dict(format="stdo.authority/1", subjectDigest=codec.subject(work),
                    issuer="synthetic-independent", start=0, until=500,
                    parentRegister=None, assignments=[], rechecked=[], ethics=None,
                    access=[dict(reader="test-reader", observation=codec.hash_of(o),
                                 start=0, until=500) for o in work["payload"]["observations"]])
    save(root / "register.json", register)
    save(root / "return.json", work)
    save(root / "nested/request.json", dict(action="inspect", worldmodel=dict(
        work="return.json", authority="register.json")))
    proc = subprocess.run([ROOT / "bin/worldmodel", root, "--request", "nested/request.json",
                           "--reader", reader, "--at", "420", "--pin", codec.hash_of(register)],
                          capture_output=True, timeout=75)
    result = json.loads(proc.stdout)
    assert proc.returncode == 1 and result["standing"] == "withheld", result
    assert result["mayLaunch"] is False and result["constitutional"]["permission"] is None
    return result["measured"]


with tempfile.TemporaryDirectory(prefix="cold receipt ") as tmp:
    root = Path(tmp)
    (root / "nested").mkdir()
    for p in (ROOT / "example").glob("*.json"):
        shutil.copy(p, root / p.name)
    work = json.loads((root / "work.json").read_bytes())
    work["returns"] = []
    observed = inspect(root, work)
    assert not observed["ungrounded"] and set(observed["fields"].values()) == {"matched"}
    blocked = inspect(root, work, "unknown")
    assert set(blocked["fields"].values()) == {"access_withheld"}
    assert "access_withheld" in blocked["guidance"]
    receipt = root / "receipt.json"
    original = receipt.read_bytes()
    receipt.unlink()
    missing = inspect(root, work)
    assert missing["fields"]["receipt"] == "unavailable"
    assert "workspace" in missing["guidance"]["unavailable"]
    receipt.write_bytes(original)
    altered = deepcopy(work)
    field = next(o for o in altered["payload"]["observations"] if o["id"] == "receipt")
    # Directory and file names must survive a move to a case-sensitive host.
    (root / "nested/receipt.json").write_bytes(original)
    for source in ("Nested/receipt.json", "nested/Receipt.json"):
        field["source"] = source
        assert inspect(root, altered)["fields"]["receipt"] == "unavailable", source
    field["source"] = "nested/receipt.json"
    assert inspect(root, altered)["fields"]["receipt"] == "matched"
    field["source"] = "receipt.json"
    field["pointer"] = "/missing"
    bad = inspect(root, altered)
    assert bad["fields"]["receipt"] == "unresolved" and "unresolved" in bad["guidance"]
    field["pointer"] = "/record/0/status"
    save(receipt, {"record": [{"status": field["value"]}]})
    field["revision"] = sha256(receipt.read_bytes()).hexdigest()
    fixed = inspect(root, altered)
    assert fixed["fields"]["receipt"] == "matched" and not fixed["guidance"]
    # A and B cite each other. C depends on B. D remains independent.
    claims = {x["id"]: x for x in altered["payload"]["claims"]}
    claims["covered"].update(kind="inferred", depends=["hold"])
    claims["schedule"].update(kind="inferred", depends=["covered"])
    for item in altered["payload"]["ledger"]:
        item["position"] = 420
    cyclic = inspect(root, altered)
    assert cyclic["ungrounded"] == ["covered", "hold", "schedule"], cyclic
    assert set(cyclic["ungrounded"]) <= set(cyclic["reopen"])
    assert cyclic["unaffected"] == ["late"] and not cyclic["complete"]
    altered["payload"]["claims"].reverse()
    assert inspect(root, altered)["ungrounded"] == cyclic["ungrounded"]
    print("Reader-relative evidence, corrected pointer, withheld access and cyclic inference passed")
