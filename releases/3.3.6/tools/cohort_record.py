#!/usr/bin/env python3
"""Bind a release's native cut, manager assets, private install evidence and release records in its cohort record.

Staged successor of package C's cohort_record.py, proposed and unaccepted. Stable-v1: the ref plan holds each
Product's stable tag (and release branch only when selected) and no selector or RC branch; the native record, the
ref plan, the qualification and the decision each carry the stable release identity (release_basis); the native
manifest's release block names the stable cut and `profile: stable-v1`; the record carries `release_identity`. An
RC release keeps package C's checks and bytes, and its records carry no release identity. A decision or
qualification of another release or profile is refused before its status or decision is read.

Successor of releases/3.3.1-rc.1/tools/cohort_record.py, for any release folder (`--release <version>`). The
cohort ships the Products its COHORT_INPUTS.json selects: the native method with its manager assets, and each
companion in its own archive whose members all lie under the Product's own directory.

  draft  binds the cut, the assets present, the two private installs, the successor disposition record (a file),
         the prepublication qualification record and the draft ref plan. A companion archive not yet packaged
         is pending. It describes a local candidate: nothing is published and no publication authority exists.
  final  binds, in addition, every companion archive, the ref plan with every target object, the expected
         remote refs fetched before the push, and the publication decision. Every input is required and must
         agree. This is the record that is published.

What final requires (each a refusal otherwise):
  - The selection (COHORT_INPUTS.json) and the Product Definition are read from the native record's source
    commit, and the selection at the ref plan's carrier is the same bytes (R2-B3: no working-tree read).
  - Every planned object exists in --repository with the kind its ref needs, names its tag, peels to the planned
    commit and is what the planned local ref resolves to.
  - The expected remote refs cover exactly the planned destinations with the plan's values, and their main is
    the qualification's expected remote main.
  - The disposition record is read as <commit>:<path> from --repository; the commit is an ancestor of the plan's
    carrier; the qualification names it by the same commit, path and SHA-256.
  - The qualification record passes for the plan's carrier and native commit, and every qualified file is present
    with its bytes.
  - The publication decision: kind stdo.publication-decision/1, decision publish, a non-empty decided_by,
    this version, github_normal_release JSON true, and bindings equal to the files: native commit, cut tag
    object, manifest, ref plan, expected remote refs, disposition record (dispositions_sha256 and
    accepts_dispositions_sha256), qualification record, and payload_sha256, the SHA-256 of each selected asset
    but the cohort record (B-5). The decision cannot bind the cohort record, which carries the decision; the
    final expected-asset list binds the record's bytes.

Names. The record names every file it binds by name, size and SHA-256, and by commit and repository path when the
carrier's history holds the same bytes (release_basis.artifact); the private install record and the embedded
qualification record keep every field but their machine paths. The final record is refused while any string of
it names a path on a machine (release_basis.machine_paths).

Authorship. The decision record is carried verbatim. Its decided_by is what the record says; this tool checks the
decision's bindings and does not authenticate who wrote it, and the record says so.

`final_value` computes the final record's bytes from its inputs; `ref_transaction.py publish` calls it again and
publishes only a record equal to those bytes. Git is read through release_git.Repository only.
A refusal prints `refused: <reason>` and exits 2 without writing; the output must not exist.
"""
from pathlib import Path
import argparse
import hashlib
import importlib.util
import json
import sys
import zipfile

HERE = Path(__file__).resolve().parent


def _sibling(name):
    """A tool of this folder, loaded once per process and folder, so every tool shares one module and one
    refusal class (python3 -I puts no script folder on sys.path)."""
    key = '_stdo_release_' + hashlib.sha256(str(HERE).encode()).hexdigest()[:16] + '_' + name
    if key not in sys.modules:
        spec = importlib.util.spec_from_file_location(key, HERE / (name + '.py'))
        module = importlib.util.module_from_spec(spec)
        sys.modules[key] = module
        spec.loader.exec_module(module)
    return sys.modules[key]


rb = _sibling('release_basis')
rg = _sibling('release_git')

DEFINITION = 'specification_methodology/v3/stdo_3.json'
PASSED = 'qualified-for-declared-prepublication-claims'
QUALIFICATION_KIND = 'stdo.prepublication-qualified-subjects/1'
DECISION_KIND = 'stdo.publication-decision/1'
DISPOSITIONS_KIND = 'stdo.successor-dispositions/2'
DISPOSITIONS = {'conserved', 'superseded', 'intentionally_removed', 'not_applicable'}
AWAITING = ('awaiting', 'awaits', 'no acceptance is recorded')
CUT_FIELDS = ['native_commit', 'native_tree', 'tag', 'tag_object', 'predecessor', 'source_commit', 'source_path',
              'source_tree', 'subtree', 'subtree_tree', 'file_count', 'inventory_sha256', 'source_record_sha256']
