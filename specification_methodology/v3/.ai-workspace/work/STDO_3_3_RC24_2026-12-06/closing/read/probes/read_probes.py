"""rc.24 work (rc.23's probes, with rc.24's U4 cases added), the statement read's probes on the manager source, through the module: each case prints the retarget
result, the names-record entries of the pages involved and the check's breaches and invalid reasons.
usage: read_probes.py <v2 dir> <case> ..."""
import json, sys, tempfile
from pathlib import Path
sys.path[:0] = [sys.argv[1] + "/src", sys.argv[1] + "/tests"]
from test_reference_scope import Bench, REQ
from stdo_toolchain import retarget as rt
from stdo_toolchain.reference_binding import check_references


def show(b, label):
    rep = check_references(b.definition)
    print(f"  {label}: breaches", [(i["path"].split("requirements/")[-1], i["line"], i["kind"], i["text"]) for i in rep["breaches"]],
          "invalid", [i["reason"][:150] for i in rep["invalid"]])


def record(b, *pages):
    data = json.loads((b.root / "stdo_default.names.json").read_text())
    for p in pages:
        print(f"  record {p}:", data.get("pages", {}).get(f"{REQ}/{p}"))


def go(b, old, new, *pages):
    r = b.retarget(old, new)
    print("  retarget:", (rt.render(r) if isinstance(r, dict) else r).replace("\n", " / "), "| exit",
          rt.exit_status(r) if isinstance(r, dict) else 2)
    record(b, *pages)
    show(b, "after")


def own_link_to_old_page(b):
    """a moved section's own links to its old page, another heading and the page whole"""
    b.page("a/P.md", "# P\n\n## Sec\n\nSee [k](P.md#keep) and [w](P.md).\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n")
    b.names()
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n\n## Sec\n\nSee [k](P.md#keep) and [w](P.md).\n")
    show(b, "before")
    go(b, f"{REQ}/a/P.md#sec", f"{REQ}/b/deep/Q.md#sec", "a/P.md", "b/deep/Q.md")
    print("  Q now:", repr((b.root / REQ / "b/deep/Q.md").read_text()))


def sub_heading_names(b):
    """a moved section's sub-heading: the old page's entry and the law on the names record"""
    b.page("a/P.md", "# P\n\n## Sec\n\nT.\n\n### Part\n\nU.\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n")
    b.names()
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n\n## Sec\n\nT.\n\n### Part\n\nU.\n")
    go(b, f"{REQ}/a/P.md#sec", f"{REQ}/b/deep/Q.md#sec", "a/P.md", "b/deep/Q.md")


def sub_heading_cited(b):
    """the same, the sub-heading cited from another page"""
    b.page("a/P.md", "# P\n\n## Sec\n\nT.\n\n### Part\n\nU.\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n")
    b.page("c.md", "# C\n\nSee [p](a/P.md#part).\n")
    b.names()
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n\n## Sec\n\nT.\n\n### Part\n\nU.\n")
    go(b, f"{REQ}/a/P.md#sec", f"{REQ}/b/deep/Q.md#sec", "a/P.md", "b/deep/Q.md")




def sub_heading_collision(b):
    """rc.24, U4: the page the section goes to holds a heading of the sub-heading's words before it, so the sub-heading
    is numbered there: its citation, from another page and from the section, and its name"""
    b.page("a/P.md", "# P\n\n## Sec\n\nSee [p](P.md#part).\n\n### Part\n\nU.\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\n## Part\n\nQ's own.\n")
    b.page("c.md", "# C\n\nSee [p](a/P.md#part).\n")
    b.names()
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\n## Part\n\nQ's own.\n\n## Sec\n\nSee [p](P.md#part).\n\n### Part\n\nU.\n")
    go(b, f"{REQ}/a/P.md#sec", f"{REQ}/b/deep/Q.md#sec", "a/P.md", "b/deep/Q.md")


def sub_heading_found(b):
    """rc.24, U4: no new place named, one other page holding the moved heading: the sub-heading's citation and name"""
    b.page("a/P.md", "# P\n\n## Sec\n\nT.\n\n### Part\n\nU.\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n")
    b.page("c.md", "# C\n\nSee [p](a/P.md#part).\n")
    b.names()
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n\n## Sec\n\nT.\n\n### Part\n\nU.\n")
    go(b, f"{REQ}/a/P.md#sec", None, "a/P.md", "b/deep/Q.md")


