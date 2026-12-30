"""Read-only Builder profile selection. All paths in a request are workspace data."""

import argparse
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import builder as b
from builder import require
from maintenance import maintain

PROFILES = ("worldmodel", "sdlc")
REQUIREMENTS = "bc0860681ef4c145f9c43133db08102784d408c052bb40c98ff57e5a45706226"


def receiving(standards=b.HERE.parents[2]):
    raw = (standards / "candidate/specification/requirements/README.md").read_bytes()
    require(b.sha256(raw).hexdigest() == REQUIREMENTS, "changed receiving tests")
    section = (
        raw.decode()
        .split("### Apply the receiving model's test\n")[1]
        .split("\n### ")[0]
    )
    return {
        key: dict(compare=compare, evidence=prove)
        for line in section.splitlines()
        if line.startswith("| ") and not line.startswith("| Receiving")
        for key, compare, prove in [[field.strip() for field in line.split("|")[1:-1]]]
    }


def procedure(name):
    policy = b.RULES[name]
    guide = dict(
        name=policy["name"],
        version=policy["version"],
        stages=[b.guide(name, stage) for stage in policy["stages"]],
    )
    if name == "worldmodel":
        guide["observation"] = dict(
            root="The workspace directory passed to guide. Use relative paths within it, independently of the request file's location.",
            example={"source": "evidence/observation.json", "pointer": "/counts/0", "value": 5},
            revision="SHA-256 of the exact JSON bytes. Bind the source to the original occurrence independently of this copy.",
            access="Use the named reader, time and independently pinned authority register. Unauthorised observations remain withheld.",
            inference="Every chain of required claim dependencies must reach evidence without relying on itself. A field match alone establishes no claim.",
        )
        guide["surfaces"] = dict(
            draft={"status": "unknown", "entry": None, "detail": "Describe the proposal and missing assessment."},
            assessed="A value, absence or inapplicability requires an independent qualified entry for this subject and surface.",
        )
        guide["links"] = dict(
            restricted=b.ENDPOINTS,
            grounds="Distinct endpoints. Cite a claim about either endpoint. Use only the supported relation.",
            evidence="evidence and contrary are observation IDs for this subject. depends contains claim IDs. Preserve their different meanings.",
        )
    return guide


def assess(name, given, read, root, at, reader, pin):
    require(
        isinstance(given, dict)
        and set(given) <= {"work", "authority", "previous", "peers"},
        "supply the work and only its applicable evidence",
    )
    work = read(given["work"])
    if not isinstance(work, dict) or work.get("profile") not in PROFILES:
        b.validate(work, "exchange")
    require(work["profile"] == name, "wrong configuration")
    authority = read(given["authority"]) if "authority" in given else None
    require(
        bool(pin) == (authority is not None), "pair register and independent digest"
    )
    prior = read(given["previous"]) if "previous" in given else None
    return b.assess(
        work, root, at, reader, authority, pin, prior, map(read, given.get("peers", []))
    )


