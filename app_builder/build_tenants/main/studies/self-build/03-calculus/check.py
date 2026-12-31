"""Test only verified copies. Never import a mutable neighbouring study."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MAIN = Path("build_tenants/main")
MANIFEST = "c41f1b69563a95fa7e8306886c084a831fffbb9a1049034acab812ea199cb3ae"
STUDIES = "build_tenants/main/studies/"
GROUPS = ("examples/", "build_tenants/main/code/", STUDIES + "navigation-calculus-5/")
FILES = {"build_tenants/main/" + name for name in ("package.json", "package-lock.json", "tsconfig.json")}
FILES.update(STUDIES + name for name in (
    "world-canvas/workspace.mjs", "world-canvas/candidate/machine.ts",
    "world-canvas/trial/evidence-v3.3.6.json", "one-world-review/README.md"))
FILES.update("specification/requirements/" + name + ".md" for name in
             ("CANVAS_FLOWS", "USE_CASES", "TRADE", "COMPUTATIONAL_PATTERNS", "STDO_4", "UX"))
FILES.update(("scripts/t001-transfer/README.md", "scripts/t001-transfer/continuity.ts",
              "contracts/POC.md", "stdo_app_builder.json"))


def checked(path, digest):
    data = path.read_bytes()
    if path.is_symlink() or hashlib.sha256(data).hexdigest() != digest:
        raise SystemExit(f"invalid_basis {path.name}")
    return data


def run():
    start = time.monotonic()
    manifest = json.loads(checked(HERE.parent / "01-baseline/manifest.json", MANIFEST))
    with tempfile.TemporaryDirectory(prefix="calculus-") as tmp:
        root = Path(tmp)
        selected = FILES | {p[12:] for p in manifest["files"]
                            if p.startswith("app_builder/") and p[12:].startswith(GROUPS)}
        for name in sorted(selected):
            meta = manifest["files"]["app_builder/" + name]
            data = checked(ROOT / name, meta["sha256"])
            (root / name).parent.mkdir(parents=True, exist_ok=True)
            (root / name).write_bytes(data)
        print(f"{len(selected)} baseline files matched", file=sys.stderr)
        dependencies = ROOT / MAIN / "node_modules"
        lock = json.loads((root / MAIN / "package-lock.json").read_text())["packages"]
        for package in ("zod", "typescript", "react", "esbuild"):
            ver = json.loads((dependencies / package / "package.json").read_text())["version"]
            if ver != lock["node_modules/" + package]["version"]:
                raise SystemExit("unexpected installed version " + package)
        (root / MAIN / "node_modules").symlink_to(dependencies, target_is_directory=True)
        study = root / HERE.relative_to(ROOT)
        shutil.copytree(HERE, study)
        subprocess.run(["node", dependencies / "typescript/bin/tsc", "-p", "."],
                       cwd=study, check=True, timeout=30, stdout=sys.stderr)
        subprocess.run(["node", "--max-old-space-size=384", "check.mjs", *sys.argv[1:]],
                       cwd=study, check=True, timeout=30)
    print(f"elapsed {time.monotonic() - start:.2f}s", file=sys.stderr)


if __name__ == "__main__":
    run()
