"""Exercise a dual-Method prefix on disposable copies of a two-host Product."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory


def read(file):
    return json.loads(file.read_bytes())


def run(*cmd, refuse=False):
    result = subprocess.run(cmd, text=True, capture_output=True)
    if refuse != (result.returncode != 0):
        raise RuntimeError(f"{cmd[0]} exited {result.returncode}\n{result.stderr}\n{result.stdout}")
    return result.stderr if refuse else result.stdout


def inventory(root):
    return {p.relative_to(root): sha256(p.read_bytes()).hexdigest() for p in root.rglob("*") if p.is_file()}


def copy_definition(source, folder):
    folder.mkdir()
    for file in (source, source.with_suffix(".names.json"), source.parent / "AGENTS.md", source.parent / "CLAUDE.md"):
        if file.is_file():
            shutil.copyfile(file, folder / file.name)
    return folder / source.name


def exercise(prefix, original, scratch):
    manager = prefix / "bin/stdo"
    migrate = prefix / "bin/stdo-migrate"
    setup = prefix / "bin/setup-project"
    product = read(original)
    stable = product["constitution"]["stdo"]["basis"]
    beta = read(prefix / "lib/basis.json")
    assert stable != beta
    packages = set()

    def check(file, basis):
        observed = json.loads(run(manager, "status", "--definition", file, "--verify"))
        assert observed["valid"] and not observed["failures"]
        assert (observed["basis"], observed["manifest_sha256"]) == (basis["uri"], basis["manifest_sha256"])
        for host in (".agents", ".claude"):
            base = file.parent / host
            receipt = read(base / "stdo-skills.receipt.json")
            assert receipt["kind"] == "stdo-skills.module-installation/1" and "release" not in receipt
            packages.add(receipt["package_sha256"])
            provider = base / "skills/stdo-context/scripts/provider.py"
            evidence = json.loads(run(sys.executable, "-IB", provider, "describe"))
            assert evidence["status"] == "verified"
            assert read(Path(evidence["root"]) / "PUBLIC_MANIFEST.json")["release"]["native_method"] == basis
            assert read(base / "stdo-skills/CONFIG.json")["native_method"]["basis"] == basis
        print(file.parent.name, observed["cut"], "both host bindings verified", flush=True)

    first = copy_definition(original, scratch / "first")
    second = copy_definition(original, scratch / "second project")
    for file in (first, second):
        run(setup, "install", file, "both")
        assert file.read_bytes() == original.read_bytes()
    check(first, stable)
    first_image = inventory(first.parent)
    previous = inventory(second.parent)
    cut = beta["uri"].split("/")[-2]
    assert "planned" in run(migrate, "plan", second, "--to", cut)
    assert inventory(second.parent) == previous
    assert "migrated" in run(migrate, "apply", second, "--to", cut)
    check(second, beta)
    assert inventory(first.parent) == first_image
    current = inventory(second.parent)
    assert "already current" in run(migrate, "apply", second, "--to", cut)
    assert inventory(second.parent) == current
    assert len(packages) == 1
    assert all(previous[k] == current[k] for k in previous if k.name.endswith(".names.json"))
    doc = read(second)
    for key in ("selector", "basis"):
        doc["constitution"]["stdo"][key] = product["constitution"]["stdo"][key]
    assert doc == product
    for bad in ("v0.0.0-beta.0", "v0.0.0-beta.999999"):
        run(migrate, "plan", second, "--to", bad, refuse=True)
        assert inventory(second.parent) == current
    # A mismatched project pin must fail even with another usable version installed.
    saved = second.read_bytes()
    bad = read(second)
    bad["constitution"]["stdo"]["basis"]["manifest_sha256"] = stable["manifest_sha256"]
    second.write_text(json.dumps(bad))
    run(manager, "status", "--definition", second, "--verify", refuse=True)
    run(setup, "plan", second, "both", refuse=True)
    second.write_bytes(saved)
    edited = second.parent / ".agents/skills/stdo-work/SKILL.md"
    saved = edited.read_bytes()
    edited.write_bytes(saved + b"\nlocal edit")
    changed = inventory(second.parent)
    run(migrate, "rollback", second, refuse=True)
    run(migrate, "apply", second, "--to", stable["uri"].split("/")[-2], refuse=True)
    assert inventory(second.parent) == changed
    edited.write_bytes(saved)
    assert "restored" in run(migrate, "rollback", second)
    assert inventory(second.parent) == previous and inventory(first.parent) == first_image
    check(second, stable)
    print("One Skills package", packages.pop(), "Plan, repeat, refusal and rollback verified.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prefix", type=Path)
    parser.add_argument("definition", type=Path)
    args = parser.parse_args()
    if not __debug__:
        parser.error("Checks require assertions")
    with TemporaryDirectory() as tmp:
        exercise(args.prefix.resolve(), args.definition.resolve(), Path(tmp).resolve())
