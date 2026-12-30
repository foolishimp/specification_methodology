"""Construct the beta distribution. All Git objects are confined to the build directory."""
from hashlib import sha256
from pathlib import Path
import json
import os
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
ROOT = KIT.parents[1]
VERSION = KIT.name
CUT = "v" + VERSION
URI = f"stdo://releases/{CUT}/"
WORK = Path(sys.argv[1]).resolve()
DIST = WORK / ("stdo-" + VERSION + "-installer")
PYTHON = [sys.executable, "-IB"]
BASE = ROOT / "specification_methodology/v3/build_tenants/common"
METHOD = WORK / "store/releases" / CUT


def digest(p):
    return sha256(p.read_bytes()).hexdigest()


def dump(p, value):
    p.parent.mkdir(exist_ok=True, parents=True)
    p.write_text(json.dumps(value, sort_keys=True, indent=2, ensure_ascii=False) + "\n")


def read(p):
    return json.loads(p.read_bytes())


def check(*argv, cwd=WORK):
    r = subprocess.run(argv, cwd=cwd, stdout=subprocess.PIPE, text=True)
    if r.returncode:
        print(r.stdout[-1300:], flush=True)
        r.check_returncode()
    return r.stdout


def clone(source, target):
    shutil.copytree(source, target, ignore=shutil.ignore_patterns(
        ".git", ".lake", ".ai-workspace", ".stdo", "node_modules", "__pycache__", ".DS_Store", "*.pyc"))


def native():
    repo = WORK / "method"
    base = repo / "specification_methodology/v4"
    pages = base / "specification/standards"
    clone(BASE / "standards", pages)
    clone(BASE / "plugins", base / "plugins")
    shutil.copyfile(BASE / "LICENSE", base / "LICENSE")
    for host in ("codex", "claude"):
        path = base / "plugins/spec" / ("." + host + "-plugin") / "plugin.json"
        dump(path, read(path) | {"version": VERSION})
    # The installed definition and inventory accept exact numbered betas.
    beta = r"v(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)-beta\.[1-9][0-9]*"
    schema = pages / "schemas/product-definition.schema.json"
    product = read(schema)
    release = product["$defs"]["stdoReleaseUri"]["allOf"][1]
    release["pattern"] = release["pattern"].replace("releases/(?:", "releases/(?:" + beta + "|")
    dump(schema, product)
    schema = pages / "schemas/installed-release-manifest.schema.json"
    inventory = read(schema)
    inventory["$defs"]["immutableCut"]["anyOf"].append({"pattern": "^" + beta + "$"})
    ref = inventory["properties"]["release"]["properties"]["qualified_ref"]
    ref["pattern"] = ref["pattern"].replace("/(?:v[^/]", "/(?:" + beta + "|v[^/]")
    dump(schema, inventory)
    candidate = pages / "candidate"
    clone(HERE / "specification", candidate / "specification")
    route = (HERE / "METHOD.md").read_text()
    (candidate / "README.md").write_text(route)
    page = pages / "README.md"
    page.write_text(f"[STDO {VERSION} beta requirements and use](candidate/README.md)\n\n" + page.read_text())
    (base / "releases").mkdir()
    (base / "releases" / (CUT + ".md")).write_text(
        f"# STDO {VERSION}\n\nDevelopment beta only. See standards/candidate/README.md for scope.\n")
    # The local transport has a fixed source root and no remote. It is never pushed.
    git = ["git", "-c", "user.name=STDO beta build", "-c", "user.email=beta@local.invalid",
           "-c", "core.hooksPath=/dev/null", "-c", "core.filemode=false", "-c", "pack.threads=1"]
    tag = "specification_methodology/" + CUT
    check(*git, "init", "-q", "-b", "beta", cwd=repo)
    check(*git, "add", "-f", "--", "specification_methodology/v4", cwd=repo)
    check(*git, "commit", "-qm", "STDO development beta " + VERSION, cwd=repo)
    check(*git, "tag", "-a", tag, "-m", "Beta installer input only", cwd=repo)
    check(*git, "bundle", "create", DIST / "method.bundle", "refs/tags/" + tag, cwd=repo)
    check(*git, "bundle", "verify", DIST / "method.bundle", cwd=repo)
    clone(ROOT / "specification_methodology/v2/src/stdo_toolchain", DIST / "stdo_toolchain")
    version = DIST / "stdo_toolchain/__init__.py"
    version.write_text(version.read_text().replace('__version__ = "3.3.6"', f'__version__ = "{VERSION}"'))
    shutil.copyfile(BASE / "LICENSE", DIST / "LICENSE")
    shutil.copyfile(HERE / "manager.py", DIST / "manager.py")
    cmd = PYTHON + [DIST / "manager.py", "--store", WORK / "store"]
    pin = json.loads(check(*cmd, "manifest", CUT, "--repository", repo))["manifest_sha256"]
    check(*cmd, "install", CUT, "--repository", repo, "--manifest-sha256", pin)
    if digest(METHOD / "manifest.json") != pin:
        raise ValueError("Native readback differs")
    print("Verified native Method", pin, flush=True)
    return dict(uri=URI, manifest_sha256=pin)


