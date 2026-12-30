"""Synthetic fixtures only. These test doubles cannot issue authority for a real use."""

import sys
from pathlib import Path
import json
from hashlib import sha256

sys.path.insert(0, str(Path(__file__).resolve().parent))
import builder as b
from formats import ASPECTS

HERE = Path(__file__).resolve().parent
DATA = HERE / "example"
NOW = 420
LIFE = dict(start=300, until=500)
READER = "reader"


def save(path, item):
    path.write_text(json.dumps(item, ensure_ascii=False, indent=2) + "\n")


def observation(name, source, selector, value, known):
    return dict(
        id=name,
        subject="inbox",
        source=source,
        revision=sha256((DATA / source).read_bytes()).hexdigest(),
        pointer=selector,
        value=value,
        observer="receiver",
        asOf=known,
        known=known,
        authority="Simulated receiver trace under a local read grant",
    )


def claim(key, text, evidence, why, rival, parents=()):
    return dict(
        id=key,
        subject="inbox",
        kind="inferred" if parents else "observed",
        statement=text,
        evidence=list(evidence),
        depends=list(parents),
        contrary=[],
        alternative=rival,
        reasoning=why,
        uncertainty="Limited to the simulated receiver",
        standing="qualified",
        decider="reviewer",
    )


def ledger(c, position=300, surfaces=()):
    return dict(
        id="entry-" + c["id"],
        claim=c["id"],
        assessor="reviewer",
        surfaces=list(surfaces),
        assessment=c["reasoning"],
        position=position,
    )


def model():
    w = b.start(
        "worldmodel",
        "demo",
        "handover",
        "receiver-close",
        "r1",
        "author",
        "Could the receiver justify a hold at 300?",
    )
    w["purpose"].update(
        beneficiary="receiver",
        affected=["claimant"],
        outcome="Explain the decision as known at close.",
        limits=["One simulated inbox. No sanction."],
        defeater="Missing coverage or a receipt visible at close.",
    )
    obs = [
        observation("coverage", "coverage.json", "/complete", True, 300),
        observation("receipt", "receipt.json", "/receipt", None, 300),
        observation("service", "schedule.json", "/service", 360, 300),
        observation("later", "late.json", "/receipt", 360, 420),
    ]
    claims = [
        claim(
            "covered",
            "The declared inbox is complete at 300.",
            ["coverage"],
            "The selected input asserts coverage.",
            "The declaration may omit a channel.",
        ),
        claim(
            "hold",
            "Held at close under the simulated receipt rule.",
            ["receipt"],
            "Complete coverage and no visible receipt suffice for this rule.",
            "A receipt in an uncovered channel would leave the decision unknown.",
            ["covered"],
        ),
        claim(
            "schedule",
            "Service is scheduled for 360.",
            ["service"],
            "The schedule records the service position.",
            "Scheduled does not establish delivery.",
        ),
        claim(
            "late",
            "At 420 the receiver sees a receipt dated 360.",
            ["later"],
            "This reading entered the record after close.",
            "The recording time may differ from the arrival time.",
        ),
    ]
    details = {
        "identity": ("covered", "Receiver inbox for the original case at close."),
        "boundary": ("covered", "Only the declared channel and interval."),
        "authority": (
            "hold",
            "Receiver may interpret this simulated hold. Consequences are reserved.",
        ),
        "state": (
            "hold",
            "No receipt visible at close. Later delivery is a separate observation.",
        ),
        "evidence": ("hold", "Null receipt, conditional on complete coverage at 300."),
        "treatment": (
            "hold",
            "Retain the earlier position when a receipt arrives later.",
        ),
        "covariance": (
            "schedule",
            "Change delivery timing separately from the scheduled position.",
        ),
        "ambiguity": ("covered", "Missing coverage changes absence to uncertainty."),
    }
    inbox = dict(
        id="inbox",
        kind="operation",
        boundary="Receiver's inbox at the cut",
        discrimination="An earlier sender action does not establish receipt.",
        state="Held at 300",
        transition="A later receipt opens a new question.",
        surfaces={
            k: dict(status="value", entry="entry-" + ref, detail=detail)
            for k, (ref, detail) in details.items()
        },
    )
    entries = [
        ledger(
            c,
            420 if c["id"] == "late" else 300,
            [s for s in ASPECTS if details[s][0] == c["id"]],
        )
        for c in claims
    ]
    w["payload"].update(
        standing="proposed",
        roots=["inbox"],
        entities=[inbox],
        observations=obs,
        claims=claims,
        ledger=entries,
        gaps=[],
        weakest="The receiver's coverage declaration is accurate.",
        challenge=dict(without="coverage", affected=["covered", "hold"],
                       conclusion="Removing coverage defeats absence, even with a missing receipt."),
        maintenance=dict(trigger="A channel is added", revisit="covered",
                         retained="Keep the time of the late receipt."),
    )
    return w


