"""rc.20, item 1: the two cases of rc.19's closing read, run through an installed build's private wrapper only,
each in a fresh copy of a Product whose check passes, each heading cited from another page by its anchor:
  plain-heading:    `## Under GLOSSARY, Defined terms`, a plain form in a heading's words, in a Product that is the
                    method's own source project (a declared payload tree, build_tenants/default/payload/, whose
                    standards/ holds SPEC_METHOD.md); its own standard GLOSSARY.md renamed by hand to LEXICON.md.
  textlink-heading: `## See [p](my pond.md)`, text written as a link in a heading's words; `my pond.md` renamed by
                    hand to ponds2.md.
  textlink-there:   the same heading while `my pond.md` is there, where the text, holding a space outside angle
                    brackets, is no link and already a dead citation: its remedy applied as written, no move.
Each case: the check before and after the hand move; the check's remedy at the heading's line, applied exactly as
written (an alias line written where it says, an edit at the citation as it says; a correction by hand that names no
destination is made with the place the case moved the target to, as the author knows it; a step naming a page that is
not there is not applied, and the transcript says so); `record-names --write` and the check; then the command the
names record's message names for the gone page, its placeholder given the new place, `record-names --write` and the
check. The heading's citer is reported after each step.
usage: remedy_cases.py <wrapper> <Product> <OUT>; OUT must not exist."""
import json
import re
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
HEADING = re.compile(r"first keep the heading's anchor: write (<a id=\"[^\"]+\"></a>) on the line directly after the "
                     r"heading, beside any alias already there, since the citation stands in its words and no command "
                     r"rewrites it; then (.+)\Z", re.S)
ALIAS_LINE = re.compile(r"^(?:<a\s+(?:id|name)\s*=\s*\"[^\"]+\"\s*>\s*</a>[ \t]*)+$")


class Case:
    def __init__(self, name: str) -> None:
        self.name, self.root = name, OUT / f"w-{name}"
        shutil.copytree(SOURCE, self.root)
        self.log = (OUT / f"{name}.txt").open("w", encoding="utf-8")
        self.run("--version")

    def note(self, text: str) -> None:
        self.log.write(f"### {text}\n")
        self.log.flush()

    def run(self, *words: str) -> tuple[int, str]:
        done = subprocess.run([WRAPPER, *words], cwd=self.root, capture_output=True, text=True)
        self.log.write(f"$ stdo {shlex.join(words)}\n{done.stdout}{done.stderr}[exit={done.returncode}]\n")
        self.log.flush()
        return done.returncode, done.stdout

    def write(self, path: str, text: str) -> None:
        (self.root / path).parent.mkdir(parents=True, exist_ok=True)
        (self.root / path).write_text(text, encoding="utf-8")

    def report(self) -> dict:
        code, out = self.run("check-references", *D, "--json")
        return json.loads(out)

    def at(self, report: dict, path: str, line: int) -> list[dict]:
        return [item for item in report["breaches"] if (item["path"], item["line"]) == (path, line)]

    def citer(self, citer: str) -> None:
        report = self.report()
        found = self.at(report, citer, 3)
        self.note(f"the heading's citer {citer}:3: {'DEAD: ' + found[0]['instead'] if found else 'resolves'}; "
                  f"breaches {len(report['breaches'])}, invalid {len(report['invalid'])}")

    def apply(self, page: str, line: int, message: str, old: str, new: str) -> None:
        """The remedy at `page:line`, applied as written; `old` and `new` are what the case moved."""
        lines = (self.root / page).read_text(encoding="utf-8").split("\n")
        heading = HEADING.match(message)
        if heading:
            at = line  # the line after the heading, 0-based
            if at < len(lines) and ALIAS_LINE.match(lines[at]):
                lines[at] += heading[1]
                self.note(f"applied: {heading[1]} written beside the alias line after {page}:{line}")
            else:
                lines.insert(at, heading[1])
                self.note(f"applied: {heading[1]} written on the line directly after {page}:{line}")
            message = heading[2]
        text = lines[line - 1]
        angle = re.match(r"write the destination in angle brackets, (.+?): as written it is no link", message)
        renamed = re.match(r"where the heading was renamed, write its earlier anchor as an alias, (<a id=\"[^\"]+\"></a>), "
                           r"on the line directly after it in (\S+?)(?:, beside any alias already there)?, ", message)
        if angle:
            found = re.search(r"\[[^\]]*\]\([^)\n]*\)", text)
            lines[line - 1] = text[:found.start()] + angle[1] + text[found.end():]
            self.note(f"applied: {found[0]} written as {angle[1]} at {page}:{line}")
        elif message.startswith(("correct the path to where the page is now", "correct the member's name to the "
                                                                                "standard that holds the heading now")):
            lines[line - 1] = text.replace(old, new)
            self.note(f"applied, as the words say, with the place the case moved it to: {old} corrected to {new} at "
                      f"{page}:{line}")
        elif renamed:
            if not (self.root / renamed[2]).exists():
                self.note(f"not applied: the alias is to be written in {renamed[2]}, which is not there; no heading of "
                          f"that page was renamed, and the page it names is gone")
            else:
                self.note(f"not applied: no heading of {renamed[2]} was renamed")
        else:
            self.note("not applied: the remedy names no edit this script reads")
        (self.root / page).write_text("\n".join(lines), encoding="utf-8")

    def gone_page_command(self, gone: str, new: str) -> None:
        report = self.report()
        found = [item for item in report["breaches"] if item["path"] == RECORD and item["text"] == gone]
        if not found:
            self.note(f"the names record's message names no gone page {gone}")
            return
        command = re.search(r"`(stdo retarget [^`]*)`", found[0]["instead"])
        if not command:
            self.note(f"the names record's message names no retarget: {found[0]['instead']}")
            return
        words = shlex.split(command[1].replace("<new page>", shlex.quote(new)))[1:]
        self.note(f"the command the names record's message names, its placeholder given: stdo {shlex.join(words)}")
        self.run(*words)


