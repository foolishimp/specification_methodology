"""Prepare local Multiverse work areas and verify handoffs. Never start a client."""
import argparse
from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
import shutil
import sys
import tempfile

HERE = Path(__file__).resolve().parent
TENANT = Path("build_tenants/main")
PRODUCT = HERE.parents[2]
WORK = HERE / "work"
LANES = json.loads((HERE / "lanes.json").read_text())
COMMAND = "python3 app_builder/build_tenants/main/parallel/sessions.py"
KIT = ["ROUND.md", "round.json", "g7.json", "g7-v2.json", "lanes.json", "check.mjs", "cases.mjs", "TIME.md",
       "time.test.mjs", "cases.test.mjs", "platform.test.mjs", "platform.mjs",
       "CONTRACT.md", "v3", "v3.test.mjs", "v3-transfer.test.mjs"]
CASE = HERE / "g7-v3.json"
if CASE.is_file():
    KIT.append(CASE.name)
COPY = [TENANT / part for part in (
    "code", "tests", "design", "package.json", "package-lock.json", "tsconfig.json",
    "FLOWS.md", "studies/lifecycles", *("parallel/" + x for x in KIT),
)] + [Path("examples")]
CONTROL = [
    "stdo_app_builder.json", "AGENTS.md", "README.md", "contracts/ux/REVIEW.md",
    "specification/REFERENCE_FRAME_BASIS.md", "specification/INTENT.md",
    "specification/GOALS.md", "specification/PRODUCT.md", "specification/WORKSTREAMS.md",
    *("specification/requirements/" + name + ".md"
      for name in ("MODELS", "APPLICATION", "COMPOSITION", "DELIVERY", "UX")),
    "build_tenants/main/parallel/README.md", "build_tenants/main/parallel/sessions.py",
]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def stamp():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def digest(data):
    return sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()


def inventory(root, entries):
    files = {}
    for part in entries:
        path = root / part
        require(path.exists(), f"Missing {path}")
        for file in [path] if not path.is_dir() else [path, *path.rglob("*")]:
            require(not file.is_symlink(), f"Unexpected link {file}")
            if file.is_dir():
                continue
            require(file.is_file(), f"Unexpected file type {file}")
            files[file.relative_to(root).as_posix()] = sha256(file.read_bytes()).hexdigest()
    return files


def validate(source_root):
    lanes = read(source_root / "parallel/lanes.json")
    numbers = []
    for name, lane in lanes.items():
        require(name.isalpha() and name.islower(), f"Invalid session name {name}")
        numbers.extend(int(label.split()[0]) for label in lane["capabilities"])
        for source in lane["sources"]:
            require((source_root / source).is_file(), f"Missing reference {source}")
    require(sorted(numbers) == list(range(1, 25)), "Each capability needs exactly one owner")
    require({s for lane in lanes.values() for s in lane["streams"]} == set("ABCDEFGHI"),
            "Check the original workstream mapping")


def territory(name):
    return [str(TENANT / p) for p in (
        f"design/continuous/{name}/", f"code/simulation/continuous/{name}/",
        f"tests/continuous-{name}.test.ts")]


def owns(name, path):
    design, code, test = territory(name)
    return path in {test, "RETURN.md"} or path.startswith((design + "/", code + "/", "evidence/"))


def write_once(path, data):
    with path.open("x") as file:
        json.dump(data, file, indent=2, sort_keys=True)
        file.write("\n")


def read(path):
    return json.loads(path.read_text())


def copy_files(source, destination, paths):
    for relative in paths:
        dest = destination / relative
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source / relative, dest)


