#!/usr/bin/env python3
"""Purpose-built context from exact selected source documents.

Mechanical selection and delivery checks do not establish semantic coverage.
Native authoring is supplied by the caller; this module never invokes a model.
"""
from __future__ import annotations

import copy
import hashlib
import json
import re
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
CONTRACT = HERE.parent / "references"
CORPUS_PROFILE = "stdo.context-corpus/1"
INDEX_PROFILE = "stdo.context-index/1"
VIEW_PROFILE = "stdo.context-view/1"
CONTEXT_PROFILE = "stdo.context/1"
RULE_FIELDS = {"id", "kind", "text", "when", "conditions", "exceptions", "depends_on", "precedence", "source_refs", "unknowns"}
KINDS = {"obligation", "prohibition", "permission", "definition", "verification"}


class Refusal(ValueError):
    """An exact input, supported contract or mechanical obligation failed."""


def need(condition: bool, message: str) -> None:
    if not condition:
        raise Refusal(message)


def canonical(value: Any) -> bytes:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False).encode("utf-8")


def digest(value: Any) -> str:
    return hashlib.sha256(canonical(value)).hexdigest()


def raw_digest(value: bytes) -> str:
    return hashlib.sha256(value).hexdigest()


def _pairs(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        need(key not in result, "duplicate JSON key: " + key)
        result[key] = value
    return result


def read_json(path: str | Path) -> dict[str, Any]:
    result = json.loads(Path(path).read_text(encoding="utf-8"), object_pairs_hook=_pairs,
                        parse_constant=lambda value: (_ for _ in ()).throw(Refusal("nonfinite JSON: " + value)))
    need(isinstance(result, dict), "JSON root must be an object")
    return result


def _object(value: Any, fields: set[str], where: str) -> None:
    need(isinstance(value, dict) and set(value) == fields, where + ": unexpected/missing fields")


def _text(value: Any, where: str) -> None:
    need(isinstance(value, str) and bool(value.strip()), where + ": nonempty text required")


def _sha(value: Any, where: str) -> None:
    need(isinstance(value, str) and bool(re.fullmatch(r"[0-9a-f]{64}", value)), where + ": SHA-256 required")


def _strings(value: Any, where: str) -> None:
    need(isinstance(value, list), where + ": list required")
    for item in value:
        _text(item, where)
    need(len(set(value)) == len(value), where + ": duplicate value")


def load_corpus(manifest: dict[str, Any] | str | Path) -> dict[str, Any]:
    """Reacquire every corpus member, retaining source content outside views."""
    value = read_json(manifest) if isinstance(manifest, (str, Path)) else copy.deepcopy(manifest)
    _object(value, {"profile", "subject_id", "method", "files"}, "corpus")
    need(value["profile"] == CORPUS_PROFILE, "unsupported corpus profile")
    _text(value["subject_id"], "subject_id")
    _object(value["method"], {"uri", "manifest_sha256"}, "method")
    _text(value["method"]["uri"], "method.uri")
    _sha(value["method"]["manifest_sha256"], "method.manifest_sha256")
    need(isinstance(value["files"], list) and bool(value["files"]), "nonempty corpus required")
    members: list[dict[str, Any]] = []
    seen: set[str] = set()
    for entry in value["files"]:
        _object(entry, {"id", "path", "sha256"}, "source")
        _text(entry["id"], "source.id")
        _sha(entry["sha256"], "source.sha256")
        need(entry["id"] not in seen, "duplicate source identity")
        seen.add(entry["id"])
        path = Path(entry["path"])
        need(path.is_absolute() and path.is_file() and not path.is_symlink(), "source must be an existing absolute regular file")
        need(all(not parent.is_symlink() for parent in path.parents), "symlink source ancestor")
        data = path.read_bytes()
        need(raw_digest(data) == entry["sha256"], "stale source: " + entry["id"])
        text = data.decode("utf-8")
        members.append({**entry, "text": text, "line_count": len(text.splitlines())})
    identity = {"profile": value["profile"], "subject_id": value["subject_id"], "method": value["method"],
                "files": [{"id": row["id"], "sha256": row["sha256"]} for row in value["files"]]}
    return {"manifest": value, "corpus_sha256": digest(identity), "members": members}


def _source_refs(refs: Any, corpus: dict[str, Any], where: str, *, nonempty: bool = True) -> None:
    need(isinstance(refs, list) and (bool(refs) or not nonempty), where + ": source refs required")
    members = {row["id"]: row for row in corpus["members"]}
    for ref in refs:
        _object(ref, {"source_id", "start_line", "end_line"}, where)
        need(ref["source_id"] in members, where + ": unknown source")
        need(type(ref["start_line"]) is int and type(ref["end_line"]) is int and
             1 <= ref["start_line"] <= ref["end_line"] <= members[ref["source_id"]]["line_count"], where + ": invalid source interval")
    need(len({canonical(ref) for ref in refs}) == len(refs), where + ": duplicate source ref")


def _source_view(corpus: dict[str, Any]) -> dict[str, Any]:
    docs = [{"id": row["id"], "content": "".join(f"{number}: {line}\n" for number, line in enumerate(row["text"].splitlines(), 1)),
             "source_refs": [] if not row["line_count"] else [{"source_id": row["id"], "start_line": 1, "end_line": row["line_count"]}]}
            for row in corpus["members"]]
    result = {"profile": VIEW_PROFILE, "encoding": "prose", "corpus_sha256": corpus["corpus_sha256"],
              "representation_sha256": None,
              "source_catalog": [{"id": row["id"], "sha256": row["sha256"], "line_count": row["line_count"]} for row in corpus["members"]],
              "documents": docs}
    result["view_sha256"] = digest(result)
    return result


def corpus_view(manifest: dict[str, Any] | str | Path) -> dict[str, Any]:
    """Exact numbered source text; no semantic rewriting or provider dependency."""
    return _source_view(load_corpus(manifest))


def check_view(view: dict[str, Any], corpus: dict[str, Any]) -> None:
    need(view == _source_view(corpus), "source view differs from exact selected corpus")


def validate_purpose(purpose: dict[str, Any]) -> None:
    _object(purpose, {"id", "description", "facts"}, "purpose")
    _text(purpose["id"], "purpose.id")
    _text(purpose["description"], "purpose.description")
    need(isinstance(purpose["facts"], dict), "purpose.facts must map fact names to their meanings")
    for name, meaning in purpose["facts"].items():
        _text(name, "purpose fact name")
        _text(meaning, "purpose fact meaning")
    canonical(purpose)


def build_prompt(view: dict[str, Any], purpose: dict[str, Any], reader_instructions: str = "") -> str:
    validate_purpose(purpose)
    instructions = (CONTRACT / "authoring.md").read_text(encoding="utf-8")
    binding = {"purpose": purpose, "purpose_sha256": digest(purpose), "corpus_sha256": view["corpus_sha256"],
               "input_view_sha256": view["view_sha256"], "source_catalog": view["source_catalog"]}
    return instructions + "\n\nEXACT INPUT\n" + canonical(binding).decode() + "\n\nSOURCE ACCESS\n" + reader_instructions + "\n\nOUTPUT SCHEMA\n" + (CONTRACT / "index.schema.json").read_text(encoding="utf-8")


def _guard(value: Any, where: str) -> None:
    _object(value, {"all", "any"}, where)
    for operator in ("all", "any"):
        need(isinstance(value[operator], list), where + ": predicates must be a list")
        for clause in value[operator]:
            _object(clause, {"fact", "op", "value"}, where)
            _text(clause["fact"], where)
            need(clause["op"] in {"eq", "ne", "contains", "not_contains"}, where + ": unsupported predicate")
            need(type(clause["value"]) in {str, bool, int}, where + ": scalar predicate value required")


def _same(left: Any, right: Any) -> bool:
    return type(left) is type(right) and left == right


def evaluate_guard(guard: dict[str, Any], facts: dict[str, Any]) -> str:
    """Three-valued predicate evaluation; missing/null/type-mismatched is unknown."""
    _guard(guard, "guard")
    def clause(item: dict[str, Any]) -> str:
        if item["fact"] not in facts or facts[item["fact"]] is None:
            return "unknown"
        actual, wanted = facts[item["fact"]], item["value"]
        if item["op"] in {"eq", "ne"}:
            if type(actual) is not type(wanted):
                return "unknown"
            yes = _same(actual, wanted)
            if item["op"] == "ne":
                yes = not yes
        else:
            if not isinstance(actual, list):
                return "unknown"
            yes = any(_same(value, wanted) for value in actual)
            if item["op"] == "not_contains":
                yes = not yes
        return "true" if yes else "false"
    all_values = [clause(item) for item in guard["all"]]
    any_values = [clause(item) for item in guard["any"]]
    all_result = "false" if "false" in all_values else "unknown" if "unknown" in all_values else "true"
    any_result = "true" if not any_values or "true" in any_values else "unknown" if "unknown" in any_values else "false"
    return "false" if "false" in (all_result, any_result) else "unknown" if "unknown" in (all_result, any_result) else "true"


# A scoped claim (GROUNDS PC-G06 to PC-G10): what one exact query's answer rests on in one
# grounded index. This module owns its values, so the build's tool and delivery compute them
# one way: the build's `scoped_claim.py` binds and verifies a claim, delivery reads a judgment
# of one.
SCOPED_CLAIM_PROFILE = "purpose-context.scoped-claim/1"
SCOPED_CLAIM_LIMITS = [
    "Complete only when the covered members are every closure member; text outside the grounds of an uncovered member is not bound.",
    "A subject for an external judgment, not a judgment; delivery reads a judgment of it only while the claim stands on the delivered index, records whether it is complete, and never converts it into a whole-index assessment.",
    "Unselected rules' grounds are not bound: an edit there marks its own rule for the author's re-entry and leaves this claim standing once accepted.",
]
SCOPED_JUDGMENT_FIELDS = {"claim_sha256", "query_sha256", "status", "evaluator", "evidence"}


def physical_lines(text: str) -> list[str]:
    """Physical lines with their original endings."""
    return re.findall(r"[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+\Z", text)


def ground_name(ground: dict[str, Any]) -> str:
    """A ground's name as a reader writes it: member, heading words, then part or item."""
    words = ground["source"] + ", " + ground["heading"]
    if "under" in ground:
        words += " (under " + ground["under"] + ")"
    if ground.get("part") == "lead":
        words += ", its lead"
    if "item" in ground:
        words += ", " + ground["item"]
    return words


def ungrounded_remainder(text: str, extents: list[tuple[int, int]]) -> list[str]:
    """A member's non-blank lines, in order, outside every ground extent (lines from 1, inclusive)."""
    inside = {n for start, end in extents for n in range(start, end + 1)}
    return [line.rstrip("\r\n") for n, line in enumerate(physical_lines(text), 1) if n not in inside and line.strip()]


def ground_extent(lines: list[str], start_line: int, end_line: int) -> dict[str, Any]:
    """The exact text of a member's physical lines start_line..end_line (from 1, inclusive) and its
    SHA-256. A ground's digest has this one owner: the build records it, delivery recomputes it."""
    body = "".join(lines[start_line - 1:end_line]).encode("utf-8")
    return {"text": body.decode("utf-8"), "sha256": raw_digest(body), "bytes": len(body)}


def delivered_grounds(index: dict[str, Any], grounds: Any, texts: dict[str, str]) -> dict[str, list[dict[str, Any]]]:
    """The generated grounds of the delivered index, held to that index and to the delivered text:
    each rule's extents are its source intervals and each ground's digest is recomputed from the
    text. A record of another index or another text refuses, naming each stale rule or ground."""
    need(isinstance(grounds, dict) and isinstance(grounds.get("rules"), dict) and isinstance(grounds.get("index_id"), str),
         "the index's grounds record is malformed")
    rules = {rule["id"]: rule for rule in index["rules"]}
    need(set(grounds["rules"]) == set(rules), "the index's grounds name other rules than the index: "
         + ", ".join(sorted(set(grounds["rules"]) ^ set(rules))))
    lines = {ident: physical_lines(text) for ident, text in texts.items()}
    stale: list[dict[str, str]] = []
    for ident, rows in grounds["rules"].items():
        need(isinstance(rows, list) and bool(rows), "the index's grounds of a rule are malformed: " + ident)
        refs: list[dict[str, Any]] = []
        for row in rows:
            need(isinstance(row, dict) and isinstance(row.get("heading"), str) and row.get("source") in lines
                 and type(row.get("start_line")) is int and type(row.get("end_line")) is int
                 and 1 <= row["start_line"] <= row["end_line"] <= len(lines[row["source"]]),
                 "a ground of the index is malformed or outside the delivered source: " + ident)
            _sha(row.get("sha256"), "ground digest of " + ident)
            ref = {"source_id": row["source"], "start_line": row["start_line"], "end_line": row["end_line"]}
            if ref not in refs:
                refs.append(ref)
            if ground_extent(lines[row["source"]], row["start_line"], row["end_line"])["sha256"] != row["sha256"]:
                stale.append({"rule": ident, "ground": ground_name(row), "what": "digest"})
        if refs != rules[ident]["source_refs"]:
            stale.append({"rule": ident, "what": "extents"})
    need(not stale, "the index's grounds are stale against the delivered index and text: " + canonical(stale).decode())
    return grounds["rules"]


def scoped_complete(closure: list[str], covered: list[str]) -> bool:
    """A scoped claim is complete only when it covers every closure member (PC-G08)."""
    return set(covered) == set(closure)


def scoped_subject(index: dict[str, Any], grounds: dict[str, Any], closure: list[dict[str, Any]], texts: dict[str, str],
                   purpose: dict[str, Any], query: dict[str, Any], selected: list[str], gaps: list[dict[str, Any]],
                   members: list[str] | None = None) -> dict[str, Any]:
    """The scoped claim one built index gives for one query: `closure` is its members' IDs and
    paths, `texts` their text by ID, `selected` and `gaps` what the core selects for the query,
    and `members` the covered members, by default each holding a selected rule's ground. Every
    ground digest is the one recomputed from `texts`, never the generated record's alone."""
    rules = {rule["id"]: rule for rule in index["rules"]}
    ids = [row["id"] for row in closure]
    resolved = delivered_grounds(index, grounds, texts)
    need(all(ident in resolved for ident in selected), "the index's grounds omit a selected rule")
    held = {row["source"] for ident in selected for row in resolved[ident]}
    covered = [ident for ident in ids if ident in held] if members is None else list(members)
    need(bool(covered) and len(set(covered)) == len(covered) and set(covered) <= set(ids),
         "covered members must be distinct closure members: " + ", ".join(sorted(set(covered) - set(ids))))
    extents: dict[str, list[tuple[int, int]]] = {}
    for rows in resolved.values():
        for row in rows:
            extents.setdefault(row["source"], []).append((row["start_line"], row["end_line"]))
    return {"profile": SCOPED_CLAIM_PROFILE, "index_id": grounds["index_id"],
            "closure": [{"id": row["id"], "path": row["path"]} for row in closure],
            "purpose_sha256": digest(purpose), "query": copy.deepcopy(query), "query_sha256": digest(query),
            "selection": {"selected": list(selected), "gaps": copy.deepcopy(gaps)},
            "rules": {ident: {"content_sha256": digest({k: v for k, v in rules[ident].items() if k != "source_refs"}),
                              "grounds": {ground_name(row): row["sha256"] for row in resolved[ident]}}
                      for ident in selected},
            "covered_members": covered,
            "remainders": {ident: digest(ungrounded_remainder(texts[ident], extents.get(ident, []))) for ident in covered},
            "complete": scoped_complete(ids, covered), "limits": list(SCOPED_CLAIM_LIMITS)}


def scoped_changes(claim: dict[str, Any], now: dict[str, Any]) -> list[dict[str, Any]]:
    """Every bound value of a scoped claim that differs in the current subject, named."""
    changes: list[dict[str, Any]] = [{"what": field} for field in ("index_id", "closure", "purpose_sha256")
                                     if claim[field] != now[field]]
    if claim["selection"] != now["selection"]:
        changes.append({"what": "selection",
                        "added": [r for r in now["selection"]["selected"] if r not in claim["selection"]["selected"]],
                        "removed": [r for r in claim["selection"]["selected"] if r not in now["selection"]["selected"]],
                        "gaps_changed": claim["selection"]["gaps"] != now["selection"]["gaps"]})
    for ident, before in claim["rules"].items():
        after = now["rules"].get(ident)
        if after is None:
            continue
        if before["content_sha256"] != after["content_sha256"]:
            changes.append({"what": "rule", "rule": ident})
        for name in sorted(set(before["grounds"]) | set(after["grounds"])):
            if before["grounds"].get(name) != after["grounds"].get(name):
                changes.append({"what": "ground", "rule": ident, "ground": name})
    for ident in claim["covered_members"]:
        if claim["remainders"][ident] != now["remainders"].get(ident):
            changes.append({"what": "remainder", "member": ident})
    return changes


def checked_scoped_claim(claim: Any) -> dict[str, Any]:
    """A record that is a scoped claim (PC-G06), or a refusal naming why not."""
    _object(claim, {"profile", "index_id", "closure", "purpose_sha256", "query", "query_sha256", "selection",
                    "rules", "covered_members", "remainders", "complete", "limits"}, "scoped claim")
    need(claim["profile"] == SCOPED_CLAIM_PROFILE, "not a scoped claim")
    need(digest(claim["query"]) == claim["query_sha256"], "scoped claim query differs from its digest")
    need(isinstance(claim["closure"], list) and bool(claim["closure"]), "scoped claim closure is malformed")
    for row in claim["closure"]:
        _object(row, {"id", "path"}, "scoped claim closure member")
        _text(row["id"], "scoped claim closure member")
    _strings(claim["covered_members"], "scoped claim covered members")
    need(isinstance(claim["remainders"], dict) and set(claim["remainders"]) == set(claim["covered_members"]),
         "scoped claim remainders differ from its covered members")
    # Completeness is computed from the closure the claim binds; a record whose flag says otherwise
    # is no scoped claim (PC-G08).
    closure = [row["id"] for row in claim["closure"]]
    need(type(claim["complete"]) is bool and claim["complete"] == scoped_complete(closure, claim["covered_members"]),
         "scoped claim reports complete " + json.dumps(claim["complete"]) + " but covers "
         + str(len(set(claim["covered_members"]) & set(closure))) + " of " + str(len(set(closure))) + " closure members")
    # Every rule the claim selects has its evidence in the record, and no other rule does (PC-G06).
    need(isinstance(claim["selection"], dict) and isinstance(claim["selection"].get("selected"), list)
         and isinstance(claim["rules"], dict), "scoped claim selection or rules are malformed")
    selected = claim["selection"]["selected"]
    missing = [ident for ident in selected if ident not in claim["rules"]]
    need(not missing, "scoped claim lacks the evidence of rules it selects: " + ", ".join(missing))
    extra = [ident for ident in claim["rules"] if ident not in selected]
    need(not extra, "scoped claim holds the evidence of rules it does not select: " + ", ".join(extra))
    return claim


def _judgment(assessment: dict[str, Any], where: str) -> None:
    need(assessment["status"] in {"supported", "falsified", "unknown"}, "unsupported semantic assessment")
    _text(assessment["evaluator"], where + ".evaluator")
    _strings(assessment["evidence"], where + ".evidence")
    need(bool(assessment["evidence"]), where + " evidence missing")


def _scoped_judgment(assessment: dict[str, Any], scoped: dict[str, Any] | None, index: dict[str, Any],
                     corpus: dict[str, Any], purpose: dict[str, Any], query: dict[str, Any],
                     selected: list[str], gaps: list[dict[str, Any]]) -> dict[str, Any]:
    """A judgment of a scoped claim, read only where the claim stands against the delivered index,
    its grounds and the delivered corpus (PC-G10); the claim's values are recomputed here, never
    read from the claim. Whether the claim is complete (PC-G08) is computed from the delivered
    closure and recorded with the judgment."""
    _object(assessment, SCOPED_JUDGMENT_FIELDS, "scoped judgment")
    need(scoped is not None, "a judgment of a scoped claim needs the claim and the delivered index's grounds and sources")
    claim, grounds, sources = scoped["claim"], scoped["grounds"], scoped["sources"]
    checked_scoped_claim(claim)
    need(assessment["claim_sha256"] == digest(claim), "judgment binds another scoped claim")
    need(assessment["query_sha256"] == digest(query) == claim["query_sha256"], "judgment or claim binds another query")
    _judgment(assessment, "scoped judgment")
    closure = [{"id": row["id"], "path": row["path"]} for row in sources["files"]]
    texts = {row["id"]: row["text"] for row in corpus["members"]}
    need([row["id"] for row in closure] == list(texts), "the delivered index's sources differ from the corpus")
    now = scoped_subject(index, grounds, closure, texts, purpose, query, selected, gaps, claim["covered_members"])
    changes = scoped_changes(claim, now)
    need(not changes, "scoped claim void on the delivered index: " + canonical(changes).decode())
    return {"status": assessment["status"], "assessment": copy.deepcopy(assessment),
            "scoped_claim": {"claim_sha256": assessment["claim_sha256"], "covered_members": list(now["covered_members"]),
                             "complete": now["complete"], "standing": "stands"}}


def validate_index(index: dict[str, Any], manifest: dict[str, Any] | str | Path,
                   purpose: dict[str, Any], view: dict[str, Any] | None = None) -> dict[str, Any]:
    corpus = load_corpus(manifest)
    validate_purpose(purpose)
    _object(index, {"profile", "corpus_sha256", "input_view_sha256", "purpose_id", "purpose_sha256", "rules", "source_coverage", "unresolved"}, "index")
    need(index["profile"] == INDEX_PROFILE, "unsupported index profile")
    need(index["corpus_sha256"] == corpus["corpus_sha256"], "index corpus differs")
    _sha(index["input_view_sha256"], "input_view_sha256")
    need(index["purpose_id"] == purpose["id"] and index["purpose_sha256"] == digest(purpose), "index purpose differs")
    need(index["input_view_sha256"] == _source_view(corpus)["view_sha256"], "index source view differs")
    if view is not None:
        check_view(view, corpus)
        need(index["input_view_sha256"] == view["view_sha256"], "index input view differs")
    need(isinstance(index["rules"], list), "rules must be a list")
    rules: dict[str, dict[str, Any]] = {}
    for rule in index["rules"]:
        _object(rule, RULE_FIELDS, "rule")
        _text(rule["id"], "rule.id")
        need(rule["id"] not in rules, "duplicate rule identity")
        rules[rule["id"]] = rule
        need(rule["kind"] in KINDS, "unsupported rule kind")
        _text(rule["text"], "rule.text")
        _guard(rule["when"], "rule.when")
        need(all(item["fact"] in purpose["facts"] for items in rule["when"].values() for item in items), "rule guard names undeclared purpose fact")
        for field in ("conditions", "depends_on", "unknowns"):
            _strings(rule[field], "rule." + field)
        _source_refs(rule["source_refs"], corpus, "rule.source_refs")
        need(isinstance(rule["exceptions"], list), "exceptions must be a list")
        for exception in rule["exceptions"]:
            _object(exception, {"when", "text"}, "exception")
            _guard(exception["when"], "exception.when")
            need(all(item["fact"] in purpose["facts"] for items in exception["when"].values() for item in items), "exception guard names undeclared purpose fact")
            _text(exception["text"], "exception.text")
        need(isinstance(rule["precedence"], list), "precedence must be a list")
        for precedence in rule["precedence"]:
            _object(precedence, {"over", "reason"}, "precedence")
            _text(precedence["over"], "precedence.over")
            _text(precedence["reason"], "precedence.reason")
    for rule in rules.values():
        need(all(target in rules and target != rule["id"] for target in rule["depends_on"]), "missing/self rule dependency")
        need(all(item["over"] in rules and item["over"] != rule["id"] for item in rule["precedence"]), "missing/self precedence target")
    visiting: set[str] = set()
    done: set[str] = set()
    def precedence_walk(ident: str) -> None:
        need(ident not in visiting, "cyclic precedence")
        if ident in done:
            return
        visiting.add(ident)
        for edge in rules[ident]["precedence"]:
            precedence_walk(edge["over"])
        visiting.remove(ident)
        done.add(ident)
    for ident in rules:
        precedence_walk(ident)
    need(isinstance(index["source_coverage"], list), "source coverage ledger required")
    source_ids = [entry["id"] for entry in corpus["members"]]
    coverage_ids: list[str] = []
    for entry in index["source_coverage"]:
        _object(entry, {"source_id", "status", "rule_ids", "reason"}, "source coverage")
        coverage_ids.append(entry["source_id"])
        need(entry["status"] in {"represented", "no_applicable_rules", "unresolved"}, "unsupported processing disposition")
        _strings(entry["rule_ids"], "source coverage.rule_ids")
        _text(entry["reason"], "source coverage.reason")
        need(all(ident in rules for ident in entry["rule_ids"]), "coverage names missing rule")
        expected = {rule["id"] for rule in rules.values() if any(ref["source_id"] == entry["source_id"] for ref in rule["source_refs"])}
        need(set(entry["rule_ids"]) == expected, "source coverage loses or invents grounded rule")
        need(entry["status"] != "represented" or bool(expected), "represented source has no grounded rule")
        need(entry["status"] != "no_applicable_rules" or not expected, "inapplicable source has grounded rules")
    need(len(coverage_ids) == len(source_ids) and set(coverage_ids) == set(source_ids), "source coverage omits/duplicates corpus members")
    need(isinstance(index["unresolved"], list), "unresolved list required")
    for unresolved in index["unresolved"]:
        _object(unresolved, {"text", "material", "source_refs"}, "unresolved")
        _text(unresolved["text"], "unresolved.text")
        need(type(unresolved["material"]) is bool, "material flag must be bool")
        _source_refs(unresolved["source_refs"], corpus, "unresolved.source_refs", nonempty=False)
    return {"status": "mechanically_valid", "index_sha256": digest(index), "corpus_sha256": corpus["corpus_sha256"],
            "rules": len(rules), "source_members": len(source_ids), "semantic_coverage": "unassessed",
            "limit": "Processing accounting, source intervals and declared relations do not detect omitted source meaning."}


def compile_context(index: dict[str, Any], query: dict[str, Any], manifest: dict[str, Any] | str | Path,
                    purpose: dict[str, Any], assessment: dict[str, Any] | None = None, *, trial_binding: str | None = None,
                    byte_budget: int | None = None, scoped: dict[str, Any] | None = None) -> dict[str, Any]:
    """Apply shared guards/closure and render retained rules with honest standing. An
    assessment binds the whole index, corpus and query, or, as a judgment of a scoped claim,
    the claim's digest and the query; `scoped` then holds the claim and the delivered index's
    grounds and sources."""
    checked = validate_index(index, manifest, purpose)
    _object(query, {"id", "purpose_id", "facts"}, "query")
    _text(query["id"], "query.id")
    need(query["purpose_id"] == index["purpose_id"], "query purpose differs")
    need(isinstance(query["facts"], dict) and all(isinstance(key, str) and key for key in query["facts"]), "query facts must be an object")
    need(set(query["facts"]) <= set(purpose["facts"]), "query names undeclared purpose fact")
    canonical(query)
    rules = {rule["id"]: rule for rule in index["rules"]}
    applicability = {ident: evaluate_guard(rule["when"], query["facts"]) for ident, rule in rules.items()}
    roots = [ident for ident in rules if applicability[ident] != "false"]
    included: set[str] = set()
    reasons: list[dict[str, Any]] = []
    pending = [(None, ident, "applicability:" + applicability[ident]) for ident in roots]
    while pending:
        source, ident, reason = pending.pop(0)
        edge = {"from": source, "to": ident, "reason": reason}
        if edge not in reasons:
            reasons.append(edge)
        if ident in included:
            continue
        included.add(ident)
        pending.extend((ident, target, "dependency") for target in rules[ident]["depends_on"])
        pending.extend((ident, item["over"], "precedence-context") for item in rules[ident]["precedence"])
    selected: list[dict[str, Any]] = []
    gaps: list[dict[str, str]] = []
    for ident, rule in rules.items():
        if ident not in included:
            continue
        exceptions = [{"text": item["text"], "when": copy.deepcopy(item["when"]),
                       "applicability": evaluate_guard(item["when"], query["facts"])} for item in rule["exceptions"]]
        selected.append({"rule": copy.deepcopy(rule), "applicability": applicability[ident], "exception_assessments": exceptions})
        if applicability[ident] == "unknown":
            gaps.append({"rule": ident, "reason": "applicability facts unknown"})
        if any(item["applicability"] == "unknown" for item in exceptions):
            gaps.append({"rule": ident, "reason": "exception applicability unknown"})
        gaps.extend({"rule": ident, "reason": value} for value in rule["unknowns"])
    gaps.extend({"rule": "corpus", "reason": item["text"]} for item in index["unresolved"] if item["material"])
    gaps.extend({"rule": "source:" + item["source_id"], "reason": item["reason"]} for item in index["source_coverage"] if item["status"] == "unresolved")
    semantic: dict[str, Any] = {"status": "unassessed", "assessment": None}
    if assessment is not None and isinstance(assessment, dict) and "claim_sha256" in assessment:
        semantic = _scoped_judgment(assessment, scoped, index, load_corpus(manifest), purpose, query,
                                    [item["rule"]["id"] for item in selected], gaps)
    elif assessment is not None:
        _object(assessment, {"index_sha256", "corpus_sha256", "query_sha256", "status", "evaluator", "evidence"}, "assessment")
        need(assessment["index_sha256"] == checked["index_sha256"] and assessment["corpus_sha256"] == checked["corpus_sha256"] and
             assessment["query_sha256"] == digest(query), "assessment exact subject differs")
        _judgment(assessment, "assessment")
        semantic = {"status": assessment["status"], "assessment": copy.deepcopy(assessment)}
    covered = not gaps and semantic["status"] == "supported"
    if trial_binding is not None:
        _text(trial_binding, "trial_binding")
    body = {"profile": CONTEXT_PROFILE, "index_sha256": checked["index_sha256"], "corpus_sha256": checked["corpus_sha256"],
            "purpose_sha256": digest(purpose), "query": copy.deepcopy(query), "query_sha256": digest(query), "mechanical_status": "valid",
            "selection_status": "incomplete" if gaps else "ready", "semantic_coverage": semantic,
            "covered": covered, "use": "assessed-context" if covered else "experimental-candidate" if trial_binding else "withheld",
            "trial_binding": trial_binding, "selected": selected, "excluded": [ident for ident in rules if ident not in included],
            "reasons": reasons, "gaps": gaps,
            "limit": "Declared closure and supplied assessment are separate; no automatic source-semantic coverage, actor authority or code-quality theorem."}
    rendered = render_context(body)
    result = {"payload": body, "markdown": rendered, "payload_sha256": digest(body), "markdown_sha256": raw_digest(rendered.encode())}
    if byte_budget is not None:
        need(type(byte_budget) is int and byte_budget >= 0, "byte budget must be nonnegative integer")
        need(len(canonical(result) + b"\n") <= byte_budget, "context budget insufficient; no truncation")
    return result


def render_context(payload: dict[str, Any]) -> str:
    lines = ["# Governing context", "", "Query: " + payload["query"]["id"],
             "Selection: " + payload["selection_status"], "Source-semantic coverage: " + payload["semantic_coverage"]["status"],
             "Use: " + payload["use"], "", "Apply the task's actual requirements and domain. Rules below constrain the work; they supply no task solution."]
    for selected in payload["selected"]:
        rule = selected["rule"]
        lines.extend(["", "## " + rule["id"] + " (" + rule["kind"] + ")", "Applicability: " + selected["applicability"], rule["text"],
                      "Guard: " + canonical(rule["when"]).decode()])
        lines.extend("Condition: " + value for value in rule["conditions"])
        lines.extend("Exception (" + item["applicability"] + "): " + item["text"] + " | guard " + canonical(item["when"]).decode() for item in selected["exception_assessments"])
        lines.extend("Depends on: " + value for value in rule["depends_on"])
        lines.extend("Precedence over " + value["over"] + ": " + value["reason"] for value in rule["precedence"])
        lines.extend("Source: " + value["source_id"] + ":" + str(value["start_line"]) + "-" + str(value["end_line"]) for value in rule["source_refs"])
        lines.extend("Unresolved: " + value for value in rule["unknowns"])
    if payload["gaps"]:
        lines.extend(["", "## Unresolved coverage"])
        lines.extend(item["rule"] + ": " + item["reason"] for item in payload["gaps"])
    lines.extend(["", payload["limit"], ""])
    return "\n".join(lines)


def check_context(actual: dict[str, Any], index: dict[str, Any], query: dict[str, Any],
                  manifest: dict[str, Any] | str | Path, purpose: dict[str, Any], assessment: dict[str, Any] | None = None,
                  *, trial_binding: str | None = None, scoped: dict[str, Any] | None = None) -> dict[str, Any]:
    """Compare supplied content to expected content; never replace supplied bytes."""
    _object(actual, {"payload", "markdown", "payload_sha256", "markdown_sha256"}, "context")
    need(actual["payload_sha256"] == digest(actual["payload"]), "payload hash mismatch")
    need(actual["markdown_sha256"] == raw_digest(actual["markdown"].encode()), "Markdown hash mismatch")
    supplied = actual["payload"]
    expected = compile_context(index, query, manifest, purpose, assessment, trial_binding=trial_binding, scoped=scoped)
    need(actual == expected, "supplied context differs from declared selection/rendering")
    return {"status": "content_verified", "payload_sha256": actual["payload_sha256"], "markdown_sha256": actual["markdown_sha256"],
            "semantic_coverage": supplied["semantic_coverage"]["status"], "covered": supplied["covered"],
            "limit": "Exact supplied content compared with separately selected inputs. Recipient receipt, authority and assessment authenticity remain external."}


