#!/usr/bin/env python3
"""Tests for generate_frames.py, check_frames.py and check_links.py: the
generator requirements of design/CROSS_SYNTHESIS.md part 5 (section rule,
refusal, digests), the RW1 F14 sections, byte-identical regeneration, the
declaration form with its twelve parts, sizes with nested routes, named
family-table rows and zero-row routes, binds, parts and part links, the
orientation, the common parts written once into the README with a pointer
per part, the common routes written once and resolved with each frame's own,
route variables, the bytes to adopt a frame alone and a pair of frames, the
README frame index, route labels, the adoption limit, the check over
declarations, the link check over the release tree, and the tree's plugin
reader over every standard, each route's section and each read call a
shipped page writes.

Run from the v3 source root:
  python3 -I -B .ai-workspace/common-build/frame-tools/test_generate_frames.py
  python3 -I -B .ai-workspace/common-build/frame-tools/test_generate_frames.py --root PATH
"""
import argparse
import contextlib
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import re
import shlex
import shutil
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
arguments = argparse.ArgumentParser(add_help=False)
arguments.add_argument('--root', type=Path,
                       default=HERE.parents[2] / 'build_tenants/common')
selected, unittest_arguments = arguments.parse_known_args()
TENANT = selected.root.resolve()
if not (TENANT / 'standards/frames/FRAME_INPUTS.json').is_file():
    raise SystemExit(f'frame test corpus is missing its manifest: {TENANT}')


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


gf = load('generate_frames', HERE / 'generate_frames.py')
cf = load('check_frames', HERE / 'check_frames.py')


def writable_copy(source, target):
    """A copy of a tree that a test may edit, whatever the source's modes: `--root` may name a
    read-only installed tree, whose modes a plain copy would keep."""
    shutil.copytree(source, target, symlinks=True, copy_function=shutil.copyfile)
    for path in [Path(target), *Path(target).rglob('*')]:
        if path.is_dir() and not path.is_symlink():
            path.chmod(path.stat().st_mode | 0o700)

# Frozen comparison only: the two parsing operations formerly imported from
# bounded_step.py (SHA-256 f92ca26b3e4fda953d8732f0665861d54a9121df67451ea90f981555c6ffe81d).
# The old actor runner is neither a dependency nor an invoked test capability.
HISTORICAL_HEADING = re.compile(r'^(#{1,6})\s+(.+?)\s*#*\s*$')


def historical_slug(title):
    base = re.sub(r'[^\w\- ]', '', title.strip().lower(), flags=re.UNICODE)
    return re.sub(r'[\s\-]+', '-', base).strip('-')


# Current GFM-style identifiers retain both spaces around the removed em dash.
# The old actor parser collapsed them. Preserve the public current anchors;
# record these exact differences rather than claiming universal compatibility.
HISTORICAL_ANCHOR_DIFFERENCES = {
    ('PRODUCT_DEFINITION.md', 'pc-01--recursive-product-boundaries'):
        'pc-01-recursive-product-boundaries',
    ('PRODUCT_DEFINITION.md', 'pc-02--independent-entry-and-the-integrated-outcome'):
        'pc-02-independent-entry-and-the-integrated-outcome',
    ('PRODUCT_DEFINITION.md', 'pc-03--the-edges-contract-and-authority-record'):
        'pc-03-the-edges-contract-and-authority-record',
    ('PRODUCT_DEFINITION.md', 'pc-04--recursive-authority-and-information-eligibility'):
        'pc-04-recursive-authority-and-information-eligibility',
    ('PRODUCT_DEFINITION.md', 'pc-05--context-construction-and-clean-room-conditions'):
        'pc-05-context-construction-and-clean-room-conditions',
    ('PRODUCT_DEFINITION.md', 'pc-06--readiness-cycles-and-replacement'):
        'pc-06-readiness-cycles-and-replacement',
    ('PRODUCT_DEFINITION.md', 'pc-07--change-evidence-and-reliance'):
        'pc-07-change-evidence-and-reliance',
}

# The member that the fixed fit sentence of every page links; every tree carries it.
FIT_MEMBER = '# ACTIVATION\n\n## Context construction under an envelope\n\nFit.\n'


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def member(text: str, name='standards/X.md'):
    return gf.Member(name, text.encode('utf-8'))


def codex_extent(text: str, anchor: str) -> str:
    """Codex refresh_views.py lines 52-58 at 31f28f9, re-implemented for comparison."""
    headings = list(re.finditer(r'^(#{2,6}) (.+)$', text, re.M))
    matches = [(i, h) for i, h in enumerate(headings) if gf.slug(h[2]) == anchor]
    i, h = matches[0]
    end = next((n.start() for n in headings[i + 1:] if len(n[1]) <= len(h[1])), len(text))
    return text[h.start():end]


class TempTree:
    """A tenant-shaped temporary root with standards/ and standards/frames/."""

    def __init__(self, members, frames, kind='reference_frame_declarations'):
        self.dir = tempfile.TemporaryDirectory()
        self.root = Path(self.dir.name)
        (self.root / 'standards' / 'frames').mkdir(parents=True)
        members = {'ACTIVATION.md': FIT_MEMBER, **members}
        for name, text in members.items():
            (self.root / 'standards' / name).write_bytes(text.encode('utf-8'))
        self.inputs = self.root / 'standards' / 'frames' / 'FRAME_INPUTS.json'
        self.write(frames, kind)

    def write(self, frames, kind='reference_frame_declarations', common=None, limits=(), preamble=None,
              common_routes=None, pairs=None):
        manifest = {'kind': kind, 'limits': list(limits)}
        if preamble is not None:
            manifest['preamble'] = preamble
        if common is not None:
            manifest['common'] = common
        if common_routes is not None:
            manifest['common_routes'] = common_routes
        if pairs is not None:
            manifest['adoption_pairs'] = pairs
        manifest['frames'] = frames
        self.inputs.write_text(json.dumps(manifest, indent=2) + '\n')

    def files(self):
        return {p.relative_to(self.root): p.read_bytes()
                for p in sorted(self.root.rglob('*')) if p.is_file()}

    def run(self, *args):
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            return gf.main(['--root', str(self.root), *args])

    def check(self):
        return cf.check(self.root, self.inputs)[0]

    def close(self):
        self.dir.cleanup()


def frame(fid, *routes, task='t', scope='s', first=()):
    """A declaration input; routes are (member, anchor); `first` lists read-first anchors."""
    return {'id': fid, 'task': task, 'scope': scope,
            'result': {'text': 'r', 'links': [{'owner': f'standards/{routes[0][0]}', 'anchor': routes[0][1]}]}
            if routes else {'text': 'r', 'links': []},
            'routes': [{'owner': f'standards/{o}', 'anchor': a,
                        'acquire': 'read_first' if a in first else 'when_material'} for o, a in routes]}


def linked_parts(target):
    """Frame parts that give each part the check requires a link in one link to `target`."""
    see = f'See [x]({target}).'
    return {'authorities': {'decision': see}, 'evidence': {'admissible': see}, 'envelope': {'fit': see},
            'boundary': {'stops': see}, 'invalidation': {'result': see}}


# A route cited by its place in a list ("route 2", "routes 1 and 3"); a byte total ("routes 218") is no route.
ROUTE_BY_NUMBER = r'\broute \d|\broutes \d+(?:,| and| or| to)'


DOC = """# DOC

## Alpha

Alpha text.

```markdown
# Template
## Inside heading
```

Alpha after fence.

### Alpha sub

Sub text.

~~~~
## Tilde inside
```
## Still inside the tilde block
~~~~

Tail of alpha sub.

## Beta

Beta text.
"""


class SlugRule(unittest.TestCase):
    """Requirement 1: one heading-slug rule."""

    def test_examples(self):
        self.assertEqual(gf.slug('RF-012 Closed results'), 'rf-012-closed-results')
        self.assertEqual(gf.slug('11. The activation packet'), '11-the-activation-packet')
        self.assertEqual(gf.slug('The workspace and an actor\'s account'), 'the-workspace-and-an-actors-account')
        self.assertEqual(gf.slug('`code` <b>tag</b> x'), 'code-tag-x')
        self.assertEqual(gf.slug('PC-01 — Recursive Product boundaries'),
                         'pc-01--recursive-product-boundaries')

    def test_historical_heading_compatibility_has_only_declared_differences(self):
        members = sorted((TENANT / 'standards').glob('*.md'))
        self.assertTrue(members, 'the selected current corpus must not be empty')
        differences = {}
        for path in members:
            m = gf.load_member(TENANT, f'standards/{path.name}')
            for index, _, title, anchor in m.headings:
                line = gf.bare(m.lines[index])
                other = HISTORICAL_HEADING.match(line)
                self.assertIsNotNone(other, f'{path.name}:{index + 1}')
                old_anchor = historical_slug(other.group(2))
                if anchor != old_anchor:
                    differences[(path.name, anchor)] = old_anchor
        self.assertEqual(differences, HISTORICAL_ANCHOR_DIFFERENCES)


class FencedCode(unittest.TestCase):
    """Requirement 2: fenced code is not structure."""

    def test_headings_inside_fences_are_neither_anchors_nor_ends(self):
        m = member(DOC)
        anchors = [h[3] for h in m.headings]
        self.assertEqual(anchors, ['doc', 'alpha', 'alpha-sub', 'beta'])
        self.assertEqual({h[3] for h in m.fenced_headings},
                         {'template', 'inside-heading', 'tilde-inside', 'still-inside-the-tilde-block'})

    def test_section_runs_to_next_outside_heading_of_equal_or_higher_level(self):
        m = member(DOC)
        _, _, extent = m.section('alpha')
        text = extent.decode()
        self.assertTrue(text.startswith('## Alpha\n'))
        self.assertIn('## Inside heading\n', text)
        self.assertIn('## Still inside the tilde block\n', text)
        self.assertTrue(text.endswith('Tail of alpha sub.\n\n'))
        self.assertNotIn('## Beta', text)
        _, _, sub = m.section('alpha-sub')
        self.assertTrue(sub.decode().startswith('### Alpha sub\n'))
        self.assertTrue(sub.decode().endswith('Tail of alpha sub.\n\n'))

    def test_last_section_runs_to_end_of_member(self):
        _, _, extent = member(DOC).section('beta')
        self.assertEqual(extent.decode(), '## Beta\n\nBeta text.\n')

    def test_close_needs_same_character_at_least_as_long(self):
        text = '## A\n\n````\n```\n## not a heading\n~~~~\n````\n\n## B\n'
        m = member(text)
        self.assertEqual([h[3] for h in m.headings], ['a', 'b'])
        _, _, extent = m.section('a')
        self.assertIn(b'## not a heading', extent)

    def test_fence_indented_up_to_three_spaces_opens(self):
        m = member('## A\n\n   ```\n## inside\n   ```\n\n## B\n')
        self.assertEqual([h[3] for h in m.headings], ['a', 'b'])

    def test_level_one_heading_ends_a_section(self):
        m = member('## A\n\nx\n\n# Top\n\ny\n')
        _, _, extent = m.section('a')
        self.assertEqual(extent, b'## A\n\nx\n\n')

    def test_codex_rule_would_cut_the_section_short(self):
        self.assertTrue(len(codex_extent(DOC, 'alpha')) < len(member(DOC).section('alpha')[2].decode()))


class HeadingAliases(unittest.TestCase):
    """SPEC_METHOD, Reference binding: a renamed heading keeps its earlier anchor as an alias,
    an anchor element on the line directly after it. A route, a bind and a link that name the
    alias resolve to the renamed heading's section, which holds the alias line."""

    TEXT = '## Before\n\nb\n\n## Evidence of claims\n<a id="evidence"></a>\n\nThe claims.\n\n## After\n\na\n'

    def test_a_route_through_an_alias_reads_the_renamed_section(self):
        m = member(self.TEXT)
        self.assertEqual(m.section('evidence'), m.section('evidence-of-claims'))
        self.assertEqual(m.section('evidence')[2].decode(),
                         '## Evidence of claims\n<a id="evidence"></a>\n\nThe claims.\n\n')
        self.assertEqual(m.title('evidence'), 'Evidence of claims')
        # the alias line stays inside the renamed section: the section before keeps its bytes
        self.assertEqual(m.section('before')[2], b'## Before\n\nb\n\n')

    def test_the_link_check_reads_an_alias_and_a_rename_without_one_fails(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'standards').mkdir()
            (root / 'standards/X.md').write_text(self.TEXT)
            (root / 'standards/Y.md').write_text('# Y\n\nSee [Evidence](X.md#evidence).\n')
            cl = load('check_links', HERE / 'check_links.py')
            self.assertEqual(cl.Tree(root).run(), [])
            (root / 'standards/X.md').write_text(self.TEXT.replace('<a id="evidence"></a>\n', ''))
            self.assertEqual(len(cl.Tree(root).run()), 1)


