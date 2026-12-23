"""Bind a fresh Multiverse checkout using the installed STDO Skills manager.

For a changed definition only, --refresh NEW_BACKUP keeps the previous
receipt, pin and generated roots outside the checkout before replacement.
Use a quiet checkout. On interruption retain the backup and partial state.
Compare both with the receipt before reconciling any remaining path.
"""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parents[1]
PIN = HERE / ".stdo-sdlc.local"
RECEIPT = Path(".agents/stdo-skills.receipt.json")
CONFIG = "stdo-skills/CONFIG.json"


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
    """Check the direct Skills stack and separate Builder without starting a run."""
    definition = HERE / "stdo_app_builder.json"
    profile = json.loads((HERE / ".stdo-sdlc.json").read_text())
    if profile != {"profile": "direct", "host": "codex", "definition": definition.name}:
        raise SystemExit("Expected the direct Multiverse profile.")
    stack = json.loads(run(prefix / "bin/stdo-sdlc", "doctor"))
    manager = prefix / "bin/stdo"
    method = json.loads(run(manager, "status", "--definition", definition, "--verify"))
    if (stack["status"] != "verified" or not method["installed"] or not method["valid"]
            or method["failures"] or method["manifest_sha256"] != stack["manifest"]
            or stack["manifest"] != "14b5570a16ac6060b5c75479556c4bf92899e5b3d265e6d11eba1854398df383"
            or stack["inventory_sha256"] != "291267f89160b36b85bb4da616bea3179e3b81c4a58839a48f262f41a431dbf1"
            or stack["builder"] != "3.3.3-dev.w52b.g771c83dda8"):
        raise SystemExit("Use the full W52P installation with the published Method.")
    settings = json.loads((HERE / ".stdo-builder/settings.json").read_text())
    release = settings["builder"]
    standalone = prefix.parent / "standalone"
    builder = standalone / "bin/stdo-builder"
    package = standalone / "lib/stdo-builder" / ("stdo-builder-" + stack["builder"])
    manifest = package / "manifest.json"
    if (standalone.resolve() == prefix or settings.get("requireMethodSections") is not True
            or settings["definition"] != definition.name
            or release != json.loads((prefix / "sdlc.json").read_text())["builder_identity"]
            or sha(manifest) != release["manifest_sha256"]
            or run(builder, "--version").strip() != "stdo-builder v" + release["version"]):
        raise SystemExit("Expected the separate recorded Builder with required Method readings.")
    for item in json.loads(manifest.read_text())["files"]:
        if item["path"].startswith("lib/"):
            member = package / item["path"][4:]
            if member.is_symlink() or sha(member) != item["sha256"]:
                raise SystemExit(f"Standalone Builder differs at {member}.")
    run(builder, "registry", HERE)
    return stack, method


def bind(prefix, backup=None):
    stack, method = installation(prefix)
    doctor = prefix / "bin/stdo-sdlc"
    manager = prefix / "bin/stdo"
    definition = HERE / "stdo_app_builder.json"
    if PIN.exists() or PIN.is_symlink():
        if backup is None or json.loads((HERE / ".agents" / CONFIG).read_text())[
                "native_method"]["definition_sha256"] == sha(definition):
            print(run(doctor, "doctor", HERE), end="")
            return
    elif backup is not None:
        raise SystemExit("No previous receipt pin. Bind a fresh checkout without --refresh.")
    python = prefix / "manager/bin/python"
    skills = prefix / "products/stdo_skills"
    manage = [python, "-I", "-B", skills / "scripts/manage_skills.py"]
    options = ["--package", skills, "--host", "codex",
               "--definition", definition, "--method-root", method["path"],
               "--stdo", manager, "--python", python,
               "--purpose-context", prefix / "products/purpose_context"]
    if backup is not None:
        refresh(backup, manage, options)
    plan = json.loads(run(*manage, "plan", "--workspace", HERE, *options))
    if plan["package_sha256"] != stack["skills_inventory_sha256"]:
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
    print(run(doctor, "doctor", HERE), end="")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prefix", type=Path)
    parser.add_argument("--refresh", type=Path, metavar="NEW_BACKUP")
    args = parser.parse_args()
    bind(args.prefix.expanduser().resolve(strict=True), args.refresh)
