"""Compare this checkout and two optional installations with the Build chain sources.
No service, installed code, Git operation or Builder run is invoked.
"""
from hashlib import sha256
import json
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
# A receipt is for one complete definition and one exact Method. Both the
# migrated and the former receipts can be replayed. Never mix their inputs.
DEFINITIONS = {
    "stdo://releases/v3.3.6/": (
        "279a115da25c545040d70fc4103a9de528863f849a2372c2598e0724ed51723f",
        "1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba"),
    "stdo://releases/v4.0.0-beta.4/": (
        "00f33454c0b8a598c3b56ad959ac0e1077afe3aa11bf4424897a741dbd46ce81",
        "60288f1218a85552c59494742c43ab35d47ef21bd5e7dad8bc8aafa8705a1fa5"),
}
METHOD = json.loads((ROOT / "stdo_app_builder.json").read_bytes())["constitution"]["stdo"]["basis"]["uri"]
DEFINITION_SHA, METHOD_SHA = DEFINITIONS.get(METHOD, (None, None))
EXAMPLE_METHOD = "stdo://releases/v3.3.5/"
EXAMPLE_SHA = "7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4"
BUILDER = "3.3.3-dev.w52b.g771c83dda8"
BUILDER_SHA = "333db4807d375d2ab4615b263b70997cbe9fa647d115679baef8599721b512b5"
SECTIONS = {"State transitions", "Effect membrane", "Continuation and replay"}

# Multiverse source at 73f969125. Recheck one complete set, never a mix
# of the old Play pair and the new storage and interaction contracts.
LOCAL = {
    ".stdo-builder/graph.json": "7294cead6ed8117b6ee6a8aaf493eaafd2d46cb8e1165497377c134559d419c2",
    "specification/requirements/UX.md": "18bcc274cfb92f07ea2db0c8586a2c6b3a46d13e2f6b94f1ae2ab67baabcdde6",
    "specification/requirements/COMPUTATIONAL_PATTERNS.md": "5947965d6d02c55cd8b2491cdc266a3beaaa78d4b7d3d42bff1bd8e20dbf7fcb",
    ".ai-workspace/tickets/backlog/T-005-replay-a-project-trail.md": "84a20e2f0b6fd0b535c4ed8f076a2931dc51415eb1fd108d086a6b52035342e6",
    "contracts/ux/REVIEW.md": "1c69c2d860392e138f625608de827cc1e3f43f9933d9701fba0f5872c487c5aa",
    "build_tenants/main/code/projects/host.ts": "3d88d4b32f26dfec523d174294d827d72602d8a794aa1dfd4da7bbb82f5a2c8e",
    "build_tenants/main/code/projects/Projects.tsx": "b6199a667194362835c0fd05d0420df85936ff72332586a0b2fd335553e201cc",
    "build_tenants/main/code/projects/runtime.tsx": "5686ebe5d50d456fd2c3688a4ca2d28088086ae205ea52cf622ff2b7e8f61bbb",
    "build_tenants/main/code/projects/play/route.ts": "5c5c1e00a57978ac523c407b0cdc08a1ad2a98592bd303f695e2ab91d468024e",
    "build_tenants/main/code/projects/play/Play.tsx": "f29b33f1f9059f10227549b7b094d1ad28aac3a12276e5d0e38e223c27a3f7f2",
    "build_tenants/main/code/projects/storage.ts": "af33be39e797c339c7e94c56a7ce9d0eddefb15455bd7ad13ee14023ce5149ca",
    "build_tenants/main/tests/projects-play-joint.mjs": "cccb5b9eac92dcd543292f9e1920c15f6310fd068bdc4fb7b9f22291db8189aa",
    "build_tenants/main/tests/projects-host.test.ts": "50923950b9655d8c4ae26fe5c045e3b5e10f482614611fdf2f7a71006006d1d3",
    "build_tenants/main/tests/projects.test.ts": "1482b396a5a7b7962b9bdefb27990b94b330e884a88721e2b6e710a2c6fec799",
    ".stdo-builder/registry.json": "62352a765a6c3a6217afbc7e0bcfb106d3531599a0d573a9723791c81a89792b",
    "build_tenants/main/code/workspace-store.ts": "8916fff54e544af189f25834107623d6e2c6e7aaf727db2182fc7d755443cb5f",
}

