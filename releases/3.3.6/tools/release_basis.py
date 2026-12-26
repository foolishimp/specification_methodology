#!/usr/bin/env python3
"""What every release tool takes from the release it serves, and how a public record names a file.

Staged successor of package C's release_basis.py (public/release-tools/tools/), proposed and unaccepted.

Release identity. No tool holds a version. A command names its release folder (`--release <version>`); the
identity is derived from that folder's COHORT_INPUTS.json as a commit holds it, never from a working tree. One
discriminated identity serves every tool: `release_identity(selection, release)` returns an RcIdentity or a
StableIdentity, or refuses; it never defaults.

  RC, cut profile absent. Version <line>-rc.<ordinal>. RELEASE.md, Immutable RC publication: each Product gets an
      immutable RC tag, a mutable version-line selector, an RC branch and a release branch. Package C's rules,
      unchanged.
  stable-v1, `"cut_profile": "stable-v1"`. Version <major>.<minor>.<patch>, each part `0` or without a leading
      zero, and public_version equal to it. RELEASE.md, Stable cuts: each Product gets one create-only annotated
      tag refs/tags/<project>/v<version> whose message holds exactly one standalone line
      `STDO-Release-Profile: stable-v1`; the ordinal is null; there is no selector and no RC branch; a release
      branch exists only when the selection says `"release_branch": true`. The manager distribution version is
      the version itself.

Words. `profile` is the kind of the selection document. `release_profile` keeps the meaning it has in 3.3.1-rc.1,
the cohort selection profile (rc-native-manager-companions-v1). `cut_profile` is RELEASE.md's release profile, the
one a stable tag's marker and the installed manifest's `release.profile` carry. A selection where they disagree is
refused.

A stable predecessor requires its exact native tag and commit, its source
carrier and an annotated tag object for every selected Product. Its cut is
immutable and has no separate version-line selector. A succession of stable
cuts can protect both earlier stable tags and RC cuts. RC predecessors retain
their original selection and refusal conditions.

Pure checks, used by the tools on data they read: `check_tag` (annotated target, tag name, object name and the
profile-line rule), `fresh_line` (stable collisions in the remote listing), `check_manifest_release` (the native
manifest's release block). None of them runs git.

Portable names. A record that is published names a file by its name, size and SHA-256, and, when the same bytes are
a file of the carrier's history, by that commit and repository path as well; never by a path on the building
machine. `machine_paths` finds any string of a record that names one; the public cohort record is refused while it
finds any.

Tool provenance. Before a publication the running tools must be the bytes the carrier commits under
`releases/<version>/tools/`; a stale or edited copy refuses.
"""
import hashlib
import json
from pathlib import Path, PurePosixPath
import re

RC = re.compile(r'(?P<line>\d+\.\d+\.\d+)-rc\.(?P<ordinal>[1-9]\d*)')
STABLE = re.compile(r'(?P<line>(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))')
SELECTION_PROFILE = 'stdo.release-cohort-inputs/1'
STABLE_PROFILE = 'stable-v1'
MARKER = f'STDO-Release-Profile: {STABLE_PROFILE}'
CUT_PROFILES = (STABLE_PROFILE,)
NATIVE = 'specification_methodology'
CARRIER = 'refs/heads/main'
NOT_PUBLISHED = 'bound by SHA-256 only; not a file of the published history'
OBJECT = re.compile(r'[0-9a-f]{40}')
NAMESPACE = re.compile(r'[a-z][a-z0-9_]*')


class BasisRefusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise BasisRefusal(reason)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode()


def numbers(version):
    """(major, minor, patch) of a line or stable version text."""
    return tuple(int(part) for part in version.split('.'))


