#!/usr/bin/env python3
"""Offline T-039 review archive verification. Run from the Product root."""
import argparse
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile, BadZipFile

HERE = Path("build_tenants/main/studies/self-build/reviews")
TICKET = ".ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md"
DELIVERY = Path("build_tenants/main/dist/multiverse-lab/self-build")
ARCHIVE = HERE.parent / "05-offline/Multiverse.zip"
PRIOR = {"qa4": "qa3", "qa4r": "qa4", "qa4s": "qa4r", "qa5": "qa4s"}
RECEIPTS = {
    "expectations": "a0973b81b8868dfacfd7484da0158bbe8651f72c60396530fd5fc45ca39b78cb",
    "qa1": "fb68a246a13eeba1e5530837c89ff7fcf08f01de4be8b015703b3a6b60d0e6d6",
    "qa2": "b1781804227f0b34c4d327cb8d61743bc693ae200daf4bdc2c5992291291a88d",
    "qa3": "009503d8bd0757762f9d161703a822df0236e6984acee921041adb36d20d1f87",
    "qa4": "62f4aa103b8c373a36651d1f699d7dfecd18fde42a8e5ae032b0b7abd41750cb",
    "qa4r": "36542f6886cedbf389307ad2adc30f997d698baf258247cad2c508a4a36c0e61",
    "qa4s": "c2b831b2867161370b90c8ddd974fc14bf249458013b89c3714ac38abc9e8a81",
    "qa5": "726eabe1298fb1c0f166b00ddc5a85bb497acb57234d95dac00cec9e30131d8e",
}


def regular(path):
    if path.is_absolute() or ".." in path.parts:
        raise ValueError(f"outside checkout: {path}")
    for part in (*reversed(path.parents), path):
        if part.is_symlink():
            raise ValueError(f"symlink: {part}")
    if not path.is_file():
        raise ValueError(f"missing regular file: {path}")
    return path


def checked(path, expected):
    data = regular(path).read_bytes()
    actual = hashlib.sha256(data).hexdigest()
    if actual != expected:
        raise ValueError(f"{path}: expected {expected}, got {actual}")
    return data


def source(scope, name):
    if name == TICKET:
        return HERE / scope / "T-039.txt"
    if name == "PRIOR.md":
        return HERE / PRIOR[scope] / "review.md"
    if scope == "qa4s" and name in ("LAYOUT.txt", "LAYOUT.sha256"):
        return HERE / scope / name
    return Path(name)


def delivery_zip(expected):
    with ZipFile(regular(ARCHIVE)) as archive:
        if sorted(archive.namelist()) != sorted(expected):
            raise ValueError(f"{ARCHIVE}: members differ from review")
        for name, digest in expected.items():
            actual = hashlib.sha256(archive.read(name)).hexdigest()
            if actual != digest:
                raise ValueError(f"{ARCHIVE}!{name}: expected {digest}, got {actual}")
    print(f"QA5 ZIP matches all {len(expected)} delivery entries")


def verify(scope, pin, zip_only):
    folder = HERE / scope
    hashes = json.loads(checked(folder / "receipt.json", pin))["sha256"]
    checked(folder / "review.md", hashes["review.md"])
    if scope == "expectations":
        print("expectations: receipt and report match")
        return 0

    failures = 0
    delivery = {}
    for listing in ("inputs.sha256", "context.sha256"):
        rows = checked(folder / listing, hashes[listing]).decode().splitlines()
        direct = len(rows)
        matched = 0
        for row in rows:
            digest, name = row.split("  ", 1)
            path = source(scope, name)
            if scope == "qa5" and path.is_relative_to(DELIVERY):
                delivery["Multiverse/" + str(path.relative_to(DELIVERY))] = digest
                if zip_only:
                    direct -= 1
                    continue
            try:
                data = checked(path, digest)
                if scope == "qa4s" and name == "LAYOUT.sha256":
                    for line in data.decode().splitlines():
                        sha, member = line.split("  ", 1)
                        checked(Path(member), sha)
                matched += 1
            except (ValueError, OSError) as exc:
                print(f"{scope} {listing} {name}: {exc}", file=sys.stderr)
                failures += 1
        print(f"{scope} {listing}: {matched}/{direct} direct matches")
    if scope == "qa5" and not failures:
        delivery_zip(delivery)
    return failures


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip-only", action="store_true",
                        help="use ZIP members alone for the QA5 delivery tree")
    args = parser.parse_args()
    failures = 0
    for scope, pin in RECEIPTS.items():
        try:
            failures += verify(scope, pin, args.zip_only)
        except (OSError, ValueError, KeyError, BadZipFile) as exc:
            print(f"{scope}: {exc}", file=sys.stderr)
            failures += 1
    print(f"{failures} failures")
    return int(bool(failures))


if __name__ == "__main__":
    sys.exit(main())