# T-025 adds named views to the local save and readback path. Check all
# changed inputs together. The original publication retains its own pins.
SHARED_VIEWS = {
    "build_tenants/main/code/projects/host.ts": "185fa38e956a838635ca6671680c7cd10594644b75127fa21ba2dc89b15d078e",
    "build_tenants/main/code/projects/Projects.tsx": "01705301dcc4c040722d3dd0174cd1bea54a04ff11abd6c973e67596dcbc7988",
    "build_tenants/main/code/projects/runtime.tsx": "f8e47622e24ca4a8f9e15215bbda2861338999487d2dfa6ae2bbb2c436102874",
    "build_tenants/main/code/projects/storage.ts": "b334bc230daf8fa8bb6ff220455faa9fc1353b73c0a1250cdc1b2db2785cea05",
    "build_tenants/main/code/projects/views.ts": "012c591dd8c211b74e21cb0e64843b0970fdcda52db0c3baca3aae2f3367ead0",
    "build_tenants/main/code/projects/SharedViews.tsx": "ece6dc8a0ca9a1f8621e93aacc6df85b66a91bf8d21b0b6d8359abb9d40cae43",
    "build_tenants/main/code/projects/projects.css": "84706cbbc4c8db5ddfbd869be7b07ac301b08d9fbdf0a1b881ee3ae339e136b3",
    "build_tenants/main/tests/projects-host.test.ts": "91dc451f653b67b62b7e8f8c857adbf8abf03e46ad54c771df3278d563429217",
    "build_tenants/main/tests/project-views.test.ts": "d880fcb03592edb811113f963cd4e7ab16cc45258ade80f7e2c410d4bdd25ac2",
    "build_tenants/main/tests/projects-starters.mjs": "a0847cfc0adf511d114b77739e9b909eec5252c270d61b1051dced284f9265a9",
    "build_tenants/main/tests/workspace-interchange.mjs": "0caf9b8e5a1aeecf2c6511cbe7c533c707d5198f7bd5b5335f350289248de870",
}

