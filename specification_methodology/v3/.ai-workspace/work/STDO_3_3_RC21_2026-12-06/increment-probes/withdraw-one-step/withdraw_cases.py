"""rc.21, the addition to ruling D (the owner's decision of 6 December): removing a declaration withdraws the id in one
step. Each case runs in a fresh copy of a Product whose check passes, through one manager's wrapper.

  removed-uncited:   an id's declaration removed, nothing citing it: `record-names` without `--write`, the check, then
                     `record-names --write` and the check.
  removed-cited:     the same id still cited by another page: `record-names --write` and the check; the citation removed;
                     `record-names --write` and the check.
  mistyped-rename:   the id's declaration rewritten with a mistyped id, nothing citing either: `record-names --write`,
                     the record's ids before and after, the check.
  mistaken-removal:  the id withdrawn by its declaration's removal; the declaration written back; the check;
                     `record-names --write --restore <id>`; the check.
  page-removed:      the page that declares two ids removed, one id cited, one not: `record-names --write`; the citation
                     removed; `record-names --write --drop <page>`; the check.
  page-entry-dropped: the page removed, nothing citing its ids, and its entry dropped by its path in the first write.
  drop-explicit:     an id's declaration removed, nothing citing it, and `--drop <id>` named.
  superseded-cited, superseded-uncited: a design record's id, cited or not, the record then declared superseded.
  retarget-with-gone: an id's declaration removed, nothing citing it, then `stdo retarget --write` of another page: the
                     record's ids and withdrawn ids before and after.
  redeclared:        an id withdrawn by its declaration's removal, then declared again for another requirement.
  removed-uncited-item, mistyped-rename-item: the first and third cases with the ids declared at list items, which
                     hold no anchor, so that no heading's name the record keeps reports the removal.
usage: withdraw_cases.py <wrapper> <Product> <OUT>; OUT must not exist."""
import json
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

WRAPPER, SOURCE, OUT = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
if OUT.exists():
    sys.exit(f"refused: {OUT} exists")
OUT.mkdir(parents=True)
D = ["--definition", "stdo_default.json"]
R = "specification/requirements"
RECORD = "stdo_default.names.json"
LOANS = "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Rates\n\nRates.\n"
ONE = "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n"
ADR = ("# ADR-077 Catalogue store\n\n| Field | Value |\n|---|---|\n| `Status:` | `{status}` |\n\n## Decision\n\n"
       "- DEC-077: one store.\n")


class Case:
    def __init__(self, name: str) -> None:
        self.name, self.root = name, OUT / f"w-{name}"
        shutil.copytree(SOURCE, self.root)
        self.log = (OUT / f"{name}.txt").open("w", encoding="utf-8")
        self.run("--version")

    def note(self, text: str) -> None:
        self.log.write(f"### {text}\n")
        self.log.flush()

    def run(self, *words: str) -> int:
        done = subprocess.run([WRAPPER, *words], cwd=self.root, capture_output=True, text=True)
        self.log.write(f"$ stdo {shlex.join(words)}\n{done.stdout}{done.stderr}[exit={done.returncode}]\n")
        self.log.flush()
        return done.returncode

    def write(self, path: str, text: str) -> None:
        (self.root / path).parent.mkdir(parents=True, exist_ok=True)
        (self.root / path).write_text(text, encoding="utf-8")
        self.note(f"wrote {path} ({len(text.encode())} bytes)")

    def remove(self, path: str) -> None:
        (self.root / path).unlink()
        self.note(f"removed {path}")

    def ids(self) -> None:
        record = json.loads((self.root / RECORD).read_text(encoding="utf-8"))
        mine = [i for i in record["ids"] if "LOAN" in i or "LAON" in i or "077" in i]
        self.note(f"the record: ids {mine}, withdrawn {record.get('withdrawn', [])}, loans.md entry "
                  f"{'there' if f'{R}/loans.md' in record['pages'] else 'gone'}")


def fresh(name: str, cite_second: bool = False) -> Case:
    case = Case(name)
    case.write(f"{R}/loans.md", LOANS)
    case.write(f"{R}/c.md", "# C\n\nFees follow REQ-LOAN-001.\n" + ("\nRates follow REQ-LOAN-002.\n" if cite_second else ""))
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.ids()
    return case


case = fresh("removed-uncited")
case.write(f"{R}/loans.md", ONE)
case.run("record-names", *D)
case.run("check-references", *D)
case.run("record-names", *D, "--write")
case.ids()
case.run("check-references", *D)

