"""Build the local Multiverse PoC audit with python3.13 -IB build.py.

Read the seven adjacent inputs, check the native vocabulary and cited files
against app_builder, then replace only the four derived files beside this script.
No server, installation, Product writes or evidence execution.
"""

import csv
import hashlib
import html
import io
import json
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import quote


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
NATIVE = "build_tenants/main/studies/self-build/02-model/models.json"
LANES = {
    "A": ("01-foundations.json", "Foundations"),
    "B": ("02-authoring.json", "Authoring and review"),
    "C": ("03-play.json", "Play and one world"),
    "D": ("04-canvas.json", "Canvas and first navigation"),
    "E": ("05-navigation.json", "Navigation and viewport history"),
    "F": ("06-self-build.json", "Multiverse builds Multiverse"),
}
STATUS = {
    "observed": "A retained result or documented run shows the behaviour. This includes tested refusals.",
    "partial": "The evidence covers part of the claim or gives mixed results. Check the limit.",
    "implemented": "Code or tests exist without a preserved result for this claim.",
    "proposal": "A proposed behaviour awaits a run.",
    "refuted": "A concrete failure or later finding overturns the claim.",
}
STANDING = {
    "reuse": "Direct match to a proposed manifest or UX entry.",
    "composition": "Combination or specialisation of existing entries.",
    "candidate": "Possible extension to challenge with a new test.",
}
FIELDS = {
    "models": {"native": "Native models", "owns": "Ownership and relationships",
               "law": "Law or refusal", "probe": "Proposed test"},
    "patterns": {"standing": "Standing", "basis": "Basis and open work",
                 "contract": "Computation", "law": "Law or refusal", "probe": "Proposed test"},
}
TITLES = {"models": "World models", "patterns": "Computational patterns"}
# Editorial route through the proposed catalogue, independent of the evidence counts.
FOCUS = {"M06": "Observer knowledge", "M10": "Personal HUDs", "P08": "Event history",
         "M04": "Machine instances", "P15": "Independent views"}
SCOPE = ("Features are evidence rows. Several rows can describe the same capability, "
         "and a row can carry several tags. Counts measure neither unique abstractions nor readiness.")
MAP_NOTE = ("The six families group related questions. They can overlap in time. "
            "T-039 preceded T-040. Ticket links record scope and do not imply a successful run.")
QUESTION = ("Can independent observers use the same models, keep a personal display (HUD) "
            "and inspect event history across multiple instances without changing the shared run?")
CAUTION = ("The groupings and tests are proposals for discussion. "
           "A tag records relevance, including counterevidence. It confers no adoption or qualification.")
CITATIONS = ("Links open local sources. Use the printed line number if your viewer ignores line anchors. "
             "The hashes identify the cited bytes. They cannot establish what a run proved.")


def check(condition, message):
    if not condition:
        raise ValueError(message)


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        check(key not in result, f"Duplicate JSON key {key!r}")
        result[key] = value
    return result


def load(path):
    try:
        return json.loads(path.read_bytes().decode("utf-8"), object_pairs_hook=unique_keys)
    except ValueError as error:
        raise ValueError(f"{path.name} • {error}") from error


def record(value, fields, where):
    check(isinstance(value, dict), f"{where} expected an object")
    diff = set(value) ^ set(fields.split())
    check(not diff, f"{where} missing or unexpected fields {sorted(diff)}")


def items(value, where):
    check(isinstance(value, list) and value, f"{where} expected a non-empty list")
    return value


def line(value, where):
    check(isinstance(value, str) and value.strip() and
          not re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff]", value),
          f"{where} expected non-empty text")
    return value


def strings(values, where):
    for v in items(values, where):
        line(v, where)
    check(len(set(values)) == len(values), f"{where} duplicate entries")
    return values


class Sources:
    """Hash raw bytes and count physical lines once per source."""

    def __init__(self):
        self.files = {}
        self.links = {}

    def cite(self, refs, where):
        for ref in strings(refs, where):
            path, _, number = ref.rpartition(":")
            check(re.fullmatch("[1-9][0-9]*", number) and path and
                  not re.search(r"[\x00-\x1f\\]", path) and
                  not path.startswith("app_builder/") and
                  not set(path.split("/")) & {"", ".", ".."},
                  f"{where} invalid reference {ref!r}")
            if path not in self.files:
                source = ROOT / path
                check(source.resolve().is_relative_to(ROOT) and source.is_file()
                      and not source.resolve().is_relative_to(HERE),
                      f"{where} missing or out-of-scope source {path}")
                data = source.read_bytes()
                try:
                    text = data.decode("utf-8")
                except UnicodeDecodeError as error:
                    raise ValueError(f"{where} non-UTF-8 source {path}") from error
                check("\0" not in text, f"{where} binary source {path}")
                lines = sum(1 for _ in io.StringIO(text, newline=None))
                self.files[path] = (hashlib.sha256(data).hexdigest(), lines)
            check(int(number) <= self.files[path][1], f"{where} line outside file {ref}")
            self.links[ref] = "../../../../" + quote(path, safe="/") + "#L" + number

    def manifest(self):
        return "".join(f"{digest}  {path}\n" for path, (digest, _) in sorted(self.files.items()))