NATIVE_NAMESPACE = rb.NATIVE
CARRIER = rb.CARRIER
AUTHORSHIP = ('as the decision record states it; the release tools check the decision\'s bindings and do not '
              'authenticate its author')
Refusal = rb.BasisRefusal
require = rb.require
sha = rb.sha
canonical = rb.canonical
is_object_name = rg.is_object_name


def is_digest(value):
    return isinstance(value, str) and len(value) == 64 and all(c in '0123456789abcdef' for c in value)


def load(path, what):
    require(path is not None, f'no {what} input')
    path = Path(path)
    require(path.is_file() and not path.is_symlink(), f'{what} {path.name} is missing or not a regular file')
    raw = path.read_bytes()
    try:
        return json.loads(raw), raw
    except ValueError as exc:
        raise Refusal(f'{what} {path.name} is not JSON: {exc}')


def check_dispositions(value):
    """The kind the derivation writes: its judged claims and, apart, the claims it conserves by rule."""
    require(value.get('kind') == DISPOSITIONS_KIND, 'disposition record has the wrong kind')
    claims = value.get('claims')
    require(isinstance(claims, list) and claims, 'disposition record holds no claims')
    by_rule = value.get('conserved_by_rule', [])
    require(isinstance(by_rule, list), 'disposition record lists no claims conserved by rule')
    ids = [c.get('claim') for c in claims] + [c.get('key') for c in by_rule]
    require(len(set(ids)) == len(ids), 'disposition record repeats a claim')
    for c in claims:
        require(c.get('disposition') in DISPOSITIONS, f'claim {c.get("claim")} has no lawful disposition')
    for c in by_rule:
        require(c.get('disposition') == 'conserved', f'claim {c.get("key")} conserved by rule is not conserved')
    for c in claims + by_rule:
        for row in c.get('predecessor_sources', []) + c.get('successor_sources', []):
            require(is_digest(row.get('sha256')), f'claim {c.get("claim") or c.get("key")} names evidence without '
                                                  f'a digest')


def selector_ref(identity, namespace):
    """The version-line selector of a Product's line, refs/tags/<project>/v<public version>."""
    return f'refs/tags/{namespace}/v{identity.line}'


def ref_namespace(destination):
    parts = destination.split('/')
    if destination.startswith('refs/tags/') and len(parts) >= 4:
        return parts[2]
    if destination.startswith(('refs/heads/rc/', 'refs/heads/release/')) and len(parts) >= 5:
        return parts[3]
    return None


def plan_commits(plan, native):
    commits = {}
    for row in plan.get('products') or []:
        namespace = row.get('namespace')
        require(isinstance(namespace, str) and namespace not in commits, 'ref plan repeats or omits a namespace')
        commits[namespace] = row.get('commit')
    require(commits.get(NATIVE_NAMESPACE) == native['native_commit'],
            f'ref plan binds {NATIVE_NAMESPACE} to another commit')
    return commits


def check_plan(plan, native, final, identity):
    require(plan.get('kind') == 'stdo.atomic-ref-transaction/1' and plan.get('version') == identity.version,
            'ref plan has the wrong kind or version')
    identity.check_binding(plan, 'the ref plan')
    refs = plan.get('refs')
    require(isinstance(refs, list) and refs and all(isinstance(r, dict) for r in refs), 'ref plan names no refs')
    destinations = [r.get('destination') for r in refs]
    require(all(isinstance(d, str) for d in destinations) and len(set(destinations)) == len(destinations),
            'ref plan repeats a destination')
    cut = 'refs/tags/' + native['tag']
    require(cut == identity.native_tag, f'the native record names cut {native["tag"]!r}, not {identity.native_tag}')
    require(cut in destinations, 'ref plan omits the immutable cut tag')
    commits = plan_commits(plan, native)
    if identity.kind == 'stable':
        allowed = {CARRIER} | {ref for namespace in commits for ref in identity.destinations(namespace).values()}
        require(set(destinations) == allowed and len({d.lower() for d in destinations}) == len(destinations),
                f'a stable ref plan holds exactly the carrier and each Product\'s stable refs; it holds '
                f'{sorted(set(destinations) ^ allowed)} besides or without them')
        selectors = set()
    else:
        selectors = {selector_ref(identity, namespace) for namespace in commits}
    for selector in sorted(selectors):
        require(selector in destinations, f'ref plan omits the version-line selector {selector}')
    for namespace in commits:
        require(f'refs/tags/{namespace}/v{identity.version}' in destinations,
                f'ref plan omits the immutable cut tag of {namespace}')
    for r in refs:
        namespace = ref_namespace(r['destination'])
        if namespace is None:
            require(r['destination'] == CARRIER, f'{r["destination"]} lies outside every Product namespace and is '
                                                 f'not the carrier {CARRIER}')
            require(is_object_name(plan.get('carrier')) and r.get('commit') == plan['carrier'],
                    f'{CARRIER} does not target the plan\'s carrier commit')
        else:
            require(namespace in commits, f'{r["destination"]} names a Product the plan does not bind')
            require(r.get('commit') == commits[namespace],
                    f'{r["destination"]} does not target the planned commit of {namespace}')
        if r['destination'] == cut:
            require(r.get('object') == native['tag_object'] and r.get('immutable') is True,
                    'the immutable cut tag differs from the local cut')
        if r['destination'] in selectors:
            require(r.get('immutable') is False, f'{r["destination"]} is the mutable version-line selector')
            if final:
                require(r.get('object') not in (r.get('commit'), native['tag_object']),
                        f'{r["destination"]} names no annotated selector object of its own')
        if r.get('immutable'):
            require(r.get('expected_remote') == '', f'{r["destination"]} is immutable and must be bound absent')
        if final:
            require(is_object_name(r.get('object')), f'{r["destination"]} has no prepared local object')
            require(isinstance(r.get('expected_remote'), str), f'{r["destination"]} has no expected remote binding')
    if final:
        require(not plan.get('open_questions'), 'ref plan still holds open questions')


