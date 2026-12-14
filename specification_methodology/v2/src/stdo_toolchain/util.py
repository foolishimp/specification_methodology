"""Small deterministic filesystem and hashing helpers."""

from __future__ import annotations

import errno
import hashlib
import json
import os
import stat
import tempfile
from dataclasses import dataclass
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


# What a path holds, taken from its status before any open (`classified_bytes`).
ABSENT_PATH, FOLDER_PATH, SPECIAL_PATH, REGULAR_PATH = "absent", "folder", "special", "regular"


def classified_bytes(path: Path) -> tuple[str, bytes | None]:
    """What a path holds and, for a regular file, its bytes, by one open that waits on no writer: the
    path's status is taken first, following a symbolic link as `open` would, and only a regular file
    is opened, without blocking, and confirmed from the open file to be the one its status named, so
    no special file, a named pipe, a socket or a device, is ever opened or waited on. An error of the
    status or the open other than no file, a permission refused among them, is raised."""
    try:
        status = os.stat(path)
    except (FileNotFoundError, NotADirectoryError):
        return ABSENT_PATH, None
    if stat.S_ISDIR(status.st_mode):
        return FOLDER_PATH, None
    if not stat.S_ISREG(status.st_mode):
        return SPECIAL_PATH, None
    try:
        descriptor = os.open(path, os.O_RDONLY | getattr(os, "O_NONBLOCK", 0) | getattr(os, "O_CLOEXEC", 0))
    except (FileNotFoundError, NotADirectoryError):
        return ABSENT_PATH, None
    try:
        opened = os.fstat(descriptor)
        if stat.S_ISDIR(opened.st_mode):
            return FOLDER_PATH, None
        if not stat.S_ISREG(opened.st_mode):
            return SPECIAL_PATH, None  # a special file put in its place between the status and the open
        chunks = []
        while True:
            chunk = os.read(descriptor, 1 << 20)
            if not chunk:
                break
            chunks.append(chunk)
        return REGULAR_PATH, b"".join(chunks)
    finally:
        os.close(descriptor)


def file_bytes(path: Path) -> bytes | None:
    """A file's bytes as they stand, never read through a symbolic link and never from a special
    file, which is not opened (`classified_bytes`): None where the path is a symbolic link, absent,
    a folder or no regular file."""
    if path.is_symlink():
        return None
    return classified_bytes(path)[1]


# The errors by which a platform or file system says it gives no folder sync: a folder that cannot be opened for
# reading (on Windows none can), or a file system whose `fsync` takes no folder.
_NO_FOLDER_SYNC = frozenset(code for code in (
    errno.EACCES, errno.EPERM, errno.EISDIR, errno.EBADF, errno.EINVAL,
    getattr(errno, "ENOTSUP", None), getattr(errno, "EOPNOTSUPP", None)) if code is not None)


def sync_folder(folder: Path) -> None:
    """Sync a folder's entries after a rename in it, where the platform gives a folder sync: the
    folder opened for reading and synced with `os.fsync`. Where it cannot be opened so, or the file
    system takes no folder sync (`_NO_FOLDER_SYNC`), nothing is synced and nothing raised; any other
    error is raised as an OSError whose text says the folder could not be synced. `os.fsync` is
    `fsync(2)`: on macOS it asks no full flush of the drive's cache (`F_FULLFSYNC`), so no write
    claims to survive a power loss."""
    try:
        descriptor = os.open(folder, os.O_RDONLY | getattr(os, "O_DIRECTORY", 0) | getattr(os, "O_CLOEXEC", 0))
    except OSError as error:
        if error.errno in _NO_FOLDER_SYNC:
            return
        raise OSError(error.errno, f"its folder could not be synced: {_why(error)}", str(folder)) from error
    try:
        os.fsync(descriptor)
    except OSError as error:
        if error.errno not in _NO_FOLDER_SYNC:
            raise OSError(error.errno, f"its folder could not be synced: {_why(error)}", str(folder)) from error
    finally:
        os.close(descriptor)