def prepare(previous=None):
    if previous is None:
        require(not WORK.exists(), f"{WORK} exists. Use status. No reset performed.")
    else:
        for name in LANES:
            state, _ = inspect(name, previous)
            require(not state.startswith("started "), f"{name} still active. Return before refresh.")
        backup = HERE / (".previous-" + digest(previous))
        require(not backup.exists(), f"Archive already present at {backup}")
    base = inventory(PRODUCT, COPY)
    controls = inventory(PRODUCT, CONTROL)
    for name in LANES:
        require(not any(owns(name, f) for f in base), f"{name} would overlap existing files")
    with tempfile.TemporaryDirectory(dir=HERE, prefix=".preparing-") as temp:
        stage = Path(temp) / "work"
        stage.mkdir()
        write_once(stage / "base.json", {"files": base, "controls": controls, "prepared": stamp()})
        for name in LANES:
            root = stage / name
            copy_files(PRODUCT, root, base)
            require(inventory(root, ["."]) == base, f"{name} copy changed during preparation")
        require(inventory(PRODUCT, COPY) == base and inventory(PRODUCT, CONTROL) == controls,
                "Source changed during preparation")
        if previous is None:
            stage.rename(WORK)
        else:
            require(read(WORK / "base.json") == previous, "Board changed during preparation")
            WORK.rename(backup)
            try:
                stage.rename(WORK)
            except BaseException:
                backup.rename(WORK)
                raise
            print("Previous board retained at", backup)


def differences(old, new):
    return sorted(k for k in old.keys() | new.keys() if old.get(k) != new.get(k))


def inspect(name, base):
    root = WORK / name
    require(root.is_dir() and not root.is_symlink(), f"Missing or linked work area {name}")
    files = inventory(root, ["."])
    delta = differences(base["files"], files)
    bad = [p for p in delta if p in base["files"] or not owns(name, p)]
    require(not bad, f"{name} outside assignment: {bad[:6]}")
    changes = {p: files[p] for p in delta}
    claim = WORK / f"{name}.start.json"
    receipt = WORK / f"{name}.return.json"
    started = read(claim) if claim.exists() else None
    if not started:
        require(not changes and not receipt.exists(), f"{name} has work without a start record")
        return "prepared", changes
    require(started["basis"] == digest(base) and started["session"] == name, "Invalid start record")
    if not receipt.exists():
        return "started " + started["owner"], changes
    closed = read(receipt)
    require(closed["start"] == started and closed["changes"] == changes, f"{name} changed after return")
    return "returned " + started["owner"] + " " + digest(closed)[:12], changes


def join(names, base):
    """Collect explicitly selected results into a new local copy, without running them."""
    require(len(set(names)) == len(names), "Select each session only once")
    expected = base["files"].copy()
    with tempfile.TemporaryDirectory(dir=WORK) as temp:
        stage = Path(temp) / "joint"
        copy_files(PRODUCT, stage, expected)
        for name in names:
            state, changes = inspect(name, base)
            require(state.startswith("returned "), f"{name} has no return")
            files = {k: v for k, v in changes.items() if k.startswith(str(TENANT) + "/")}
            require(files and expected.keys().isdisjoint(files), f"{name} has no disjoint outputs")
            copy_files(WORK / name, stage, files)
            expected.update(files)
        require(inventory(stage, ["."]) == expected, "Joint copy differs from selected sources")
        dest = WORK / ("joint-" + digest(expected)[:12])
        require(not dest.exists(), f"Existing joint copy at {dest}. No reset performed.")
        stage.rename(dest)
        print(dest / TENANT)


def prompt(name, base, ticket):
    lane = LANES[name]
    print(f"""I assign you the Multiverse {name} session ({ticket}) as direct Writer for the local proposal only.
Read parallel/ROUND.md in the copy and {ticket} in the shared Multiverse backlog.
Use parallel/CONTRACT.md and parallel/g7-v3.json (multiverse.g7-flow/3).
Export {lane['operation']} from code/simulation/continuous/{name}/index.ts.
Check node parallel/check.mjs {name} from the private tenant. Keep the test oracle out of the adapter.
Use STDO Work with the session instructions in app_builder/build_tenants/main/parallel/README.md
and its parallel/TIME.md and {name} entry of lanes.json. Use the guide's shell setup at the repository root and verify the installed basis.
Set reasoning effort to {lane['effort']}. Work only in {WORK / name}
on baseline {digest(base)}. Claim with {COMMAND} start {name} {name}-01
{lane['brief']}
Check this case. {lane['probe']}
Return through RETURN.md and {COMMAND} handoff {name} to the coordinating session.
Keep the shared checkout and peers untouched. No Git writes, desktop automation, live services,
Builder dispatch or acceptance. Use offline MCP interchange. Report any blocked dependency.""")


