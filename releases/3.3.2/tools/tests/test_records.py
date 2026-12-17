"""The records a stable release binds, as data: the cohort record's plan checks, the qualification and decision
records read identity first, the native manifest's release block, the expected-asset list, the GitHub release
metadata, the qualification tool's decision reading and a companion distribution. No record here states or simulates
a qualification, a decision, a tag, a push or a publication: every decision- or qualification-shaped fixture carries
a value the tools refuse (a status that is not the passing one, a decision that is not `publish`), and each test is
about what is refused before or at that value."""
import copy
import hashlib
import json
from pathlib import Path
import shutil

import support as s

rb = s.load('release_basis')
cr = s.load('cohort_record')
ea = s.load('expected_assets')
pr = s.load('public_readback')
qr = s.load('qualification_record')
ca = s.load('companion_archive')
MARKER = rb.MARKER
NOT_A_STATUS = 'fixture-status-not-qualified'
NOT_A_DECISION = 'fixture-not-a-decision'


def stable(**changes):
    return rb.release_identity(s.proposed_selection(**changes), '3.3.2')


def rc():
    return rb.release_identity(s.rc_selection(), '3.3.1-rc.1')


def scratch(name):
    folder = s.SCRATCH / 'records' / name
    if folder.exists():
        shutil.rmtree(folder)
    folder.mkdir(parents=True)
    return folder


def native_record(plan, identity):
    row = next(r for r in plan['refs'] if r['destination'] == identity.native_tag)
    return {'tag': identity.native_tag[len('refs/tags/'):], 'tag_object': row['object'], 'native_commit': row['commit']}