def write_whole(path: Path, data: bytes, expected: bytes | _NoFile | None = None,
                renames: list[tuple[Path, Path]] | None = None) -> None:
    """Write `data` to `path` whole or not at all: to a temporary file in its own folder, flushed
    and synced, given the file's mode, or for a new file the mode the process's umask gives, then
    put in its place by one atomic rename, after which the folder is synced (`sync_folder`); an
    error of that sync is raised after the rename, so the caller decides by `renamed`, as for an
    interrupt there. A symbolic link is never written through or replaced.
    With `expected`, the file must hold exactly those bytes, or, with `NO_FILE`, nothing may be at
    the path: they are compared after the temporary file is synced and just before the rename, so
    only that comparison and the rename lie between them; a file that holds other bytes, has become
    a symbolic link, or is there where none was, is not written (`FileChanged`).

    With `renames`, the writer records there, just before the rename, the path and the name of its
    temporary file, which only it knows; whether the rename happened is then a fact about that
    file alone, which `renamed` reads after any exception: gone, the rename put it in place; still
    there, it did not, and `renamed` removes it. So a caller learns which files the writer replaced,
    an interrupt after the rename among them, without reading what any file holds. On any failure
    before that record, or, without `renames`, before the rename, the writer removes its temporary
    file itself and leaves the file untouched.
    One window stays open: an interrupt that lands inside `tempfile.mkstemp`, after it creates the
    temporary file and before it returns the name, leaves that file in the folder; no other file
    changes."""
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
    name = None
    record = None
    try:
        # one statement binds the name once `mkstemp` returns it
        descriptor, name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
        with os.fdopen(descriptor, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(name, mode)
        if expected is NO_FILE:
            if os.path.lexists(path):
                raise FileChanged(f"{path} is there now, where its writer read no file, so another hand wrote it")
        elif expected is not None and file_bytes(path) != expected:
            raise FileChanged(f"{path} does not hold the bytes its writer read, so another hand changed it")
        record = (path, Path(name))
        if renames is not None:
            renames.append(record)
        os.replace(name, path)
        sync_folder(path.parent)
    except BaseException:
        # once recorded, the temporary file is the caller's to decide by (`renamed`); before, this writer's to remove;
        # a removal that fails hands the file to the caller, which observes it as not renamed and names it, and the
        # cause that stopped the write is the one raised
        if name is not None and not (renames is not None and any(item is record for item in renames)):
            try:
                os.unlink(name)
            except FileNotFoundError:
                pass
            except OSError:
                if renames is not None:
                    renames.append((path, Path(name)))
        raise


@dataclass(frozen=True)
class Renamed:
    """What a caller observed of one rename `write_whole` recorded: whether it replaced the file, True
    where its temporary file is gone, False where it is still there, None where its state could not
    be read, which is never taken for a rename that happened; and, where the temporary file is left
    in the folder, why it could not be removed or observed."""

    path: Path
    temporary: Path
    replaced: bool | None
    left: str = ""


def _why(error: OSError) -> str:
    return error.strerror or errno.errorcode.get(error.errno or 0, "") or str(error)


def renamed(renames: list[tuple[Path, Path]]) -> list[Renamed]:
    """After any exception from `write_whole`, each rename it recorded, observed apart, in its order:
    its temporary file gone, the rename happened; still there, it did not, and it is removed, or left
    and named with why where the removal fails; its state unreadable, undetermined, and left. No
    observation or removal raises, so none stops another or replaces the caller's cause."""
    observed: list[Renamed] = []
    for path, temporary in renames:
        try:
            os.lstat(temporary)
        except FileNotFoundError:
            observed.append(Renamed(path, temporary, True))
            continue
        except OSError as error:
            observed.append(Renamed(path, temporary, None, _why(error)))
            continue
        try:
            os.unlink(temporary)
        except FileNotFoundError:
            observed.append(Renamed(path, temporary, False))
        except OSError as error:
            observed.append(Renamed(path, temporary, False, _why(error)))
        else:
            observed.append(Renamed(path, temporary, False))
    return observed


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
