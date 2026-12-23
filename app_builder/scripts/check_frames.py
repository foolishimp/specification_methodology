"""Verify that Multiverse's packet routes resolve under its installed Method."""

from collections import defaultdict
from pathlib import Path
import json
import subprocess
import sys
from runpy import run_path

HERE = Path(__file__).resolve().parents[1]
DEFINITION = HERE / "stdo_app_builder.json"
UX_PARTS = {
    "Product truth and admitted carriers", "Process model", "State transitions",
    "Effect membrane", "Carrier binding", "Continuation and replay", "View shape",
    "Type sharing", "Accessibility minimum", "Adoption", "Failure patterns",
    "Review questions", "Results of this profile",
}


def result(*args):
    return json.loads(subprocess.check_output(args, cwd=HERE, text=True))


def check(prefix):
    verify = run_path(str(HERE / "scripts/bind.py"))["installation"]
    _, basis = verify(prefix)
    doctor = result(prefix / "bin/stdo-sdlc", "doctor", HERE)
    manager = prefix / "bin/stdo"
    if not (basis["valid"] and basis["installed"] and not basis["failures"]
            and doctor["manifest"] == basis["manifest_sha256"]):
        raise SystemExit("The selected basis did not verify.")
    graph = json.loads((HERE / ".stdo-builder/graph.json").read_text())
    nodes = {n["name"]: n for n in graph["nodes"]}
    cases = nodes["ux-contract"]
    if not cases["given"] or not (HERE / cases["place"] / "REVIEW.md").is_file():
        raise SystemExit("Missing interaction cases.")
    tenants = json.loads(DEFINITION.read_text())["how"]["build_tenants"]
    tenant = next(t for t in tenants if t["root"] == "./build_tenants/main/")
    for name in ("design", "tests", "code"):
        place = nodes[name]["place"]
        location = f'{tenant["root"]}{name}/'
        pages = tenant["design" if name == "design" else "implementation"]
        page = "DESIGN.md" if name == "design" else "README.md"
        if place != f"#{name}" or location + place not in pages or not (HERE / location / page).is_file():
            raise SystemExit(f"Missing main tenant binding for {name}.")
        if "ux-contract" not in nodes[name]["depends"]:
            raise SystemExit(f"{name} is missing the UX input.")

    routes = defaultdict(set)
    vectors = {v["name"]: v for v in graph["vectors"]}
    for vector in vectors.values():
        for frame in vector["frames"].values():
            for rule in frame.get("method", []):
                routes[rule["file"]].add(rule["section"])
    for step in ("write-build", "write-design", "write-tests", "write-code"):
        for role in ("work", "evaluation"):
            method = vectors[step]["frames"][role]["method"]
            absent = UX_PARTS - {r["section"] for r in method if r["file"] == "standards/UX.md"}
            if absent:
                raise SystemExit(f"{step} {role} lacks UX sections {sorted(absent)}")

    reader = Path(basis["path"]) / "plugins/spec/scripts/read_basis.py"
    for member, headings in sorted(routes.items()):
        for heading in sorted(headings):
            response = result(sys.executable, "-IB", reader, "read", "--stdo", manager,
                              "--definition", DEFINITION, "--member", member, "--heading", heading)
            if (response["status"] != "checked" or response["manifest_sha256"] != doctor["manifest"]
                    or [s["heading"] for s in response["sections"] if s["text"]] != [heading]):
                raise SystemExit(f"Unresolved Method route {member} / {heading}")
        print(f"{member} — {len(headings)} sections verified")
    print("Eight work and evaluation frames include the UX profile. No semantic assessment.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 scripts/check_frames.py /path/to/private/prefix")
    check(Path(sys.argv[1]).expanduser().resolve(strict=True))