class CohortPlan(s.GuardedCase):
    def test_the_stable_plan_passes_draft_and_final(self):
        for release_branch in (False, True):
            identity, _, plan, *_ = s.stable_plan(release_branch)
            with self.subTest(release_branch=release_branch):
                for final in (False, True):
                    cr.check_plan(plan, native_record(plan, identity), final, identity)

    def test_stable_plan_canaries(self):
        identity, _, plan, *_ = s.stable_plan()
        native = native_record(plan, identity)

        def row(destination, commit=s.CARRIER_FIXTURE, immutable=False):
            return {'destination': destination, 'source': destination, 'object': s.commit('x'), 'commit': commit,
                    'immutable': immutable, 'expected_remote': ''}

        cases = {
            'a selector': (lambda p: p['refs'].append(row('refs/tags/purpose_context/v3.3')), 'exactly the carrier'),
            'an RC branch': (lambda p: p['refs'].append(row('refs/heads/rc/stdo_skills/3.3.2')), 'exactly the carrier'),
            'an RC tag of the version': (lambda p: p['refs'].append(row('refs/tags/stdo_skills/v3.3.2-rc.1')),
                                         'exactly the carrier'),
            'an unselected release branch': (lambda p: p['refs'].append(row('refs/heads/release/stdo_skills/3.3.2')),
                                             'exactly the carrier'),
            'a companion tag missing': (lambda p: p['refs'].pop(3), 'exactly the carrier'),
            'a case variant': (lambda p: p['refs'][3].update(destination='refs/tags/Stdo_skills/v3.3.2'),
                               'exactly the carrier'),
            'a destination twice': (lambda p: p['refs'].append(dict(p['refs'][2])), 'repeats a destination'),
            'no release identity': (lambda p: p.pop('release_identity'), 'binds release identity'),
            'a release identity of a release branch': (
                lambda p: p.update(release_identity=stable(release_branch=True).record_binding()),
                'binds release identity'),
            'another version': (lambda p: p.update(version='3.3.1-rc.1'), 'wrong kind or version'),
            'a cut tag of another object': (lambda p: p['refs'][1].update(object=s.commit('y')),
                                            'differs from the local cut'),
            'a companion at the native commit': (lambda p: p['refs'][2].update(commit=s.NATIVE_FIXTURE),
                                                 'does not target the planned commit'),
            'an immutable tag bound present': (lambda p: p['refs'][2].update(expected_remote=s.commit('z')),
                                               'must be bound absent'),
            'open questions': (lambda p: p.update(open_questions=['fixture question']), 'open questions')}
        for name, (change, reason) in cases.items():
            value = copy.deepcopy(plan)
            change(value)
            with self.subTest(name), self.assertRaisesRegex(rb.BasisRefusal, reason):
                cr.check_plan(value, native, True, identity)
        for name, record, reason in (
                ('a native record of the RC tag', {**native, 'tag': 'specification_methodology/v3.3.2-rc.1'},
                 'names cut'),
                ('a native record of another commit', {**native, 'native_commit': s.commit('n')}, 'another commit')):
            with self.subTest(name), self.assertRaisesRegex(rb.BasisRefusal, reason):
                cr.check_plan(plan, record, True, identity)

    def test_plan_objects_are_checked_whole(self):
        identity, _, plan, observed, _, _, raws = s.stable_plan()
        objects = {oid: dict(v) for oid, v in observed['objects'].items()}
        objects[s.CARRIER_FIXTURE] = {'type': 'commit', 'peel': s.CARRIER_FIXTURE}
        table = s.ObjectTable(objects, observed['refs'], observed['trees'])
        cr.check_plan_objects(plan, table, identity)
        pc = plan['refs'][2]['object']
        for name, raw, reason in (
                ('no marker', rb.tag_body('purpose_context/v3.3.2', s.CARRIER_FIXTURE, s.FIXTURE_TAGGER,
                                          'STDO 3.3.2 purpose_context\n'), 'exactly one standalone line'),
                ('two markers', rb.tag_body('purpose_context/v3.3.2', s.CARRIER_FIXTURE, s.FIXTURE_TAGGER,
                                            f'x\n\n{MARKER}\n {MARKER}\n'), 'exactly one standalone line')):
            changed = copy.deepcopy(plan)
            oid = rb.git_object_id('tag', raw)
            changed['refs'][2]['object'] = oid
            other = s.ObjectTable({**objects, oid: {'type': 'tag', 'peel': s.CARRIER_FIXTURE, 'raw': raw}},
                                  {**observed['refs'], 'refs/tags/purpose_context/v3.3.2': oid}, table.trees)
            with self.subTest(name), self.assertRaisesRegex(rb.BasisRefusal, reason):
                cr.check_plan_objects(changed, other, identity)
        bytes_changed = s.ObjectTable({**objects, pc: {**objects[pc], 'raw': raws[pc] + b'\n'}}, observed['refs'],
                                      table.trees)
        with self.assertRaisesRegex(rb.BasisRefusal, 'not the object'):
            cr.check_plan_objects(plan, bytes_changed, identity)

    def test_the_published_rc_plan_still_passes(self):
        record = json.loads(s.published('cohort-release-v3.3.1-rc.1.json'))
        plan = json.loads(s.published('PLAN.json'))
        cr.check_plan(plan, record['native_cut'], True, rc())
        self.assertEqual(record['refs'], plan['refs'])
        with self.assertRaisesRegex(rb.BasisRefusal, 'carries a release identity'):
            cr.check_plan({**plan, 'release_identity': stable().record_binding()}, record['native_cut'], True, rc())