def software():
    w = b.start(
        "sdlc",
        "demo",
        "handover",
        "display-only",
        "r1",
        "author",
        "Can a reader see missing coverage?",
    )
    w["purpose"].update(
        beneficiary="reader",
        affected=["claimant"],
        outcome="Show unknown.",
        limits=["Display only"],
        defeater="An uncovered inbox is labelled held.",
    )
    w["payload"].update(
        outcome="Render uncertainty.",
        product=dict(boundary="Read-only display", exclusions=["Changing receiver state"]),
        requirements=["Distinguish incomplete."],
        design=["Bind the status label to coverage."],
        controls=["Remove coverage."],
        implementation=["Simulated renderer fixture."],
        gaps=[],
    )
    return w


def ethics(w, positive=False):
    question = "May the demo owner impose a consequence on this decision?"
    act = "demo-consequence"
    people = ["claimant", "student"]
    duties = [
        dict(
            id="reply-" + p,
            person=p,
            obligor="office",
            trigger=300,
            due=324,
            basis="Demo rule requiring response in 24 ticks",
        )
        for p in people
    ]
    return dict(
        question=question,
        act=act,
        proposer="author",
        executor="operator",
        objective="satisfied",
        means="satisfied",
        impacts=["claimant"],
        petitions=[],
        populationSource="Independent simulated disclosure register",
        populationComplete=True,
        disclosures=[
            dict(reader="viewer", subject="case", candidates=c, at=300)
            for c in [["tutor", "student"], ["student", "guest"]]
        ],
        paths=[
            dict(
                person=p,
                examiner="appeals",
                controller="ombuds",
                evidence="Inbox log",
                correction="Stay and correct the record",
                finish=315,
                deadline=324,
                independence="Separate from proposer, decider and operator",
            )
            for p in people
        ],
        searchComplete=True,
        mandates=[
            dict(
                id=action,
                actor=actor,
                action=action,
                act=act,
                origin="Fictional demo charter",
                **LIFE,
            )
            for actor, action in [("owner", "decide"), ("operator", "execute")]
        ],
        decision=dict(
            event="demo-event",
            actor="owner",
            kind="human",
            mandate="decide",
            question=question,
            act=act,
            at=420,
            subjectDigest=None,
            result="satisfied",
            reasons="Synthetic branch for the positive control only.",
            alternatives=["Stay and reconsider."],
            consequences="Exposure to a simulated sanction.",
        )
        if positive
        else None,
        history=duties,
        deliveries=[
            dict(
                event=d["id"],
                person=d["person"],
                basis=d["basis"],
                observed=310,
                receipt="signed-demo-" + d["person"],
            )
            for d in duties[: 2 if positive else 1]
        ],
        deliveryComplete=True,
    )


def simulate(w, positive=False, previous=None):
    """Produce fictional test records for the demonstration, including a return per stage."""
    w["returns"] = []
    digest = b.subject(w)
    obs = w["payload"].get("observations", [])
    reg = dict(
        format="stdo.authority/1",
        subjectDigest=digest,
        issuer="demo-registry",
        parentRegister=b.hash_of(previous) if previous else None,
        **LIFE,
        assignments=[],
        access=[dict(observation=b.hash_of(o), reader=READER, **LIFE) for o in obs],
        rechecked=[],
        ethics=ethics(w, positive) if w["profile"] == "worldmodel" else None,
    )
    e = reg["ethics"]
    if e and e["decision"]:
        e["decision"]["subjectDigest"] = b.decision_subject(w, reg)
    receipts = {}
    for s in b.RULES[w["profile"]]["stages"]:
        name = s["stage"]
        separate = s["independent"]
        producer = "reviewer" if separate else "author"
        a = dict(
            stage=name,
            id="return-" + name,
            producer=producer,
            controller="audit" if separate else "delivery",
            predicate=s["question"],
            mandate="simulated-" + name,
            **LIFE,
            independence="Separate simulated controller" if separate else None,
        )
        target = b.EVIDENCE[w["profile"]][name]
        row = dict(
            stage=name,
            producer=producer,
            predicate=a["predicate"],
            assignment=a["id"],
            subjectDigest=digest,
            result="satisfied",
            artifact="/payload",
            evidence=[target if b.pointer(w, target) is not None else "/scope/revision"],
            limitations=["Illustrative simulation only."],
            counterexample="If a channel is missing, the " + name + " result must not assert complete coverage.",
            parents={k: receipts[k] for k in s["needs"]},
        )
        a["endorsement"] = receipts[name] = b.hash_of(row)
        reg["assignments"].append(a)
        w["returns"].append(row)
    return reg


if __name__ == "__main__":
    work = model()
    register = simulate(work)
    save(DATA / "work.json", work)
    save(DATA / "authority.json", register)
    (DATA / "demo.pin").write_text(b.hash_of(register) + "\n")
