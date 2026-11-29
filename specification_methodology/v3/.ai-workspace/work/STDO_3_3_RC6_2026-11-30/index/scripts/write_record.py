#!/usr/bin/env python3
"""Copy package 1P evidence into the work record and write COMMANDS.json and OUTPUTS.json."""
import hashlib, json, shutil
from pathlib import Path

W = Path("/private/tmp/claude-501/-Users-jim-src-apps-specification-methodology/55bdcb69-3033-47d7-9a40-e660286de0f4/scratchpad/1p")
REPO = Path("/Users/jim/src/apps/specification_methodology-3.3")
REC = REPO / "specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC6_2026-11-30/index"
C = Path("/Users/jim/src/apps/specification_methodology-3.3-candidates")
IDX = C / "rc.6/index"
ROOT = str(C / "rc.6/store1/releases/v3.3.0-rc.6")
OLDROOT = str(C / "rc.3/store1/releases/v3.3.0-rc.3")
ASSESS = C / "assessments/t008-rc6-worker"
PY = "/opt/homebrew/bin/python3.13"
MSHA = "2d6c9aa040b6f18d6467dd71f700d50f7d56d049cf57e42442da9a2a5b4cf756"
ENV = {"mode": "complete replacement (env -i)", "keys": ["PATH", "TMPDIR"]}
H = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()

copies = {f"scripts/{n}": W / "scripts" / n for n in
          ["make_target.py", "byte_equal.py", "demo.sh", "delivery_check.py", "write_record.py"]}
copies.update({f"evidence/{n}": W / "evidence" / n for n in
               ["REANCHOR-EVIDENCE.json", "ACTIVATION-BYTE-EQUALITY.json", "DELIVERY-TEXT-CHECK.json"]})
copies.update({"smoke/run.sh": W / "smoke/run.sh", "smoke/out.txt": W / "smoke/out.txt"})
for name in ["01-rebuild-check", "02-rebuild", "03-rebuild-recheck", "04-test-successor", "05-test-sdlc",
             "07-package", "08-frozen-diff"]:
    for ext in ("stdout", "stderr"):
        copies[f"runs/{name}.{ext}"] = W / "runs" / f"{name}.{ext}"
REC.mkdir(parents=True, exist_ok=True)
for dst, src in copies.items():
    (REC / dst).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, REC / dst)

rebuild = [PY, "-B", str(REPO / "purpose_context/scripts/rebuild_release_indexes.py"), "--version", "3.3.0-rc.6",
           "--method-root", ROOT, "--method-manifest-sha256", MSHA, "--predecessor-source-root", ROOT]