class Identity:
    """The release a tool serves, derived from its selection. Use release_identity(); the subclasses hold what
    differs between the two profiles and nothing else."""

    kind = None
    cut_profile = None

    def _common(self, selection, release):
        require(isinstance(selection, dict) and selection.get('profile') == SELECTION_PROFILE,
                f'the release selection is not of profile {SELECTION_PROFILE}')
        version = selection.get('version')
        require(version == release, f'the release selection names version {version!r}, not the release {release!r}')
        cohort_profile = selection.get('release_profile')
        require(isinstance(cohort_profile, str) and cohort_profile.strip() != '',
                'the selection names no cohort selection profile (release_profile)')
        require(cohort_profile not in CUT_PROFILES and not cohort_profile.lower().startswith('stdo-release-profile'),
                f'the cohort selection profile (release_profile) {cohort_profile!r} is spelled as a release profile; '
                f'the release profile is cut_profile')
        predecessor = RC.fullmatch(str(selection.get('predecessor_cohort')))
        if predecessor is None:
            value = selection.get('predecessor_cohort')
            stable = STABLE.fullmatch(value) if isinstance(value, str) else None
            if stable:
                require(self.kind == 'stable' and 'construction_scope' not in selection
                        and selection.get('native_predecessor_profile') == STABLE_PROFILE
                        and selection.get('release_branch') is False,
                        'the predecessor cut is stable and requires a stable-v1 selection without a release branch')
                require(selection.get('native_predecessor_cut') == f'{NATIVE}/v{value}'
                        and not any(k.startswith('native_predecessor_selector') for k in selection),
                        'stable predecessor requires its exact native tag and no selector')
                pins = [selection.get(k) for k in ('native_predecessor', 'native_predecessor_tag_object')]
                require(all(isinstance(pin, str) and OBJECT.fullmatch(pin) and pin != '0' * 40 for pin in pins)
                        and pins[0] != pins[1], 'distinct predecessor commit and annotated tag pins required')
                predecessor = stable
        elif any(k in selection for k in ('native_predecessor_profile', 'construction_scope', 'predecessor_tag_objects')):
            raise BasisRefusal('stable predecessor declaration contradicts RC predecessor')
        require(predecessor is not None, 'the selection names no exact predecessor cut (predecessor_cohort)')
        return version, cohort_profile, predecessor

    def _rest(self, selection, version, cohort_profile, predecessor):
        earlier = selection.get('earlier_published_cuts')
        require(isinstance(earlier, list) and all(isinstance(e, str) for e in earlier)
                and len(set(earlier)) == len(earlier) and predecessor.string not in earlier and version not in earlier,
                'earlier_published_cuts must be a list of distinct cuts excluding the predecessor and version')
        rc_lines = {match['line'] for e in earlier if (match := RC.fullmatch(e))}
        stable = [e for e in earlier if not RC.fullmatch(e)]
        if STABLE.fullmatch(predecessor.string):
            require(all(STABLE.fullmatch(e) and numbers(e) < numbers(predecessor.string) for e in stable),
                    'earlier_published_cuts may name only earlier stable cuts or RC cuts')
            require(rc_lines.isdisjoint([*stable, predecessor.string, version]),
                    'earlier RC cut shares a line with a stable cut')
        else:
            require(not stable, 'earlier_published_cuts may name only RC cuts with an RC predecessor')
        distribution = selection.get('manager_distribution_version')
        require(isinstance(distribution, str) and re.fullmatch(r'[0-9A-Za-z.]+', distribution) is not None,
                'the selection names no manager distribution version')
        products = selection.get('products')
        require(isinstance(products, list) and products and isinstance(products[0], dict)
                and products[0].get('namespace') == NATIVE, f'the first selected Product is not {NATIVE}')
        require(all(isinstance(p, dict) for p in products), 'a selected Product is not an object')
        namespaces = [p.get('namespace') for p in products]
        require(all(isinstance(n, str) and NAMESPACE.fullmatch(n) for n in namespaces)
                and len({n.lower() for n in namespaces}) == len(namespaces),
                'the selection repeats or misnames a Product namespace')
        self.version = version
        self.cohort_profile = cohort_profile
        self.predecessor, self.predecessor_line = predecessor.string, predecessor['line']
        self.earlier = tuple(earlier)
        self.distribution = distribution
        self.namespaces = namespaces
        self.cut = f'v{version}'
        self.cohort = f'cohort-release-v{version}.json'
        self.manifest = f'stdo-v{version}-manifest.json'
        self.native_tag = f'refs/tags/{NATIVE}/v{version}'
        self.uri = f'stdo://releases/v{version}/'

    # what differs, per profile ---------------------------------------------------------------------------------
    def destinations(self, namespace):
        raise NotImplementedError

    def tag_kinds(self):
        return [k for k in self.destinations(NATIVE) if self.destinations(NATIVE)[k].startswith('refs/tags/')]

    def branch_kinds(self):
        return [k for k in self.destinations(NATIVE) if self.destinations(NATIVE)[k].startswith('refs/heads/')]

    def ref_count(self):
        """The planned destinations: the carrier and each Product's refs."""
        return 1 + len(self.destinations(NATIVE)) * len(self.namespaces)

    def record_binding(self):
        """What a record of this release must carry as `release_identity`; None for RC, whose records keep package
        C's bytes and must carry none."""
        return None

    def check_binding(self, record, what):
        binding = record.get('release_identity') if isinstance(record, dict) else None
        require(binding == self.record_binding(),
                f'{what} binds release identity {binding!r}, not {self.record_binding()!r}' if self.record_binding()
                else f'{what} carries a release identity {binding!r}, but the release {self.version} is an RC, whose '
                     f'records carry none')

    def companion_annotation(self, namespace, root, tree, native):
        raise NotImplementedError

    def native_annotation(self, trailers):
        raise NotImplementedError


