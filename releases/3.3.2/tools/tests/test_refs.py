"""The stable ref set as data: the fresh line over listings, the predecessor graph over the published listing, the
plan the pure planners build, the check over an observation given as data, and the push arguments as data. No ref is
read from or written to any repository, no push or transport runs or is simulated."""
import copy
import json
import tempfile
from pathlib import Path

import support as s

rb = s.load('release_basis')
rt = s.load('ref_transaction')
AFTER = s.listing('ls-remote-after.txt')   # the published listing after 3.3.1-rc.1: stale, not the current remote
MARKER = 'STDO-Release-Profile: stable-v1'


def stable(**changes):
    return rb.release_identity(s.proposed_selection(**changes), '3.3.2')


class FreshLine(s.GuardedCase):
    def test_the_published_listing_holds_no_3_3_2_ref(self):
        rb.fresh_line(AFTER, stable())
        rb.fresh_line(AFTER, stable(release_branch=True))

    def test_collisions_refuse(self):
        x = s.commit(1)
        cases = []
        for ns in s.NAMESPACES:
            cases += [f'refs/tags/{ns}/v3.3.2', f'refs/tags/{ns}/v3.3.2^{{}}', f'refs/tags/{ns}/v3.3.2-rc.1',
                      f'refs/tags/{ns}/v3.3.2-rc.0', f'refs/tags/{ns}/v3.3.2-rc.01', f'refs/tags/{ns}/v3.3.2-rc.17',
                      f'refs/heads/rc/{ns}/3.3.2', f'refs/heads/release/{ns}/3.3.2', f'refs/tags/{ns}/V3.3.2',
                      f'refs/tags/{ns}/v03.3.2', f'refs/tags/{ns}/v3.3.02', f'refs/tags/{ns}/v3.3.2.0',
                      f'refs/tags/{ns}/v3.3.2-final', f'refs/tags/{ns}/v3.3.2+build', f'refs/tags/{ns}/3.3.2',
                      f'refs/tags/archive/reset-1/{ns}/v3.3.2', f'refs/tags/{ns.upper()}/v3.3.2']
        cases += ['refs/tags/v3.3.2', 'refs/tags/v3.3.2^{}', 'refs/tags/v3.3.2-rc.1', 'refs/tags/V3.3.2',
                  'refs/heads/rc/3.3.2', 'refs/heads/release/3.3.2']
        for ref in cases:
            with self.subTest(ref), self.assertRaisesRegex(rb.BasisRefusal, 'fresh line'):
                rb.fresh_line({**AFTER, ref: x}, stable())

    def test_other_names_are_not_this_line(self):
        x = s.commit(1)
        for ref in ('refs/tags/axiom_indexer/v3.3.2', 'refs/tags/stdo_representation/v3.3.2-rc.1',
                    'refs/tags/stdo/v3.3.2', 'refs/tags/specification_methodology/v3.3.20',
                    'refs/tags/specification_methodology/v3.3.21-rc.1', 'refs/heads/release-prep/stdo-3.3.2',
                    'refs/tags/purpose_context/v13.3.2', 'refs/heads/main', 'refs/notes/v3.3.2'):
            with self.subTest(ref):
                rb.fresh_line({**AFTER, ref: x}, stable())

    def test_a_planned_branch_that_exists_refuses(self):
        with self.assertRaisesRegex(rb.BasisRefusal, 'create-only'):
            rb.fresh_line({**AFTER, 'refs/heads/release/stdo_skills/3.3.2': s.commit(1)}, stable(release_branch=True))

    def test_published_stable_and_rc_lines_are_not_fresh(self):
        # the message names the first six collisions in ref order, so each reason is one of those
        for version, reason in (('3.0.4', 'v3.0.4 \\(the planned destination exists; it is create-only\\)'),
                                ('3.0.5', 'archive/stdo305-stable-reset-20261107/specification_methodology/v3.0.5'),
                                ('3.3.1', 'refs/heads/rc/purpose_context/3.3.1'), ('3.3.0', 'fresh line')):
            identity = rb.release_identity(s.synthetic_stable(version=version, predecessor='2.5.1-rc.2'), version)
            with self.subTest(version), self.assertRaisesRegex(rb.BasisRefusal, reason):
                rb.fresh_line(AFTER, identity)

    def test_rc_identity_is_not_judged_here(self):
        with self.assertRaises(rb.BasisRefusal):
            rb.fresh_line(AFTER, rb.release_identity(s.rc_selection(), '3.3.1-rc.1'))