def read_inputs():
    sources = Sources()
    native = {m["id"] for m in load(ROOT / NATIVE)}
    catalogue = load(HERE / "catalogue.json")
    record(catalogue, "models patterns", "catalogue")
    by_id = {}
    for kind, prefix in (("models", "M"), ("patterns", "P")):
        names = set()
        for i, facet in enumerate(items(catalogue[kind], kind), 1):
            where = f"{kind} entry {i}"
            record(facet, "id name refs " + " ".join(FIELDS[kind]), where)
            fid = line(facet["id"], where)
            check(re.fullmatch(prefix + r"(?:0[1-9]|[1-9][0-9]+)", fid) and fid not in by_id,
                  f"{where} invalid or duplicate ID {fid}")
            for key in ("name", *FIELDS[kind]):
                if key != "native":
                    line(facet[key], f"{fid} {key}")
            name = " ".join(facet["name"].casefold().split())
            check(name not in names, f"{fid} duplicate {kind} name {name}")
            names.add(name)
            if kind == "models":
                for n in strings(facet["native"], fid):
                    check(n in native and n == n.lower(), f"{fid} unknown native model {n}")
            else:
                check(facet["standing"] in STANDING, f"{fid} invalid standing")
            sources.cite(facet["refs"], fid)
            by_id[fid] = facet

    studies, tickets = [], set()
    required = {f"T-{n:03}" for n in range(1, 41)}
    for family, (filename, _) in LANES.items():
        packet = load(HERE / filename)
        record(packet, "studies", filename)
        for i, study in enumerate(items(packet["studies"], filename), 1):
            sid = f"{family}{i:02}"
            record(study, "id name tickets question lineage evidence limits features", sid)
            check(study["id"] == sid, f"{filename} expected {sid}, got {study['id']!r}")
            for key in ("name", "question", "lineage", "limits"):
                line(study[key], f"{sid} {key}")
            for ticket in strings(study["tickets"], sid):
                check(ticket in required, f"{sid} invalid ticket {ticket}")
                tickets.add(ticket)
            sources.cite(study["evidence"], sid)
            for j, feature in enumerate(items(study["features"], sid), 1):
                rid = f"{sid}-{j:02}"
                record(feature, "name status proof refs models patterns", rid)
                for key in ("name", "status", "proof"):
                    line(feature[key], f"{rid} {key}")
                check(feature["status"] in STATUS, f"{rid} unknown status {feature['status']}")
                for kind, prefix in (("models", "M"), ("patterns", "P")):
                    tags = strings(feature[kind], f"{rid} {kind}")
                    check(len(tags) <= 3, f"{rid} too many {kind}")
                    for tag in tags:
                        check(tag.startswith(prefix) and tag in by_id, f"{rid} unknown {kind} tag {tag}")
                sources.cite(feature["refs"], rid)
                feature["id"] = rid
            studies.append(study)
    check(required == tickets, f"Missing tickets {sorted(required - tickets)}")
    return studies, catalogue, by_id, sources


def rows(studies):
    for study in studies:
        for feature in study["features"]:
            yield study, feature


CITATION_TYPES = {"markdown": "Markdown sources only", "other": "Also cites other files"}
CITATION_HELP = ("Citation type groups each row by file extension alone. “Markdown sources only” means "
                 "every reference ends in .md before the line number. “Also cites other files” means at "
                 "least one file has another extension. It could be code, a fixture or configuration. "
                 "Neither label grades the evidence. Check the claim and the limits of its sources.")


def citation_type(feature):
    markdown = all(ref.rpartition(":")[0].lower().endswith(".md") for ref in feature["refs"])
    return CITATION_TYPES["markdown" if markdown else "other"]


def reading_notes(studies):
    exceptions = [s for s in studies if not any(f["status"] == "observed" for f in s["features"])]
    explanations = {
        "C24": "an implemented discussion page with no recorded interaction result",
        "D07": "a proposal to integrate bounded reads into the editor",
    }
    entries = (f"The {len(studies)} study entries group related work. The run count cannot be inferred from this total. "
               f"{len(studies) - len(exceptions)} entries include at least one observed row.")
    for study in exceptions:
        sid = study["id"]
        reason = explanations.get(sid, "an entry without an observed row")
        entries += f" {sid} ({study['name']}) is {reason}."
    observed = [f for _, f in rows(studies) if f["status"] == "observed"]
    written = sum(citation_type(f) == CITATION_TYPES["markdown"] for f in observed)
    observations = (f"Of {len(observed)} observed rows, {written} cite only Markdown. "
                    "The observed category includes reported results. See checks.md for the targeted checks "
                    "the Executive independently reran for this audit.")
    return entries, observations


def spreadsheet(value):
    # Keep spreadsheet readers from treating free text as a formula.
    if re.match(r"^[\s\ufeff]*[=+@\-＝＋＠－]", value) or value.startswith(("\t", "\r", "\n")):
        return "'" + value
    return value


def make_csv(studies, by_id):
    out = io.StringIO(newline="")
    writer = csv.writer(out, quoting=csv.QUOTE_ALL)
    writer.writerow("id family family_name study_id study_name tickets question lineage limits "
                    "evidence feature status proof refs models model_names native_models "
                    "patterns pattern_names standing citation_type".split())
    for study, feature in rows(studies):
        family = study["id"][0]
        models = [by_id[t] for t in feature["models"]]
        patterns = [by_id[t] for t in feature["patterns"]]
        values = [feature["id"], family, LANES[family][1], study["id"], study["name"],
                  ", ".join(study["tickets"]), study["question"], study["lineage"], study["limits"],
                  "\n".join(study["evidence"]), feature["name"], feature["status"], feature["proof"],
                  "\n".join(feature["refs"]), ", ".join(feature["models"]),
                  "\n".join(m["name"] for m in models),
                  "\n".join(", ".join(m["native"]) for m in models), ", ".join(feature["patterns"]),
                  "\n".join(p["name"] for p in patterns), ", ".join(p["standing"] for p in patterns),
                  citation_type(feature)]
        writer.writerow(map(spreadsheet, values))
    return out.getvalue()


def md(value):
    # Render report text literally even when it contains links, markup or table separators.
    return re.sub(r"([\\\x60*_\[\]<>|#~!&])", r"\\\1", " ".join(value.split()))


def tally(features):
    counts = Counter(f["status"] for f in features)
    return " · ".join(f"{counts[s]} {s}" for s in STATUS if counts[s]) or "No linked rows"


