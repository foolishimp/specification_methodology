"""Check retained evidence without reading the live STDO checkout or extracting files."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path, PurePosixPath
import tarfile

folder = Path(__file__).resolve().parents[1] / "contracts/stdo4"
archive = folder / "baseline-20261229.tar.gz"
data = archive.read_bytes()
digest = (folder / "baseline-20261229.sha256").read_text().split()[0]
if sha256(data).hexdigest() != digest:
    raise SystemExit("Snapshot digest mismatch")

prefix = "../specification_methodology/v3/"
with tarfile.open(fileobj=BytesIO(data), mode="r:gz") as snapshot:
    if any(not member.isfile() for member in snapshot):
        raise SystemExit("Expected regular files only")
    pins = snapshot.extractfile("INPUTS.sha256").read().decode().splitlines()
    expected = {}
    for line in pins:
        checksum, path = line.split("  ", 1)
        name = path.removeprefix(prefix)
        parts = PurePosixPath(name)
        if (name == path or parts.is_absolute() or ".." in parts.parts
                or str(parts) != name or name in expected or name == "INPUTS.sha256"):
            raise SystemExit(f"Invalid snapshot path {path}")
        expected[name] = checksum
    if snapshot.getnames() != sorted([*expected, "INPUTS.sha256"]):
        raise SystemExit("Snapshot inventory mismatch")
    for name, checksum in expected.items():
        if sha256(snapshot.extractfile(name).read()).hexdigest() != checksum:
            raise SystemExit(f"Retained input mismatch for {name}")
print(f"Verified snapshot and {len(expected)} retained inputs")
