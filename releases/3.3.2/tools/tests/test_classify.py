"""The outcome of a push read back, as data (ref_transaction.classify): the remote's HEAD that follows main is no
concurrent change, and any other change outside the plan is one. T-013 Grant B's repair of the staged tool, whose
classify read the published 3.3.1-rc.1 transaction as published with a concurrent change because the remote's HEAD
moved with main. The plan and the listings are the published records; every change to them is made here, as data."""
import json

import support as s

rt = s.load('ref_transaction')
PLAN = json.loads(s.published('PLAN.json'))
BEFORE = s.listing('ls-remote-A.txt')
AFTER = s.listing('ls-remote-after.txt')
MAIN = 'refs/heads/main'
PLANNED = {r['destination'] for r in PLAN['refs']}
OTHER = next(r for r in sorted(BEFORE) if r.startswith('refs/heads/') and r not in PLANNED
             and r not in PLAN['protected_predecessor_refs'] and BEFORE[r] not in (BEFORE[MAIN], AFTER[MAIN]))


class Classify(s.GuardedCase):
    def test_the_published_3_3_1_rc_1_transaction_is_published(self):
        self.assertEqual((BEFORE['HEAD'], AFTER['HEAD']), (BEFORE[MAIN], AFTER[MAIN]))
        self.assertNotEqual(BEFORE['HEAD'], AFTER['HEAD'])
        outcome, detail = rt.classify(PLAN, BEFORE, AFTER, 0)
        self.assertEqual((outcome, detail['other_refs_changed'], detail['protected_changed']), (rt.PUBLISHED, [], []))

    def test_head_that_names_another_branch_after_is_a_concurrent_change(self):
        outcome, detail = rt.classify(PLAN, BEFORE, dict(AFTER, HEAD=BEFORE[OTHER]), 0)
        self.assertEqual((outcome, detail['other_refs_changed']), (rt.CONCURRENT, ['HEAD']))

    def test_head_that_named_another_branch_before_is_a_concurrent_change(self):
        outcome, detail = rt.classify(PLAN, dict(BEFORE, HEAD=BEFORE[OTHER]), AFTER, 0)
        self.assertEqual((outcome, detail['other_refs_changed']), (rt.CONCURRENT, ['HEAD']))

    def test_another_branch_that_moves_is_a_concurrent_change(self):
        outcome, detail = rt.classify(PLAN, BEFORE, dict(AFTER, **{OTHER: AFTER[MAIN]}), 0)
        self.assertEqual((outcome, detail['other_refs_changed']), (rt.CONCURRENT, [OTHER]))

    def test_a_rejected_push_that_changed_nothing_is_rejected(self):
        outcome, detail = rt.classify(PLAN, BEFORE, dict(BEFORE), 1)
        self.assertEqual((outcome, detail['destinations_at_plan'], detail['other_refs_changed']), (rt.REJECTED, 0, []))