def sub_heading_renamed(b):
    """rc.24, U4: a sub-heading renamed in the move, Part to Piece, its old anchor cited from another page: whether the
    section carries the old name, what retarget lists, what the old page's entry keeps, and what the check then says"""
    b.page("a/P.md", "# P\n\n## Sec\n\nT.\n\n### Part\n\nU.\n\n### Rest\n\nV.\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n")
    b.page("c.md", "# C\n\nSee [p](a/P.md#part).\n")
    b.names()
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n\n## Sec\n\nT.\n\n### Piece\n\nU.\n\n### Remainder\n\nV.\n")
    print("  Part, cited from c.md, renamed Piece; Rest, cited by nothing, renamed Remainder")
    go(b, f"{REQ}/a/P.md#sec", f"{REQ}/b/deep/Q.md#sec", "a/P.md", "b/deep/Q.md")
    rep = check_references(b.definition)
    for item in rep["breaches"]:
        if item["path"].endswith("c.md") or item["path"].endswith("names.json"):
            words = {k: v for k, v in item.items() if isinstance(v, str) and k not in ("path", "kind", "text")}
            print(f"  at {item['path'].split('/')[-1]}:{item['line']}:", str(words)[:500])
    print("  c.md now:", repr((b.root / REQ / "c.md").read_text()))


def no_record_carries_nothing(b):
    """rc.24, U4 (D467): the section moved with no names record read: its sub-heading's citation and the old page"""
    b.page("a/P.md", "# P\n\n## Sec\n\nT.\n\n### Part\n\nU.\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n")
    b.page("c.md", "# C\n\nSee [p](a/P.md#part).\n")
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("b/deep/Q.md", "# Q\n\nQ text.\n\n## Sec\n\nT.\n\n### Part\n\nU.\n")
    print("  names record present:", (b.root / "stdo_default.names.json").exists())
    r = b.retarget(f"{REQ}/a/P.md#sec", f"{REQ}/b/deep/Q.md#sec")
    print("  retarget:", (rt.render(r) if isinstance(r, dict) else r).replace("\n", " / "), "| exit",
          rt.exit_status(r) if isinstance(r, dict) else 2)
    print("  c.md now:", repr((b.root / REQ / "c.md").read_text()))


def resolved_not_listed(b):
    """rc.24, U2 (D244): a link that resolves and text with no destination: does any list of the check's report hold
    them"""
    b.page("a/P.md", "# P\n\n## Sec\n\nT.\n")
    b.page("c.md", "# C\n\nSee [s](a/P.md#sec), and `a/P.md` in a code span, with no destination.\n")
    b.names()
    rep = check_references(b.definition)
    lists = {k: v for k, v in rep.items() if isinstance(v, list)}
    held = {k: [i for i in v if "c.md" in json.dumps(i)] for k, v in lists.items()}
    print("  lists of the report:", sorted(lists))
    print("  entries naming c.md:", {k: v for k, v in held.items() if v})


def changed_while_read(b):
    """a page changed between the plan's read and the write: the command stops and writes nothing"""
    from stdo_toolchain import retarget as module
    b.page("a.md", "# A\n\nSee [b](b.md).\n")
    b.page("b.md", "# B\n\nText.\n")
    b.names()
    b.move(f"{REQ}/b.md", f"{REQ}/c.md")
    original = module._verify_anchors
    def meddle(*args, **kwargs):
        (b.root / REQ / "a.md").write_text("# A\n\nSee [b](b.md). Changed.\n", encoding="utf-8")
        return original(*args, **kwargs)
    module._verify_anchors = meddle
    try:
        r = b.retarget(f"{REQ}/b.md", f"{REQ}/c.md")
    finally:
        module._verify_anchors = original
    print("  retarget:", r if isinstance(r, str) else module.render(r))
    print("  a.md now:", repr((b.root / REQ / "a.md").read_text()))
    print("  record lists c.md:", f"{REQ}/c.md" in json.loads((b.root / "stdo_default.names.json").read_text())["pages"])


