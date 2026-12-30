#!/usr/bin/env python3
"""Install a verified development archive in a fresh private prefix."""
from hashlib import sha256
from pathlib import Path
import argparse
import json
import os
import shutil
import subprocess
import sys
import tarfile

HERE = Path(__file__).resolve().parent


def files():
    result = {}
    for p in HERE.rglob("*"):
        if p.is_symlink():
            raise ValueError("Unexpected link " + str(p))
        if p.is_file() and p != HERE / "CONTENTS.json":
            result[p.relative_to(HERE).as_posix()] = sha256(p.read_bytes()).hexdigest()
    return result


def run(*cmd, cwd=None, quiet=False):
    p = subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE if quiet else None, text=True)
    if p.returncode:
        if p.stdout:
            print(p.stdout[-1200:], file=sys.stderr)
        p.check_returncode()
    return p.stdout


def launcher(prefix, name, invoke):
    p = prefix / "bin" / name
    p.write_text('''#!/bin/sh
set -eu
p=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd -P)
export STDO_PREFIX="$p" STDO_STATE="$p/state" STDO_STORE="$p/store"
export STDO_BETA_PYTHON_BIN="$p/manager/bin" PYTHONDONTWRITEBYTECODE=1
export PATH="$p/bin:$p/manager/bin:$PATH"
exec ''' + invoke + ' "$@"\n')
    p.chmod(0o755)


COMPONENTS = ("method", "context", "skills", "builder", "lean")


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def runtime(p, wheels):
    py = p / "manager/bin/python"
    run(sys.executable, "-IB", "-m", "venv", p / "manager")
    extra = ["--no-index", "--find-links", wheels] if wheels else []
    run(py, "-IB", "-m", "pip", "install", "--disable-pip-version-check", "--only-binary=:all:",
        "--no-deps", *extra, "-r", HERE / "dependencies.txt", quiet=True)
    run(py, "-IB", "-m", "pip", "check", quiet=True)


def manager(p):
    lib = p / "lib"
    for item in ("manager.py", "project.py", "delivery.py", "migrate.py", "selection.py", "basis.json"):
        shutil.copyfile(HERE / item, lib / item)
    shutil.copytree(HERE / "stdo_toolchain", lib / "stdo_toolchain")
    for command, program in (("stdo", "manager"), ("setup-project", "project"),
                             ("stdo-delivery", "delivery"), ("stdo-migrate", "migrate")):
        launcher(p, command, '"$p/manager/bin/python" -IB "$p/lib/' + program + '.py"')
    run("git", "init", "--bare", "-q", p / "method.git")


def add_method(p, binding, source):
    cut = binding["uri"].rstrip("/").split("/")[-1]
    repo = p / "method.git"
    tag = "refs/tags/specification_methodology/" + cut
    run("git", "-C", repo, "fetch", "-q", "--no-tags", source, tag + ":" + tag)
    stdo = p / "bin/stdo"
    run(stdo, "install", cut, "--repository", repo, "--manifest-sha256", binding["manifest_sha256"], quiet=True)
    result = json.loads(run(stdo, "verify", cut, quiet=True))
    if (not result.get("valid") or result.get("failures")
            or result.get("manifest_sha256") != binding["manifest_sha256"]):
        raise ValueError(result)


def add_context(p, binding, source, pin):
    public = source / "PUBLIC_MANIFEST.json"
    if digest(public) != pin:
        raise ValueError("Unexpected Purpose Context manifest")
    manifest = json.loads(public.read_bytes())
    if manifest["release"]["native_method"] != binding:
        raise ValueError("Context indexes describe a different Method")
    index = p / "contexts" / binding["manifest_sha256"]
    dest = index / "purpose_context"
    for member in manifest["files"] + [{"path": public.name, "sha256": pin}]:
        relative = Path(member["path"])
        if relative.is_absolute() or ".." in relative.parts:
            raise ValueError("Unexpected Purpose Context path")
        target = dest / relative
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copyfile(source / relative, target)
        if digest(target) != member["sha256"]:
            raise ValueError("Purpose Context member differs " + str(relative))
    (index / "manifest.sha256").write_text(pin + "\n")


