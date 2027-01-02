"""Compare this checkout and two optional installations with the Build chain sources.
No service, installed code, Git operation or Builder run is invoked.
"""
from hashlib import sha256
import json
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
METHOD = "stdo://releases/v3.3.3/"
METHOD_SHA = "14b5570a16ac6060b5c75479556c4bf92899e5b3d265e6d11eba1854398df383"
BUILDER = "3.3.3-dev.w52b.g771c83dda8"
BUILDER_SHA = "333db4807d375d2ab4615b263b70997cbe9fa647d115679baef8599721b512b5"
SECTIONS = {"State transitions", "Effect membrane", "Continuation and replay"}

# Multiverse 14052d79e, independent of the observed working bindings.
LOCAL = {
    ".stdo-builder/graph.json": "7294cead6ed8117b6ee6a8aaf493eaafd2d46cb8e1165497377c134559d419c2",
    "specification/requirements/UX.md": "7d79d9500e8a873a006066cd5eeec0debd1e29c886678a184ca2c41986809931",
    "specification/requirements/COMPUTATIONAL_PATTERNS.md": "6378e459cef6e92957538695ccb4bba90043bc4779adc528affc52d6cf90e57e",
    ".ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md": "84a20e2f0b6fd0b535c4ed8f076a2931dc51415eb1fd108d086a6b52035342e6",
    "contracts/ux/REVIEW.md": "ae4371a1ef63e9684976122c250e69c8afef97915d10848f3ab0cac01c60190f",
    "build_tenants/main/code/projects/host.ts": "3d88d4b32f26dfec523d174294d827d72602d8a794aa1dfd4da7bbb82f5a2c8e",
    "build_tenants/main/code/projects/Projects.tsx": "e134837efb000dc6257ff93c529a3da892f104c0ac1f1d35dd6a90abf00f3b61",
    "build_tenants/main/code/projects/runtime.tsx": "5686ebe5d50d456fd2c3688a4ca2d28088086ae205ea52cf622ff2b7e8f61bbb",
    "build_tenants/main/code/projects/play/route.ts": "88c1825bc382bfc4393da36d97e66d5c1fa60bec5a23103f22ad30b323bb876c",
    "build_tenants/main/code/projects/play/Play.tsx": "538f730b8c0dedeccd4a90260c2bbabb5e3691765d11fb89df1c0fb57fa1832c",
    "build_tenants/main/code/projects/storage.ts": "1850d2c78f1dd96afd3e10d99f047b482d9c3535b77d52550a6cb8277c7024b8",
    "build_tenants/main/tests/projects-play-joint.mjs": "cccb5b9eac92dcd543292f9e1920c15f6310fd068bdc4fb7b9f22291db8189aa",
    "build_tenants/main/tests/projects-host.test.ts": "50923950b9655d8c4ae26fe5c045e3b5e10f482614611fdf2f7a71006006d1d3",
    "build_tenants/main/tests/projects.test.ts": "1482b396a5a7b7962b9bdefb27990b94b330e884a88721e2b6e710a2c6fec799",
}

# T-008 added the source disclosure. Only the two reviewed pairs are valid.
PLAY_RECHECK = {
    "build_tenants/main/code/projects/play/route.ts": "5c5c1e00a57978ac523c407b0cdc08a1ad2a98592bd303f695e2ab91d468024e",
    "build_tenants/main/code/projects/play/Play.tsx": "0fdd317e43551143a97017388840f6ab92abd30a8357dfed012c0c07ab180962",
}


def check(condition, reason):
    if not condition:
        raise ValueError(reason)


def exact(root, name, digest):
    data = (root / name).read_bytes()
    check(sha256(data).hexdigest() == digest, f"changed {name}")
    return data


def configured(name):
    check(os.environ.get(name), f"{name} unset")
    return Path(os.environ[name])


def definition():
    data = (ROOT / "stdo_app_builder.json").read_bytes()
    basis = json.loads(data)["constitution"]["stdo"]["basis"]
    check(basis == {"uri": METHOD, "manifest_sha256": METHOD_SHA},
          f"Method binding differs, expected {METHOD} with the observed manifest")
    check(sha256(data).hexdigest() == "bd8a0bfe115f0269e273fec262aec32761345eb3e59937258c22d9190e383bd6",
          "Product Definition differs from the observed working copy")
    return "observed Method binding"


