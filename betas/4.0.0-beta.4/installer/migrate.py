"""Plan, apply or reverse one explicitly selected Product migration."""
import argparse
from hashlib import sha256
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

LIB = Path(__file__).resolve().parent
PREFIX = LIB.parent
HOSTS = {"codex": (".agents", "AGENTS.md"), "claude": (".claude", "CLAUDE.md")}
sys.path.insert(0, str(LIB))
from selection import PREVIOUS, selected, skills_package
from stdo_toolchain.errors import StdoError
from stdo_toolchain.git_source import cut_coordinates, normalize_cut
from stdo_toolchain.product_definition import adopted_schema, load_binding
from stdo_toolchain.store import Store


def adapters():
    tool = skills_package() / "scripts/manage_skills.py"
    spec = importlib.util.spec_from_file_location("selected_skills", tool)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def encode(record):
    return (json.dumps(record, indent=2, sort_keys=True) + "\n").encode()


def read(path):
    require(path.is_file() and not any(x.is_symlink() for x in (path, *path.parents)),
            "Expected a regular file without linked ancestors " + str(path))
    return path.read_bytes()


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def run(*args):
    result = subprocess.run(args, text=True, capture_output=True)
    require(not result.returncode, result.stderr or result.stdout or "Project check failed")
    return result.stdout


def save(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        temp.write(data)
    temp = Path(temp.name)
    try:
        if path.exists():
            shutil.copymode(path, temp)
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def fingerprint(root, paths):
    result = {}
    for key in paths:
        p = root / key
        require(not any(item.is_symlink() for item in (p, *p.parents)), "Linked destination " + str(p))
        if p.is_dir():
            result[key] = {file.relative_to(p).as_posix(): sha256(read(file)).hexdigest()
                           for file in p.rglob("*") if not file.is_dir() or file.is_symlink()}
        elif p.is_file():
            result[key] = sha256(read(p)).hexdigest()
        else:
            require(not p.exists(), "Unexpected destination " + str(p))
            result[key] = None
    return result


def selection(definition, doc, skills):
    require(Path(doc["product"]["source_project"]) == Path("."), "Select a definition at the Product root")
    hosts = doc["constitution"]["agent_bootstrap"]["targets"]
    clients = [h for h, (_, f) in HOSTS.items() if "./" + f in hosts or f in hosts]
    require(len(clients) == len(hosts) and clients, "Check the declared bootstrap targets")
    require(definition.name not in ("AGENTS.md", "CLAUDE.md") and definition.suffix == ".json",
            "Select a Product Definition JSON file")
    paths = [definition.name]
    for host, (folder, name) in HOSTS.items():
        if skills is None:
            for receipt in ("stdo-skills.receipt.json", "stdo-skills-dev.receipt.json"):
                require(not (definition.parent / folder / receipt).exists(),
                        "Refresh managed Skills with the Method or remove them using their original installer")
            if host in clients:
                paths.append(name)
            continue
        if host not in clients:
            require(not (definition.parent / folder / skills.RELEASE_RECEIPT).exists(),
                    "Existing host absent from bootstrap targets")
            continue
        paths.append(name)
        bundle = [skills.RELEASE_BUNDLE, *("skills/" + s for s in (*skills.CORE, "stdo-context", "stdo-executive"))]
        if host == "claude":
            bundle.append("skills/stdo-refresh")
        paths.extend(folder + "/" + entry for entry in [skills.RELEASE_RECEIPT, *bundle])
    return doc, clients, paths


def check_previous(root, clients, image, skills, basis):
    if skills is None:
        return True
    current = True
    for host in clients:
        folder = HOSTS[host][0]
        receipt = root / folder / skills.RELEASE_RECEIPT
        require(not (root / folder / skills.RECEIPT).exists(), "A development Skills receipt needs reconciliation")
        paths = {k[len(folder)+1:]: v for k, v in image.items() if k.startswith(folder + "/")}
        paths.pop(skills.RELEASE_RECEIPT)
        if not receipt.exists():
            current = False
            require(all(value is None for value in paths.values()), "Unowned Skills collision " + folder)
            continue
        record = json.loads(read(receipt))
        if record.get("kind") == "stdo-skills.module-installation/1":
            skills.owned(argparse.Namespace(workspace=root, host=host,
                                            receipt_sha256=sha256(read(receipt)).hexdigest()))
            config = json.loads(read(root / folder / skills.RELEASE_BUNDLE / "CONFIG.json"))
            require(config["native_method"]["basis"] == basis, "Stale host binding")
            continue
        current = False
        require(basis == PREVIOUS and record.get("host") == host and record.get("kind") == "stdo-skills.release-installation/1"
                and record["release"] == {"version": "3.3.6", "native_method": PREVIOUS}
                and record["package_sha256"] == "a8a8cfcc25cc55206ce2bbfa64ba296c461d54fb0f01fc8248f27766976300fd"
                and sorted(record["roots"]) == sorted(paths), "Unknown predecessor installation " + folder)
        require(all(isinstance(v, dict) for v in paths.values()), "Incomplete Skills tree " + folder)
        found = {k + "/" + n: h for k, values in paths.items() for n, h in values.items()}
        require(found == record["files"], "Local Skills edits detected in " + folder)
    return current


def transfer(root, target, paths):
    for key in paths:
        src, dst = root / key, target / key
        if src.is_dir():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copytree(src, dst)
        elif src.is_file():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)


