# T-040 interim integrated review

Fable reviewed this frozen candidate on 29 December 2026 from 01:39:42 to 01:42:35 UTC.
The [read-only review](review.md) assessed source and recorded evidence before the R1 and R2 changes.
It establishes no result for later candidates.

The [original findings](../interaction/review.md) were F1 (severity 2), F2 and F3 (severity 3),
and F4 and F5 (severity 4). Fable found F1, F2, F4 and F5 repaired and F3 repaired only for
the first recovery. R1 (repeat recovery) and R2 (keyboard resizing) both remained open at severity 4.

The [receipt](receipt.json) identifies the review and both manifests. The archive contains only
the 24 files in [inputs.sha256](inputs.sha256). [context.sha256](context.sha256) lists separate context.
Run from this directory to check the pinned manifest, every member name and every file digest.

```sh
python3.13 -IB - <<'PY'
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

manifest = Path('inputs.sha256').read_bytes()
assert sha256(manifest).hexdigest() == 'e5ff87c80441321fd982eb1d28f990eb1a1158ebbeffb994e110a95851178170'
rows = [line.split('  ', 1) for line in manifest.decode().splitlines()]
names = [name for digest, name in rows]
with ZipFile('subject.zip') as archive:
    assert len(set(names)) == len(names) == 24
    assert sorted(archive.namelist()) == sorted(names)
    for digest, name in rows:
        assert sha256(archive.read(name)).hexdigest() == digest, name
print('Verified 24 archived files')
PY
```
