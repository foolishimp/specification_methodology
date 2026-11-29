#!/usr/bin/env python3
"""Copy package 1L evidence into the work record and write COMMANDS.json and OUTPUTS.json."""
import hashlib, json, shutil, sys
from pathlib import Path

W = Path("/private/tmp/claude-501/-Users-jim-src-apps-specification-methodology/55bdcb69-3033-47d7-9a40-e660286de0f4/scratchpad/1l")
REPO = Path("/Users/jim/src/apps/specification_methodology-3.3")
REC = REPO / "specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC3_2026-11-29/index"
IDX = Path("/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/index")
ROOT = "/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/store1/releases/v3.3.0-rc.3"
PY = "/opt/homebrew/bin/python3.13"
MSHA = "a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2"
PRED = str(W / "pred/specification_methodology/v3")
ENV = {"mode": "complete replacement (env -i)", "keys": ["PATH", "TMPDIR"]}
H = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()

copies = {
    "scripts/diag.py": W / "scripts/diag.py",
    "scripts/make_target.py": W / "scripts/make_target.py",
    "scripts/demo.sh": W / "scripts/demo.sh",
    "scripts/write_record.py": W / "scripts/write_record.py",
    "evidence/GROUNDS-DIAGNOSTIC.json": W / "diag.json",
    "evidence/REANCHOR-EVIDENCE.json": W / "out/REANCHOR-EVIDENCE.json",
    "smoke/run.sh": W / "smoke/run.sh",
    "smoke/out.txt": W / "smoke/out.txt",
}
for name in ["01-rebuild-check", "02-rebuild", "03-rebuild-recheck", "04-test-successor", "05-test-sdlc", "07-package"]:
    for ext in ("stdout", "stderr"):
        copies["runs/%s.%s" % (name, ext)] = W / "runs" / ("%s.%s" % (name, ext))
REC.mkdir(parents=True, exist_ok=True)
for dst, src in copies.items():
    (REC / dst).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, REC / dst)

rec = lambda n: str(REC / "runs" / n)
rebuild = [PY, "-B", str(REPO / "purpose_context/scripts/rebuild_release_indexes.py"), "--version", "3.3.0-rc.3",
           "--method-root", ROOT, "--method-manifest-sha256", MSHA, "--predecessor-source-root", PRED]
