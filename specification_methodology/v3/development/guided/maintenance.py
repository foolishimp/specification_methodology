"""Replay a bounded portfolio observation on the owner's record.

The host selects the current, complete, authorised record independently.
Only reviewed inputs can count. No clock, appointment, authority, expenditure
or carrier is created by this reader.
"""

from collections import defaultdict, deque
from itertools import combinations
from builder import Invalid, hash_of, require


def number(n, label, minimum=0):
    require(type(n) is int and n >= minimum, "invalid " + label)
    return n


def words(row, *keys):
    for key in keys:
        require(isinstance(row.get(key), str) and row[key].strip(), "missing " + key)


def indexed(items, key="id"):
    require(isinstance(items, list), "expected records")
    out = {}
    for item in items:
        words(item, key)
        require(item[key] not in out, "duplicate " + key)
        out[item[key]] = item
    return out


def population(policy, read, now, tests, hold):
    """Inventory includes disconnected peers. Each path has its own qualified visit."""
    inventory = read(policy["inventory"])
    limit = number(policy["visits"], "visit bound", 1)
    require(
        isinstance(inventory, list) and 0 < len(inventory) <= limit,
        "empty inventory or exhausted visit bound",
    )
    views = indexed(inventory)
    require(
        set(views) == set(policy["population"])
        and len(views) == len(policy["population"]),
        "scope and inventory differ",
    )
    models, dependencies, duties, owners, visits = {}, {}, {}, set(), set()
    owners.add(policy["owner"])
    for key, context in views.items():
        words(context, "purpose", "actor", "rights", "path", "group", "source")
        require(number(context["known"], "decision time") <= now, "future decision")
        model = read(context["source"])
        words(model, "subject", "owner", "revision", "evidence", "coverage", "dissent")
        owners.update((model["owner"], context["actor"]))
        identity = hash_of(
            [
                model["subject"],
                model["revision"],
                context["purpose"],
                context["actor"],
                context["rights"],
                context["known"],
                context["path"],
            ]
        )
        require(identity not in visits, "repeated equivalent visit")
        visits.add(identity)
        models[key] = model
        require(
            isinstance(model["depends"], list)
            and len(model["depends"]) == len(set(model["depends"])),
            "invalid dependencies",
        )
        dependencies[key] = set(model["depends"])
        require(dependencies[key] <= views.keys(), "unresolved dependency")
        boundaries = model["boundaries"]
        require(
            isinstance(boundaries, list)
            and boundaries
            and set(boundaries) <= tests.keys()
            and len(set(boundaries)) == len(boundaries),
            "unresolved receiving model",
        )
        decisions = indexed(model["decisions"])
        require(decisions, "unexamined model")
        for name, decision in decisions.items():
            words(decision, "intent", "taxonomy", "rule", "behaviour")
            duties[(key, name)] = decision
    # A root with no prerequisites is grounded. For a cycle require a
    # separately evidenced premise at a break point. Still retain its edges.
    dependents = defaultdict(set)
    pending = {k: len(v) for k, v in dependencies.items()}
    for key, parents in dependencies.items():
        for parent in parents:
            dependents[parent].add(key)
    queue = deque(k for k, n in pending.items() if n == 0)
    for grounding in policy.get("grounding", []):
        words(grounding, "view", "witness", "reviewer")
        require(
            grounding["view"] in models
            and grounding["reviewer"] not in owners
            and grounding["model"] == hash_of(models[grounding["view"]]),
            "invalid grounding",
        )
        queue.append(grounding["view"])
    seen = set()
    while queue:
        key = queue.popleft()
        if key in seen:
            continue
        seen.add(key)
        for child in dependents[key]:
            pending[child] -= 1
            if pending[child] == 0:
                queue.append(child)
    if len(seen) < len(views):
        hold("unresolved cycle", sorted(views.keys() - seen))
    n = len(duties)
    require(
        n * (n - 1) // 2 <= number(policy["pairs"], "comparison bound"),
        "exhausted pair bound",
    )
    tests_needed = {(key, name) for key in models for name in models[key]["boundaries"]}
    # The owner designates stable visit and local decision IDs. Distinct
    # purposes, including two readings of one event, keep separate edges.
    pairs = {hash_of(pair): pair for pair in combinations(sorted(duties), 2)}
    matches = {}
    for ref, (left, right) in pairs.items():
        common = [
            k
            for k in ("intent", "taxonomy", "rule", "behaviour")
            if duties[left][k] == duties[right][k]
        ]
        if common:
            matches[ref] = common
    # A heartbeat changes the time available to stop, not the evidence.
    material = {
        **policy,
        "watch": {k: v for k, v in policy["watch"].items() if k != "by"},
    }
    scope = dict(
        inputs=hash_of([views, models, tests, material]),
        owners=sorted(owners),
        known=max(row["known"] for row in inventory),
        receiving=sorted(map(list, tests_needed)),
        decisions=sorted(map(list, duties)),
    )
    return dict(
        views=views,
        models=models,
        dependents=dependents,
        owners=owners,
        tests=tests_needed,
        pairs=pairs,
        matches=matches,
        scope=scope,
        basis=hash_of(scope),
    )