def check_plan_objects(plan, repository, identity):
    """Every planned object exists, has the kind its ref needs, names its tag, peels to the planned commit, and is
    what the planned local ref resolves to; each tag object is checked whole (release_basis.check_tag: object name,
    commit target, tag name, profile lines); the Product trees are the planned trees."""
    for r in plan['refs']:
        destination, obj, commit = r['destination'], r.get('object'), r.get('commit')
        kind = repository.object_type(obj)
        require(kind is not None, f'{destination}: object {obj} does not exist in the repository')
        if destination.startswith('refs/tags/'):
            require(kind == 'tag', f'{destination}: object {obj} is a {kind}, not an annotated tag')
            require(repository.tag_name(obj) == destination[len('refs/tags/'):],
                    f'{destination}: tag object {obj} names another tag')
            rb.check_tag(repository.tag_raw(obj), obj, destination[len('refs/tags/'):], commit, identity)
        else:
            require(kind == 'commit', f'{destination}: object {obj} is a {kind}, not a commit')
        peeled = repository.peel(obj)
        require(peeled == commit, f'{destination}: object {obj} peels to {peeled}, not the planned commit {commit}')
        source = r.get('source') or destination
        local = repository.resolve(source) if str(source).startswith('refs/') else \
            (source if repository.object_type(source) is not None else None)
        require(local == obj, f'{destination}: local source {source} resolves to {local}, not the planned object '
                              f'{obj}')
    require(repository.object_type(plan.get('carrier')) == 'commit', f'carrier {plan.get("carrier")} is not a commit')
    for row in plan.get('products') or []:
        tree = repository.tree(row.get('commit'), row.get('root'))
        require(tree is not None and tree == row.get('subtree_tree'),
                f'{row.get("namespace")}: {row.get("root")} at {row.get("commit")} is tree {tree}, not the planned '
                f'{row.get("subtree_tree")}')


def plan_commit_role(plan, native, namespace):
    rows = [p for p in plan.get('products') or [] if p.get('namespace') == namespace]
    require(len(rows) == 1, f'ref plan names no single product row for {namespace}')
    if namespace == NATIVE_NAMESPACE:
        require(rows[0].get('commit') == native['native_commit'], f'ref plan binds {namespace} to another commit')
    else:
        require(is_object_name(rows[0].get('commit')), f'ref plan binds {namespace} to no commit')
    role = rows[0].get('commit_role')
    require(isinstance(role, str) and role.strip(), f'ref plan names no commit role for {namespace}')
    return role


def is_repository_path(value):
    return (isinstance(value, str) and value != '' and not value.startswith('/') and '\\' not in value
            and all(part not in ('', '.', '..') for part in value.split('/')))


def committed_dispositions(repository, commit, path, carrier):
    """(value, bytes, {commit, path, sha256}) of the disposition record as the carrier's history holds it."""
    require(is_object_name(commit), f'the disposition record\'s commit {commit!r} is not 40 lowercase hexadecimal '
                                    f'characters')
    require(is_repository_path(path), f'the disposition record\'s path {path!r} is not a relative repository path')
    require(repository.object_type(commit) == 'commit', f'the disposition record\'s commit {commit} is not a commit')
    require(is_object_name(carrier), 'the ref plan names no carrier commit')
    require(repository.is_ancestor(commit, carrier), f'the disposition record\'s commit {commit} is not an ancestor '
                                                     f'of the carrier {carrier}')
    raw = repository.blob(commit, path)
    require(raw is not None, f'{path} is not a file at the disposition record\'s commit {commit}')
    try:
        value = json.loads(raw)
    except ValueError as exc:
        raise Refusal(f'disposition record {commit}:{path} is not JSON: {exc}')
    require(isinstance(value, dict), f'disposition record {commit}:{path} is not a JSON object')
    return value, raw, {'commit': commit, 'path': path, 'sha256': sha(raw)}