class Refusals(unittest.TestCase):
    """Requirement 3: refusal, never truncation; each refusal names member and line."""

    def refused(self, text, anchor='a'):
        with self.assertRaises(gf.Refusal) as caught:
            member(text).section(anchor)
        return caught.exception

    def test_absent_anchor(self):
        r = self.refused('## B\n\nx\n', 'a')
        self.assertIn('matches no heading', r.reason)
        self.assertEqual(r.member, 'standards/X.md')

    def test_anchor_only_inside_fence_names_its_line(self):
        r = self.refused('## B\n\n```\n## A\n```\n', 'a')
        self.assertEqual(r.line, 4)
        self.assertIn('only a heading inside a fenced block', r.reason)

    def test_duplicate_anchor(self):
        r = self.refused('## A\n\nx\n\n## A\n\ny\n', 'a')
        self.assertEqual(r.line, 1)
        self.assertIn('lines 1, 5', r.reason)

    def test_section_would_end_inside_open_fence(self):
        r = self.refused('## A\n\n```\n## B\n', 'a')
        self.assertEqual(r.line, 4)
        self.assertIn('would end inside the fenced block opened at line 3', r.reason)

    def test_fence_open_at_end_of_member(self):
        r = self.refused('## A\n\nx\n\n## B\n\n~~~\ny\n', 'a')
        self.assertEqual(r.line, 7)
        self.assertIn('still open at the end of the member', r.reason)

    def test_fence_like_line_indented_four_spaces(self):
        with self.assertRaises(gf.Refusal) as caught:
            member('## A\n\n    ```\n## B\n')
        self.assertEqual(caught.exception.line, 3)
        self.assertIn('indented by four or more spaces', caught.exception.reason)

    def test_fence_like_line_indented_four_spaces_inside_a_fence(self):
        with self.assertRaises(gf.Refusal) as caught:
            member('## A\n\n```\n    ~~~\n```\n')
        self.assertEqual(caught.exception.line, 4)

    def test_fence_like_line_indented_by_tab(self):
        with self.assertRaises(gf.Refusal) as caught:
            member('## A\n\n\t```\n')
        self.assertEqual(caught.exception.line, 3)

    def test_setext_equals_under_text(self):
        with self.assertRaises(gf.Refusal) as caught:
            member('## A\n\nTitle\n=====\n')
        self.assertEqual(caught.exception.line, 4)
        self.assertIn('setext', caught.exception.reason)

    def test_setext_dashes_under_text(self):
        with self.assertRaises(gf.Refusal) as caught:
            member('## A\n\nTitle\n---\n')
        self.assertEqual(caught.exception.line, 4)

    def test_rule_after_blank_line_or_inside_fence_is_not_refused(self):
        member('## A\n\nText\n\n---\n\n```\nText\n---\n```\n')

    def test_refusal_writes_no_file(self):
        tree = TempTree({'M.md': '## A\n\nx\n\n## B\n\ny\n'},
                        [frame('good', ('M.md', 'a')), frame('bad', ('M.md', 'absent'))])
        try:
            before = tree.files()
            self.assertEqual(tree.run(), 2)
            self.assertEqual(tree.files(), before)
        finally:
            tree.close()

    def test_repeated_route_is_refused(self):
        tree = TempTree({'M.md': DOC}, [frame('o', ('M.md', 'alpha'), ('M.md', 'alpha'))])
        try:
            self.assertEqual(tree.run(), 2)
        finally:
            tree.close()

    def test_nested_route_is_counted_once(self):
        tree = TempTree({'M.md': DOC}, [frame('o', ('M.md', 'alpha'), ('M.md', 'beta'), ('M.md', 'alpha-sub'),
                                              first=('alpha-sub',))])
        try:
            self.assertEqual(tree.run(), 0)
            entry = json.loads(tree.inputs.read_text())['frames'][0]
            m = member(DOC, 'standards/M.md')
            alpha, beta, sub = (len(m.section(a)[2]) for a in ('alpha', 'beta', 'alpha-sub'))
            self.assertEqual(entry['size']['routes_bytes'], alpha + beta)
            self.assertEqual(entry['size']['read_first_bytes'], sub)
            page = (tree.root / 'standards/frames/o.md').read_text()
            self.assertIn(f'Read first, in bytes:\n\n- [M, Alpha sub](../M.md#alpha-sub): {sub}, within Alpha.\n', page)
            self.assertNotRegex(page, ROUTE_BY_NUMBER)
            self.assertEqual(tree.check(), [f for f in tree.check() if 'has no link' in f])
        finally:
            tree.close()


class InputRefusals(unittest.TestCase):
    """The remaining refusal sites of the generator, each refused with nothing written."""

    def assert_refused(self, tree, reason):
        try:
            before = tree.files()
            with self.assertRaises(gf.Refusal) as caught:
                gf.build(tree.root, tree.inputs)
            self.assertIn(reason, caught.exception.reason)
            self.assertEqual(tree.run(), 2)
            self.assertEqual(tree.files(), before)
            return caught.exception
        finally:
            tree.close()

    def test_owner_outside_standards(self):
        tree = TempTree({'M.md': '## A\n'}, [])
        (tree.root / 'other').mkdir()
        (tree.root / 'other' / 'M.md').write_text('## A\n')
        fr = frame('f', ('M.md', 'a'))
        fr['routes'][0]['owner'] = 'other/M.md'
        tree.write([fr])
        self.assert_refused(tree, 'not a member under standards/')

    def test_owner_missing(self):
        self.assert_refused(TempTree({'M.md': '## A\n'}, [frame('f', ('Absent.md', 'a'))]),
                            'does not exist')

    def test_member_not_utf8(self):
        tree = TempTree({}, [frame('f', ('M.md', 'a'))])
        (tree.root / 'standards' / 'M.md').write_bytes(b'## A\n\n\xff\n')
        r = self.assert_refused(tree, 'not valid UTF-8')
        self.assertEqual(r.line, 3)

    def test_malformed_frame_id(self):
        self.assert_refused(TempTree({'M.md': '## A\n'}, [frame('Bad Id', ('M.md', 'a'))]),
                            'malformed or repeated')

    def test_repeated_frame_id(self):
        self.assert_refused(TempTree({'M.md': '## A\n'}, [frame('f', ('M.md', 'a')), frame('f', ('M.md', 'a'))]),
                            'malformed or repeated')

    def test_frame_without_routes(self):
        self.assert_refused(TempTree({'M.md': '## A\n'}, [frame('f')]), 'has no routes')

    def test_unreadable_inputs(self):
        tree = TempTree({'M.md': '## A\n'}, [])
        tree.inputs.write_text('{not json')
        self.assert_refused(tree, 'frame inputs unreadable')

    def test_route_without_acquire(self):
        fr = frame('f', ('M.md', 'a'))
        del fr['routes'][0]['acquire']
        self.assert_refused(TempTree({'M.md': '## A\n'}, [fr]), 'needs "acquire"')

    def test_route_with_unknown_acquire(self):
        fr = frame('f', ('M.md', 'a'))
        fr['routes'][0]['acquire'] = 'sometimes'
        self.assert_refused(TempTree({'M.md': '## A\n'}, [fr]), 'needs "acquire"')

    def test_frame_without_result(self):
        fr = frame('f', ('M.md', 'a'))
        del fr['result']
        self.assert_refused(TempTree({'M.md': '## A\n'}, [fr]), 'result needs text')

    def test_result_link_outside_routes_and_binds(self):
        fr = frame('f', ('M.md', 'a'))
        fr['result']['links'] = [{'owner': 'standards/M.md', 'anchor': 'b'}]
        self.assert_refused(TempTree({'M.md': '## A\n\n## B\n'}, [fr]), 'is not a route or bind of this frame')

    def test_orientation_link_needs_member_and_anchor(self):
        for bad in ('[x](../M.md)', '[x](#a)', '[x](https://example.org/)'):
            fr = frame('f', ('M.md', 'a'))
            fr['orientation'] = [f'See {bad}.']
            with self.subTest(link=bad):
                self.assert_refused(TempTree({'M.md': '## A\n'}, [fr]), 'orientation link')

    def test_orientation_link_that_resolves_to_no_heading(self):
        fr = frame('f', ('M.md', 'a'))
        fr['orientation'] = ['See [x](../M.md#absent).']
        self.assert_refused(TempTree({'M.md': '## A\n'}, [fr]), 'orientation: anchor "absent"')

    def test_rows_route_without_one_family_table(self):
        fr = frame('f', ('M.md', 'a'))
        fr['routes'][0]['rows'] = {'mode': 'frame-anchors'}
        self.assert_refused(TempTree({'M.md': '## A\n\n| x | y |\n|---|---|\n| 1 | 2 |\n'}, [fr]),
                            'exactly one family table')


class Declarations(unittest.TestCase):
    """The declaration form: links only, digests and sizes in the manifest, nothing copied."""

    def setUp(self):
        fr = frame('f', ('DOC.md', 'alpha'), ('M.md', 'a'), ('DOC.md', 'beta'), first=('a',))
        fr['binds'] = [{'text': 'binds beta.', 'owner': 'standards/DOC.md', 'anchor': 'beta'},
                       {'text': 'binds b', 'owner': 'standards/M.md', 'anchor': 'b'}]
        self.tree = TempTree({'DOC.md': DOC, 'M.md': '## A\n\nalpha body\n\n## B\n\nbeta body\n'}, [fr])

    def tearDown(self):
        self.tree.close()

    def test_manifest_and_page(self):
        self.assertEqual(self.tree.run(), 0)
        manifest = json.loads(self.tree.inputs.read_text())
        entry = manifest['frames'][0]
        data = (self.tree.root / entry['path']).read_bytes()
        text = data.decode()
        self.assertEqual(entry['bytes'], len(data))
        self.assertEqual(entry['sha256'], sha256(data))
        self.assertEqual(list(manifest), ['kind', 'generated', 'limits', 'frames'])
        # the manifest marks itself generated, so a check of the shipped payload reads it as a record
        self.assertTrue(manifest['generated'].startswith('generated by generate_frames.py'))
        self.assertEqual(list(entry), ['id', 'path', 'bytes', 'sha256', 'task', 'scope', 'size', 'result',
                                       'binds', 'routes'])
        self.assertEqual(list(entry['routes'][0]),
                         ['owner', 'anchor', 'acquire', 'section_sha256', 'bytes'])
        for route in entry['routes']:
            owner_bytes = (self.tree.root / route['owner']).read_bytes()
            _, _, extent = gf.Member(route['owner'], owner_bytes).section(route['anchor'])
            self.assertEqual(route['section_sha256'], sha256(extent))
            self.assertEqual(route['bytes'], len(extent))
            self.assertIn(f'(../{Path(route["owner"]).name}#{route["anchor"]}): {len(extent)}.', text)
            self.assertNotIn(route['section_sha256'], text)
            self.assertNotIn(sha256(owner_bytes), text)
        self.assertNotIn('Alpha text.', text)
        self.assertNotIn('## Still inside the tilde block', text)
        self.assertNotIn('alpha body', text)
        self.assertNotIn('Source:', text)
        self.assertTrue(data.endswith(b'\n'))

    def test_page_parts_in_order(self):
        self.assertEqual(self.tree.run(), 0)
        text = (self.tree.root / 'standards/frames/f.md').read_text()
        self.assertTrue(text.startswith('# Frame: f\n\n## Evaluation Family\n\nt\n\nResult: r ('))
        headings = [line[3:] for line in text.splitlines() if line.startswith('## ')]
        self.assertEqual(headings, [h for _, h in gf.PARTS])
        order = [text.index(p) for p in ('\n## Evaluation Family\n', '\nResult: r (', '\n## Material Manifold\n\ns\n',
                                         '\nRead first, in bytes:\n\n- [M, A](../M.md#a): ',
                                         '\nAcquire when material:\n\n- [DOC, Alpha](../DOC.md#alpha): ',
                                         '\n## Invariants\n\n- binds beta', '\n## Capability Envelope\n\nBytes: routes',
                                         '\n## Qualification\n\nNone declared.\n')]
        self.assertEqual(order, sorted(order))
        self.assertNotIn('[Common lines]', text)
        self.assertIn('[DOC, Alpha](../DOC.md#alpha)', text)
        self.assertIn(f'- binds beta ([DOC, Beta](../DOC.md#beta); {len(member(DOC).section("beta")[2])} bytes).', text)
        self.assertIn('## Authorities\n\nNone declared.\n', text)

    def test_sizes(self):
        self.assertEqual(self.tree.run(), 0)
        entry = json.loads(self.tree.inputs.read_text())['frames'][0]
        doc, m = member(DOC, 'standards/DOC.md'), member('## A\n\nalpha body\n\n## B\n\nbeta body\n', 'standards/M.md')
        alpha, beta, a, b = (len(doc.section('alpha')[2]), len(doc.section('beta')[2]),
                             len(m.section('a')[2]), len(m.section('b')[2]))
        # the bind on DOC's Beta lies inside a route; only the bind on M.md#b is outside the routes
        page = (self.tree.root / 'standards/frames/f.md').read_bytes()
        # with no common parts, adopting the frame alone reads its page and its read-first lines
        self.assertEqual(entry['size'], {'routes_bytes': alpha + a + beta, 'read_first_bytes': a,
                                         'binds_outside_routes_bytes': b, 'adopt_alone_bytes': len(page) + a})
        text = page.decode()
        self.assertIn(f'Bytes: routes {alpha + a + beta}; read first {a}; bound outside the routes {b}.', text)

    def test_binds_outside_routes_count_each_line_once(self):
        fr = frame('g', ('M.md', 'a'))
        fr['binds'] = [{'text': 'span', 'owner': 'standards/M.md', 'anchor': 'b', 'span_until': 'c'},
                       {'text': 'inside the span', 'owner': 'standards/M.md', 'anchor': 'c'},
                       {'text': 'partly a route', 'owner': 'standards/M.md', 'anchor': 'a', 'span_until': 'b'}]
        text = '## A\n\nalpha\n\n## B\n\nbeta\n\n## C\n\ngamma\n\n## D\n\ndelta\n'
        tree = TempTree({'M.md': text}, [fr])
        try:
            self.assertEqual(tree.run(), 0)
            entry = json.loads(tree.inputs.read_text())['frames'][0]
            m = member(text, 'standards/M.md')
            self.assertEqual(entry['size']['binds_outside_routes_bytes'],
                             len(m.section('b')[2]) + len(m.section('c')[2]))
            self.assertEqual(entry['binds'][0]['bytes'], len(m.section('b')[2]) + len(m.section('c')[2]))
        finally:
            tree.close()

    def test_read_first_phrasing(self):
        # The read-first routes and those acquired when material are two lists, each route named by its link.
        text = '## A\n\nx\n\n## B\n\ny\n'
        m = member(text, 'standards/M.md')
        a, b = (f'- [M, {x.upper()}](../M.md#{x}): {len(m.section(x)[2])}.\n' for x in 'ab')
        cases = [((), f'Acquire when material, in bytes:\n\n{a}{b}\n', 'Read first'),
                 (('a', 'b'), f'Read first, in bytes:\n\n{a}{b}\n', 'Acquire when material'),
                 (('b',), f'Read first, in bytes:\n\n{b}\nAcquire when material:\n\n{a}\n', 'route 1')]
        for first, want, absent in cases:
            tree = TempTree({'M.md': text}, [frame('f', ('M.md', 'a'), ('M.md', 'b'), first=first)])
            try:
                with self.subTest(first=first):
                    self.assertEqual(tree.run(), 0)
                    page = (tree.root / 'standards/frames/f.md').read_text()
                    self.assertIn(want, page)
                    self.assertNotIn(absent, page)
                    self.assertNotRegex(page, ROUTE_BY_NUMBER)
            finally:
                tree.close()