def assignments(action):
    settings = read(HERE / "round.json")
    tickets = settings["assignments"]
    require(set(tickets) == set(LANES) and len(set(tickets.values())) == len(LANES),
            "Assign exactly one ticket per session")
    require(settings["phase"] in ("contracts", "assignable"), "Unknown round phase")
    if settings["phase"] == "contracts":
        reason = f"{settings['contract']} first. No parallel assignments. See parallel/ROUND.md."
        require(action == "status", reason)
        print(reason)
        return None
    require(CASE.name in KIT and read(CASE).get("format") == "multiverse.g7-flow/3"
            and all(f"parallel/{CASE.name}" in lane["sources"] for lane in LANES.values()),
            f"{settings['contract']} requires a v3 case and matching assignments for every session")
    return tickets


def run():
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_subparsers(dest="action", required=True)
    actions.add_parser("refresh")
    actions.add_parser("join").add_argument("names", nargs="+", choices=LANES)
    for action in ("prepare", "status", "prompt", "start", "check", "handoff"):
        cmd = actions.add_parser(action)
        if action not in ("prepare", "status"):
            cmd.add_argument("name", choices=LANES)
        if action == "start":
            cmd.add_argument("owner")
    args = parser.parse_args()
    # Validate the same source a return describes, even after a file has
    # moved upstream. Joining and new claims still require current sources.
    returning = args.action in ("check", "handoff")
    validate(WORK / args.name / TENANT if returning else HERE.parent)
    # A prior Writer must still be able to return against the original copy.
    if not returning:
        tickets = assignments(args.action)
        if tickets is None and not WORK.exists():
            return
    if args.action == "prepare":
        prepare()
    require(not WORK.is_symlink(), "Unexpected link at work root")
    require((WORK / "base.json").is_file(), "No baseline. Run prepare once.")
    base = read(WORK / "base.json")
    if args.action == "refresh":
        prepare(base)
        base = read(WORK / "base.json")
    # A receipt describes the original copy even if the coordinator has since
    # changed an input. Never join stale results onto a different source.
    if returning:
        return finish_session(args, base)
    drift = differences(base["files"], inventory(PRODUCT, COPY))
    drift += differences(base["controls"], inventory(PRODUCT, CONTROL))
    if args.action in ("status", "prepare", "refresh"):
        print("Local baseline", digest(base), base["prepared"])
        failed = False
        for name in LANES:
            try:
                state, changes = inspect(name, base)
                print(f"{name:15} {state:32} {len(changes)} added files")
            except (ValueError, OSError, KeyError) as error:
                print(name, "CHECK", error)
                failed = True
        require(not drift, f"Shared inputs changed. Return current work, then refresh and reconcile: {drift[:6]}")
        require(not failed, "Reconcile flagged sessions before relying on them")
        return
    require(not drift, f"Shared inputs changed. Return current work, then refresh and reconcile: {drift[:6]}")
    if args.action == "join":
        return join(args.names, base)
    if args.action == "prompt":
        state, _ = inspect(args.name, base)
        require(state == "prepared", f"{args.name} already {state}")
        return prompt(args.name, base, tickets[args.name])
    return finish_session(args, base)


def finish_session(args, base):
    name = args.name
    state, changes = inspect(name, base)
    if args.action == "check":
        print(name, state, *changes, sep="\n")
    if args.action == "start":
        require(state == "prepared", f"{name} already {state}")
        require(args.owner.strip() and args.owner.isprintable(), "Specify a session name")
        write_once(WORK / f"{name}.start.json", {"basis": digest(base), "session": name,
                   "owner": args.owner, "started": stamp()})
        print(WORK / name, *territory(name), "evidence/", "RETURN.md", sep="\n")
    if args.action == "handoff":
        require(state.startswith("started "), f"{name} is {state}")
        report = WORK / name / "RETURN.md"
        require("RETURN.md" in changes and report.read_text().strip(), "Supply RETURN.md first")
        record = {"start": read(WORK / f"{name}.start.json"), "returned": stamp(), "changes": changes}
        write_once(WORK / f"{name}.return.json", record)
        print("Writer return recorded", digest(record), "Pending reconciliation and independent review.")


def main():
    # Serialize claims and refresh. No client can claim a board during rotation.
    lock = HERE / ".coordinating"
    try:
        lock.mkdir()
    except FileExistsError:
        raise ValueError("Board busy. Retry after the current command finishes.") from None
    try:
        run()
    finally:
        lock.rmdir()


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, KeyError) as error:
        sys.exit(str(error))
