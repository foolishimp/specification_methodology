"""Shared data and guards of the offline stable-tools tests. Data only: no fixture here creates, writes or pretends to
write a tag, a ref, a push, a transport, a qualification or a decision.

Guards, installed on import:
  - socket connections and name lookups raise; urllib.request.urlopen raises;
  - PATH starts with a `git` shim that refuses every git command and appends it to GUARD_LOG; the tests call no git,
    so any line in GUARD_LOG is a failure (`GuardedCase` checks it after every test).
The runner (scripts/run_offline_tests.sh) adds sandbox-exec: network denied, file writes only below the scratch root.
Scratch: STABLE_TOOLS_SCRATCH, or a new temporary folder.

Data:
  - TAGS: published annotated tag objects copied read only (data/tags/INDEX.txt names each by its ref);
  - PUBLISHED: records of the published 3.3.1-rc.1 copied read only (data/published-3.3.1-rc.1/SOURCES.txt);
  - PROPOSED: the proposed 3.3.2 selection (staging: successor/releases/3.3.2/COHORT_INPUTS.json; carrier: the
    release folder's COHORT_INPUTS.json).
Synthetic names use version numbers no STDO release has (90.x) unless a test is about 3.3.2 itself.
"""
import copy
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import socket
import stat
import sys
import tempfile
import unittest
import urllib.request

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
# Two layouts. Staging: public/stable-tools/{tools,tests,successor}. Carrier: releases/<version>/tools/tests, the
# tools one folder up and the selection beside them (what scripts/port_tools.py writes under successor/).
STAGING = (ROOT / 'tools').is_dir() and (ROOT / 'successor').is_dir()
TOOLS = Path(os.environ.get('STABLE_TOOLS_UNDER_TEST', ROOT / 'tools' if STAGING else ROOT)).resolve()
SCRATCH = Path(os.environ.get('STABLE_TOOLS_SCRATCH') or tempfile.mkdtemp(prefix='stdo-release-tool-tests-')).resolve()
STAGED_C = Path(os.environ.get('STAGED_C_TOOLS', '/private/tmp/t013-stable-tools/stagedC')).resolve()
DATA = HERE / 'data'
TAGS = DATA / 'tags'
PUBLISHED = DATA / 'published-3.3.1-rc.1'
PROPOSED = (ROOT / 'successor' / 'releases' / '3.3.2' if STAGING else ROOT.parent) / 'COHORT_INPUTS.json'
GUARD_LOG = SCRATCH / 'GUARD_LOG'
FIXTURE_TAGGER = 'Fixture <fixture@example.invalid> 1700000000 +0000'
NAMESPACES = ['specification_methodology', 'purpose_context', 'stdo_skills']


class NetworkBlocked(OSError):
    pass


def _blocked(*args, **kwargs):
    raise NetworkBlocked('network is blocked in the offline tests')


def install_guards():
    SCRATCH.mkdir(parents=True, exist_ok=True)
    shim = SCRATCH / 'shim'
    shim.mkdir(exist_ok=True)
    git = shim / 'git'
    if not git.exists():
        git.write_text('#!/bin/sh\necho "git $*" >> "%s"\necho "git is refused in the offline tests" >&2\nexit 97\n'
                       % GUARD_LOG)
        git.chmod(git.stat().st_mode | stat.S_IXUSR)
    if not os.environ.get('PATH', '').startswith(str(shim)):
        os.environ['PATH'] = f'{shim}:{os.environ.get("PATH", "/usr/bin:/bin")}'
    socket.socket.connect = _blocked
    socket.create_connection = _blocked
    socket.getaddrinfo = _blocked
    urllib.request.urlopen = _blocked


install_guards()


def guard_lines():
    return GUARD_LOG.read_text().splitlines() if GUARD_LOG.exists() else []


class GuardedCase(unittest.TestCase):
    """A test case that fails when anything ran git during it."""

    def setUp(self):
        self._guard_before = len(guard_lines())

    def tearDown(self):
        after = guard_lines()
        self.assertEqual(after[self._guard_before:], [], 'a git command ran during the test')


def load(name, folder=None):
    """A tool, loaded as the tools load each other (one module per process and folder)."""
    folder = Path(folder or TOOLS).resolve()
    key = '_stdo_release_' + hashlib.sha256(str(folder).encode()).hexdigest()[:16] + '_' + name
    if key not in sys.modules:
        spec = importlib.util.spec_from_file_location(key, folder / (name + '.py'))
        module = importlib.util.module_from_spec(spec)
        sys.modules[key] = module
        spec.loader.exec_module(module)
    return sys.modules[key]


def tag_index():
    """{ref: (object, raw bytes)} of the copied published tags; each copy is checked against its object name."""
    out = {}
    for line in (TAGS / 'INDEX.txt').read_text().splitlines():
        oid, ref = line.split(' ', 1)
        raw = (TAGS / f'{oid}.tag').read_bytes()
        assert hashlib.sha1(b'tag %d\0' % len(raw) + raw).hexdigest() == oid, oid
        out[ref] = (oid, raw)
    return out


def published(name):
    """The bytes of a copied published record, checked against SOURCES.txt."""
    raw = (PUBLISHED / name).read_bytes()
    digests = {line.split('  ', 1)[0] for line in (PUBLISHED / 'SOURCES.txt').read_text().splitlines()}
    assert hashlib.sha256(raw).hexdigest() in digests, name
    return raw