commands = [
    {"name": "make-target", "argv": [PY, "-I", "-B", "scripts/make_target.py", str(REPO / "purpose_context"), OLDROOT, ROOT,
                                      str(W / "out/3.3.0-rc.6.json"), str(W / "evidence/REANCHOR-EVIDENCE.json")],
     "cwd": str(W), "exit": 0, "environment": ENV,
     "result": "11 SDLC source amendments (10 carried from 3.3.0-rc.3, W39 authored); W12 and W33 moved 107-138 to 111-142 and 139-181 to 143-185 with equal bytes; no Python source amendment",
     "outputs": ["purpose_context/authoring/release-targets/3.3.0-rc.6.json (copied into the Product)", "evidence/REANCHOR-EVIDENCE.json"]},
    {"name": "rebuild-check-before", "argv": rebuild + ["--check"], "cwd": str(REPO), "exit": 1, "environment": ENV,
     "stdout": "runs/01-rebuild-check.stdout", "stderr": "runs/01-rebuild-check.stderr", "result": "stale (no refusal): 12 files to generate"},
    {"name": "rebuild", "argv": rebuild, "cwd": str(REPO), "exit": 0, "environment": ENV,
     "stdout": "runs/02-rebuild.stdout", "stderr": "runs/02-rebuild.stderr", "result": "rebuilt"},
    {"name": "rebuild-check-after", "argv": rebuild + ["--check"], "cwd": str(REPO), "exit": 0, "environment": ENV,
     "stdout": "runs/03-rebuild-recheck.stdout", "stderr": "runs/03-rebuild-recheck.stderr", "result": "current, no changed files"},
    {"name": "test-successor-boundaries", "argv": [PY, "-B", "purpose_context/scripts/test_successor_boundaries.py", "--method-root", ROOT,
                                                   "--index-id", "stdo-3.3.0-rc.6-sdlc-workflow-v1"],
     "cwd": str(REPO), "exit": 1, "environment": ENV, "stdout": "runs/04-test-successor.stdout", "stderr": "runs/04-test-successor.stderr",
     "result": "7 of 8 pass. test_only_w35_guard_changes_from_rc1 fails as in 1L: it compares with 3.1.0-rc.1 and allows only W35.when. Against 1L's failing set, this run adds W10 and W14 (source_refs, moved by heading) and W39 text."},
    {"name": "test-sdlc-index", "argv": [PY, "-B", "purpose_context/scripts/test_sdlc_index.py"], "cwd": str(REPO), "exit": 0,
     "environment": ENV, "stdout": "runs/05-test-sdlc.stdout", "stderr": "runs/05-test-sdlc.stderr", "result": "28 tests OK"},
    {"name": "package-distribution",
     "argv": [PY, "-B", str(REPO / "purpose_context/scripts/package_release.py"), "--out", str(IDX / "purpose-context"),
              "--version", "3.3.0-rc.6", "--public-manifest-sha256", "a3636e763712810aeb0774598074897713c401ff5ce63218f9d9264a48803b6b"],
     "cwd": str(REPO), "exit": 0, "environment": ENV, "stdout": "runs/07-package.stdout", "stderr": "runs/07-package.stderr",
     "result": "packaged, 54 files, public manifest b5d71c0098677b30ac490f0a2ee23ade48ca43766b3d7ba44b5987030607ffa0"},
    {"name": "activation-byte-equality",
     "argv": [PY, "-I", "-B", "scripts/byte_equal.py", str(ASSESS / "rc6/audit-store/releases/v3.3.0-rc.6"), ROOT, str(ASSESS / "rc6/FINDINGS.json")],
     "cwd": str(W), "exit": 0, "environment": ENV, "stdout": "evidence/ACTIVATION-BYTE-EQUALITY.json",
     "result": "ACTIVATION.md byte-equal (a02c7ea4...34e8); both sections and both FINDINGS owner spans equal"},
    {"name": "trial", "argv": ["/bin/bash", "scripts/demo.sh"], "cwd": str(W), "exit": 0,
     "note": "indexes, bind, select, consume and check from the distribution's context.py, each under env -i with PATH and TMPDIR only, trial 'T-008 package 1P repair trial, 30 Nov 2026'.",
     "outputs_under": str(IDX / "demo")},
    {"name": "delivery-text-check",
     "argv": [PY, "-I", "-B", "scripts/delivery_check.py", str(IDX / "demo/served/delivery/CONTEXT.md"),
              str(C / "rc.3/index/demo/served/delivery/CONTEXT.md")],
     "cwd": str(W), "exit": 0, "environment": ENV, "stdout": "evidence/DELIVERY-TEXT-CHECK.json",
     "result": "each deciding phrase and both Source lines occur in W39 only; none occurs in the 1L delivery over the same 20 rule ids"},
    {"name": "readme-smoke-test", "argv": ["/usr/bin/env", "-i", "PATH=/usr/bin:/bin", "TMPDIR=" + str(W) + "/", "/bin/bash", "smoke/run.sh"],
     "cwd": str(W), "exit": 0, "stdout": "smoke/out.txt",
     "result": "the assessor README command block binds, selects, consumes and checks (content_verified); CONTEXT.md and CONTEXT.json byte-equal to the trial delivery"},
    {"name": "frozen-path-diff",
     "argv": ["git", "diff", "7d3818a53", "--stat", "--", "specification_methodology/v3/build_tenants", "plugins", "releases", "specification_methodology/v2"],
     "cwd": str(REPO), "exit": 0, "stdout": "runs/08-frozen-diff.stdout", "result": "empty"},
]
(REC / "COMMANDS.json").write_text(json.dumps(commands, indent=2, ensure_ascii=False) + "\n")

product = ["purpose_context/authoring/release-targets/3.3.0-rc.6.json", "purpose_context/PUBLIC_MANIFEST.json",
           "purpose_context/skills/stdo-context/indexes/CATALOG.json"]
for ix in ["stdo-3.3.0-rc.6-sdlc-workflow-v1", "stdo-3.3.0-rc.6-python-pure-refactor-v2"]:
    for n in ["INDEX.json", "PURPOSE.json", "SOURCES.json", "PROVENANCE.json", "SOURCE-DELTA.json"]:
        product.append(f"purpose_context/skills/stdo-context/indexes/{ix}/{n}")
dist = sorted(p for p in (IDX / "purpose-context").rglob("*") if p.is_file())
index_dir = sorted(p for p in IDX.rglob("*") if p.is_file() and "purpose-context" not in p.relative_to(IDX).parts)
outputs = {
    "product_source": {"path": str(REPO / "purpose_context"), "commit": "bcc5ede2e",
                       "files": [{"path": p, "sha256": H(REPO / p)} for p in product]},
    "distribution": {"path": str(IDX / "purpose-context"), "public_manifest_sha256": H(IDX / "purpose-context/PUBLIC_MANIFEST.json"),
                     "files": len(dist), "bytes": sum(p.stat().st_size for p in dist)},
    "index_directory_files": [{"path": str(p), "bytes": p.stat().st_size, "sha256": H(p)} for p in index_dir],
    "record_files": [{"path": str(REC / dst), "sha256": H(REC / dst)} for dst in sorted(copies)],
}
(REC / "OUTPUTS.json").write_text(json.dumps(outputs, indent=2, ensure_ascii=False) + "\n")
print(json.dumps({"record": str(REC), "copied": len(copies), "index_directory_files": len(index_dir), "distribution_files": len(dist)}))
