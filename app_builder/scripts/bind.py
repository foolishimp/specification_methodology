"""Bind a fresh Multiverse checkout using the installed STDO Skills manager.

The modular installer derives both host receipts from its verified inputs.
The local receipt pin and --refresh belong to the 3.3.6 release adapter.
For a changed legacy definition only, --refresh NEW_BACKUP keeps the previous
receipt, pin and generated roots outside the checkout before replacement.
Use a quiet checkout. On interruption retain the backup and partial state.
Compare both with the receipt before reconciling any remaining path.
"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parents[1]
PIN = HERE / ".stdo-sdlc.local"
RECEIPT = Path(".agents/stdo-skills.receipt.json")
CONFIG = "stdo-skills/CONFIG.json"
METHOD_SHA = "1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba"
SKILLS_SHA = "a8a8cfcc25cc55206ce2bbfa64ba296c461d54fb0f01fc8248f27766976300fd"
CONTEXT_SHA = "1965aee864e67d041d82ddef7d2eec17f6d52113230f63ab704c4f7fcfceda82"
BETA_METHOD_SHA = "60288f1218a85552c59494742c43ab35d47ef21bd5e7dad8bc8aafa8705a1fa5"
BETA_SKILLS_SHA = "b5c04be4d5a23f43e861590fc578c89dfa41828da5c537711b3924bf4a78944a"
BETA_CONTEXT_SHA = "8db30bdddc525377105145b6fed439b49cddac4661c027ec53994eb42e86019e"
BUILDER = {
    "version": "3.3.3-dev.w52b.g771c83dda8",
    "manifest_sha256": "333db4807d375d2ab4615b263b70997cbe9fa647d115679baef8599721b512b5",
}


def run(*args):
    return subprocess.check_output(args, cwd=HERE, text=True)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def ignored(roots):
    for target in [PIN.name, str(RECEIPT), *(f".agents/{part}/" for part in roots)]:
        if (subprocess.run(["git", "check-ignore", "-q", "--", target], cwd=HERE).returncode
                or run("git", "ls-files", "--", target)):
            raise SystemExit(f"Git must ignore {target} before binding.")


def snapshot(where, receipt, digest):
    """Check the actual tree, including unowned empty directories and symlinks."""
    base = where / ".agents"
    paths = [where / PIN.name, where / RECEIPT, base, base / "skills"]
    if (any(p.is_symlink() for p in paths) or paths[0].read_text().strip() != digest
            or sha(paths[1]) != digest):
        raise SystemExit("Local Skills pin, receipt or root differs.")
    actual = {}
    for name in receipt["roots"]:
        root = base / name
        if root.is_symlink() or not root.is_dir():
            raise SystemExit(f"Unsafe generated root {root}")
        for path in root.rglob("*"):
            if path.is_symlink() or (path.is_dir() and not any(path.iterdir())):
                raise SystemExit(f"Unexpected path {path}")
            if not path.is_dir():
                if not path.is_file():
                    raise SystemExit(f"Unexpected file type {path}")
                actual[path.relative_to(base).as_posix()] = sha(path)
    if actual != receipt["files"]:
        raise SystemExit("Generated files changed. Preserve local changes before refresh.")


def refresh(backup, manage, options):
    """Permit only a Product digest change under this exact local package."""
    repo = Path(run("git", "rev-parse", "--show-toplevel").strip()).resolve()
    backup = backup.expanduser().absolute()
    if (backup.is_symlink() or backup.exists() or repo in backup.resolve().parents
            or not backup.parent.is_dir()):
        raise SystemExit("Choose a new backup directory outside the checkout under an existing parent.")
    digest = PIN.read_text().strip()
    receipt = json.loads((HERE / RECEIPT).read_text())
    # Generate the exact expected owner list and configuration away from the checkout.
    with TemporaryDirectory(dir=backup.parent) as temp:
        run(*manage, "install", "--workspace", temp, *options)
        expected = json.loads((Path(temp) / RECEIPT).read_text())
        expected_config = json.loads((Path(temp) / ".agents" / CONFIG).read_text())
    if receipt["roots"] != expected["roots"]:
        raise SystemExit("Ownership roots differ. Preserve the existing installation.")
    ignored(expected["roots"])
    snapshot(HERE, receipt, digest)
    old = json.loads((HERE / ".agents" / CONFIG).read_text())
    old["native_method"]["definition_sha256"] = expected_config["native_method"]["definition_sha256"]
    expected["files"][CONFIG] = receipt["files"][CONFIG]
    if old != expected_config or receipt != expected:
        raise SystemExit("Refresh supports only a changed Product digest in the same installation.")

    backup.mkdir(mode=0o700)
    (backup / ".agents").mkdir()
    for path in (PIN.name, RECEIPT):
        shutil.copy2(HERE / path, backup / path)
    for part in receipt["roots"]:
        shutil.copytree(HERE / ".agents" / part, backup / ".agents" / part, symlinks=True)
    snapshot(backup, receipt, digest)
    print(f"Verified previous local binding at {backup}", flush=True)
    run(*manage, "remove", "--workspace", HERE, "--host", "codex", "--receipt-sha256", digest)
    if PIN.is_symlink() or PIN.read_text().strip() != digest:
        raise SystemExit("Pin changed. Preserve and reconcile the partial refresh.")
    PIN.unlink()


def installation(prefix):
    """Verify the selected release and, when configured, the standalone Builder."""
    definition = HERE / "stdo_app_builder.json"
    profile = json.loads((HERE / ".stdo-sdlc.json").read_text())
    if profile != {"profile": "direct", "host": "codex", "definition": definition.name}:
        raise SystemExit("Expected the direct Multiverse profile.")
    method = json.loads(run(prefix / "bin/stdo", "status", "--definition", definition, "--verify"))
    if method["cut"] == "v4.0.0-beta.4":
        manifest, skills, context = BETA_METHOD_SHA, BETA_SKILLS_SHA, BETA_CONTEXT_SHA
        provider = prefix / "contexts" / manifest / "purpose_context"
    elif method["cut"] == "v3.3.6":
        manifest, skills, context = METHOD_SHA, SKILLS_SHA, CONTEXT_SHA
        provider = prefix / "products/purpose_context"
    else:
        raise SystemExit("This Multiverse checkout has no verified adapter for the selected Method.")
    if (not method["installed"] or not method["valid"] or method["failures"]
            or Path(method["definition"]) != definition
            or method["manifest_sha256"] != manifest
            or method["basis"] != f'stdo://releases/{method["cut"]}/'
            or Path(method["path"]) != prefix / "store/releases" / method["cut"]
            or sha(prefix / "products/stdo_skills/INVENTORY.json") != skills
            or sha(provider / "PUBLIC_MANIFEST.json") != context):
        raise SystemExit("Expected the project's selected Method and matching Skills and Purpose Context.")
    if os.environ.get("STDO_BUILDER_PREFIX"):
        inspect_builder(Path(os.environ["STDO_BUILDER_PREFIX"]).resolve(strict=True), prefix)
    return method


def inspect_builder(standalone, prefix):
    """Check Multiverse's separately pinned Builder without starting a run."""
    settings = json.loads((HERE / ".stdo-builder/settings.json").read_text())
    release = settings["builder"]
    builder = standalone / "bin/stdo-builder"
    package = standalone / "lib/stdo-builder" / ("stdo-builder-" + BUILDER["version"])
    manifest = package / "manifest.json"
    if (standalone.resolve() == prefix or settings.get("requireMethodSections") is not True
            or settings["definition"] != "stdo_app_builder.json"
            or release != BUILDER
            or sha(manifest) != release["manifest_sha256"]
            or run(builder, "--version").strip() != "stdo-builder v" + release["version"]):
        raise SystemExit("Expected the separate recorded Builder with required Method readings.")
    for item in json.loads(manifest.read_text())["files"]:
        if item["path"].startswith("lib/"):
            member = package / item["path"][4:]
            if member.is_symlink() or sha(member) != item["sha256"]:
                raise SystemExit(f"Standalone Builder differs at {member}.")
    run(builder, "registry", HERE)


