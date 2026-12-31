"""Recover the frozen Multiverse comparison subject. Python 3.13, standard library only."""
import argparse
from collections import Counter
import gzip
from hashlib import sha256
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import subprocess
import tarfile

HERE = Path(__file__).resolve().parent
ROOT = (HERE / "../../../../..").resolve()
HEAD = "26f86e6c2e510811a04b2e603507971c92eb53d8"
TENANT = "build_tenants/main/"
STUDIES = TENANT + "studies/"
SELF = STUDIES + "self-build/"
TICKET = ".ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md"
ARCHIVE = "BASELINE.tar.gz"
MANIFEST = "manifest.json"
NAV = ["navigation-calculus" + n for n in ("", "-2", "-3", "-4", "-5")]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return sha256(data).hexdigest()


def git(*args):
    return subprocess.check_output(["git", "--no-optional-locks", *args], cwd=ROOT)


def names(*args):
    return set(git(*args).decode().split("\0")) - {""}


def selection():
    """Inventory this checkout once. Future recovery uses the sealed selection."""
    require(git("rev-parse", "HEAD").decode().strip() == HEAD, "wrong HEAD")
    tracked = names("ls-files", "-z", "--", ".") - {".agents/skills/stdo-sdlc/SKILL.md"}
    changed = names("diff", "--relative", "--name-only", "-z", "HEAD", "--", ".")
    other = names("ls-files", "-oz", "--exclude-standard", "--", ".")
    other = {n for n in other if n != TICKET and not n.startswith(SELF)}
    logs = names("ls-files", "-oiz", "--exclude-standard", "--", STUDIES)
    logs = {n for n in logs if not n.startswith(SELF)}
    require(all(re.fullmatch(STUDIES + r"navigation-calculus-[2-5]/reviews/.+\.log", n)
                for n in logs), "unexpected ignored study input")
    require(all(n.startswith((STUDIES + "navigation-calculus", ".ai-workspace/comments/",
                              "contracts/stdo4/")) or n in
                {"specification/requirements/STDO_4.md", "scripts/check_stdo4.py"}
                for n in other), "unexpected untracked input")
    require((len(tracked), len(changed), len(other), len(logs)) == (938, 5, 346, 65)
            and changed <= tracked, "selection changed")
    dist = TENANT + "dist/"
    pages = {dist + n + ".html" for n in ("index", "play", "embed", "review", "sidecar")}
    lab = dist + "multiverse-lab/"
    for study in NAV + ["world-canvas", "one-world", "one-world-ux", "project-play", "lifecycles"]:
        pages.add(lab + study + "/index.html")
    pages.update(lab + n + "/dataset.json" for n in NAV)
    pages.update(lab + n + "/LICENSES.txt" for n in ("one-world", "lifecycles"))
    for group, paths in (("tracked", tracked - changed), ("modified", changed),
                         ("untracked", other), ("study-log", logs), ("built", pages),
                         ("HEAD", changed)):
        for path in sorted(paths):
            yield ("head/" if group == "HEAD" else "app_builder/") + path, group


def safe(name):
    p = PurePosixPath(name)
    require(len(p.parts) >= 2 and p.parts[0] in ("app_builder", "head")
            and str(p) == name and "\\" not in name
            and not set(p.parts).intersection({"..", ".git", "node_modules", "__pycache__",
                                               ".agents", ".claude", "self-build", ".cache"})
            and not any(k.startswith((".env", ".npmrc")) for k in p.parts)
            and not name.endswith((TICKET, ".pem", ".key", ".local", ".pyc", ".sqlite")),
            "unsafe path " + name)


def read_file(root, name):
    file = root / name
    require(file.resolve(strict=True) == file.absolute() and file.is_file(), "non-file " + name)
    return file.read_bytes(), 0o700 if file.stat().st_mode & 0o111 else 0o600


def checkout(name):
    group, path = name.split("/", 1)
    if group == "head":
        return git("show", HEAD + ":app_builder/" + path), 0o600
    return read_file(ROOT, path)


