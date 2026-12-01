#!/usr/bin/env python3
"""Census of reference-binding breaches in the method payload, by member and kind; decides nothing.

usage: census.py [--out FILE]

A caller of the toolchain manager's `check-references`, which owns the kinds,
the surfaces and the exemptions by kind (PRODUCT_DEFINITION, Reference check).
It runs the check from this source tree's manager over the method's Product
Definition, narrowed to the payload `build_tenants/common`, and writes the
counts by member and kind, the places by kind and the totals. `--out` writes
the record; without it the record is printed.

The earlier census held its own patterns; the check now owns them. The
census the check reproduced is this file's record at commit f9edcd4b6.
Every difference is a false breach the check no longer reports (Apache
licence text, the read-first compound, an ordinal after "a", an ordinal word
with a step or route, a camelCase keyword, a UUID), a positional form it
reads in addition (an obligation, condition or pattern number, a numbered
anchor named outside a link) or the new kind of a numbered heading.
"""
import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
V3 = HERE.parents[2]
sys.path.insert(0, str(V3.parent / "v2" / "src"))

from stdo_toolchain.reference_binding import check_references  # noqa: E402


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--out", type=Path)
    args = ap.parse_args(argv)
    report = check_references(V3 / "stdo_3.json", [V3 / "build_tenants" / "common"])
    prefix = "build_tenants/common/"
    members = {}
    for path, counts in report["by_file"].items():
        members[path.removeprefix(prefix)] = {k: v for k, v in counts.items() if v}
    record = {
        "kind": "stdo.reference-binding-census",
        "root": "build_tenants/common",
        "standing": "counts by the manager's check-references; candidates for the rewrite, not findings",
        "totals": report["totals"],
        "breach_count": report["breach_count"],
        "files_checked": report["files_checked"],
        "files_with_breaches": report["files_with_breaches"],
        "places": {
            kind: [path.removeprefix(prefix) for path in paths]
            for kind, paths in report["places"].items()
            if kind != "authored"
        },
        "members": dict(sorted(members.items())),
    }
    data = json.dumps(record, indent=2, ensure_ascii=False) + "\n"
    if args.out:
        args.out.write_text(data, encoding="utf-8")
    else:
        print(data, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
