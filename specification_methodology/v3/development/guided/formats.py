"""Generate the two closed JSON Schema 2020-12 contracts for this development trial."""

from pathlib import Path
import json

HERE = Path(__file__).resolve().parent
TEXT = {"type": "string", "pattern": r"\S"}
ID = {"type": "string", "not": {"pattern": r"\s"}, "pattern": r"^[A-Za-z0-9][A-Za-z0-9._:/@-]*$"}
HASH = {"type": "string", "pattern": "^[0-9a-f]{64}$", "minLength": 64, "maxLength": 64}
TIME = {"type": "integer", "minimum": 0}
RESULT = {
    "enum": ["satisfied", "falsified", "indeterminate", "out_of_frame", "invalid_basis"]
}
ASPECTS = (
    "identity boundary authority state evidence treatment covariance ambiguity".split()
)


def obj(**fields):
    return dict(
        type="object",
        properties=fields,
        required=list(fields),
        additionalProperties=False,
    )


def seq(item, minimum=0):
    return dict(type="array", items=item, minItems=minimum, uniqueItems=True)


def nullable(t):
    return {"anyOf": [t, {"type": "null"}]}


def one(names):
    return dict(enum=names.split())


def schema(name, fields):
    return {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": name,
        **fields,
    }


def interval(**fields):
    return obj(**fields, start=TIME, until=TIME)


def contracts():
    scope = obj(
        owner=ID,
        context=ID,
        subject=ID,
        revision=ID,
        basis=TEXT,
        author=ID,
        predecessor=nullable(HASH),
    )
    purpose = obj(
        question=nullable(TEXT),
        beneficiary=nullable(TEXT),
        affected=seq(ID),
        outcome=nullable(TEXT),
        limits=seq(TEXT),
        defeater=nullable(TEXT),
    )
    observation = obj(
        id=ID,
        subject=ID,
        source=TEXT,
        revision=HASH,
        pointer={"type": "string"},
        value={},
        observer=ID,
        asOf=TIME,
        known=TIME,
        authority=TEXT,
    )
    claim = obj(
        id=ID,
        subject=ID,
        statement=TEXT,
        kind=one("observed inferred rule hypothetical"),
        evidence=seq(ID, 1),
        depends=seq(ID),
        contrary=seq(ID),
        alternative=TEXT,
        reasoning=TEXT,
        uncertainty=TEXT,
        standing=one("proposal qualified disputed"),
        decider=ID,
    )
    ledger = obj(
        id=ID,
        claim=ID,
        surfaces=seq(one(" ".join(ASPECTS))),
        assessor=ID,
        assessment=TEXT,
        position=TIME,
    )
    surface = obj(
        status=one("value absence inapplicable unknown"),
        detail=TEXT,
        entry=nullable(ID),
    )
    entity = obj(
        id=ID,
        kind=one("entity obligation operation actor event application software"),
        boundary=TEXT,
        discrimination=TEXT,
        state=TEXT,
        transition=TEXT,
        surfaces=obj(**{s: surface for s in ASPECTS}),
    )
    link = obj(
        id=ID,
        kind=one("part realises performer input use cause applies reference"),
        origin=ID,
        target=ID,
        grounds=ID,
        loss=TEXT,
    )
    imported = obj(
        id=ID, owner=ID, context=ID, subject=ID, revision=ID, digest=HASH, entity=ID
    )
    model = obj(
        standing=one("draft proposed published"),
        reading=one("formal instantiated hypothetical"),
        baseline=nullable(HASH),
        assumptions=seq(TEXT),
        roots=seq(ID),
        entities=seq(entity),
        observations=seq(observation),
        claims=seq(claim),
        ledger=seq(ledger),
        links=seq(link),
        peers=seq(imported),
        weakest=nullable(TEXT),
        challenge=nullable(obj(without=ID, affected=seq(ID, 1), conclusion=TEXT)),
        maintenance=nullable(obj(trigger=TEXT, revisit=ID, retained=TEXT)),
        gaps=seq(TEXT),
        changes=seq(TEXT),
    )
    software = obj(
        outcome=nullable(TEXT),
        product=nullable(obj(boundary=TEXT, exclusions=seq(TEXT, 1))),
        requirements=seq(TEXT),
        design=seq(TEXT),
        controls=seq(TEXT),
        implementation=seq(TEXT),
        gaps=seq(TEXT),
    )
    returned = obj(
        assignment=ID,
        stage=ID,
        producer=ID,
        predicate=TEXT,
        subjectDigest=HASH,
        result=nullable(RESULT),
        artifact=TEXT,
        evidence=seq(TEXT, 1),
        limitations=seq(TEXT),
        counterexample=TEXT,
        parents={"type": "object", "additionalProperties": HASH},
    )

    def work(name, payload):
        return obj(
            format={"const": "stdo.guided/2"},
            profile={"const": name},
            scope=scope,
            purpose=purpose,
            payload=payload,
            returns=seq(returned),
        )

    case = schema(
        "Guided exchange",
        {"oneOf": [work("worldmodel", model), work("sdlc", software)]},
    )
    assignment = interval(
        id=ID,
        producer=ID,
        controller=ID,
        stage=ID,
        predicate=TEXT,
        mandate=ID,
        independence=nullable(TEXT),
        endorsement=nullable(HASH),
    )
    access = interval(observation=HASH, reader=ID)
    event = obj(id=ID, person=ID, trigger=TIME, due=TIME, basis=TEXT, obligor=ID)
    delivery = obj(event=ID, person=ID, basis=TEXT, observed=TIME, receipt=TEXT)
    mandate = interval(id=ID, actor=ID, action=ID, act=ID, origin=TEXT)
    decision = obj(
        event=ID,
        actor=ID,
        kind=one("human prediction machine"),
        mandate=ID,
        question=TEXT,
        act=ID,
        at=TIME,
        subjectDigest=HASH,
        result=RESULT,
        reasons=TEXT,
        alternatives=seq(TEXT, 1),
        consequences=TEXT,
    )
    path = obj(
        person=ID,
        examiner=ID,
        controller=ID,
        evidence=TEXT,
        correction=TEXT,
        finish=TIME,
        deadline=TIME,
        independence=TEXT,
    )
    release = obj(reader=ID, subject=ID, candidates=seq(ID, 1), at=TIME)
    ethics = obj(
        question=TEXT,
        disclosures=seq(release),
        act=ID,
        proposer=ID,
        executor=ID,
        objective=nullable(RESULT),
        means=nullable(RESULT),
        impacts=seq(ID),
        # A person alone is a lead. Reliance needs the challenged duty.
        petitions=seq({"oneOf": [ID, obj(person=ID, event=ID, obligor=ID, at=TIME)]}),
        populationSource=TEXT,
        populationComplete={"type": "boolean"},
        paths=seq(path),
        searchComplete={"type": "boolean"},
        mandates=seq(mandate),
        decision=nullable(decision),
        history=seq(event),
        deliveries=seq(delivery),
        deliveryComplete={"type": "boolean"},
    )
    binding = schema(
        "Independent assignment and evidence register",
        interval(
            format={"const": "stdo.authority/1"},
            subjectDigest=HASH,
            issuer=ID,
            parentRegister=nullable(HASH),
            access=seq(access),
            assignments=seq(assignment),
            rechecked=seq(obj(claim=ID, assessor=ID, reason=TEXT, at=TIME)),
            ethics=nullable(ethics),
        ),
    )
    return {"exchange": case, "authority": binding}


if __name__ == "__main__":
    for name, data in contracts().items():
        (HERE / (name + ".schema.json")).write_text(json.dumps(data, indent=2) + "\n")
