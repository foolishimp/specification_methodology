"""Build the portable development beta from one checkout, independently of installed Method stores."""
import argparse
import gzip
import hashlib
import json
import shutil
import subprocess
import tarfile
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
INFO = json.loads((HERE / "ORIGIN.json").read_bytes())
NAME = "stdo-" + INFO["version"]
TS = REPO / INFO["inputs"]["builder"]
GUIDE = REPO / INFO["inputs"]["guide"]
RUNTIME = ("builder.py", "guide.py", "maintenance.py", "members.json",
           "exchange.schema.json", "authority.schema.json", "rules.json")
PAGES = {"candidate/specification/requirements/README.md":
         "bc0860681ef4c145f9c43133db08102784d408c052bb40c98ff57e5a45706226"}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def copy(source, target):
    if source.is_symlink():
        raise ValueError(f"Link in beta input: {source}")
    if source.is_dir():
        for entry in sorted(source.iterdir()):
            if entry.name not in {".lake", "__pycache__", ".DS_Store"}:
                copy(entry, target / entry.name)
    else:
        target.parent.mkdir(exist_ok=True, parents=True)
        shutil.copyfile(source, target)
        target.chmod(0o755 if source.parent.name == "bin" else 0o644)


def compose(root, online):
    if HERE.name != INFO["version"] or INFO["officialRelease"] is not False:
        raise ValueError("Expected a versioned development beta")
    for name in ("LICENSE", "README.md", "INTERFACE.md", "ORIGIN.json",
                 "lakefile.toml", "lean-toolchain", "lake-manifest.json", "stdo",
                 "lean", "graph.jsonl", "interface.jsonl", "origins.json", "verify.py",
                 "compare.mjs", "smoke.py", "consumer", "tests", "back", "starter", "bin"):
        copy(HERE / name, root / name)
    for item in sorted(HERE.glob("*.lean")):
        copy(item, root / item.name)
    copy(GUIDE / "example", root / "example")
    request = root / "example/inspect.json"
    config = json.loads((root / "back/inspect.json").read_bytes())
    config["worldmodel"]["authority"] = "authority.json"
    request.write_bytes((json.dumps(config, indent=2) + "\n").encode())
    dest = root / "builder"
    build = root.parent / "compiler"
    for name in ("package.json", "pnpm-lock.yaml", "tsconfig.json", "tsconfig.build.json", "src"):
        copy(TS / name, build / name)
    mode = "--prefer-offline" if online else "--offline"
    subprocess.run(["pnpm", "install", mode, "--frozen-lockfile", "--ignore-scripts",
                    "--ignore-workspace"], check=True, cwd=build)
    subprocess.run(["pnpm", "build"], check=True, cwd=build)
    for name in ("package.json", "pnpm-lock.yaml", "dist"):
        copy(build / name, dest / name)
    standards = dest / "dist/src/method/standards"
    for name, expected in (json.loads((GUIDE / "members.json").read_bytes()) | PAGES).items():
        source = (HERE / "governance/receiving.md.in" if name in PAGES else
                  REPO / "specification_methodology/v3/build_tenants/common/standards" / name)
        if digest(source) != expected:
            raise ValueError(f"Governance input differs: {name}")
        copy(source, standards / name)
    for name in RUNTIME:
        copy(GUIDE / name, standards / "candidate/development/guided" / name)
    members = sorted(p for p in root.rglob("*") if p.is_file())
    manifest = "".join(f"{digest(p)}  {p.relative_to(root).as_posix()}\n" for p in members)
    (root / "SHA256SUMS").write_bytes(manifest.encode())


def pack(out, online):
    out.mkdir(parents=True, exist_ok=True)
    target = out / (NAME + ".tar.gz")
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp) / NAME
        compose(root, online)
        with target.open("xb") as raw, gzip.GzipFile(filename="", fileobj=raw, mode="wb", mtime=0) as zipped:
            with tarfile.open(fileobj=zipped, mode="w|", format=tarfile.GNU_FORMAT) as tar:
                for p in sorted(root.rglob("*")):
                    if not p.is_file():
                        continue
                    info = tarfile.TarInfo(p.relative_to(root.parent).as_posix())
                    info.size = p.stat().st_size
                    info.mode = 0o755 if p.parent.name == "bin" else 0o644
                    with p.open("rb") as member:
                        tar.addfile(info, member)
    checksum = f"{digest(target)}  {target.name}\n"
    target.with_suffix(".gz.sha256").write_bytes(checksum.encode())
    print(checksum, end="")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("output", type=Path)
    cli.add_argument("--online", action="store_true")
    args = cli.parse_args()
    pack(args.output.resolve(), args.online)