class RcIdentity(Identity):
    kind = 'rc'

    def __init__(self, selection, release):
        version, cohort_profile, predecessor = self._common(selection, release)
        match = RC.fullmatch(str(version))
        require(match is not None, f'version {version!r} is not <line>-rc.<ordinal>')
        require('cut_profile' not in selection, 'an RC selection names no cut_profile: the RC profile is the one '
                                                'without a marker')
        require('release_branch' not in selection, 'an RC selection does not choose release_branch: each RC line has '
                                                   'its RC and release branches')
        require(not cohort_profile.lower().startswith('stable'),
                f'an RC selection names the cohort profile {cohort_profile!r}')
        require(selection.get('public_version') == match['line'],
                f'public_version {selection.get("public_version")!r} is not the line {match["line"]} of {version}')
        require(predecessor['line'] != match['line'], 'the predecessor cut is of the same line; this tool publishes '
                                                      'the first RC of a new line over an earlier line')
        self.line, self.ordinal = match['line'], int(match['ordinal'])
        self.release_branch = None
        self._rest(selection, version, cohort_profile, predecessor)

    def destinations(self, namespace):
        return {'cut': f'refs/tags/{namespace}/v{self.version}', 'selector': f'refs/tags/{namespace}/v{self.line}',
                'rc': f'refs/heads/rc/{namespace}/{self.line}',
                'release': f'refs/heads/release/{namespace}/{self.line}'}

    def companion_annotation(self, namespace, root, tree, native, cohort_profile=None):
        return (f'STDO {self.version} {namespace}\n\nSTDO-Product-Subtree: {root}\n'
                f'STDO-Product-Tree: {tree}\nSTDO-Native-Commit: {native}\n'
                f'STDO-Cohort-Profile: {cohort_profile or self.cohort_profile}\n')

    def native_annotation(self, trailers):
        return (f'STDO {self.version}: native RC cut with manager assets\n\n' + trailers +
                f'STDO-Cohort-Profile: {self.cohort_profile}\n'
                'Scope: exact native Method/plugin; manager assets, companion archives and cohort record bound '
                'separately\n')


class StableIdentity(Identity):
    kind = 'stable'
    cut_profile = STABLE_PROFILE

    def __init__(self, selection, release):
        version, cohort_profile, predecessor = self._common(selection, release)
        require(isinstance(version, str) and STABLE.fullmatch(version) is not None,
                f'version {version!r} is not <major>.<minor>.<patch> without leading zeros')
        require(selection.get('cut_profile') == STABLE_PROFILE,
                f'a stable selection names cut_profile {STABLE_PROFILE!r}, not {selection.get("cut_profile")!r}')
        require(not cohort_profile.lower().startswith('rc-'),
                f'a stable selection names the RC cohort profile {cohort_profile!r}')
        require(selection.get('public_version') == version,
                f'public_version {selection.get("public_version")!r} is not the stable version {version}')
        require(type(selection.get('release_branch')) is bool,
                'a stable selection says whether each Product gets a release branch (release_branch: true or false)')
        require(numbers(predecessor['line']) < numbers(version),
                f'the predecessor line {predecessor["line"]} is not below the stable version {version}')
        require(selection.get('manager_distribution_version') == version,
                f'the manager distribution version {selection.get("manager_distribution_version")!r} is not the '
                f'stable version {version}')
        for key in ('ordinal', 'version_line_selector', 'rc_branch'):
            require(key not in selection, f'a stable selection names no {key}')
        self.line, self.ordinal = version, None
        self.release_branch = selection['release_branch']
        self._rest(selection, version, cohort_profile, predecessor)
        if STABLE.fullmatch(self.predecessor):
            pins = selection.get('predecessor_tag_objects')
            carrier = selection.get('source_predecessor')
            require(isinstance(pins, dict) and set(pins) == set(self.namespaces)
                    and pins[NATIVE] == selection['native_predecessor_tag_object'],
                    'stable predecessor tag objects must match the selected Products and native tag')
            objects = [*pins.values(), selection['native_predecessor'], carrier]
            require(all(isinstance(obj, str) and OBJECT.fullmatch(obj) and obj != '0' * 40 for obj in objects)
                    and len(set(objects)) == len(objects),
                    'distinct predecessor tag, native commit and source carrier objects required')

    def destinations(self, namespace):
        refs = {'cut': f'refs/tags/{namespace}/v{self.version}'}
        if self.release_branch:
            refs['release'] = f'refs/heads/release/{namespace}/{self.version}'
        return refs

    def record_binding(self):
        return {'kind': 'stable', 'cut_profile': STABLE_PROFILE, 'tag_marker': MARKER, 'version': self.version,
                'cut': self.cut, 'cut_ordinal': None, 'native_ref': self.native_tag,
                'per_product_refs': sorted(self.destinations('<project>').values()), 'version_line_selector': None,
                'rc_branch': None, 'release_branch': self.release_branch, 'cohort_profile': self.cohort_profile,
                'predecessor': self.predecessor}

    def companion_annotation(self, namespace, root, tree, native, cohort_profile=None):
        return (f'STDO {self.version} {namespace}\n\n{MARKER}\nSTDO-Product-Subtree: {root}\n'
                f'STDO-Product-Tree: {tree}\nSTDO-Native-Commit: {native}\n'
                f'STDO-Cohort-Profile: {cohort_profile or self.cohort_profile}\n')

    def native_annotation(self, trailers):
        return (f'STDO {self.version}: native stable cut with manager assets\n\n{MARKER}\n' + trailers +
                f'STDO-Cohort-Profile: {self.cohort_profile}\n'
                'Scope: exact native Method/plugin; manager assets, companion archives and cohort record bound '
                'separately\n')