# Current publications and their historical copies have separate content
# identities. Reopening an old project must not retarget its references.
PUBLICATIONS = {
    "examples/starters.json": "61ba6b5a064e321bbb8157b4e22ff9beaa98bd4855affc481e45ba86e54e1f0c",
    "examples/stdo/models.json": "66cd20dd204e2d4dde7d29954f680ffaf3106ccbb37e01d28af0710999cfe938",
    "examples/build-chain/models.json": "5d0cd551226dd64d89e729e955f60378cd9ca0ec0646ab4ae4708ab2bbc5b663",
    "examples/build-chain/project.json": "fe3ded0b6f626bc92f70322b2a5414b4e5874b99a8e6b131161fd751efea3f5c",
    "examples/sidecar-calculus/interaction-model.json": "21d6a026de9ca3d246936f969b2ec6591ae6468372dd0698834d2f54fda953c3",
    "examples/sidecar-calculus/models.json": "c5738bc3fe16e79cf05d6391455f7d09228aa470d23f6d115eecfcfe229a767d",
    "examples/sidecar-calculus/project.json": "bb1fc93867623cb4db95ee796dd8f254c39bfd1ba0459fa204dbc1cc591446b7",
    "examples/sidecar-calculus/comparison.json": "d147cdfe55a929e019334f422b7f99a2a543913cd1d547f6f175d0b7e0ca58db",
    "examples/build-chain/rev-1/models.json": "446cf4ccd98816b772e7a1bf09e8e568694db2583f6602c1fe26202d3b4bf4df",
    "examples/build-chain/rev-1/project.json": "7074265434672dbe731174a7e7298d8ea11a1d02b5690b07cd230a26e16aaea8",
    "examples/sidecar-calculus/rev-1/comparison.json": "d0d47042bb6947910d880ab78725f238f004736192d4cc60ae6ffeb12be50574",
    "examples/sidecar-calculus/rev-1/models.json": "ab7ffff58e7f300759be7c331864da2345a92016269eb339aa23a4cb9e1d7758",
    "examples/sidecar-calculus/rev-1/project.json": "456830b3f851a548c48034ec780b7bff14adc7fc978f7346d839a059c8fee9ea",
    "examples/stdo/rev-1/models.json": "63c80b6881f851c3085fa39c19de761c48121e6717030c406ad8488511b72513",
    "examples/stdo/rev-1/project.json": "6985e5a14e06751141303d19e209fc92c1b5000f8420445ddebf91273692b2b3",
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
    check(sha256(data).hexdigest() == DEFINITION_SHA,
          "Product Definition differs from the observed working copy")
    return "observed Method binding"


def settings():
    data = json.loads((ROOT / ".stdo-builder/settings.json").read_bytes())
    check(data["builder"] == {"version": BUILDER, "manifest_sha256": BUILDER_SHA},
          f"Builder binding differs, expected {BUILDER} with the observed manifest")
    check(data["requireMethodSections"] is True and data["definition"] == "stdo_app_builder.json",
          "expected the observed definition and required Method sections")
    return "observed Builder binding and required reading"


# Explicit complete cohorts. Never infer the earlier contract from a missing file.
NAMED_VIEWS = {**LOCAL, **SHARED_VIEWS}
LINKED = {
    **NAMED_VIEWS,
    "specification/requirements/UX.md": "b85d684382d1ff2d29778630f9b22d71293e9e2503ba7f7cc9d42e8d8e55211b",
    "build_tenants/main/code/projects/state.ts": "233e6168e28eb8c38ee2239e7293340e66f156c1959bd3bfb1fd24d070d69455",
    "build_tenants/main/code/projects/model.ts": "74c6bc0a3ce756f1fc9a91366b5d4166ce7d3274461506f2a49b3d4a7798d3f5",
    "build_tenants/main/tests/projects-chain.mjs": "7f597cabc47f9074428c8023ebd8837cd14f6099f572f49172625238a5b61a3a",
}


def project(root=ROOT, *, snapshot="current linked-pane requirements"):
    sources = {"73f969125": LOCAL, "T-025 named views": NAMED_VIEWS,
               "current linked-pane requirements": LINKED}[snapshot]
    for name, digest in sources.items():
        exact(root, name, digest)
    graph = json.loads((root / ".stdo-builder/graph.json").read_bytes())
    vectors = {v["name"]: v for v in graph["vectors"]}
    for asset in ("design", "build", "tests", "code"):
        for role in ("work", "evaluation"):
            frame = vectors["write-" + asset]["frames"][role]
            ux = [m["section"] for m in frame["method"] if m["file"] == "standards/UX.md"]
            check(len(ux) == 13 and SECTIONS.issubset(ux), f"unexpected UX routes for {asset} {role}")
    return f"{len(sources)} Multiverse source files ({snapshot}) and 8 declared frames, provenance only"


def example():
    # The published examples retain the release used to collect their evidence.
    store = configured("MULTIVERSE_EXAMPLE_STORE" if os.environ.get("MULTIVERSE_EXAMPLE_STORE") else "STDO_STORE")
    exact(store / "releases/v3.3.5", "manifest.json", EXAMPLE_SHA)
    for name, digest in PUBLICATIONS.items():
        exact(ROOT, name, digest)
    # Keep a construction pin from a different checkout from qualifying
    # these publications, even when the cited standard has identical bytes.
    for name in ("stdo/models.json", "build-chain/models.json", "sidecar-calculus/models.json"):
        models = json.loads((ROOT / "examples" / name).read_bytes())
        citations = [e["source"] for model in models for item in model["items"]
                     for e in item["evidence"] if e["source"].startswith("stdo://")]
        check(citations and all(c.startswith(EXAMPLE_METHOD) for c in citations),
              f"{name} requires its matching released Method binding")
    return f"{len(PUBLICATIONS)} files for the current and retained world models"


def method():
    definition()
    cut = METHOD.rstrip("/").split("/")[-1]
    root = configured("STDO_STORE") / "releases" / cut
    manifest = json.loads(exact(root, "manifest.json", METHOD_SHA))
    headings = {
        "UX.md": SECTIONS | {"Product truth and admitted carriers", "Msg-replay proof",
                             "Process model", "Accessibility minimum"},
        "TICKETS.md": {"Execution contract admission", "Execution contracts", "Lanes",
                       "Condition-based closure and reuse"},
        "ACTIVATION.md": {"Admission", "Effects"},
        "templates/AGENTS_TEMPLATE.md": {"STDO Bootstrap"},
        "templates/CLAUDE_TEMPLATE.md": {"STDO Bootstrap"},
    }
    for member, required in headings.items():
        group = manifest["standards"]
        record, = [m for m in group["members"] if m["path"] == member]
        lines = exact(root / group["installed_root"], member, record["sha256"]).decode().splitlines()
        for heading in required:
            check(sum(line in ("## " + heading, "### " + heading) for line in lines) == 1,
                  f"missing or ambiguous {member} heading {heading}")
    plugin = manifest["auxiliary"]["plugin"]
    reader, = [m for m in plugin["members"] if m["path"] == "scripts/read_basis.py"]
    exact(root / plugin["installed_root"], reader["path"], reader["sha256"])
    return f"Method {cut} manifest, UX, TICKETS, ACTIVATION, both templates, 15 cited headings and installed reader"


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
