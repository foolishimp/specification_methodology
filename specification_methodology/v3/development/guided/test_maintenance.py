"""Controlled portfolios only. No cadence, disclosure grant or exposure allowance for live use."""

from copy import deepcopy
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from builder import hash_of, Invalid
from maintenance import maintain

# Tests take their twelve questions from the staged, selected Method.
stage = Path(sys.argv.pop(1)).resolve() / "dist/src/method/standards"
from guide import receiving

tests = receiving(stage)


def fixture():
    inventory, data = [], {}
    for i, name in enumerate("ABCD"):
        inventory.append(
            dict(
                id=name,
                actor="writer",
                purpose="customer-" + name,
                rights="inspect",
                path="no reliance",
                known=1,
                group="a" if i < 2 else "b",
                source=name + ".json",
            )
        )
        data[name + ".json"] = dict(
            subject="case-" + name,
            revision="1",
            owner="team",
            depends=[["B"], ["C"], [], []][i],
            boundaries=list(tests)[3 * i : 3 * i + 3],
            evidence="observation-" + name,
            coverage="one process",
            dissent="no objection recorded",
            decisions=[
                dict(
                    id="rule",
                    intent="outcome-" + name,
                    taxonomy="local-" + name,
                    behaviour="check-" + name,
                    rule="eligible" if name in "AD" else name,
                )
            ],
        )
    data["inventory.json"] = inventory
    policy = dict(
        owner="team",
        issuer="principal",
        scope="four views",
        version="1",
        risk="missed reuse",
        inventory="inventory.json",
        trigger="revision",
        rationale="verify before next delivery",
        visits=8,
        pairs=40,
        readers=["reader"],
        population=list("ABCD"),
        start=0,
        until=100,
        interval=10,
        first=7,
        response=6,
        stop=1,
        watch=dict(owner="duty", evidence="independent fixture appointment", by=5),
        budget=dict(
            unit="uses",
            policy="p",
            authority="principal",
            mandate="local fixture",
            effective=1,
            reason="trial",
            limit=5,
            until=35,
            stopping=0,
        ),
    )
    return data, dict(
        policy=policy,
        budgets=[deepcopy(policy["budget"])],
        scans=[],
        findings=[],
        commitments=[],
    )


def check(data, record, at=4, pin=None, observer="reader"):
    return maintain(
        record,
        hash_of(record) if pin is None else pin,
        at,
        observer,
        data.__getitem__,
        tests,
    )[0]


def scan(data, record, at=2):
    result = check(data, record, at)
    work = dict(
        at=at,
        basis=result["basis"],
        scope=result["scope"],
        receipt="ticket/" + str(at),
        complete=True,
        receiving=[
            dict(
                view=r["view"],
                boundary=r["boundary"],
                comparison="previous determination",
                reviewer="review",
                evidence="observed",
                preservation="checked exceptions",
                result="satisfied",
            )
            for r in result["receiving"]
        ],
        comparisons=[
            dict(
                pair=r["pair"],
                reviewer="review",
                evidence="comparison-" + str(i),
                result="distinct",
                reason="the duties differ",
            )
            for i, r in enumerate(result["pairs"])
        ],
    )
    work["retained"] = hash_of(
        [work["basis"], at, work["receiving"], work["comparisons"]]
    )
    record["scans"].append(work)
    return work


def retain(row):
    row["retained"] = hash_of(
        [row["basis"], row["at"], row["receiving"], row["comparisons"]]
    )


def finding(name="finding"):
    return dict(
        id=name,
        owner="team",
        reason="repeated test",
        evidence="artifact",
        first=2,
        due=8,
        status="open",
        carrier="original",
    )