commands = [
    {"name": "predecessor-export", "argv": ["/bin/bash", "-c", "git archive --format=tar 'specification_methodology/v3.1.0-rc.3' specification_methodology/v3/standards | tar -x -C " + str(W / "pred")],
     "cwd": str(REPO), "exit": 0, "result": "every member of both 3.1.0-rc.3 indexes (16 Python, 12 SDLC) hashes equal to its SOURCES.json pin"},
    {"name": "grounds-diagnostic", "argv": [PY, "-I", "-B", "scripts/diag.py", str(REPO / "purpose_context"), PRED, ROOT],
     "cwd": str(W), "exit": 0, "environment": ENV, "stdout": "evidence/GROUNDS-DIAGNOSTIC.json"},
    {"name": "make-target", "argv": [PY, "-I", "-B", "scripts/make_target.py", str(REPO / "purpose_context"), PRED, ROOT,
                                      str(W / "out/3.3.0-rc.3.json"), str(W / "out/REANCHOR-EVIDENCE.json")],
     "cwd": str(W), "exit": 0, "environment": ENV,
     "note": "The first run stopped (exit 1) because its check was file-wide and TICKETS.md line 1356 changed outside every ground. The check was made span-local; the recorded script is the second version.",
     "outputs": ["purpose_context/authoring/release-targets/3.3.0-rc.3.json (copied into the Product)", "evidence/REANCHOR-EVIDENCE.json"]},
    {"name": "rebuild-check-before", "argv": rebuild + ["--check"], "cwd": str(REPO), "exit": 1, "environment": ENV,
     "stdout": "runs/01-rebuild-check.stdout", "stderr": "runs/01-rebuild-check.stderr", "result": "stale (no refusal): 12 files to generate"},
    {"name": "rebuild", "argv": rebuild, "cwd": str(REPO), "exit": 0, "environment": ENV,
     "stdout": "runs/02-rebuild.stdout", "stderr": "runs/02-rebuild.stderr", "result": "rebuilt"},
    {"name": "rebuild-check-after", "argv": rebuild + ["--check"], "cwd": str(REPO), "exit": 0, "environment": ENV,
     "stdout": "runs/03-rebuild-recheck.stdout", "stderr": "runs/03-rebuild-recheck.stderr", "result": "current, no changed files"},
    {"name": "test-successor-boundaries", "argv": [PY, "-B", "purpose_context/scripts/test_successor_boundaries.py", "--method-root", ROOT,
                                                   "--index-id", "stdo-3.3.0-rc.3-sdlc-workflow-v1"],
     "cwd": str(REPO), "exit": 1, "environment": ENV, "stdout": "runs/04-test-successor.stdout", "stderr": "runs/04-test-successor.stderr",
     "result": "7 of 8 pass. test_only_w35_guard_changes_from_rc1 fails: it requires the index to differ from 3.1.0-rc.1 only in W35.when, which describes the 3.1.0-rc.2 index. The committed 3.1.0-rc.3 index already differs in W09 and W11 (reverse control, static comparison), so the failure is the test's fixed subject, not this entry."},
    {"name": "test-sdlc-index", "argv": [PY, "-B", "purpose_context/scripts/test_sdlc_index.py"], "cwd": str(REPO), "exit": 0,
     "environment": ENV, "stdout": "runs/05-test-sdlc.stdout", "stderr": "runs/05-test-sdlc.stderr", "result": "28 tests OK"},
    {"name": "verify-install", "argv": ["/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/bin/stdo-private", "verify", "v3.3.0-rc.3", "--manifest-sha256", MSHA],
     "cwd": str(W), "exit": 0, "result": "valid true, no failures; stdout byte-equal to the recorded install-1/verify.stdout",
     "stdout_sha256": H(W / "runs/06-verify.stdout"),
     "equal_to": {"path": str(REPO / "specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC3_2026-11-29/install-1/verify.stdout"),
                  "sha256": H(REPO / "specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC3_2026-11-29/install-1/verify.stdout")}},
    {"name": "package-distribution", "argv": [PY, "-B", str(REPO / "purpose_context/scripts/package_release.py"), "--out", str(IDX / "purpose-context"),
                                              "--version", "3.3.0-rc.3", "--public-manifest-sha256", H(REPO / "purpose_context/PUBLIC_MANIFEST.json")],
     "cwd": str(REPO), "exit": 0, "environment": ENV, "stdout": "runs/07-package.stdout", "stderr": "runs/07-package.stderr"},
    {"name": "demonstration", "argv": ["/bin/bash", "scripts/demo.sh"], "cwd": str(W), "exit": 0,
     "note": "Runs 10 to 14 (served) and attempt 1 of 20 to 23; demo.sh then gained the copy fix and the 'refusals' switch. Each context.py call runs under env -i with PATH and TMPDIR only.",
     "outputs_under": str(IDX / "demo")},
    {"name": "demonstration-refusals", "argv": ["/bin/bash", "scripts/demo.sh", "refusals"], "cwd": str(W), "exit": 0, "outputs_under": str(IDX / "demo/runs")},
    {"name": "readme-smoke-test", "argv": ["/usr/bin/env", "-i", "PATH=/usr/bin:/bin", "TMPDIR=" + str(W) + "/", "/bin/bash", "smoke/run.sh"],
     "cwd": str(W), "exit": 0, "stdout": "smoke/out.txt",
     "result": "the README command block, placeholders filled, binds, selects, consumes and checks (content_verified); CONTEXT.md byte-equal to the demo delivery"},
]
(REC / "COMMANDS.json").write_text(json.dumps(commands, indent=2) + "\n")

outputs = []
for p in sorted(IDX.rglob("*")):
    if p.is_file() and "purpose-context" not in p.relative_to(IDX).parts[:1]:
        outputs.append({"path": str(p), "bytes": p.stat().st_size, "sha256": H(p)})
dist = IDX / "purpose-context"
product = {"path": str(REPO / "purpose_context"), "commit": sys.argv[1],
           "files": [{"path": "purpose_context/" + n, "sha256": H(REPO / "purpose_context" / n)} for n in [
               "authoring/release-targets/3.3.0-rc.3.json", "PUBLIC_MANIFEST.json", "skills/stdo-context/indexes/CATALOG.json",
               "skills/stdo-context/indexes/stdo-3.3.0-rc.3-sdlc-workflow-v1/INDEX.json",
               "skills/stdo-context/indexes/stdo-3.3.0-rc.3-sdlc-workflow-v1/SOURCE-DELTA.json",
               "skills/stdo-context/indexes/stdo-3.3.0-rc.3-python-pure-refactor-v2/INDEX.json",
               "skills/stdo-context/indexes/stdo-3.3.0-rc.3-python-pure-refactor-v2/SOURCE-DELTA.json"]]}
value = {"product_source": product,
         "distribution": {"path": str(dist), "public_manifest_sha256": H(dist / "PUBLIC_MANIFEST.json"),
                          "files": sum(1 for p in dist.rglob("*") if p.is_file()),
                          "bytes": sum(p.stat().st_size for p in dist.rglob("*") if p.is_file())},
         "index_directory_files": outputs,
         "record_files": [{"path": str(REC / k), "sha256": H(REC / k)} for k in sorted(copies)]}
(REC / "OUTPUTS.json").write_text(json.dumps(value, indent=2) + "\n")
print(json.dumps({"record": str(REC), "files": len(copies) + 2, "index_outputs": len(outputs)}))