def previous_scope(scope, basis, maximum):
    """Reconstruct the scan-time obligations, including unchanged peers."""
    require(
        hash_of(scope) == basis and scope["owners"] and scope["receiving"],
        "unbound coverage",
    )
    keys = sorted(set(map(tuple, scope["decisions"])))
    require(
        keys
        and all(len(k) == 2 for k in keys)
        and len(keys) == len(scope["decisions"])
        and len(keys) * (len(keys) - 1) // 2 <= maximum,
        "unbounded historical comparison",
    )
    boundary = set(map(tuple, scope["receiving"]))
    models = {k[0] for k in keys}
    require(
        {k[0] for k in boundary} == models and len(boundary) == len(scope["receiving"]),
        "missing historical receiving tests",
    )
    return dict(
        pairs={hash_of(pair): pair for pair in combinations(keys, 2)},
        tests=boundary,
        owners=set(scope["owners"]),
        models=models,
    )


def check_scan(scan, portfolio, hold):
    """No pair omitted, including comparisons within a single model."""
    owners = portfolio["owners"]
    checks = {}
    for row in scan["receiving"]:
        key = row["view"], row["boundary"]
        require(
            key not in checks and key in portfolio["tests"], "invalid receiving check"
        )
        words(row, "comparison", "evidence", "reviewer", "preservation")
        require(row["reviewer"] not in owners, "dependent receiving assessment")
        if row["result"] != "satisfied":
            hold("receiving test unresolved", key)
        checks[key] = row
    results = indexed(scan["comparisons"], "pair")
    for ref, result in results.items():
        words(result, "reason", "evidence", "reviewer")
        require(
            ref in portfolio["pairs"] and result["reviewer"] not in owners,
            "invalid peer assessment",
        )
        verdict = result["result"]
        require(
            verdict in {"distinct", "shared", "disputed", "reduced"},
            "missing disposition",
        )
        if verdict == "disputed":
            hold("disputed equivalence", ref)
        if verdict == "reduced":
            words(result, "removed", "exceptions", "independence", "authority")
            require(
                set(indexed(result["preserved"], "view")) == set(portfolio["models"]),
                "unverified consumer",
            )
            for evidence in result["preserved"]:
                words(evidence, "witness")
        if verdict in {"shared", "disputed"}:
            words(result, "finding")
    return (
        set(checks) == portfolio["tests"]
        and results.keys() == portfolio["pairs"].keys()
    )