class Predecessor(s.GuardedCase):
    def test_the_published_predecessor_graph(self):
        identity = stable()
        protected = rt.predecessor_graph(s.proposed_selection(), identity, AFTER)
        self.assertEqual(set(protected), rt.protected_names(identity))
        self.assertEqual(len(protected), 30)
        for ref, value in protected.items():
            self.assertEqual(AFTER[ref], value)
        self.assertEqual(protected['refs/tags/specification_methodology/v3.3.1-rc.1'],
                         'd8cdfb8e42f0664cf2f802f65b8fd7ca4c30043a')
        self.assertEqual(protected['refs/heads/release/stdo_skills/3.3.1'], '189bb43c923c7853e821ad5239679d7e1045fdd2')
        self.assertTrue({'refs/tags/purpose_context/v3.1.0-rc.3', 'refs/tags/stdo_skills/v3.3.0-rc.31^{}'}
                        <= set(protected))

    def test_a_moved_or_missing_predecessor_ref_refuses(self):
        identity = stable()
        for ref, value in (('refs/tags/purpose_context/v3.3.1-rc.1^{}', s.commit(1)),
                           ('refs/tags/specification_methodology/v3.3.1^{}', s.commit(1)),
                           ('refs/heads/rc/stdo_skills/3.3.1', s.commit(1)),
                           ('refs/tags/stdo_skills/v3.1.0-rc.3', None)):
            listing = dict(AFTER)
            if value is None:
                del listing[ref]
            else:
                listing[ref] = value
            with self.subTest(ref), self.assertRaises(rt.Refused):
                rt.predecessor_graph(s.proposed_selection(), identity, listing)


