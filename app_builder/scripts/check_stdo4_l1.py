"""Verify the T-041 development selection. Live comparison and kit export are opt-in."""
import argparse
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import subprocess
import sys
import tarfile

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "contracts/stdo4"
PREFIX = "../specification_methodology/v3/"
KIT = ".ai-workspace/work/T-053/l1/stdo-common-4.0.0-dev.l1.tar.gz"
SNAPSHOT = "74b6caf8c221be301657fd04184f178f8772d192d18f715d0822ae886f2ff039"
PAYLOAD = "4c4ba0afd35b8e5ce7e71ec1962df722924df8f9c9aabb691344aad36609e4c1"


def read_selection(location, stamp, expected):
    raw = (location / f"baseline-{stamp}.tar.gz").read_bytes()
    if sha256(raw).hexdigest() != expected:
        raise SystemExit(f"Wrong archive for {stamp}")
    with tarfile.open(fileobj=BytesIO(raw), mode="r:gz") as archive:
        manifest = archive.extractfile("INPUTS.sha256").read()
        if manifest != (location / "INPUTS.sha256").read_bytes():
            raise SystemExit(f"Manifest drift for {stamp}")
        files = {}
        for row in manifest.decode().splitlines():
            digest, path = row.split("  ", 1)
            name = path.removeprefix(PREFIX)
            data = archive.extractfile(name).read()
            if name == path or name in files or sha256(data).hexdigest() != digest:
                raise SystemExit(f"Invalid retained input {path}")
            files[name] = data
        if archive.getnames() != sorted([*files, "INPUTS.sha256"]):
            raise SystemExit(f"Inventory mismatch for {stamp}")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true", help="also check the current sibling")
    parser.add_argument("--kit", type=Path, help="write the verified archive to a new file")
    args = parser.parse_args()
    subprocess.run([sys.executable, "-IB", str(ROOT / "scripts/check_stdo4.py")], check=True)
    old = read_selection(BASE, "20261229", "a0dc0108f78ecf6e89fa9df712416a777de6ee9adfa167063287a843b058fc34")
    new = read_selection(BASE / "dev-l1", "20261230", SNAPSHOT)
    changed = sorted(name for name in old if old[name] != new.get(name))
    if changed != ["specification/conformance/README.md", "specification/requirements/README.md"]:
        raise SystemExit(f"Reconcile changes first: {changed}")
    if sha256(new[KIT]).hexdigest() != PAYLOAD:
        raise SystemExit("Unexpected Common package")
    print(f"{len(new)} retained, {len(old) - len(changed)} unchanged, {len(new) - len(old)} added")
    print("Reviewed changes:", *changed)
    if args.live:
        drift = [name for name, value in new.items() if not (ROOT / PREFIX / name).is_file()
                 or (ROOT / PREFIX / name).read_bytes() != value]
        if drift:
            raise SystemExit("Reassess live inputs: " + ", ".join(drift))
        print("Live selection matches")
    if args.kit:
        with args.kit.open("xb") as out:
            out.write(new[KIT])
    print("Common SHA-256", PAYLOAD)


if __name__ == "__main__":
    main()
