"""Check the inspected public graph and the two dependency locks from this trial."""

from pathlib import Path
from hashlib import sha256
import json
import sys

REQUIRED = {
    "STDO.Cut": ["STDO.Trace", "STDO.Surface", "STDO.Basis"],
    "STDO.PreservesAnswers.comp": [
        "STDO.PreservesAnswers.objects",
        "STDO.PreservesAnswers.arrows",
    ],
    "STDO.PreservesAnswers.in_context": [
        "STDO.PreservesAnswers.adequate",
        "WorldModel.adequate_le_needed",
    ],
    "STDO.Calculation.accepts": ["STDO.admit", "STDO.Kind"],
    "STDO.disjointImpact": [
        "WorldModel.Calculus.least",
        "WorldModel.Calculus.closure",
        "STDO.retain",
    ],
    "STDO.observed_comp": ["WorldModel.Calculus.trace_comp"],
    "STDO.Reliance.covers": [
        "STDO.Reliance.Assignment",
        "STDO.Reliance.Receipt.result",
    ],
    "STDO.Moral.mayUse": [
        "STDO.Moral.Basis.objective",
        "STDO.Moral.Basis.realisation",
        "STDO.Moral.Basis.covered",
        "STDO.Moral.Basis.protectedPeople",
        "STDO.Moral.Basis.executionGrant",
        "STDO.Moral.considered",
        "STDO.Reliance.permissible",
    ],
    "STDO.Moral.considered": ["STDO.Moral.adjudicated"],
    "STDO.Moral.adjudicated": [
        "STDO.Moral.Basis.authenticatedHuman",
        "STDO.Moral.Basis.mandated",
        "STDO.Moral.Decision.use",
        "STDO.Reliance.reserved",
    ],
    "WorldModel.same_at_boundary": ["WorldModel.realise_correct"],
    "WorldModel.realise_correct": ["WorldModel.lift_comp", "WorldModel.realise"],
}


def require(test, message):
    if not test:
        raise ValueError(message)


def verify(root, graph):
    entries = [json.loads(line) for line in graph.read_text().splitlines()]
    names = {x["name"]: x for x in entries}
    require(len(names) == len(entries), "duplicate graph name")
    axioms = {a for x in entries for a in x["axioms"]}
    require(axioms <= {"Quot.sound", "propext", "Classical.choice"}, "unexpected axiom")
    for name, needs in REQUIRED.items():
        require(set(needs) <= set(names[name]["uses"]), "missing dependency of " + name)
    modules = sorted({x["module"] for x in entries})
    for name in modules:
        require(
            (root / "stdo/lean" / (name.replace(".", "/") + ".lean")).is_file(),
            "foreign module " + name,
        )
        require(
            not name.startswith(
                (
                    "STDO.Builder",
                    "STDO.Constitution",
                    "STDO.Duties",
                    "STDO.DecisionSupport",
                )
            ),
            "application entered common graph",
        )
    for module in (
        "STDO.PreservesAnswers.identity",
        "STDO.PreservesAnswers.distinguish",
        "STDO.Moral.no_event",
        "STDO.Moral.no_substitute",
        "STDO.Moral.needs_both",
        "STDO.Reliance.another_person_cannot_discharge",
        "STDO.Reliance.covered_needs_producer",
        "STDO.Reliance.correction_does_not_cancel",
    ):
        require(names[module]["proof"], "missing proof " + module)
    locks = []
    for project in ("stdo", "consumer"):
        lock = json.loads((root / project / "lake-manifest.json").read_text())
        locks.append(
            {
                p["name"]: (p["url"], p["rev"])
                for p in lock["packages"]
                if p["type"] == "git"
            }
        )
    require(locks[0] == locks[1], "dependency revision drift")
    require(
        len(
            [
                p
                for p in lock["packages"]
                if p.get("dir") == "../stdo"
                and p["type"] == "path"
                and p["name"] == "stdo"
            ]
        )
        == 1,
        "missing local package",
    )
    for path, record in json.loads((root / "origins.json").read_text()).items():
        require(
            sha256((root / "stdo" / path).read_bytes()).hexdigest()
            == record["shipped"],
            path,
        )
    return dict(
        modules=modules,
        declarations=len(names),
        theorems_including_generated=sum(x["proof"] for x in entries),
        axioms=sorted(axioms),
        checked_direct_edges=sum(map(len, REQUIRED.values())),
        dependencies=len(locks[0]),
    )


if __name__ == "__main__":
    root = Path(__file__).resolve().parent
    if sys.argv[1:] == ["--files"]:
        manifest = root / "SHA256SUMS"
        if not manifest.is_file():
            raise SystemExit("Unpack the portable beta archive before setup. In the source checkout see betas/README.md.")
        for row in manifest.read_text().splitlines():
            digest, name = row.split("  ", 1)
            f = root / name
            require(f.resolve().is_relative_to(root) and not f.is_symlink() and f.is_file()
                    and sha256(f.read_bytes()).hexdigest() == digest, "changed beta file " + name)
            if f.parent == root / "bin":
                require(f.stat().st_mode & 0o111, "launcher is not executable: " + name)
        raise SystemExit(0)
    print(
        json.dumps(
            verify(root, Path(sys.argv[1]) if sys.argv[1:] else root / "graph.jsonl"),
            indent=2,
        )
    )