def verify_checkout(prefix):
    """Check the local receipt and derive the expected one from the release."""
    definition = HERE / "stdo_app_builder.json"
    basis = json.loads(definition.read_bytes())["constitution"]["stdo"]["basis"]
    if basis["manifest_sha256"] == BETA_METHOD_SHA:
        # A plan to install a missing host also exits successfully. Require
        # both before comparing them to independently generated receipts.
        receipts = {}
        for host, folder in (("codex", ".agents"), ("claude", ".claude")):
            path = HERE / folder / "stdo-skills.receipt.json"
            if not path.is_file() or path.is_symlink():
                raise SystemExit(f"Missing regular {host} receipt.")
            record = json.loads(path.read_bytes())
            if record["host"] != host or record["package_sha256"] != BETA_SKILLS_SHA:
                raise SystemExit(f"{host} requires a verified modular installation.")
            receipts[host] = sha(path)
        run(prefix / "bin/setup-project", "plan", definition, "both")
        return {"status": "verified", "manifest": BETA_METHOD_SHA, "receipts": receipts}
    receipt = HERE / RECEIPT
    digest = PIN.read_text().strip()
    snapshot(HERE, json.loads(receipt.read_text()), digest)
    run(prefix / "bin/setup-project", "plan", HERE / "stdo_app_builder.json", "codex")
    return {"status": "verified", "manifest": METHOD_SHA, "receipt_sha256": digest}


