#!/usr/bin/env python3.13
"""Read one direct software decision context or check an explicitly supervised step.

Direct use verifies the installed Method and the project's selected profile.
The caller checks the request and its limits. Reading grants no authority.

The issuing process owns its verified grant and observed evidence. Keep that
channel separate from the recipient's JSON request. No command here launches
a Worker, writes a decision, or authenticates an issuer on a caller's behalf.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

PREFIX = Path(__file__).resolve().parents[1]
METHOD = PREFIX / "store/releases/v3.3.6"
ROLES = {"coordinate": "executive", "construct": "worker", "control": "builder"}
TRIAL_INPUTS = {"baseline", "requirement", "induction", "revision", "assessment", "observation"}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def identity(obj):
    return digest(json.dumps(obj, sort_keys=True, separators=(",", ":"),
                             allow_nan=False, ensure_ascii=False).encode())


def unique(pairs):
    require(len(dict(pairs)) == len(pairs), "duplicate_key")
    return dict(pairs)


def load(raw):
    value = json.loads(raw, object_pairs_hook=unique)
    require(type(value) is dict, "object_required")
    return value


def pinned(value):
    return isinstance(value, str) and re.fullmatch("[0-9a-f]{64}", value)


def observe(directory, records):
    require(type(records) is dict and records, "missing_evidence")
    observed = {}
    for key, record in records.items():
        require(set(record) == {"path", "sha256"} and pinned(record["sha256"]), "invalid_pin")
        rel = Path(record["path"])
        require(not rel.is_absolute() and ".." not in rel.parts, "invalid_route")
        f = directory / rel
        require(f.resolve(strict=True) == f and f.is_file(), "unavailable_evidence")
        observed[key] = digest(f.read_bytes())
        require(nonempty_pin(observed[key]), "empty_evidence")
        require(observed[key] == record["sha256"], "changed_evidence")
    return observed


def reader(definition, *args):
    result = subprocess.run([sys.executable, "-IB", METHOD / "plugins/spec/scripts/read_basis.py",
                             *args, "--stdo", PREFIX / "bin/stdo", "--definition", definition],
                            capture_output=True, timeout=90)
    reply = load(result.stdout)
    require(result.returncode == 0 and reply.get("status") == "checked",
            reply.get("reason", "basis_refused"))
    return reply


def nonempty_pin(value):
    return pinned(value) and value not in ("0" * 64, digest(b""))


def validate_trial(directory, inputs, seen):
    """Check the retained chain. The operator still verifies the facts and reviewer."""
    def route(key):
        return directory / inputs[key]["path"]

    def facts(key, keys):
        raw = route(key).read_bytes()
        require(digest(raw) == seen[key], "changed_evidence")
        obj = load(raw)
        require(set(obj) == set(keys), "invalid_" + key)
        return obj

    def text(value):
        return type(value) is str and bool(value.strip())

    require(all(nonempty_pin(seen[key]) for key in TRIAL_INPUTS), "empty_evidence")
    require(seen["baseline"] != seen["revision"] and
            not route("baseline").samefile(route("revision")), "original_required")
    induction = facts("induction", ("baseline", "requirement", "operation", "counterexample"))
    require(induction["baseline"] == seen["baseline"]
            and induction["requirement"] == seen["requirement"]
            and text(induction["operation"]) and text(induction["counterexample"]),
            "induction_mismatch")
    observed = facts("observation", ("revision", "requirement", "command", "exit",
                                      "expected", "observed"))
    require(observed["revision"] == seen["revision"]
            and observed["requirement"] == seen["requirement"]
            and text(observed["command"]) and type(observed["exit"]) is int
            and observed["exit"] == 0 and type(observed["expected"]) is str
            and observed["expected"] == observed["observed"], "observation_mismatch")
    links = ("revision", "requirement", "induction", "observation")
    assessment = facts("assessment", (*links, "verdict", "reviewer", "rationale"))
    require(all(assessment[k] == seen[k] for k in links)
            and assessment["verdict"] == "satisfied" and text(assessment["reviewer"])
            and text(assessment["rationale"]), "assessment_mismatch")


def trial(directory, scope, seen, query):
    require(TRIAL_INPUTS <= seen.keys(), "trial_evidence_missing")
    require(scope["experiment"] and scope["assessment"] == "satisfied"
            and scope["assessed"] == seen["revision"], "assessment_required")
    require(isinstance(scope["consumer"], str) and scope["consumer"].strip(),
            "consumer_required")
    validate_trial(directory, scope["inputs"], seen)
    origin = {k: scope[k] for k in ("work", "method", "definition", "selection", "consumer")}
    evidence = {k: scope["inputs"][k] for k in sorted(TRIAL_INPUTS)}
    if query["action"] == "choose":
        require(set(query) == {"action", "choice", "next_question", "revision"}, "invalid_choice")
        require(query["revision"] == seen["revision"], "wrong_revision")
        require(query["choice"] in ("try", "keep", "decline"), "invalid_choice")
        require(type(query["next_question"]) is str and query["next_question"].strip(),
                "question_required")
        record = dict(origin=origin, evidence=evidence, authority=scope["authority"],
                      admission=scope["admission"], choice=query["choice"],
                      next_question=query["next_question"])
        return dict(status="record", decision=record, decision_sha256=identity(record))
    require(query["action"] in ("resume", "revert") and set(query) == {"action", "decision"},
            "invalid_recovery")
    record = query["decision"]
    require(identity(record) == scope["decision_sha256"] and record["origin"] == origin
            and record["evidence"] == evidence and nonempty_pin(record["authority"])
            and nonempty_pin(record["admission"]), "decision_drift")
    choice = record["choice"]
    require(choice in ("try", "keep", "decline") and record["next_question"].strip(),
            "invalid_record")
    if choice != "try":
        return dict(status="no_trial", disposition=choice, preserved=seen["baseline"])
    require(seen.get("selected") == seen["revision"], "selected_revision_drift")
    selected = directory / scope["inputs"]["selected"]["path"]
    require(all(not selected.samefile(directory / scope["inputs"][key]["path"])
                for key in ("baseline", "revision")), "separate_copy_required")
    if query["action"] == "revert":
        return dict(status="restore_copy", source=seen["baseline"], retain=seen["revision"])
    return dict(status="trial_copy_only", source=seen["revision"], preserve=seen["baseline"],
                next_question=record["next_question"])


def check(definition, grant, query):
    require(grant["state"] == "admitted" and nonempty_pin(grant["admission"])
            and nonempty_pin(grant["authority"]) and isinstance(grant["work"], str)
            and grant["work"].strip(), "admission_required")
    require(grant["profile"] == "SDLC_DEFAULTS+EXECUTIVE_BASELINE"
            and type(grant["experiment"]) is bool, "starter_not_selected")
    require(grant["project"] == str(definition) and digest(definition.read_bytes()) == grant["definition"],
            "wrong_project")
    require(query["action"] in ("issue", "use", "choose", "resume", "revert"), "unknown_action")
    seen = observe(definition.parent, grant["inputs"])
    role = ROLES.get(grant["step"])
    if role:
        require(query["action"] in ("issue", "use") and query["role"] == role, "wrong_assignment")
        require(type(grant["budget"]) is int and grant["budget"] > 0, "budget_required")
        args = ["frame", "--role", role, "--context-budget", str(grant["budget"])]
        if grant["experiment"]:
            args.append("--prototype")
        reply = reader(definition, *args)
        require(reply["project_selection_sha256"] == grant["selection"], "selection_changed")
        token = identity(dict(issuer=grant, frame=reply["role_sha256"], context=identity(reply)))
        if query["action"] == "issue":
            require(set(query) == {"action", "role"}, "invalid_request")
            result = dict(status="issued", packet=reply, receipt=token)
        else:
            require(set(query) == {"action", "role", "receipt"} and query["receipt"] == token,
                    "current_receipt_required")
            result = dict(status="matched", receipt=token)
    else:
        require(grant["step"] == query["action"] and query["action"] in ("choose", "resume", "revert"),
                "wrong_assignment")
        # Reuse the validated starter-selection path without exposing a role body.
        reply = reader(definition, "frame", "--role", "builder")
        require(reply["project_selection_sha256"] == grant["selection"], "selection_changed")
        result = trial(definition.parent, grant, seen, query)
    require(reply["manifest_sha256"] == grant["method"] and
            reply["definition_sha256"] == grant["definition"], "wrong_basis")
    require(observe(definition.parent, grant["inputs"]) == seen, "inputs_changed")
    return result


def issue_once(directory, reply):
    """The operator keeps a private directory for the life of the assignment.

    Reserve the exact receipt before releasing any bytes. An interrupted
    delivery stays reserved. Only a fresh admission can replace a lost packet.
    """
    if reply["status"] not in ("issued", "matched"):
        return reply
    token = reply["receipt"]
    marker = directory / (".stdo-issued-" + token)
    if reply["status"] == "issued":
        try:
            fd = os.open(marker, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        except FileExistsError:
            pass
        else:
            with os.fdopen(fd, "wb") as stream:
                stream.write(token.encode())
                stream.flush()
                os.fsync(stream.fileno())
            return reply
    require(not marker.is_symlink() and marker.is_file() and marker.read_bytes() == token.encode(),
            "delivery_unconfirmed")
    if reply["status"] == "issued":
        return dict(status="already_issued", receipt=token)
    return reply


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--definition", type=Path, required=True)
    route = parser.add_mutually_exclusive_group(required=True)
    route.add_argument("--role", choices=tuple(ROLES.values()), help="direct decision")
    route.add_argument("--issuer-record", type=Path, help="supervised step only")
    parser.add_argument("--prototype", action="store_true")
    parser.add_argument("--reuse", help="retained direct role digest for a prototype extension")
    parser.add_argument("--context-budget", type=int)
    parser.add_argument("--section-budget", type=int)
    args = parser.parse_args()
    try:
        definition = args.definition.resolve(strict=True)
        flags = ["--prototype"] if args.prototype else []
        for key in ("reuse", "context_budget", "section_budget"):
            value = getattr(args, key)
            if value is not None:
                flags.extend(["--" + key.replace("_", "-"), str(value)])
        if args.role:
            reply = reader(definition, "frame", "--direct", "--role", args.role, *flags)
        else:
            require(not flags, "issuer_controls_context")
            raw = args.issuer_record.read_bytes()
            reply = check(definition, load(raw), load(sys.stdin.buffer.read()))
            require(args.issuer_record.read_bytes() == raw, "issuer_record_changed")
            reply = issue_once(args.issuer_record.resolve(strict=True).parent, reply)
    except (OSError, TypeError, KeyError, ValueError, AttributeError, subprocess.SubprocessError) as error:
        print(json.dumps(dict(status="held", reason=str(error) if isinstance(error, ValueError)
                              else "missing_or_invalid_input")))
        return 2
    print(json.dumps(reply, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