def check_qualified_evidence(qualification, source):
    """Every qualified file present with its bytes; the qualification names the disposition record by the
    commit, path and SHA-256 the carrier's history holds."""
    files = qualification.get('qualified_files')
    require(isinstance(files, list) and files, 'qualification record names no qualified files')
    for row in files:
        require(isinstance(row, dict) and isinstance(row.get('path'), str) and row['path'].strip()
                and is_digest(row.get('sha256')), f'qualified file row {row!r} has no path and SHA-256')
        path = Path(row['path'])
        require(path.is_file(), f'qualified file {path.name} is missing')
        require(sha(path.read_bytes()) == row['sha256'], f'qualified file {path.name} changed')
    record = qualification.get('dispositions_record')
    require(isinstance(record, dict) and is_digest(record.get('sha256')),
            'qualification record identifies no disposition record by SHA-256')
    require(record['sha256'] == source['sha256'], f'qualification identifies disposition record {record["sha256"]}, '
                                                  f'not {source["sha256"]}')
    require(record.get('commit') == source['commit'] and record.get('path') == source['path'],
            f'qualification names the disposition record at {record.get("commit")!r}:{record.get("path")!r}, not at '
            f'{source["commit"]}:{source["path"]}')


def check_qualification(qualification, native, plan, identity):
    """Kind, release and release identity first; then status, subjects and the remote main."""
    require(qualification.get('kind') == QUALIFICATION_KIND, 'qualification record has the wrong kind')
    require(qualification.get('version') == identity.version,
            f'qualification record is of release {qualification.get("version")!r}, not {identity.version}')
    identity.check_binding(qualification, 'the qualification record')
    require(qualification.get('status') == PASSED,
            f'prepublication qualification is {qualification.get("status")!r}, not {PASSED!r}')
    require(qualification.get('native') == native['native_commit'], 'qualification binds another native commit')
    require(qualification.get('carrier') == plan.get('carrier'),
            f'the qualification record qualifies carrier {qualification.get("carrier")!r}, not the ref plan\'s '
            f'carrier {plan.get("carrier")!r}')
    main_rows = [r for r in plan['refs'] if r.get('destination') == CARRIER]
    require(len(main_rows) == 1 and qualification.get('expected_remote_main') == main_rows[0].get('expected_remote'),
            f'the qualification expects remote main {qualification.get("expected_remote_main")!r}, the ref plan '
            f'{main_rows[0].get("expected_remote") if main_rows else None!r}')


def check_decision(decision, identity, bound):
    """Kind, version and release identity first, so a decision of another release or profile is refused before
    what it decides is read; then the decision, its authority, the normal release and every binding."""
    require(isinstance(decision, dict) and decision.get('kind') == DECISION_KIND,
            f'publication decision is not of kind {DECISION_KIND}')
    require(decision.get('version') == identity.version, 'the publication decision names another version')
    identity.check_binding(decision, 'the publication decision')
    require(decision.get('decision') == 'publish', 'the publication decision does not decide to publish')
    require(isinstance(decision.get('decided_by'), str) and decision['decided_by'].strip() != '',
            'the publication decision names no deciding authority')
    require(decision.get('github_normal_release') is True,
            'the publication decision does not carry github_normal_release as JSON true: the GitHub release of the '
            'cut must be a normal release, neither draft nor pre-release')
    for key, value in bound.items():
        require(decision.get(key) == value, f'the publication decision binds {key} {decision.get(key)!r}, not '
                                            f'{value!r}')


def accepted_dispositions(dispositions, source, decision, decision_row):
    standing = dispositions.get('standing') or ''
    require(decision.get('accepts_dispositions_sha256') == source['sha256'],
            'the publication decision does not accept this disposition record by its digest'
            + (', and its standing still awaits acceptance' if any(w in standing.lower() for w in AWAITING) else ''))
    return {'commit': source['commit'], 'path': source['path'], 'sha256': source['sha256'],
            'claims': len(dispositions['claims']),
            'conserved_by_rule': len(dispositions.get('conserved_by_rule', [])),
            'standing': f'accepted by the publication decision record {decision_row["name"]}, SHA-256 '
                        f'{decision_row["sha256"]}, which accepts this record by its digest and names '
                        f'{decision["decided_by"]} as deciding ({AUTHORSHIP}); each disposition was proposed by the '
                        f'build',
            'acceptance': {'decided_by': decision['decided_by'], 'decided_by_standing': AUTHORSHIP,
                           'decision': decision_row, 'accepts_dispositions_sha256': source['sha256']}}


