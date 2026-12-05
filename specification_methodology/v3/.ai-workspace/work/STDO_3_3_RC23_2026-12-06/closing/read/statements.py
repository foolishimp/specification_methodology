"""rc.23 work: the statement skeleton of the reference tooling design page and of PRODUCT_DEFINITION's Reference check
section: one line per table row (a cell per behaviour column, a totality cell split at its semicolons), per law
sentence and per prose sentence, each with an id and where it stands. usage: statements.py <design> <standard> <out>"""
import json, re, sys
from pathlib import Path

def sentences(text):
    text = re.sub(r"\s+", " ", text.strip())
    parts = re.split(r"(?<=[.:])\s+(?=[A-Z`\[*(])", text)
    return [p for p in parts if p]

def page(path, start, stop, prefix):
    lines = Path(path).read_text(encoding="utf-8").splitlines()
    if start:
        first = next(i for i, l in enumerate(lines) if l.strip() == start)
        last = next((i for i, l in enumerate(lines[first + 1:], first + 1) if stop and l.startswith(stop)), len(lines))
        lines = lines[first:last]
        base = first
    else:
        base = 0
    out, section, header, para, para_line = [], "", None, [], 0
    def flush():
        nonlocal para
        if para:
            for n, s in enumerate(sentences(" ".join(para)), 1):
                out.append({"where": f"{section}, paragraph at line {para_line}, sentence {n}", "line": para_line, "text": s})
        para = []
    for i, line in enumerate(lines, base + 1):
        if line.startswith("#"):
            flush(); section = line.lstrip("# ").strip(); header = None; continue
        if line.startswith("|"):
            flush()
            cells = [c.strip() for c in line.strip().strip("|").split(" | ")]
            if header is None:
                header = cells; continue
            if set(line.replace("|", "").strip()) <= set("-: "):
                continue
            key = cells[0]
            for name, cell in zip(header[1:], cells[1:]):
                if not cell or cell in ("n/a", "—"):
                    continue
                clauses = [c for c in cell.split("; ")] if name in ("Totality obligation",) else [cell]
                for n, clause in enumerate(clauses, 1):
                    out.append({"where": f"{section}, row {key[:60]}, {name}" + (f", clause {n}" if len(clauses) > 1 else ""),
                                "line": i, "text": clause})
            continue
        header = None if not line.strip() else header
        if line.startswith("- "):
            flush(); para_line = i; para = [line[2:]]
            continue
        if line.startswith("> "):
            flush(); out.append({"where": f"{section}, quoted message at line {i}", "line": i, "text": line[2:]}); continue
        if not line.strip():
            flush(); continue
        if not para:
            para_line = i
        para.append(line.strip())
    flush()
    for n, item in enumerate(out, 1):
        item["id"] = f"{prefix}{n:03d}"
    return out

design = page(sys.argv[1], None, None, "D")
standard = page(sys.argv[2], "### Reference check", "## Bounded-context semantic resolution", "P")
Path(sys.argv[3]).write_text(json.dumps({"design": design, "standard": standard}, indent=1) + "\n")
print(len(design), "design statements;", len(standard), "standard statements")
