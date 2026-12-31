"""Challenge the test oracle on isolated copies. Success means the defect was detected."""
from pathlib import Path
import shutil
import subprocess
import tempfile

here = Path(__file__).resolve().parent
changes = [
    ("late positive finding", "harbour.mjs", "allows(['receipt'], history.r7?.path, at)",
     "allows(['receipt'], history.r7?.path, time)"),
    ("late negative finding", "harbour.mjs", "history.coverage?.path : undefined, at)",
     "history.coverage?.path : undefined, time)"),
    ("wrong principal on Show", "harbour.mjs", "project(revision,prefix,receiver,q,decide)",
     "project(revision,prefix,sender,q,decide)"),
    ("stale grant restored", "harbour.mjs", "grants.get(g.actor) === g", "grants.has(g.actor)"),
    ("lost linked selection", "hud.mjs", "for (const id of ids)", "for (const id of ids.slice(0,1))"),
    ("no sharing right", "harbour.mjs", "(actor === recipient || sender.share)", "true"),
    ("wrong history origin", "harbour.mjs", "history.instanceId !== instances[branch]", "false"),
    ("late dependency", "policy.mjs", "bound = row.known", "bound = cut"),
]
with tempfile.TemporaryDirectory() as scratch:
    root = Path(scratch)
    for directory in ["viewport-history", "navigation-calculus-5", "self-build"]:
        (root / directory).symlink_to(here.parent / directory, target_is_directory=True)
    study = root / "copy"
    study.mkdir()
    for source in here.glob("*.mjs"):
        shutil.copyfile(source, study / source.name)
    subprocess.run(["node", "trial.mjs"], cwd=study, check=True)
    subprocess.run(["node", "edges.mjs"], cwd=study, check=True)
    for name, file, old, new in changes:
        target = study / file
        text = target.read_text()
        if text.count(old) != 1:
            raise SystemExit(f"Mutation site changed for {name}")
        target.write_text(text.replace(old, new))
        entry = "edges.mjs" if name in {"no sharing right", "wrong history origin"} else "trial.mjs"
        result = subprocess.run(["node", entry], cwd=study, capture_output=True, text=True)
        target.write_text(text)
        if result.returncode == 0 or "ERR_ASSERTION" not in result.stderr:
            raise SystemExit(f"Expected an assertion for {name}. {result.stderr[:350]}")
        print("Detected:", name)