def make_markdown(studies, catalogue, by_id, sources):
    out = []

    def block(*paragraphs):
        out.extend(paragraphs)
        out.append("")

    def anchor(key):
        return f'<a id="{key}"></a>'

    def jump(key, label=None):
        return f"[{md(label or key)}](#{key})"

    def refs(values):
        return " · ".join(f"[{md(ref)}]({sources.links[ref]})" for ref in values)

    features = [f for _, f in rows(studies)]
    nav = " · ".join([jump("map", "Journey"), jump("tickets", "Tickets"),
                      *(jump(k, title) for k, title in TITLES.items()), jump("guide", "Reading guide")])
    block(anchor("top"), "# Multiverse proofs of concept")
    block("[Executive synthesis](README.md) · [Explore offline](index.html) · "
          "[Comparison](comparison.md) · [Checks](checks.md) · [Feature CSV](features.csv) · [Source hashes](sources.sha256)")
    block(f"**{len(studies)} study entries · {len(features)} feature rows · {len(sources.files)} cited files**")
    block(f"**Design question**  {QUESTION}")
    block(" · ".join(jump(key, title) for key, title in FOCUS.items() if key in by_id))
    entries, observations = reading_notes(studies)
    block(md(entries))
    block(SCOPE, "", CAUTION)
    block(nav)
    block(anchor("guide"), "## Reading guide")
    block("### Evidence status")
    block(*(f"- **{s.capitalize()}** — {text}" for s, text in STATUS.items()))
    block(observations)
    block("### Citation type", "", CITATION_HELP)
    block("### Pattern standing")
    block(*(f"- **{s.capitalize()}** — {text}" for s, text in STANDING.items()))
    block("Each feature links to the proposed model and pattern registers. "
          "Tags appear in order of relevance. Each register links back to the individual rows.")
    block(CITATIONS)
    block(anchor("map"), "## Journey through the studies")
    block(MAP_NOTE)
    block("| Family | Studies | Rows | Evidence |", "|---|---:|---:|---|")
    out.pop()
    for family, (_, title) in LANES.items():
        group = [s for s in studies if s["id"][0] == family]
        subset = [f for _, f in rows(group)]
        out.append(f"| {jump(family, family + ' · ' + title)} | {len(group)} | {len(subset)} | {tally(subset)} |")
    block(f"| **All** | {len(studies)} | {len(features)} | {tally(features)} |")
    for family, (_, title) in LANES.items():
        block(anchor(family), f"### {family} · {title}")
        block(*(f"- {jump(s['id'], s['id'] + ' · ' + s['name'])} "
                f"({len(s['features'])} rows) — {md(s['question'])}"
                for s in studies if s["id"][0] == family))
    block(anchor("tickets"), "### Ticket index")
    block(*(f"- **{t}**  " + " · ".join(jump(s["id"]) for s in studies if t in s["tickets"])
            for t in sorted({t for s in studies for t in s["tickets"]})))
    block("## Study records")
    for index, study in enumerate(studies):
        sid = study["id"]
        family = sid[0]
        block(anchor(sid), f"### {sid} · {md(study['name'])}")
        block(jump(family, LANES[family][1]) + " · " + ", ".join(study["tickets"]))
        block(f"**Question**  {md(study['question'])}")
        block(f"**Lineage**  {md(study['lineage'])}")
        block(f"**Limit**  {md(study['limits'])}")
        block("**Study evidence**  " + refs(study["evidence"]))
        block(f"**{len(study['features'])} feature rows**  {tally(study['features'])}")
        for f in study["features"]:
            block(anchor(f["id"]), f"#### {f['id']} · {md(f['name'])}")
            block(f"**{f['status'].capitalize()}** — {md(f['proof'])}")
            for kind, title in TITLES.items():
                block(f"**{title}**  " +
                      " · ".join(jump(t, t + " " + by_id[t]["name"]) for t in f[kind]))
            block(f"**Sources** · {citation_type(f)} · " + refs(f["refs"]))
        following = jump(studies[index+1]["id"], "Next study") + " · " if index+1 < len(studies) else ""
        block(following + nav)
    for kind, title in TITLES.items():
        block(anchor(kind), f"## {title} register")
        block(CAUTION)
        block("| Entry | Native models | Rows | Evidence |" if kind == "models"
              else "| Entry | Standing | Rows | Evidence |", "|---|---|---:|---|")
        out.pop()
        support = {}
        for facet in catalogue[kind]:
            fid = facet["id"]
            subset = support[fid] = [f for f in features if fid in f[kind]]
            basis = ", ".join(facet["native"]) if kind == "models" else facet["standing"]
            out.append(f"| {jump(fid, fid + ' · ' + facet['name'])} | {md(basis)} | {len(subset)} | {tally(subset)} |")
        out.append("")
        for facet in catalogue[kind]:
            fid = facet["id"]
            block(anchor(fid), f"### {fid} · {md(facet['name'])}")
            for key, label in FIELDS[kind].items():
                value = ", ".join(facet[key]) if key == "native" else facet[key]
                block(f"**{label}**  {md(value)}")
            block("**Sources**  " + refs(facet["refs"]))
            subset = support[fid]
            block(f"**{len(subset)} linked rows**  {tally(subset)}")
            for status in STATUS:
                links = [jump(f["id"]) for f in subset if f["status"] == status]
                if links:
                    block(f"- **{status.capitalize()}**  " + " · ".join(links))
            block(nav)
    return "\n".join(out)