def release_identity(selection, release):
    """The one identity of a release: RC when the selection names no cut profile, stable-v1 when it names it, a
    refusal otherwise or when the version's spelling disagrees."""
    require(isinstance(selection, dict), 'the release selection is not a JSON object')
    if 'cut_profile' not in selection:
        require(STABLE.fullmatch(str(selection.get('version'))) is None,
                f'version {selection.get("version")!r} is spelled stable, but the selection names no cut_profile')
        return RcIdentity(selection, release)
    require(selection['cut_profile'] == STABLE_PROFILE,
            f'cut_profile {selection["cut_profile"]!r} is not a release profile these tools know ({STABLE_PROFILE})')
    require(RC.fullmatch(str(selection.get('version'))) is None,
            f'version {selection.get("version")!r} is an RC, but the selection names cut_profile {STABLE_PROFILE}')
    return StableIdentity(selection, release)


def release_name(release):
    """A release folder name: <line>-rc.<n> or a stable <major>.<minor>.<patch>; nothing else."""
    require(isinstance(release, str) and (RC.fullmatch(release) is not None or STABLE.fullmatch(release) is not None),
            f'release {release!r} is not <line>-rc.<ordinal> or <major>.<minor>.<patch>')
    return release


def committed_selection(repository, commit, release):
    """(selection, raw bytes, identity) of releases/<release>/COHORT_INPUTS.json at a commit; or a refusal."""
    release_name(release)
    raw = repository.blob(commit, f'releases/{release}/COHORT_INPUTS.json')
    require(raw is not None, f'releases/{release}/COHORT_INPUTS.json is not a file at commit {commit}')
    try:
        selection = json.loads(raw)
    except ValueError as exc:
        raise BasisRefusal(f'releases/{release}/COHORT_INPUTS.json at {commit} is not JSON: {exc}')
    return selection, raw, release_identity(selection, release)


# annotated tags --------------------------------------------------------------------------------------------------
def git_object_id(kind, body):
    """The object name git gives `body` as an object of `kind` (sha1 of "<kind> <len>\\0" + body)."""
    return hashlib.sha1(f'{kind} {len(body)}\0'.encode() + body).hexdigest()


def tag_body(name, commit, tagger, message):
    """The bytes of an annotated tag object naming `commit`, as `git mktag` takes them."""
    return f'object {commit}\ntype commit\ntag {name}\ntagger {tagger}\n\n{message}'.encode()


def profile_lines(message):
    """Every line of a tag message that reads as a release-profile line, whatever its case or leading space."""
    return [line for line in message.split('\n')
            if re.sub(r'\s', '', line).lower().replace('_', '-').startswith('stdo-release-profile')]