def parsed_once(b):
    """how often the check and retarget parse each page in one run"""
    import collections
    from stdo_toolchain import commonmark as md, reference_binding as rbm
    for n in range(3):
        b.page(f"p{n}.md", f"# P{n}\n\nSee [q](p{(n + 1) % 3}.md#p{(n + 1) % 3}).\n\n## Part {n}\n\nText.\n")
    b.names()
    counts = collections.Counter()
    original = md.parse
    def counting(text, *args, **kwargs):
        counts[text.splitlines()[0] if text else ""] += 1
        return original(text, *args, **kwargs)
    md.parse = counting
    try:
        for name, call in (("check", lambda: check_references(b.definition)),
                           ("retarget dry run", lambda: rt.retarget(b.definition, f"{REQ}/p1.md#part-1", f"{REQ}/p2.md#part-1"))):
            counts.clear()
            try:
                call()
            except Exception as exc:
                print("  ", name, "raised", type(exc).__name__, str(exc)[:100])
            print(f"  {name}: parses per page", dict(sorted(counts.items())))
    finally:
        md.parse = original



def parses_by_cache(b, count=3):
    """real parses per page in one check run, read from the parser's cache (cleared first), for a few pages"""
    from stdo_toolchain import commonmark as md
    import time
    for n in range(count):
        b.page(f"p{n}.md", f"# P{n}\n\nSee [q](p{(n + 1) % count}.md#p{(n + 1) % count}).\n\n## Part {n}\n\nText.\n")
    b.names()
    md.parse.cache_clear()
    started = time.monotonic()
    check_references(b.definition)
    info = md.parse.cache_info()
    pages = sum(1 for _ in (b.root / "specification").rglob("*.md")) + 2
    print(f"  {count} pages written, about {pages} parsed texts: calls {info.hits + info.misses}, real parses "
          f"{info.misses}, cache size {info.currsize} of {info.maxsize}, {time.monotonic() - started:.1f} s")


def parses_by_cache_600(b):
    """the same for 600 pages, more than the parser's cache holds"""
    parses_by_cache(b, 600)


def check_writes_nothing(b):
    """the check, --cited and a dry run write nothing: every file's bytes and the tree before and after"""
    b.page("a.md", "# A\n\nSee [b](b.md) and [g](gone.md).\n\n## Part\n\nT.\n")
    b.page("b.md", "# B\n\nText.\n")
    b.names()
    def tree():
        return {p.relative_to(b.root).as_posix(): (p.read_bytes() if p.is_file() else None) for p in sorted(b.root.rglob("*"))}
    from stdo_toolchain.reference_binding import cited_by
    before = tree()
    check_references(b.definition)
    cited_by(b.definition, f"{REQ}/b.md")
    rt.retarget(b.definition, f"{REQ}/b.md", f"{REQ}/a.md")
    print("  tree unchanged:", tree() == before)


def page_suffix_case(b):
    """a page by .MD and .HTM in other letter case: its fragment is checked as a page's"""
    b.page("a.md", "# A\n\nSee [b](B.MD#nothing) and [c](C.HTM#nothing) and [d](B.MD#b).\n")
    b.file(f"{REQ}/B.MD", b"# B\n\nText.\n")
    b.file(f"{REQ}/C.HTM", b"<h1 id=\"c\">C</h1>\n")
    b.names()
    show(b, "check")


def both_sets(b):
    """an id both the record's ids and its withdrawn set list reads as withdrawn"""
    from stdo_toolchain import reference_binding as rbm
    b.page("a.md", "# A\n\n## REQ-A-001 First\n\nText.\n")
    b.page("c.md", "# C\n\nUnder REQ-A-001 it holds.\n")
    b.names()
    path = b.root / "stdo_default.names.json"
    data = json.loads(path.read_text())
    data["withdrawn"] = ["REQ-A-001"]
    path.write_text(json.dumps(data, indent=2) + "\n")
    record = rbm._read_names(rbm.definition_surfaces(b.definition))
    print("  read: problem", record.problem, "| in ids", "REQ-A-001" in record.ids, "| in withdrawn", "REQ-A-001" in record.withdrawn)
    show(b, "check")


def section_number_unread(b):
    """a section number beside a member when the store does not hold the basis: a note"""
    b.page("a.md", "# A\n\nAs SPEC_METHOD 9 states.\n")
    b.names()
    rep = check_references(b.definition, store=None)
    print("  breaches", [(i["kind"], i["text"]) for i in rep["breaches"]], "notes", [(i["kind"], i["text"]) for i in rep["notes"]],
          "| basis read:", rep.get("basis", {}) if isinstance(rep.get("basis"), dict) else rep.get("basis"))