def maintain(record, pin, at, reader, read, tests):
    """A failed or partial observation never moves the last successful deadline."""
    require(pin and pin == hash_of(record), "unverified owner record")
    p = record["policy"]
    words(
        p,
        "owner",
        "issuer",
        "scope",
        "version",
        "risk",
        "inventory",
        "trigger",
        "rationale",
    )
    require(
        reader in p["readers"] and isinstance(p["readers"], list),
        "reader outside mandate",
    )
    require(
        number(p["start"], "start") <= at < number(p["until"], "mandate end"),
        "inactive mandate",
    )
    interval = number(p["interval"], "maximum interval", 1)
    due = number(p["first"], "first due")
    require(p["start"] <= due <= p["start"] + interval, "first due outside interval")
    holds, alerts = [], []

    def hold(why, subject):
        holds.append(dict(reason=why, subject=subject))

    def missed(why, subject, when, instant):
        if instant >= when:
            alerts.append(
                dict(
                    owner=p["owner"],
                    reason=why,
                    subject=subject,
                    due=when,
                    overrun=instant - when,
                )
            )

    portfolio = population(p, read, at, tests, hold)
    basis = portfolio["basis"]
    return replay(
        record, portfolio, basis, tests, at, due, interval, holds, alerts, hold, missed
    )


def responses(item, observed, basis, owners, now, delay, limits, hold, missed):
    """Bind the original decision and later assessments to actual pair IDs.

    The first answer and its deadline survive new evidence on the carrier.
    A newly detected pair has the same policy window from *its* first sight.
    A repeat never refreshes that clock. Each review covers the cumulative set.
    """
    fid = item["id"]
    debt = item["status"] == "debt"
    subject = item["allowance"] if debt else item
    decision = number(item["decisionAt"], "response")
    require(item["first"] <= decision <= now, "future disposition")
    missed("late response", fid, item["due"], decision)
    previous, answered = set(), {}
    words(subject, "basis")
    latest = subject["basis"]
    for entry in [item, *item.get("reassessments", [])]:
        if entry is not item:
            words(entry, "assessor", "evidence", "basis")
            require(
                entry["assessor"] not in owners | {item["owner"]},
                "dependent reassessment",
            )
            if debt:
                words(entry, "policy")
                require(
                    entry.get("authority") == subject["authority"],
                    "unmandated reassessment",
                )
            when = number(entry["at"], "reassessment")
            require(decision <= when <= now, "reassessment order")
            latest, decision = entry["basis"], when
        coverage = entry.get("covers", [])
        require(
            isinstance(coverage, list)
            and len(set(coverage)) == len(coverage)
            and previous <= set(coverage),
            "lost pair coverage",
        )
        previous = set(coverage)
        for pair in coverage:
            if pair not in observed:
                hold("recover the affected comparisons", dict(id=fid, pair=pair))
                continue
            require(observed[pair] <= decision, "unobserved response")
            answered.setdefault(pair, decision)
    if observed and (latest != basis or previous != observed.keys()):
        hold("reassess allowance" if debt else "reassess disposition", fid)
    for pair, when in observed.items():
        deadline = item["due"] if when == item["first"] else when + delay
        key = dict(id=fid, pair=pair)
        if pair not in answered:
            limits.append(deadline)
            missed("response overdue", key, deadline, now)
        elif when != item["first"] or answered[pair] != item["decisionAt"]:
            missed("late response", key, deadline, answered[pair])


