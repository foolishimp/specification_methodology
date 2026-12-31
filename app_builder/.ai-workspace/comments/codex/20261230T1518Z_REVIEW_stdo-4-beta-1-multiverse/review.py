"""Receiving controls for stdo-4.0.0-beta.1. Read a verified kit and use fresh scratch only."""
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import tempfile

if not __debug__:
    raise SystemExit("Assertions required")
kit, app = (Path(p).resolve() for p in sys.argv[1:3])
guide = kit / "builder/dist/src/method/standards/candidate/development/guided"
sys.path.insert(0, str(guide))
import builder as codec   # Only the beta's canonical encoding and subject key.

read = lambda p: json.loads(p.read_bytes())
digest = lambda p: sha256(p.read_bytes()).hexdigest()
def save(file, x):
    file.write_text(json.dumps(x, sort_keys=True, indent=2) + "\n")

def cli(folder, *args):
    p = subprocess.run([kit/"bin/worldmodel", folder, *args], capture_output=True)
    if not p.stdout:
        raise RuntimeError(p.stderr.decode()[:400])
    return p.returncode, json.loads(p.stdout)

answers = {}
def inspect(label, work, at=1352, allow=True, revoked=(), reader="fixture-reader", peers=()):
    # Register and digest are synthetic fixtures. Neither represents a grant to an actual reader.
    req = {"work":"work.json"}
    files = []
    for i, peer in enumerate(peers):
        files.append(f"peer{i}.json")
        save(root / files[-1], peer)
    if files:
        req["peers"] = files
    save(root/"work.json", work)
    args = ["--request","inspect.json","--reader",reader,"--at",str(at)]
    if allow:
        req["authority"] = "authority.json"
        access = [dict(observation=codec.hash_of(o), reader="fixture-reader", start=0,
                       until=at if o["id"] in revoked else 2000) for o in work["payload"]["observations"]]
        reg = dict(format="stdo.authority/1", subjectDigest=codec.subject(work), issuer="fixture-register",
                   parentRegister=None, start=0, until=2000, assignments=[], access=access, rechecked=[], ethics=None)
        save(root/"authority.json", reg)
        args += ["--pin",codec.hash_of(reg)]
    save(root/"inspect.json", {"action":"inspect","worldmodel":req})
    status, r = cli(root,*args)
    if status==2:
        answers[label] = {"exit":2,"reason":r.get("reason",str(r))[:330]}
    else:
        assert not r["mayLaunch"] and not r["constitutional"]["permission"]
        m = r["measured"]
        answers[label] = dict(exit=status, structure=r["structure"], standing=r["standing"],
                              **{k:m[k] for k in ("fields","reopen","unaffected","peerReliance")}, mayLaunch=r["mayLaunch"])
    return answers[label]

def verify(ok, label):
    if not ok:
        raise AssertionError((label, answers.get(label)))

inputs = app/"specification/proposals/formal-induction/evidence"
workdir = app/".ai-workspace/work"
shared = read(workdir/"T-051/results/shared.json")
finding = shared["views"][0]["selection"]
assert finding == dict(model="mv.record",revision="mv.return.2",item="corrected")
assert "run" not in finding and "event" not in finding
assert digest(inputs/"requests.json") == "ed8aa22a601dc2313c906d28ff35ad26ebe1aef855aceded4b239d768fa57840"
assert digest(inputs/"cases.json") == "7eb4394648d41c3917713ab076d3f7f4f9232340457ae4aa2b80df4b27c1fdfe"
case = read(inputs/"cases.json")[0]
q, _, ctrl = read(inputs/"requests.json")[:3]
scope = q["disclosed"]
assert q["current"]["scope"] == scope == ctrl["disclosed"] == dict(project="G7.trade@2", revision="run-51/hard@1",
                                                                   branch="main", position=1352, role="record")
assert q["place"]["selected"] == case["id"] == "P.in" and ctrl["place"]["selected"] == "start"
assert case["at"] == scope["position"] and case["role"] == scope["role"]
assert q["rows"] == ctrl["rows"]
# Public test projection. The private pane, session, camera and path never enter these bytes.
event = dict(owner="fixture-run-owner", subject=scope["project"], trial=scope["revision"],
             branch=scope["branch"], role=scope["role"], position=scope["position"], event=case["id"])
def producers(rows, event):
    return [r["producer"] for r in rows if r["kind"]=="producer" and r["event"]==event]
assert producers(q["rows"],"P.in")==case["expected"]==[]
assert producers(q["rows"],"start")==["R@3"]
mapped = dict(version="review.1", source=finding, target=event,
              basis=[dict(sha256=digest(inputs/file),pointer="/0") for file in ["cases.json","requests.json"]])