def check_tag(raw, oid, name, commit, identity):
    """Refuse unless `raw` is the annotated tag object `oid`, of type commit, naming `commit` and the tag `name`,
    whose message holds the profile lines the identity requires: for stable-v1 exactly one line equal to the
    marker; for RC none. Returns the message."""
    require(isinstance(raw, (bytes, bytearray)), f'{name}: no tag object bytes to check')
    require(OBJECT.fullmatch(str(oid)) is not None, f'{name}: {oid!r} is not an object name')
    require(git_object_id('tag', bytes(raw)) == oid, f'{name}: the tag bytes are not the object {oid}')
    try:
        text = bytes(raw).decode('utf-8')
    except UnicodeDecodeError:
        raise BasisRefusal(f'{name}: the tag object is not UTF-8')
    head, separator, message = text.partition('\n\n')
    require(separator == '\n\n', f'{name}: the tag object has no message')
    headers = {}
    for line in head.split('\n'):
        key, _, value = line.partition(' ')
        headers.setdefault(key, []).append(value)
    for key in ('object', 'type', 'tag'):
        require(len(headers.get(key, [])) == 1, f'{name}: the tag object has {len(headers.get(key, []))} {key} '
                                                f'headers, not one')
    require(headers['type'][0] == 'commit', f'{name}: the tag annotates a {headers["type"][0]}, not a commit')
    require(headers['object'][0] == commit, f'{name}: the tag annotates {headers["object"][0]}, not the planned '
                                            f'commit {commit}')
    require(headers['tag'][0] == name, f'{name}: the tag object names the tag {headers["tag"][0]!r}')
    lines = profile_lines(message)
    if identity.kind == 'stable':
        require(lines == [MARKER], f'{name}: a stable-v1 tag holds exactly one standalone line {MARKER!r}; found '
                                   f'{lines!r}')
    else:
        require(lines == [], f'{name}: an RC tag holds no release-profile line; found {lines!r}')
    return message


# stable fresh line -----------------------------------------------------------------------------------------------
VERSIONISH = re.compile(r'[vV]?0*(\d+)\.0*(\d+)\.0*(\d+)')


def fresh_line(remote, identity):
    """Refuse a stable cut whose line is not fresh in the remote listing (a dict of ref to object, peel lines
    included): any tag or branch of the version in one of the cohort's namespaces, under the historical
    unqualified root, or under any path that names one of the namespaces (an archive ref, say), whatever its
    suffix (RC of any ordinal spelling, a bare selector-shaped tag, a final or build suffix), case or leading zeros;
    and any ref equal to a destination but for letter case. The stable tag and a selected release branch are
    create-only, so their presence refuses as well. Other Products' namespaces are not this cohort's line."""
    require(identity.kind == 'stable', 'fresh_line applies to a stable release')
    ours = {n.lower() for n in identity.namespaces}
    target = numbers(identity.version)
    planned = {ref for n in identity.namespaces for ref in identity.destinations(n).values()}
    lowered = {ref.lower(): ref for ref in planned}
    found = []
    for name in sorted(remote):
        ref = name[:-3] if name.endswith('^{}') else name
        if not ref.startswith(('refs/tags/', 'refs/heads/')):
            continue
        if ref.lower() in lowered and ref != lowered[ref.lower()]:
            found.append(f'{name} (differs from {lowered[ref.lower()]} only in letter case)')
            continue
        parts = ref.split('/')[2:]
        if not parts:
            continue
        hits = [i for i, part in enumerate(parts) if (m := VERSIONISH.match(part)) and
                tuple(int(g) for g in m.groups()) == target and not part[m.end():m.end() + 1].isdigit()]
        if not hits:
            continue
        named = any(part.lower() in ours for part in parts)
        historical = (ref.startswith('refs/tags/') and hits[0] == 0) or (
            ref.startswith('refs/heads/') and parts[0] in ('rc', 'release') and 1 in hits and len(parts) == 2)
        if named or historical:
            found.append(name + (' (the planned destination exists; it is create-only)' if ref in planned else ''))
    require(not found, f'stable {identity.cut} needs a fresh line: the remote holds ' + '; '.join(found[:6]) +
            (f'; and {len(found) - 6} more' if len(found) > 6 else ''))