def allow(record, amount=3):
    f = finding()
    row = record["scans"][-1]
    row["comparisons"][3].update(result="shared", finding="finding")
    retain(row)
    f.update(
        status="debt",
        covers=[row["comparisons"][3]["pair"]],
        decisionAt=3,
        allowance=dict(
            authority="principal",
            benefit="working increment",
            risk="cleanup",
            uncertainty="growth",
            containment="isolated",
            repair="one day",
            delay="one day",
            inaction="two days",
            stop="block consumer expansion",
            assessor="review",
            policy="p",
            first=3,
            review=9,
            until=15,
            basis=record["scans"][-1]["basis"],
            reversible=True,
            contained=True,
            excluded=[],
            obligationsPreserved=True,
            consumers=[dict(view=x, evidence="observed-" + x) for x in "ABC"],
        ),
    )
    f["allowance"]["class"] = "local-cleanup"
    record["findings"].append(f)
    record["commitments"].append(
        dict(
            id="one",
            finding="finding",
            at=3,
            state="reserved",
            unit="uses",
            units=amount,
            evidence="held in owner record",
        )
    )
    return f["allowance"]


class Cases(unittest.TestCase):
    def setUp(self):
        self.data, self.record = fixture()
        self.scan = scan(self.data, self.record)
        self.p = self.record["policy"]

    def run_at(self, when=4):
        return check(self.data, self.record, when)

    def test_unchanged_disconnected_peers(self):
        result = self.run_at()
        self.assertEqual(result["standing"], "checked")
        self.assertFalse(result["mayLaunch"])
        self.assertEqual(len(result["receiving"]), 12)
        self.assertEqual(len(result["pairs"]), 6)
        self.assertEqual(
            [p["members"] for p in result["pairs"] if p["shared"]],
            [(("A", "rule"), ("D", "rule"))],
        )
        self.scan["comparisons"].pop(2)
        retain(self.scan)
        self.assertEqual(self.run_at()["standing"], "withheld")

    def test_changed_source_without_renaming(self):
        self.data["C.json"]["decisions"][0]["rule"] = "new constraint"
        result = self.run_at()
        self.assertEqual(result["standing"], "withheld")
        self.assertEqual(result["nextDue"], 12)
        scan(self.data, self.record, 4)
        self.assertEqual(self.run_at()["standing"], "checked")

    def test_independent_paths_and_time(self):
        new = dict(self.data["inventory.json"][0], id="E", rights="limited", known=2)
        self.p["population"].append("E")
        self.data["inventory.json"].append(new)
        self.assertEqual(len(self.run_at()["pairs"]), 10)
        new.update(rights="inspect", known=1)
        self.assertRaises(Invalid, self.run_at)

    def test_cycle_and_independent_premise(self):
        model = self.data["C.json"]
        model["depends"] = ["A"]
        self.assertIn("unresolved cycle", str(self.run_at()["holds"]))
        self.p["grounding"] = [
            dict(
                view="C",
                model=hash_of(model),
                witness="independent observation",
                reviewer="other",
            )
        ]
        scan(self.data, self.record, 4)
        self.assertEqual(self.run_at()["standing"], "checked")

    def test_no_self_assessment(self):
        for key in ("receiving", "comparisons"):
            with self.subTest(key=key):
                row = self.scan[key][0]
                row["reviewer"] = "writer"
                self.assertIn("reconcile review evidence", str(self.run_at()["holds"]))
                row["reviewer"] = "review"

    def test_missing_and_exhausted(self):
        for change in (
            dict(visits=1),
            dict(pairs=1),
            dict(interval=0),
            dict(first=None),
            dict(owner=" "),
            dict(population=["A"]),
            dict(until=4),
        ):
            bad = {**self.record, "policy": dict(self.p, **change)}
            self.assertRaises(Invalid, check, self.data, bad)
        self.assertRaises(Invalid, check, self.data, self.record, 4, "wrong")
        self.assertRaises(Invalid, check, self.data, self.record, 4, None, "unknown")

    def test_interrupted_then_recovered(self):
        interrupted = scan(self.data, self.record, 3)
        interrupted["complete"] = False
        interrupted["comparisons"][2].update(result="shared", finding="finding")
        report = self.run_at()
        self.assertEqual(report["nextDue"], 12)
        self.assertEqual(report["standing"], "withheld")
        self.assertIn("recover finding", str(report["holds"]))
        self.record["findings"].append(finding())
        second = scan(self.data, self.record, 4)
        second["comparisons"][2].update(result="shared", finding="finding")
        retain(second)
        self.assertEqual(self.run_at()["standing"], "checked")
        self.assertIn("response overdue", str(self.run_at(10)["notify"]))
        second["comparisons"][2]["finding"] = "fresh-name"
        self.assertIn("repeat match changed finding", str(self.run_at()["holds"]))

    def test_deadlines(self):
        self.assertEqual(self.run_at(5)["standing"], "withheld")
        due = self.run_at(16)
        self.assertEqual(due["notify"][0]["overrun"], 4)
        self.assertEqual(due["nextDue"], 12)
        self.record["changeDue"] = 4
        self.assertIn("trigger overdue", str(self.run_at()["notify"]))

    def test_reduction_preserves_exceptions(self):
        row = self.scan["comparisons"][0]
        row.update(
            result="reduced",
            removed="old test",
            exceptions="local age",
            independence="retained",
            authority="principal",
            preserved=[dict(view=k, witness="case") for k in "ABCD"],
        )
        retain(self.scan)
        self.assertEqual(self.run_at()["standing"], "checked")
        row["preserved"].pop()
        self.assertIn("unverified consumer", str(self.run_at()["holds"]))

    def test_bounded_debt(self):
        allowance = allow(self.record)
        report = self.run_at()
        self.assertTrue(report["releaseBlocked"])
        self.assertEqual(report["standing"], "checked")
        self.assertEqual(report["exposure"]["total"], 3)
        self.assertIn("debt review", str(self.run_at(9)["notify"]))
        self.assertIn("debt expiry", str(self.run_at(17)["notify"]))
        for k, v in [
            ("contained", False),
            ("excluded", ["contract"]),
            ("class", "governance"),
            ("consumers", []),
            ("basis", "changed"),
            ("reversible", False),
        ]:
            old = allowance[k]
            allowance[k] = v
            self.assertEqual(self.run_at()["standing"], "withheld")
            allowance[k] = old
        allowance["until"] = 36
        self.assertRaises(Invalid, self.run_at)

    def test_concurrent_and_interrupted_debt(self):
        allow(self.record)
        charges = self.record["commitments"]
        charges[0]["state"] = "uncertain"
        self.assertEqual(self.run_at()["standing"], "withheld")
        charges.append(dict(charges[0], id="second", state="reserved"))
        self.assertEqual(self.run_at()["exposure"]["total"], 6)
        charges[0]["state"] = "spent"
        self.assertEqual(self.run_at()["standing"], "withheld")
        charges[1]["units"] = 1
        self.assertEqual(self.run_at()["standing"], "checked")

    def test_prior_partial_never_moves_clock(self):
        self.scan["comparisons"].pop(2)
        retain(self.scan)
        self.p["watch"]["by"] = 15
        self.data["C.json"]["revision"] = "2"
        self.assertEqual(self.run_at(8)["nextDue"], 7)
        scan(self.data, self.record, 11)
        report = self.run_at(11)
        self.assertIn(4, [a.get("overrun") for a in report["notify"]])
        self.assertTrue(report["releaseBlocked"])

    def test_bad_row_preserves_alert(self):
        self.scan["comparisons"][0]["reviewer"] = "writer"
        result = self.run_at(16)
        self.assertIn("review overdue", str(result["notify"]))
        self.assertIsNone(result["lastComplete"])

    def test_heartbeat_and_retention(self):
        self.p["watch"]["by"] = 9
        self.assertEqual(self.run_at(6)["standing"], "checked")
        self.p["watch"]["by"] = 11
        self.assertIn("timely detection", str(self.run_at(6)["holds"]))
        self.scan["retained"] = "wrong"
        self.assertIsNone(self.run_at()["lastComplete"])

    def test_shared_dependency_challenge(self):
        debt = allow(self.record)
        self.scan["comparisons"][5].update(result="shared", finding="finding")
        retain(self.scan)
        self.assertIn("outside verified owner", str(self.run_at()["holds"]))
        debt["consumers"].append(dict(view="D", evidence="checked"))
        self.record["findings"][0]["covers"].append(self.scan["comparisons"][5]["pair"])
        self.assertEqual(self.run_at()["standing"], "checked")
        self.record["commitments"][0]["at"] = 0
        self.assertRaisesRegex(Invalid, "predates", self.run_at)

    def test_unreserved_and_unanchored(self):
        allow(self.record)
        self.record["commitments"] = []
        self.assertIn("reassess allowance", str(self.run_at()["holds"]))
        self.scan["comparisons"][3]["result"] = "distinct"
        retain(self.scan)
        self.assertIn("recover the affected", str(self.run_at()["holds"]))

    def test_budget_changes(self):
        allow(self.record)
        budget = self.p["budget"]
        budget.update(until=50, limit=10, effective=4)
        self.record["budgets"].append(budget)
        self.assertRaisesRegex(Invalid, "renewal increases", self.run_at)
        budget.update(
            policy="p2",
            replaces=hash_of(self.record["budgets"][0]),
            priorExposure="3",
            remedy="retain",
        )
        self.assertIn(
            "reassess revised budget", {h["reason"] for h in self.run_at()["holds"]}
        )
        budget["replaces"] = "missing"
        self.assertRaisesRegex(Invalid, "unbound revision", self.run_at)
        budget["replaces"] = hash_of(self.record["budgets"][0])
        fresh = scan(self.data, self.record, 4)
        fresh["comparisons"][3].update(result="shared", finding="finding")
        retain(fresh)
        item = self.record["findings"][0]
        item["reassessments"] = [
            dict(
                at=4,
                basis=fresh["basis"],
                policy="p2",
                authority="principal",
                assessor="review",
                evidence="all consumers",
                covers=item["covers"],
            )
        ]
        new = self.run_at()
        self.assertEqual(new["standing"], "checked")
        self.assertEqual(new["exposure"]["total"], 3)

        item["allowance"]["until"] = 36
        self.assertRaisesRegex(Invalid, "invalid allowance window", self.run_at)

    def test_independence_of_owner(self):
        self.p["owner"] = "lead"
        self.p["grounding"] = [
            dict(
                view="C",
                model=hash_of(self.data["C.json"]),
                reviewer="lead",
                witness="source",
            )
        ]
        self.assertRaisesRegex(Invalid, "grounding", self.run_at)
        self.p["grounding"] = []
        f = finding()
        f.update(
            status="resolved",
            assessor="solo",
            owner="solo",
            preservation="claim",
            obligationsMet=True,
            decisionAt=4,
        )
        self.record["findings"].append(f)
        self.assertRaisesRegex(Invalid, "obligations", self.run_at)

    def test_new_pair_reopens_one_carrier(self):
        self.scan["comparisons"][3].update(result="shared", finding="finding")
        retain(self.scan)
        item = dict(
            finding(),
            covers=[self.scan["comparisons"][3]["pair"]],
            status="resolved",
            assessor="review",
            preservation="retained",
            obligationsMet=True,
            decisionAt=3,
            basis=self.scan["basis"],
        )
        self.record["findings"].append(item)
        self.assertFalse(self.run_at()["releaseBlocked"])
        second = scan(self.data, self.record, 4)
        second["comparisons"][3].update(result="shared", finding="finding")
        retain(second)
        self.assertFalse(self.run_at()["releaseBlocked"])
        second["comparisons"][5].update(result="shared", finding="finding")
        retain(second)
        for state in ("optional", "resolved"):
            item["status"] = state
            self.assertIn("reassess disposition", str(self.run_at()["holds"]))
            self.assertIn("response overdue", str(self.run_at(10)["notify"]))
        item["reassessments"] = [
            dict(
                at=4,
                assessor="review",
                basis=second["basis"],
                evidence="checked",
                covers=item["covers"][:],
            )
        ]
        self.assertTrue(self.run_at()["releaseBlocked"])
        item["reassessments"][0]["covers"].append(second["comparisons"][5]["pair"])
        self.assertFalse(self.run_at()["releaseBlocked"])
        latest = item["reassessments"][0]
        latest["basis"] = "stale"
        self.assertTrue(self.run_at()["releaseBlocked"])
        latest["basis"] = second["basis"]
        latest["covers"].append("unreported")
        self.assertIn(
            "recover the affected comparisons",
            {h["reason"] for h in self.run_at()["holds"]},
        )
        latest["covers"].pop()
        self.data["C.json"]["revision"] = "2"
        revision = scan(self.data, self.record, 5)
        revision["comparisons"] = deepcopy(second["comparisons"])
        retain(revision)
        self.p["watch"]["by"] = 7
        self.assertTrue(self.run_at(5)["releaseBlocked"])
        item["reassessments"].append(
            dict(latest, at=5, basis=revision["basis"], evidence="revision 2")
        )
        self.assertNotEqual(item["basis"], revision["basis"])
        self.assertFalse(self.run_at(5)["releaseBlocked"])
        del item["basis"]
        self.assertRaisesRegex(Invalid, "missing basis", self.run_at, 5)

    def test_revision_after_original_response_due(self):
        debt = allow(self.record)
        debt.update(review=13, until=15)
        self.p["watch"]["by"] = 10
        budget = self.p["budget"]
        budget.update(
            effective=9,
            policy="p2",
            replaces=hash_of(self.record["budgets"][0]),
            priorExposure="3",
            remedy="retain",
        )
        self.record["budgets"].append(budget)
        fresh = scan(self.data, self.record, 9)
        fresh["comparisons"][3].update(result="shared", finding="finding")
        retain(fresh)
        item = self.record["findings"][0]
        self.assertEqual(self.run_at(9)["standing"], "withheld")
        item["reassessments"] = [
            dict(
                at=9,
                basis=fresh["basis"],
                policy="p2",
                authority="principal",
                assessor="review",
                evidence="all consumers",
                covers=item["covers"],
            )
        ]
        observed = self.run_at(9)
        self.assertEqual(observed["standing"], "checked")
        self.assertEqual(observed["notify"], [])
        self.assertEqual(observed["exposure"]["total"], 3)
        del item["reassessments"][0]["policy"]
        self.assertRaisesRegex(Invalid, "missing policy", self.run_at, 9)
        item["reassessments"][0]["policy"] = "p"
        self.assertRaisesRegex(Invalid, "policy at decision", self.run_at, 9)

    def test_shorter_budget_preserves_original_allowance(self):
        debt = allow(self.record)
        original = deepcopy(debt)
        budget = self.p["budget"]
        budget.update(
            effective=4,
            policy="p2",
            until=8,
            replaces=hash_of(self.record["budgets"][0]),
            priorExposure="3",
            remedy="stop at 8",
        )
        self.record["budgets"].append(budget)
        fresh = scan(self.data, self.record, 4)
        fresh["comparisons"][3].update(result="shared", finding="finding")
        retain(fresh)
        item = self.record["findings"][0]
        self.assertIn(
            "reassess revised budget", {h["reason"] for h in self.run_at()["holds"]}
        )
        item["reassessments"] = [
            dict(
                at=4,
                basis=fresh["basis"],
                policy="p2",
                authority="principal",
                assessor="review",
                evidence="all consumers",
                covers=item["covers"],
            )
        ]
        self.assertEqual(self.run_at()["standing"], "checked")
        self.p["watch"]["by"] = 7
        self.assertIn(
            "timely detection and containment unestablished",
            {h["reason"] for h in self.run_at()["holds"]},
        )
        self.p["watch"]["by"] = 9
        expired = self.run_at(8)
        self.assertIn("exhausted allowance", {h["reason"] for h in expired["holds"]})
        self.assertIn(
            ("debt horizon", 8),
            {(a["reason"], a.get("due")) for a in expired["notify"]},
        )
        self.assertEqual(item["allowance"], original)

    def test_charge_in_superseded_gap(self):
        allow(self.record, amount=2)
        first = self.record["budgets"][0]
        second = dict(
            first,
            policy="p2",
            effective=4,
            until=8,
            replaces=hash_of(first),
            priorExposure="2",
            remedy="stop at 8",
        )
        third = dict(
            first,
            policy="p3",
            effective=10,
            replaces=hash_of(second),
            priorExposure="3",
            remedy="prior review",
        )
        self.record["budgets"].extend([second, third])
        self.p["budget"] = third
        self.p["watch"]["by"] = 11
        item = self.record["findings"][0]
        item["allowance"]["review"] = 13
        latest = scan(self.data, self.record, 10)
        latest["comparisons"][3].update(result="shared", finding="finding")
        retain(latest)
        item["reassessments"] = [
            dict(
                at=10,
                basis=latest["basis"],
                policy="p3",
                authority="principal",
                assessor="review",
                evidence="checked",
                covers=item["covers"],
            )
        ]
        charge = dict(
            self.record["commitments"][0], id="two", units=1, at=9, state="spent"
        )
        self.record["commitments"].append(charge)
        for when, late in ((7, False), (8, True), (10, False), (9, True)):
            charge["at"] = when
            result = self.run_at(10)
            self.assertEqual(result["exposure"]["total"], 3)
            self.assertEqual(result["standing"], "withheld" if late else "checked")
            self.assertEqual(
                [
                    (e["subject"], e["due"], e["overrun"])
                    for e in result["notify"]
                    if e["reason"] == "late commitment"
                ],
                [("two", 8, when - 8)] if late else [],
            )
        event = next(e for e in result["notify"] if e["reason"] == "late commitment")
        self.record["remedies"] = [
            dict(
                id=event["id"],
                authority="principal",
                assessor="review",
                at=10,
                evidence="independent correction",
            )
        ]
        fixed = self.run_at(10)
        self.assertEqual(fixed["standing"], "checked")
        self.assertEqual(fixed["exposure"]["total"], 3)
        self.assertEqual(fixed["notify"][0]["remedy"], "independent correction")
        self.assertTrue(fixed["releaseBlocked"])

    def test_reopen_after_original_deadline(self):
        row = self.scan["comparisons"][3]
        row.update(result="shared", finding="finding")
        retain(self.scan)
        item = dict(
            finding(),
            status="resolved",
            assessor="review",
            preservation="exceptions",
            obligationsMet=True,
            decisionAt=3,
            basis=self.scan["basis"],
            covers=[row["pair"]],
        )
        self.record["findings"].append(item)
        self.p["watch"]["by"] = 12
        second = scan(self.data, self.record, 11)
        for i in (3, 5):
            second["comparisons"][i].update(result="shared", finding="finding")
        retain(second)
        second["complete"] = False
        self.assertIn(
            "reassess disposition", {a["reason"] for a in self.run_at(11)["holds"]}
        )
        second["complete"] = True
        fresh = second["comparisons"][5]["pair"]
        report = self.run_at(11)
        self.assertEqual(
            [a["reason"] for a in report["notify"]], ["reassess disposition"]
        )
        self.assertTrue(report["releaseBlocked"])
        self.p["watch"]["by"] = 19
        pending = self.run_at(18)
        self.assertEqual(
            [
                (a["due"], a["overrun"])
                for a in pending["notify"]
                if a["reason"] == "response overdue"
            ],
            [(17, 1)],
        )
        again = dict(
            at=11,
            assessor="review",
            basis=second["basis"],
            evidence="also checked",
            covers=[row["pair"], fresh],
        )
        item["reassessments"] = [again]
        self.p["watch"]["by"] = 12
        self.assertFalse(self.run_at(11)["releaseBlocked"])
        self.assertEqual(item["decisionAt"], 3)
        again["at"] = 10
        self.assertRaisesRegex(Invalid, "unobserved response", self.run_at, 11)
        again["at"] = 18
        self.p["watch"]["by"] = 19
        late = self.run_at(18)
        self.assertEqual(
            [
                (a["due"], a["overrun"])
                for a in late["notify"]
                if a["reason"] == "late response"
            ],
            [(17, 1)],
        )
        self.assertTrue(late["releaseBlocked"])

    def test_debt_new_pair_same_dependents(self):
        allow(self.record)
        item = self.record["findings"][0]
        second = scan(self.data, self.record, 4)
        for i in (3, 0):
            second["comparisons"][i].update(result="shared", finding="finding")
        retain(second)
        self.assertIn(
            "reassess allowance", {h["reason"] for h in self.run_at()["holds"]}
        )
        self.assertEqual(self.run_at()["standing"], "withheld")
        item["reassessments"] = [
            dict(
                at=4,
                assessor="review",
                basis=second["basis"],
                authority="principal",
                policy="p",
                evidence="verified allowance",
                covers=[second["comparisons"][i]["pair"] for i in (3, 0)],
            )
        ]
        self.assertEqual(self.run_at()["standing"], "checked")
        self.assertTrue(self.run_at()["releaseBlocked"])
        item["reassessments"][0]["authority"] = "writer"
        self.assertRaisesRegex(Invalid, "unmandated reassessment", self.run_at)
        item["reassessments"][0]["authority"] = "principal"
        item["reassessments"][0]["assessor"] = "writer"
        self.assertRaisesRegex(Invalid, "dependent reassessment", self.run_at)

    def test_each_violation_reaches_owner(self):
        self.record["findings"] = [
            dict(finding(name), status=state)
            for name, state in [
                ("one", "violation"),
                ("two", "violation"),
                ("three", "disputed"),
            ]
        ]
        self.assertEqual(
            {
                a["subject"]
                for a in self.run_at()["notify"]
                if a["reason"] == "correct or resolve"
            },
            {"one", "two", "three"},
        )

    def test_receiving_failure_and_reassessment(self):
        self.scan["receiving"][0]["result"] = "indeterminate"
        retain(self.scan)
        self.assertIn("receiving test unresolved", str(self.run_at()["holds"]))
        scan(self.data, self.record, 3)
        self.assertEqual(self.run_at()["standing"], "checked")

    def test_missed_review_then_verified_remedy(self):
        self.p["watch"]["by"] = 11
        self.record["scans"].clear()
        scan(self.data, self.record, 8)
        report = self.run_at(9)
        self.assertTrue(report["releaseBlocked"])
        event = next(a for a in report["notify"] if a["reason"] == "late comparison")
        self.record["remedies"] = [
            dict(
                id=event["id"],
                authority="principal",
                assessor="review",
                at=9,
                evidence="remedied",
            )
        ]
        fixed = self.run_at(9)
        self.assertFalse(fixed["releaseBlocked"])
        self.assertEqual(fixed["notify"][0]["overrun"], 1)
        self.record["remedies"][0]["assessor"] = "writer"
        self.assertRaisesRegex(Invalid, "remedy", self.run_at, 9)

    def test_barred_false_optimisation(self):
        item = finding()
        self.record["findings"].append(item)
        item.update(
            status="optional",
            preservation="claim",
            assessor="review",
            obligationsMet=False,
            decisionAt=3,
        )
        self.assertRaises(Invalid, self.run_at)


if __name__ == "__main__":
    unittest.main(verbosity=2)