def public_installs(installs, raw, path, repository, commit, root):
    """The private install evidence without machine paths: each store's checks and digests, its records by name and
    digest, and the install record itself by name, digest and, when committed, commit and path."""
    require(isinstance(installs, dict) and isinstance(installs.get('stores'), list), 'install record holds no stores')
    stores = []
    for store in installs['stores']:
        row = {k: v for k, v in store.items() if k not in ('store', 'manager_environment', 'repository', 'records')}
        row['records'] = [{'name': Path(str(r.get('path'))).name, 'sha256': r.get('sha256')}
                          for r in store.get('records', [])]
        row['location'] = 'a private store on the building machine; not published'
        stores.append(row)
    return {'kind': installs.get('kind'), 'version': installs.get('version'),
            'record': rb.artifact(path, raw, repository, commit, root), 'stores': stores}


def companion_rows(selection, assets_dir, plan, native, final):
    rows = []
    for item in selection['products'][1:]:
        namespace, asset, archive_root = item['namespace'], item['asset'], item['archive_root']
        require(archive_root == item['root'].rstrip('/') + '/', f'{namespace}: archive root {archive_root} is not '
                                                                 f'the Product directory {item["root"]}/')
        planned = [p for p in plan.get('products') or [] if p.get('namespace') == namespace]
        if final or planned:
            role = plan_commit_role(plan, native, namespace)
            commit = planned[0]['commit']
        else:
            role, commit = item['commit_role'], None
        row = {k: v for k, v in item.items() if k not in ('asset', 'archive_root', 'commit_role')}
        row.update({'commit_role': role, 'commit': commit})
        path = Path(assets_dir) / asset
        if path.is_file():
            data = path.read_bytes()
            try:
                with zipfile.ZipFile(path) as archive:
                    names = archive.namelist()
            except zipfile.BadZipFile:
                raise Refusal(f'{asset} is not a zip archive')
            require(names, f'{asset} holds no member')
            outside = sorted(n for n in names if not n.startswith(archive_root) or '..' in n.split('/'))
            require(not outside, f'{asset} holds members outside {archive_root}: {outside[:3]}')
            row['distribution'] = {'asset': asset, 'archive_root': archive_root, 'bytes': len(data),
                                   'sha256': sha(data), 'members': len(names)}
        else:
            require(not final, f'companion archive {asset} is missing; the final mode binds every selected asset')
            row['distribution'] = {'asset': asset, 'archive_root': archive_root, 'pending': True,
                                   'standing': 'not yet packaged; packaged on the exact installed cut before the '
                                               'final mode'}
        rows.append(row)
    return rows


def dependency_edges(selection, products, manifest_sha, identity):
    by_namespace = {p['namespace']: p for p in products}
    edges = []
    for edge in selection.get('dependency_edges', []):
        require(edge['consumer'] in by_namespace and edge['provider'] in by_namespace,
                f'dependency edge {edge} names a Product outside the cohort')
        provider = by_namespace[edge['provider']]
        row = dict(edge)
        if edge['provider'] == NATIVE_NAMESPACE:
            row['selected'] = {'uri': f'stdo://releases/v{identity.version}/', 'manifest_sha256': manifest_sha}
        else:
            row['distribution_sha256'] = provider['distribution'].get('sha256')
        edges.append(row)
    return edges


class Inputs:
    """The files a cohort record is built from. Paths only; every byte is read by `value`."""

    def __init__(self, release, repository_root, native, assets, installs, qualification, plan,
                 dispositions=None, dispositions_commit=None, dispositions_path=None, expected_remote=None,
                 decision=None):
        self.release, self.root = release, Path(repository_root)
        self.native, self.assets, self.installs = Path(native), Path(assets), Path(installs)
        self.qualification, self.plan = Path(qualification), Path(plan)
        self.dispositions = None if dispositions is None else Path(dispositions)
        self.dispositions_commit, self.dispositions_path = dispositions_commit, dispositions_path
        self.expected_remote = None if expected_remote is None else Path(expected_remote)
        self.decision = None if decision is None else Path(decision)


