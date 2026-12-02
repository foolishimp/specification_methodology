"""The installed v2.4.3-rc.3 release that the calculus and traversal bases derive from.

Both bases pin that release's installed manifest by digest. The release is
materialized once per run into a temporary fixture store from the source
repository's immutable annotated tag, by the manager's own install path
(`GitSnapshot`, `build_manifest`, `materialize_snapshot`), so the tests read no
default store and no earlier install.
"""

from __future__ import annotations

from pathlib import Path
import subprocess
import tempfile

from stdo_toolchain.git_source import GitSnapshot
from stdo_toolchain.manifest import build_manifest, materialize_snapshot

CUT = "v2.4.3-rc.3"
_HERE = Path(__file__).resolve().parent
_store: tempfile.TemporaryDirectory[str] | None = None


def installed_rc3() -> Path:
    """The release directory of a fixture store holding the exact v2.4.3-rc.3 install."""
    global _store
    if _store is None:
        repository = subprocess.run(
            ["git", "-C", str(_HERE), "rev-parse", "--show-toplevel"],
            check=True,
            capture_output=True,
            text=True,
        ).stdout.strip()
        store = tempfile.TemporaryDirectory(prefix="stdo-rc3-store-")
        with GitSnapshot(repository, CUT) as snapshot:
            materialize_snapshot(
                snapshot,
                build_manifest(snapshot),
                Path(store.name) / "releases" / CUT,
            )
        _store = store
    return Path(_store.name) / "releases" / CUT