def settings():
    data = json.loads((ROOT / ".stdo-builder/settings.json").read_bytes())
    check(data["builder"] == {"version": BUILDER, "manifest_sha256": BUILDER_SHA},
          f"Builder binding differs, expected {BUILDER} with the observed manifest")
    check(data["requireMethodSections"] is True and data["definition"] == "stdo_app_builder.json",
          "expected the observed definition and required Method sections")
    return "observed Builder binding and required reading"


def project():
    original = {name: LOCAL[name] for name in PLAY_RECHECK}
    actual = {name: sha256((ROOT / name).read_bytes()).hexdigest() for name in PLAY_RECHECK}
    check(actual in (original, PLAY_RECHECK), "changed or mixed Play.tsx and route.ts source pair")
    snapshot = "14052d79e" if actual == original else "T-008 Play source recheck"
    for name, digest in {**LOCAL, **actual}.items():
        exact(ROOT, name, digest)
    graph = json.loads((ROOT / ".stdo-builder/graph.json").read_bytes())
    vectors = {v["name"]: v for v in graph["vectors"]}
    for asset in ("design", "build", "tests", "code"):
        for role in ("work", "evaluation"):
            frame = vectors["write-" + asset]["frames"][role]
            ux = [m["section"] for m in frame["method"] if m["file"] == "standards/UX.md"]
            check(len(ux) == 13 and SECTIONS.issubset(ux), f"unexpected UX routes for {asset} {role}")
    return f"{len(LOCAL)} Multiverse source files ({snapshot}) and 8 declared frames"


def example():
    root = ROOT / "examples/build-chain"
    exact(root, "models.json", "446cf4ccd98816b772e7a1bf09e8e568694db2583f6602c1fe26202d3b4bf4df")
    exact(root, "project.json", "7074265434672dbe731174a7e7298d8ea11a1d02b5690b07cd230a26e16aaea8")
    return "reviewed build-chain models and project"


def method():
    root = configured("STDO_STORE") / "releases/v3.3.3"
    manifest = json.loads(exact(root, "manifest.json", METHOD_SHA))
    for group, member in [(manifest["standards"], "UX.md"),
                          (manifest["auxiliary"]["plugin"], "scripts/read_basis.py")]:
        record, = [m for m in group["members"] if m["path"] == member]
        source = exact(root / group["installed_root"], member, record["sha256"])
        if member == "UX.md":
            lines = source.decode().splitlines()
            for heading in SECTIONS | {"Product truth and admitted carriers"}:
                check(lines.count("## " + heading) == 1, f"missing or ambiguous {heading}")
            check(lines.count("### Msg-replay proof") == 1, "missing or ambiguous replay proof")
    return "Method 3.3.3 manifest, UX source, five headings and installed reader"


def builder():
    root = configured("STDO_BUILDER_PREFIX") / "lib/stdo-builder" / ("stdo-builder-" + BUILDER)
    manifest = json.loads(exact(root, "manifest.json", BUILDER_SHA))
    members = {m["path"]: m for m in manifest["files"]}
    code = [name for name in members if name.startswith("lib/src/")]
    check(manifest["version"] == BUILDER and len(code) == 67, "unexpected Builder source set")
    for name in [*code, "INSTRUCTIONS.md"]:
        # The installed package places lib/src directly under its version directory.
        exact(root, name.removeprefix("lib/"), members[name]["sha256"])
    return f"Builder {BUILDER} manifest, instructions and {len(code)} source files"


def main():
    failed = False
    for test in (project, example, definition, settings, method, builder):
        try:
            print("OK", test())
        except (ValueError, TypeError, KeyError, OSError) as exc:
            reason = "missing or unreadable " + Path(exc.filename).name if isinstance(exc, OSError) and exc.filename else str(exc)
            print("UNVERIFIED", test.__name__, reason, file=sys.stderr)
            failed = True
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