def kit(p, binding, builder, offline):
    name = "stdo-" + binding["uri"].rstrip("/").split("/")[-1][1:]
    lean = {"lean", "stdo", "consumer", "lake-manifest.json", "lakefile.toml", "lean-toolchain",
            "graph.jsonl", "interface.jsonl", "INTERFACE.md", "ORIGIN.json", "origins.json", "LICENSE"}
    with tarfile.open(HERE / (name + ".tar.gz")) as archive:
        members = archive.getmembers()
        if not all(m.isfile() and m.name.startswith(name + "/") for m in members):
            raise ValueError("Invalid kit members")
        if not builder:
            members = [m for m in members if m.name.split("/")[1] in lean or m.name.endswith(".lean")]
        archive.extractall(p, members=members, filter="data")
    (p / name).rename(p / "kit")
    if not builder:
        return
    os.environ["STDO_BETA_PYTHON_BIN"] = str(p / "manager/bin")
    os.environ["STDO_PREFIX"] = str(p)
    run(p / "kit/bin/setup", *([] if offline else ["--online"]), quiet=True)
    for tool in ("builder", "worldmodel"):
        launcher(p, "stdo-" + tool, '"$p/kit/bin/' + tool + '"')
    profiles = json.loads(run(p / "bin/stdo-builder", "guide", p / "kit", quiet=True))
    if set(profiles["profiles"]) != {"worldmodel", "sdlc"} or profiles["mayLaunch"] is not False:
        raise ValueError("Missing or unsafe guided profiles")


def install(p, args):
    sys.path.insert(0, str(HERE))
    from selection import PREVIOUS, PREVIOUS_CONTEXT

    selected = set(args.components)
    old = args.include_prefix
    (p / "lib").mkdir()
    (p / "bin").mkdir()
    binding = json.loads((HERE / "basis.json").read_bytes())
    methods = []
    if selected & {"method", "builder"}:
        runtime(p, args.wheelhouse)
    if "method" in selected:
        manager(p)
        add_method(p, binding, HERE / "method.bundle")
        methods.append(binding)
        if old:
            add_method(p, PREVIOUS, old / "method.git")
            methods.append(PREVIOUS)
    if "context" in selected:
        pc = HERE / "products/purpose_context"
        add_context(p, binding, pc, digest(pc / "PUBLIC_MANIFEST.json"))
        if old:
            add_context(p, PREVIOUS, old / "products/purpose_context", PREVIOUS_CONTEXT)
    if "skills" in selected:
        skills = p / "products/stdo_skills"
        shutil.copytree(HERE / "products/stdo_skills", skills)
        (p / "lib/skills.sha256").write_text(digest(skills / "INVENTORY.json") + "\n")
    if selected & {"builder", "lean"}:
        kit(p, binding, "builder" in selected, args.offline)
    print(json.dumps(dict(status="installed", prefix=str(p), methods=methods,
                          components=sorted(selected), officialRelease=False), indent=2))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("prefix", type=Path)
    ap.add_argument("--wheelhouse", type=Path, help="Local platform wheels for the pinned Python dependencies")
    ap.add_argument("--offline", action="store_true", help="Use only the wheelhouse and populated pnpm store")
    ap.add_argument("--components", nargs="+", choices=COMPONENTS, default=COMPONENTS,
                    help="Default all. Builder includes the full kit. Lean works without Node.")
    ap.add_argument("--include-prefix", type=Path,
                    help="Also import verified 3.3.6 Method and/or indexes from an offline prefix")
    args = ap.parse_args()
    selected = set(args.components)
    if args.include_prefix:
        if not selected & {"method", "context"}:
            ap.error("--include-prefix applies to Method and Context")
        args.include_prefix = args.include_prefix.expanduser().resolve(strict=True)
    if args.offline and not args.wheelhouse and selected & {"method", "builder"}:
        ap.error("--offline needs --wheelhouse")
    if files() != json.loads((HERE / "CONTENTS.json").read_bytes()):
        ap.error("Installer file inventory differs. Extract a fresh copy.")
    if sys.version_info[:2] != (3, 13) or os.name != "posix":
        ap.error("Use Python 3.13 on a POSIX host")
    if "method" in selected and not shutil.which("git"):
        ap.error("The Method manager needs Git")
    if "builder" in selected and any(not shutil.which(tool) for tool in ("node", "pnpm")):
        ap.error("Builder needs Node 24 and pnpm 10 on PATH")
    for name in tuple(os.environ):
        if name.startswith(("GIT_", "STDO_")):
            del os.environ[name]
    os.environ.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1", GIT_ALLOW_PROTOCOL="file")
    p = args.prefix.expanduser().absolute()
    if p.exists() or p.is_symlink() or p.resolve().is_relative_to(HERE):
        ap.error("Use a new prefix outside the installer directory")
    p = p.resolve()
    p.mkdir(mode=0o700, parents=True)
    try:
        install(p, args)
    except BaseException:
        shutil.rmtree(p)
        raise


if __name__ == "__main__":
    main()