def replay(
    record, portfolio, basis, tests, now, due, interval, holds, alerts, hold, missed
):
    policy = record["policy"]
    owners = portfolio["owners"]
    roots = defaultdict(set)
    completed, current, last, earliest = None, False, policy["start"], {}
    recorded = {}
    delay = number(policy["response"], "response window", 1)
    for scan in record["scans"]:
        when = number(scan["at"], "review time")
        require(last <= when <= now, "review clock outside record")
        last = when
        words(scan, "basis", "receipt")
        require(type(scan["complete"]) is bool, "uncertain retention")
        current = False
        same = scan["basis"] == basis
        recorded, unresolved = {}, []
        try:
            scope = scan["scope"]
            require(hash_of(scope) == scan["basis"], "unbound scan-time scope")
            subject = (
                portfolio
                if same
                else previous_scope(scope, scan["basis"], policy["pairs"])
            )
            require(
                number(scope["known"], "observed") <= when, "review predates knowledge"
            )
            covered = check_scan(
                scan, subject, lambda why, key: unresolved.append((why, key))
            )
            for result in scan["comparisons"]:
                if result["result"] in ("shared", "disputed"):
                    pair, finding = result["pair"], result["finding"]
                    require(
                        earliest.setdefault(pair, (finding, when))[0] == finding,
                        "repeat match changed finding",
                    )
                    roots[finding].update(view for view, _ in subject["pairs"][pair])
            if same:
                recorded = indexed(scan["comparisons"], "pair")
            retained = hash_of(
                [scan["basis"], when, scan["receiving"], scan["comparisons"]]
            )
            if not scan["complete"] or not covered or scan.get("retained") != retained:
                continue
            current = same
        except (Invalid, KeyError, TypeError, ValueError, IndexError) as exc:
            hold("reconcile review evidence", [scan["receipt"], str(exc)[:180]])
            continue
        missed("late comparison", scan["receipt"], due, when)
        completed = dict(at=when, receipt=scan["receipt"], basis=scan["basis"])
        due = when + interval
    if not current:
        hold("require current, complete, retained comparisons", basis)
    else:
        for reason, ref in unresolved:
            hold(reason, ref)
    if now >= due:
        missed("review overdue", policy["scope"], due, now)
        hold("review overdue", policy["scope"])
    limits = [due, policy["until"]]
    if "changeDue" in record:
        change = number(record["changeDue"], "change trigger")
        limits.append(change)
        if now >= change:
            missed("trigger overdue", basis, change, now)
            hold("change requires review", change)
    findings = indexed(record["findings"])
    observations = defaultdict(dict)
    for pair, (fid, first) in earliest.items():
        observations[fid][pair] = first
        if fid not in findings:
            hold("recover finding", dict(id=fid, first=first, due=first + delay))
            missed("unretained finding", fid, first + delay, now)
        else:
            item = findings[fid]
            require(
                item["first"] <= first and item["due"] <= first + delay,
                "response clock restarted",
            )
    for fid, item in findings.items():
        words(item, "owner", "reason", "evidence", "status", "carrier")
        first = number(item["first"], "first observation")
        deadline = number(item["due"], "response due")
        require(
            first <= now and first <= deadline <= first + delay,
            "finding times outside window",
        )
        state = item["status"]
        require(
            state in {"open", "disputed", "violation", "optional", "resolved", "debt"},
            "unknown finding state",
        )
        if state in {"optional", "resolved"}:
            words(item, "assessor", "preservation")
            require(
                item["assessor"] not in owners | {item["owner"]}
                and item["obligationsMet"] is True,
                "verify obligations before disposition",
            )
        if state in {"violation", "disputed"}:
            hold("correct or resolve", fid)
        if state in {"open", "disputed", "violation"}:
            limits.append(deadline)
            if now >= deadline:
                missed("response overdue", fid, deadline, now)
                hold("response overdue", fid)
        else:
            responses(
                item, observations[fid], basis, owners, now, delay, limits, hold, missed
            )
    debt = exposure(
        record, portfolio, findings, basis, now, limits, hold, missed, roots
    )
    stop = number(policy["stop"], "containment time")
    earliest_stop = min(limits)
    watch = policy["watch"]
    words(watch, "owner", "evidence")
    next_watch = number(watch["by"], "next independent observation")
    if not (now < next_watch and next_watch + stop < earliest_stop):
        hold("timely detection and containment unestablished", earliest_stop)
        missed("monitor overdue", watch["owner"], next_watch, now)
    outstanding = False
    remedies = indexed(record.get("remedies", []))
    for event in alerts:
        if event["reason"].startswith("late "):
            event["historical"] = True
            event["id"] = hash_of(event)
            proof = remedies.get(event["id"])
            if proof:
                words(proof, "authority", "evidence", "assessor")
                require(
                    proof["authority"] == policy["issuer"]
                    and proof["assessor"] not in owners
                    and event["due"] + event["overrun"]
                    <= number(proof["at"], "remedy")
                    <= now,
                    "invalid breach remedy",
                )
                event["remedy"] = proof["evidence"]
            else:
                outstanding = True
                if event["reason"] == "late commitment":
                    hold(event["reason"], event["subject"])
        else:
            outstanding = True
    for item in holds:
        if not any(
            alert["reason"] == item["reason"] and alert["subject"] == item["subject"]
            for alert in alerts
        ):
            alerts.append(dict(owner=policy["owner"], **item))
    candidates = [
        dict(
            pair=k,
            members=v,
            shared=portfolio["matches"].get(k, []),
            reviewed=k in recorded,
        )
        for k, v in portfolio["pairs"].items()
    ]
    tasks = [
        dict(view=k, boundary=b, **tests[b]) for k, b in sorted(portfolio["tests"])
    ]
    return dict(
        standing="withheld" if holds else "checked",
        basis=basis,
        scope=portfolio["scope"],
        at=now,
        owner=policy["owner"],
        receiving=tasks,
        pairs=candidates,
        findings=sorted(findings),
        holds=holds,
        notify=alerts,
        lastComplete=completed,
        nextDue=due,
        recheckBefore=min(next_watch, earliest_stop - stop),
        exposure=debt,
        mayLaunch=False,
        releaseBlocked=bool(
            holds
            or debt["open"]
            or outstanding
            or any(f["status"] == "open" for f in findings.values())
        ),
    ), int(bool(holds))