def plain_heading() -> None:
    case = Case("plain-heading")
    # the method's own source project: a declared surface whose standards/ holds SPEC_METHOD.md is its payload tree,
    # whose standards a plain form names
    standards = "build_tenants/default/payload/standards"
    definition = json.loads((case.root / "stdo_default.json").read_text(encoding="utf-8"))
    definition["how"]["build_tenants"][0]["implementation"].append("./build_tenants/default/payload/")
    case.write("stdo_default.json", json.dumps(definition, indent=2) + "\n")
    case.note("the definition declares ./build_tenants/default/payload/, a payload tree whose standards/ holds SPEC_METHOD.md")
    # the Product's README cites SPEC_METHOD, Requirement categories and classification: the payload tree's
    # SPEC_METHOD holds that heading, so the check passes before the move
    case.write(f"{standards}/SPEC_METHOD.md", "# Spec Method\n\n## Requirement categories and classification\n\n"
                                               "The categories.\n")
    case.write(f"{standards}/GLOSSARY.md", "# Glossary\n\n## Defined terms\n\nWords.\n")
    case.write(f"{R}/h.md", "# H\n\n## Under GLOSSARY, Defined terms\n\nText.\n")
    case.write(f"{R}/c.md", "# C\n\nSee [h](h.md#under-glossary-defined-terms).\n")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    (case.root / standards / "GLOSSARY.md").rename(case.root / standards / "LEXICON.md")
    case.note(f"{standards}/GLOSSARY.md renamed by hand to LEXICON.md")
    case.run("check-references", *D)
    found = case.at(case.report(), f"{R}/h.md", 3)
    case.note(f"the message at {R}/h.md:3: {found[0]['instead'] if found else 'none'}")
    if found:
        case.apply(f"{R}/h.md", 3, found[0]["instead"], "GLOSSARY", "LEXICON")
    case.citer(f"{R}/c.md")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.citer(f"{R}/c.md")
    case.gone_page_command(f"{standards}/GLOSSARY.md", f"{standards}/LEXICON.md")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.citer(f"{R}/c.md")


def textlink_heading() -> None:
    case = Case("textlink-heading")
    case.write(f"{R}/my pond.md", "# My pond\n\nStill.\n")
    case.write(f"{R}/h.md", "# H\n\n## See [p](my pond.md)\n\nText.\n")
    case.write(f"{R}/c.md", "# C\n\nSee [h](h.md#see-pmy-pondmd).\n")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    (case.root / R / "my pond.md").rename(case.root / R / "ponds2.md")
    case.note(f"{R}/my pond.md renamed by hand to ponds2.md")
    case.run("check-references", *D)
    found = case.at(case.report(), f"{R}/h.md", 3)
    case.note(f"the message at {R}/h.md:3: {found[0]['instead'] if found else 'none'}")
    if found:
        case.apply(f"{R}/h.md", 3, found[0]["instead"], "my pond.md", "ponds2.md")
    case.citer(f"{R}/c.md")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.citer(f"{R}/c.md")
    case.gone_page_command(f"{R}/my pond.md", f"{R}/ponds2.md")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.citer(f"{R}/c.md")


def textlink_there() -> None:
    case = Case("textlink-there")
    case.write(f"{R}/my pond.md", "# My pond\n\nStill.\n")
    case.write(f"{R}/h.md", "# H\n\n## See [p](my pond.md)\n\nText.\n")
    case.write(f"{R}/c.md", "# C\n\nSee [h](h.md#see-pmy-pondmd).\n")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    found = case.at(case.report(), f"{R}/h.md", 3)
    case.note(f"the message at {R}/h.md:3: {found[0]['instead'] if found else 'none'}")
    if found:
        case.apply(f"{R}/h.md", 3, found[0]["instead"], "my pond.md", "my pond.md")
    case.citer(f"{R}/c.md")
    case.run("record-names", *D, "--write")
    case.run("check-references", *D)
    case.citer(f"{R}/c.md")


plain_heading()
textlink_heading()
textlink_there()
for name in ("plain-heading", "textlink-heading", "textlink-there"):
    text = (OUT / f"{name}.txt").read_text(encoding="utf-8")
    print(f"== {name}: exits {' '.join(re.findall(r'\[exit=(\d+)\]', text))}")
    for line in text.splitlines():
        if line.startswith("### "):
            print("  " + line[4:][:300])