class Orientation(unittest.TestCase):
    """A hand-written orientation is placed above the routes and its links are recorded."""

    def test_orientation_rendered_and_links_recorded(self):
        fr = frame('boot', ('M.md', 'a'))
        fr['binds'] = [{'text': 'binds b', 'owner': 'standards/M.md', 'anchor': 'b'}]
        fr['orientation'] = ['First paragraph, see [B](../M.md#b).', 'Second, see [B](../M.md#b) and [A](../M.md#a).']
        tree = TempTree({'M.md': '## A\n\nx\n\n## B\n\ny\n'}, [fr])
        try:
            self.assertEqual(tree.run(), 0)
            text = (tree.root / 'standards/frames/boot.md').read_text()
            self.assertIn('\nOrientation:\n\nFirst paragraph, see [B](../M.md#b).\n\nSecond, see', text)
            self.assertLess(text.index('Orientation:'), text.index('Acquire when material, in bytes'))
            self.assertIn('Read first: the Orientation.', text)
            entry = json.loads(tree.inputs.read_text())['frames'][0]
            self.assertEqual([(x['owner'], x['anchor']) for x in entry['orientation_links']],
                             [('standards/M.md', 'b'), ('standards/M.md', 'a')])
            self.assertEqual(entry['orientation_links'][0]['section_sha256'], sha256(b'## B\n\ny\n'))
            self.assertEqual(entry['orientation'], fr['orientation'])
            self.assertEqual(tree.run('--check'), 0)
        finally:
            tree.close()

    def test_orientation_link_outside_routes_and_binds_is_refused(self):
        fr = frame('boot', ('M.md', 'a'))
        fr['orientation'] = ['See [B](../M.md#b).']
        tree = TempTree({'M.md': '## A\n\nx\n\n## B\n\ny\n'}, [fr])
        try:
            before = tree.files()
            with self.assertRaises(gf.Refusal) as caught:
                gf.build(tree.root, tree.inputs)
            self.assertIn('orientation link standards/M.md#b names a section no route or bind', caught.exception.reason)
            self.assertEqual(tree.files(), before)
        finally:
            tree.close()


class Regeneration(unittest.TestCase):
    """Regeneration is byte-identical; a changed member is detected as drift."""

    def test_byte_identical_and_drift(self):
        tree = TempTree({'DOC.md': DOC}, [frame('f', ('DOC.md', 'alpha'), ('DOC.md', 'beta'))])
        try:
            self.assertEqual(tree.run(), 0)
            first = tree.files()
            self.assertEqual(tree.run('--check'), 0)
            self.assertEqual(tree.run(), 0)
            self.assertEqual(tree.files(), first)
            (tree.root / 'standards' / 'DOC.md').write_text(DOC.replace('Beta text.', 'Beta text, changed.'))
            self.assertEqual(tree.run('--check'), 1)
            self.assertEqual(tree.run(), 0)
            manifest = json.loads(tree.inputs.read_text())
            routes = manifest['frames'][0]['routes']
            old = json.loads(first[Path('standards/frames/FRAME_INPUTS.json')])['frames'][0]['routes']
            self.assertNotIn('owner_sha256', routes[0])
            self.assertEqual(routes[0], old[0])
            self.assertNotEqual(routes[1]['section_sha256'], old[1]['section_sha256'])
            self.assertEqual(routes[1]['bytes'], old[1]['bytes'] + len(', changed'))
        finally:
            tree.close()

    def test_tenant_regeneration_is_byte_identical_in_memory(self):
        inputs = TENANT / gf.INPUTS_RELATIVE
        first = gf.build(TENANT, inputs)
        second = gf.build(TENANT, inputs)
        self.assertEqual(first, second)

    def test_tenant_manifest_is_a_fixed_point(self):
        """The manifest is both input and output: generating from the generated manifest changes nothing."""
        inputs = TENANT / gf.INPUTS_RELATIVE
        outputs = gf.build(TENANT, inputs)
        with tempfile.TemporaryDirectory() as d:
            again = Path(d) / 'FRAME_INPUTS.json'
            again.write_bytes(outputs[inputs])
            second = gf.build(TENANT, again)
        self.assertEqual(second[again], outputs[inputs])
        self.assertEqual({p: v for p, v in second.items() if p != again},
                         {p: v for p, v in outputs.items() if p != inputs})

    def test_default_root_is_the_common_tenant(self):
        self.assertTrue((gf.TENANT_ROOT / gf.INPUTS_RELATIVE).is_file(), gf.TENANT_ROOT)
        self.assertEqual(gf.TENANT_ROOT, (HERE.parents[2] / 'build_tenants/common').resolve())

    def test_tenant_files_are_current(self):
        """The tenant passes the declaration check: every route and bind resolves and its record matches."""
        with contextlib.redirect_stdout(io.StringIO()) as out:
            self.assertEqual(cf.main(['--root', str(TENANT)]), 0, out.getvalue())
        self.assertTrue(out.getvalue().startswith('ok: '), out.getvalue())


# RW1 finding F14: sections that end early under the Codex rule at a heading
# inside a fenced block. Anchors are those of the current members.
F14_SECTIONS = [
    ('REFERENCE_FRAME.md', 'the-activation-packet'),
    ('REFERENCE_FRAME.md', 'minimal-activation-binding'),
    ('REFERENCE_FRAME.md', 'minimal-declarations'),
    ('REFERENCE_FRAME.md', 'minimal-frame-declaration'),
    ('REFERENCE_FRAME.md', 'minimal-frame-set-declaration'),
    ('POSTING_GUIDE.md', 'structure'),
    ('TICKETS.md', 'implementation-migration'),
    ('TICKETS.md', 'declaration-and-checklist'),
    ('TICKETS.md', 'recommended-shapes'),
]


class F14Sections(unittest.TestCase):
    """Requirement 5: each RW1 F14 section is extracted to its full extent."""

    def test_full_extent(self):
        for name, anchor in F14_SECTIONS:
            with self.subTest(section=f'{name}#{anchor}'):
                m = gf.load_member(TENANT, f'standards/{name}')
                start, end, extent = m.section(anchor)
                level = next(h[1] for h in m.headings if h[0] == start)
                inside = [h for h in m.fenced_headings if start < h[0] < end]
                self.assertTrue(inside, 'the section holds a heading line inside a fenced block')
                for index, _, _, _ in inside:
                    self.assertIn(m.lines[index], extent)
                following = [h for h in m.headings if h[0] >= end]
                if following:
                    self.assertEqual(following[0][0], end)
                    self.assertLessEqual(following[0][1], level)
                else:
                    self.assertEqual(end, len(m.lines))
                text = m.data.decode('utf-8')
                self.assertLess(len(codex_extent(text, anchor).encode()), len(extent),
                                'the Codex rule would end this section early')


TENANT_FRAMES = ('bootstrap', 'ticket-build', 'candidate-evaluate', 'rf-task-a', 'rf-task-b', 'ac-task-a',
                 'traversal-task-f', 'eb-task-d', 'dm-task-d', 'configuration', 'binding', 'stale-summary',
                 'acceptance-release', 'member-build-assess', 'product-composition',
                 'sdlc-executive', 'sdlc-worker', 'sdlc-builder')
NEW_FRAMES = ('ticket-build', 'candidate-evaluate')
DELIVERY_FRAMES = ('sdlc-executive', 'sdlc-worker', 'sdlc-builder')


