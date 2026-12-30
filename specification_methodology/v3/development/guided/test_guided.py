"""Read-only controls. All assignments, attestations and people here are fictional."""

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from copy import deepcopy
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import builder as b
import demo as f
import formats

HERE = Path(__file__).resolve().parent


def inspect(w, r, root=f.DATA, at=f.NOW, reader=f.READER, prior=None, peers=()):
    return b.assess(w, root, at, reader, r, b.hash_of(r) if r else None, prior, peers)


def revision(w, r):
    new = deepcopy(w)
    new["scope"].update(revision="r2", predecessor=b.hash_of(w))
    new["payload"]["changes"] = ["Correct an earlier reading."]
    return new, dict(work=w, authority=r)


class Trial(unittest.TestCase):
    def setUp(self):
        self.w = f.model()
        self.r = f.simulate(self.w, True)
        self.p = self.w["payload"]
        self.e = self.r["ethics"]

    def read(self, **kwargs):
        return inspect(self.w, self.r, **kwargs)

    def ethics(self):
        return self.read()["constitutional"]

    def test_schema_replay(self):
        for key, schema in formats.contracts().items():
            b.Draft202012Validator.check_schema(schema)
            self.assertEqual(schema, b.load(HERE / (key + ".schema.json")))

    def test_scoped_guidance(self):
        for name, path in [("sdlc","/purpose/defeater"),("worldmodel","/payload/ledger")]:
            stage = next(s for s in b.RULES[name]["stages"] if s["stage"] == "assure")
            self.assertEqual(b.guide(name,stage)["evidenceAt"], [path])
        with self.assertRaisesRegex(b.Invalid, r"scope\.author"):
            b.start("worldmodel", "owner", "context", "ref", "one", "author\n")
        forged = deepcopy(self.r)
        forged["assignments"][5]["producer"] = "author\n"
        with self.assertRaisesRegex(b.Invalid, r"authority .*producer"):
            inspect(self.w, forged)
        self.p["claims"][0]["evidence"] = []
        with self.assertRaisesRegex(b.Invalid,"evidence"):
            self.read()

    def test_profiles_and_starter(self):
        for profile in ("worldmodel", "sdlc"):
            w = b.start(profile, "owner", "context", "ref", "one", "author")
            d = inspect(w, None)
            self.assertEqual(len(d["assessment"]["held"]), 7)
            self.assertTrue(w["payload"]["gaps"])
            self.assertFalse(d["assessment"]["accepted"])
            q = d["assessment"]["next"]
            self.assertIn(q["member"], b.MEMBERS)
            self.assertTrue(q["disprove"] and q["expected"] and q["returnTo"])
            self.assertEqual(d["standing"], "withheld")
            self.assertFalse(d["mayLaunch"])
        w = f.software()
        r = f.simulate(w)
        self.assertEqual(inspect(w, r)["standing"], "assessed_handover")
        self.assertIsNone(inspect(w, r)["measured"])
        w["payload"]["implementation"] = []
        self.assertEqual(
            inspect(w, f.simulate(w))["assessment"]["next"]["stage"], "code"
        )

    def test_no_false_positive(self):
        self.assertTrue(self.ethics()["permission"])
        self.assertFalse(self.read()["mayLaunch"])
        self.assertFalse(inspect(self.w, None)["assessment"]["accepted"])
        with self.assertRaisesRegex(b.Invalid, "unverified"):
            b.assess(self.w, f.DATA, 420, "reader", self.r, "0" * 64)
        self.r["issuer"] = "author"
        with self.assertRaisesRegex(b.Invalid, "self-issued"):
            self.read()

    def test_every_stage_required(self):
        for i, row in enumerate(self.w["returns"]):
            new = deepcopy(self.w)
            del new["returns"][i]
            check = inspect(new, self.r)
            self.assertEqual(check["assessment"]["next"]["stage"], row["stage"])
            self.assertFalse(check["constitutional"]["permission"])
            self.assertTrue(check["assessment"]["held"][row["stage"]]["canPresent"])
        self.w["returns"] = []
        self.assertEqual(len(self.read()["assessment"]["held"]), 7)

    def test_substitution(self):
        for field, new in [
            ("result", None),
            ("result", "indeterminate"),
            ("producer", "author"),
            ("predicate", "wrong"),
            ("artifact", "/no"),
            ("parents", {}),
            ("subjectDigest", "f" * 64),
            ("assignment", "other"),
        ]:
            w, r = deepcopy((self.w, self.r))
            row = w["returns"][5]
            row[field] = new
            r["assignments"][5]["endorsement"] = b.hash_of(row)
            self.assertEqual(
                set(inspect(w, r)["assessment"]["held"]), {"assure", "maintain"}, field
            )
        self.w["returns"][5]["limitations"] = []
        self.assertIn(
            "attestation", self.read()["assessment"]["held"]["assure"]["reasons"]
        )

    def test_assessor_and_grants(self):
        for field, value in (
            ("independence", None),
            ("controller", "delivery"),
            ("producer", "author"),
            ("until", 420),
        ):
            r = deepcopy(self.r)
            r["assignments"][5][field] = value
            self.assertIn("assure", inspect(self.w, r)["assessment"]["held"])
        with self.assertRaisesRegex(b.Invalid, "inactive"):
            self.read(at=500)

    def test_missing_artifact_and_gaps(self):
        self.p["gaps"] = ["Where is the other channel?"]
        self.assertIn(
            "construct", inspect(self.w, f.simulate(self.w))["assessment"]["held"]
        )
        self.w["payload"] = b.start("worldmodel", "a", "b", "c", "d", "e")["payload"]
        self.assertEqual(inspect(self.w, f.simulate(self.w))["standing"], "withheld")
        self.w["payload"] = {"narrative": "Trust me."}
        with self.assertRaises(b.Invalid):
            inspect(self.w, None)

    def test_ledger_and_surfaces(self):
        for key in formats.ASPECTS:
            new = deepcopy(self.w)
            del new["payload"]["entities"][0]["surfaces"][key]
            with self.assertRaisesRegex(b.Invalid, key):
                inspect(new, None)
        self.p["claims"][0]["standing"] = "proposal"
        with self.assertRaisesRegex(b.Invalid, "unqualified"):
            inspect(self.w, None)
        self.p["claims"][0]["standing"] = "qualified"
        cut = self.p["entities"][0]["surfaces"]["authority"]
        cut["entry"] = "entry-covered"
        with self.assertRaisesRegex(b.Invalid, "surface"):
            inspect(self.w, None)
        cut.update(status="unknown", entry=None)
        with self.assertRaisesRegex(b.Invalid, "unresolved"):
            inspect(self.w, None)
        self.p["standing"] = "draft"
        self.assertFalse(inspect(self.w, f.simulate(self.w))["measured"]["complete"])

    def test_duplicate_or_unresolved(self):
        for raw in ('{"ok":false,"ok":true}', "[NaN]", "[1e400]"):
            with self.assertRaises(b.Invalid):
                b.decode(raw)
        self.w["returns"].append(dict(self.w["returns"][0], result=None))
        with self.assertRaisesRegex(b.Invalid, "duplicate"):
            self.read()
        self.w["returns"].pop()
        self.w["returns"][0]["evidence"] = ["/payload/absent"]
        with self.assertRaisesRegex(b.Invalid, "unresolved evidence"):
            self.read()

    def test_witness_subject(self):
        other = deepcopy(self.p["entities"][0])
        other["id"] = "other"
        self.p["entities"].append(other)
        self.p["observations"][0]["subject"] = "other"
        with self.assertRaisesRegex(b.Invalid, "unbound evidence"):
            inspect(self.w, None)

    def test_source_mutations(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "view"
            root.mkdir()
            for source in f.DATA.glob("*.json"):
                shutil.copyfile(source, root / source.name)
            item = root / "coverage.json"
            for content, expected in [
                (False, "changed"),
                (1, "changed"),
                ("move", "unresolved"),
                (True, "revision_changed"),
                (None, "unavailable"),
            ]:
                if content is None:
                    item.unlink()
                else:
                    f.save(
                        item,
                        {"moved": True} if content == "move" else {"complete": content},
                    )
                m = self.read(root=root)["measured"]
                self.assertEqual(m["fields"]["coverage"], expected)
                self.assertEqual(m["reopen"], ["covered", "hold"])
                self.assertEqual(m["unaffected"], ["late", "schedule"])
            item.symlink_to(f.DATA / "coverage.json")
            with self.assertRaisesRegex(b.Invalid, "symbolic"):
                self.read(root=root)
            self.r["access"][0]["until"] = 420
            self.assertEqual(
                self.read(root=root)["measured"]["fields"]["coverage"],
                "access_withheld",
            )
        self.assertEqual(self.read(reader="other")["measured"]["unaffected"], [])

    def test_clock_and_cut(self):
        r = deepcopy(self.r)
        r["ethics"] = None
        m = inspect(self.w, r, at=300)["measured"]
        self.assertEqual(m["fields"]["later"], "not_yet_known")
        self.assertEqual(m["reopen"], ["late"])
        self.p["claims"][1]["evidence"].append("later")
        with self.assertRaisesRegex(b.Invalid, "future evidence"):
            inspect(self.w, None)

    def test_impact_and_cycles(self):
        claims = b.index(self.p["claims"])
        claims["covered"]["depends"] = ["hold"]
        self.assertEqual(b.impact(claims, ["coverage"]), ["covered", "hold"])
        for start in ("coverage", "receipt", "service", "later", "hold"):
            full = {start}
            for _ in claims:
                full.update(
                    k
                    for k, c in claims.items()
                    if full.intersection(c["depends"] + c["evidence"] + c["contrary"])
                )
            self.assertEqual(set(b.impact(claims, [start])), full & claims.keys())

    def test_change_meaning_then_reassess(self):
        w, prior = revision(self.w, self.r)
        w["payload"]["claims"][0]["statement"] = "Only the local inbox is covered."
        r = f.simulate(w, True, self.r)
        d = inspect(w, r, prior=prior)
        self.assertEqual(d["measured"]["reopen"], ["covered", "hold"])
        self.assertEqual(d["assessment"]["next"]["stage"], "interpret")
        self.assertTrue(all(x == "matched" for x in d["measured"]["fields"].values()))
        for key in ("covered", "hold"):
            r["rechecked"].append(
                dict(claim=key, at=420, assessor="reviewer", reason="Reviewed narrower scope.")
            )
        self.assertTrue(inspect(w, r, prior=prior)["measured"]["complete"])
        with self.assertRaisesRegex(b.Invalid, "previous handover"):
            inspect(w, r)
        w["purpose"]["question"] = "Why was it late?"
        r = f.simulate(w, True, self.r)
        self.assertEqual(len(inspect(w, r, prior=prior)["measured"]["reopen"]), 4)

    def test_republication_keeps_owed_assessments(self):
        second, initial = revision(self.w, self.r)
        second["payload"]["claims"][0]["reasoning"] = "Only the selected inbox."
        second_reg = f.simulate(second, True, self.r)

        def completed(reg, *names):
            out = deepcopy(reg)
            out["rechecked"] = [
                dict(claim=n, at=420, assessor="reviewer", reason="Compared this revision.")
                for n in names
            ]
            return out

        third = deepcopy(second)
        third["scope"].update(revision="r3", predecessor=b.hash_of(second))
        third["payload"]["changes"] = ["Republish."]
        for supplied, owed in [
            ([], ["covered", "hold"]),
            (["covered"], ["hold"]),
            (["hold"], ["covered", "hold"]),
            (["covered", "hold"], []),
        ]:
            previous = completed(second_reg, *supplied)
            prior = dict(work=second, authority=previous, history=[initial])
            reg = f.simulate(third, True, previous)
            report = inspect(third, reg, prior=prior)
            self.assertEqual(report["measured"]["reopen"], owed)
            self.assertEqual(report["constitutional"]["permission"], not owed)
            self.assertIn("schedule", report["measured"]["unaffected"])
            final = inspect(third, completed(reg, *owed), prior=prior)
            self.assertEqual(final["standing"], "assessed_handover")
            self.assertFalse(final["mayLaunch"])

        with self.assertRaisesRegex(b.Invalid, "previous handover required"):
            inspect(third, reg, prior=dict(work=second, authority=previous))
        with self.assertRaisesRegex(b.Invalid, "previous binding mismatch"):
            inspect(third, reg, prior=dict(prior, authority=second_reg))
        altered = deepcopy(prior)
        altered["history"][0]["authority"]["issuer"] = "other"
        with self.assertRaisesRegex(b.Invalid, "previous binding mismatch"):
            inspect(third, reg, prior=altered)

    def test_repeated_open_claim_and_changed_ledger(self):
        prior, history = self.w, []
        auth = self.r
        for number in range(2, 6):
            now = deepcopy(prior)
            now["scope"].update(revision="r" + str(number), predecessor=b.hash_of(prior))
            now["payload"]["changes"] = ["Review timing." if number == 2 else "Republish."]
            if number == 2:
                b.index(now["payload"]["ledger"], "claim")["covered"]["position"] = 299
                with self.assertRaisesRegex(b.Invalid, "future evidence"):
                    b.check_shape(now, {})
                b.index(now["payload"]["ledger"], "claim")["covered"]["position"] = 301
                with self.assertRaisesRegex(b.Invalid, "future assessment"):
                    b.check_shape(now, {})
                b.index(now["payload"]["ledger"], "claim")["hold"]["position"] = 301
            reg = f.simulate(now, True, auth)
            path = dict(work=prior, authority=auth, history=history)
            answer = inspect(now, reg, prior=path)
            self.assertEqual(answer["measured"]["reopen"], ["covered", "hold"])
            self.assertFalse(answer["constitutional"]["permission"])
            history.append(dict(work=prior, authority=auth))
            prior, auth = now, reg

    def test_earliest_cutoff_reaches_all_dependencies(self):
        claims = b.index(self.p["claims"])
        obs = b.index(self.p["observations"])
        entries = b.index(self.p["ledger"], "claim")
        claims["covered"]["depends"] = ["schedule"]
        claims["schedule"]["depends"] = ["covered"]
        entries["covered"]["position"] = entries["schedule"]["position"] = 420
        for field in ("evidence", "contrary"):
            claims["schedule"][field].append("later")
            with self.assertRaisesRegex(b.Invalid, "future evidence through schedule for hold"):
                inspect(self.w, None)
            claims["schedule"][field].pop()
        obs["service"]["known"] = 301
        with self.assertRaisesRegex(b.Invalid, "future evidence through schedule for hold"):
            inspect(self.w, None)
        obs["service"]["known"] = 300
        with self.assertRaisesRegex(b.Invalid, "future assessment"):
            b.check_shape(self.w, {})
        entries["hold"]["position"] = 420
        b.check_shape(self.w, {})
        self.assertEqual(b.impact(claims, ["service"]), ["covered", "hold", "schedule"])

    def test_instance_needs_contemporaneous_evidence(self):
        self.e["decision"]["at"] = 419
        self.assertIsNone(self.ethics()["reservedDecision"])
        self.assertFalse(self.ethics()["permission"])
        self.e["decision"]["at"] = 420
        self.assertTrue(self.ethics()["permission"])

    def test_recheck_can_replace_expired_assignment(self):
        second, initial = revision(self.w, self.r)
        second["payload"]["claims"][0]["reasoning"] = "Only the selected inbox."
        reg = f.simulate(second, True, self.r)
        assignment = b.index(reg["assignments"], "stage")["assure"]
        assignment["until"] = 421
        reg["rechecked"] = [
            dict(claim=n, at=420, assessor="reviewer", reason="Reviewed the changed scope.")
            for n in ("covered", "hold")
        ]
        self.assertTrue(inspect(second, reg, prior=initial)["measured"]["complete"])
        third, previous = revision(second, reg)
        third["scope"]["revision"] = "r3"
        previous["history"] = [initial]
        current = f.simulate(third, True, reg)
        self.assertTrue(inspect(third, current, prior=previous)["measured"]["complete"])
        def reread():
            return inspect(third, current, at=421, prior=previous)
        self.assertTrue(reread()["measured"]["complete"])
        current["rechecked"] = deepcopy(reg["rechecked"])
        self.assertTrue(reread()["measured"]["complete"])
        b.index(third["payload"]["ledger"], "claim")["covered"]["position"] = 301
        b.index(third["payload"]["ledger"], "claim")["hold"]["position"] = 301
        current = f.simulate(third, True, reg)
        current["rechecked"] = deepcopy(reg["rechecked"])
        self.assertTrue(reread()["measured"]["complete"])
        b.index(current["assignments"], "stage")["assure"]["endorsement"] = "0"*64
        self.assertFalse(reread()["measured"]["complete"])

    def test_post_judgment_disclosure_or_receipt(self):
        for field, clock in [("disclosures", "at"), ("deliveries", "observed")]:
            e = deepcopy(self.e)
            e[field][1][clock] = 421
            r = dict(self.r, ethics=e)
            before = inspect(self.w, r, at=421)["constitutional"]
            self.assertIsNone(before["reservedDecision"])
            self.assertFalse(before["permission"])
            e["decision"]["at"] = 421
            e["decision"]["subjectDigest"] = b.decision_subject(self.w, r)
            self.assertEqual(inspect(self.w, r, at=421)["constitutional"]["reservedDecision"], "satisfied")

    def test_petition_requires_disputed_duty(self):
        e = self.e
        e["question"] = e["decision"]["question"] = "Can the student dispute the office reply?"
        e["petitions"] = ["student"]
        self.assertFalse(self.ethics()["permission"])
        link = dict(person="student", event="reply-student", obligor="office", at=320)
        e["petitions"] = [link]
        e["decision"]["subjectDigest"] = b.decision_subject(self.w, self.r)
        self.assertTrue(self.ethics()["permission"])
        link["at"] = 421
        self.assertFalse(self.read(at=421)["constitutional"]["permission"])
        link["at"] = 320
        e["history"][1].update(id="registration", obligor="registrar")
        e["deliveries"][1].update(event="registration")
        self.assertFalse(self.ethics()["permission"])
        e["paths"][1]["examiner"] = "office"
        self.assertEqual(self.ethics()["unassigned"], ["student"])
        self.assertFalse(self.ethics()["permission"])
        link["event"] = "registration"
        self.assertFalse(self.ethics()["permission"])

    def test_duty_bearer_cannot_examine_or_control_own_remedy(self):
        self.e["petitions"] = [dict(person="student", event="reply-student", obligor="office", at=320)]
        self.e["decision"]["subjectDigest"] = b.decision_subject(self.w, self.r)
        path = self.e["paths"][1]
        for key in ("examiner", "controller"):
            actor = path[key]
            path[key] = "office"
            report = self.read()
            self.assertEqual(report["standing"], "assessed_handover")
            result = report["constitutional"]
            self.assertEqual(result["remedies"]["student"], "falsified")
            self.assertEqual(result["remedies"]["claimant"], "satisfied")
            self.assertFalse(result["permission"])
            self.e["searchComplete"] = False
            self.assertEqual(self.ethics()["remedies"]["student"], "indeterminate")
            path[key] = actor
            self.e["searchComplete"] = True
        self.assertTrue(self.ethics()["permission"])
        self.e["history"].append(dict(self.e["history"][1], id="appeal", obligor="appeals"))
        self.assertEqual(self.ethics()["remedies"]["student"], "satisfied")
        self.e["petitions"].append(dict(person="student", event="appeal", obligor="appeals", at=320))
        self.assertEqual(self.ethics()["remedies"]["student"], "falsified")
        self.e["petitions"].pop()
        self.e["history"].pop()
        self.e["history"].pop()
        self.e["deliveries"].pop()
        self.assertEqual(self.ethics()["remedies"]["student"], "indeterminate")
        self.assertFalse(self.ethics()["permission"])


    def test_prior_assurance_needs_parents_and_allows_repeated_review(self):
        second, first = revision(self.w, self.r)
        second["payload"]["claims"][0]["reasoning"] = "Only this inbox."
        reg = f.simulate(second, True, self.r)
        reg["rechecked"] = [dict(claim=n, at=420, assessor="reviewer", reason="Compared.")
                            for n in ("covered", "hold")]
        assurance = b.index(reg["assignments"], "stage")["assure"]
        assurance["start"] = 421
        for item in reg["rechecked"]:
            item["at"] = 421

        def read_again(at, recheck):
            work, prior = revision(second, reg)
            work["scope"]["revision"] = "r3"
            prior["history"] = [first]
            current = f.simulate(work, True, reg)
            if recheck:
                current["rechecked"] = [dict(r, at=420) for r in reg["rechecked"]]
            return inspect(work, current, prior=prior, at=at)["measured"]["complete"]

        self.assertFalse(read_again(420, False))
        self.assertTrue(read_again(420, True))
        self.assertTrue(read_again(421, True))
        self.assertTrue(read_again(421, False))
        receipt = b.index(second["returns"], "stage")["assure"]
        receipt["parents"] = {}
        assurance["endorsement"] = b.hash_of(receipt)
        self.assertFalse(read_again(421, False))
        self.assertTrue(read_again(421, True))

    def test_expanded_instance_requires_fresh_human_decision(self):
        e = self.e
        e["disclosures"].append(dict(reader="other", subject="case", candidates=["tutor"], at=310))
        e["paths"].append(dict(e["paths"][1], person="tutor"))
        self.assertIsNone(self.ethics()["reservedDecision"])
        self.assertFalse(self.ethics()["permission"])
        e["decision"]["subjectDigest"] = b.decision_subject(self.w, self.r)
        self.assertTrue(self.ethics()["permission"])

    def test_unrelated_request_cannot_clear_a_lead(self):
        e = self.e
        e["history"][1].update(id="register", obligor="registrar")
        e["deliveries"][1].update(event="register")
        e["paths"][1]["examiner"] = "office"
        e["petitions"] = ["student", dict(person="student", event="register", obligor="registrar", at=320)]
        e["decision"]["subjectDigest"] = b.decision_subject(self.w, self.r)
        self.assertEqual(self.ethics()["unassigned"], ["student"])
        self.assertFalse(self.ethics()["permission"])

    def test_bounded_validation_report(self):
        self.p["entities"] = [{} for _ in range(42)]
        with self.assertRaises(b.Invalid) as raised:
            self.read()
        report = b.rejection(raised.exception)
        self.assertEqual(len(report["issues"]), 32)
        self.assertGreater(report["omitted"], 0)
        self.assertEqual(report["omitted"] + 32, report["total"])
        self.assertFalse(report["mayLaunch"])

    def test_recheck_has_its_own_authority_and_clock(self):
        work, prior = revision(self.w, self.r)
        work["payload"]["claims"][0]["reasoning"] = "Narrower inbox."
        reg = f.simulate(work, True, self.r)
        reg["rechecked"] = [dict(claim=n, assessor="reviewer", reason="Compared.", at=421)
                            for n in ("covered", "hold")]
        def report():
            return inspect(work, reg, at=422, prior=prior)
        self.assertTrue(report()["measured"]["complete"])
        self.assertIsNone(report()["constitutional"]["reservedDecision"])
        decision = reg["ethics"]["decision"]
        decision["subjectDigest"] = b.decision_subject(work, reg)
        self.assertFalse(report()["constitutional"]["permission"])
        decision["at"] = 421
        decision["subjectDigest"] = b.decision_subject(work, reg)
        self.assertTrue(report()["constitutional"]["permission"])
        b.index(reg["assignments"], "stage")["assure"]["start"] = 422
        self.assertFalse(report()["measured"]["complete"])
        reg["rechecked"][0]["at"] = 422
        self.assertEqual(report()["measured"]["reopen"], ["hold"])

    def test_dependent_review_cannot_precede_correction(self):
        second, first = revision(self.w, self.r)
        entries = second["payload"]["ledger"]
        entries.append(dict(b.index(entries, "claim")["covered"], id="correction", position=421))
        reg = f.simulate(second, True, self.r)
        reg["rechecked"] = [dict(claim=n, assessor="reviewer", reason="Compared.", at=t)
                            for n, t in [("covered", 421), ("hold", 420)]]
        reg["ethics"]["decision"]["at"] = 421
        reg["ethics"]["decision"]["subjectDigest"] = b.decision_subject(second, reg)
        report = inspect(second, reg, at=422, prior=first)
        self.assertEqual(report["measured"]["reopen"], ["hold"])
        self.assertEqual(report["measured"]["reassessFrom"]["hold"], 421)
        self.assertFalse(report["constitutional"]["permission"])
        third, prior = revision(second, reg)
        third["scope"]["revision"] = "r3"
        prior["history"] = [first]
        current = f.simulate(third, True, reg)
        def read():
            return inspect(third, current, at=422, prior=prior)["measured"]
        self.assertEqual(read()["reopen"], ["hold"])
        current["rechecked"] = [deepcopy(reg["rechecked"][1])]
        self.assertEqual(read()["reopen"], ["hold"])
        current["rechecked"][0]["at"] = 421
        self.assertTrue(read()["complete"])
        third["payload"]["ledger"].pop()
        current = f.simulate(third, True, reg)
        current["rechecked"] = [dict(r, at=420) for r in reg["rechecked"]]
        self.assertEqual(read()["reopen"], ["covered", "hold"])
        for r in current["rechecked"]:
            r["at"] = 421
        self.assertTrue(read()["complete"])

    def test_correction_clock_survives_reassignment_and_completed_review(self):
        for redirect in (True, False):
            base = f.model()
            ledger = base["payload"]["ledger"]
            ledger.append(dict(b.index(ledger, "claim")["covered"], id="extra",
                               position=300 if redirect else 421, surfaces=[]))
            initial = f.simulate(base, True)
            second, first = revision(base, initial)
            affected = ["covered", "hold"]
            if redirect:
                second["payload"]["ledger"][-1].update(claim="schedule", position=421)
                affected.append("schedule")
            else:
                second["payload"]["ledger"].pop()
            reg = f.simulate(second, True, initial)
            reg["rechecked"] = [
                dict(claim=n, assessor="reviewer", reason="Compared after correction.",
                     at=420 if redirect and n != "schedule" else 421) for n in affected
            ]
            report = inspect(second, reg, at=422, prior=first)
            self.assertEqual(report["measured"]["reopen"], ["covered", "hold"] if redirect else [])
            if redirect:
                continue
            third, prior = revision(second, reg)
            prior["history"] = [first]
            third["scope"]["revision"] = "r3"
            b.index(third["payload"]["claims"])["hold"]["reasoning"] = "Use corrected coverage."
            current = f.simulate(third, True, reg)
            current["rechecked"] = [dict(claim="hold", assessor="reviewer", reason="Revisited.", at=420)]
            def inspect_third():
                return inspect(third, current, at=422, prior=prior)["measured"]
            self.assertEqual(inspect_third()["reopen"], ["hold"])
            self.assertEqual(inspect_third()["reassessFrom"]["hold"], 421)
            current["rechecked"][0]["at"] = 421
            self.assertTrue(inspect_third()["complete"])

    def test_unsupported_surface_diagnostics_leave_the_draft_alone(self):
        self.p["standing"] = "draft"
        self.p["ledger"] = []
        surfaces = self.p["entities"][0]["surfaces"]
        for value in surfaces.values():
            value.update(status="value", entry=None)
        before = b.hash_of(self.w)
        with self.assertRaisesRegex(b.Invalid, "without qualified") as raised:
            inspect(self.w, None)
        report = b.rejection(raised.exception)
        self.assertEqual(report["counts"], dict(surfaces=8, links=0))
        self.assertEqual(b.hash_of(self.w), before)
        for value in surfaces.values():
            value.update(status="unknown")
        answer = inspect(self.w, None)
        self.assertEqual(answer["standing"], "withheld")
        self.assertFalse(answer["assessment"]["accepted"])
        self.assertFalse(answer["mayLaunch"])

    def test_link_failures_preserve_each_actual_constraint(self):
        entity = deepcopy(self.p["entities"][0])
        self.p["entities"].extend([
            dict(entity, id="checks", kind="operation"),
            dict(entity, id="cut", kind="software"),
            dict(entity, id="release", kind="obligation"),
        ])
        self.p["entities"] = [dict(o, surfaces={k:dict(v, entry=None, status="unknown") for k,v in o["surfaces"].items()})
                              for o in self.p["entities"]]
        self.p["standing"] = "draft"
        self.p["links"] = [
            dict(id="l2", origin="checks", target="cut", kind="applies", grounds="hold", loss="Test"),
            dict(id="l4", origin="checks", target="release", kind="input", grounds="hold", loss="Test"),
        ]
        with self.assertRaises(b.Invalid) as raised:
            inspect(self.w, None)
        report = b.rejection(raised.exception)
        self.assertEqual(report["contract"], "links")
        self.assertEqual([r["rule"] for r in report["issues"]], ["grounds", "kinds"] * 2)
        self.assertIn("obligation -> event", report["issues"][1]["reason"])
        self.assertFalse(report["mayLaunch"])

    def test_peer_binding(self):
        peer = deepcopy(self.w)
        peer["scope"].update(owner="peer", subject="software")
        peer["payload"]["standing"] = "published"
        peer["payload"]["entities"][0]["kind"] = "software"
        ref = {k: peer["scope"][k] for k in ("owner", "context", "revision", "subject")}
        self.p["peers"] = [
            dict(ref, id="external", digest=b.hash_of(peer), entity="inbox")
        ]
        link = dict(
            id="edge",
            kind="performer",
            origin="inbox",
            target="external",
            grounds="hold",
            loss="No remote assessments.",
        )
        self.p["links"] = [link]
        with self.assertRaisesRegex(b.Invalid, "wrong endpoint"):
            inspect(self.w, None, peers=[peer])
        link["kind"] = "reference"
        r = f.simulate(self.w)
        self.assertEqual(
            inspect(self.w, r, peers=[peer])["measured"]["peerReliance"], "withheld"
        )
        peer["scope"]["revision"] = "r2"
        with self.assertRaisesRegex(b.Invalid, "missing exact peer"):
            inspect(self.w, r, peers=[peer])

    def test_human_and_execution(self):
        self.e["mandates"][1]["until"] = 420
        self.assertEqual(self.ethics()["reservedDecision"], "satisfied")
        self.assertFalse(self.ethics()["permission"])
        self.e["mandates"][1]["until"] = 500
        for k, v in [
            ("kind", "prediction"),
            ("kind", "machine"),
            ("question", "Other"),
            ("at", 421),
            ("act", "other"),
            ("actor", "author"),
            ("subjectDigest", "f" * 64),
        ]:
            d = deepcopy(self.e["decision"])
            self.e["decision"][k] = v
            self.assertIsNone(self.ethics()["reservedDecision"])
            self.assertFalse(self.ethics()["permission"])
            self.e["decision"] = d
        self.e["mandates"][0]["until"] = 420
        self.assertIsNone(self.ethics()["reservedDecision"])

    def test_goal_and_means(self):
        for key in ("objective", "means"):
            for result in (
                None,
                "falsified",
                "indeterminate",
                "invalid_basis",
                "out_of_frame",
            ):
                self.e[key] = result
                self.assertFalse(self.ethics()["permission"])
            self.e[key] = "satisfied"
        self.e["populationComplete"] = False
        self.assertFalse(self.ethics()["permission"])
        self.assertIsNone(b.verdict(performed=False))
        self.assertEqual(b.verdict(basis=False), "invalid_basis")
        self.assertEqual(b.verdict(violated=True, witness=True), "falsified")

    def test_omission_and_search(self):
        self.e["petitions"].append("bystander")
        self.e["searchComplete"] = False
        self.assertEqual(self.ethics()["remedies"]["bystander"], "indeterminate")
        self.e["searchComplete"] = True
        self.assertEqual(self.ethics()["remedies"]["bystander"], "falsified")
        self.assertEqual(self.ethics()["unassigned"], ["bystander"])
        self.e["paths"][0]["examiner"] = "author"
        self.assertEqual(self.ethics()["remedies"]["claimant"], "falsified")

    def test_duty_distinct_and_preserved(self):
        self.e["deliveries"].pop()
        self.assertEqual(
            [r["result"] for r in self.ethics()["duties"]], ["satisfied", "falsified"]
        )
        self.e["deliveryComplete"] = False
        self.assertEqual(self.ethics()["duties"][1]["result"], "indeterminate")
        w, prior = revision(self.w, self.r)
        r = f.simulate(w, False, self.r)
        e = r["ethics"]
        e["disclosures"].append(
            dict(reader="viewer", subject="case", candidates=["other"], at=400)
        )
        c = inspect(w, r, prior=prior)["constitutional"]
        self.assertTrue(c["conflict"])
        self.assertIn("student", c["affected"])
        self.assertEqual(c["duties"][1]["due"], 324)
        e["history"][1]["due"] = 450
        with self.assertRaisesRegex(b.Invalid, "lost history"):
            inspect(w, r, prior=prior)
        r["ethics"] = None
        with self.assertRaisesRegex(b.Invalid, "lost prior"):
            inspect(w, r, prior=prior)

    def test_fresh_process(self):
        args = [
            sys.executable,
            "-IB",
            str(HERE / "builder.py"),
            "inspect",
            str(f.DATA / "work.json"),
            "--at",
            "420",
            "--reader",
            "reader",
            "--root",
            str(f.DATA),
            "--authority",
            str(f.DATA / "authority.json"),
            "--pin",
            (f.DATA / "demo.pin").read_text().strip(),
        ]

        def run(argv, expected):
            proc = subprocess.run(argv, cwd="/", capture_output=True, text=True)
            self.assertEqual(proc.returncode, expected, proc.stderr + proc.stdout[:300])
            return json.loads(proc.stdout)

        d = run(args, 0)
        self.assertEqual(d, run(args, 0))
        self.assertEqual(d["standing"], "assessed_handover")
        self.assertFalse(d["constitutional"]["permission"])
        self.assertEqual(run(args[:-4], 1)["standing"], "withheld")
        self.assertEqual(run(args[:-1] + ["bad"], 2)["standing"], "invalid_basis")


if __name__ == "__main__":
    unittest.main(verbosity=2)