def listing(name):
    """A published `git ls-remote` listing as {ref: object}."""
    return {ref: oid for oid, ref in (line.split('\t', 1) for line in published(name).decode().splitlines())}


def rc_selection(earlier=('3.1.0-rc.3',)):
    """The published 3.3.1-rc.1 selection with the earlier published cuts package C requires (it predates them)."""
    value = json.loads(published('COHORT_INPUTS.json'))
    value['earlier_published_cuts'] = list(earlier)
    return value


def proposed_selection(**changes):
    value = json.loads(PROPOSED.read_bytes())
    value.update(changes)
    return value


def synthetic_stable(version='90.1.2', predecessor='90.1.1-rc.4', earlier=('90.0.9-rc.2',), release_branch=False,
                     **changes):
    """A stable selection of numbers no STDO release has, same shape as the proposed one."""
    value = copy.deepcopy(json.loads(PROPOSED.read_bytes()))
    for product in value['products'][1:]:
        product['asset'] = product['asset'].replace('3.3.2', version)
    value.update({'version': version, 'public_version': version, 'manager_distribution_version': version,
                  'predecessor_cohort': predecessor, 'earlier_published_cuts': list(earlier),
                  'release_branch': release_branch,
                  'assets': [a.replace('3.3.2', version) for a in value['assets']]})
    value.update(changes)
    return value


def fixture_tag(rb, name, commit, message):
    """(object, raw) of an annotation shape as data: the bytes `git mktag` would take and the object name git would
    give them (rb.git_object_id, itself checked against the published objects). Nothing is written anywhere."""
    raw = rb.tag_body(name, commit, FIXTURE_TAGGER, message)
    return rb.git_object_id('tag', raw), raw


def commit(n):
    """A 40-hex name for a fixture commit (not an object anywhere)."""
    return hashlib.sha1(f'fixture-commit-{n}'.encode()).hexdigest()


NATIVE_FIXTURE, CARRIER_FIXTURE, MAIN_FIXTURE = commit('native'), commit('carrier'), commit('main')


def stable_plan(release_branch=False, remote=None):
    """The ref plan the pure planners build for the proposed 3.3.2 over a listing (default: the published listing
    after 3.3.1-rc.1, its main replaced by a fixture name), as data, with the observation `check` would read: fixture
    commit and tree names, and tag objects that are annotation shapes made by the tools' own annotation functions.
    Returns (identity, selection, plan, observed, remote, updates, raws). Nothing is written or read from git."""
    rb, rt = load('release_basis'), load('ref_transaction')
    selection = proposed_selection(release_branch=release_branch)
    identity = rb.release_identity(selection, '3.3.2')
    remote = dict(remote if remote is not None else listing('ls-remote-after.txt'))
    remote['refs/heads/main'] = MAIN_FIXTURE
    trees = {n: commit('tree-' + n) for n in identity.namespaces}
    objects, raws = {}, {}
    oid, raw = fixture_tag(rb, identity.native_tag[len('refs/tags/'):], NATIVE_FIXTURE,
                           identity.native_annotation('Frozen-Source-Commit: fixture\n'))
    objects[identity.native_tag], raws[oid] = oid, raw
    for request in rt.tag_requests(selection, identity, NATIVE_FIXTURE, CARRIER_FIXTURE, trees):
        oid, raw = fixture_tag(rb, request['name'], request['commit'], request['message'])
        objects[request['ref']], raws[oid] = oid, raw
    products, rows, updates = rt.planned_rows(selection, identity, remote, CARRIER_FIXTURE, NATIVE_FIXTURE, trees,
                                              objects)
    plan = rt.assemble_plan(identity, CARRIER_FIXTURE, products, rows,
                            rt.predecessor_graph(selection, identity, remote), [])
    observed = {'refs': {}, 'objects': {}, 'trees': {f'{p["commit"]}:{p["root"]}': p['subtree_tree'] for p in products}}
    for r in rows:
        for ref in (r['destination'], r['source']):
            if ref.startswith('refs/'):
                observed['refs'][ref] = r['object']
        observed['objects'][r['object']] = {'type': 'tag' if r['destination'].startswith('refs/tags/') else 'commit',
                                            'peel': r['commit'], 'raw': raws.get(r['object'])}
    return identity, selection, plan, observed, remote, updates, raws


class ObjectTable:
    """Read-only answers about objects, from data: what an object is, what it peels to, a tag's bytes and name, a
    ref's object, a tree, a committed file. It has no method that writes, creates or sends anything."""

    def __init__(self, objects=None, refs=None, trees=None, blobs=None):
        self.objects, self.refs = dict(objects or {}), dict(refs or {})
        self.trees, self.blobs = dict(trees or {}), dict(blobs or {})

    def object_type(self, oid):
        return (self.objects.get(oid) or {}).get('type')

    def peel(self, oid):
        return (self.objects.get(oid) or {}).get('peel')

    def tag_raw(self, oid):
        return (self.objects.get(oid) or {}).get('raw')

    def tag_name(self, oid):
        raw = self.tag_raw(oid)
        if raw is None:
            return None
        for line in raw.decode().split('\n\n', 1)[0].split('\n'):
            if line.startswith('tag '):
                return line[4:]
        return None

    def resolve(self, ref):
        return self.refs.get(ref)

    def tree(self, commit, root):
        return self.trees.get(f'{commit}:{root}')

    def blob(self, commit, path):
        return self.blobs.get(f'{commit}:{path}')
