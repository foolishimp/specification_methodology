"""Read-only guided exchange. No action, grant, publication or credential endpoint."""

from collections import defaultdict
from hashlib import sha256
from pathlib import Path
import argparse
import json
import math
import re
import sys

from jsonschema import Draft202012Validator

HERE = Path(__file__).resolve().parent
BASIS = "stdo://releases/v4.0.0-rc.4/"


class Invalid(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise Invalid(message)


def decode(raw):
    def distinct(pairs):
        value = {}
        for key, item in pairs:
            require(key not in value, "duplicate key " + key)
            value[key] = item
        return value

    def number(text):
        n = float(text)
        require(math.isfinite(n), "non-finite number")
        return n

    return json.loads(
        raw, object_pairs_hook=distinct, parse_float=number, parse_constant=number
    )


def load(path):
    return decode(Path(path).read_bytes())


def encode(value):
    return json.dumps(
        value,
        sort_keys=True,
        ensure_ascii=False,
        separators=(",", ":"),
        allow_nan=False,
    ).encode()


def hash_of(value):
    return sha256(encode(value)).hexdigest()


RULES = load(HERE / "rules.json")
MEMBERS = load(HERE / "members.json")
IMPLEMENTATION = hash_of(
    {
        name: sha256((HERE / name).read_bytes()).hexdigest()
        for name in (
            "builder.py",
            "rules.json",
            "members.json",
            "exchange.schema.json",
            "authority.schema.json",
        )
    }
)
SCHEMAS = {
    k: Draft202012Validator(load(HERE / (k + ".schema.json")))
    for k in ("exchange", "authority")
}


def subject(work):
    return hash_of(
        {
            "binding": IMPLEMENTATION,
            "work": {k: v for k, v in work.items() if k != "returns"},
        }
    )


def rejection(error):
    report = dict(standing="invalid_basis", reason=str(error)[:360], mayLaunch=False)
    if hasattr(error, "problems"):
        report.update(error.problems)
    return report


def validate(value, contract):
    v = SCHEMAS[contract]
    if (
        contract == "exchange"
        and isinstance(value, dict)
        and value.get("profile") in ("worldmodel", "sdlc")
    ):
        v = v.evolve(schema=v.schema["oneOf"][int(value["profile"] == "sdlc")])
    # Show the schema failures together. Bound the display and identify
    # omissions, so a long response cannot be mistaken for a complete scan.
    issues = []
    total = 0
    for err in v.iter_errors(value):
        total += 1
        if len(issues) < 32:
            issues.append(dict(path=err.json_path[:180], rule=err.validator, reason=err.message[:200]))
    if issues:
        raise problems(contract, issues, total)


def problems(contract, issues, total):
    first = issues[0]
    error = Invalid(contract + " " + first["path"] + " " + first["reason"])
    error.problems = dict(contract=contract, issues=issues[:32],
                          total=total, omitted=max(total-32, 0))
    return error


def lookup(table, *flags):
    require(all(type(b) is bool for b in flags), "expected evidence predicates")
    return table["".join("1" if b else "0" for b in flags)]


def verdict(performed=True, basis=True, violated=False, witness=False, complete=False):
    return lookup(RULES["judge"], performed, basis, violated, witness, complete)


def admit(kind, grant, human=False, proposal=False, decision=False, measured=False):
    urn = "urn:stdo:concept:axiomatic-calculus:" + kind
    return lookup(
        RULES["admit"][urn],
        True,
        True,
        grant,
        measured,
        True,
        human,
        proposal,
        decision,
    )


def index(items, key="id"):
    result = {}
    for item in items:
        name = item[key]
        require(name not in result, "duplicate " + key + " " + name)
        result[name] = item
    return result


def live(entry, at):
    return entry is not None and entry["start"] <= at < entry["until"]


def pointer(data, locator):
    if locator == "":
        return data
    if not locator.startswith("/") or re.search(r"~(?![01])", locator):
        raise KeyError(locator)
    for part in locator[1:].split("/"):
        key = part.replace("~1", "/").replace("~0", "~")
        if isinstance(data, dict):
            data = data[key]
        elif isinstance(data, list) and re.fullmatch(r"0|[1-9][0-9]*", key):
            data = data[int(key)]
        else:
            raise KeyError(key)
    return data


def read_source(root, source):
    # Only explicitly authorised relative JSON files, under the supplied snapshot.
    path = root
    for part in source.split("/"):
        require(
            part not in ("", ".", "..") and "\\" not in part and "\0" not in part,
            "invalid source locator",
        )
        # Match each actual directory entry even on case-insensitive hosts.
        # The access and time checks in measure precede this lookup.
        if not any(entry.name == part for entry in path.iterdir()):
            raise FileNotFoundError(source)
        path = path / part
        require(not path.is_symlink(), "symbolic source")
    require(path.resolve().is_relative_to(root), "out-of-scope evidence")
    if not path.is_file():
        raise FileNotFoundError(source)
    return path.read_bytes()


def measure(o, root, permitted, at, cache):
    if hash_of(o) not in permitted:
        return "access_withheld"
    if o["known"] > at:
        return "not_yet_known"
    try:
        if o["source"] not in cache:
            raw = read_source(root, o["source"])
            cache[o["source"]] = (sha256(raw).hexdigest(), decode(raw))
        revision, contents = cache[o["source"]]
        actual = pointer(contents, o["pointer"])
    except Invalid:
        raise
    except OSError:
        return "unavailable"
    except (KeyError, IndexError, ValueError):
        return "unresolved"
    require(admit("f-d", True, measured=True), "inadmissible observation")
    if encode(actual) != encode(o["value"]):
        return "changed"
    return "matched" if revision == o["revision"] else "revision_changed"


PRIMARY = ("operation", "software")
ENDPOINTS = {
    "realises": dict(origin=("obligation",), target=PRIMARY),
    "performer": dict(origin=PRIMARY, target=("actor",)),
    "input": dict(origin=PRIMARY, target=("entity", "event")),
    "use": dict(origin=("event",), target=PRIMARY),
    "cause": dict(origin=("event",), target=("event",)),
    "applies": dict(origin=("obligation",), target=("event",)),
}


def check_shape(work, peers):
    p = work["payload"]
    entities = index(p["entities"])
    obs = index(p["observations"])
    claims = index(p["claims"])
    entries = index(p["ledger"])
    imports = index(p["peers"])
    links = index(p["links"])
    all_ids = [*entities, *obs, *claims, *entries, *imports, *links]
    require(len(set(all_ids)) == len(all_ids), "duplicate model identity")
    require(set(p["roots"]) <= entities.keys(), "unknown root")
    require(
        p["reading"] != "hypothetical" or (p["baseline"] and p["assumptions"]),
        "branch requires baseline and assumptions",
    )
    require(
        p["reading"] != "instantiated" or p["baseline"] is None, "unexpected branch"
    )
    kinds = {k: e["kind"] for k, e in entities.items()}
    for name, ref in imports.items():
        peer = peers.get(ref["digest"])
        require(peer and peer["profile"] == "worldmodel", "missing exact peer " + name)
        require(
            all(
                peer["scope"][k] == ref[k]
                for k in ("owner", "context", "revision", "subject")
            ),
            "peer identity mismatch " + name,
        )
        require(peer["payload"]["standing"] == "published", "draft peer " + name)
        imported = index(peer["payload"]["entities"]).get(ref["entity"])
        require(imported is not None, "unknown external entity " + name)
        kinds[name] = imported["kind"]
    for name, o in obs.items():
        require(o["known"] >= o["asOf"], "observation before event " + name)
        require(o["subject"] in entities, "observation subject " + name)
    failures = []
    for pos, (name, c) in enumerate(claims.items()):
        require(c["subject"] in entities, "unknown claim subject " + name)
        require(set(c["depends"]) <= claims.keys(), "unknown claim dependency " + name)
        for field in ("evidence", "contrary"):
            for n, eid in enumerate(c[field]):
                if eid not in obs or obs[eid]["subject"] != c["subject"]:
                    failures.append(dict(
                        path=f"$.payload.claims[{pos}].{field}[{n}]", rule="observation",
                        reason=("unbound evidence " + eid + " for " + name
                                + ". Cite an observation of " + c["subject"]
                                + ". A claim ID is not an observation.")[:300],
                    ))
    if failures:
        # Further time checks cannot interpret an unbound observation.
        raise problems("claims", failures, len(failures))
    for name, r in entries.items():
        claim = claims.get(r["claim"])
        require(
            claim and claim["standing"] == "qualified",
            "unqualified ledger entry " + name,
        )
        require(
            r["assessor"] == claim["decider"]
            and r["assessor"] != work["scope"]["author"],
            "ledger assessor mismatch " + name,
        )
        require(
            all(
                obs[e]["known"] <= r["position"]
                for e in claim["evidence"] + claim["contrary"]
            ),
            "future evidence " + name,
        )
    # Propagate each entry's cutoff to every premise, including contrary
    # observations. Earliest first makes the traversal finite even on cycles.
    visited = set()
    first = {}
    ordered = sorted(entries.values(), key=lambda entry: entry["position"])
    for row in ordered:
        first.setdefault(row["claim"], row["position"])
    delayed = []
    for row in ordered:
        pending = [row["claim"]]
        while pending:
            key = pending.pop()
            if key in visited:
                continue
            visited.add(key)
            premise = claims[key]
            require(
                all(obs[o]["known"] <= row["position"]
                    for o in premise["evidence"] + premise["contrary"]),
                "future evidence through " + key + " for " + row["claim"],
            )
            if key in first and first[key] > row["position"]:
                delayed.append("future assessment through " + key + " for " + row["claim"])
            pending.extend(premise["depends"])
    if delayed:
        raise Invalid(delayed[0])
    for pos, (eid, entity) in enumerate(entities.items()):
        for key, surface in entity["surfaces"].items():
            entry = surface["entry"]
            if surface["status"] == "unknown":
                if p["standing"] == "draft" and entry is None:
                    continue
                reason = "unresolved surface " + eid + "/" + key
            else:
                if (entry in entries and key in entries[entry]["surfaces"]
                        and claims[entries[entry]["claim"]]["subject"] == eid):
                    continue
                reason = "surface without qualified subject evidence " + eid + "/" + key
            failures.append(dict(
                path=f"$.payload.entities[{pos}].surfaces.{key}", rule="surface",
                reason=(reason + ". Cite this subject's qualified ledger entry. "
                        "Without it, preserve the proposal in detail and report unknown with null entry in a draft.")[:300],
            ))
    if p["standing"] != "draft":
        require(p["roots"] and entries and p["weakest"], "empty handover")
    surface_count = len(failures)
    # Present link and surface constraints together. No semantic repair.
    for pos, r in enumerate(links.values()):
        a, b = r["origin"], r["target"]
        def problem(rule, message):
            failures.append(dict(path=f"$.payload.links[{pos}]", rule=rule, reason=message[:300]))
        if a == b or a not in kinds or b not in kinds:
            problem("endpoints", "unknown or identical endpoint " + r["id"])
            continue
        if r["grounds"] not in claims or claims[r["grounds"]]["subject"] not in (a, b):
            problem("grounds", "ungrounded link " + r["id"] + " needs a claim about either endpoint")
        rule = ENDPOINTS.get(r["kind"])
        if rule and (kinds[a] not in rule["origin"] or kinds[b] not in rule["target"]):
            problem("kinds", "wrong endpoint kinds " + r["id"] + ": "
                    + kinds[a] + " -> " + kinds[b] + " for " + r["kind"]
                    + ". Expected " + "/".join(rule["origin"]) + " -> " + "/".join(rule["target"]))
    if failures:
        error = problems("worldmodel" if surface_count else "links", failures, len(failures))
        error.problems["counts"] = dict(surfaces=surface_count, links=len(failures)-surface_count)
        raise error
    return obs, claims


def impact_times(claims, triggers):
    """Latest trigger reaching each claim, including cycles and contrary evidence."""
    children = defaultdict(set)
    for key, claim in claims.items():
        for parent in claim["depends"] + claim["evidence"] + claim["contrary"]:
            children[parent].add(key)
    seen = {}
    for source, when in sorted(triggers.items(), key=lambda item: item[1], reverse=True):
        todo = [source]
        while todo:
            name = todo.pop()
            if name not in seen:
                seen[name] = when
                todo.extend(children[name])
    return {k: v for k, v in seen.items() if k in claims}


def impact(claims, failed):
    return sorted(impact_times(claims, dict.fromkeys(failed, 0)))


def reassessment(work, reg, prior, obs, claims, pending, clocks, at):
    """Replay the obligation, not a prior caller's reported outcome."""
    p = work["payload"]
    reconsider = set(pending)
    # Completion removes debt, not history. Preserve the latest supporting
    # clock for later consumers, including when a dependency is added.
    bounds = dict(clocks)
    for entry in p["ledger"]:
        name = entry["claim"]
        bounds[name] = max(bounds.get(name, 0), entry["position"])
    if prior:
        old = prior["payload"]
        previous = index(old["claims"])
        if (
            work["purpose"] != prior["purpose"]
            or p["reading"] != old["reading"]
            or p["assumptions"] != old["assumptions"]
        ):
            reconsider.update(claims)
        for name in claims.keys() & previous.keys():
            if encode(claims[name]) != encode(previous[name]):
                reconsider.add(name)
        # A ledger correction (including a changed assessment time)
        # changes the claim's justification even if its text is identical.
        earlier, current = index(old["ledger"]), index(p["ledger"])
        for key in earlier.keys() | current.keys():
            before, after = earlier.get(key), current.get(key)
            if before != after:
                correction = max(item["position"] for item in (before, after) if item)
                for item in (before, after):
                    if item:
                        name = item["claim"]
                        reconsider.add(name)
                        bounds[name] = max(bounds.get(name, 0), correction)
        for o in old["observations"]:
            if encode(obs.get(o["id"])) != encode(o):
                reconsider.update(impact(previous, [o["id"]]))
        require(
            set(previous) <= claims.keys(),
            "retain prior claim identities, reassess changed readings and hold unresolved disputes",
        )
        require(p["changes"], "revision requires reasons")
        if any(
            p[k] != old[k] for k in ("entities", "baseline", "links", "peers", "roots")
        ):
            reconsider.update(claims)
    # A corrected or removed entry can invalidate later reasoning even if
    # the original observations were available. Keep that clock while owed.
    earliest = impact_times(claims, bounds)
    review = set(impact(claims, reconsider))
    rechecked = index(reg["rechecked"], "claim") if reg else {}
    if rechecked:
        # A fresh return can repeat an earlier check. Replaying later must
        # not invalidate it when a prior grant becomes active in the meantime.
        require(rechecked.keys() <= claims.keys(), "unbound reassessment")
        # At receipt, re-evaluate provenance at the asserted event time.
        # The current handover still needs currently authorised returns.
        receipts = {}
        supported = {}
        recorded = {r["claim"] for r in p["ledger"]}
        for name, item in rechecked.items():
            when = item["at"]
            if name not in review or when > at or not live(reg, when):
                continue
            if when not in receipts:
                receipts[when] = stages(work, reg, None, when)["accepted"]
            if "assure" not in receipts[when]:
                continue
            assessor = index(reg["assignments"], "stage")["assure"]["producer"]
            if item["assessor"] == assessor and name in recorded and earliest[name] <= when:
                supported[name] = item
        # A dependent review cannot predate the review of a premise that
        # it relies on. Unrelated claims keep their own clocks.
        required = impact_times(claims, {k: r["at"] for k, r in supported.items()})
        rechecked = {k: r for k, r in supported.items() if required[k] <= r["at"]}
        for name, when in required.items():
            earliest[name] = max(earliest.get(name, 0), when)
    if p["peers"]:
        review.update(claims)
        rechecked = {}
    return review, rechecked, earliest


def ungrounded_claims(claims):
    """Least set of derivable claims. Every declared premise is required.

    A matched field and an unchanged digest cannot justify a premise by
    circular reference. Cycles in the model's entity links are independent.
    Measurement, authority, ledger time and rival evidence are checked separately.
    """
    waiting = {}
    children = defaultdict(list)
    ready = []
    for key, claim in claims.items():
        parents = set(claim["depends"])
        waiting[key] = len(parents)
        for parent in parents:
            children[parent].append(key)
        if not parents and claim["evidence"]:
            ready.append(key)
    while ready:
        key = ready.pop()
        del waiting[key]
        for child in children[key]:
            waiting[child] -= 1
            if not waiting[child]:
                ready.append(child)
    return sorted(waiting)


def readback_help(fields):
    """Give repair guidance without exposing a withheld value or locator."""
    guidance = {
        "access_withheld": "Obtain the reader's live grant for the observation and the independent register digest. Do not widen the search.",
        "not_yet_known": "Select a time when the observation was known to this reader.",
        "unavailable": "Resolve source relative to the workspace argument. Supply the authorised JSON snapshot inside that root.",
        "unresolved": "Supply readable JSON and an exact JSON Pointer. A source-code hash alone cannot establish a field.",
        "changed": "The observed field differs. Reopen dependent claims and record a new observation.",
        "revision_changed": "The value matches a different file revision. Recheck the source and its authority.",
    }
    return {status: guidance[status] for status in sorted(set(fields.values()) - {"matched"})}


def examine(work, lineage, peers, root, grants, at, reg):
    p = work["payload"]
    obs, claims = check_shape(work, peers)
    cache = {}
    seen = {k: measure(o, root, grants, at, cache) for k, o in obs.items()}
    changed = {k for k, outcome in seen.items() if outcome != "matched"}
    disputed = {k for k, c in claims.items() if c["standing"] != "qualified"}
    future = {e["claim"] for e in p["ledger"] if e["position"] > at}
    # Replay pinned changes from the root. Source access is evaluated
    # afresh on the receiving snapshot, never inherited from an ancestor.
    prior = None
    pending = set()
    clocks = {}
    for previous, authority in lineage:
        prior_obs, prior_claims = check_shape(previous, peers)
        review, completed, clocks = reassessment(
            previous, authority, prior, prior_obs, prior_claims, pending, clocks, at
        )
        pending = set(impact(prior_claims, review - completed.keys()))
        prior = previous
    review, rechecked, earliest = reassessment(work, reg, prior, obs, claims, pending, clocks, at)
    missing = claims.keys() - {r["claim"] for r in p["ledger"]}
    ungrounded = ungrounded_claims(claims)
    affected = impact(
        claims, changed | disputed | future | missing | set(ungrounded)
        | (review - rechecked.keys())
    )
    complete = bool(
        obs and claims and p["standing"] != "draft" and not p["gaps"] and not affected
    )
    return dict(
        fields=seen,
        guidance=readback_help(seen),
        ungrounded=ungrounded,
        reopen=affected,
        unaffected=sorted(claims.keys() - set(affected)),
        reconsider=sorted(review),
        reassessFrom={k: earliest.get(k, 0) for k in sorted(review)},
        rechecked=sorted(rechecked),
        complete=complete,
        peerReliance="withheld" if p["peers"] else None,
        readings=[
            dict(
                id=k,
                statement=c["statement"],
                rival=c["alternative"],
                reasoning=c["reasoning"],
                depends=c["depends"],
                contrary=c["contrary"],
                evidence=c["evidence"],
                uncertainty=c["uncertainty"],
            )
            for k, c in claims.items()
        ],
        weakest=p["weakest"],
        gaps=p["gaps"],
    )


def decision_subject(work, register):
    """Bind the judgment to the work and the evidence submitted to the human.

    Authority to execute is evaluated independently at use. The decision
    cannot include its own digest. Keep its act, actor and time in scope.
    """
    ethics = register["ethics"]
    decision = ethics["decision"]
    context = {k: v for k, v in ethics.items() if k not in ("decision", "mandates")}
    mandate = index(ethics["mandates"]).get(decision["mandate"])
    judgment = {k: v for k, v in decision.items() if k != "subjectDigest"}
    return hash_of(dict(work=subject(work), context=context, mandate=mandate,
                        judgment=judgment, parent=register["parentRegister"],
                        rechecked=register["rechecked"]))


def constitution(work, register, previous, at, prior_review=0):
    e = register["ethics"] if register else None
    if not e:
        require(not previous or previous["ethics"] is None, "lost prior duties")
        return {"assessed": False, "permission": None, "mayLaunch": False}
    if previous and previous["ethics"]:
        old = previous["ethics"]
        for field in ("history", "deliveries", "disclosures", "petitions", "impacts"):
            require(e[field][: len(old[field])] == old[field], "lost history " + field)
    # Preserve every earlier exposure. A later contradiction reopens the
    # inference without making a past disclosure disappear.
    possible = {}
    rows = index(e["history"])
    petitioners, unresolved = set(), set()
    bearers = defaultdict(set)
    latest = max(
        [prior_review] + [item["at"] for item in register["rechecked"]]
        + [r["trigger"] for r in rows.values()]
        + [r["observed"] for r in e["deliveries"]]
        + [r["at"] for r in e["disclosures"]]
    )
    for request in e["petitions"]:
        if isinstance(request, str):
            petitioners.add(request)
            unresolved.add(request)
            continue
        person = request["person"]
        petitioners.add(person)
        duty = rows.get(request["event"])
        require(request["at"] <= at, "unavailable petition")
        latest = max(latest, request["at"])
        if not (duty and duty["person"] == person
                and duty["obligor"] == request["obligor"]
                and duty["trigger"] <= request["at"]):
            unresolved.add(person)
        else:
            bearers[person].add(duty["obligor"])
    unassigned = sorted(unresolved)
    affected = set(work["purpose"]["affected"] + e["impacts"]) | petitioners
    conflict = False
    earlier = -1
    for r in e["disclosures"]:
        require(earlier <= r["at"] <= at, "unavailable or unordered history")
        earlier = r["at"]
        key = (r["reader"], r["subject"])
        possible.setdefault(key, set(r["candidates"])).intersection_update(
            r["candidates"]
        )
        if len(possible[key]) == 1:
            affected.update(possible[key])
        if not possible[key]:
            conflict = True
    mandates = index(e["mandates"])

    def grant(m, actor, action, when):
        return bool(
            m
            and m["actor"] == actor
            and m["action"] == action
            and m["act"] == e["act"]
            and live(m, when)
        )

    d = e["decision"]
    actor = d["actor"] if d else None
    m = mandates.get(d["mandate"]) if d else None
    mandate = bool(
        d and grant(m, actor, "decide", d["at"]) and grant(m, actor, "decide", at)
    )
    # This decision names the complete submitted instance. A prospective
    # rule would have a different subject from a decision on these facts.
    instance = work["payload"] if work["profile"] == "worldmodel" else None
    bound = bool(
        d
        and latest <= d["at"] <= at
        and (not instance or (
            all(o["known"] <= d["at"] for o in instance["observations"])
            and all(row["position"] <= d["at"] for row in instance["ledger"])
        ))
        and d["question"] == e["question"]
        and d["subjectDigest"] == decision_subject(work, register)
        and d["act"] == e["act"]
    )
    human = bool(
        d
        and d["kind"] == "human"
        and actor
        not in (
            e["proposer"],
            e["executor"],
            work["scope"]["author"],
            register["issuer"],
        )
    )
    human_row = admit("f-h", mandate, human=human, decision=bound)
    adjudicated = lookup(RULES["reserved"], human, mandate, human_row, bound)
    approved = bool(adjudicated and d["result"] == "satisfied")
    effect = any(grant(row, e["executor"], "execute", at) for row in mandates.values())
    against = {
        actor,
        work["scope"]["author"],
        e["executor"],
        e["proposer"],
        register["issuer"],
    }
    # Exclude every disputed party for this beneficiary. An unrelated
    # duty alone does not make its bearer a party to this dispute.
    rights = {}
    for person in sorted(affected):
        exclusions = against | {person} | bearers[person]
        witness = any(
            r["person"] == person
            and r["finish"] <= r["deadline"]
            and r["examiner"] not in exclusions
            and r["controller"] not in exclusions
            and r["examiner"] != r["controller"]
            for r in e["paths"]
        )
        unbound = person in unassigned
        rights[person] = verdict(
            witness=witness and not unbound,
            complete=e["searchComplete"] and not (unbound and witness),
        )
    population = verdict(
        witness=bool(affected and e["populationComplete"] and not conflict)
    )
    index(e["deliveries"], "receipt")
    receipts = defaultdict(list)
    for delivery in e["deliveries"]:
        event = rows.get(delivery["event"])
        require(
            event
            and event["person"] == delivery["person"]
            and event["basis"] == delivery["basis"]
            and event["trigger"] <= delivery["observed"] <= at,
            "delivery outside duty",
        )
        receipts[event["id"]].append(delivery["observed"])
    require(
        {d["person"] for d in rows.values()} <= affected, "duty omitted from population"
    )
    duties = []
    for key, event in rows.items():
        require(
            event["trigger"] <= at and event["due"] >= event["trigger"],
            "invalid duty clock",
        )
        times = receipts[key]
        delivered = bool(times and min(times) <= event["due"])
        closed = e["deliveryComplete"] and at >= event["due"]
        duties.append(
            dict(
                event,
                result=verdict(witness=delivered, complete=closed),
                delivered=min(times, default=None),
            )
        )
    protections = (
        not unassigned
        and all(r == "satisfied" for r in rights.values())
        and all(r["result"] == "satisfied" for r in duties)
    )
    allowed = lookup(
        RULES["permissible"],
        e["objective"] == "satisfied",
        e["means"] == "satisfied",
        population == "satisfied",
        protections,
        approved,
        effect,
    )
    return dict(
        assessed=True,
        question=e["question"],
        unassigned=unassigned,
        affected=sorted(affected),
        conflict=conflict,
        population=population,
        remedies=rights,
        duties=duties,
        objective=e["objective"],
        means=e["means"],
        reservedDecision=d["result"] if adjudicated else None,
        executionGrant=effect,
        nextHuman=None
        if adjudicated
        else "Request the authorised human decision with reasons, alternatives and consequences.",
        permission=allowed,
        mayLaunch=False,
    )


GUIDANCE = {
    "discover": (
        "Record the beneficiary, scope, outcome, limits and a defeater.",
        "Change the question and check whether the same evidence still answers it.",
    ),
    "observe": (
        "Return a typed source field, its revision, access, observer and times.",
        "Remove the field, revoke access or change just its Boolean value.",
    ),
    "interpret": (
        "Give a claim, a rival reading, their grounds and uncertainty.",
        "Keep the value fixed and reverse the intended meaning.",
    ),
    "construct": (
        "Return the versioned model, qualified ledger and eight surfaces for each entity.",
        "Try an unqualified proposal or a peer with a substituted revision.",
    ),
    "challenge": (
        "Name the weakest assumption and the counterevidence.",
        "Withhold the strongest source and determine which conclusions survive.",
    ),
    "assure": (
        "A separate assessor must reproduce the answer and limits using the evidence.",
        "Remove a required assessment or substitute the original author.",
    ),
    "maintain": (
        "Record changes, supersession, affected claims and the re-entry question.",
        "Recalculate from scratch after changing a premise.",
    ),
    "intent": (
        "Record an observable outcome.",
        "A green check leaves the user's need unmet.",
    ),
    "product": (
        "Identify product, owner and exclusions.",
        "Change the selected product without changing the output.",
    ),
    "requirements": (
        "Name the obligations and their failure cases.",
        "Omit an outward requirement.",
    ),
    "design": (
        "Trace each obligation to a bounded implementation.",
        "Change the performer without a matching grant.",
    ),
    "tests": (
        "Return reproducible positive and adverse controls.",
        "Disable a check and show a plausible wrong result.",
    ),
    "code": (
        "Deliver exact implementation and evidence locators with limitations.",
        "Repeat on a fresh installation.",
    ),
}


# Each receipt points into the subject it attests. Evidence that two
# descriptions mean the same thing still comes from the assigned actor.
EVIDENCE = {
    "worldmodel": {
        "discover": "/purpose/question", "observe": "/payload/observations",
        "interpret": "/payload/claims", "construct": "/payload/entities",
        "challenge": "/payload/challenge", "assure": "/payload/ledger",
        "maintain": "/payload/maintenance",
    },
    "sdlc": {
        "intent": "/payload/outcome", "product": "/payload/product",
        "requirements": "/payload/requirements", "design": "/payload/design",
        "tests": "/payload/controls", "code": "/payload/implementation",
        "assure": "/purpose/defeater",
    },
}


def guide(profile, stage):
    name = stage["stage"]
    result, adverse = GUIDANCE[name]
    return dict(
        stage,
        memberURI=BASIS + "standards/" + stage["member"],
        expected=result,
        disprove=adverse,
        methodDigest=MEMBERS[stage["member"]],
        returnTo="returns[] with matching assignment and parent receipt digests",
        evidenceAt=[EVIDENCE[profile][name]],
        challenge="Return your reasons and contrary evidence. Record a gap if unable. Route reserved choices to the human mandate holder.",
    )


def stages(work, register, model, at):
    """Check assignments, artifacts and the entire parent chain.

    With model=None, a world model is checked for receipts only. This
    supports claim-level reassessment during replay. Only the full pass
    with measured evidence can return a handover or permission.
    """
    profile = RULES[work["profile"]]
    order = profile["stages"]
    known = index(order, "stage")
    rows = index(work["returns"], "stage")
    assignments = register["assignments"] if register else []
    by_stage = index(assignments, "stage")
    index(assignments)
    require((rows.keys() | by_stage.keys()) <= known.keys(), "foreign stage")
    digest = subject(work)
    author = work["scope"]["author"]
    actors = {author}
    for a in assignments:
        if not known[a["stage"]]["independent"]:
            actors.update([a["producer"], a["controller"]])
    checks = {}
    accepted = {}
    for stage in order:
        key = stage["stage"]
        parents = stage["needs"]
        row = rows.get(key)
        a = by_stage.get(key)
        eligible = all(k in accepted for k in parents)
        independent = bool(
            a
            and (
                not stage["independent"]
                or (
                    a["independence"]
                    and a["controller"] != register["issuer"]
                    and a["controller"] not in actors
                    and a["producer"] not in actors
                    and a["producer"] != register["issuer"]
                )
            )
        )
        granted = bool(
            register
            and live(register, at)
            and a
            and live(a, at)
            and a["predicate"] == stage["question"]
            and a["producer"] != register["issuer"]
        )
        assigned = admit("f-p", granted, proposal=True)
        bound = bool(
            row
            and a
            and row["assignment"] == a["id"]
            and row["producer"] == a["producer"]
            and row["predicate"] == a["predicate"]
            and row["subjectDigest"] == digest
            and eligible
            and row["parents"] == {k: accepted[k] for k in parents}
        )
        endorsed = bool(row and a and a["endorsement"] == hash_of(row))
        result = row["result"] if row else None
        artifact = bool(row and result == "satisfied" and row["artifact"] == "/payload")
        if row:
            for locator in row["evidence"]:
                require(
                    locator.split("/", 2)[:2]
                    in (["", "payload"], ["", "purpose"], ["", "scope"]),
                    "outside evidence " + locator,
                )
                try:
                    require(
                        pointer(work, locator) is not None,
                        "unresolved evidence " + locator,
                    )
                except (KeyError, IndexError, ValueError):
                    raise Invalid("unresolved evidence " + locator) from None
            target = EVIDENCE[work["profile"]][key]
            artifact &= (target in row["evidence"] and all(x.count("/") >= 2 for x in row["evidence"])
                         and row["counterexample"].strip() != GUIDANCE[key][1])
        p = work["payload"]
        if work["profile"] == "worldmodel":
            if key == "observe" and model is not None:
                artifact &= bool(model["fields"]) and all(
                    x == "matched" for x in model["fields"].values()
                )
            if key == "interpret":
                artifact &= bool(p["claims"]) and (model is None or not model["reopen"])
            if key in ("construct", "challenge", "assure", "maintain"):
                artifact &= model is None or model["complete"]
            if key == "challenge":
                trial = p["challenge"]
                if not trial or trial["without"] not in index(p["observations"]):
                    artifact = False
                else:
                    affected = impact(index(p["claims"]), [trial["without"]])
                    artifact &= bool(affected) and sorted(trial["affected"]) == affected
            if key == "maintain":
                plan = p["maintenance"]
                artifact &= bool(plan and plan["revisit"] in index(p["claims"]))
                if work["scope"]["predecessor"] is not None:
                    artifact &= bool(p["changes"])
            if key == "assure" and a:
                artifact &= all(
                    entry["assessor"] == a["producer"] for entry in p["ledger"]
                )
        else:
            fields = {
                "intent": "outcome",
                "product": "product",
                "requirements": "requirements",
                "design": "design",
                "tests": "controls",
                "code": "implementation",
            }
            if key in fields:
                artifact &= bool(p[fields[key]])
            if key == "assure":
                artifact &= not p["gaps"]
        if not parents:
            purpose = work["purpose"]
            artifact &= all(bool(v) for v in purpose.values())
        if lookup(
            RULES["usable"], assigned, bound, endorsed, independent, artifact, eligible
        ):
            accepted[key] = hash_of(row)
            continue
        reasons = [
            reason
            for test, reason in [
                (eligible, "prerequisite"),
                (assigned, "assignment or grant"),
                (independent, "independence"),
                (bool(row), "return"),
                (bound, "subject, producer or parents"),
                (endorsed, "attestation"),
                (artifact, "result or required evidence"),
            ]
            if not test
        ]
        checks[key] = dict(
            reasons=reasons,
            result=result,
            canPresent=lookup(
                RULES["ready"], not row, eligible, independent and assigned
            ),
        )
    next_stage = guide(work["profile"], known[next(iter(checks))]) if checks else None
    return dict(accepted=accepted, held=checks, next=next_stage)


def compare_prior(work, reg, prior):
    if prior is None:
        require(
            work["scope"]["predecessor"] is None
            and (not reg or reg["parentRegister"] is None),
            "previous handover required",
        )
        return None, None
    require(
        isinstance(prior, dict) and set(prior) == {"work", "authority"} and reg,
        "previous register required",
    )
    old, prev = prior["work"], prior["authority"]
    validate(old, "exchange")
    validate(prev, "authority")
    require(
        work["scope"]["predecessor"] == hash_of(old)
        and reg["parentRegister"] == hash_of(prev)
        and prev["subjectDigest"] == subject(old),
        "previous binding mismatch",
    )
    require(
        work["profile"] == old["profile"]
        and all(
            work["scope"][k] == old["scope"][k] for k in ("owner", "context", "subject")
        )
        and work["scope"]["revision"] != old["scope"]["revision"],
        "invalid lineage",
    )
    return old, prev


def ancestry(work, reg, prior):
    """Verify both digest chains. History is oldest first, before the immediate pair."""
    if prior is None:
        old, prev = compare_prior(work, reg, prior)
        return [(old, prev)] if old else []
    require(isinstance(prior, dict), "previous register required")
    chain = prior.get("history", [])
    require(isinstance(chain, list), "invalid prior history")
    pair = {k: v for k, v in prior.items() if k != "history"}
    lineage = []
    for entry in [pair, *reversed(chain)]:
        require(isinstance(entry, dict), "invalid prior pair")
        old, prev = compare_prior(work, reg, entry)
        require(old["scope"]["basis"] == BASIS, "foreign prior basis")
        require(prev["issuer"] != old["scope"]["author"], "self-issued prior register")
        lineage.append((old, prev))
        work, reg = old, prev
    compare_prior(work, reg, None)
    lineage.reverse()
    return lineage


def assess(work, root, at, reader, reg=None, pin=None, prior=None, peers=()):
    validate(work, "exchange")
    require(type(at) is int and at >= 0, "invalid assessment time")
    require(isinstance(reader, str) and reader.strip(), "missing reader")
    require(work["scope"]["basis"] == BASIS, "foreign basis")
    grants = set()
    if reg is not None:
        validate(reg, "authority")
        require(pin and pin == hash_of(reg), "unverified authority register")
        require(reg["subjectDigest"] == subject(work), "work changed since attestation")
        require(live(reg, at), "inactive register")
        require(reg["issuer"] != work["scope"]["author"], "self-issued register")
        grants = {
            a["observation"]
            for a in reg["access"]
            if live(a, at) and a["reader"] == reader
        }
    lineage = ancestry(work, reg, prior)
    previous = None
    prior_review = 0
    for old, authority in lineage:
        require(old["scope"]["basis"] == BASIS, "foreign prior basis")
        constitution(old, authority, previous, at, prior_review)
        prior_review = max([prior_review] + [item["at"] for item in authority["rechecked"]])
        previous = authority
    peer_index = {}
    for peer in peers:
        validate(peer, "exchange")
        require(
            peer["profile"] == "worldmodel" and peer["scope"]["basis"] == BASIS,
            "incompatible peer",
        )
        peer_index[hash_of(peer)] = peer
    # Validate each supplied peer once. External attestations are not imported.
    for peer in peer_index.values():
        check_shape(peer, peer_index)
    model = None
    if work["profile"] == "worldmodel":
        require(Path(root).is_dir(), "source root must be a directory")
        model = examine(
            work, lineage, peer_index, Path(root).resolve(strict=True), grants, at, reg
        )
    progress = stages(work, reg, model, at)
    ethics = constitution(work, reg, previous, at, prior_review)
    verified = not progress["held"]
    if ethics["assessed"]:
        ethics["permission"] = lookup(
            RULES["allowUse"],
            verified,
            model is None or work["payload"]["reading"] == "instantiated",
            ethics["permission"],
        )
    return dict(
        standing="assessed_handover" if verified else "withheld",
        scope=work["scope"],
        purpose=work["purpose"],
        profile=work["profile"],
        inspectedAt=at,
        reader=reader,
        authorityDigest=pin,
        subjectDigest=subject(work),
        structure="satisfied",
        assessment=progress,
        measured=model,
        constitutional=ethics,
        mayLaunch=False,
    )


def start(profile, owner, context, subject_id, revision, author, question=None):
    scope = dict(
        owner=owner,
        context=context,
        subject=subject_id,
        revision=revision,
        author=author,
        predecessor=None,
        basis=BASIS,
    )
    purpose = dict(
        question=question,
        beneficiary=None,
        affected=[],
        outcome=None,
        limits=[],
        defeater=None,
    )
    if profile == "worldmodel":
        payload = dict(
            standing="draft",
            reading="instantiated",
            baseline=None,
            assumptions=[],
            roots=[],
            entities=[],
            observations=[],
            claims=[],
            ledger=[],
            links=[],
            peers=[],
            weakest=None,
            challenge=None,
            maintenance=None,
            gaps=["Document scope, observation and rival interpretations."],
            changes=[],
        )
    else:
        payload = dict(
            outcome=None,
            product=None,
            requirements=[],
            design=[],
            controls=[],
            implementation=[],
            gaps=["Return implementation and controls."],
        )
    result = dict(
        format="stdo.guided/2",
        profile=profile,
        scope=scope,
        purpose=purpose,
        payload=payload,
        returns=[],
    )
    validate(result, "exchange")
    return result


def verify_members():
    standards = HERE.parents[2]
    if standards.name != "standards":
        return "development"
    for profile in ("worldmodel", "sdlc"):
        for stage in RULES[profile]["stages"]:
            name = stage["member"]
            raw = (standards / name).read_bytes()
            require(
                sha256(raw).hexdigest() == MEMBERS[name],
                "changed Method member " + name,
            )
            require(
                any(
                    line.lstrip("# ") == stage["section"]
                    for line in raw.decode().splitlines()
                    if line.startswith("#")
                ),
                "unresolved Method section " + stage["section"],
            )
    return "installed"


def cli():
    parser = argparse.ArgumentParser(description=__doc__)
    ops = parser.add_subparsers(dest="action", required=True)
    for name in ("new", "profile"):
        op = ops.add_parser(name)
        op.add_argument("profile", choices=("worldmodel", "sdlc"))
        if name == "new":
            for field in (
                "owner",
                "author",
                "context",
                "subject",
                "revision",
                "question",
            ):
                op.add_argument("--" + field, required=field != "question")
    inspect = ops.add_parser("inspect")
    inspect.add_argument("work")
    inspect.add_argument("--root", required=True, type=Path)
    inspect.add_argument("--at", required=True, type=int)
    inspect.add_argument("--reader", required=True)
    for arg in ("authority", "pin", "previous"):
        inspect.add_argument("--" + arg)
    inspect.add_argument("--peer", action="append", default=[])
    args = parser.parse_args()
    mode = verify_members()
    if args.action == "new":
        return start(
            args.profile,
            args.owner,
            args.context,
            args.subject,
            args.revision,
            args.author,
            args.question,
        ), 0
    if args.action == "profile":
        profile = RULES[args.profile]
        return dict(
            name=profile["name"],
            basis=BASIS,
            binding=IMPLEMENTATION,
            mode=mode,
            version=profile["version"],
            procedure=[guide(args.profile, stage) for stage in profile["stages"]],
            mayLaunch=False,
        ), 0
    require(
        bool(args.authority) == bool(args.pin),
        "supply the authority register and its independent pin together",
    )
    result = assess(
        load(args.work),
        args.root,
        args.at,
        args.reader,
        load(args.authority) if args.authority else None,
        args.pin,
        load(args.previous) if args.previous else None,
        map(load, args.peer),
    )
    result["mode"] = mode
    return result, int(result["standing"] != "assessed_handover")


if __name__ == "__main__":
    try:
        report, code = cli()
        print(encode(report).decode())
    except (OSError, ValueError, RecursionError) as exc:
        print(
            json.dumps(
                rejection(exc)
            )
        )
        code = 2
    sys.exit(code)