class ReadIdentityFirst(s.GuardedCase):
    """A qualification or decision record of another release or profile is refused before its status or decision is
    read. Every fixture's status or decision is a value the tools refuse."""

    def test_qualification_in_the_cohort_record(self):
        identity, _, plan, *_ = s.stable_plan()
        native = native_record(plan, identity)
        base = {'kind': cr.QUALIFICATION_KIND, 'version': '3.3.2', 'status': NOT_A_STATUS}
        for name, record, who, reason in (
                ('another kind', {**base, 'kind': 'other'}, identity, 'wrong kind'),
                ('another release', {**base, 'version': '3.3.1-rc.1'}, identity, 'of release'),
                ('no binding', base, identity, 'binds release identity None'),
                ('a release-branch binding', {**base, 'release_identity': stable(release_branch=True).record_binding()},
                 identity, 'binds release identity'),
                ('a stable binding on the RC', {**base, 'version': '3.3.1-rc.1',
                                                'release_identity': identity.record_binding()}, rc(),
                 'carries a release identity'),
                ('the binding, then the status', {**base, 'release_identity': identity.record_binding()}, identity,
                 NOT_A_STATUS)):
            with self.subTest(name), self.assertRaisesRegex(rb.BasisRefusal, reason):
                cr.check_qualification(record, native, plan, who)

    def test_publication_decision(self):
        identity = stable()
        base = {'kind': cr.DECISION_KIND, 'version': '3.3.2', 'decision': NOT_A_DECISION}
        for name, record, who, reason in (
                ('another kind', {**base, 'kind': 'stdo.prepublication-qualification-decision/1'}, identity, 'kind'),
                ('another version', {**base, 'version': '3.3.1-rc.1'}, identity, 'another version'),
                ('no binding', base, identity, 'binds release identity None'),
                ('an RC-shaped binding', {**base, 'release_identity': {'kind': 'rc', 'cut_ordinal': 1}}, identity,
                 'binds release identity'),
                ('a stable binding on the RC', {**base, 'version': '3.3.1-rc.1',
                                                'release_identity': identity.record_binding()}, rc(),
                 'carries a release identity'),
                ('the binding, then the decision', {**base, 'release_identity': identity.record_binding()}, identity,
                 'does not decide to publish')):
            with self.subTest(name), self.assertRaisesRegex(rb.BasisRefusal, reason):
                cr.check_decision(record, who, {})

    def test_the_qualification_tool_reads_a_decision_identity_first(self):
        identity = stable()
        folder = scratch('decisions')
        self.assertEqual(qr.decided_status(None, 'n', 'c', 'm', [], {}, identity), (qr.NOT_QUALIFIED, None))
        base = {'kind': qr.DECISION_KIND, 'status': NOT_A_STATUS}
        for index, (name, record, who, reason) in enumerate((
                ('another kind', {**base, 'kind': cr.DECISION_KIND}, identity, 'not of kind'),
                ('no binding', base, identity, 'binds release identity None'),
                ('a stable binding on the RC', {**base, 'release_identity': identity.record_binding()}, rc(),
                 'carries a release identity'),
                ('the binding, then the status', {**base, 'release_identity': identity.record_binding()}, identity,
                 NOT_A_STATUS))):
            path = folder / f'decision-{index}.json'
            path.write_text(json.dumps(record))
            with self.subTest(name), self.assertRaisesRegex(rb.BasisRefusal, reason):
                qr.decided_status(path, 'n', 'c', 'm', [], {}, who)
        path = folder / 'not-json.json'
        path.write_text('{')
        with self.assertRaisesRegex(rb.BasisRefusal, 'not JSON'):
            qr.decided_status(path, 'n', 'c', 'm', [], {}, identity)


class Manifest(s.GuardedCase):
    def setUp(self):
        super().setUp()
        self.release = json.loads(s.published('stdo-v3.3.1-rc.1-manifest.json'))['release']
        self.stable_release = {**self.release, 'cut': 'v3.3.2', 'profile': 'stable-v1',
                               'qualified_ref': 'refs/tags/specification_methodology/v3.3.2'}

    def test_the_published_rc_manifest(self):
        rb.check_manifest_release(self.release, rc(), 'specification_methodology/v3')
        with self.assertRaisesRegex(rb.BasisRefusal, 'names cut'):
            rb.check_manifest_release(self.release, stable(), 'specification_methodology/v3')
        with self.assertRaisesRegex(rb.BasisRefusal, 'claims a release profile'):
            rb.check_manifest_release({**self.release, 'profile': 'stable-v1'}, rc(), 'specification_methodology/v3')

    def test_the_stable_release_block_as_the_manager_writes_it(self):
        rb.check_manifest_release(self.stable_release, stable(), 'specification_methodology/v3')
        for name, change, reason in (
                ('no profile', {'profile': None}, 'release profile None'),
                ('another profile', {'profile': 'stable-v2'}, 'release profile'),
                ('the cohort profile', {'profile': 'stable-native-manager-companions-v1'}, 'release profile'),
                ('an RC ref', {'qualified_ref': 'refs/tags/specification_methodology/v3.3.2-rc.1'}, 'names ref'),
                ('a bare ref', {'qualified_ref': 'refs/tags/v3.3.2'}, 'names ref'),
                ('another namespace', {'project_release_namespace': 'purpose_context'}, 'names namespace'),
                ('another root', {'project_subtree_root': 'specification_methodology/v2'}, 'subtree root'),
                ('no tag object', {'tag_object': None}, 'no tag_object'),
                ('a short commit', {'commit': 'ce00962'}, 'no commit')):
            value = {**self.stable_release, **change}
            if change.get('profile', 0) is None:
                value.pop('profile')
            with self.subTest(name), self.assertRaisesRegex(rb.BasisRefusal, reason):
                rb.check_manifest_release(value, stable(), 'specification_methodology/v3')