def bind(prefix, backup=None):
    method = installation(prefix)
    manager = prefix / "bin/stdo"
    definition = HERE / "stdo_app_builder.json"
    if method["manifest_sha256"] == BETA_METHOD_SHA:
        if backup is not None:
            raise SystemExit("Use stdo-migrate for modular host changes. --refresh is release-only.")
        if not (HERE / RECEIPT).exists() and not (HERE / ".claude/stdo-skills.receipt.json").exists():
            run(prefix / "bin/setup-project", "install", definition, "both")
        print(json.dumps(verify_checkout(prefix)))
        return
    if PIN.exists() or PIN.is_symlink():
        if backup is None or json.loads((HERE / ".agents" / CONFIG).read_text())[
                "native_method"]["definition_sha256"] == sha(definition):
            print(json.dumps(verify_checkout(prefix)))
            return
    elif backup is not None:
        raise SystemExit("No previous receipt pin. Bind a fresh checkout without --refresh.")
    elif (HERE / RECEIPT).is_file() and not (HERE / RECEIPT).is_symlink():
        # setup-project may already have installed the exact release in this checkout.
        run(prefix / "bin/setup-project", "plan", definition, "codex")
        with PIN.open("x") as out:
            out.write(sha(HERE / RECEIPT) + "\n")
        print(json.dumps(verify_checkout(prefix)))
        return
    python = "python3.13"
    skills = prefix / "products/stdo_skills"
    manage = [python, "-I", "-B", skills / "scripts/manage_skills.py"]
    options = ["--package", skills, "--host", "codex",
               "--definition", definition, "--method-root", method["path"],
               "--stdo", manager,
               "--purpose-context", prefix / "products/purpose_context"]
    if backup is not None:
        refresh(backup, manage, options)
    plan = json.loads(run(*manage, "plan", "--workspace", HERE, *options))
    if plan["package_sha256"] != SKILLS_SHA:
        raise SystemExit("Unexpected Skills package.")
    ignored(plan["roots"])
    installed = json.loads(run(*manage, "install", "--workspace", HERE, *options))
    if installed["status"] != "installed":
        raise SystemExit("Skills installation incomplete.")
    digest = installed["receipt_sha256"]
    run(*manage, "verify", "--workspace", HERE, "--host", "codex",
        "--receipt-sha256", digest)
    with PIN.open("x") as out:
        out.write(digest + "\n")
    print(json.dumps(verify_checkout(prefix)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prefix", type=Path)
    parser.add_argument("--refresh", type=Path, metavar="NEW_BACKUP")
    args = parser.parse_args()
    bind(args.prefix.expanduser().resolve(strict=True), args.refresh)