class Plan(s.GuardedCase):
    """The plan of the proposed 3.3.2 from data: trees and tag objects are fixture names and annotation shapes."""

    native, carrier = s.NATIVE_FIXTURE, s.CARRIER_FIXTURE

    def build(self, identity=None):
        release_branch = bool(identity and identity.release_branch)
        identity, selection, plan, observed, remote, updates, _ = s.stable_plan(release_branch)
        return identity, plan, observed, remote, updates, selection

    def test_the_stable_plan(self):
        identity, plan, observed, remote, updates, _ = self.build()
        self.assertEqual(plan['release_identity'], identity.record_binding())
        self.assertEqual([r['destination'] for r in plan['refs']],
                         ['refs/heads/main'] + [f'refs/tags/{n}/v3.3.2' for n in s.NAMESPACES])
        for row in plan['refs'][1:]:
            self.assertTrue(row['immutable'])
            self.assertEqual(row['expected_remote'], '')
        commits = {p['namespace']: p['commit'] for p in plan['products']}
        self.assertEqual(commits, {'specification_methodology': self.native, 'purpose_context': self.carrier,
                                   'stdo_skills': self.carrier})
        self.assertEqual(updates[0], f'verify refs/tags/specification_methodology/v3.3.2 {plan["refs"][1]["object"]}')
        self.assertTrue(all(u.startswith('create refs/tags/') for u in updates[1:]))
        self.assertFalse(any('selector' in json.dumps(r) or '/rc/' in r['destination'] or '-rc.' in r['destination']
                             for r in plan['refs']))
        self.assertEqual(len({r['object'] for r in plan['refs'][1:]}), 3)   # one tag object per Product
        rt.check(plan, observed, remote, identity)

    def test_the_stable_plan_with_release_branches(self):
        identity, plan, observed, remote, updates, _ = self.build(stable(release_branch=True))
        self.assertEqual(len(plan['refs']), 7)
        branches = [r for r in plan['refs'] if r['destination'].startswith('refs/heads/release/')]
        self.assertEqual([b['destination'] for b in branches], [f'refs/heads/release/{n}/3.3.2' for n in s.NAMESPACES])
        self.assertTrue(all(not b['immutable'] and b['expected_remote'] == '' for b in branches))
        rt.check(plan, observed, remote, identity)

    def test_every_tag_request_carries_one_marker(self):
        identity = stable()
        requests = rt.tag_requests(s.proposed_selection(), identity, self.native, self.carrier,
                                   {n: s.commit(n) for n in s.NAMESPACES})
        self.assertEqual([r['name'] for r in requests], ['purpose_context/v3.3.2', 'stdo_skills/v3.3.2'])
        for request in requests:
            self.assertEqual(rb.profile_lines(request['message']), [MARKER])
            self.assertEqual(request['commit'], self.carrier)

    def test_check_canaries(self):
        identity, plan, observed, remote, _, _ = self.build()

        def refuses(name, change_plan=None, change_observed=None, change_remote=None, reason=''):
            p, o, r = copy.deepcopy(plan), copy.deepcopy(observed), dict(remote)
            change_plan and change_plan(p)
            change_observed and change_observed(p, o)
            change_remote and change_remote(r)
            with self.subTest(name), self.assertRaisesRegex(rt.Refused, reason):
                rt.check(p, o, r, identity)

        native_tag, pc_tag = 'refs/tags/specification_methodology/v3.3.2', 'refs/tags/purpose_context/v3.3.2'

        def add_row(destination, immutable=False):
            def change(p):
                p['refs'].append({'destination': destination, 'source': destination, 'object': self.native,
                                  'commit': self.native, 'immutable': immutable, 'expected_remote': ''})
            return change

        def retag(ref, message=None, name=None, target=None):
            def change(p, o):
                row = next(r for r in p['refs'] if r['destination'] == ref)
                oid, raw = s.fixture_tag(rb, name or ref[len('refs/tags/'):], target or row['commit'],
                                         message if message is not None else
                                         identity.companion_annotation('purpose_context', 'purpose_context', 'x', 'y'))
                row['object'] = oid
                o['refs'][ref] = oid
                o['objects'][oid] = {'type': 'tag', 'peel': row['commit'], 'raw': raw}
            return change

        def unannotated(p, o):
            row = next(r for r in p['refs'] if r['destination'] == pc_tag)
            row['object'] = row['commit']
            o['refs'][pc_tag] = row['commit']
            o['objects'][row['commit']] = {'type': 'commit', 'peel': row['commit'], 'raw': None}

        def conflate(p, o):   # the companion tags at the native commit: one commit standing for every Product
            for row in p['refs'][2:]:
                row['commit'] = self.native
                o['objects'][row['object']]['peel'] = self.native

        refuses('a selector row', add_row('refs/tags/purpose_context/v3.3'), reason='incomplete ref graph')
        refuses('a selector instead of a companion tag',
                lambda p: p['refs'][2].update(destination='refs/tags/purpose_context/v3.3.2-selector',
                                              source='refs/tags/purpose_context/v3.3.2-selector'),
                reason='Wrong Product target|Unexpected ref|Changed local')
        refuses('an RC branch instead of a companion tag',
                lambda p: p['refs'][3].update(destination='refs/heads/rc/stdo_skills/3.3.2',
                                              source='refs/heads/rc/stdo_skills/3.3.2'),
                reason='Wrong Product target|Unexpected ref|Changed local')
        refuses('a release branch not selected', add_row('refs/heads/release/stdo_skills/3.3.2'),
                reason='incomplete ref graph')
        refuses('no release identity', lambda p: p.pop('release_identity'), reason='binds release identity')
        refuses('an RC identity binding', lambda p: p.update(release_identity={'kind': 'rc'}),
                reason='binds release identity')
        refuses('a companion tag without the marker', change_observed=retag(pc_tag, 'STDO 3.3.2 purpose_context\n'),
                reason='exactly one standalone line')
        refuses('a companion tag with two markers', change_observed=retag(pc_tag, f'x\n\n{MARKER}\n{MARKER}\n'),
                reason='exactly one standalone line')
        refuses('a native tag without the marker',
                change_observed=retag(native_tag, 'STDO 3.3.2: native stable cut\n'), reason='exactly one standalone')
        refuses('a tag that names another tag', change_observed=retag(pc_tag, name='stdo_skills/v3.3.2'),
                reason='names the tag')
        refuses('a tag at another commit', change_observed=retag(pc_tag, target=s.commit(9)),
                reason='not the planned commit')
        refuses('a lightweight tag', change_observed=unannotated, reason='Unannotated|Changed local|Wrong Product')
        refuses('companions at the native commit', change_observed=conflate, reason='Wrong Product target')
        refuses('a tag already on the remote', change_remote=lambda r: r.update({pc_tag: s.commit(3)}),
                reason='fresh line')
        refuses('a same-version RC appeared', change_remote=lambda r: r.update(
            {'refs/tags/stdo_skills/v3.3.2-rc.1': s.commit(3)}), reason='fresh line')
        refuses('a protected ref moved', change_remote=lambda r: r.update(
            {'refs/heads/release/purpose_context/3.3.1': s.commit(3)}), reason='Predecessor immutable ref changed')
        refuses('remote main moved', change_remote=lambda r: r.update({'refs/heads/main': s.commit(3)}),
                reason='Changed remote object')
        refuses('a protected ref dropped from the plan',
                lambda p: p['protected_predecessor_refs'].pop('refs/heads/rc/stdo_skills/3.3.1'),
                reason='preservation graph')
        refuses('a destination differing in case from a Product tag',
                lambda p: p['refs'][3].update(destination='refs/tags/STDO_skills/v3.3.2'),
                reason='Wrong Product target: refs/tags/stdo_skills/v3.3.2')
        refuses('two destinations differing only in case',
                lambda p: p['refs'][3].update(destination='refs/tags/PURPOSE_CONTEXT/v3.3.2'),
                reason='differ only in letter case')
        refuses('a destination named twice', lambda p: p['refs'][3].update(destination=p['refs'][2]['destination']),
                reason='Duplicate destination')
        refuses('the companion role swapped', lambda p: p['products'][1].update(commit_role='native-A'),
                reason='Wrong commit role')
        refuses('mutable cut', lambda p: p['refs'][2].update(immutable=False), reason='Wrong mutability')

    def test_push_arguments_are_data(self):
        identity, plan, _, remote, _, _ = self.build()
        refspecs, leases = rt.push_arguments(plan)
        self.assertEqual(len(refspecs), 4 + 18)
        lease = dict(leases)
        for row in plan['refs'][1:]:
            self.assertEqual(lease[row['destination']], '')          # create-only
        self.assertEqual(lease['refs/heads/main'], remote['refs/heads/main'])
        for ref, value in plan['protected_predecessor_refs'].items():
            if not ref.endswith('^{}'):
                self.assertIn(f'{value}:{ref}', refspecs)              # leased at its own value: never moves
                self.assertEqual(lease[ref], value)

    def test_planner_refusals(self):
        identity = stable()
        selection = s.proposed_selection()
        bad_role = copy.deepcopy(selection)
        bad_role['products'][1]['commit_role'] = 'native-A'
        unknown_role = copy.deepcopy(selection)
        unknown_role['products'][2]['commit_role'] = 'source-C'
        for name, value in (('two native roles', bad_role), ('unknown role', unknown_role)):
            with self.subTest(name), self.assertRaises(rt.Refused):
                rt.tag_requests(value, identity, self.native, self.carrier, {n: 'x' for n in s.NAMESPACES})
        with self.assertRaisesRegex(rt.Refused, 'no tag object'):
            rt.planned_rows(selection, identity, {**AFTER, 'refs/heads/main': self.carrier}, self.carrier,
                            self.native, {n: 'x' for n in s.NAMESPACES}, {})

    def test_line_conditions_dispatch_on_the_identity(self):
        rt.line_conditions(AFTER, stable())
        with self.assertRaisesRegex(rt.Refused, 'fresh line'):
            rt.line_conditions({**AFTER, 'refs/tags/specification_methodology/v3.3.2-rc.1': 'x'}, stable())
        rc = rb.release_identity(s.rc_selection(), '3.3.1-rc.1')
        with self.assertRaisesRegex(rt.Refused, 'RC1 or higher'):
            rt.line_conditions(AFTER, rc)

    def test_qualification_identity_is_read_first(self):
        identity = stable()
        rc = rb.release_identity(s.rc_selection(), '3.3.1-rc.1')
        base = {'kind': rt.QUALIFICATION_KIND, 'version': '3.3.2', 'status': 'fixture-not-qualified'}
        cases = {'another release': ({**base, 'version': '3.3.1-rc.1'}, identity, 'of release'),
                 'no binding': (base, identity, 'binds release identity'),
                 'an RC binding': ({**base, 'release_identity': {'kind': 'rc'}}, identity, 'binds release identity'),
                 'a stable binding on an RC': ({**base, 'version': '3.3.1-rc.1',
                                                'release_identity': identity.record_binding()}, rc, 'carries a release'),
                 'the right binding, not qualified': ({**base, 'release_identity': identity.record_binding()}, identity,
                                                      'Incomplete qualification')}
        for name, (record, who, reason) in cases.items():
            with self.subTest(name), self.assertRaisesRegex(rt.Refused, reason):
                rt.qualified_subjects(None, record, s.commit(1), s.commit(2), AFTER, who)


class Effects(s.GuardedCase):
    """The effectful paths are present and not run: prepare, publish and the transport are reached only through
    release_git, which no test constructs."""

    def test_the_tools_construct_git_only_at_their_command_lines(self):
        for name in ('ref_transaction', 'cohort_record', 'qualification_record', 'expected_assets', 'stage_c',
                     'public_readback'):
            text = (s.TOOLS / f'{name}.py').read_text()
            with self.subTest(name):
                self.assertNotIn('subprocess', text)
        for name in ('release_basis',):
            self.assertNotIn('subprocess', (s.TOOLS / f'{name}.py').read_text())