def companions(binding):
    pc = WORK / "purpose_context"
    clone(ROOT / "purpose_context", pc)
    scripts = pc / "scripts"
    indexes = pc / "skills/stdo-context/indexes"
    output = DIST / "products"
    keys = ["stdo-sdlc-workflow", "stdo-python-pure-refactor"]
    params = ["--method-root", METHOD, "--method-manifest-sha256", binding["manifest_sha256"]]
    new = []
    for key in keys:
        dest = WORK / "indexes" / key
        result = json.loads(check(*PYTHON, scripts / "build_indexes.py", *params,
            "--index", key, "--predecessor-index", key, "--output", dest))[0]
        if result["status"] != "built" or any(result[k] for k in
                ("refusals", "marked_for_review", "accepted", "lock_entries_without_rule")):
            raise ValueError(result)
        built, old = dest / key, indexes / key
        if read(built / "INDEX.json")["rules"] != read(old / "INDEX.json")["rules"]:
            raise ValueError("Index no longer represents the same rules " + key)
        entry = read(built / "CATALOG-ENTRY.json")
        if entry["method"] != binding or entry["id"] != key:
            raise ValueError("Wrong index binding")
        new.append(entry)
        shutil.copytree(built, old, dirs_exist_ok=True)
    catalog = indexes / "CATALOG.json"
    value = read(catalog)
    value["entries"] = sorted([e for e in value["entries"] if e["id"] not in keys] + new, key=lambda e: e["id"])
    dump(catalog, value)
    public = pc / "PUBLIC_MANIFEST.json"
    dump(public, read(public) | {"release": {"version": VERSION, "native_method": binding,
                                           "standing": "Development beta for evaluation."}})
    check(*PYTHON, scripts / "rebuild_sdlc_index.py", "--source-root",
          indexes / "stdo-development-sdlc-workflow-v1/source/standards")
    check(*PYTHON, scripts / "build_indexes.py", *params, "--check")
    check(*PYTHON, scripts / "package_release.py", "--out", output / "purpose_context",
          "--version", VERSION, "--public-manifest-sha256", digest(public))
    check(*PYTHON, ROOT / "stdo_skills/scripts/package.py", "--out", output / "stdo_skills",
          "--module")
    print("Verified Purpose Context and Skills", flush=True)


def project_tools():
    # Reuse the published host preflight and delivery checks. Replace their
    # single-release locations with the selected project's installed inputs.
    original = ROOT / "releases/3.3.6/offline/scripts"
    for name, changes in {
        "delivery.py": [
            ('METHOD = PREFIX / "store/releases/v3.3.6"', 'sys.path.insert(0, str(PREFIX / "lib"))\nfrom selection import selected'),
            ('METHOD / "plugins/', 'selected(definition) / "plugins/'),
        ],
        "project.py": [
            ("skills = prefix / 'products/stdo_skills'", "sys.path.insert(0, str(prefix / 'lib'))\nfrom selection import components, selected, skills_package\nskills = skills_package()"),
            ("method = prefix / 'store/releases/v3.3.6'", ""),
            ("run(manager, 'status', '--definition', definition, '--verify')",
             "method = selected(definition)\ncontext, pin = components(method)"),
            ("prefix/'products/purpose_context'", "context, '--purpose-context-sha256', pin"),
        ],
    }.items():
        text = (original / name).read_text()
        for before, after in changes:
            if text.count(before) != 1:
                raise ValueError("Unexpected project tool " + name)
            text = text.replace(before, after)
        compile(text, name, "exec")
        (DIST / name).write_text(text)


if __name__ == "__main__":
    WORK.mkdir(exist_ok=True, parents=True)
    DIST.mkdir()
    for key in list(os.environ):
        if key.startswith("GIT_"):
            del os.environ[key]
    os.environ.update(GIT_AUTHOR_DATE="2026-12-30T17:30:00Z", GIT_COMMITTER_DATE="2026-12-30T17:30:00Z",
                      GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull, GIT_ALLOW_PROTOCOL="file")
    binding = native()
    dump(DIST / "basis.json", binding)
    companions(binding)
    for name in ("install.py", "migrate.py", "dependencies.txt", "README.md"):
        shutil.copyfile(HERE / name, DIST / name)
    shutil.copyfile(HERE / "selection.py", DIST / "selection.py")
    project_tools()
    kit = "stdo-" + VERSION + ".tar.gz"
    source = KIT.parent / kit
    if digest(source) != (KIT.parent / (kit + ".sha256")).read_text().split()[0]:
        raise ValueError("Kit checksum differs")
    shutil.copyfile(source, DIST / kit)
    dump(DIST / "CONTENTS.json", {p.relative_to(DIST).as_posix(): digest(p)
                                  for p in DIST.rglob("*") if p.is_file()})

    sys.path.insert(0, str(KIT))
    from pack import archive
    archive(DIST, WORK / (DIST.name + ".tar.gz"))