class ExpectedAssets(s.GuardedCase):
    def payload(self, names, folder):
        for name in names:
            (folder / name).write_bytes(f'fixture bytes of {name}\n'.encode())

    def test_the_stable_draft(self):
        identity, selection = stable(), s.proposed_selection()
        folder = scratch('assets-draft')
        companions = [p['asset'] for p in selection['products'][1:]]
        self.payload([n for n in selection['assets'] if n not in companions and n != identity.cohort], folder)
        rows = ea.derive(selection, identity, folder, False)
        self.assertEqual([r['name'] for r in rows], selection['assets'])
        self.assertEqual(len(rows), 7)
        pending = {r['name']: r['bound_by'] for r in rows if r['sha256'] is None}
        self.assertEqual(set(pending), {'stdo-purpose-context-v3.3.2.zip', 'stdo-skills-v3.3.2.zip',
                                        'cohort-release-v3.3.2.json'})
        self.assertIn('cohort_record.py final', pending['cohort-release-v3.3.2.json'])
        listing = ea.listing(identity, rows, False)
        self.assertEqual(listing['derived_by'], 'releases/3.3.2/tools/expected_assets.py draft')
        with self.assertRaisesRegex(rb.BasisRefusal, 'missing from the asset directory'):
            ea.derive(selection, identity, folder, True)
        (folder / 'stdo-v3.3.2-manifest.json').unlink()
        with self.assertRaisesRegex(rb.BasisRefusal, 'only a companion archive or the cohort record may be pending'):
            ea.derive(selection, identity, folder, False)

    def test_the_seventh_asset_is_the_cohort_record_of_this_release(self):
        identity, selection = stable(), s.proposed_selection()
        with self.assertRaisesRegex(rb.BasisRefusal, 'do not select cohort-release-v3.3.2.json'):
            ea.derive({**selection, 'assets': [a for a in selection['assets'] if a != identity.cohort]}, identity,
                      scratch('assets-none'), False)
        renamed = [a.replace('cohort-release-v3.3.2.json', 'cohort-release-v3.3.2-rc.1.json')
                   for a in selection['assets']]
        with self.assertRaisesRegex(rb.BasisRefusal, 'do not select'):
            ea.derive({**selection, 'assets': renamed}, identity, scratch('assets-renamed'), False)

    def test_the_final_list_needs_a_record_bound_to_the_stable_identity(self):
        identity, selection = stable(), s.proposed_selection()
        folder = scratch('assets-final')
        self.payload([n for n in selection['assets'] if n != identity.cohort], folder)
        record = {'kind': 'stdo.release-cohort/1', 'version': '3.3.2', 'native_cut': {}, 'publication_contract': {},
                  'assets': [{'name': n, 'bytes': (folder / n).stat().st_size,
                              'sha256': hashlib.sha256((folder / n).read_bytes()).hexdigest()}
                             for n in selection['assets'] if n != identity.cohort]}
        (folder / identity.cohort).write_text(json.dumps(record))
        with self.assertRaisesRegex(rb.BasisRefusal, 'binds release identity None'):
            ea.derive(selection, identity, folder, True)
        (folder / identity.cohort).write_text(json.dumps({**record, 'release_identity': {'kind': 'rc'}}))
        with self.assertRaisesRegex(rb.BasisRefusal, 'binds release identity'):
            ea.derive(selection, identity, folder, True)
        (folder / identity.cohort).write_text(json.dumps({**record, 'version': '3.3.1-rc.1'}))
        with self.assertRaisesRegex(rb.BasisRefusal, 'not a cohort record of 3.3.2'):
            ea.derive(selection, identity, folder, True)
        draft = {**record, 'release_identity': identity.record_binding(), 'publication_contract': {'published': False}}
        (folder / identity.cohort).write_text(json.dumps(draft))
        with self.assertRaisesRegex(rb.BasisRefusal, 'draft cohort record'):
            ea.derive(selection, identity, folder, True)


