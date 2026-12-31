"""Offline comparison in a disposable restore, using trusted local dependencies."""
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from time import monotonic
from zipfile import ZipFile

here = Path(__file__).resolve().parent
base = runpy.run_path(str(here / "baseline.py"))
require, digest = base["require"], base["digest"]
main = Path(base["TENANT"])
nav = base["NAV"]


def history(root):
    reviews = root / "app_builder" / main / "studies/navigation-calculus-5/reviews"
    with ZipFile(reviews / "initial/changed.zip") as patch:
        for phase, count in [("", 447), ("initial", 441)]:
            lines = (reviews / phase / "review-inputs.sha256").read_text().splitlines()
            require(len(lines) == count, "review list changed")
            used = set()
            omitted = prior = 0
            for line in lines:
                expected, name = line.split("  ", 1)
                if name.startswith(".claude/"):
                    omitted += 1
                    continue
                if phase and name in patch.namelist():
                    data = patch.read(name)
                    used.add(name)
                elif (root / "head" / name).is_file():
                    data = (root / "head" / name).read_bytes()
                    prior += 1
                else:
                    data = (root / "app_builder" / name).read_bytes()
                require(digest(data) == expected, "historical input " + name)
            require(prior == 5 and len(used) == (17 if phase else 0), "wrong overlay")
            print(phase or "final", "review", count - omitted, "matched of", count,
                  "including", prior, "HEAD and", len(used), "patch files. Client omissions", omitted)


def dependency_copy(src, tenant):
    dest = tenant / "node_modules"
    for link in src.rglob("*"):
        if link.is_symlink():
            require(not link.readlink().is_absolute() and link.resolve(strict=True).is_relative_to(src),
                    "external dependency link " + str(link))
    shutil.copytree(src, dest, symlinks=True)
    packages = json.loads((tenant / "package-lock.json").read_bytes())["packages"]
    checked = 0
    for key, record in packages.items():
        if not key:
            continue
        path = tenant / key / "package.json"
        if not path.exists() and record.get("optional"):
            continue
        require(json.loads(path.read_bytes())["version"] == record["version"], "version " + key)
        checked += 1
    print("Installed versions matched", checked, "of", len(packages) - 1, "lock entries, rest optional")


def tamper(root):
    sample = root / "app_builder/examples/project-recovery/models.json"
    original = sample.read_bytes()
    sample.write_bytes(original[:-1] + bytes([original[-1] ^ 1]))
    try:
        base["verify"](root)
    except ValueError as error:
        require(str(error) == "restored file mismatch app_builder/examples/project-recovery/models.json",
                str(error))
        print("Rejected one-bit change to restored models")
    else:
        raise ValueError("accepted corrupted models")
    sample.write_bytes(original)
    base["verify"](root)


def smoke(tmp, modules):
    root = tmp / "restore"
    app = root / "app_builder"
    tenant = app / main
    env = dict(PATH=os.environ["PATH"], HOME=str(tmp), TMPDIR=str(tmp),
               npm_config_offline="true", npm_config_update_notifier="false")

    def run(*args, cwd=tenant, stdin=None):
        result = subprocess.run(args, cwd=cwd, env=env, input=stdin, text=True,
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        if result.returncode:
            raise SystemExit(result.stdout)
        return result.stdout.strip()

    base["verify"](root, True)
    tamper(root)
    history(root)
    print(run(sys.executable, "-IB", "scripts/check_stdo4.py", cwd=app))
    dependency_copy(modules, tenant)
    print(run("node", "-p", "process.version+' '+process.platform+' '+process.arch"),
          "npm", run("npm", "--version"))
    old = tmp / "previous"
    (tenant / "dist").rename(old)
    print(run("npm", "run", "build"))
    print(run("node", "--input-type=module", "-", stdin=(here / "projects.mjs").read_text()))
    print(run("node", "parallel/check.mjs"))
    paths = sorted(str(f.relative_to(tenant)) for pattern in
                   ("tests/*.test.ts", "parallel/*.test.mjs", "studies/lifecycles/model.test.mjs",
                    "studies/world-canvas/*.test.mjs") for f in tenant.glob(pattern))
    tests = run("node", "--test", "--test-reporter=tap", *paths)
    print(len(paths), "test files", "\n".join(tests.splitlines()[-8:]))
    for name in [*nav[:-1], "world-canvas", "one-world-play", "one-world-ux", "project-play"]:
        run("node", "studies/" + name + "/build.mjs")
    run("node", "build.mjs", cwd=tenant / "studies/lifecycles")
    result = run("node", "studies/" + nav[-1] + "/verify.mjs", "--node-only")
    print("Navigation 5", "\n".join(line for line in result.splitlines()
                                     if line.startswith(("# ", "ℹ ")) and
                                     any(k in line for k in ("tests ", "pass ", "fail ", "skipped "))))
    dist = tenant / "dist"
    expected = {Path(n + ".html") for n in ("index", "play", "sidecar", "embed", "review")}
    lab = Path("multiverse-lab")
    for n in nav:
        expected.update((lab / n / "index.html", lab / n / "dataset.json"))
    expected.add(lab / "world-canvas/index.html")
    for name in ("lifecycles", "one-world", "one-world-ux", "project-play"):
        expected.add(lab / name / "index.html")
    expected.add(lab / "lifecycles/LICENSES.txt")
    # This historical companion is now inlined by the Play builder.
    licences = lab / "one-world/LICENSES.txt"
    names = ("react", "react-dom", "scheduler", "@fontsource-variable/geist")
    combined = "\n\n".join(name + "\n" + (tenant / "node_modules" / name / "LICENSE").read_text()
                            for name in names)
    require(combined.encode() == (old / licences).read_bytes(), "Play licences changed")
    print("Matched separate Play licence file from installed texts")
    for path in sorted(expected):
        data = (dist / path).read_bytes()
        require(data == (old / path).read_bytes(), "rebuild changed " + str(path))
        print(digest(data), path)
    data = json.loads((dist / lab / nav[-1] / "dataset.json").read_bytes())
    nodes = data["nodes"]
    worlds = {c["ref"]: nodes[c["ref"]]["title"] for c in nodes[data["root"]]["children"]}
    require(len(nodes[data["root"]]["children"]) == 7 and worlds == {
        "method": "STDO & Builder", "harbour": "Harbour Works", "oil": "Oil & power",
        "mv": "Multiverse", "compute": "Cloud & compute", "chain": "Capital to crops",
        "trade": "Trading desk"}, "world membership")
    print(worlds, len(nodes), "nodes", len(data["sources"]), "sources", data["revision"])


if __name__ == "__main__":
    start = monotonic()
    with TemporaryDirectory(prefix="mv039-") as folder:
        modules = Path(sys.argv[1]) if len(sys.argv) > 1 else base["ROOT"] / main / "node_modules"
        smoke(Path(folder).resolve(), modules.resolve(strict=True))
    print("Smoke passed in", round(monotonic() - start, 2), "seconds")