def clear(root, paths):
    for key in paths:
        p = root / key
        require(not any(x.is_symlink() for x in (p, *p.parents)), "Unexpected link " + key)
        if p.is_dir():
            shutil.rmtree(p)
        else:
            p.unlink(missing_ok=True)


def setup(definition, clients, target, *, method_only, check=False):
    manager = PREFIX / "bin/stdo"
    if method_only:
        if not check:
            run(manager, "bootstrap", "--definition", definition)
        verified = json.loads(run(manager, "bootstrap", "--definition", definition, "--check"))
        require(verified["current"], "Unverified bootstrap targets")
    else:
        choice = "both" if len(clients) == 2 else clients[0]
        if not check:
            run(PREFIX / "bin/setup-project", "install", definition, choice)
        run(PREFIX / "bin/setup-project", "plan", definition, choice)
    status = json.loads(run(manager, "status", "--definition", definition, "--verify"))
    require(status["basis"] == target["uri"] and status["manifest_sha256"] == target["manifest_sha256"]
            and status["valid"] and not status["failures"], "Installed Method verification failed")


def migrate(action, definition, cut, method_only):
    root = definition.parent
    read(definition)
    binding = load_binding(definition)
    skills = None if method_only else adapters()
    doc, clients, paths = selection(definition, binding.document, skills)
    old = fingerprint(root, paths)
    key = sha256(os.fsencode(definition)).hexdigest()
    checkpoint = PREFIX / "state/migrations" / key
    backup = checkpoint / sha256(encode(old)).hexdigest()
    log = checkpoint / "record.json"
    if action == "rollback":
        record = json.loads(read(log))
        require(record["definition"] == str(definition) and record["paths"] == paths,
                "Checkpoint scope differs")
        backup = checkpoint / sha256(encode(record["before"])).hexdigest()
        require(fingerprint(backup, paths) == record["before"], "Backup changed")
        if old == record["before"]:
            return "already restored"
        require(record.get("after") == old, "Project changed since migration. Preserve the edits and reconcile.")
        clear(root, paths)
        transfer(backup, root, paths)
        require(fingerprint(root, paths) == record["before"], "Rollback readback failed")
        return "restored"
    stdo = doc["constitution"]["stdo"]
    if stdo["basis"] != PREVIOUS or (PREFIX / "store/releases" / binding.cut).exists():
        selected(definition)
    cut = normalize_cut(cut)
    verified = json.loads(run(PREFIX / "bin/stdo", "verify", cut))
    require(verified["valid"] and not verified["failures"] and verified["cut"] == cut,
            "Target Method is unavailable or invalid")
    target = dict(uri=Store.release_uri(cut), manifest_sha256=verified["manifest_sha256"])
    current = check_previous(root, clients, old, skills, stdo["basis"])
    if stdo["basis"] == target and current:
        setup(definition, clients, target, method_only=method_only, check=True)
        return "already current"
    version, _ = cut_coordinates(cut)
    stdo.update(selector="stdo://channels/" + version, basis=target)
    schema = Path(verified["path"]) / "standards/schemas/product-definition.schema.json"
    doc["$schema"] = adopted_schema(doc.get("$schema"), json.loads(schema.read_bytes())["$id"], target["uri"])
    updated = (json.dumps(doc, ensure_ascii=False, indent=2) + "\n").encode()
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp).resolve()
        transfer(root, stage, [HOSTS[h][1] for h in clients])
        (stage / definition.name).write_bytes(updated)
        setup(stage / definition.name, clients, target, method_only=method_only)
    print(json.dumps(dict(definition=str(definition), previous=binding.basis_uri, target=target,
                          clients=clients, managed=paths, backup=str(backup)), indent=2))
    if action == "plan":
        return "planned"
    require(fingerprint(root, paths) == old, "Project changed during preflight")
    checkpoint.mkdir(mode=0o700, parents=True, exist_ok=True)
    if not backup.exists():
        with tempfile.TemporaryDirectory(dir=checkpoint) as tmp:
            image = Path(tmp) / "image"
            transfer(root, image, paths)
            require(fingerprint(image, paths) == old, "Backup verification failed")
            image.rename(backup)
    require(fingerprint(backup, paths) == old, "Backup changed")
    require(fingerprint(root, paths) == old, "Project changed while saving backup")
    record = dict(definition=str(definition), paths=paths, before=old)
    save(backup / ".migration-record", encode(record))
    try:
        clear(root, [p for p in paths if p.startswith((".agents/", ".claude/"))])
        save(definition, updated)
        setup(definition, clients, target, method_only=method_only)
        record["after"] = fingerprint(root, paths)
        save(backup / ".migration-record", encode(record))
        save(log, encode(record))
    except BaseException:
        clear(root, paths)
        transfer(backup, root, paths)
        require(fingerprint(root, paths) == old, "Automatic rollback failed")
        raise
    return "migrated"


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("action", choices=("plan", "apply", "rollback"))
    cli.add_argument("definition", type=Path)
    default = json.loads((LIB / "basis.json").read_bytes())["uri"].rstrip("/").split("/")[-1]
    cli.add_argument("--to", help=f"Exact installed target cut (default {default})")
    cli.add_argument("--method-only", action="store_true", help="Refresh bootstrap without managed Skills")
    args = cli.parse_args()
    if args.action == "rollback" and args.to:
        cli.error("rollback restores the latest recorded migration. Omit --to.")
    try:
        print(migrate(args.action, args.definition.absolute(), args.to or default, args.method_only))
    except (StdoError, ValueError, OSError, KeyError) as error:
        sys.exit(str(error))
