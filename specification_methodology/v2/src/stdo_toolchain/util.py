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


class FileChanged(StdoError):
    """A file that does not hold the bytes its writer expected there: another hand changed it."""


class _NoFile:
    """What a writer expects where it read no file: nothing at the path."""

    __slots__ = ()

    def __repr__(self) -> str:
        return "NO_FILE"


NO_FILE = _NoFile()


def file_bytes(path: Path) -> bytes | None:
    """A file's bytes as they stand, never read through a symbolic link: None where the path is a
    symbolic link, absent or no file."""
    if path.is_symlink():
        return None
    try:
        return path.read_bytes()
    except (FileNotFoundError, IsADirectoryError, NotADirectoryError):
        return None


def write_whole(path: Path, data: bytes, expected: bytes | _NoFile | None = None,
                replaced: list[Path] | None = None) -> None:
    """Write `data` to `path` whole or not at all: to a temporary file in its own folder, flushed
    and synced, given the file's mode, or for a new file the mode the process's umask gives, then
    put in its place by one atomic rename. On any failure before the rename the temporary file is
    removed and the file is as it was. A symbolic link is never written through or replaced. With
    `expected`, the file must hold exactly those bytes, or, with `NO_FILE`, nothing may be at the
    path: they are compared after the temporary file is synced and just before the rename, so only
    that comparison and the rename lie between them; a file that holds other bytes, has become a
    symbolic link, or is there where none was, is not written (`FileChanged`). With `replaced`, the
    writer appends `path` to it once its rename has put the new file in place, also where an
    exception follows the rename, and never where it stopped before the rename: the rename moves
    the temporary file, whose name only this writer knows, so where that file is gone the rename
    happened, and the writer records it in its `finally`. A caller learns from the writer which
    files it replaced, never from the bytes a file holds. An interrupt that lands inside that
    `finally`, after the rename and before the append, goes unreported: no Python code closes that
    window, since an interrupt can land between any two statements."""
    if path.is_symlink():
        if expected is not None:
            raise FileChanged(f"{path} is a symbolic link now, so another hand changed it")
        raise StdoError(f"{path} is a symbolic link, which is never written through or replaced")
    try:
        mode = stat.S_IMODE(path.stat().st_mode)
    except FileNotFoundError:
        mask = os.umask(0)
        os.umask(mask)
        mode = 0o666 & ~mask
    descriptor, temporary_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    temporary = Path(temporary_name)
    renaming = False
    try:
        with os.fdopen(descriptor, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(temporary, mode)
        if expected is NO_FILE:
            if os.path.lexists(path):
                raise FileChanged(f"{path} is there now, where its writer read no file, so another hand wrote it")
        elif expected is not None and file_bytes(path) != expected:
            raise FileChanged(f"{path} does not hold the bytes its writer read, so another hand changed it")
        renaming = True
        os.replace(temporary, path)
    finally:
        if os.path.lexists(temporary):
            temporary.unlink()
        elif renaming and replaced is not None:
            replaced.append(path)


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
