"""Annotated target, object name and the profile-line rule (release_basis.check_tag), first on published tag objects
copied read only, then on annotation shapes as data. Nothing here creates or writes a tag."""
import support as s

rb = s.load('release_basis')
STABLE = rb.release_identity(s.proposed_selection(), '3.3.2')
RC = rb.release_identity(s.rc_selection(), '3.3.1-rc.1')
MARKER = 'STDO-Release-Profile: stable-v1'


def peel(raw):
    return raw.split(b'\n', 1)[0].decode().split(' ', 1)[1]


class Published(s.GuardedCase):
    """Real objects: the digest rule, the stable annotation of v3.0.2-v3.0.4, the RC annotations of 3.3.1-rc.1, and
    the bare-spelled RC selector v3.0.5 that spelling alone cannot make a stable cut."""

    def setUp(self):
        super().setUp()
        self.tags = s.tag_index()

    def test_object_names_are_computed_as_git_computes_them(self):
        self.assertEqual(len(self.tags), 10)
        for ref, (oid, raw) in self.tags.items():
            with self.subTest(ref):
                self.assertEqual(rb.git_object_id('tag', raw), oid)

    def test_published_stable_tags_pass_the_stable_rule(self):
        for version in ('3.0.2', '3.0.3', '3.0.4'):
            ref = f'refs/tags/specification_methodology/v{version}'
            oid, raw = self.tags[ref]
            with self.subTest(version):
                message = rb.check_tag(raw, oid, ref[len('refs/tags/'):], peel(raw), STABLE)
                self.assertEqual(rb.profile_lines(message), [MARKER])
                with self.assertRaisesRegex(rb.BasisRefusal, 'RC tag holds no release-profile line'):
                    rb.check_tag(raw, oid, ref[len('refs/tags/'):], peel(raw), RC)

    def test_published_rc_tags_pass_the_rc_rule_and_fail_the_stable_rule(self):
        refs = [r for r in self.tags if '3.3.1' in r]
        self.assertEqual(len(refs), 6)
        for ref in refs:
            oid, raw = self.tags[ref]
            with self.subTest(ref):
                rb.check_tag(raw, oid, ref[len('refs/tags/'):], peel(raw), RC)
                with self.assertRaisesRegex(rb.BasisRefusal, 'exactly one standalone line'):
                    rb.check_tag(raw, oid, ref[len('refs/tags/'):], peel(raw), STABLE)

    def test_a_bare_spelled_rc_selector_is_not_a_stable_cut(self):
        ref = 'refs/tags/specification_methodology/v3.0.5'
        oid, raw = self.tags[ref]
        self.assertIn(b'Moving version-line selector', raw)
        with self.assertRaisesRegex(rb.BasisRefusal, 'exactly one standalone line'):
            rb.check_tag(raw, oid, ref[len('refs/tags/'):], peel(raw), STABLE)

    def test_wrong_target_name_or_bytes(self):
        oid, raw = self.tags['refs/tags/specification_methodology/v3.0.4']
        name, target = 'specification_methodology/v3.0.4', peel(raw)
        cases = {'another commit': (raw, oid, name, s.commit(1), 'not the planned commit'),
                 'another tag name': (raw, oid, 'specification_methodology/v3.3.2', target, 'names the tag'),
                 'a companion name': (raw, oid, 'purpose_context/v3.0.4', target, 'names the tag'),
                 'another object name': (raw, s.commit(2), name, target, 'not the object'),
                 'one byte changed': (raw.replace(b'stable-v1', b'stable-v2'), oid, name, target, 'not the object'),
                 'no bytes': (None, oid, name, target, 'no tag object bytes')}
        for case, (data, obj, tag, commit, reason) in cases.items():
            with self.subTest(case), self.assertRaisesRegex(rb.BasisRefusal, reason):
                rb.check_tag(data, obj, tag, commit, STABLE)