def record_shape(b):
    """the record's keys in order, with nothing withdrawn and with an id withdrawn"""
    b.page("a.md", "# A\n\n## REQ-A-001 First\n\nText.\n\n## REQ-A-002 Second\n\nText.\n")
    b.names()
    path = b.root / "stdo_default.names.json"
    print("  nothing withdrawn, keys:", list(json.loads(path.read_text())))
    b.page("a.md", "# A\n\n## REQ-A-001 First\n\nText.\n")
    b.names()
    print("  one withdrawn, keys:", list(json.loads(path.read_text())), "| withdrawn:", json.loads(path.read_text()).get("withdrawn"))


def _items(r):
    return [(k, i.get("form"), i.get("text"), i.get("rule")) for k in ("kept", "not_changed") for i in r.get(k, [])]


def rule_other_tree(b):
    """a citation in another Product's tree, below the root: kept, rule other-tree, the exit unchanged"""
    b.page("water.md", "# Water\n\nText.\n")
    b.page("vendor/page.md", "# Vendor\n\nSee [w](../water.md).\n")
    (b.root / REQ / "vendor/specification").mkdir(parents=True)
    (b.root / REQ / "vendor/specification/README.md").write_text("# Vendor spec\n", encoding="utf-8")
    b.names()
    b.move(f"{REQ}/water.md", f"{REQ}/pond.md")
    r = rt.retarget(b.definition, f"{REQ}/water.md", f"{REQ}/pond.md")
    print("  items:", _items(r), "| exit", rt.exit_status(r))
    print("  render:", rt.render(r).replace("\n", " / "))


def rule_form(b):
    """a bare path moved to a path with a space: not changed, rule form, exit 1"""
    b.page("water.md", "# Water\n\nText.\n")
    b.page("r.md", "# R\n\nAs water.md says.\n")
    b.names()
    b.move(f"{REQ}/water.md", f"{REQ}/my pond.md")
    r = rt.retarget(b.definition, f"{REQ}/water.md", f"{REQ}/my pond.md")
    print("  items:", _items(r), "| exit", rt.exit_status(r))


def rule_plain_form(b):
    """a plain citation of the method's own standard moved to a name no plain form names: rule plain-form, exit 1"""
    import test_reference_scope as trs
    trs.method_source(b)
    glossary = "build_tenants/main/payload/standards/GLOSSARY.md"
    b.page("r.md", "# R\n\nUnder GLOSSARY, Defined terms apply.\n")
    b.names()
    b.move(glossary, "build_tenants/main/payload/standards/glossary-terms.md")
    r = rt.retarget(b.definition, glossary, "build_tenants/main/payload/standards/glossary-terms.md")
    print("  items:", _items(r), "| exit", rt.exit_status(r))


def rule_unplaced(b):
    """a citation whose text the split cannot place (the split made to fail): rule unplaced, exit 1"""
    b.page("water.md", "# Water\n\nText.\n")
    b.page("r.md", "# R\n\nSee [w](water.md).\n")
    b.names()
    b.move(f"{REQ}/water.md", f"{REQ}/pond.md")
    original = rt._parts
    rt._parts = lambda *args, **kwargs: None
    try:
        r = rt.retarget(b.definition, f"{REQ}/water.md", f"{REQ}/pond.md")
    finally:
        rt._parts = original
    print("  items:", _items(r), "| exit", rt.exit_status(r))


def own_link_same_folder(b):
    """a section moved within its folder: its own links to its old page, the moved heading, a carried sub-heading,
    another heading and the page whole"""
    body = "See [s](P.md#sec), [p](P.md#part), [k](P.md#keep) and [w](P.md).\n\n### Part\n\nIn.\n"
    b.page("a/P.md", "# P\n\n## Sec\n\n" + body + "\n## Keep\n\nKept.\n")
    b.page("a/Q.md", "# Q\n\nQ text.\n")
    b.names()
    b.page("a/P.md", "# P\n\n## Keep\n\nKept.\n")
    b.page("a/Q.md", "# Q\n\nQ text.\n\n## Sec\n\n" + body)
    show(b, "before")
    go(b, f"{REQ}/a/P.md#sec", f"{REQ}/a/Q.md#sec", "a/P.md", "a/Q.md")
    print("  Q now:", repr((b.root / REQ / "a/Q.md").read_text()))


