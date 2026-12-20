"""Bind a fresh Product subdirectory using the installed STDO Skills manager."""

import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parents[1]


def run(*args):
    return subprocess.check_output(args, cwd=HERE, text=True)


def bind(prefix):
    doctor = prefix / "bin/stdo-sdlc"
    pin = HERE / ".stdo-sdlc.local"
    if pin.exists() or pin.is_symlink():
        print(run(doctor, "doctor", HERE), end="")
        return
    profile = json.loads((HERE / ".stdo-sdlc.json").read_text())
    if (profile["host"], profile["definition"]) != ("codex", "stdo_app_builder.json"):
        raise SystemExit("Unexpected App Builder profile.")
    definition = HERE / profile["definition"]
    stack = json.loads(run(doctor, "doctor"))
    manager = prefix / "bin/stdo"
    method = json.loads(run(manager, "status", "--definition", definition, "--verify"))
    if (not method["installed"] or not method["valid"] or method["failures"]
            or method["manifest_sha256"] != stack["manifest"]
            or stack["builder"] != "3.3.3-dev.1" or stack["method"] != "v3.3.2"):
        raise SystemExit("Use the documented App Builder development installation.")
    run(prefix / "bin/stdo-builder", "registry", HERE)
    python = prefix / "manager/bin/python"
    skills = prefix / "products/stdo_skills"
    manage = [python, "-I", "-B", skills / "scripts/manage_skills.py"]
    options = ["--package", skills, "--workspace", HERE, "--host", profile["host"],
               "--definition", definition, "--method-root", method["path"],
               "--stdo", manager, "--python", python,
               "--purpose-context", prefix / "products/purpose_context"]
    plan = json.loads(run(*manage, "plan", *options))
    local = [pin.name, ".agents/stdo-skills.receipt.json"]
    for target in local + [f".agents/{part}/" for part in plan["roots"]]:
        if subprocess.run(["git", "check-ignore", "-q", "--", target], cwd=HERE).returncode:
            raise SystemExit(f"Git must ignore {target} before binding.")
    installed = json.loads(run(*manage, "install", *options))
    if installed["status"] != "installed":
        raise SystemExit("Skills installation incomplete.")
    digest = installed["receipt_sha256"]
    run(*manage, "verify", "--workspace", HERE, "--host", profile["host"],
        "--receipt-sha256", digest)
    with pin.open("x") as out:
        out.write(digest + "\n")
    print(run(doctor, "doctor", HERE), end="")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 scripts/bind.py /path/to/private/prefix")
    bind(Path(sys.argv[1]).expanduser().resolve(strict=True))