class TenantFrames(unittest.TestCase):
    """The shipped declarations: every frame present, routes as links, the entry frame's form, the adoption limit."""

    @classmethod
    def setUpClass(cls):
        cls.inputs = TENANT / gf.INPUTS_RELATIVE
        cls.outputs = gf.build(TENANT, cls.inputs)
        cls.manifest = json.loads(cls.outputs[cls.inputs])

    def test_every_frame_declared(self):
        self.assertEqual([f['id'] for f in self.manifest['frames']], list(TENANT_FRAMES))
        self.assertEqual(self.manifest['kind'], 'reference_frame_declarations')
        self.assertFalse([x for x in self.manifest['limits'] if '160000' in x or 'excerpt' in x])

    def test_routes_are_links_in_order(self):
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                data = self.outputs[TENANT / entry['path']].decode()
                found = re.findall(r'^- \[[^\]]+\]\(\.\./([^)#]+)#([^)]+)\): (\d+)[.,;]', data, re.M)
                # the read-first list, then the list acquired when material, each in the manifest's order
                ordered = sorted(entry['routes'], key=lambda r: r['acquire'] != 'read_first')
                self.assertEqual(found, [(Path(r['owner']).name, r['anchor'], str(r['bytes'])) for r in ordered])
                self.assertNotIn('Source:', data)
                self.assertIn(f'Bytes: routes {entry["size"]["routes_bytes"]};', data)

    def test_no_route_is_cited_by_its_number(self):
        readme = self.outputs[TENANT / gf.README_RELATIVE].decode()
        regions = [readme[readme.index(start.decode()):readme.index(end.decode())]
                   for start, end in ((gf.COMMON_START, gf.COMMON_END), (gf.INDEX_START, gf.INDEX_END))]
        for name, text in [(e['id'], self.outputs[TENANT / e['path']].decode()) for e in self.manifest['frames']] + \
                [('README', region) for region in regions]:
            with self.subTest(page=name):
                self.assertNotRegex(text, ROUTE_BY_NUMBER)
                self.assertNotRegex(text, r'(?m)^\d+\. \[')

    def test_within_names_one_route_of_the_same_member(self):
        readme = self.outputs[TENANT / gf.README_RELATIVE].decode()
        common = re.findall(r'^- \[([A-Z_]+), ([^\]]+)\]\(', readme[readme.index(gf.COMMON_ROUTES_HEAD):], re.M)
        nested = 0
        for entry in self.manifest['frames']:
            data = self.outputs[TENANT / entry['path']].decode()
            routes = re.findall(r'^- \[([A-Z_]+), ([^\]]+)\]\([^)]*\): \d+(?:, within ([^;.]+))?', data, re.M)
            labels = [(m, h) for m, h, _ in routes] + common
            for m, h, within in routes:
                if within:
                    nested += 1
                    with self.subTest(frame=entry['id'], route=h):
                        self.assertEqual([x for x in labels if x[1] == within], [(m, within)])
        self.assertGreater(nested, 0)

    def test_result_frames_route_results(self):
        for entry in self.manifest['frames']:
            routes = [(r['owner'], r['anchor']) for r in entry['routes']]
            with self.subTest(frame=entry['id']):
                self.assertIn(('standards/FOUNDATIONS.md', 'results'), routes)
                if entry['id'] == 'product-composition':
                    # Its declared scope is the composition owner, read first with the core values.
                    self.assertEqual([(r['owner'], r['anchor']) for r in entry['routes'] if r['acquire'] == 'read_first'],
                                     [('standards/PRODUCT_DEFINITION.md', 'recursive-discovery-and-explicit-composition'),
                                      ('standards/FOUNDATIONS.md', 'core-values')])

    def test_every_page_has_the_twelve_parts(self):
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                data = self.outputs[TENANT / entry['path']]
                self.assertTrue(data.startswith(f'# Frame: {entry["id"]}\n'.encode()))
                self.assertEqual(cf.part_failures(entry['path'], data), [])
                self.assertEqual([line[3:] for line in data.decode().splitlines() if line.startswith('## ')],
                                 [h for _, h in gf.PARTS])

    def test_tasks_and_qualification_tasks(self):
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                data = self.outputs[TENANT / entry['path']].decode()
                self.assertIn(f'## Evaluation Family\n\n{entry["task"]}\n', data)
                self.assertTrue(entry['inputs'])
                if entry['id'] in NEW_FRAMES + DELIVERY_FRAMES:
                    self.assertNotIn('qualification_task', entry)
                    self.assertEqual(entry['qualification'], 'not qualified in this form')
                else:
                    self.assertNotEqual(entry['qualification_task'], entry['task'])
                    self.assertNotIn(entry['qualification_task'], data)

    def test_read_first_sets_are_within_the_limit(self):
        limit = gf.read_first_limit(self.manifest['limits'])
        self.assertEqual(limit, 20000)
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                self.assertLessEqual(entry['size']['read_first_bytes'], limit)

    def test_disposition_frames_name_the_decision_owner(self):
        sentence = ('a disposition where the actor holds decision authority or an admitted proxy grant, otherwise a '
                    'recommendation with its core value returned to the decision owner')
        for fid in ('eb-task-d', 'acceptance-release'):
            with self.subTest(frame=fid):
                self.assertIn(sentence, self.outputs[TENANT / f'standards/frames/{fid}.md'].decode())

    def test_every_frame_binds_a_section_outside_its_routes(self):
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                self.assertGreater(entry['size']['binds_outside_routes_bytes'], 0)

    def test_entry_frame(self):
        boot = next(f for f in self.manifest['frames'] if f['id'] == 'bootstrap')
        self.assertEqual(boot['path'], 'standards/frames/bootstrap.md')
        self.assertTrue(boot['orientation'])
        self.assertEqual([r for r in boot['routes'] if r['acquire'] == 'read_first'], [])
        self.assertEqual(boot['size']['read_first_bytes'], 0)
        anchors = {(x['owner'], x['anchor']) for x in boot['orientation_links']}
        for needed in (('standards/REFERENCE_FRAME.md', 'rf-002-finite-attention'),
                       ('standards/ACTIVATION.md', 'the-step'),
                       ('standards/ACTIVATION.md', 'configuration'),
                       ('standards/ACTIVATION.md', 'admission'),
                       ('standards/ACTIVATION.md', 'context-construction-under-an-envelope'),
                       ('standards/README.md', 'common-parts-of-every-shipped-declaration'),
                       ('standards/README.md', 'frame-index'),
                       ('standards/EXECUTIVE_BASELINE.md', 'executive-activates-worker')):
            self.assertIn(needed, anchors)
        # every orientation link other than the README is a route or bind of the frame
        carried = {(r['owner'], r['anchor']) for r in gf.resolved_routes(boot, self.manifest['common_routes'])}
        carried |= {(b.get('owner'), b.get('anchor')) for b in boot['binds']}
        self.assertEqual({x for x in anchors if x[0] != 'standards/README.md'} - carried, set())
        self.assertEqual(self.manifest['frames'][0]['id'], 'bootstrap')
        self.assertEqual([f['id'] for f in self.manifest['frames'][1:3]], list(NEW_FRAMES))
        text = ' '.join(boot['orientation'])
        self.assertIn('`admission_refused`', text)
        self.assertIn('only an admitted contract activates it', text)
        self.assertIn(('standards/PRODUCT_DEFINITION.md', 'recursive-discovery-and-explicit-composition'), anchors)
        page = self.outputs[TENANT / boot['path']].decode()
        self.assertIn('Read first: the Orientation and the [common parts](../README.md#common-parts-of-every-'
                      f'shipped-declaration) ({self.manifest["common_bytes"]} bytes).', page)
        # the result answers each question of the family: basis and definition, carrier, admission, sections
        self.assertEqual([x['anchor'] for x in boot['result']['links']],
                         ['required-definition-relations', 'recursive-discovery-and-explicit-composition',
                          'carrier-selection', 'admission', 'acquisition'])
        self.assertNotIn('what the step may do before one does', boot['task'])
        readme = self.outputs[TENANT / gf.README_RELATIVE].decode()
        block = readme[readme.index(gf.COMMON_START.decode()):readme.index(gf.COMMON_END.decode())]
        for value in ('satisfied', 'falsified', 'indeterminate', 'out_of_frame', 'invalid_basis'):
            self.assertIn(f'`{value}`', block)

    def test_every_orientation_sentence_links_its_owner(self):
        for entry in self.manifest['frames']:
            for paragraph in entry.get('orientation') or []:
                for sentence in re.split(r'(?<=\.)\s+(?=[A-Z])', paragraph):
                    with self.subTest(frame=entry['id'], sentence=sentence[:60]):
                        self.assertRegex(sentence, r'\]\(\.\./[^)#]+\.md#[^)]+\)')

    def test_no_digest_in_page_prose(self):
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                self.assertIsNone(re.search(rb'[0-9a-f]{64}', self.outputs[TENANT / entry['path']]))

    def test_adoption_limit(self):
        most = gf.adopt_limit(self.manifest['limits'])
        self.assertEqual(most, 44000)
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                page = self.outputs[TENANT / entry['path']]
                alone = self.manifest['common_bytes'] + len(page) + entry['size']['read_first_bytes']
                self.assertEqual(entry['size']['adopt_alone_bytes'], alone)
                self.assertLessEqual(alone, most)

    def test_common_parts_once_with_pointers(self):
        common = self.manifest['common']
        readme = self.outputs[TENANT / gf.README_RELATIVE]
        routes = gf.common_routes_view(TENANT, self.inputs, self.manifest)[1]
        self.assertEqual(gf.with_common(readme, common, routes), readme)
        self.assertEqual(self.manifest['common_bytes'],
                         len(gf.Member('standards/README.md', readme).section(gf.COMMON_ANCHOR)[2]))
        for entry in self.manifest['frames']:
            with self.subTest(frame=entry['id']):
                data = self.outputs[TENANT / entry['path']]
                self.assertEqual(cf.common_page_failures(entry, data, common), [])
                self.assertIn('the Orientation and the [common parts]' if entry.get('orientation')
                              else 'once, on first adopting any shipped frame: the [common parts]', data.decode())

    def test_route_labels_name_member_and_heading(self):
        eb = self.outputs[TENANT / 'standards/frames/eb-task-d.md'].decode()
        self.assertIn('[EXECUTIVE_BASELINE, Executive evaluates the work result]'
                      '(../EXECUTIVE_BASELINE.md#executive-evaluates-the-work-result)', eb)
        self.assertNotIn('§', eb)

    def test_candidate_and_ticket_inputs_name_author_and_owner(self):
        fr = {f['id']: f for f in self.manifest['frames']}
        self.assertIn("the candidate's author", fr['candidate-evaluate']['inputs'])
        self.assertIn('the owner who evaluates and disposes the work result', fr['ticket-build']['inputs'])
        self.assertIn('returned to the decision owner through the durable result and evidence surface the admitted contract names',
                      fr['candidate-evaluate']['result']['text'])

    def test_current_frames_bind_their_declared_shared_relations(self):
        for fr in self.manifest['frames']:
            owners = {(b.get('owner'), b.get('anchor')) for b in fr.get('binds') or []}
            if fr['id'] == 'product-composition':
                self.assertEqual(owners, {
                    ('standards/ACTIVATION.md', 'refinement'),
                    ('standards/FOUNDATIONS.md', 'assurance-relations'),
                    ('standards/FOUNDATIONS.md', 'change-impact-and-evidence-reuse'),
                })
            else:
                self.assertIn(('standards/ACTIVATION.md', 'construction-relation'), owners, fr['id'])

    def test_untagged_shared_relation_binds_fail_the_check(self):
        """product-composition as cut in 3.3.0-rc.2: its assurance and reuse binds had no `common` tag
        and no span, so its Invariants part had no pointer. The generator accepts that input; the
        check derives applicability from the bound anchors and fails it."""
        with tempfile.TemporaryDirectory() as scratch:
            root = Path(scratch) / 'tenant'
            writable_copy(TENANT, root)
            inputs = root / gf.INPUTS_RELATIVE
            manifest = json.loads(inputs.read_text(encoding='utf-8'))
            entry = next(f for f in manifest['frames'] if f['id'] == 'product-composition')
            for b in entry['binds']:
                if b.get('anchor') in ('assurance-relations', 'change-impact-and-evidence-reuse'):
                    b.pop('common', None)
                    b.pop('span_until', None)
            inputs.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(gf.main(['--root', str(root)]), 0)
            page = (root / entry['path']).read_text(encoding='utf-8')
            self.assertNotIn('[Common lines](../README.md#invariants)', page)
            failures = cf.check(root, inputs)[0]
            for key in ('assurance', 'reuse'):
                self.assertTrue(any(f'product-composition bind: binds the section the common Invariants line '
                                    f'"{key}" names first but does not name that line' in x for x in failures),
                                failures)
            self.assertTrue(any('product-composition.md: the part "Invariants" lacks its pointer' in x
                                for x in failures), failures)


class RowSelection(unittest.TestCase):
    """A `rows: frame-anchors` route names the family-table rows that cite a section the frame carries."""
    TEXT = (
        '# M\n\n## Entry\n\ntext\n\n## Foundation to law\n\npreamble\n\n'
        '| Instance premise | Standing |\n|---|---|\n| I1 | adopted |\n\n'
        '| Id | Premises, with standing | Consequence that follows | Rule in this member that states it | Added choice | Pillar |\n'
        '|---|---|---|---|---|---|\n'
        '| F1-R1 | P1 | by P1 so a | [Entry](#entry) | none | 1 |\n'
        '| F1-R2 | P2 | by P2 so b | [Other](#other) | none | 2 |\n'
        '| F1-R4 | P3 | by P3 so c | [Y, Yy](Y.md#yy); [Entry](#entry) | none | 3 |\n'
        '| F1-R3 | P4 | by P4 so d | (#entry) in code `[x](#entry)` | none | 4 |\n\n'
        'after the table\n\n## Other\n\nz\n')

    def test_names_cited_rows_by_id(self):
        m = member(self.TEXT, 'standards/M.md')
        start, end, _ = m.section('foundation-to-law')
        rows, total = gf.select_rows(m, start, end, 'standards/M.md', {'M.md': {'entry'}, 'Y.md': set()})
        # a row is named by its id, not its place: F1-R4 stands third; P4's bare (#entry) and code span are not links
        self.assertEqual((rows, total), (['F1-R1', 'F1-R4'], 4))

    def test_family_table_without_ids_is_refused(self):
        text = self.TEXT.replace('| Id ', '').replace('|---|---|---|---|---|---|', '|---|---|---|---|---|')
        text = re.sub(r'\| F1-R\d ', '', text)
        m = member(text, 'standards/M.md')
        start, end, _ = m.section('foundation-to-law')
        with self.assertRaises(gf.Refusal):
            gf.select_rows(m, start, end, 'standards/M.md', {'M.md': {'entry'}})

    def test_cross_member_link_counts_when_that_owner_route_is_carried(self):
        m = member(self.TEXT, 'standards/M.md')
        start, end, _ = m.section('foundation-to-law')
        self.assertEqual(gf.select_rows(m, start, end, 'standards/M.md', {'Y.md': {'yy'}}), (['F1-R4'], 4))

    def test_build_names_rows_and_records_them(self):
        tree = TempTree({'M.md': self.TEXT, 'Y.md': '# Y\n\n## yy\n\nq\n'},
                        [{'id': 'f', 'task': 't', 'scope': 's',
                          'result': {'text': 'r', 'links': [{'owner': 'standards/M.md', 'anchor': 'entry'}]},
                          'routes': [
                              {'owner': 'standards/M.md', 'anchor': 'entry', 'acquire': 'read_first'},
                              {'owner': 'standards/M.md', 'anchor': 'foundation-to-law', 'acquire': 'when_material',
                               'rows': {'mode': 'frame-anchors'}}]}])
        try:
            out = gf.build(tree.root, tree.inputs)
            page = out[tree.root / 'standards/frames/f.md'].decode()
            manifest = json.loads(out[tree.inputs].decode())
            self.assertIn('; family-table rows F1-R1 and F1-R4 of 4.', page)
            self.assertNotIn('| P1 |', page)
            self.assertNotIn('preamble', page)
            self.assertEqual(manifest['frames'][0]['routes'][1]['rows'],
                             {'mode': 'frame-anchors', 'rows': ['F1-R1', 'F1-R4'], 'total': 4})
        finally:
            tree.close()

    def test_row_names(self):
        self.assertEqual(gf.name_rows([], 13), 'no family-table row of 13')
        self.assertEqual(gf.name_rows(['F2-R5'], 17), 'family-table row F2-R5 of 17')
        self.assertEqual(gf.name_rows(['F2-R5', 'F2-R6', 'F2-R8'], 13),
                         'family-table rows F2-R5, F2-R6 and F2-R8 of 13')


