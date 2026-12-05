"""Small deterministic filesystem and hashing helpers."""

from __future__ import annotations

import hashlib
import json
import os
import stat
import tempfile
from pathlib import Path
from typing import Any

from .errors import StdoError


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def canonical_json_bytes(value: Any) -> bytes:
    return (json.dumps(value, indent=2, sort_keys=True) + "\n").encode("utf-8")


def load_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise StdoError(f"JSON file does not exist: {path}") from exc
    except json.JSONDecodeError as exc:
        raise StdoError(f"Invalid JSON at {path}: {exc}") from exc


def atomic_write(path: Path, data: bytes, *, mode: int = 0o644) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    descriptor, temporary_name = tempfile.mkstemp(
        dir=path.parent,
        prefix=f".{path.name}.",
        suffix=".tmp",
    )
    temporary_path = Path(temporary_name)
    try:
        with os.fdopen(descriptor, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(temporary_path, mode)
        os.replace(temporary_path, path)
    finally:
        if temporary_path.exists():
            temporary_path.unlink()


def write_whole(path: Path, data: bytes) -> None:
    """Write `data` to `path` whole or not at all: to a temporary file in its own folder, flushed
    and synced, given the file's mode, or for a new file the mode the process's umask gives, then
    put in its place by one atomic rename. On any failure the temporary file is removed and the file
    is as it was. A symbolic link is never written through or replaced."""
    if path.is_symlink():
        raise StdoError(f"{path} is a symbolic link, which is never written through or replaced")
    try:
        mode = stat.S_IMODE(path.stat().st_mode)
    except FileNotFoundError:
        mask = os.umask(0)
        os.umask(mask)
        mode = 0o666 & ~mask
    descriptor, temporary_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    temporary = Path(temporary_name)
    try:
        with os.fdopen(descriptor, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(temporary, mode)
        os.replace(temporary, path)
    finally:
        if temporary.exists():
            temporary.unlink()


def ensure_relative_member(path: str) -> str:
    candidate = Path(path)
    if not path or candidate.is_absolute() or ".." in candidate.parts:
        raise StdoError(f"Unsafe release member path: {path!r}")
    normalized = candidate.as_posix()
    if normalized in {".", ""}:
        raise StdoError(f"Unsafe release member path: {path!r}")
    return normalized


def ensure_within(root: Path, candidate: Path) -> Path:
    resolved_root = root.resolve()
    resolved_candidate = candidate.resolve()
    try:
        resolved_candidate.relative_to(resolved_root)
    except ValueError as exc:
        raise StdoError(f"Resolved path escapes managed root: {candidate}") from exc
    return resolved_candidate
