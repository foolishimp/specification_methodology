"""Run only the checked sample and local probes in a disposable tenant."""
from hashlib import sha256
import json
from pathlib import Path
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory

here = Path(__file__).resolve().parent
root = here.parents[4]
main = Path("build_tenants/main")


def copy(source, expected=None):
    body = source.read_bytes()
    if source.is_symlink() or (expected and sha256(body).hexdigest() != expected):
        raise SystemExit(f"invalid_basis {source.name}")
    dest = tmp / source.relative_to(root)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(body)
    return body


with TemporaryDirectory(prefix="effects-") as folder:
    tmp = Path(folder)
    study = tmp / here.relative_to(root)
    for line in (here / "inputs.sha256").read_text().splitlines():
        digest, name = line.split("  ")
        copy(here.parent / name.removeprefix("../"), digest)
    # Reuse the previous study's exact baseline selection, without running its CLI.
    old = runpy.run_path(str(study.parent / "03-calculus/check.py"))
    entries = json.loads(copy(here.parent / "01-baseline/manifest.json", old["MANIFEST"]))["files"]
    selected = old["FILES"] | {p[12:] for p in entries if p.startswith("app_builder/")
                               and p[12:].startswith(old["GROUPS"])}
    for name in sorted(selected):
        copy(root / name, entries["app_builder/" + name]["sha256"])
    modules = root / main / "node_modules"
    lock = json.loads((tmp / main / "package-lock.json").read_text())["packages"]
    for package in ("typescript", "zod", "react", "esbuild"):
        version = json.loads((modules / package / "package.json").read_text())["version"]
        if version != lock["node_modules/" + package]["version"]:
            raise SystemExit(f"wrong version {package}")
    (tmp / main / "node_modules").symlink_to(modules, target_is_directory=True)
    for source in here.iterdir():
        if source.suffix in (".ts", ".mjs", ".json"):
            copy(source)
    print(f"{len(selected)} baseline files matched", file=sys.stderr)
    subprocess.run(["node", modules / "typescript/bin/tsc", "-p", "."], cwd=study,
                   check=True, timeout=30, stdout=sys.stderr)
    subprocess.run(["node", "--max-old-space-size=384", "check.mjs", *sys.argv[1:]],
                   cwd=study, check=True, timeout=30)
