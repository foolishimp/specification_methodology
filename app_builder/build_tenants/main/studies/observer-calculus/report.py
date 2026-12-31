"""Build a local, self-contained, read-only map from the audit and pinned evidence."""
import csv
from hashlib import sha256
import io
import json
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile

HERE = Path(__file__).resolve().parent
PRODUCT = HERE.parents[3]
AUDIT = PRODUCT / ".ai-workspace/comments/codex/20261229T021715-multiverse-poc-audit"


def require(value, message):
    if not value:
        raise ValueError(message)


def read_audit(name, digest):
    raw = (AUDIT / name).read_bytes()
    require(sha256(raw).hexdigest() == digest, f"Audit changed: {name}")
    return raw.decode()


def declarations():
    with tempfile.TemporaryDirectory() as tmp:
        kit = Path(tmp) / "kit.tar.gz"
        subprocess.run([sys.executable, "-IB", str(PRODUCT / "scripts/check_stdo4_l1.py"),
                        "--kit", str(kit)], check=True)
        with tarfile.open(kit) as archive:
            rows = [json.loads(line) for line in archive.extractfile(
                "stdo-common-4.0.0-dev.l1/graph.jsonl")]
    return {r["name"]: r["module"] for r in rows}


def reduction():
    catalogue = json.loads(read_audit(
        "catalogue.json", "399f03acaa32e80dc90e24730b6cbaf628de1cd30e5a397e2e2205db496b34b6"))
    features = list(csv.DictReader(io.StringIO(read_audit(
        "features.csv", "c455099b31da60a50f7f7490566939ca57f3e68a8484d9814f42759b7f508826"))))
    require(len(features) == len({f["id"] for f in features}) == 770, "Feature coverage")
    require(len({f["study_id"] for f in features}) == 84, "Study coverage")
    entries = {e["id"]: e for group in catalogue.values() for e in group}
    with (HERE / "bindings.tsv").open(newline="") as source:
        routes = list(csv.DictReader(source, delimiter="\t"))
    require(len(routes) == len(entries) == 32 and set(entries) == {r["id"] for r in routes},
            "Expect one binding per audit pattern and model")
    graph = declarations()
    for route in routes:
        common = route.pop("common").split()
        require(route["owner"] and route["remaining"], "Unassigned interpretation")
        entry = entries[route["id"]]
        entry.update(route, common={n: graph[n] for n in common}, features=[])
    rows = {}
    for f in features:
        rows[f["id"]] = {k:f[k] for k in ("study_id","study_name","feature","status","proof","refs","limits")}
        for field, prefix in (("models","M"),("patterns","P")):
            ids = f[field].split(", ")
            require(len(ids) == len(set(ids)), "Duplicate feature attribution")
            rows[f["id"]][field] = ids
            for key in ids:
                require(key.startswith(prefix), f"Wrong feature type {key}")
                entries[key]["features"].append(f["id"])
    require(all(e["features"] for e in entries.values()), "Untraced entry")
    return dict(items=entries, rows=rows, trial=json.loads((HERE / "evidence/trial.json").read_text()))


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "index.html"
    data = reduction()
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    template = (HERE / "display.html.in").read_text()
    require(template.count("{{DATA}}") == 1, "Missing data slot")
    target.write_text(template.replace("{{DATA}}",payload))
    print("Mapped 770 rows across 84 studies, 13 facets and 19 patterns.")
