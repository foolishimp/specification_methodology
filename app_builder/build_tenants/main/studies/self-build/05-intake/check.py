"""Check only the retained evidence next to this file. No case or tool access."""
from datetime import datetime
from hashlib import sha1, sha256
import json
import os
from pathlib import Path
import re
import stat

HERE = Path(__file__).resolve().parent
INDEX = "9e4f99994c983755521f5966a94f312938a422ca9b09ca688bb53d4b0a0da236"
RECEIPT = "60e03fc154e7d2a78ec8c2f5b39ada8a67c2c80449101f2c7f43fbe24d84eaf4"
GRANT = "507761acdb81e1652da7a14e3985b228499bde889096fb114f980a0cfc011b7d"
PACKET = "2e116fe954e271ce2e24d0c5265eb9a265dc3840b6072f436986036470f49218"
REVIEW = "38d993148b7267e930959a9d7109d5e2bfac34227aa6652773142b0e3b7e3503"
PROPOSAL = "380ec7c5721349e1be9d8917ad52d5482a4d0ef8e8d319e75713f49b72437f20"
PROOF = {"ticket.md", "ticket.sha256", "preview.json", "receipt.json"}


def require(ok, subject):
    if not ok:
        raise ValueError("Unconfirmed " + subject)


def digest(data):
    return sha256(data).hexdigest()


def read(name, pin):
    path = HERE / name
    info = path.lstat()
    require(stat.S_ISREG(info.st_mode) and info.st_nlink == 1
            and info.st_uid == os.getuid() and not info.st_mode & 0o077
            and path.resolve() == path, name + " custody")
    data = path.read_bytes()
    require(digest(data) == pin, name)
    return data


def inventory(data):
    return {line[66:]: line[:64] for line in data.decode().splitlines()}


def evidence():
    folder = HERE / "proof"
    info = folder.lstat()
    require(stat.S_ISDIR(info.st_mode) and info.st_uid == os.getuid()
            and stat.S_IMODE(info.st_mode) == 0o700, "proof directory")
    require({p.name for p in folder.iterdir()} == PROOF, "proof membership")
    pins = inventory(read("EVIDENCE.sha256", INDEX))
    return {name: read(name, pin) for name, pin in pins.items()}


def reconcile(data):
    grant = json.loads(data["grant.json"])
    qa = json.loads(data["qa4-receipt.json"])
    require(qa["reviewer"] == "claude-fable-5-2" and qa["kind"] == "read-only", "reviewer")
    for original, copy in [("review.md", "qa.txt"), ("inputs.sha256", "qa4-inputs.sha256"),
                           ("context.sha256", "qa4-context.sha256")]:
        require(qa["sha256"][original] == digest(data[copy]), original)
    require(qa["sha256"]["inputs.sha256"].encode() in data["qa.txt"], "review subject")
    pins = inventory(data["qa4-inputs.sha256"])
    base = "build_tenants/main/studies/self-build/04-spec/"
    require(len(pins) == 188 and pins[base + "packet/review.json"] == PACKET
            and pins[base + "packet/proposal.txt"] == PROPOSAL, "QA packet")
    require(grant == dict(case="mv-intake-OK2hWyhL", scope="one-private-backlog-ticket/1",
                          packet=PACKET, proposal=PROPOSAL, expires=1798488509,
                          authority=digest(data["authority.txt"]), qa=digest(data["qa.txt"])),
            "scope or authority record")
    for name, expected in [("grant", GRANT), ("proof/receipt", RECEIPT)]:
        require(digest(data[name + ".json"]) == expected, name)
        require(data[name.split("/")[-1] + ".sha256"] ==
                f"{expected}  {name}.json\n".encode(), name + " pin")

    ticket = data["proof/ticket.md"]
    require(len(ticket) == 3881 and digest(ticket) == PROPOSAL
            and data["proof/ticket.sha256"] == f"{PROPOSAL}  ticket.md\n".encode(), "ticket")
    require(json.loads(data["proof/preview.json"]) ==
            dict(status="preview", review=REVIEW, revision="1", sha256=PROPOSAL,
                 words=ticket.decode()), "preview")
    require(pins[base + "APP_SPECIFICATION.md"].encode() in ticket, "specification reference")
    receipt = json.loads(data["proof/receipt.json"])
    before = receipt["attempt"]
    require(before["packet"] == PACKET and before["grant"] == GRANT
            and before["proposal"] == PROPOSAL and before["before"] ==
            "No ticket is on the board.\nThe event log was not found.\n", "reservation")
    event = json.loads(data["events.log"])
    at = datetime.fromisoformat(event["at"]).timestamp()
    require(1798487609 <= before["reserved"] <= at < receipt["observed"] + 1
            <= grant["expires"] < 1798490160, "original time window")
    blob = sha1(b"blob 3881\0" + ticket).hexdigest()
    slug = "-".join(re.findall("[a-z0-9]+", ticket.decode().lower())[:4])
    name = f"261229-062351-{blob[:4]}-{slug}"
    path = f".ai-workspace/tickets/backlog/{name}.md"
    require(receipt["written"] == blob + "\n" and receipt["path"] == path
            and event == dict(at=event["at"], event="ticket written", ticket=name, path=path),
            "marker or event")
    require(receipt["status"] == "historical-backlog-observation" and receipt["after"] ==
            f"The tickets:\n- {name}: backlog\nThe event log is at .stdo-builder/local/events.log.\n",
            "observed lane")
    require(receipt["replyState"] == "acknowledged" and receipt["reply"] ==
            data["reply.txt"].decode() ==
            f"The ticket {name} is written in the backlog, at {path}.\n"
            "Next: start a run, stdo-builder run ..\n", "acknowledgement")
    record = json.loads(data["readback.json"])
    for verb, pin in [("take", RECEIPT), ("status", None)]:
        require(record[verb]["exit"] == 0 and record[verb]["output"] ==
                dict(status="observed", ticket=path, sha256=PROPOSAL,
                     reply="acknowledged", receiptSHA256=pin), verb)
    require(record["verify"]["exits"] == [0, 0] and record["verify"]["line"] ==
            f"Historical match only {name} {PROPOSAL}", "reader")
    return name


if __name__ == "__main__":
    print("Historical evidence matches", reconcile(evidence()), RECEIPT)