class Bindings(unittest.TestCase):
    """I5, E2E-01: a frame binds obligations by owner section and digest without copying it;
    an edit outside the sections a frame names is no drift, and --check names each changed section."""

    def test_binds_rendered_and_recorded(self):
        fr = frame('f', ('M.md', 'a'))
        fr['binds'] = [{'text': 'binds the relation', 'owner': 'standards/M.md', 'anchor': 'b'},
                       {'text': 'plain bind'}]
        tree = TempTree({'M.md': '## A\n\nalpha\n\n## B\n\nbeta\n'}, [fr])
        try:
            self.assertEqual(tree.run(), 0)
            data = (tree.root / 'standards/frames/f.md').read_text()
            owner = sha256((tree.root / 'standards/M.md').read_bytes())
            b_bytes = len(b'## B\n\nbeta\n')
            self.assertIn(f'## Invariants\n\n- binds the relation ([M, B](../M.md#b); {b_bytes} bytes).\n- plain bind\n', data)
            self.assertNotIn('\nbeta\n', data)
            self.assertNotIn(owner, data)
            entry = json.loads(tree.inputs.read_text())['frames'][0]
            self.assertNotIn('owner_sha256', entry['binds'][0])
            self.assertEqual(entry['binds'][0]['section_sha256'], sha256(b'## B\n\nbeta\n'))
            self.assertEqual(entry['binds'][0]['bytes'], len(b'## B\n\nbeta\n'))
            self.assertEqual(entry['binds'][1], {'text': 'plain bind'})
            self.assertEqual(tree.run('--check'), 0)
        finally:
            tree.close()

    def test_bind_span_digests_the_family(self):
        fr = frame('f', ('M.md', 'a'))
        fr['binds'] = [{'text': 'binds the family', 'owner': 'standards/M.md', 'anchor': 'b', 'span_until': 'c'}]
        tree = TempTree({'M.md': '## A\n\nalpha\n\n## B\n\nbeta\n\n## C\n\ngamma\n\n## D\n\ndelta\n'}, [fr])
        try:
            self.assertEqual(tree.run(), 0)
            data = (tree.root / 'standards/frames/f.md').read_text()
            span = b'## B\n\nbeta\n\n## C\n\ngamma\n\n'  # a section's extent runs to the next heading
            self.assertIn(f'([M, B](../M.md#b) through [M, C](../M.md#c); {len(span)} bytes).', data)
            entry = json.loads(tree.inputs.read_text())['frames'][0]
            self.assertEqual(entry['binds'][0]['section_sha256'], sha256(span))
            self.assertEqual(entry['binds'][0]['span_until'], 'c')
            self.assertEqual(tree.run('--check'), 0)
            fr['binds'] = [{'text': 'x', 'owner': 'standards/M.md', 'anchor': 'c', 'span_until': 'b'}]
            tree.write([fr])
            self.assertEqual(tree.run(), 2)
        finally:
            tree.close()

    def test_malformed_binds_refused(self):
        for bad in ('text', [], [{'owner': 'standards/M.md', 'anchor': 'a'}], [{'text': 'x', 'owner': 'standards/M.md'}],
                    [{'text': 'x', 'owner': 'standards/M.md', 'anchor': 'absent'}]):
            fr = frame('f', ('M.md', 'a'))
            fr['binds'] = bad
            tree = TempTree({'M.md': '## A\n'}, [fr])
            try:
                before = tree.files()
                self.assertEqual(tree.run(), 2, bad)
                self.assertEqual(tree.files(), before)
            finally:
                tree.close()

    def test_an_edit_outside_named_sections_is_no_drift_and_check_names_each_changed_section(self):
        fr = frame('f', ('M.md', 'a'))
        fr['binds'] = [{'text': 'bind', 'owner': 'standards/M.md', 'anchor': 'c'}]
        fr['parts'] = linked_parts('../M.md#a')
        tree = TempTree({'M.md': '## A\n\nalpha\n\n## B\n\nbeta\n\n## C\n\ngamma\n'}, [fr])
        try:
            self.assertEqual(tree.run(), 0)
            path = tree.root / 'standards/M.md'

            def check_output():
                out = io.StringIO()
                with contextlib.redirect_stdout(out):
                    self.assertEqual(gf.main(['--root', str(tree.root), '--check']), 1)
                return out.getvalue()

            path.write_text(path.read_text().replace('beta', 'beta more'))
            self.assertEqual(tree.run('--check'), 0)
            self.assertEqual(tree.check(), [])
            path.write_text(path.read_text().replace('gamma', 'gamma more'))
            self.assertIn('section-drift: f bind M.md#c', check_output())
            path.write_text(path.read_text().replace('alpha', 'alpha more'))
            self.assertIn('section-drift: f M.md#a', check_output())
        finally:
            tree.close()