# the native manifest ---------------------------------------------------------------------------------------------
def check_manifest_release(release, identity, native_subtree):
    """Refuse unless the installed manifest's release block names this cut as the manager writes it: the cut name,
    the release profile (stable-v1, or absent for RC), the qualified ref, the namespace and the subtree root."""
    require(isinstance(release, dict), 'the manifest holds no release block')
    require(release.get('cut') == identity.cut, f'the manifest names cut {release.get("cut")!r}, not {identity.cut}')
    if identity.cut_profile is None:
        require('profile' not in release, 'an RC manifest claims a release profile')
    else:
        require(release.get('profile') == identity.cut_profile,
                f'the manifest names release profile {release.get("profile")!r}, not {identity.cut_profile}')
    require(release.get('qualified_ref') == identity.native_tag,
            f'the manifest names ref {release.get("qualified_ref")!r}, not {identity.native_tag}')
    require(release.get('project_release_namespace') == NATIVE, f'the manifest names namespace '
                                                                f'{release.get("project_release_namespace")!r}')
    require(release.get('project_subtree_root') == native_subtree,
            f'the manifest names subtree root {release.get("project_subtree_root")!r}, not {native_subtree}')
    for key in ('tag_object', 'commit', 'tree', 'project_subtree_tree'):
        require(OBJECT.fullmatch(str(release.get(key))) is not None, f'the manifest names no {key}')


# portable names --------------------------------------------------------------------------------------------------
def inside(path, root):
    """The repository path of a file below root, or None."""
    if root is None:
        return None
    try:
        rel = Path(path).resolve().relative_to(Path(root).resolve())
    except ValueError:
        return None
    return PurePosixPath(*rel.parts).as_posix()


def artifact(path, raw, repository=None, commit=None, root=None):
    """A portable name of a file: name, bytes and SHA-256; with commit and path when the same bytes are that
    file at the commit (retrievable by `git show <commit>:<path>`)."""
    row = {'name': Path(path).name, 'bytes': len(raw), 'sha256': sha(raw)}
    rel = inside(path, root)
    if rel is not None and repository is not None and commit is not None and repository.blob(commit, rel) == raw:
        row.update({'commit': commit, 'path': rel})
    else:
        row['retrieval'] = NOT_PUBLISHED
    return row


ABSOLUTE = re.compile(r'(?:^|[\s(\[\'"=,;])(?:/[^/\s]|~/)')
WINDOWS = re.compile(r'(?:^|[^A-Za-z])[A-Za-z]:\\')
MARKERS = ('/Users/', '/private/', '/home/', '/var/folders/', '/tmp/', '/Volumes/', '/opt/', 'file:/')


def is_machine_path(text):
    return isinstance(text, str) and (ABSOLUTE.search(text) is not None or WINDOWS.search(text) is not None
                                      or any(m in text for m in MARKERS))


def machine_paths(value, where=''):
    """Every (JSON path, string) of a value whose key or string names a path on a machine."""
    if isinstance(value, dict):
        for key, item in value.items():
            if is_machine_path(key):
                yield f'{where}.<key>', key
            yield from machine_paths(item, f'{where}.{key}')
    elif isinstance(value, list):
        for index, item in enumerate(value):
            yield from machine_paths(item, f'{where}[{index}]')
    elif is_machine_path(value):
        yield where, value


def public_projection(value):
    """A copy of a private record for a public one: each `path` that names a machine path becomes `name`, its
    last part; every other field is kept."""
    if isinstance(value, dict):
        out = {}
        for key, item in value.items():
            if key == 'path' and is_machine_path(item):
                out['name'] = PurePosixPath(item.replace('\\', '/')).name
            else:
                out[key] = public_projection(item)
        return out
    if isinstance(value, list):
        return [public_projection(item) for item in value]
    return value


def tool_provenance(repository, carrier, release, here):
    """Refuse unless every tool of this folder (each non-test .py file) is the file the carrier commits under
    releases/<release>/tools/. Returns {name: sha256}."""
    here = Path(here)
    names = sorted(p.name for p in here.glob('*.py') if not p.name.startswith('test_'))
    require(names, f'no tool in {here}')
    digests = {}
    for name in names:
        running = (here / name).read_bytes()
        committed = repository.blob(carrier, f'releases/{release}/tools/{name}')
        require(committed is not None, f'tool {name} is not committed at the carrier {carrier} under '
                                       f'releases/{release}/tools/')
        require(committed == running, f'the running tool {name} (SHA-256 {sha(running)}) is not the carrier\'s '
                                      f'releases/{release}/tools/{name} (SHA-256 {sha(committed)})')
        digests[name] = sha(running)
    return digests


def write_new(path, data):
    """Write bytes to a path that must not exist (O_EXCL)."""
    path = Path(path)
    with open(path, 'xb') as handle:
        handle.write(data)
    return sha(data)
