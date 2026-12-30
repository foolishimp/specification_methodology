"""Resolve the installed Method and optional components for a single Product."""
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess

PREFIX = Path(__file__).resolve().parents[1]
SKILLS = Path(os.environ.get("STDO_SKILLS_PREFIX", PREFIX)).resolve()
CONTEXT = Path(os.environ.get("STDO_CONTEXT_PREFIX", PREFIX)).resolve()


def selected(definition):
    cmd = [PREFIX / "bin/stdo", "status", "--definition", definition, "--verify"]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode:
        raise ValueError(result.stderr or result.stdout)
    status = json.loads(result.stdout)
    if (not status["valid"] or not status["installed"] or status["failures"]
            or Path(status["definition"]).resolve() != definition.resolve()):
        raise ValueError("The selected Product has no verified installed Method")
    root = Path(status["path"])
    if sha256((root / "manifest.json").read_bytes()).hexdigest() != status["manifest_sha256"]:
        raise ValueError("The selected Method changed")
    return root


def components(method):
    index = CONTEXT / "contexts" / sha256((method / "manifest.json").read_bytes()).hexdigest()
    context = index / "purpose_context"
    pin = (index / "manifest.sha256").read_text().strip()
    if sha256((context / "PUBLIC_MANIFEST.json").read_bytes()).hexdigest() != pin:
        raise ValueError("The selected Purpose Context manifest changed")
    return context, pin


def skills_package():
    root = SKILLS / "products/stdo_skills"
    inventory = (root / "INVENTORY.json").read_bytes()
    if sha256(inventory).hexdigest() != (SKILLS / "lib/skills.sha256").read_text().strip():
        raise ValueError("The selected Skills inventory changed")
    record = json.loads(inventory)
    if record["kind"] != "stdo-skills.module-package/1":
        raise ValueError("Select a reusable Skills package")
    for member in record["files"]:
        path = root / member["path"]
        if (not path.resolve().is_relative_to(root) or path.is_symlink()
                or sha256(path.read_bytes()).hexdigest() != member["sha256"]):
            raise ValueError("Selected Skills member changed")
    return root


PREVIOUS = {"uri": "stdo://releases/v3.3.6/",
            "manifest_sha256": "1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba"}
PREVIOUS_CONTEXT = "1965aee864e67d041d82ddef7d2eec17f6d52113230f63ab704c4f7fcfceda82"