case = fresh("removed-cited", cite_second=True)
case.write(f"{R}/loans.md", ONE)
case.run("record-names", *D, "--write")
case.ids()
case.run("check-references", *D)
case.write(f"{R}/c.md", "# C\n\nFees follow REQ-LOAN-001.\n")
case.note("the citation of REQ-LOAN-002 removed")
case.run("record-names", *D, "--write")
case.ids()
case.run("check-references", *D)

case = fresh("mistyped-rename")
case.write(f"{R}/loans.md", ONE + "\n## REQ-LAON-002 Rates\n\nRates.\n")
case.run("record-names", *D, "--write")
case.ids()
case.run("check-references", *D)

case = fresh("mistaken-removal")
case.write(f"{R}/loans.md", ONE)
case.run("record-names", *D, "--write")
case.ids()
case.write(f"{R}/loans.md", LOANS)
case.note("the declaration of REQ-LOAN-002 written back")
case.run("check-references", *D)
case.run("record-names", *D, "--write", "--restore", "REQ-LOAN-002")
case.ids()
case.run("check-references", *D)

case = fresh("page-removed")
case.remove(f"{R}/loans.md")
case.run("record-names", *D, "--write")
case.ids()
case.run("check-references", *D)
case.write(f"{R}/c.md", "# C\n\nNo fees.\n")
case.note("the citation of REQ-LOAN-001 removed")
case.run("record-names", *D, "--write", "--drop", f"{R}/loans.md")
case.ids()
case.run("check-references", *D)

case = fresh("page-entry-dropped")
case.write(f"{R}/c.md", "# C\n\nNo fees.\n")
case.run("record-names", *D, "--write")
case.remove(f"{R}/loans.md")
case.run("record-names", *D, "--write", "--drop", f"{R}/loans.md")
case.ids()
case.run("check-references", *D)

case = fresh("drop-explicit")
case.write(f"{R}/loans.md", ONE)
case.run("record-names", *D, "--write", "--drop", "REQ-LOAN-002")
case.ids()
case.run("check-references", *D)

for cited in (True, False):
    case = Case("superseded-cited" if cited else "superseded-uncited")
    case.write("build_tenants/default/design/adrs/ADR-077.md", ADR.format(status="active"))
    if cited:
        case.write(f"{R}/c.md", "# C\n\nThe store follows DEC-077.\n")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.ids()
    case.write("build_tenants/default/design/adrs/ADR-077.md", ADR.format(status="superseded"))
    case.run("record-names", *D, "--write")
    case.ids()
    case.run("check-references", *D)

case = fresh("retarget-with-gone")
case.write(f"{R}/notes.md", "# Notes\n\nSee [the fees](c.md).\n")
case.run("record-names", *D, "--write")
case.ids()
case.write(f"{R}/loans.md", ONE)
case.note("REQ-LOAN-002's declaration removed; no record-names after it")
(case.root / R / "c.md").rename(case.root / R / "d.md")
case.note(f"{R}/c.md renamed by hand to {R}/d.md")
case.run("retarget", *D, f"{R}/c.md", f"{R}/d.md", "--write")
case.ids()
case.run("check-references", *D)

case = fresh("redeclared")
case.write(f"{R}/loans.md", ONE)
case.run("record-names", *D, "--write")
case.ids()
case.write(f"{R}/loans.md", ONE + "\n## REQ-LOAN-002 Penalties\n\nA late payment pays a penalty.\n")
case.note("REQ-LOAN-002 declared again for another requirement")
case.run("record-names", *D, "--write")
case.run("check-references", *D)

ITEMS = "# Loans\n\n- REQ-LOAN-001: fees.\n- REQ-LOAN-002: rates.\n"
ITEM = "# Loans\n\n- REQ-LOAN-001: fees.\n"
for name, text in (("removed-uncited-item", ITEM), ("mistyped-rename-item", ITEM + "- REQ-LAON-002: rates.\n")):
    case = Case(name)
    case.write(f"{R}/loans.md", ITEMS)
    case.write(f"{R}/c.md", "# C\n\nFees follow REQ-LOAN-001.\n")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.ids()
    case.write(f"{R}/loans.md", text)
    case.run("record-names", *D)
    case.run("check-references", *D)
    case.run("record-names", *D, "--write")
    case.ids()
    case.run("check-references", *D)