PAGE = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Multiverse · Proofs of concept</title>
<style>
:root{--ink:#192f39;--muted:#52656e;--teal:#00645c;--rule:#d4ddd9;--paper:#faf9f5;--wash:#e2f2ed;
 --orange:#9c5019;--top:4.5rem;scroll-padding-top:var(--top);color-scheme:light}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--paper);color:var(--ink);font:1rem/1.52 system-ui,sans-serif;overflow-wrap:anywhere}
.wrap{width:min(94%,87rem);margin:auto}
h1,h2,h3,h4,p,dl,dd{margin:0}
h1,h2{font-family:Georgia,serif;font-weight:400;letter-spacing:-.037em;line-height:1.12}
h1{font-size:clamp(2.45rem,5vw,4.3rem)}
h2{font-size:clamp(1.65rem,3vw,2.3rem)}
h3{font-size:1.28rem;line-height:1.3;letter-spacing:-.02em}
a{color:var(--teal);text-underline-offset:.2em}
a:hover{text-decoration-thickness:2px}
button,input,select{font:inherit;color:inherit;background:white;border:1px solid #9eaeaf;border-radius:.4rem;padding:.52rem .7rem}
button,select,summary{cursor:pointer}
button{font-weight:600;line-height:1.35}
button:hover,summary:hover{color:var(--teal);background:var(--wash)}
:focus-visible{outline:3px solid #b44305;outline-offset:3px}
[hidden]{display:none!important}
.skip{position:absolute;left:1rem;top:-9rem;background:white;padding:.7rem;z-index:4}
.skip:focus{top:.5rem}
.flex,header,nav,.banner,.meta,.labelRow,.tags,.tabs,.counts,.actions{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}
header,nav,.banner,.labelRow{justify-content:space-between}
header{padding:1rem 0;border-bottom:1px solid var(--rule)}
header,.small,.muted,summary,.meta,.actions{font-size:.88rem}
.muted,.meta,aside p,.counts,.note{color:var(--muted)}
.brand{font-size:1.07rem;letter-spacing:-.02em}
.brand svg{color:var(--teal)}
.actions{gap:1rem}
.banner{padding:2.1rem 0 1.55rem;gap:1rem}
.deck{font-size:1.05rem;max-width:46rem;margin-top:.75rem}
#focus{gap:.45rem 1rem;margin-top:.75rem;font-size:.88rem;max-width:48rem}
#applied{margin-top:.55rem;gap:.35rem}
#applied button{font-size:.83rem;text-align:left;color:var(--teal);padding:.25rem .45rem;border-color:#b6cbc7}
#mobileFilters{display:none}
#stats{display:flex;gap:1.5rem;color:var(--muted);font-size:.87rem}
#stats strong{display:block;color:var(--teal);font:2.2rem Georgia,serif}
.eyebrow,dt,.code,.number{font:600 .78rem/1.45 ui-monospace,Menlo,monospace}
.eyebrow,dt{color:var(--muted);text-transform:uppercase;letter-spacing:.075em}
.code{color:var(--teal);white-space:nowrap}
.map{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));margin:.6rem 0;border:1px solid var(--rule);border-radius:.7rem;overflow:hidden}
.stop{display:flex;flex-direction:column;align-items:stretch;text-align:left;border:0;border-radius:0;padding:1rem;position:relative;gap:.75rem}
.stop+.stop{border-left:1px solid var(--rule)}
.stop:focus-visible{outline-offset:-4px}
.stop:before{content:"";position:absolute;top:1.98rem;left:0;right:0;height:2px;background:#a0c0b7}
.stop:first-child:before{left:1rem}
.stop:last-child:before{right:calc(100% - 2rem)}
.number{position:relative;display:grid;place-items:center;border-radius:50%;width:2rem;height:2rem;background:var(--ink);color:white;font-size:1rem}
.stop[aria-pressed=true]{background:var(--wash)}
.stop[aria-pressed=true] .number{background:var(--teal)}
.stop .muted{font-size:.8rem;font-weight:500;margin-top:auto}
.strip{height:.42rem;display:flex;gap:2px;overflow:hidden;border-radius:6px}
.strip span{background:var(--tone)}
.observed{--tone:#006359;--pale:#daf1e9}
.partial{--tone:#8b4b04;--pale:#fff0cf}
.implemented{--tone:#34558f;--pale:#e6efff}
.proposal{--tone:#704694;--pale:#f0e8fa}
.refuted{--tone:#a02d3e;--pale:#ffe5ea}
.pill,.counts span{color:var(--tone);background:var(--pale);font-weight:650;padding:.16rem .48rem;border-radius:.3rem;font-size:.78rem}
.counts{gap:.35rem}
#overview{margin-bottom:1.15rem}
summary{color:var(--teal);font-weight:600;padding:.35rem 0}
#reading{margin:.65rem 0}
.guide,.directory{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr));gap:1.1rem;padding:1rem;background:white;border:1px solid var(--rule);border-radius:.5rem}
.guide p{font-size:.92rem;margin-top:.45rem}
.directory a{display:block;padding:.25rem 0;font-size:.9rem}
.directory h3{font-size:1rem;margin-bottom:.35rem}
#bar{position:sticky;top:0;background:var(--paper);z-index:2;border-block:1px solid var(--rule)}
.tabs{gap:.45rem}
.tabs a,nav>a,.link{border:0;background:transparent;font-size:.93rem;padding:.95rem .7rem;text-decoration:none;font-weight:650}
.tabs a{color:var(--muted);border-bottom:3px solid transparent}
.tabs a[aria-current=page]{color:var(--teal);border-color:var(--teal)}
.tabs a:hover,nav>a:hover,.link:hover{text-decoration:underline}
.link{color:var(--teal);padding:.35rem}
main{display:grid;grid-template-columns:minmax(15rem,19rem) minmax(0,1fr);align-items:start;gap:clamp(1.3rem,3vw,3.5rem);padding:1.4rem 0 4rem}
aside{position:sticky;top:var(--top);max-height:calc(100vh - var(--top));overflow:auto;padding:.3rem .4rem 1rem}
aside h2{font-size:1.65rem}
label{display:block;margin:.63rem 0 .25rem;font-size:.84rem;font-weight:650}
input,select{width:100%;font-size:.92rem;padding:.5rem}
aside p{margin:.85rem 0;font-size:.88rem}
#announce{margin:.4rem 0;font-size:.93rem}
#results>article{background:white;border:1px solid var(--rule);border-radius:.7rem;margin:1.25rem 0}
.entry,section.row,.register{padding:clamp(1rem,2.3vw,1.7rem)}
.entry{background:#eef4f1;border-radius:.7rem .7rem 0 0}
.entry h3,.register h3{font-size:clamp(1.25rem,2vw,1.6rem);margin:.5rem 0}
.entry p,.row p,dd{max-width:82ch;white-space:pre-line}
.entry p{margin:.5rem 0}
.limit{border-left:3px solid #b96528;padding-left:.7rem}
.row{border-top:1px solid var(--rule)}
.row:target{box-shadow:inset 4px 0 var(--teal)}
.row h4{font-size:1.1rem}
.row p{margin:.55rem 0 .8rem}
.tags{gap:.35rem;margin-top:.35rem}
.tag{font-size:.82rem;line-height:1.45;padding:.22rem .45rem;background:var(--wash);border-radius:.25rem;text-decoration:none}
.tag.patterns{color:#3d517a;background:#edf1f9}
.tag:hover{text-decoration:underline}
.refs{display:grid;gap:.18rem;margin-top:.75rem}
.refs a{width:fit-content;font: .8rem/1.6 ui-monospace,Menlo,monospace;color:#465f6b}
.refs a:before{content:"↗ ";font-family:system-ui;color:var(--teal)}
dt{margin-top:.9rem}
dd{margin-top:.18rem}
.support{padding-top:1rem;margin-top:1.1rem;border-top:1px solid var(--rule)}
.primary{background:var(--teal);color:white;border:1px solid var(--teal);padding:.55rem .8rem;border-radius:.4rem;text-decoration:none;font-size:.9rem;font-weight:650}
.primary:hover{background:#004943}
.support .actions{margin-top:.95rem}
.empty{padding:1.2rem;border:1px dashed var(--muted);margin:1rem 0}
footer{border-top:1px solid var(--rule);padding:1.5rem 0}
@media(max-width:68rem){
 .map{grid-template-columns:repeat(3,minmax(0,1fr))}
 .stop{border-bottom:1px solid var(--rule)}
 .stop:nth-child(4){border-left:0}
}
@media(max-width:48rem){
 .wrap{width:92%}
 .banner{padding:1.2rem 0}
 .map{grid-template-columns:repeat(2,minmax(0,1fr))}
 .stop:nth-child(odd){border-left:0}
 .stop:nth-child(even){border-left:1px solid var(--rule)}
 .stop{padding:.8rem;gap:.5rem;font-size:.94rem}
 .stop:before{top:1.78rem}
 main{display:block;padding-top:.7rem}
 aside{position:static;max-height:none;overflow:visible;padding:0 0 .8rem}
 #filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 .6rem}
 #filters div:first-child{grid-column:1/-1}
 select,input{font-size:1rem;padding:.45rem .25rem}
 .tabs{flex:1;justify-content:space-around;gap:0}
 .tabs a,nav>a{font-size:.85rem;padding:.9rem .2rem}
 nav>a{display:none}
 #mobileFilters{display:inline}
 #stats{gap:1rem}
 #stats strong{font-size:1.75rem}
 .actions{gap:.7rem}
}
@media(max-width:25rem){
 .tabs a,nav>a{font-size:.77rem}
 #filters{display:block}
}
@media print{
 :root{--top:0}
 aside,header,#bar,.skip,.support .actions,.link,summary{display:none}
 main{display:block}
 body{font-size:10pt;background:white}
 .wrap{width:100%}
 .row,.register,.entry{break-inside:avoid}
 .map{grid-template-columns:repeat(3,1fr)}
 .strip,.pill,.number{print-color-adjust:exact}
}
</style>
</head>
<body id="top">
<a href="#workspace" class="skip">Skip to audit</a>
<div class="wrap">
<header>
 <div class="flex"><svg aria-hidden="true" width="40" height="32" viewBox="0 0 40 32" fill="none" stroke="currentColor" stroke-width="2.2">
 <circle cx="14" cy="16" r="12"/><circle cx="26" cy="16" r="12"/><circle cx="20" cy="16" r="2" fill="currentColor"/></svg>
 <strong class="brand">Multiverse</strong><span class="muted">Local research audit</span></div>
 <div class="actions"><a href="README.md">Synthesis</a><a href="comparison.md">Comparison</a><a href="checks.md">Checks</a>
 <a href="audit.md">Full Markdown</a>
 <a href="features.csv" download>Feature CSV</a><a href="sources.sha256">Source hashes</a></div>
</header>
<noscript>Enable JavaScript to filter the audit or open the <a href="audit.md">complete Markdown report</a>.</noscript>
<div class="banner">
 <div><h1>Proofs of concept</h1><p class="deck" id="question"></p>
 <div id="focus" class="flex" aria-label="Proposed groupings for the design question"></div></div>
 <div id="stats"></div>
</div>
<div id="overview">
 <div class="labelRow"><h2 class="eyebrow">Study map</h2><span class="muted">Select a family to see its evidence</span></div>
 <p class="muted">__ENTRIES__</p>
 <div class="map" id="map"></div>
 <div class="labelRow"><div class="counts" id="legend"></div><span class="muted">Bars show the mix of evidence in each family.</span></div>
 <p class="muted">__OBSERVATIONS__</p>
 <details id="reading"><summary>How to read the evidence and pattern standing</summary>
  <div class="guide"><div id="statusGuide"></div><div id="standingGuide"></div><div id="notes"><h3>Citation type</h3><p id="citationHelp">__HELP__</p></div></div>
 </details>
 <p class="muted" id="mapNote"></p>
 <details><summary>Open the study index</summary><div class="directory" id="directory"></div></details>
</div>
</div>
<div id="bar"><nav class="wrap" aria-label="Audit views">
 <div class="tabs"><a href="#evidence" data-view="evidence">Evidence</a>
 <a href="#models" data-view="models">World models</a>
 <a href="#patterns" data-view="patterns">Patterns</a></div>
 <a href="#top">↑ Study map</a><a id="mobileFilters" href="#workspace">Filters</a>
</nav></div>
<main id="workspace" tabindex="-1" class="wrap">
 <aside aria-label="Filters">
 <div class="labelRow"><h2>Filters</h2><button id="clear" class="link">Clear all</button></div>
 <div id="filters"></div>
 <p id="hint"></p>
 <a href="#top" class="small">↑ Back to study map</a>
 </aside>
 <div><h2 id="heading" tabindex="-1"></h2>
 <p role="status" aria-live="polite" id="announce"></p>
 <p class="muted" id="context"></p><div class="flex" id="applied"></div>
 <div id="results"></div>
 <a href="#workspace" class="small">↑ Return to filters</a></div>
</main>
<footer class="wrap muted" id="footer"></footer>
<script type="application/json" id="data">__AUDIT_DATA__</script>
<script>

"use strict";
const $ = id => document.getElementById(id);
const data = JSON.parse($("data").textContent);
const {studies, models, patterns, lanes, status, standing, fields, titles, links} = data;
const kinds = ["models","patterns"];
const facets = new Map([...models,...patterns].map(x => [x.id,x]));
const citationTypes = __TYPES__;
function citationKey(f) {
  return f.refs.every(ref => /\.md:[0-9]+$/i.test(ref)) ? "markdown" : "other";
}
const all = studies.flatMap(s => s.features);
const label = item => item.id+" · "+item.name;
const cap = s => s[0].toUpperCase()+s.slice(1);
const plural = (n,word) => n+" "+word+(n===1?"":"s");
const text = value => String(value).toLowerCase().normalize("NFC");
function el(tag, value, cls) {
  const node = document.createElement(tag);
  if (value != null) node.textContent = value;
  if (cls) node.className = cls;
  return node;
}
function link(title, to, cls) {
  const a = el("a",title,cls);
  a.href = to;
  return a;
}
function refs(values) {
  const box = el("div",null,"refs");
  for (const ref of values) {
    const a = link(ref, links[ref]);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = "Open local source in a new tab";
    box.append(a);
  }
  return box;
}
function counts(rows, box = el("div",null,"counts"), bar=false) {
  const names = [];
  for (const key of Object.keys(status)) {
    const n = rows.filter(f => f.status===key).length;
    if (!n) continue;
    names.push(n+" "+key);
    const item = el("span",bar?null:n+" "+key,key);
    if (bar) item.style.flexGrow = n;
    item.title = status[key];
    box.append(item);
  }
  if (bar) {
    box.setAttribute("role","img");
    box.setAttribute("aria-label",names.join(", "));
    box.title = names.join(", ");
  }
  return box;
}
function route(view, params={}) {
  return "#"+new URLSearchParams({view,...params});
}
const controls = {};
function control(key, title, prompt, options) {
  const group = el("div");
  const name = el("label",title);
  name.htmlFor = key;
  const input = el(options?"select":"input");
  input.id = key;
  if (options) {
    input.add(new Option(prompt,""));
    for (const [id,value] of options) input.add(new Option(value,id));
  } else {
    input.type = "search";
    input.placeholder = prompt;
  }
  controls[key] = input;
  group.append(name,input);
  $("filters").append(group);
}
function setup() {
  $("question").textContent = data.question;
  for (const [key,title] of Object.entries(data.focus)) {
    if (!facets.has(key)) continue;
    const kind = key[0]==="M"?"models":"patterns";
    const a = link(title,route(kind,{[kind]:key}));
    a.title = label(facets.get(key));
    $("focus").append(a);
  }
  $("mapNote").textContent = data.mapNote;
  $("hint").textContent = "Search study text, evidence, sources and tags. Enter a ticket or ID alone for an exact match.";
  $("footer").textContent = data.citations;
  for (const [n,word] of [[studies.length,"study entries"],[all.length,"feature rows"],[data.files,"cited files"]]) {
    const stat = el("div");
    stat.append(el("strong",n),word);
    $("stats").append(stat);
  }
  for (const [id,title,entries] of [["statusGuide","Evidence status",status],["standingGuide","Pattern standing",standing]]) {
    $(id).append(el("h3",title));
    for (const [key,meaning] of Object.entries(entries)) {
      const p = el("p");
      p.append(el("strong",cap(key)+" "),meaning);
      $(id).append(p);
    }
  }
  $("notes").append(el("h3","What counts"),el("p",data.scope),el("p",data.caution),el("p",data.citations));
  counts(all,$("legend"));
  for (const [family,name] of Object.entries(lanes)) {
    const group = studies.filter(s => s.id[0]===family);
    const rows = group.flatMap(s => s.features);
    const button = el("button",null,"stop");
    button.id = "map"+family;
    button.append(el("span",family,"number"),el("span",name),
      el("span",group.length+(group.length===1?" study":" studies")+" · "+plural(rows.length,"row"),"muted"),
      counts(rows,el("div",null,"strip"),true));
    button.addEventListener("click",()=>navigate(route("evidence",{family})));
    $("map").append(button);
    const list = el("div");
    list.append(el("h3",family+" · "+name));
    for (const s of group) list.append(link(label(s),route("evidence",{study:s.id})));
    $("directory").append(list);
  }
  control("q","Search","Try HUD, Back or T-039");
  control("family","Family","All families",Object.entries(lanes).map(([id,name])=>[id,id+" · "+name]));
  control("study","Study","All studies",studies.map(s=>[s.id,label(s)]));
  control("state","Evidence status","Every status",Object.keys(status).map(k=>[k,cap(k)]));
  control("citation","Citation type","All citation types",Object.entries(citationTypes));
  controls.citation.setAttribute("aria-describedby","citationHelp");
  for (const kind of kinds) control(kind,kind==="models"?"World model":"Pattern",
    "All "+kind,data[kind].map(x=>[x.id,label(x)]));
  control("level","Pattern standing","Any standing",Object.keys(standing).map(k=>[k,cap(k)]));
}
let view = "evidence";
function filters() {
  return Object.fromEntries(Object.entries(controls).filter(([,x])=>x.value).map(([k,x])=>[k,x.value]));
}
function showStart() {
  const target = matchMedia("(max-width:48rem)").matches ? $("heading") : $("workspace");
  target.focus({preventScroll:true});
  target.scrollIntoView();
}
function navigate(hash) {
  if (location.hash===hash) restore();
  else location.hash = hash;
}
function restore(initial=false) {
  const p = new URLSearchParams(location.hash.slice(1));
  view = kinds.includes(p.get("view")) ? p.get("view") : "evidence";
  for (const [key,c] of Object.entries(controls)) c.value = p.get(key)||"";
  render();
  if (!initial || p.has("view")) showStart();
}
function update() {
  history.replaceState(null,"",route(view,filters()));
  render();
}
function clearFilters() {
  for (const c of Object.values(controls)) c.value = "";
  update();
  showStart();
}
function featureRow(f) {
  const box = el("section",null,"row");
  box.id = f.id;
  const head = el("div",null,"flex");
  const id = link(f.id, route("evidence",{q:f.id}), "code");
  id.title = "Show this row on its own";
  const badge = el("span",cap(f.status),"pill "+f.status);
  badge.title = status[f.status];
  head.append(id,badge,el("h4",f.name));
  box.append(head,el("p",f.proof));
  for (const kind of kinds) {
    const tags = el("div",null,"tags");
    tags.append(el("span",kind==="models"?"Models":"Patterns","eyebrow"));
    for (const key of f[kind]) {
      const facet = facets.get(key);
      const a = link(label(facet)+(kind==="patterns"?" · "+facet.standing:""),
        route(kind,{[kind]:key}),"tag "+kind);
      a.title = "Open definition, law, proposed test and all linked rows";
      tags.append(a);
    }
    box.append(tags);
  }
  const citation = el("p","Citation type · "+citationTypes[citationKey(f)],"small");
  citation.setAttribute("aria-describedby","citationHelp");
  box.append(citation,refs(f.refs));
  return box;
}
function studyCard(s, rows) {
  const box = el("article"), header = el("div",null,"entry");
  const top = el("div",null,"labelRow");
  top.append(el("span",s.id[0]+" · "+lanes[s.id[0]],"eyebrow"),
    link("Full study · "+plural(s.features.length,"row"),route("evidence",{study:s.id}),"small"));
  header.append(top,el("h3",label(s)),el("span",s.tickets.join(" · "),"meta"),
    el("p",s.question),el("p",s.lineage,"note"));
  const limit = el("p",null,"limit");
  limit.append(el("strong","Limit  "),s.limits);
  header.append(limit);
  const sources = el("details");
  sources.append(el("summary","Study evidence · "+plural(s.evidence.length,"reference")),refs(s.evidence));
  header.append(sources);
  box.append(header,...rows.map(featureRow));
  return box;
}
function facetCard(kind, facet, rows) {
  const card = el("article",null,"register");
  const total = all.filter(f=>f[kind].includes(facet.id));
  card.append(el("div",kind==="models"?"Proposed model grouping":"Pattern · "+facet.standing,"eyebrow"),
    el("h3",label(facet)));
  const dl = el("dl");
  for (const [key,title] of Object.entries(fields[kind])) {
    const value = key==="native"?facet.native.join(", "):key==="standing"?standing[facet.standing]:facet[key];
    dl.append(el("dt",title),el("dd",value));
  }
  card.append(dl,refs(facet.refs));
  const support = el("div",null,"support");
  const info = el("div",null,"labelRow");
  info.append(el("strong",plural(total.length,"linked row")+" in the audit"),counts(total));
  const actions = el("div",null,"actions");
  if (total.length) {
    actions.append(link("Explore all "+total.length+" →",route("evidence",{[kind]:facet.id}),"primary"));
    if (rows.length && rows.length!==total.length)
      actions.append(link("Keep filters · "+rows.length+" matching",route("evidence",{...filters(),[kind]:facet.id})));
  } else actions.append("No feature evidence is linked to this proposal.");
  support.append(info,actions);
  card.append(support);
  return card;
}
const words = new Map(), identities = new Map();
for (const s of studies) {
  const {features,...meta} = s;
  const common = [lanes[s.id[0]],...Object.values(meta)].flat();
  for (const f of features) identities.set(f,[f.id,s.id,...s.tickets,...f.models,...f.patterns].map(text));
  for (const f of features) words.set(f,text([...common,...Object.values(f).flat(),
    ...[...f.models,...f.patterns].flatMap(k=>[facets.get(k).name,...(facets.get(k).native||[])])].join(" ")));
}
function render() {
  const p = filters();
  const terms = text(p.q||"").trim().split(/\s+/);
  const search = value => terms.every(term=>value.includes(term));
  for (const a of document.querySelectorAll("[data-view]")) {
    a.href = route(a.dataset.view,p);
    if (view===a.dataset.view) a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  }
  for (const key of Object.keys(lanes))
    $("map"+key).setAttribute("aria-pressed",String((p.family||p.study?.[0])===key));
  for (const option of controls.study.options)
    option.hidden = option.disabled = Boolean(p.family && option.value && option.value[0]!==p.family);
  for (const c of Object.values(controls)) c.title = c.selectedOptions?.[0]?.text || "";
  const active = $("applied");
  active.replaceChildren();
  for (const [key,value] of Object.entries(p)) {
    const name = controls[key].title || value;
    const remove = el("button",name+" ×");
    remove.setAttribute("aria-label","Remove filter "+name);
    remove.onclick = ()=>{
      controls[key].value = "";
      update();
      showStart();
    };
    active.append(remove);
  }
  const selected = all.filter(f=>
    (!p.citation || citationKey(f)===p.citation) &&
    (!p.family || f.id[0]===p.family) && (!p.study || f.id.startsWith(p.study+"-")) &&
    (!p.state || f.status===p.state) && (!p.models || f.models.includes(p.models)) &&
    f.patterns.some(k=>(!p.patterns || k===p.patterns) && (!p.level || facets.get(k).standing===p.level)));
  const exact = terms.length===1 && /^(?:[a-f][0-9]{2,}(?:-[0-9]{2,})?|t-[0-9]{3}|[mp][0-9]{2,})$/.test(terms[0]);
  const matches = new Set(selected.filter(f=>exact ? identities.get(f).includes(terms[0]) : search(words.get(f))));
  const content = document.createDocumentFragment();
  let summary;
  if (view==="evidence") {
    let n = 0;
    for (const s of studies) {
      const rows = s.features.filter(f=>matches.has(f));
      if (rows.length) {
        n++;
        content.append(studyCard(s,rows));
      }
    }
    summary = matches.size+" of "+plural(all.length,"row")+" · "+n+" of "+studies.length+" studies";
    $("heading").textContent = "Feature evidence";
    $("context").textContent = data.scope+" Select a tag to open its definition and proposed test.";
  } else {
    let n = 0;
    for (const facet of data[view]) {
      if (p[view] && p[view]!==facet.id) continue;
      if (view==="patterns" && p.level && facet.standing!==p.level) continue;
      const linked = selected.filter(f=>f[view].includes(facet.id));
      const relevant = linked.filter(f=>matches.has(f));
      const ownText = text(Object.values(facet).flat().join(" "));
      const constrained = p.family || p.study || p.state ||
        (view==="models" ? p.patterns || p.level : p.models);
      if (constrained && !linked.length) continue;
      if (!relevant.length && (exact ? text(facet.id)!==terms[0] : !search(ownText))) continue;
      content.append(facetCard(view,facet,relevant));
      n++;
    }
    summary = n+" of "+data[view].length+" entries · Counts on each card cover the whole audit.";
    $("heading").textContent = titles[view];
    $("context").textContent = data.caution+" Search also checks definitions, laws and proposed tests.";
  }
  if (!content.childElementCount) {
    const panel = el("div",null,"empty");
    const reset = el("button","Clear filters");
    reset.onclick = clearFilters;
    panel.append(el("h3","No matches"),el("p","Try a broader search or remove a filter."),reset);
    content.append(panel);
  }
  $("announce").textContent = summary;
  $("results").replaceChildren(content);
}
setup();
$("clear").onclick = clearFilters;
for (const [key,c] of Object.entries(controls)) c.addEventListener(key==="q"?"input":"change",()=>{
  if (key==="family" && c.value && controls.study.value[0]!==c.value) controls.study.value = "";
  update();
  if (key!=="q" && !matchMedia("(max-width:48rem)").matches) $("workspace").scrollIntoView();
});
document.addEventListener("click",e=>{
  const a = e.target.closest("a");
  if (!a || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return;
  const href = a.getAttribute("href");
  if (href==="#top" || href==="#workspace") {
    e.preventDefault();
    const node = href==="#top"?document.body:$("workspace");
    node.tabIndex = -1;
    node.focus({preventScroll:true});
    node.scrollIntoView();
  } else if (href===location.hash && href.startsWith("#view=")) {
    e.preventDefault();
    showStart();
  }
});
addEventListener("hashchange",()=>restore());
restore(true);
</script>
</body>
</html>
"""


def make_html(studies, catalogue, sources):
    data = dict(studies=studies, **catalogue, files=len(sources.files), links=sources.links,
                lanes={k: name for k, (_, name) in LANES.items()}, status=STATUS, standing=STANDING,
                titles=TITLES, fields=FIELDS, scope=SCOPE, question=QUESTION, focus=FOCUS, caution=CAUTION,
                citations=CITATIONS, mapNote=MAP_NOTE)
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    entries, observations = reading_notes(studies)
    return (PAGE.replace("__TYPES__", json.dumps(CITATION_TYPES))
            .replace("__HELP__", html.escape(CITATION_HELP))
            .replace("__OBSERVATIONS__", html.escape(observations))
            .replace("__ENTRIES__", html.escape(entries))
            .replace("__AUDIT_DATA__", payload))


def main():
    missing = [name for name in [*(n for n, _ in LANES.values()), "catalogue.json"]
               if not (HERE / name).is_file()]
    check(not missing, "Missing inputs • " + ", ".join(missing))
    studies, catalogue, by_id, sources = read_inputs()
    outputs = {
        "features.csv": make_csv(studies, by_id),
        "sources.sha256": sources.manifest(),
        "audit.md": make_markdown(studies, catalogue, by_id, sources),
        "index.html": make_html(studies, catalogue, sources),
    }
    for name in outputs:
        target = HERE / name
        check(not target.is_symlink() and (not target.exists() or
              (target.is_file() and target.stat().st_nlink == 1)), f"Unsafe output {target}")
    for name, value in outputs.items():
        (HERE / name).write_bytes(value.encode("utf-8"))
    print(f"{len(studies)} studies • {sum(1 for _ in rows(studies))} feature rows • "
          f"{len(by_id)} register entries • {len(sources.files)} cited files • T-001 through T-040")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        sys.exit(f"Audit build stopped • {error}")