def value(inputs, final, repository, bindings_only=False):
    """The cohort record (a dict) from its inputs, or a Refusal. With bindings_only, the bindings a publication
    decision of these inputs must carry (final inputs but the decision)."""
    if final:
        require(bindings_only or inputs.decision is not None,
                'the final mode needs an explicit --decision input; none was given')
        require(inputs.expected_remote is not None, 'the final mode needs an explicit --expected-remote input')
        require(inputs.dispositions_commit is not None and inputs.dispositions_path is not None,
                'the final mode names the disposition record by the commit and repository path that hold it '
                '(--dispositions-commit, --dispositions-path)')
        require(inputs.dispositions is None, 'the final mode reads the disposition record from the carrier\'s '
                                             'history and takes no --dispositions file')
    else:
        require(inputs.dispositions is not None, 'the draft needs the disposition record file (--dispositions)')
        require(inputs.dispositions_commit is None and inputs.dispositions_path is None,
                'the draft takes the disposition record as a file (--dispositions), not by commit and path')
    native, _ = load(inputs.native, 'native record')
    require(isinstance(native, dict) and all(k in native for k in CUT_FIELDS + ['version']),
            'native record lacks a cut field')
    source = native['source_commit']
    selection, selection_raw, identity = rb.committed_selection(repository, source, inputs.release)
    require(native['version'] == identity.version, 'the native record names another version')
    identity.check_binding(native, 'the native record')
    plan, plan_raw = load(inputs.plan, 'ref plan')
    require(isinstance(plan, dict), 'ref plan is not a JSON object')
    check_plan(plan, native, final, identity)
    if final:
        _, carrier_raw, _ = rb.committed_selection(repository, plan['carrier'], inputs.release)
        require(carrier_raw == selection_raw, 'the release selection at the carrier differs from the frozen source')
    definition_raw = repository.blob(source, DEFINITION)
    require(definition_raw is not None, f'{DEFINITION} is not a file at the source commit {source}')
    basis = json.loads(definition_raw)['constitution']['stdo']['basis']

    manifest_raw = (inputs.assets / identity.manifest).read_bytes()
    manifest = json.loads(manifest_raw)
    release = manifest['release']
    require(release['commit'] == native['native_commit'] and release['tag_object'] == native['tag_object'],
            'manifest binds another cut')
    require(release['cut'] == 'v' + identity.version and release['project_subtree_tree'] == native['subtree_tree'],
            'manifest binds another subtree')
    rb.check_manifest_release(release, identity, selection['native_subtree'])
    manifest_sha = sha(manifest_raw)

    companion_assets = {item['asset'] for item in selection['products'][1:]}
    require(identity.cohort in selection['assets'], f'the selection does not select {identity.cohort}')
    assets = []
    for name in selection['assets']:
        if name == identity.cohort:
            continue
        path = inputs.assets / name
        if name in companion_assets and not path.is_file():
            require(not final, f'companion archive {name} is missing; the final mode binds every selected asset')
            continue
        require(path.is_file() and not path.is_symlink(), f'selected asset {name} is missing or not a regular file')
        data = path.read_bytes()
        assets.append({'name': name, 'bytes': len(data), 'sha256': sha(data)})
    by_name = {a['name']: a for a in assets}
    wheel_name = f'stdo_toolchain-{identity.distribution}-py3-none-any.whl'
    runtime = [n for n in selection['assets'] if n.startswith(f'stdo-manager-runtime-v{identity.version}-')]
    constraints = [n for n in selection['assets'] if n.startswith(f'stdo-manager-constraints-v{identity.version}-')]
    require(len(runtime) == 1 and len(constraints) == 1 and wheel_name in by_name,
            'the selection names no single manager runtime, constraints file and wheel')
    with zipfile.ZipFile(inputs.assets / runtime[0]) as z:
        wheels = json.loads(z.read('WHEELS.json'))
        require(z.read('wheels/' + wheel_name) == (inputs.assets / wheel_name).read_bytes(), 'runtime wheel differs')
        member = 'constraints-' + constraints[0].split(f'-v{identity.version}-', 1)[1]
        require(z.read(member) == (inputs.assets / constraints[0]).read_bytes(), 'runtime constraints differ')
    manager_row = next((r for r in wheels.get('members', []) if r.get('name') == 'stdo-toolchain'), None)
    require(manager_row is not None and manager_row.get('sha256') == by_name[wheel_name]['sha256']
            and manager_row.get('version') == identity.distribution, 'runtime inventory names another manager')

    installs, installs_raw = load(inputs.installs, 'install record')
    require(len(installs.get('stores', [])) == 2 and all(s.get('verify_valid') is True
                                                          and s.get('manifest_sha256') == manifest_sha
                                                          and s.get('installed_manifest_sha256') == manifest_sha
                                                          for s in installs['stores']),
            'a private install does not verify')
    anchor = plan['carrier'] if final else source
    product = selection['products'][0]
    products = [{**product, 'commit_role': plan_commit_role(plan, native, product['namespace']),
                 'source_commit': source, 'subtree_tree': native['subtree_tree'],
                 'definition': {'commit': source, 'path': DEFINITION, 'sha256': sha(definition_raw),
                                'construction_basis': basis},
                 'distribution': {'asset': identity.manifest, 'manifest_sha256': manifest_sha,
                                  'native_members': native['file_count']}}]
    products += companion_rows(selection, inputs.assets, plan, native, final)
    edges = dependency_edges(selection, products, manifest_sha, identity)

    qualification, qualification_raw = load(inputs.qualification, 'qualification record')
    require(isinstance(qualification, dict), 'qualification record is not a JSON object')
    require(qualification.get('native') == native['native_commit'], 'qualification binds another native commit')
    qualification_row = {**rb.artifact(inputs.qualification, qualification_raw, repository, anchor, inputs.root),
                         'status': qualification.get('status')}
    record = {'kind': 'stdo.release-cohort/1', 'profile': selection['release_profile'], 'version': identity.version,
              'public_version': selection['public_version'], 'repository': selection['repository'],
              'selection': {'commit': source, 'path': f'releases/{identity.version}/COHORT_INPUTS.json',
                            'sha256': sha(selection_raw)},
              'native': release, 'native_manifest_sha256': manifest_sha,
              ('native_cut' if final else 'native_local_cut'): {k: native[k] for k in CUT_FIELDS},
              'predecessor': {'version': selection['predecessor_cohort'], 'cut': selection['native_predecessor_cut'],
                              'native_commit': selection['native_predecessor'],
                              **({'cut_profile': selection['native_predecessor_profile'],
                                  'tag_objects': selection['predecessor_tag_objects'],
                                  'version_line_selector': None}
                                 if rb.STABLE.fullmatch(identity.predecessor) else
                                 {'version_line_selector': selection['native_predecessor_selector']}),
                              'source_carrier': selection['source_predecessor']},
              'products': products,
              'dependency_edges': edges,
              'manager': {'distribution_version': identity.distribution, 'source': selection['manager_source'],
                          'runtime_inventory': wheels, 'build_dependencies': selection['build_dependencies']},
              'assets': assets,
              'asset_digest_policy': 'This asset is excluded from its own digest inventory; the expected-asset list '
                                     'and the publication metadata bind its final bytes.',
              'private_installs': public_installs(installs, installs_raw, inputs.installs, repository, anchor,
                                                  inputs.root),
              'successor_dispositions': None,
              'qualification': {'prepublication': qualification_row},
              'limits': ['Finite declared claims only; no whole-method qualification or arbitrary-query coverage.',
                         'Each companion ships in its own archive; a companion archive not yet packaged is recorded '
                         'as pending and only the draft admits it.',
                         'Human exact-cut acceptance and consumer adoption remain separate.',
                         'Earlier immutable cuts, index assets, models and judgments retain their original subjects.',
                         'Records on the building machine are named by name, size and SHA-256; a record of the '
                         'published history is named by commit and path as well.']}
    if identity.record_binding() is not None:
        record['release_identity'] = identity.record_binding()
    if not final:
        dispositions, dispositions_raw = load(inputs.dispositions, 'disposition record')
        check_dispositions(dispositions)
        record['successor_dispositions'] = {**rb.artifact(inputs.dispositions, dispositions_raw, repository, anchor,
                                                          inputs.root),
                                            'claims': len(dispositions['claims']),
                                            'standing': dispositions.get('standing')}
        record['ref_plan'] = {**rb.artifact(inputs.plan, plan_raw), 'standing': 'draft; objects and remote '
                              'expectations are bound by the final mode'}
        record['refs'] = [{'ref': 'refs/tags/' + native['tag'], 'object': native['tag_object'],
                           'peels_to': native['native_commit'],
                           'location': 'local clone only; not in the source repository; not pushed'}]
        record['publication_contract'] = {'authority': 'None granted. The Product owner decides publication.',
                                          'published': False, 'existing_consumers_adopted': False}
        record['standing'] = 'draft cohort record of a local candidate; not published and not a release asset'
        return record

    check_plan_objects(plan, repository, identity)
    remote, remote_raw = load(inputs.expected_remote, 'expected remote refs')
    require(isinstance(remote, dict) and remote.get('kind') == 'stdo.expected-remote-refs/1',
            'expected remote refs have the wrong kind')
    observed = remote.get('refs')
    require(isinstance(observed, dict), 'expected remote refs hold no ref map')
    planned = {r['destination']: r['expected_remote'] for r in plan['refs']}
    require(set(observed) == set(planned), 'expected remote refs do not cover exactly the planned destinations')
    for destination, oid in planned.items():
        require(observed[destination] == oid, f'{destination}: fetched remote {observed[destination]!r} differs '
                                               f'from the plan {oid!r}')
    dispositions, dispositions_raw, source_row = committed_dispositions(repository, inputs.dispositions_commit,
                                                                        inputs.dispositions_path, plan['carrier'])
    check_dispositions(dispositions)
    check_qualification(qualification, native, plan, identity)
    check_qualified_evidence(qualification, source_row)
    payload = {a['name']: a['sha256'] for a in assets}
    bound = {'native_commit': native['native_commit'], 'tag_object': native['tag_object'],
             'manifest_sha256': manifest_sha, 'ref_plan_sha256': sha(plan_raw),
             'expected_remote_sha256': sha(remote_raw), 'dispositions_sha256': source_row['sha256'],
             'accepts_dispositions_sha256': source_row['sha256'], 'qualification_sha256': sha(qualification_raw),
             'payload_sha256': payload}
    if bindings_only:
        identity_binding = {} if identity.record_binding() is None else \
            {'release_identity': identity.record_binding()}
        return {'kind': 'stdo.publication-decision-bindings/1', 'version': identity.version, **identity_binding,
                'decision': 'publish', 'github_normal_release': True, **bound,
                'standing': 'what a publication decision of these inputs must bind; not a decision. The decision '
                            'record adds decided_by and the owner\'s words, which no tool writes or authenticates'}
    decision, decision_raw = load(inputs.decision, 'publication decision')
    check_decision(decision, identity, bound)
    decision_row = rb.artifact(inputs.decision, decision_raw, repository, anchor, inputs.root)
    record['successor_dispositions'] = accepted_dispositions(dispositions, source_row, decision, decision_row)
    record['qualification']['prepublication']['record'] = rb.public_projection(qualification)
    record['qualification']['public_verification'] = ('Recorded separately after actual public acquisition and '
                                                      'fresh installation; not supplied by this asset.')
    graph = {k: plan[k] for k in ['refs', 'protected_predecessor_refs'] if k in plan}
    record.update({
        'refs': plan['refs'], 'protected_predecessor_refs': plan.get('protected_predecessor_refs', {}),
        'ref_graph_sha256': sha(canonical(graph)),
        'ref_graph_hash_scope': 'Canonical JSON of refs and protected_predecessor_refs.',
        'expected_remote': {'fetched_at': remote.get('fetched_at'), 'sha256': sha(remote_raw)},
        'publication_contract': {'authority': decision['decided_by'], 'authority_standing': AUTHORSHIP,
                                 'decision_sha256': sha(decision_raw), 'decision': decision_row,
                                 'atomic_refs': len(plan['refs']), 'immutable_tags_create_only': True,
                                 'mutable_destinations_explicit_leases': True,
                                 'protected_refs_leased_without_change': True,
                                 'github_normal_release': True, 'payload_bound_by_decision': sorted(payload),
                                 'existing_consumers_adopted': False, 'decision_record': decision}})
    found = list(rb.machine_paths(record))
    require(not found, f'the final record would publish {len(found)} machine path(s), first at {found[0][0]}: '
                       f'{found[0][1][:120]!r}' if found else '')
    return record