# rc.23, after the advisor's reading: the statements first held by reading the source, each now a run probe, and U2's
# evidence from the operations' own output.
def _main_json(b, *words):
    import contextlib, io
    from stdo_toolchain.cli import main
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        try:
            main(list(words))
            code = 0
        except SystemExit as stop:
            code = stop.code
    return code, out.getvalue()


def _keys_and_values(value, found):
    if isinstance(value, dict):
        for k, v in value.items():
            found.add(str(k))
            _keys_and_values(v, found)
    elif isinstance(value, list):
        for v in value:
            _keys_and_values(v, found)
    elif isinstance(value, str):
        found.add(value)
    return found


CORE = ("satisfied", "falsified", "indeterminate", "out_of_frame", "invalid_basis")


def core_values_absent(b):
    """U2: the JSON output of the check, --cited, record-names and retarget, on a Product with a breach, a citation, a
    record to write and a move: does any key or string value name a core value of FOUNDATIONS, Results"""
    b.page("a/P.md", "# P\n\n## Sec\n\nT.\n")
    b.page("c.md", "# C\n\nSee [p](a/P.md#sec) and [g](gone.md).\n")
    b.names()
    d = str(b.definition)
    runs = {
        "check-references": _main_json(b, "check-references", "--definition", d, "--json"),
        "check-references --cited": _main_json(b, "check-references", "--definition", d, "--cited",
                                               f"{REQ}/a/P.md#sec", "--json"),
        "record-names (dry run)": _main_json(b, "record-names", "--definition", d, "--json"),
    }
    b.page("a/P.md", "# P\n")
    b.page("b/Q.md", "# Q\n\n## Sec\n\nT.\n")
    runs["retarget (dry run)"] = _main_json(b, "retarget", "--definition", d, f"{REQ}/a/P.md#sec", f"{REQ}/b/Q.md#sec",
                                            "--json")
    for name, (code, text) in runs.items():
        try:
            found = _keys_and_values(json.loads(text), set())
        except ValueError:
            print(f"  {name}: exit {code}, output not JSON: {text[:120]!r}")
            continue
        named = sorted(found & set(CORE))
        print(f"  {name}: exit {code}, JSON keys and string values {len(found)}, core values named: {named or 'none'}")
    import stdo_toolchain
    src = Path(stdo_toolchain.__file__).parent
    for mod in ("reference_binding.py", "retarget.py"):
        text = (src / mod).read_text()
        print(f"  {mod}: core value words in the source:", {c: text.count(f'"{c}"') + text.count(f"'{c}'") for c in CORE})


def no_network(b):
    """D024: the four operations run with every socket connection refused and counted; and the network modules the
    manager's reference modules import, by ast"""
    import ast, socket
    calls = []
    real_connect, real_create = socket.socket.connect, socket.create_connection

    def refuse(*args, **kwargs):
        calls.append(args[1:2] or kwargs)
        raise OSError("probe: network refused")
    socket.socket.connect = lambda self, *a, **k: refuse(self, *a, **k)
    socket.create_connection = lambda *a, **k: refuse(None, *a, **k)
    try:
        b.page("a/P.md", "# P\n\n## Sec\n\nSee [w](https://example.org/x) and [g](gone.md).\n")
        b.page("c.md", "# C\n\nSee [p](a/P.md#sec).\n")
        d = str(b.definition)
        codes = [
            _main_json(b, "record-names", "--definition", d, "--write", "--json")[0],
            _main_json(b, "check-references", "--definition", d, "--json")[0],
            _main_json(b, "check-references", "--definition", d, "--cited", f"{REQ}/a/P.md#sec", "--json")[0],
        ]
        b.page("a/P.md", "# P\n")
        b.page("b/Q.md", "# Q\n\n## Sec\n\nSee [w](https://example.org/x) and [g](gone.md).\n")
        codes.append(_main_json(b, "retarget", "--definition", d, f"{REQ}/a/P.md#sec", f"{REQ}/b/Q.md#sec", "--write",
                                "--json")[0])
    finally:
        socket.socket.connect, socket.create_connection = real_connect, real_create
    print("  exits of record-names --write, the check, --cited and retarget --write:", codes,
          "| connections attempted:", len(calls))
    import stdo_toolchain
    src = Path(stdo_toolchain.__file__).parent
    net = {"socket", "ssl", "http", "urllib", "ftplib", "smtplib", "requests", "httpx", "urllib3", "asyncio"}
    for mod in ("reference_binding.py", "retarget.py", "commonmark.py", "util.py", "cli.py"):
        tree = ast.parse((src / mod).read_text())
        names = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                names |= {a.name for a in node.names}
            elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
                names |= {f"{node.module}.{a.name}" for a in node.names}
        hits = sorted(n for n in names if n.split(".")[0] in net)
        print(f"  {mod}: imports from a network package:", hits or "none",
              "| of them not urllib.parse (URL text only):", [n for n in hits if not n.startswith("urllib.parse.")] or "none")


