"""The one discriminated release identity: what it derives for RC and stable-v1, and every mixed or malformed
selection it refuses. Data only."""
import copy

import support as s

rb = s.load('release_basis')


class Derived(s.GuardedCase):
    def test_the_proposed_stable_3_3_2(self):
        identity = rb.release_identity(s.proposed_selection(), '3.3.2')
        self.assertIsInstance(identity, rb.StableIdentity)
        self.assertEqual((identity.kind, identity.version, identity.line, identity.ordinal, identity.cut,
                          identity.cut_profile, identity.cohort_profile, identity.predecessor,
                          identity.predecessor_line, identity.earlier, identity.distribution, identity.release_branch),
                         ('stable', '3.3.2', '3.3.2', None, 'v3.3.2', 'stable-v1',
                          'stable-native-manager-companions-v1', '3.3.1-rc.1', '3.3.1', ('3.3.0-rc.31', '3.1.0-rc.3'),
                          '3.3.2', False))
        self.assertEqual(identity.native_tag, 'refs/tags/specification_methodology/v3.3.2')
        self.assertEqual(identity.uri, 'stdo://releases/v3.3.2/')
        self.assertEqual((identity.cohort, identity.manifest), ('cohort-release-v3.3.2.json',
                                                                 'stdo-v3.3.2-manifest.json'))
        self.assertEqual(identity.namespaces, s.NAMESPACES)
        for namespace in s.NAMESPACES:
            self.assertEqual(identity.destinations(namespace), {'cut': f'refs/tags/{namespace}/v3.3.2'})
        self.assertEqual(identity.ref_count(), 4)
        self.assertEqual((identity.tag_kinds(), identity.branch_kinds()), (['cut'], []))

    def test_a_selected_release_branch(self):
        identity = rb.release_identity(s.proposed_selection(release_branch=True), '3.3.2')
        self.assertEqual(identity.destinations('stdo_skills'), {'cut': 'refs/tags/stdo_skills/v3.3.2',
                                                                'release': 'refs/heads/release/stdo_skills/3.3.2'})
        self.assertEqual(identity.ref_count(), 7)
        self.assertNotIn('selector', identity.destinations('stdo_skills'))
        self.assertNotIn('rc', identity.destinations('stdo_skills'))

    def test_the_binding_names_no_ordinal_selector_or_rc_branch(self):
        binding = rb.release_identity(s.proposed_selection(), '3.3.2').record_binding()
        self.assertEqual(binding['cut_ordinal'], None)
        self.assertEqual(binding['version_line_selector'], None)
        self.assertEqual(binding['rc_branch'], None)
        self.assertEqual(binding['tag_marker'], 'STDO-Release-Profile: stable-v1')
        self.assertEqual(binding['per_product_refs'], ['refs/tags/<project>/v3.3.2'])
        self.assertEqual(binding['predecessor'], '3.3.1-rc.1')

    def test_the_rc_3_3_1_rc_1(self):
        identity = rb.release_identity(s.rc_selection(), '3.3.1-rc.1')
        self.assertIsInstance(identity, rb.RcIdentity)
        self.assertEqual((identity.kind, identity.line, identity.ordinal, identity.cut, identity.cut_profile,
                          identity.release_branch, identity.record_binding()),
                         ('rc', '3.3.1', 1, 'v3.3.1-rc.1', None, None, None))
        self.assertEqual(identity.ref_count(), 13)
        self.assertEqual(identity.destinations('purpose_context'),
                         {'cut': 'refs/tags/purpose_context/v3.3.1-rc.1', 'selector': 'refs/tags/purpose_context/v3.3.1',
                          'rc': 'refs/heads/rc/purpose_context/3.3.1',
                          'release': 'refs/heads/release/purpose_context/3.3.1'})

    def test_annotations(self):
        stable = rb.release_identity(s.proposed_selection(), '3.3.2')
        rc = rb.release_identity(s.rc_selection(), '3.3.1-rc.1')
        for identity, markers in ((stable, ['STDO-Release-Profile: stable-v1']), (rc, [])):
            for message in (identity.companion_annotation('purpose_context', 'purpose_context', s.commit(1),
                                                          s.commit(2)),
                            identity.native_annotation('Frozen-Source-Commit: x\n')):
                with self.subTest(kind=identity.kind, message=message.splitlines()[0]):
                    self.assertEqual(rb.profile_lines(message), markers)
                    self.assertNotIn('-rc.', message) if identity.kind == 'stable' else None
        self.assertIn('native stable cut', stable.native_annotation(''))
        self.assertIn('native RC cut', rc.native_annotation(''))

    def test_release_names(self):
        for name in ('3.3.2', '0.0.0', '10.20.30', '3.3.1-rc.1', '3.3.2-rc.12'):
            with self.subTest(name):
                self.assertEqual(rb.release_name(name), name)
        for name in ('v3.3.2', '3.3.02', '03.3.2', '3.3', '3.3.2.0', '3.3.2-final', '3.3.2+build', '3.3.2-rc.0',
                     '3.3.2-rc.01', '3.3.2-RC.1', '../3.3.2', '3.3.2/', '', None, 3.32):
            with self.subTest(name=name), self.assertRaises(rb.BasisRefusal):
                rb.release_name(name)