def final_bytes(inputs, repository):
    """The bytes of the final cohort record of these inputs."""
    return rg.dump(value(inputs, True, repository)).encode()


def main(argv=None, repository=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('mode', choices=['draft', 'final', 'bindings'],
                   help='bindings: write what the publication decision of the final inputs must bind')
    p.add_argument('--release', required=True)
    p.add_argument('--repository', type=Path, required=True, help='the local repository that holds the cut, the '
                                                                  'carrier and, in final, the prepared refs')
    for name in ['native', 'assets', 'installs', 'qualification', 'plan', 'out']:
        p.add_argument('--' + name, type=Path, required=True)
    p.add_argument('--dispositions', type=Path, help='draft: the disposition record file')
    p.add_argument('--dispositions-commit', help='final: the commit, an ancestor of the carrier, that holds the '
                                                 'disposition record')
    p.add_argument('--dispositions-path', help='final: the repository path of the disposition record at that commit')
    p.add_argument('--expected-remote', type=Path, help='final: the remote refs fetched before the push')
    p.add_argument('--decision', type=Path, help='final: the publication decision record')
    args = p.parse_args(argv)
    try:
        require(not args.out.exists() and not args.out.is_symlink(), f'{args.out.name} exists')
        repository = repository or rg.Repository(args.repository)
        inputs = Inputs(args.release, args.repository, args.native, args.assets, args.installs, args.qualification,
                        args.plan, args.dispositions, args.dispositions_commit, args.dispositions_path,
                        args.expected_remote, args.decision)
        data = rg.dump(value(inputs, args.mode != 'draft', repository, args.mode == 'bindings')).encode()
        digest = rb.write_new(args.out, data)
    except (Refusal, rg.GitRefusal, FileExistsError) as refusal:
        print(f'refused: {refusal}')
        return 2
    record = json.loads(data)
    if args.mode == 'bindings':
        print(json.dumps({'mode': 'bindings', 'out': args.out.name, 'sha256': digest}))
        return 0
    print(json.dumps({'mode': args.mode, 'out': args.out.name, 'sha256': digest, 'bytes': len(data),
                      'products': len(record['products']),
                      'companions_pending': sum(1 for p in record['products'] if p['distribution'].get('pending')),
                      'assets_bound': len(record['assets']), 'dispositions': record['successor_dispositions']['claims'],
                      'refs': len(record['refs'])}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