def pack(items, read):
    raw = io.BytesIO()
    records = {}
    with gzip.GzipFile(fileobj=raw, mode="wb", mtime=0, compresslevel=6) as gz:
        with tarfile.open(fileobj=gz, mode="w|", format=tarfile.PAX_FORMAT) as tar:
            for name, origin in sorted(items):
                safe(name)
                require(name not in records, "duplicate " + name)
                data, mode = read(name)
                require(not re.search(rb"-----BEGIN (?:\w+ )*PRIVATE KEY-----|"
                                      rb"gh[pousr]_[a-zA-Z0-9]{30,}|AKIA[A-Z0-9]{16}|"
                                      rb"sk-[a-zA-Z0-9_-]{35,}|npm_[a-zA-Z0-9]{35,}", data),
                        "possible credential in " + name)
                info = tarfile.TarInfo(name)
                info.size, info.mode = len(data), mode
                tar.addfile(info, io.BytesIO(data))
                records[name] = dict(origin=origin, mode=oct(mode), size=len(data), sha256=digest(data))
    blob = raw.getvalue()
    return blob, dict(format="T-039/1", head=HEAD, archive_sha256=digest(blob), files=records)


def manifest():
    doc = json.loads((HERE / MANIFEST).read_bytes())
    require(doc["head"] == HEAD and doc["format"] == "T-039/1", "wrong baseline")
    for name in doc["files"]:
        safe(name)
    return doc


def verify(tree=None, extract=False):
    doc = manifest()
    files = doc["files"]
    blob = (HERE / ARCHIVE).read_bytes()
    require(digest(blob) == doc["archive_sha256"], "archive digest mismatch")
    if tree is not None and not extract:
        require(tree.is_dir() and not tree.is_symlink(), "expected real restore directory")
        found = set()
        folders = {str(parent) for n in files for parent in PurePosixPath(n).parents}
        for path in tree.rglob("*"):
            name = path.relative_to(tree).as_posix()
            require(not path.is_symlink(), "link " + name)
            if path.is_dir():
                require(name in folders, "extra directory " + name)
            else:
                found.add(name)
        require(found == set(files), f"missing or unexpected paths {sorted(found ^ set(files))[:3]}")
    with tarfile.open(fileobj=io.BytesIO(blob), mode="r:gz") as tar:
        require(tar.getnames() == sorted(files), "archive inventory mismatch")
        for m in tar:
            rec = files[m.name]
            require(m.type == tarfile.REGTYPE and m.mode in (0o600, 0o700)
                    and oct(m.mode) == rec["mode"] and m.size == rec["size"]
                    and digest(tar.extractfile(m).read()) == rec["sha256"], "member " + m.name)
        if extract:
            tree.mkdir(mode=0o700)
            for m in tar:
                target = tree / m.name
                target.parent.mkdir(parents=True, exist_ok=True)
                with target.open("xb") as f:
                    f.write(tar.extractfile(m).read())
                target.chmod(m.mode)
            return verify(tree)
    if tree is not None:
        for name, row in files.items():
            path = tree / name
            require(path.is_file() and oct(stat.S_IMODE(path.stat().st_mode)) == row["mode"]
                    and digest(path.read_bytes()) == row["sha256"], "restored file mismatch " + name)
    print("Verified", len(files), "files", doc["archive_sha256"], tree or "archive")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    for command in ("capture", "verify", "source", "restore", "check", "repack"):
        action = sub.add_parser(command)
        if command in ("capture", "restore", "check", "repack"):
            action.add_argument("directory", type=Path)
    args = parser.parse_args()
    os.umask(0o077)
    if args.action == "capture":
        blob, doc = pack(selection(), checkout)
        print(Counter(row["origin"] for row in doc["files"].values()), doc["archive_sha256"])
        args.directory.mkdir(mode=0o700)
        (args.directory / ARCHIVE).write_bytes(blob)
        (args.directory / MANIFEST).write_text(json.dumps(doc, indent=2, sort_keys=True) + "\n")
    elif args.action == "source":
        verify()
        require(pack(selection(), checkout)[1] == manifest(), "checkout drift")
        print("Exact checkout selection and bytes")
    elif args.action == "repack":
        verify(args.directory)
        items = [(k, v["origin"]) for k, v in manifest()["files"].items()]
        blob, doc = pack(items, lambda n: read_file(args.directory.resolve(), n))
        require(doc == manifest() and blob == (HERE / ARCHIVE).read_bytes(), "repack drift")
        print("Byte-identical repack")
    else:
        verify(getattr(args, "directory", None), args.action == "restore")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, tarfile.TarError, KeyError) as error:
        raise SystemExit(str(error))