class Readback(s.GuardedCase):
    def setUp(self):
        super().setUp()
        self.api = json.loads(s.published('RELEASE_API.json'))
        self.expected = json.loads(s.published('EXPECTED_ASSETS.json'))

    def test_the_target_comes_from_the_identity(self):
        self.assertEqual(pr.release_target(s.proposed_selection(), stable()),
                         ('specification_methodology/v3.3.2',
                          'https://api.github.com/repos/foolishimp/specification_methodology/releases/'))
        self.assertEqual(pr.release_target(s.rc_selection(), rc())[0], 'specification_methodology/v3.3.1-rc.1')
        with self.assertRaisesRegex(pr.Refusal, 'not a GitHub URL'):
            pr.release_target({**s.proposed_selection(), 'repository': 'https://example.invalid/x.git'}, stable())

    def test_the_published_rc_release_metadata(self):
        rows = pr.expected_rows(self.expected, rc())
        assets = pr.check_release(self.api, self.api['id'], 'specification_methodology/v3.3.1-rc.1', rows)
        self.assertEqual(len(assets), 7)
        with self.assertRaisesRegex(pr.Refusal, 'wrong release identity'):
            pr.check_release(self.api, self.api['id'], 'specification_methodology/v3.3.2', rows)
        with self.assertRaisesRegex(pr.Refusal, 'wrong kind or version'):
            pr.expected_rows(self.expected, stable())

    def test_release_metadata_canaries(self):
        rows = pr.expected_rows(self.expected, rc())
        tag = 'specification_methodology/v3.3.1-rc.1'
        listed = self.api['assets']
        for name, change, reason in (
                ('a draft', {'draft': True}, 'neither draft nor pre-release'),
                ('a pre-release', {'prerelease': True}, 'neither draft nor pre-release'),
                ('prerelease not JSON false', {'prerelease': None}, 'neither draft nor pre-release'),
                ('another id', {'id': self.api['id'] + 1}, 'wrong release identity'),
                ('an asset missing', {'assets': listed[1:]}, 'differs from the expected-asset list'),
                ('an asset twice', {'assets': listed + listed[:1]}, 'differs from the expected-asset list'),
                ('an extra asset', {'assets': listed + [{'name': 'stdo-v3.3.2-manifest.json'}]},
                 'differs from the expected-asset list'),
                ('an asset without a name', {'assets': listed + [{}]}, 'lists no assets')):
            with self.subTest(name), self.assertRaisesRegex(pr.Refusal, reason):
                pr.check_release({**self.api, **change}, self.api['id'], tag, rows)
        draft = {**self.expected, 'assets': [{**self.expected['assets'][0], 'sha256': None}] + self.expected['assets'][1:]}
        with self.assertRaisesRegex(pr.Refusal, 'is a draft'):
            pr.expected_rows(draft, rc())

    def test_the_real_opener_is_blocked_here(self):
        with self.assertRaises(OSError):
            pr.urllib.request.urlopen('https://api.github.com/')