def exposure(record, portfolio, findings, basis, now, limits, hold, missed, roots):
    """Reservations include uncertainty and costs incurred while stopping.
    Read all historical charges together. Never credit a renamed or closed case."""
    policy = record["policy"]
    cases = {k for k, row in findings.items() if row["status"] == "debt"}
    commitments = indexed(record["commitments"])
    if not cases and not commitments:
        return dict(open=[], total=0)
    budget = policy["budget"]
    words(budget, "unit", "policy", "authority", "mandate")
    require(budget["authority"] == policy["issuer"], "unmandated limit")
    # The owner retains all version decisions in order, including replaced
    # policies. No reset of charges, units or prior decision times on renewal.
    history = record["budgets"]
    require(history and history[-1] == budget, "missing budget decision")
    previous, versions = None, set()
    for decision in history:
        words(decision, "reason", "authority", "policy", "mandate", "unit")
        require(
            decision["authority"] == policy["issuer"]
            and decision["unit"] == budget["unit"],
            "unmandated policy or units changed",
        )
        effective = number(decision["effective"], "budget decision")
        require(
            effective <= now
            and effective < number(decision["until"], "finite budget horizon"),
            "future or empty budget",
        )
        number(decision["limit"], "exposure limit", 1)
        number(decision["stopping"], "stopping exposure")
        if previous:
            require(effective > previous["effective"], "decision order")
            if decision["policy"] == previous["policy"]:
                require(
                    decision["until"] <= previous["until"]
                    and decision["limit"] <= previous["limit"]
                    and decision["stopping"] >= previous["stopping"],
                    "renewal increases limits",
                )
            else:
                require(
                    decision["policy"] not in versions
                    and decision["replaces"] == hash_of(previous),
                    "unbound revision",
                )
                words(decision, "priorExposure", "remedy")
        previous = decision
        versions.add(decision["policy"])

    def policy_at(when):
        return next((p for p in reversed(history) if p["effective"] <= when), None)

    maximum = number(budget["limit"], "exposure bound", 1)
    horizon = number(budget["until"], "finite horizon")
    require(policy["start"] < horizon <= policy["until"], "horizon outside mandate")
    total, reserved = 0, set()
    for charge in commitments.values():
        words(charge, "finding", "evidence", "state")
        when = number(charge["at"], "commitment time")
        require(
            when <= now
            and charge["finding"] in findings
            and charge["unit"] == budget["unit"],
            "unreconciled exposure",
        )
        if charge["finding"] in cases:
            allowance = findings[charge["finding"]]["allowance"]
            require(
                when >= allowance["first"] and when >= history[0]["effective"],
                "charge predates allowance",
            )
        require(
            charge["state"] in {"reserved", "spent", "uncertain"}, "unaccounted charge"
        )
        # A successor policy cannot authorise a charge in a prior gap.
        # Even a remedied breach continues to count against exposure.
        at_charge = policy_at(when)
        require(at_charge is not None, "charge predates budget")
        missed("late commitment", charge["id"], at_charge["until"], when)
        total += number(charge["units"], "charge", 1)
        if charge["state"] == "uncertain":
            hold("reconcile uncertain effect", charge["id"])
        if charge["state"] == "reserved":
            require(charge["finding"] in cases, "orphan reservation")
            reserved.add(charge["finding"])
    if cases:
        total += number(budget["stopping"], "stop exposure")
        limits.append(horizon)
        if total >= maximum or now >= horizon:
            hold("exhausted allowance", total)
            missed("debt horizon", budget["authority"], horizon, now)
    if total > maximum:
        hold("cumulative exposure breached", total)
    for fid in sorted(cases):
        finding = findings[fid]
        debt = finding["allowance"]
        words(
            debt,
            "authority",
            "benefit",
            "risk",
            "uncertainty",
            "containment",
            "repair",
            "delay",
            "inaction",
            "stop",
            "assessor",
            "policy",
        )
        require(
            debt["authority"] == budget["authority"]
            and debt["policy"] in versions
            and debt["assessor"] not in portfolio["owners"] | {finding["owner"]},
            "invalid debt decision",
        )
        start, review, until = [
            number(debt[k], k) for k in ("first", "review", "until")
        ]
        require(
            finding["first"] <= start <= finding["decisionAt"] <= now
            and start < review <= until,
            "invalid allowance window",
        )
        # Preserve the allowance, deadlines, charges and first response. A
        # later approval can address a new basis or policy inside these bounds.
        approval = debt
        approved_at = finding["decisionAt"]
        for entry in [debt, *finding.get("reassessments", [])]:
            approval = entry
            if entry is not debt:
                approved_at = entry["at"]
            active = policy_at(approved_at)
            require(
                active
                and approval["policy"] == active["policy"]
                and approved_at < active["until"],
                "invalid policy at decision",
            )
            if entry is debt:
                require(until <= active["until"], "invalid allowance window")
        # The current horizon is enforced for all cases above. A shorter
        # horizon can only narrow the valid interval of this original grant.
        if approved_at < budget["effective"]:
            hold("reassess revised budget", fid)
        limits.extend([review, until])
        missed("debt review", fid, review, now)
        missed("debt expiry", fid, until, now)
        if (
            now >= review
            or now >= until
            or approval["basis"] != basis
            or fid not in reserved
        ):
            hold("reassess allowance", fid)
        if (
            debt["class"] != "local-cleanup"
            or debt["reversible"] is not True
            or debt["contained"] is not True
            or debt["excluded"] != []
            or debt["obligationsPreserved"] is not True
        ):
            hold("barred debt or lost containment", fid)
        related = roots[fid]
        if not related or not related <= portfolio["models"].keys():
            hold("recover the affected comparisons", fid)
            continue
        seen, queue = set(), deque(related)
        while queue:
            key = queue.popleft()
            if key not in seen:
                seen.add(key)
                queue.extend(portfolio["dependents"][key])
        checks = indexed(debt["consumers"], "view")
        for row in checks.values():
            words(row, "evidence")
        if set(checks) != seen or any(
            portfolio["models"][k]["owner"] != finding["owner"] for k in seen
        ):
            hold("outside verified owner boundary", fid)
    return dict(
        open=sorted(cases),
        total=total,
        limit=maximum,
        unit=budget["unit"],
        horizon=horizon,
    )