def run(args):
    require(b.verify_members() == "installed", "select the staged Method")
    tests = receiving()
    root = Path(args.root).resolve(strict=True)
    require(root.is_dir(), "select a directory")

    def read(path):
        require(isinstance(path, str) and path, "missing workspace reference")
        return b.decode(b.read_source(root, path))

    profile = args.profile
    require(profile in (*PROFILES, "combined", ""), "unknown configuration")
    names = PROFILES if profile in ("combined", "") else (profile,)
    if not args.request:
        registry = b.load(b.HERE.parents[3] / "registry.json")
        selected = "sdlc" if profile == "sdlc" else "worldmodel"
        return dict(
            basis=b.BASIS,
            binding=b.IMPLEMENTATION,
            mayLaunch=False,
            profiles={n: procedure(n) for n in names},
            software=[r["name"] for r in registry["entries"]],
            receiving=tests if profile else list(tests),
            actions=["new", "inspect", "maintain"],
            next=f"Use --profile {selected} --request start.json with the starter below. Replace example IDs. Add a question when known. Save stdout as work.json. Inspect it with a new request, --reader and --at. Report any gaps.",
            starter=dict(action="new", owner="team", author="writer", context="case",
                         subject="repo", revision="r1"),
            inspect={"action": "inspect", selected: {"work": "work.json"}},
        ), 0
    request = read(args.request)
    require(profile and isinstance(request, dict), "select a profile and a request")
    action = request["action"]
    if action == "new":
        keys = ("owner", "context", "subject", "revision", "author")
        require(
            len(names) == 1 and set(request) <= {"action", *keys, "question"},
            "start one profile",
        )
        return b.start(
            profile, *(request[key] for key in keys), request.get("question")
        ), 0
    require(
        args.reader.strip() and args.at.isascii() and args.at.isdecimal(),
        "supply reader and time",
    )
    at = int(args.at)
    if action == "maintain":
        require(
            profile == "worldmodel" and set(request) == {"action", "record"},
            "select one portfolio record",
        )
        record = read(request["record"])
        require(args.pin and args.pin == b.hash_of(record), "unverified owner record")
        policy = record["policy"]
        require(
            isinstance(policy["readers"], list) and args.reader in policy["readers"],
            "reader outside mandate",
        )
        try:
            return maintain(record, args.pin, at, args.reader, read, tests)
        except (
            ValueError,
            OSError,
            RecursionError,
            KeyError,
            AttributeError,
            TypeError,
            IndexError,
            OverflowError,
        ) as exc:
            # A failed read still reaches the host's notification interface.
            # Never report a later deadline when the record cannot be recovered.
            alert = dict(
                owner=policy["owner"], reason="reconcile incomplete portfolio", at=at
            )
            return dict(
                standing="invalid_basis",
                reason=str(exc)[:360],
                notify=[alert],
                mayLaunch=False,
                releaseBlocked=True,
                nextDue=None,
            ), 2
    require(
        action == "inspect" and set(request) == {"action", *names},
        "select the exact returns for inspection",
    )
    if len(names) == 1:
        report = assess(
            profile, request[profile], read, root, at, args.reader, args.pin
        )
        return report, int(report["standing"] != "assessed_handover")
    # The combined pin commits both mandates together. Never issue a joint permit.
    require(
        all("authority" in request[n] for n in names), "supply both authority registers"
    )
    registers = {n: read(request[n]["authority"]) for n in names}
    require(args.pin == b.hash_of(registers), "require the independently selected pair")
    reports = {
        n: assess(n, request[n], read, root, at, args.reader, b.hash_of(registers[n]))
        for n in names
    }
    ready = all(r["standing"] == "assessed_handover" for r in reports.values())
    return dict(
        standing="assessed_pair" if ready else "withheld",
        returns=reports,
        next="Reconcile effects, duties and interactions before requesting a separate grant.",
        mayLaunch=False,
    ), int(not ready)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for flag in ("root", "profile", "request", "reader", "at", "pin"):
        parser.add_argument("--" + flag, default="")
    try:
        result, code = run(parser.parse_args())
        if "format" not in result:
            result["binding"] = b.IMPLEMENTATION
            result["readerDigest"] = b.hash_of(
                {
                    name: b.sha256((b.HERE / name).read_bytes()).hexdigest()
                    for name in ("guide.py", "maintenance.py")
                }
            )
            result["governance"] = (
                "0bfc99792da0266ccdbf7b46562c698aec678b9cfabae6ad011072ead3d4902b"
            )
        print(b.encode(result).decode())
    except (
        ValueError,
        OSError,
        RecursionError,
        KeyError,
        AttributeError,
        TypeError,
        IndexError,
        OverflowError,
    ) as exc:
        print(
            b.encode(
                b.rejection(exc)
            ).decode()
        )
        code = 2
    sys.exit(code)