class Companion(s.GuardedCase):
    def distribution(self, namespace, version, uri, manifest_sha):
        root = scratch('dist-' + namespace + '-' + version) / namespace
        root.mkdir()
        (root / 'README.md').write_text('fixture\n')
        rows = [{'path': 'README.md', 'sha256': hashlib.sha256(b'fixture\n').hexdigest(), 'bytes': 8}]
        (root / ca.INVENTORY[namespace]).write_text(json.dumps(
            {'release': {'version': version, 'native_method': {'uri': uri, 'manifest_sha256': manifest_sha}},
             'files': rows}))
        return root

    def test_a_companion_binds_the_stable_native_method(self):
        identity, digest = stable(), 'a' * 64
        for namespace in ('purpose_context', 'stdo_skills'):
            row = ca.companion(s.proposed_selection(), namespace, identity)
            self.assertEqual(row['asset'], {'purpose_context': 'stdo-purpose-context-v3.3.2.zip',
                                            'stdo_skills': 'stdo-skills-v3.3.2.zip'}[namespace])
            root = self.distribution(namespace, '3.3.2', 'stdo://releases/v3.3.2/', digest)
            files, inventory = ca.checked_members(namespace, root, digest, identity)
            self.assertEqual(set(files), {'README.md', inventory})
            with self.subTest(namespace), self.assertRaisesRegex(ca.Refusal, 'names release'):
                ca.checked_members(namespace, root, digest, rc())
        for name, args, reason in (
                ('an RC uri', ('3.3.2', 'stdo://releases/v3.3.2-rc.1/', digest), 'another native method'),
                ('another manifest', ('3.3.2', 'stdo://releases/v3.3.2/', 'b' * 64), 'another native method'),
                ('an RC version', ('3.3.2-rc.1', 'stdo://releases/v3.3.2/', digest), 'names release')):
            root = self.distribution('stdo_skills', *args)
            with self.subTest(name), self.assertRaisesRegex(ca.Refusal, reason):
                ca.checked_members('stdo_skills', root, digest, identity)
        with self.assertRaisesRegex(ca.Refusal, 'are for'):
            ca.companion(s.rc_selection(), 'stdo_skills', identity)


class MachinePaths(s.GuardedCase):
    """Package C's pure machine-path tests (public/release-tools/tests/test_boundary.py, MachinePaths), on these
    tools, with the published record read from this folder's copy."""

    def test_found(self):
        for text in ['/Users/someone/x.json', 'at /private/tmp/x', 'C:\\work\\x', '~/notes', 'see (/etc/hosts)',
                     'file:///x', 'a=/opt/x', '/var/folders/ab/x']:
            with self.subTest(text):
                self.assertTrue(rb.is_machine_path(text))
                self.assertEqual(list(rb.machine_paths({'a': [{'b': text}]})), [('.a[0].b', text)])

    def test_not_found(self):
        for text in ['https://github.com/o/r.git', 'stdo://releases/v1/', 'refs/heads/main', 'and/or', 'a / b',
                     'releases/9.9.9-rc.1/tools/x.py', 'releases/3.3.2/tools/x.py', '<commit>:<path>', 'sha256:abc',
                     '1/2', 'STDO-Release-Profile: stable-v1', 'refs/tags/<project>/v3.3.2']:
            with self.subTest(text):
                self.assertFalse(rb.is_machine_path(text))

    def test_projection_names_a_machine_path_by_its_name(self):
        value = {'path': '/private/tmp/a/REVIEW.md', 'sha256': 'x', 'rows': [{'path': 'work/kept.json'}]}
        self.assertEqual(rb.public_projection(value), {'name': 'REVIEW.md', 'sha256': 'x',
                                                       'rows': [{'path': 'work/kept.json'}]})

    def test_the_published_record_replayed_read_only(self):
        record = json.loads(s.published('cohort-release-v3.3.1-rc.1.json'))
        found = list(rb.machine_paths(record))
        self.assertEqual(len(found), 31, found)
        self.assertEqual({w.split('.')[1].split('[')[0] for w, _ in found},
                         {'private_installs', 'successor_dispositions', 'qualification', 'publication_contract'})
        self.assertEqual(list(rb.machine_paths(rb.public_projection(record['qualification']['prepublication']
                                                                    ['record']))), [])

    def test_the_stable_binding_names_no_machine_path(self):
        for identity in (stable(), stable(release_branch=True)):
            self.assertEqual(list(rb.machine_paths(identity.record_binding())), [])