class SectionPins(unittest.TestCase):
    """The two controls on the tenant's own frames: a frame pins the sections it names, by heading, and
    nothing else of an owner. An edit outside every named section fails no frame check and changes no
    record; an edit inside one named section fails exactly the frames that name it."""

    FRAME_FAILURE = re.compile(r'^fail: ([a-z0-9-]+) (?:route|bind|result link|orientation link|part link) \d+: '
                               r'recorded section_sha256 ')

    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.root = Path(self.dir.name)
        writable_copy(TENANT / 'standards', self.root / 'standards')
        self.inputs = self.root / gf.INPUTS_RELATIVE
        self.manifest = json.loads(self.inputs.read_text())
        self.assertNotIn('owner_sha256', self.inputs.read_text())
        self.assertEqual(cf.check(self.root, self.inputs)[0], [])

    def tearDown(self):
        self.dir.cleanup()

    def named(self):
        """{owner: [(frame id, or None for the common parts and preamble, line range)]}: every named section."""
        members, out = {}, {}

        def add(fid, x):
            if x.get('owner') and x.get('anchor'):
                if x['owner'] not in members:
                    members[x['owner']] = gf.load_member(self.root, x['owner'])
                lines, _ = gf.section_record(members[x['owner']], x['anchor'], x.get('span_until'))
                out.setdefault(x['owner'], []).append((fid, lines))

        m = self.manifest
        for x in (m.get('preamble_links') or []) + (m.get('common_links') or []) + (m.get('common_routes') or []):
            add(None, x)
        for f in m['frames']:
            for x in (f.get('routes', []) + (f.get('binds') or []) + (f.get('result') or {}).get('links', [])
                      + (f.get('orientation_links') or []) + (f.get('part_links') or [])):
                add(f['id'], x)
        return out, members

    def generator_check(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
            code = gf.main(['--root', str(self.root), '--check'])
        return code, out.getvalue()

    def test_an_edit_outside_every_named_section_fails_nothing(self):
        named, members = self.named()
        owner = max((o for o in named if o != gf.README_RELATIVE.as_posix()), key=lambda o: len(named[o]))
        member = members[owner]
        covered = set().union(*(set(lines) for _, lines in named[owner]))
        free = [i for i, raw in enumerate(member.lines)
                if i not in covered and not raw.strip() and not member.fenced[i]]
        self.assertTrue(free, f'{owner} has no blank line outside its named sections')
        lines = list(member.lines)
        lines.insert(free[-1] + 1, b'A paragraph inserted where no frame routes, binds or links.\n\n')
        (self.root / owner).write_bytes(b''.join(lines))
        self.assertEqual(cf.check(self.root, self.inputs)[0], [])
        self.assertEqual(self.generator_check(), (0, ''))

    def test_an_edit_inside_one_named_section_fails_exactly_the_frames_that_name_it(self):
        named, members = self.named()
        frames = {f['id'] for f in self.manifest['frames']}
        chosen = None
        for owner in sorted(o for o in named if o != gf.README_RELATIVE.as_posix()):
            member = members[owner]
            for i, raw in enumerate(member.lines):
                text = raw.decode('utf-8')
                if member.fenced[i] or text.startswith(('#', '|', '<')) or not re.search(r'[a-z]', text):
                    continue
                naming = {fid for fid, lines in named[owner] if i in lines}
                if None in naming or not naming or len(naming) >= len(frames) // 2:
                    continue
                chosen = (owner, i, naming)
                break
            if chosen:
                break
        self.assertIsNotNone(chosen)
        owner, i, naming = chosen
        lines = list(members[owner].lines)
        text = lines[i].decode('utf-8')
        at = re.search(r'[a-z]', text).start()
        lines[i] = (text[:at] + text[at].upper() + text[at + 1:]).encode('utf-8')  # same bytes, other content
        (self.root / owner).write_bytes(b''.join(lines))
        failures = cf.check(self.root, self.inputs)[0]
        failed = {m[1] for m in map(self.FRAME_FAILURE.match, failures) if m}
        self.assertEqual(failed, naming, failures)
        rest = [f for f in failures if not self.FRAME_FAILURE.match(f)]
        self.assertEqual(rest, ['fail: regeneration: standards/frames/FRAME_INPUTS.json would change'])
        code, out = self.generator_check()
        self.assertEqual(code, 1)
        drifted = {line.split()[1] for line in out.splitlines() if line.startswith('section-drift: ')}
        self.assertEqual(drifted, naming, out)
        self.assertNotIn('frame-drift', out)


class Check(unittest.TestCase):
    """check_frames.py passes on current declarations and fails on each named defect."""

    OWNER = ('## A\n\nThe first owning paragraph is long enough to count as a copied line here.\n\n'
             '## B\n\nbeta\n')

    def setUp(self):
        fr = frame('f', ('M.md', 'a'), first=('a',))
        fr['binds'] = [{'text': 'binds b', 'owner': 'standards/M.md', 'anchor': 'b'}]
        fr['parts'] = linked_parts('../M.md#a')
        self.tree = TempTree({'M.md': self.OWNER}, [fr])
        self.assertEqual(self.tree.run(), 0)
        self.page = self.tree.root / 'standards/frames/f.md'

    def tearDown(self):
        self.tree.close()

    def manifest(self):
        return json.loads(self.tree.inputs.read_text())

    def edit_manifest(self, change):
        m = self.manifest()
        change(m['frames'][0])
        self.tree.inputs.write_text(json.dumps(m, indent=2) + '\n')

    def assert_fails(self, needle):
        failures = self.tree.check()
        self.assertTrue(any(needle in f for f in failures), failures)
        return failures

    def test_current_declarations_pass(self):
        self.assertEqual(self.tree.check(), [])

    def test_tenant_passes(self):
        failures, frames, links = cf.check(TENANT, TENANT / gf.INPUTS_RELATIVE)
        self.assertEqual(failures, [])
        self.assertEqual(frames, len(TENANT_FRAMES))
        self.assertGreater(links, 0)

    def test_route_that_does_not_resolve(self):
        self.edit_manifest(lambda f: f['routes'][0].update(anchor='absent'))
        self.assert_fails('route 1: standards/M.md#absent does not resolve')

    def test_bind_that_does_not_resolve(self):
        self.edit_manifest(lambda f: f['binds'][0].update(owner='standards/Absent.md'))
        self.assert_fails('bind 1: standards/Absent.md#b does not resolve')

    def test_recorded_section_digest_differs(self):
        self.edit_manifest(lambda f: f['routes'][0].update(section_sha256='0' * 64))
        self.assert_fails('recorded section_sha256')

    def test_recorded_size_differs(self):
        self.edit_manifest(lambda f: f['binds'][0].update(bytes=1))
        self.assert_fails('recorded bytes 1 differs from the owner')
        self.edit_manifest(lambda f: f['size'].update(read_first_bytes=1))
        self.assert_fails('f size: recorded read_first_bytes 1')

    def test_owner_changed_after_generation(self):
        path = self.tree.root / 'standards/M.md'
        path.write_text(path.read_text().replace('beta', 'beta more'))
        failures = self.assert_fails('bind 1: recorded section_sha256')
        self.assertTrue(any('regeneration' in f for f in failures))

    def test_copied_section(self):
        data = self.page.read_bytes() + b'\n' + self.OWNER.encode()
        self.page.write_bytes(data)
        self.edit_manifest(lambda f: f.update(bytes=len(data), sha256=sha256(data)))
        failures = self.tree.check()
        self.assertTrue(any('a member heading line: ## A' in f for f in failures), failures)
        self.assertTrue(any('a line copied from standards/M.md:3' in f for f in failures), failures)

    def test_copied_fence_and_source_line(self):
        data = self.page.read_bytes() + b'\nSource: M.md#a sha256=' + b'0' * 64 + b'\n\n```\nx\n```\n'
        self.page.write_bytes(data)
        self.assert_fails('an excerpt `Source:` line')
        self.assert_fails('a fenced block')
        self.assert_fails('f page: recorded bytes')

    def test_page_link_that_does_not_resolve(self):
        self.page.write_bytes(self.page.read_bytes() + b'\nSee [x](../M.md#absent) and [y](../Absent.md).\n')
        self.assert_fails('names no heading of standards/M.md')
        self.assert_fails('link ../Absent.md names no file')

    def test_undeclared_and_missing_pages(self):
        (self.tree.root / 'standards/frames/extra.md').write_text('# extra\n')
        self.assert_fails('extra.md: page has no manifest entry')
        self.page.unlink()
        self.assert_fails('page standards/frames/f.md is missing')

    def test_starting_frame_form_fails(self):
        """A page in the copied form, with `Source:` lines and owner text, fails the copy check."""
        lines, headings = cf.owner_lines(TENANT)
        m = gf.load_member(TENANT, 'standards/REFERENCE_FRAME.md')
        extent = m.section('rf-002-finite-attention')[2]
        page = (b'# Reference frame old\n\nSource: REFERENCE_FRAME.md#rf-002-finite-attention sha256='
                + m.sha256.encode() + b'\n\n' + extent)
        found = cf.copied('old.md', page, lines, headings)
        self.assertTrue(any('`Source:`' in f for f in found))
        self.assertTrue(any('member heading line: ### RF-002 Finite attention' in f for f in found))
        self.assertTrue(any('line copied from standards/REFERENCE_FRAME.md' in f for f in found))


README = ('# R\n\n## Frames\n\nThe index.\n\n' + gf.INDEX_START.decode() + '\n' + gf.INDEX_END.decode()
          + '\n\n## After\n\nz\n')


def indexed(fid, *routes, qualification='q', **kw):
    fr = frame(fid, *routes, **kw)
    if qualification is not None:
        fr['qualification'] = qualification
    return fr


class FrameIndex(unittest.TestCase):
    """The README frame index is generated from the manifest between its markers and checked for drift."""

    MEMBERS = {'README.md': README, 'DOC.md': DOC}

    def frames(self):
        f = indexed('f', ('DOC.md', 'alpha'), ('DOC.md', 'beta'), first=('beta',), qualification='fresh, 1 Dec')
        g = indexed('g', ('DOC.md', 'beta'))
        f['orientation'] = ['See [the index](../README.md#frames).']
        f['parts'] = linked_parts('../DOC.md#beta')
        g['parts'] = linked_parts('../DOC.md#beta')
        return [f, g]

    def test_index_written_in_manifest_order_and_a_fixed_point(self):
        tree = TempTree(self.MEMBERS, self.frames())
        try:
            self.assertEqual(tree.run(), 0)
            text = (tree.root / 'standards/README.md').read_text()
            manifest = json.loads(tree.inputs.read_text())
            f, g = manifest['frames']
            self.assertEqual(f['qualification'], 'fresh, 1 Dec')
            total = f['size']['routes_bytes'] + f['size']['binds_outside_routes_bytes']
            rows = [line for line in text.splitlines() if line.startswith('| [')]
            self.assertEqual(rows, [f'| [f](frames/f.md) | t | {f["size"]["read_first_bytes"]} | {total} | '
                                    f'{f["size"]["adopt_alone_bytes"]} | fresh, 1 Dec |',
                                    f'| [g](frames/g.md) | t | 0 | {g["size"]["routes_bytes"]} | '
                                    f'{g["size"]["adopt_alone_bytes"]} | q |'])
            self.assertTrue(text.endswith(gf.INDEX_END.decode() + '\n\n## After\n\nz\n'))
            self.assertEqual(tree.run('--check'), 0)
            self.assertEqual(tree.check(), [])
            readme = gf.load_member(tree.root, 'standards/README.md')
            self.assertEqual(f['orientation_links'][0]['section_sha256'], gf.digest(readme.section('frames')[2]))
        finally:
            tree.close()

    def test_index_drift_fails_the_check(self):
        tree = TempTree(self.MEMBERS, self.frames())
        try:
            self.assertEqual(tree.run(), 0)
            path = tree.root / 'standards/README.md'
            path.write_text(path.read_text().replace('| q |', '| fresh |'))
            failures = tree.check()
            self.assertTrue(any('the frame index differs from the manifest' in x for x in failures), failures)
            self.assertEqual(tree.run('--check'), 1)
        finally:
            tree.close()

    def test_missing_markers_fail_the_check(self):
        tree = TempTree(self.MEMBERS, self.frames())
        try:
            self.assertEqual(tree.run(), 0)
            (tree.root / 'standards/README.md').write_text('# R\n\n## Frames\n\nNo index.\n')
            failures = tree.check()
            self.assertTrue(any('the frame index markers are missing' in x for x in failures), failures)
        finally:
            tree.close()

    def test_index_needs_every_qualification(self):
        frames = self.frames()
        del frames[1]['qualification']
        tree = TempTree(self.MEMBERS, frames)
        try:
            before = tree.files()
            self.assertEqual(tree.run(), 2)
            self.assertEqual(tree.files(), before)
        finally:
            tree.close()

    def test_route_into_the_index_is_refused(self):
        tree = TempTree(self.MEMBERS, [indexed('f', ('README.md', 'frames'))])
        try:
            self.assertEqual(tree.run(), 2)
        finally:
            tree.close()

    def test_tenant_index_lists_every_frame(self):
        manifest = json.loads((TENANT / gf.INPUTS_RELATIVE).read_bytes())
        data = (TENANT / gf.README_RELATIVE).read_bytes()
        self.assertEqual(gf.with_index(data, manifest['frames'], manifest['adoption_pairs']), data)
        rows = [line for line in data.decode().splitlines() if line.startswith('| [') and '(frames/' in line]
        self.assertEqual([re.match(r'\| \[([^\]]+)\]', r)[1] for r in rows], [f['id'] for f in manifest['frames']])
        self.assertEqual(len(rows), len(TENANT_FRAMES))


class ZeroRowRoute(unittest.TestCase):
    """A rows route whose family table cites no section of the frame renders as a plain route."""

    def test_plain_route_and_kept_record(self):
        tree = TempTree({'M.md': RowSelection.TEXT, 'Z.md': '# Z\n\n## zz\n\nq\n'},
                        [{'id': 'f', 'task': 't', 'scope': 's',
                          'result': {'text': 'r', 'links': [{'owner': 'standards/Z.md', 'anchor': 'zz'}]},
                          'routes': [
                              {'owner': 'standards/Z.md', 'anchor': 'zz', 'acquire': 'read_first'},
                              {'owner': 'standards/M.md', 'anchor': 'foundation-to-law', 'acquire': 'when_material',
                               'rows': {'mode': 'frame-anchors'}}]}])
        try:
            out = gf.build(tree.root, tree.inputs)
            page = out[tree.root / 'standards/frames/f.md'].decode()
            route = json.loads(out[tree.inputs].decode())['frames'][0]['routes'][1]
            self.assertEqual(route['rows'], {'mode': 'frame-anchors', 'rows': [], 'total': 4})
            self.assertIn(f'- [M, Foundation to law](../M.md#foundation-to-law): {route["bytes"]}.\n', page)
            self.assertNotIn('family-table row', page)
        finally:
            tree.close()


class Parts(unittest.TestCase):
    """The common parts are written once into the README, each frame part holds its own items and a pointer
    where common lines apply; every part and common link is recorded, and one to a member other than the
    README must lie inside a route or bind of each frame it applies to."""

    MEMBERS = {'M.md': '## A\n\nalpha\n\n### A1\n\nsub\n\n## B\n\nbeta\n\n## C\n\ngamma\n',
               'README.md': ('# R\n\n## Reference frames\n\nterms\n\n### Common parts of every shipped declaration\n\n'
                             'Intro.\n\n' + gf.COMMON_START.decode() + '\n' + gf.COMMON_END.decode()
                             + '\n\n### Frame index\n\n' + gf.INDEX_START.decode() + '\n' + gf.INDEX_END.decode()
                             + '\n\n## After\n\nz\n')}
    COMMON = {'authorities': [{'key': 'semantic', 'text': 'Semantic: [A](M.md#a).'},
                              {'key': 'decision', 'text': 'Decision: the common default line.'}],
              'material_manifold': [{'key': 'senses', 'text': 'Senses: [terms](#reference-frames).'}],
              'invariants': [{'key': 'bound', 'text': 'Where a declaration binds B: [B](M.md#b).'}],
              'evidence': [{'key': 'admissible', 'text': 'Admissible: [A](M.md#a).'}],
              'envelope': [{'key': 'fit', 'text': 'Fit: [A](M.md#a).'}],
              'boundary': [{'key': 'stops', 'text': 'Stops: [A](M.md#a).'}],
              'invalidation': [{'key': 'result', 'text': 'Result: [A](M.md#a).'}]}
    PREAMBLE = 'Form: [A](../M.md#a); terms: [README](../README.md#reference-frames).'

    def fr(self, **parts):
        f = frame('f', ('M.md', 'a'), task='the questions')
        f['binds'] = [{'text': 'B', 'owner': 'standards/M.md', 'anchor': 'b', 'common': 'bound'}]
        f['inputs'] = ['the subject, by identity']
        f['qualification_task'] = 'the scenario prompt'
        f['qualification'] = 'not qualified'
        f['parts'] = parts or {'authorities': {'operation': 'Operation: the grant ([A1](../M.md#a1)).',
                                               'extra': 'Extra: [B](../M.md#b).'}}
        return f

    def build(self, f, common=None, readme=None):
        members = dict(self.MEMBERS)
        if readme is not None:
            members['README.md'] = readme
        tree = TempTree(members, [f])
        tree.write([f], common=self.COMMON if common is None else common, preamble=self.PREAMBLE)
        return tree

    def test_common_written_once_and_pointers(self):
        tree = self.build(self.fr())
        try:
            self.assertEqual(tree.run(), 0)
            text = (tree.root / 'standards/frames/f.md').read_text()
            readme = (tree.root / 'standards/README.md').read_text()
            self.assertIn(gf.COMMON_START.decode() + '\n' + gf.common_block(self.COMMON).decode() + gf.COMMON_END.decode(),
                          readme)
            self.assertTrue(gf.common_block(self.COMMON).decode().startswith(
                '#### Material Manifold\n\n- Senses: [terms](#reference-frames).\n\n#### Invariants\n\n'
                '- Where a declaration binds B: [B](M.md#b).\n\n#### Authorities\n\n- Semantic: [A](M.md#a).\n'
                '- Decision: the common default line.\n\n#### Evidence\n'))
            self.assertIn('# Frame: f\n\n' + self.PREAMBLE + '\n\n## Evaluation Family\n\nthe questions\n', text)
            self.assertIn('## Subject And Basis\n\n- the subject, by identity\n\n## Material Manifold', text)
            self.assertIn('## Authorities\n\n- Operation: the grant ([A1](../M.md#a1)).\n- Extra: [B](../M.md#b).\n\n'
                          '[Common lines](../README.md#authorities).\n\n## Evidence\n\n'
                          '[Common lines](../README.md#evidence).\n', text)
            self.assertIn('## Coordinates And Equality\n\nNone declared.\n', text)
            self.assertIn('[Common lines](../README.md#invariants).', text)
            self.assertIn('[Common lines](../README.md#material-manifold).', text)
            self.assertIn('the [common parts](../README.md#common-parts-of-every-shipped-declaration)', text)
            self.assertNotIn('the common default line', text)
            self.assertNotIn('the scenario prompt', text)
            manifest = json.loads(tree.inputs.read_text())
            self.assertEqual(list(manifest), ['kind', 'generated', 'limits', 'preamble', 'preamble_links', 'common', 'common_bytes',
                                              'common_links', 'frames'])
            readme_member = gf.load_member(tree.root, 'standards/README.md')
            self.assertEqual(manifest['common_bytes'], len(readme_member.section(gf.COMMON_ANCHOR)[2]))
            self.assertEqual([(x['owner'], x['anchor']) for x in manifest['common_links']],
                             [('standards/M.md', 'a'), ('standards/README.md', 'reference-frames'),
                              ('standards/M.md', 'b')])
            self.assertEqual([(x['owner'], x['anchor']) for x in manifest['preamble_links']],
                             [('standards/M.md', 'a'), ('standards/README.md', 'reference-frames')])
            entry = manifest['frames'][0]
            self.assertEqual(entry['binds'][0]['common'], 'bound')
            self.assertEqual(list(entry)[:7], ['id', 'path', 'bytes', 'sha256', 'task', 'qualification_task', 'scope'])
            self.assertEqual([(x['owner'], x['anchor']) for x in entry['part_links']],
                             [('standards/M.md', 'a1'), ('standards/M.md', 'b'),
                              ('standards/README.md', 'material-manifold'), ('standards/README.md', 'invariants'),
                              ('standards/README.md', 'authorities'), ('standards/README.md', 'evidence'),
                              ('standards/README.md', 'capability-envelope'),
                              ('standards/README.md', 'boundary-and-exclusions'),
                              ('standards/README.md', 'invalidation-and-recharting'),
                              ('standards/README.md', 'common-parts-of-every-shipped-declaration')])
            self.assertEqual(tree.run('--check'), 0)
            self.assertEqual(tree.check(), [])
            path = tree.root / 'standards/M.md'
            path.write_text(path.read_text().replace('sub', 'sub more').replace('beta', 'beta more'))
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                self.assertEqual(gf.main(['--root', str(tree.root), '--check']), 1)
            self.assertIn('section-drift: f part M.md#a1', out.getvalue())
            self.assertIn('section-drift: common M.md#b', out.getvalue())
        finally:
            tree.close()

    def test_invariants_pointer_only_where_a_bind_names_the_line(self):
        f = self.fr()
        del f['binds'][0]['common']
        tree = self.build(f)
        try:
            self.assertEqual(tree.run(), 0)
            text = (tree.root / 'standards/frames/f.md').read_text()
            self.assertNotIn('[Common lines](../README.md#invariants)', text)
            f['binds'][0]['common'] = 'absent'
            tree.write([f], common=self.COMMON, preamble=self.PREAMBLE)
            self.assertEqual(tree.run(), 2)
        finally:
            tree.close()

    def test_invariants_apply_by_the_bound_anchor_not_the_tag(self):
        """An Invariants line applies to a frame whose bind names the section the line names first.
        The generator renders the pointer from the bind's tag; the check derives applicability from
        the bound anchors and fails a tag that disagrees, in either direction."""
        f = self.fr()
        del f['binds'][0]['common']
        tree = self.build(f)
        try:
            self.assertEqual(tree.run(), 0)
            failures = tree.check()
            self.assertTrue(any('f bind: binds the section the common Invariants line "bound" names first but '
                                'does not name that line' in x for x in failures), failures)
            self.assertTrue(any('the part "Invariants" lacks its pointer' in x for x in failures), failures)
        finally:
            tree.close()
        f = frame('f', ('M.md', 'a'), ('M.md', 'b'), task='the questions')
        f['binds'] = [{'text': 'C', 'owner': 'standards/M.md', 'anchor': 'c', 'common': 'bound'}]
        f['inputs'] = ['the subject, by identity']
        f['qualification_task'] = 'the scenario prompt'
        f['qualification'] = 'not qualified'
        f['parts'] = {'authorities': {'operation': 'Operation: the grant ([A1](../M.md#a1)).'}}
        tree = self.build(f)
        try:
            self.assertEqual(tree.run(), 0)
            failures = tree.check()
            self.assertTrue(any('f bind: names the common Invariants line "bound" but binds no section at the '
                                'anchor that line names first' in x for x in failures), failures)
        finally:
            tree.close()

    def test_part_link_outside_routes_and_binds_is_refused(self):
        tree = self.build(self.fr(evidence={'x': 'See [C](../M.md#c).'}))
        try:
            before = tree.files()
            with self.assertRaises(gf.Refusal) as caught:
                gf.build(tree.root, tree.inputs)
            self.assertIn('names a section no route or bind of this frame carries', caught.exception.reason)
            self.assertEqual(tree.run(), 2)
            self.assertEqual(tree.files(), before)
        finally:
            tree.close()

    def test_common_link_outside_routes_and_binds_is_refused(self):
        common = dict(self.COMMON, evidence=[{'key': 'x', 'text': 'Excluded: see [C](M.md#c).'}])
        tree = self.build(self.fr(), common=common)
        try:
            with self.assertRaises(gf.Refusal) as caught:
                gf.build(tree.root, tree.inputs)
            self.assertIn('common evidence "x" links standards/M.md#c', caught.exception.reason)
        finally:
            tree.close()

    def test_repeated_common_line_is_refused(self):
        tree = self.build(self.fr(evidence={'x': 'Decision: the common default line.'}))
        try:
            with self.assertRaises(gf.Refusal) as caught:
                gf.build(tree.root, tree.inputs)
            self.assertIn('repeats a common line instead of pointing to it', caught.exception.reason)
        finally:
            tree.close()

    def test_common_parts_need_their_markers(self):
        tree = self.build(self.fr(), readme='# R\n\n## Reference frames\n\nterms\n')
        try:
            before = tree.files()
            self.assertEqual(tree.run(), 2)
            self.assertEqual(tree.files(), before)
        finally:
            tree.close()

    def test_frame_page_links(self):
        for target, code in (('f.md', 0), ('absent.md', 2)):
            tree = self.build(self.fr(relations={'next': f'Next: [{target}]({target}).'}))
            try:
                with self.subTest(target=target):
                    self.assertEqual(tree.run(), code)
            finally:
                tree.close()

    def test_malformed_common_and_parts_are_refused(self):
        bad_common = [{'nope': []}, {'preamble': [{'key': 'a', 'text': 'x'}]},
                      {'authorities': [{'key': 'a', 'text': 'x'}, {'key': 'a', 'text': 'y'}]},
                      {'authorities': [{'key': 'a', 'text': ''}]}, {'authorities': [{'key': 'a', 'text': None}]},
                      {'authorities': []}, {'authorities': 'x'}]
        for common in bad_common:
            tree = self.build(self.fr(), common=common)
            try:
                with self.subTest(common=common):
                    self.assertEqual(tree.run(), 2)
            finally:
                tree.close()
        for parts in ({'nope': {'a': 'x'}}, {'authorities': {}}, {'authorities': {'a': 3}},
                      {'authorities': {'a': None}}):
            f = self.fr()
            f['parts'] = parts
            tree = self.build(f)
            try:
                with self.subTest(parts=parts):
                    self.assertEqual(tree.run(), 2)
            finally:
                tree.close()
        f = self.fr()
        f['inputs'] = []
        tree = self.build(f)
        try:
            self.assertEqual(tree.run(), 2)
        finally:
            tree.close()


class CheckCommon(unittest.TestCase):
    """check_frames.py fails when the README common parts drift from the manifest, a page repeats a common
    line or lacks its pointer, a page says "adopting Product", or adopting a page alone exceeds the adoption
    limit."""

    def setUp(self):
        self.tree = Parts.build(Parts(), Parts.fr(Parts()))
        self.assertEqual(self.tree.run(), 0)
        self.page = self.tree.root / 'standards/frames/f.md'
        self.readme = self.tree.root / 'standards/README.md'

    def tearDown(self):
        self.tree.close()

    def rewrite_page(self, change):
        data = change(self.page.read_text()).encode()
        self.page.write_bytes(data)
        m = json.loads(self.tree.inputs.read_text())
        m['frames'][0].update(bytes=len(data), sha256=sha256(data))
        self.tree.inputs.write_text(json.dumps(m, indent=2) + '\n')
        return self.tree.check()

    def test_clean_tree_passes(self):
        self.assertEqual(self.tree.check(), [])

    def test_common_drift(self):
        self.readme.write_text(self.readme.read_text().replace('the common default line', 'another line'))
        failures = self.tree.check()
        self.assertTrue(any('the common parts differ from the manifest' in f for f in failures), failures)
        self.assertTrue(any('regeneration' in f for f in failures), failures)
        self.readme.write_text(Parts.MEMBERS['README.md'].replace(gf.COMMON_START.decode() + '\n', ''))
        self.assertTrue(any('the common-part markers are missing' in f or 'one start marker' in f
                            for f in self.tree.check()))

    def test_recorded_common_size_and_links(self):
        m = json.loads(self.tree.inputs.read_text())
        m['common_bytes'] = 1
        m['common_links'][0]['section_sha256'] = '0' * 64
        self.tree.inputs.write_text(json.dumps(m, indent=2) + '\n')
        failures = self.tree.check()
        self.assertTrue(any('recorded common_bytes 1' in f for f in failures), failures)
        self.assertTrue(any('common link standards/M.md#a: recorded section_sha256' in f for f in failures), failures)

    def test_repeated_line_and_missing_pointer(self):
        failures = self.rewrite_page(lambda t: t.replace('[Common lines](../README.md#authorities).',
                                                         '- Decision: the common default line.'))
        self.assertTrue(any('repeats the common authorities line "decision"' in f for f in failures), failures)
        self.assertTrue(any('the part "Authorities" lacks its pointer' in f for f in failures), failures)

    def test_pointer_where_none_applies(self):
        failures = self.rewrite_page(lambda t: t.replace(
            '## Coordinates And Equality\n\nNone declared.',
            '## Coordinates And Equality\n\n[Common lines](../README.md#coordinates-and-equality).'))
        self.assertTrue(any('the part "Coordinates And Equality" points to common lines that do not apply' in f
                            for f in failures), failures)

    def test_product_adoption_sense(self):
        failures = self.rewrite_page(lambda t: t.replace('the subject, by identity', 'the scale the adopting Product binds'))
        self.assertTrue(any('"adopting Product" uses the Product-adoption sense' in f for f in failures), failures)

    def test_adoption_limit(self):
        limit = 'Adopting a declaration alone reads at most {} bytes: the common parts, its page and its read-first set.'
        m = json.loads(self.tree.inputs.read_text())
        alone = m['frames'][0]['size']['adopt_alone_bytes']
        m['limits'] = [limit.format(alone - 1)]
        self.tree.inputs.write_text(json.dumps(m, indent=2) + '\n')
        failures = self.tree.check()
        self.assertTrue(any(f'f: adopting it alone reads {alone} bytes, above the limit of {alone - 1}' in f
                            for f in failures), failures)
        m['limits'] = [limit.format(alone)]
        self.tree.inputs.write_text(json.dumps(m, indent=2) + '\n')
        self.assertFalse(any('above the limit' in f for f in self.tree.check()))
        self.assertEqual(gf.adopt_limit(['x', limit.format(44000)]), 44000)
        self.assertIsNone(gf.adopt_limit(['x']))
        with self.assertRaises(gf.Refusal):
            gf.adopt_limit([limit.format(1)] * 2)

    def test_uncarried_part_link_in_the_manifest(self):
        m = json.loads(self.tree.inputs.read_text())
        m['frames'][0]['binds'] = []
        m['frames'][0]['size']['binds_outside_routes_bytes'] = 0
        self.tree.inputs.write_text(json.dumps(m, indent=2) + '\n')
        failures = self.tree.check()
        self.assertTrue(any('f part link: standards/M.md#b names a section no route or bind' in f for f in failures),
                        failures)

    def test_uncarried_common_and_orientation_links_in_the_manifest(self):
        m = json.loads(self.tree.inputs.read_text())
        m['frames'][0]['routes'][0]['anchor'] = 'c'
        m['frames'][0]['orientation_links'] = [dict(m['common_links'][0])]
        self.tree.inputs.write_text(json.dumps(m, indent=2) + '\n')
        failures = self.tree.check()
        self.assertTrue(any('f common authorities "semantic": standards/M.md#a names a section no route or bind'
                            in f for f in failures), failures)
        self.assertTrue(any('f orientation link: standards/M.md#a names a section no route or bind' in f
                            for f in failures), failures)


class CommonRoutes(unittest.TestCase):
    """Routes every declaration carries are written once into the README common parts, numbered there with
    their variables; a frame's route set is its own routes and the common routes, and its sizes, named rows,
    nesting, carried sections and adoption costs are taken over that set."""

    M = ('# M\n\n## A\n\nalpha\n\n## C\n\ncommon text\n\n### C1\n\ncommon sub\n\n## D\n\ndelta\n\n'
         '## Foundation to law\n\n'
         '| Id | Premises, with standing | Consequence that follows | Rule in this member that states it | Added choice | Pillar |\n'
         '|---|---|---|---|---|---|\n'
         '| F1-R1 | P1 | by P1 so a | [C](#c) | none | 1 |\n'
         '| F1-R2 | P2 | by P2 so b | [D](#d) | none | 2 |\n\n## E\n\nepsilon\n')
    README = Parts.MEMBERS['README.md']
    COMMON = {'material_manifold': [{'key': 'senses', 'text': 'Senses: [terms](#reference-frames).'}]}
    ROUTES = [{'owner': 'standards/M.md', 'anchor': 'c', 'variable': 'what the common section decides'},
              {'owner': 'standards/M.md', 'anchor': 'c1', 'variable': 'what its subsection decides'}]

    def fr(self, fid, *routes, first=(), variables=None):
        f = indexed(fid, *routes, first=first)
        if variables is not None:
            for r, v in zip(f['routes'], variables):
                r['variable'] = v
        return f

    def tree(self, frames, common_routes=None, pairs=None):
        tree = TempTree({'M.md': self.M, 'README.md': self.README}, frames)
        tree.write(frames, common=self.COMMON, common_routes=self.ROUTES if common_routes is None else common_routes,
                   pairs=pairs)
        return tree

    def test_written_once_and_resolved(self):
        tree = self.tree([self.fr('f', ('M.md', 'a'), first=('a',)), self.fr('g', ('M.md', 'd'))])
        try:
            self.assertEqual(tree.run(), 0)
            manifest = json.loads(tree.inputs.read_text())
            m = gf.load_member(tree.root, 'standards/M.md')
            a, c, d = (len(m.section(x)[2]) for x in ('a', 'c', 'd'))
            readme = (tree.root / 'standards/README.md').read_text()
            self.assertIn(gf.COMMON_ROUTES_HEAD + '\n\n- [M, C](M.md#c): ' + str(c)
                          + '; what the common section decides.\n- [M, C1](M.md#c1): ', readme)
            self.assertIn(', within C; what its subsection decides.\n', readme)
            self.assertEqual([(r['anchor'], r['acquire']) for r in manifest['common_routes']],
                             [('c', 'when_material'), ('c1', 'when_material')])
            f, g = manifest['frames']
            self.assertEqual(f['size']['routes_bytes'], a + c)        # the nested common route counts once
            self.assertEqual(g['size']['routes_bytes'], c + d)
            self.assertEqual([r['anchor'] for r in gf.resolved_routes(f, manifest['common_routes'])], ['a', 'c', 'c1'])
            page = (tree.root / 'standards/frames/f.md').read_text()
            self.assertNotIn('M.md#c', page)
            self.assertIn('Read first, in bytes:\n\n- [M, A](../M.md#a): ', page)
            self.assertEqual(tree.check(), [f for f in tree.check() if 'has no link' in f])
            self.assertEqual(tree.run('--check'), 0)
        finally:
            tree.close()

    def test_own_route_repeating_a_common_route_is_refused(self):
        tree = self.tree([self.fr('f', ('M.md', 'a'), ('M.md', 'c1'))])
        try:
            before = tree.files()
            self.assertEqual(tree.run(), 2)
            self.assertEqual(tree.files(), before)
        finally:
            tree.close()

    def test_own_route_within_a_common_route(self):
        tree = self.tree([self.fr('f', ('M.md', 'a'), ('M.md', 'c1'))],
                         common_routes=[self.ROUTES[0]])
        try:
            self.assertEqual(tree.run(), 0)
            page = (tree.root / 'standards/frames/f.md').read_text()
            self.assertRegex(page, r'- \[M, C1\]\(\.\./M\.md#c1\): \d+, within C\.\n')
        finally:
            tree.close()

    def test_named_rows_count_the_common_routes(self):
        f = self.fr('f', ('M.md', 'a'), ('M.md', 'foundation-to-law'))
        f['routes'][1]['rows'] = {'mode': 'frame-anchors'}
        tree = self.tree([f])
        try:
            self.assertEqual(tree.run(), 0)
            route = json.loads(tree.inputs.read_text())['frames'][0]['routes'][1]
            self.assertEqual(route['rows'], {'mode': 'frame-anchors', 'rows': ['F1-R1'], 'total': 2})
            self.assertEqual(tree.check(), [f for f in tree.check() if 'has no link' in f])
        finally:
            tree.close()

    def test_a_link_to_a_common_route_is_carried(self):
        f = self.fr('f', ('M.md', 'a'))
        f['result']['links'].append({'owner': 'standards/M.md', 'anchor': 'c'})
        f['parts'] = linked_parts('../M.md#c1')
        tree = self.tree([f])
        try:
            self.assertEqual(tree.run(), 0)
            self.assertEqual(tree.check(), [])
        finally:
            tree.close()

    def test_variables(self):
        tree = self.tree([self.fr('f', ('M.md', 'a'), ('M.md', 'd'), variables=['which a holds', 'whether d holds.'])])
        try:
            self.assertEqual(tree.run(), 0)
            page = (tree.root / 'standards/frames/f.md').read_text()
            self.assertIn('Acquire when material, in bytes, each with what it decides:\n\n- [M, A](../M.md#a): ', page)
            self.assertRegex(page, r'\(\.\./M\.md#a\): \d+; which a holds\.\n- ')
            self.assertRegex(page, r'\(\.\./M\.md#d\): \d+; whether d holds\.\n')
            self.assertEqual(json.loads(tree.inputs.read_text())['frames'][0]['routes'][0]['variable'], 'which a holds')
        finally:
            tree.close()
        for frames, routes in (([self.fr('f', ('M.md', 'a'), ('M.md', 'd'), variables=['which a holds'])], None),
                               ([self.fr('f', ('M.md', 'a'), variables=['two\nlines'])], None),
                               ([self.fr('f', ('M.md', 'a'))], [{'owner': 'standards/M.md', 'anchor': 'c'}]),
                               ([self.fr('f', ('M.md', 'a'))], [{**self.ROUTES[0], 'acquire': 'read_first'}]),
                               ([self.fr('f', ('M.md', 'a'))], [{'owner': 'standards/README.md',
                                                                 'anchor': 'reference-frames', 'variable': 'v'}])):
            with self.subTest(routes=routes, frames=frames[0]['routes']):
                tree = self.tree(frames, common_routes=routes)
                try:
                    self.assertEqual(tree.run(), 2)
                finally:
                    tree.close()

    def test_common_route_drift(self):
        tree = self.tree([self.fr('f', ('M.md', 'a'))])
        try:
            self.assertEqual(tree.run(), 0)
            path = tree.root / 'standards/M.md'
            path.write_text(path.read_text().replace('common sub', 'common sub changed'))
            failures = tree.check()
            self.assertTrue(any('common route 2: recorded section_sha256' in x for x in failures), failures)
            self.assertTrue(any('f size: recorded routes_bytes' in x for x in failures), failures)
            out = io.StringIO()
            with contextlib.redirect_stdout(out):
                self.assertEqual(gf.main(['--root', str(tree.root), '--check']), 1)
            self.assertIn('section-drift: common route M.md#c1', out.getvalue())
            self.assertIn('section-drift: f M.md#c1', out.getvalue())
        finally:
            tree.close()

    def test_adoption_costs(self):
        frames = [self.fr('f', ('M.md', 'a'), ('M.md', 'd'), first=('a', 'd')),
                  self.fr('g', ('M.md', 'd'), ('M.md', 'e'), first=('d', 'e'))]
        tree = self.tree(frames, pairs=[{'first': 'f', 'second': 'g'}])
        try:
            self.assertEqual(tree.run(), 0)
            manifest = json.loads(tree.inputs.read_text())
            m = gf.load_member(tree.root, 'standards/M.md')
            a, d, e = (len(m.section(x)[2]) for x in ('a', 'd', 'e'))
            pf, pg = ((tree.root / f'standards/frames/{x}.md').stat().st_size for x in ('f', 'g'))
            common = manifest['common_bytes']
            f, g = manifest['frames']
            self.assertEqual(f['size']['adopt_alone_bytes'], common + pf + a + d)
            self.assertEqual(g['size']['adopt_alone_bytes'], common + pg + d + e)
            self.assertEqual(manifest['adoption_pairs'], [{
                'first': 'f', 'second': 'g', 'first_alone': common + pf + a + d, 'second_alone': common + pg + d + e,
                'second_after_first': pg + e, 'first_after_second': pf + a}])   # union: d is read once
            readme = (tree.root / 'standards/README.md').read_text()
            self.assertIn(f'Adopting [f](frames/f.md) alone reads {common + pf + a + d} bytes and [g](frames/g.md) '
                          f'alone {common + pg + d + e}; holding f, adopting g adds {pg + e} bytes, and holding g, '
                          f'adopting f adds {pf + a}.', readme)
            self.assertIn(f'| {common + pf + a + d} | q |', readme)
            self.assertEqual(tree.check(), [x for x in tree.check() if 'has no link' in x])
            manifest['adoption_pairs'][0]['second_after_first'] += 1
            manifest['frames'][0]['size']['adopt_alone_bytes'] += 1
            tree.inputs.write_text(json.dumps(manifest, indent=2) + '\n')
            failures = tree.check()
            self.assertTrue(any('adoption pair 1: recorded second_after_first' in x for x in failures), failures)
            self.assertTrue(any('f size: recorded adopt_alone_bytes' in x for x in failures), failures)
            self.assertTrue(any('the frame index differs from the manifest' in x for x in failures), failures)
        finally:
            tree.close()
        for pairs in ([{'first': 'f', 'second': 'f'}], [{'first': 'f', 'second': 'absent'}], [['f', 'g']]):
            with self.subTest(pairs=pairs):
                tree = self.tree(frames, pairs=pairs)
                try:
                    self.assertEqual(tree.run(), 2)
                finally:
                    tree.close()


class Labels(unittest.TestCase):
    """A link is labelled with its member and the heading, whatever the heading's level."""

    def test_step_label(self):
        m = member('# E\n\n## Engagement\n\nx\n\n### Evaluates the result\n\ny\n\n## Next\n\n'
                   '### Plain\n\nz\n', 'standards/EXECUTIVE_BASELINE.md')
        self.assertEqual(gf.link_text(m, 'engagement'), 'EXECUTIVE_BASELINE, Engagement')
        self.assertEqual(gf.link_text(m, 'evaluates-the-result'), 'EXECUTIVE_BASELINE, Evaluates the result')
        self.assertEqual(gf.link_text(m, 'plain'), 'EXECUTIVE_BASELINE, Plain')

    def test_tenant_labels_name_member_and_heading(self):
        outputs = gf.build(TENANT, TENANT / gf.INPUTS_RELATIVE)
        manifest = json.loads(outputs[TENANT / gf.INPUTS_RELATIVE])
        for entry in manifest['frames']:
            for r in entry['routes']:
                m = gf.load_member(TENANT, r['owner'])
                title = m.title(r['anchor'])
                with self.subTest(frame=entry['id'], anchor=r['anchor']):
                    self.assertEqual(gf.link_text(m, r['anchor']), f'{Path(r["owner"]).stem}, {title}')
                    self.assertNotIn('§', title)


class CheckParts(unittest.TestCase):
    """check_frames.py fails a page that lacks a part, holds parts out of order, has a required part without an
    owner link, or a read-first set above the manifest's limit."""

    OWNER = '## A\n\nalpha\n\n## B\n\nbeta\n'

    def tree(self, limits=(), first=('a',)):
        fr = frame('f', ('M.md', 'a'), ('M.md', 'b'), first=first)
        fr['parts'] = linked_parts('../M.md#a')
        tree = TempTree({'M.md': self.OWNER}, [])
        tree.write([fr], limits=limits)
        self.assertEqual(tree.run(), 0)
        return tree

    def rewrite(self, tree, change):
        page = tree.root / 'standards/frames/f.md'
        data = change(page.read_text()).encode()
        page.write_bytes(data)
        return cf.part_failures('f.md', data)

    def test_clean_tree_passes(self):
        tree = self.tree()
        try:
            self.assertEqual(tree.check(), [])
        finally:
            tree.close()

    def test_missing_part_out_of_order_and_unlinked_part(self):
        tree = self.tree()
        try:
            failures = self.rewrite(tree, lambda t: t.replace('## Optional Frame Relations\n', ''))
            self.assertIn('f.md: the declaration lacks the part "Optional Frame Relations"', failures)
            failures = self.rewrite(tree, lambda t: t.replace('## Evidence', '## Evidencx'))
            self.assertTrue(any('lacks the part "Evidence"' in f for f in failures), failures)
            self.assertTrue(any('"Evidencx" is not a part' in f for f in failures), failures)
            tree.run()
            page = (tree.root / 'standards/frames/f.md').read_text()
            a, b = page.index('## Coordinates And Equality'), page.index('## Invariants')
            swapped = page[:a] + page[b:page.index('## Authorities')] + page[a:b] + page[page.index('## Authorities'):]
            failures = self.rewrite(tree, lambda t: swapped)
            self.assertIn('f.md: the parts are not in the order of the minimal frame declaration', failures)
            tree.run()
            failures = self.rewrite(tree, lambda t: t.replace('- See [x](../M.md#a).\n\n## Evidence',
                                                              '- See x.\n\n## Evidence'))
            self.assertIn('f.md: the part "Authorities" has no link to an owning section', failures)
            self.assertTrue(any('has no link to an owning section' in f for f in tree.check()))
        finally:
            tree.close()

    def test_read_first_limit(self):
        tree = self.tree(limits=('A read-first set holds at most 5 bytes.',))
        try:
            failures = tree.check()
            self.assertTrue(any('f: read-first set of 13 bytes exceeds the limit of 5' in f for f in failures),
                            failures)
        finally:
            tree.close()
        tree = self.tree(limits=('A read-first set holds at most 13 bytes.',))
        try:
            self.assertEqual(tree.check(), [])
        finally:
            tree.close()
        self.assertEqual(gf.read_first_limit(['x', 'A read-first set holds at most 20000 bytes.']), 20000)
        self.assertIsNone(gf.read_first_limit(['x']))
        with self.assertRaises(gf.Refusal):
            gf.read_first_limit(['A read-first set holds at most 1 bytes.', 'A read-first set holds at most 2 bytes.'])


cl = load('check_links', HERE / 'check_links.py')


class Links(unittest.TestCase):
    """check_links.py: every relative link and anchor resolves inside the tree; nothing lies under research/."""

    def test_tenant_links_resolve(self):
        self.assertEqual(cl.Tree(TENANT).run(), [])

    def test_each_defect_is_reported(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / 'standards' / 'frames').mkdir(parents=True)
            (root / 'research').mkdir()
            (root / 'research' / 'y.md').write_text('# y\n')
            (root / 'standards' / 'B.md').write_text('# B\n\n## Two\n\n## Two\n')
            (root / 'standards' / 'A.md').write_text(
                '# A\n\n[a](B.md#nope) [b](C.md) [c](../../x.md) [d](B.md#two-1) [e](../research/y.md)\n'
                '`[f](F.md)` [g](https://example.org/x) [h](<REPLACE_WITH_X>)\n\n```\n[i](I.md)\n```\n')
            (root / 'standards' / 'frames' / 'FRAME_INPUTS.json').write_text('{"owner": "research/l/A.md"}')
            tree = cl.Tree(root)
            failures = tree.run()
            for needle in ('research/y.md: file lies under research/',
                           'link B.md#nope names no anchor of standards/B.md',
                           'link C.md names nothing in the tree',
                           'link ../../x.md leaves the tree',
                           'link ../research/y.md names a path under research/',
                           'FRAME_INPUTS.json#/owner: recorded path research/l/A.md lies under research/'):
                self.assertTrue(any(needle in f for f in failures), (needle, failures))
            self.assertEqual(len(failures), 6, failures)
            self.assertEqual((tree.counts['external'], tree.counts['placeholders']), (1, 1))


class PluginReader(unittest.TestCase):
    """ACTIVATION, Acquisition: the tree's own `spec` plugin reader reads every standard and frame
    the tree holds, none refused, and returns each route's section with the digest and bytes the
    frame index records for it, so a frame's reader and its generator bound the same sections.
    With `--root`, the tree is an installed release."""

    def setUp(self):
        self.reader = load('read_basis', TENANT / 'plugins/spec/scripts/read_basis.py')

    def test_the_reader_reads_every_standard_and_frame_of_the_tree(self):
        pages = sorted((TENANT / 'standards').rglob('*.md'))
        self.assertTrue(any(page.parent.name == 'frames' for page in pages))
        for page in pages:
            with self.subTest(page=page.relative_to(TENANT).as_posix()):
                try:
                    self.reader.headings(page.read_text(encoding='utf-8'))
                except self.reader.Refusal as refusal:
                    self.fail(f'refused: {refusal}')

    def test_the_reader_returns_each_route_section_the_frame_index_records(self):
        inputs = json.loads((TENANT / 'standards/frames/FRAME_INPUTS.json').read_text(encoding='utf-8'))
        routes = inputs['common_routes'] + [route for frame in inputs['frames'] for route in frame['routes']]
        self.assertTrue(routes)
        for route in routes:
            with self.subTest(owner=route['owner'], anchor=route['anchor']):
                text = (TENANT / route['owner']).read_text(encoding='utf-8')
                titles = [t for _, _, t in self.reader.headings(text) if self.reader.anchor(t) == route['anchor']]
                self.assertEqual(len(titles), 1, titles)
                section = self.reader.sections(text, titles)[0]
                self.assertEqual((section['sha256'], len(section['text'].encode())),
                                 (route['section_sha256'], route['bytes']))

    def test_each_read_call_a_shipped_page_writes_selects_its_section_of_the_tree(self):
        """Each `read_basis.py read` call in a fenced block of the tree's pages, where it names
        its member and headings exactly, lists that member's headings or returns one section per
        heading; a call written with placeholders is skipped. ACTIVATION, Acquisition, which the
        reader returns, writes the call form from the installed release root."""
        calls = []
        pages = sorted([*(TENANT / 'standards').rglob('*.md'), *(TENANT / 'plugins').rglob('*.md')])
        for page in pages:
            text = page.read_text(encoding='utf-8')
            for _, body in re.findall(r'^(`{3,}|~{3,})[^\n]*\n(.*?)^\1[ \t]*$', text, re.M | re.S):
                for line in re.sub(r'\\\n[ \t]*', ' ', body).split('\n'):
                    if 'read_basis.py read ' in line:
                        calls.append((page.relative_to(TENANT).as_posix(), shlex.split(line)))
        exact = [(page, words) for page, words in calls
                 if not any('<' in words[i + 1] for i, word in enumerate(words[:-1])
                            if word in ('--member', '--heading'))]
        self.assertTrue(exact, calls)
        for page, words in exact:
            member = words[words.index('--member') + 1]
            headings = [words[i + 1] for i, word in enumerate(words[:-1]) if word == '--heading']
            with self.subTest(page=page, member=member, headings=headings):
                text = (TENANT / member).read_text(encoding='utf-8')
                if '--list-headings' in words:
                    self.assertTrue(self.reader.headings(text))
                else:
                    self.assertTrue(headings)
                    self.assertEqual([s['heading'] for s in self.reader.sections(text, headings)], headings)
        acquisition = self.reader.sections((TENANT / 'standards/ACTIVATION.md').read_text(encoding='utf-8'),
                                           ['Acquisition'])[0]
        self.assertIn('python3 -B plugins/spec/scripts/read_basis.py read', acquisition['text'])


if __name__ == '__main__':
    unittest.main(argv=[sys.argv[0], *unittest_arguments], verbosity=2)