class Shapes(s.GuardedCase):
    """Annotation shapes as data, each with the object name git would give its bytes."""

    name, target = 'purpose_context/v3.3.2', s.commit(7)

    def shape(self, message, name=None, target=None, header=None):
        raw = rb.tag_body(name or self.name, target or self.target, s.FIXTURE_TAGGER, message)
        if header is not None:
            raw = header + raw.split(b'\n\n', 1)[1]
        return rb.git_object_id('tag', raw), raw

    def test_the_tools_own_annotations_pass(self):
        for message in (STABLE.companion_annotation('purpose_context', 'purpose_context', s.commit(3), s.commit(4)),
                        STABLE.native_annotation('Frozen-Source-Commit: x\n')):
            oid, raw = self.shape(message)
            rb.check_tag(raw, oid, self.name, self.target, STABLE)

    def test_marker_variants_refuse(self):
        body = 'STDO 3.3.2 purpose_context\n\n'
        cases = {'absent': body + 'STDO-Product-Subtree: x\n',
                 'twice': body + f'{MARKER}\n{MARKER}\n',
                 'indented': body + f' {MARKER}\n',
                 'indented second': body + f'{MARKER}\n {MARKER}\n',
                 'trailing space': body + f'{MARKER} \n',
                 'carriage return': body + f'{MARKER}\r\n',
                 'lower case': body + 'stdo-release-profile: stable-v1\n',
                 'underscores': body + 'STDO_Release_Profile: stable-v1\n',
                 'no space': body + 'STDO-Release-Profile:stable-v1\n',
                 'another profile': body + 'STDO-Release-Profile: stable-v2\n',
                 'an rc profile beside it': body + f'{MARKER}\nSTDO-Release-Profile: rc\n',
                 'in the subject line only': f'{MARKER}\n\nbody\n' + '',
                 'only inside a sentence': body + f'This cut carries {MARKER} in prose\n'}
        for case, message in cases.items():
            oid, raw = self.shape(message)
            if case == 'in the subject line only':
                rb.check_tag(raw, oid, self.name, self.target, STABLE)  # a whole line is a whole line
                continue
            with self.subTest(case), self.assertRaisesRegex(rb.BasisRefusal, 'exactly one standalone line'):
                rb.check_tag(raw, oid, self.name, self.target, STABLE)

    def test_the_marker_line_with_prose_that_mentions_it(self):
        oid, raw = self.shape(f'STDO 3.3.2\n\n{MARKER}\nNo selector: see {MARKER} above\n')
        rb.check_tag(raw, oid, self.name, self.target, STABLE)

    def test_header_shapes_refuse(self):
        good = f'STDO 3.3.2\n\n{MARKER}\n'
        t = self.target
        cases = {
            'a tree target': (f'object {t}\ntype tree\ntag {self.name}\ntagger {s.FIXTURE_TAGGER}\n\n'.encode(),
                              'not a commit'),
            'a tag target': (f'object {t}\ntype tag\ntag {self.name}\ntagger {s.FIXTURE_TAGGER}\n\n'.encode(),
                             'not a commit'),
            'two object headers': (f'object {t}\nobject {t}\ntype commit\ntag {self.name}\n\n'.encode(), 'object'),
            'no tag header': (f'object {t}\ntype commit\ntagger {s.FIXTURE_TAGGER}\n\n'.encode(), 'tag headers'),
            'a tag name with a space': (f'object {t}\ntype commit\ntag {self.name} \n\n'.encode(), 'names the tag'),
            'an upper-case name': (f'object {t}\ntype commit\ntag Purpose_Context/v3.3.2\n\n'.encode(),
                                   'names the tag'),
        }
        for case, (header, reason) in cases.items():
            oid, raw = self.shape(good, header=header)
            with self.subTest(case), self.assertRaisesRegex(rb.BasisRefusal, reason):
                rb.check_tag(raw, oid, self.name, self.target, STABLE)
        raw = rb.tag_body(self.name, t, s.FIXTURE_TAGGER, good).replace(b'\n\n', b'\n')
        with self.assertRaisesRegex(rb.BasisRefusal, 'no message|headers'):
            rb.check_tag(raw, rb.git_object_id('tag', raw), self.name, t, STABLE)

    def test_an_rc_annotation_with_a_marker_refuses(self):
        oid, raw = self.shape(RC.companion_annotation('purpose_context', 'purpose_context', s.commit(3), s.commit(4))
                              + MARKER + '\n', name='purpose_context/v3.3.1-rc.1')
        with self.assertRaisesRegex(rb.BasisRefusal, 'RC tag holds no release-profile line'):
            rb.check_tag(raw, oid, 'purpose_context/v3.3.1-rc.1', self.target, RC)