def one_parser(b):
    """D015: the parser the manager's pyproject.toml names, the parser modules the reference modules import, by ast,
    and the parser packages loaded after the four operations run"""
    import ast, re as _re
    import stdo_toolchain
    src = Path(stdo_toolchain.__file__).parent
    import tomllib
    deps = tomllib.loads((src.parent.parent / "pyproject.toml").read_text())["project"]["dependencies"]
    print("  pyproject.toml [project] dependencies:", deps)
    parsers = {"markdown_it", "markdown", "mistune", "commonmark", "cmarkgfm", "mdit_py_plugins", "marko"}
    for mod in ("reference_binding.py", "retarget.py", "commonmark.py", "util.py", "cli.py"):
        tree = ast.parse((src / mod).read_text())
        names = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                names |= {a.name.split(".")[0] for a in node.names}
            elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
                names.add(node.module.split(".")[0])
        print(f"  {mod}: parser modules imported:", sorted(names & parsers) or "none")
    b.page("a/P.md", "# P\n\n## Sec\n\nSee [g](gone.md).\n")
    d = str(b.definition)
    _main_json(b, "record-names", "--definition", d, "--write")
    _main_json(b, "check-references", "--definition", d)
    print("  parser packages loaded after a run:", sorted(m for m in sys.modules if m.split(".")[0] in parsers
                                                         and "." not in m))


def traceability_none(b):
    """D003: the rows of the reference tooling page's traceability table whose requirement is none, and whether the
    citer listing, the names record's writing, retarget and the commands a message names are among them"""
    page = Path(sys.argv[1]).parent / "v3/build_tenants/common-design/reference-tooling.md"
    text = page.read_text()
    section = text[text.index("\n## Traceability"):]
    rows = [line for line in section.splitlines() if line.startswith("| ") and not line.startswith("|---")]
    header = [c.strip() for c in rows[0].strip("|").split("|")]
    none = []
    for line in rows[1:]:
        cells = [c.strip() for c in line.strip("|").split("|")]
        row = dict(zip(header, cells))
        if row.get(header[0], "").lower().startswith("none"):
            none.append(row.get(header[1], ""))
    print("  columns:", header)
    print(f"  rows whose {header[0]} is none: {len(none)} of {len(rows) - 1}")
    print("  their design elements, first words:", [r[:40] for r in none])
    for want in ("cited", "names record", "retarget", "message"):
        print(f"  a none row whose design element opens with {want!r}:", any(r.startswith(want) for r in none))


def region_not_compared(b):
    """D403: a frame generator's region in its writer's place and form, holding text its writer would not write, and a
    bootstrap block holding text the template does not: every breach and note the check gives on those two files"""
    readme = "build_tenants/main/src/standards/README.md"
    b.file("build_tenants/main/src/standards/frames/FRAME_INPUTS.json", b"{}\n")
    b.page(readme, "# Standards\n\n<!-- frame-common:start -->\nNot what the generator writes: [g](gone-g.md).\n"
                   "<!-- frame-common:end -->\n\nOutside the region: [o](gone-o.md).\n", folder="")
    b.page("AGENTS.md", "# Agents\n\nOwned text: [o](gone-o.md).\n\n<!-- STDO_BOOTSTRAP_START -->\n"
                        "Not the template's block: [k](gone-k.md).\n<!-- STDO_BOOTSTRAP_END -->\n", folder="")
    b.names()
    rep = check_references(b.definition)
    for path in (readme, "AGENTS.md"):
        print(f"  {path}: breaches", [(i["line"], i["kind"]) for i in rep["breaches"] if i["path"] == path],
              "notes", [(i["line"], i["kind"]) for i in rep.get("notes", []) if i["path"] == path])
    print("  report keys:", sorted(rep), "| breaches over the Product:", [(i["path"], i["line"], i["kind"]) for i in rep["breaches"]])