class Refused(s.GuardedCase):
    def refuses(self, selection, release, reason):
        with self.assertRaisesRegex(rb.BasisRefusal, reason):
            rb.release_identity(selection, release)

    def test_mixed_profiles(self):
        stable = s.proposed_selection()
        rc = s.rc_selection()
        cases = {
            'stable version without a cut profile': ({k: v for k, v in stable.items() if k != 'cut_profile'}, '3.3.2',
                                                     'spelled stable'),
            'RC version with the stable cut profile': ({**rc, 'cut_profile': 'stable-v1'}, '3.3.1-rc.1', 'is an RC'),
            'unknown cut profile': ({**stable, 'cut_profile': 'stable-v2'}, '3.3.2', 'not a release profile'),
            'null cut profile': ({**stable, 'cut_profile': None}, '3.3.2', 'not a release profile'),
            'cohort profile spelled as the cut profile': ({**stable, 'release_profile': 'stable-v1'}, '3.3.2',
                                                          'spelled as a release profile'),
            'RC cohort profile on a stable selection': ({**stable, 'release_profile': 'rc-native-manager-companions-v1'},
                                                        '3.3.2', 'RC cohort profile'),
            'stable cohort profile on an RC selection': ({**rc, 'release_profile': 'stable-native-manager-companions-v1'},
                                                         '3.3.1-rc.1', 'names the cohort profile'),
            'release branch chosen on an RC': ({**rc, 'release_branch': True}, '3.3.1-rc.1', 'release_branch'),
            'release branch not chosen on a stable': ({k: v for k, v in stable.items() if k != 'release_branch'},
                                                      '3.3.2', 'release_branch'),
            'release branch as text': ({**stable, 'release_branch': 'false'}, '3.3.2', 'release_branch'),
            'an ordinal on a stable': ({**stable, 'ordinal': None}, '3.3.2', 'names no ordinal'),
            'a selector on a stable': ({**stable, 'version_line_selector': 'specification_methodology/v3.3.2'},
                                       '3.3.2', 'names no version_line_selector'),
            'an RC branch on a stable': ({**stable, 'rc_branch': 'rc/specification_methodology/3.3.2'}, '3.3.2',
                                         'names no rc_branch'),
            'no cohort profile': ({k: v for k, v in stable.items() if k != 'release_profile'}, '3.3.2',
                                  'cohort selection profile'),
        }
        for name, (selection, release, reason) in cases.items():
            with self.subTest(name):
                self.refuses(selection, release, reason)

    def test_stable_versions(self):
        for version in ('3.3.02', '03.3.2', 'v3.3.2', '3.3', '3.3.2.0', '3.3.2-final'):
            with self.subTest(version):
                selection = s.proposed_selection(version=version, public_version=version,
                                                 manager_distribution_version=version)
                with self.assertRaises(rb.BasisRefusal):
                    rb.release_identity(selection, version)

    def test_stable_fields(self):
        stable = s.proposed_selection()
        cases = {
            'another release folder': (stable, '3.3.3', 'not the release'),
            'public version': ({**stable, 'public_version': '3.3'}, '3.3.2', 'public_version'),
            'distribution with rc': ({**stable, 'manager_distribution_version': '3.3.2rc1'}, '3.3.2',
                                     'distribution version'),
            'distribution dev': ({**stable, 'manager_distribution_version': '3.3.2.dev2'}, '3.3.2',
                                 'distribution version'),
            'stable predecessor': ({**stable, 'predecessor_cohort': '3.3.1'}, '3.3.2', 'predecessor cut is stable'),
            'predecessor on the same line': ({**stable, 'predecessor_cohort': '3.3.2-rc.1'}, '3.3.2', 'not below'),
            'predecessor above': ({**stable, 'predecessor_cohort': '3.4.0-rc.1'}, '3.3.2', 'not below'),
            'no predecessor': ({**stable, 'predecessor_cohort': None}, '3.3.2', 'predecessor'),
            'earlier list missing': ({**stable, 'earlier_published_cuts': None}, '3.3.2', 'earlier'),
            'earlier list holds the predecessor': ({**stable, 'earlier_published_cuts': ['3.3.1-rc.1']}, '3.3.2',
                                                   'earlier'),
            'earlier list holds a stable spelling': ({**stable, 'earlier_published_cuts': ['3.0.4']}, '3.3.2',
                                                     'earlier'),
            'native not first': ({**stable, 'products': stable['products'][::-1]}, '3.3.2', 'first selected'),
            'namespaces repeated by case': ({**stable, 'products': stable['products'] + [
                {**stable['products'][1], 'namespace': 'Purpose_Context'}]}, '3.3.2', 'namespace'),
            'document profile': ({**stable, 'profile': 'stdo.release-cohort-inputs/2'}, '3.3.2', 'profile'),
            'not an object': ([], '3.3.2', 'not a JSON object'),
        }
        for name, (selection, release, reason) in cases.items():
            with self.subTest(name):
                self.refuses(selection, release, reason)

    def test_a_record_binding_must_match_exactly(self):
        stable = rb.release_identity(s.proposed_selection(), '3.3.2')
        rc = rb.release_identity(s.rc_selection(), '3.3.1-rc.1')
        stable.check_binding({'release_identity': stable.record_binding()}, 'record')
        rc.check_binding({}, 'record')
        changed = copy.deepcopy(stable.record_binding())
        changed['cut_ordinal'] = 1
        other = rb.release_identity(s.synthetic_stable(), '90.1.2').record_binding()
        for name, record, identity in (('missing', {}, stable), ('ordinal', {'release_identity': changed}, stable),
                                       ('another stable release', {'release_identity': other}, stable),
                                       ('an RC record carrying one', {'release_identity': stable.record_binding()}, rc),
                                       ('null on stable', {'release_identity': None}, stable)):
            with self.subTest(name), self.assertRaises(rb.BasisRefusal):
                identity.check_binding(record, 'record')