source = dict(occurrence=event, rows=q["rows"])
allowed = {codec.hash_of(mapped): codec.hash_of(source)}
def receiver(link, provided, permitted):
    if not permitted or not link or not provided or allowed.get(codec.hash_of(link))!=codec.hash_of(provided):
        return {"status":"unresolved"}
    if link["target"]!=provided["occurrence"] or link["source"]!=finding:
        return {"status":"unresolved"}
    return {"status":"observed", "occurrence":provided["occurrence"],
            "disclosedProducers":producers(provided["rows"],link["target"]["event"])}

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    save(root/"new.json", dict(action="new",owner="Multiverse",context="receiving-review",subject="finding",
                               revision="review.1",author="fixture-author",question="Which occurrence is cited?"))
    status, w = cli(root,"--request","new.json")
    assert status==0 and w["format"]=="stdo.guided/2"
    w["purpose"].update(beneficiary="A modeller revisiting a finding",affected=["observer"],
                        outcome="Identify the cited observation or return an explicit gap.",
                        limits=["One pinned fixture. No operating-system authorisation."],
                        defeater="A substituted trial or a private trail appears in the answer.")
    p = w["payload"]
    back = read(kit/"back/work.json")["payload"]
    p.update(standing="draft",reading="instantiated",baseline=None,assumptions=[],roots=["finding"],
             gaps=["Independent publication, provenance, rights and semantic validation are outstanding."],
             weakest="The link is assigned in a test fixture only.",ledger=[],observations=[],claims=[],entities=[],
             challenge=dict(without="map",affected=["mapped"],conclusion="No resolution without the link."),
             links=[dict(id="evidence-link",kind="reference",origin="finding",target="native-event",
                         grounds="mapped",loss="No assertion of peer authority or private route.")])
    for entity,kind,oid,cid,file,value in [("finding","entity","map","mapped","link.json",mapped),
                                           ("native-event","event","rows","read","native.json",source)]:
        save(root/file,{"value":value})
        label="Finding at the selected revision" if oid=="map" else "Disclosed source event and relations"
        surfaces={key:dict(status="unknown",entry=None,detail=label+" pending "+key+" check.")
                  for key in back["entities"][0]["surfaces"]}
        p["entities"].append(dict(id=entity,kind=kind,boundary=label,discrimination="Preserve source and owner.",
                  state="Pinned fixture",transition="Read only",surfaces=surfaces))
        p["observations"].append(dict(id=oid,subject=entity,source=file,revision=digest(root/file),pointer="/value",
                   value=value,observer="fixture-reader",asOf=1352,known=1352,authority="Synthetic replay only"))
        p["claims"].append(dict(id=cid,subject=entity,kind="observed",statement=label,evidence=[oid],depends=[],
                   contrary=[],alternative="Wrong owner or trial.", reasoning="Compare the recorded projection.",
                   uncertainty="No external attestation.",standing="proposal",decider="fixture-reviewer"))
    a=inspect("mapped",w)
    verify(a.get("fields")==dict(map="matched",rows="matched") and a["standing"]=="withheld","mapped")
    assert read(root/"work.json")==w
    for name, kwargs in [("no-register",dict(allow=False)),("other-reader",dict(reader="other")),
                         ("withdrawn",dict(revoked=["rows"]))]:
        a=inspect(name,w,**kwargs)
        verify(a.get("fields",{}).get("rows")=="access_withheld",name)
    (root/"native.json").unlink()
    verify(inspect("missing",w).get("fields",{}).get("rows")=="unavailable","missing")
    forged = deepcopy(source)
    forged["rows"].append(dict(event="P.in",kind="producer",producer="R@3"))
    save(root/"native.json",dict(value=forged))
    verify(inspect("changed",w).get("fields",{}).get("rows")=="changed","changed")
    same = deepcopy(w)
    same["payload"]["observations"][1].update(value=forged,revision=digest(root/"native.json"))
    verify(inspect("self-consistent-substitution",same).get("fields",{}).get("rows")=="matched","self-consistent-substitution")
    assert receiver(mapped,forged,True)=={"status":"unresolved"}
    save(root/"native.json",dict(value=source))
    wrong=deepcopy(w)
    wrong["payload"]["links"][0]["target"]="missing"
    verify(inspect("dangling",wrong)["exit"]==2,"dangling")
    for name, key in [("owner","owner"),("trial","trial")]:
        alt=deepcopy(mapped)
        alt["target"][key]="other"
        assert receiver(alt,source,True)=={"status":"unresolved"}
    assert receiver(None,source,True)==receiver(mapped,None,True)==receiver(mapped,source,False)=={"status":"unresolved"}
    answers["receiver"]={"unresolved":["unmapped","missing","withdrawn","other-owner","other-trial","changed-rows"],
                         "positive":receiver(mapped,source,True),"start":producers(source["rows"],"start")}
    answers["mapping"]=mapped
    answers["draft_sha256"]=codec.hash_of(w)
    answers["control_subjects"]={"original":codec.hash_of(source), "resubmitted":codec.hash_of(forged)}
    if len(sys.argv)>3:
        save(Path(sys.argv[3])/"observe-draft.json",w)
    # Exercise a branching, single-clock dependency graph through the shipped CLI.
    t=deepcopy(w)
    t["scope"].update(context="timing-control",subject="inbox")
    t["purpose"].update(question="Which conclusions survive a late prerequisite?",
                        outcome="Preserve the original unknown and any independent receipt.",
                        defeater="Earlier reliance on future evidence or revoked access.")
    p=t["payload"]
    p.update(roots=["inbox"],links=[],claims=[],ledger=[],observations=[],entities=[p["entities"][0]],
             weakest="The synthetic clock and authority are stipulated.",
             challenge=dict(without="later-data",affected=["prereq","coverage","later","combined"],
                            conclusion="Without the prerequisite there is no support for the later assessment."))
    entity=p["entities"][0]
    entity.update(id="inbox",boundary="One simulated inbox",state="Controlled clock",
                  discrimination="Keep decision and later reassessment distinct.")
    for surface in entity["surfaces"].values(): surface["detail"]="Test only. No reliance on this surface."
    def observe(oid,value,effective,known):
        file=oid+".json"
        save(root/file,{"v":value})
        p["observations"].append(dict(id=oid,subject="inbox",source=file,revision=digest(root/file),pointer="/v",
                                       value=value,observer="fixture-reader",asOf=effective,known=known,
                                       authority="Synthetic receiver at a single clock."))
    def claim(cid, sentence, at, evidence=(), depends=()):
        row=deepcopy(w["payload"]["claims"][0])
        row.update(id=cid, subject="inbox", kind="inferred" if depends else "observed",
                   statement=sentence, reasoning="Use the declared synthetic inputs and dependency path.",
                   evidence=list(evidence), depends=list(depends), standing="qualified" if at else "proposal")
        p["claims"].append(row)
        if at:
            p["ledger"].append(dict(id="entry-"+cid,claim=cid,assessor=row["decider"],
                          surfaces=["evidence"],assessment="Stipulated for the timing control only.",position=at))
    observe("close",None,300,300)
    observe("other-receipt",360,360,360)
    observe("later-data",120,120,420)
    claim("original","At 300 the prerequisite was not established.",None,["close"])
    claim("independent","An unrelated receipt arrived at 360.",360,["other-receipt"])
    claim("prereq","A receipt effective at 120 was first known at 420.",420,["later-data"])
    claim("coverage","The later assessment has the prerequisite.",420,["close"],["prereq"])
    claim("later","The receipt was timely under the later assessment.",420,["close"],["coverage"])
    claim("combined","Both the later assessment and independent receipt are supported.",420,
          ["close"],["later","independent"])
    for at in [300,360,420]:
        label="time-"+str(at)
        s=inspect(label,t,at)
        wanted=[] if at==300 else ["independent"] if at==360 else sorted(["independent","later","combined","prereq","coverage"])
        verify(s.get("unaffected")==wanted and "original" in s["reopen"],label)
    r=inspect("revoked-at-421",t,421,revoked=["later-data"])
    verify(r.get("unaffected")==["independent"] and "combined" in r["reopen"],"revoked-at-421")
    earlier=deepcopy(t)
    earlier["payload"]["ledger"][-2]["position"]=300
    r=inspect("backdated",earlier,420)
    verify(r["exit"]==2 and "future" in r["reason"],"backdated")
    # A cycle carries no grounded derivation. What does the reader actually certify?
    cycle=deepcopy(t)
    cycle["payload"]["claims"][2]["depends"]=["coverage"]
    cycle["payload"]["claims"][2]["evidence"]=[]
    cycle["payload"]["claims"][2]["kind"]="inferred"
    cycle["payload"]["claims"][3]["evidence"]=[]
    inspect("empty-evidence",cycle,420)
    # Both claims cite the same empty close. Nothing supplies the missing receipt.
    for i in (2,3):
        cycle["payload"]["claims"][i]["evidence"]=["close"]
    r = inspect("cycle-same-close",cycle,420)
    c = inspect("cycle-withdrawn",cycle,421,revoked=["later-data"])
    verify(c.get("standing")=="withheld" and "combined" in c["unaffected"], "cycle-withdrawn")
    if len(sys.argv)>3:
        save(Path(sys.argv[3])/"cycle-draft.json",cycle)
    # Peer content is checked. Its owner's assessment is a distinct question.
    peer=read(kit/"example/work.json")
    peer["payload"]["standing"]="published"
    peer["returns"]=[]
    peerRef={k:peer["scope"][k] for k in ["owner","context","revision","subject"]}
    peerRef.update(id="peer",entity="inbox",digest=codec.hash_of(peer))
    pw=deepcopy(w)
    pw["payload"]["peers"]=[peerRef]
    pw["payload"]["links"].append(dict(id="other",kind="reference",origin="finding",target="peer",
                                      grounds="mapped",loss="Peer assessment unavailable."))
    v=inspect("peer-pinned",pw,peers=[peer])
    verify(v.get("peerReliance")=="withheld","peer-pinned")
    v=inspect("peer-absent",pw)
    verify(v["exit"]==2 and "exact peer" in v["reason"],"peer-absent")
    peerRef["owner"]="other"
    v=inspect("peer-owner-swap",pw,peers=[peer])
    verify(v["exit"]==2 and "peer identity" in v["reason"],"peer-owner-swap")

    if len(sys.argv)>3:
        save(Path(sys.argv[3])/"clock-draft.json",t)

print(json.dumps(answers,indent=2,sort_keys=True))
