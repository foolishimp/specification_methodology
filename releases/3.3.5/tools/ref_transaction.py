#!/usr/bin/env python3
"""Prepare, check and atomically publish a release's complete ref set.

Staged successor of package C's ref_transaction.py (public/release-tools/tools/), proposed and unaccepted, for any
release folder (`--release <version>`) whose identity release_basis.release_identity derives from COHORT_INPUTS.json
as the carrier commits it: an RC of a new line (package C's ref set, unchanged) or a stable-v1 cut (RELEASE.md,
Stable cuts and Immutable stable publication). Git is read and written through release_git.Repository, the remote
through release_git.Transport. Every decision below is a pure function of data: the selection, the remote listing,
the plan, the files, and `observe(repository, plan)`, one observation of the local refs, objects, raw tag bytes and
trees. Only prepare's writes and publish's push act; nothing else does.

The ref set, per Product namespace <ns> (each Product its own tags; a tag stands for one Product only):
  RC      refs/tags/<ns>/v<version> (immutable), refs/tags/<ns>/v<line> (selector), refs/heads/rc/<ns>/<line>,
          refs/heads/release/<ns>/<line>; and refs/heads/main, the carrier.
  stable  refs/tags/<ns>/v<version> (immutable, create-only), refs/heads/release/<ns>/<version> only when the
          selection says release_branch true; and refs/heads/main. No selector, no RC branch, no ordinal.
The native Product's tag targets the native commit (commit role native-A); every other Product's tag targets the
carrier (source-B). Each tag object is checked whole (release_basis.check_tag): its object name, `type commit`, the
planned commit, its own tag name, and the profile lines: exactly one `STDO-Release-Profile: stable-v1` for stable,
none for RC.

  prepare  reads the remote refs and the qualification record that qualification_record.py writes; refuses when
           that record is not of its kind or release, its status is not qualified-for-declared-prepublication-claims,
           it lacks the native, carrier or remote main commit, its subjects differ from --native and --carrier, it
           names no qualified file or one has changed, the remote main is absent or differs from the record's, or the
           carrier does not descend from it. RC: refuses when any Product already has an RC of this line at this
           ordinal or higher, or a selector or branch of the new line names anything but a lower RC of the line.
           Stable: refuses unless the line is fresh (release_basis.fresh_line). Both: refuses when a predecessor cut
           tag is missing or peels elsewhere, when a stable predecessor tag object differs,
           when a protected RC selector or branch does not name its cut,
           or when an earlier published cut is missing. Every refusal comes before any local ref changes. It checks
           the existing local native cut tag whole, creates each other tag object and checks it whole, then creates
           every local ref in one update-ref transaction, and writes the plan, which must not exist.
  check    re-runs the local and remote checks over the written plan.
  publish  checks, makes the publication checks, checks the tool provenance, then pushes the complete set in one
           `git push --atomic --porcelain`, and reads the remote back.

The publication checks, before any push, are package C's: --assets and --expected-assets equal what
expected_assets.py final derives; the cohort record is byte for byte what cohort_record.py final derives from the
bound inputs; the qualification record is one the plan binds; the running tools are the carrier's
releases/<version>/tools/. For a stable release every record also carries the stable release identity.

The push, outcomes (0 published, 2 refused, 3 rejected, 4 uncertain, 5 published with a concurrent change) and the
result file are package C's, unchanged; see push_arguments and classify. No traceback is printed for a refusal.
"""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import sys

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
CARRIER = rb.CARRIER
NATIVE = rb.NATIVE
QUALIFICATION_KIND = 'stdo.prepublication-qualified-subjects/1'
PASSED = 'qualified-for-declared-prepublication-claims'
EXPECTED_ASSETS_KIND = 'stdo.expected-public-assets/1'
PLAN_KIND = 'stdo.atomic-ref-transaction/1'
ROLES = ('native-A', 'source-B')
PUBLISHED, REFUSED, REJECTED, UNCERTAIN, CONCURRENT = 0, 2, 3, 4, 5
STATUS = {PUBLISHED: 'published', REJECTED: 'rejected', UNCERTAIN: 'uncertain',
          CONCURRENT: 'published-with-concurrent-change'}
WAS_PUBLISHED = {PUBLISHED: True, REJECTED: False, UNCERTAIN: None, CONCURRENT: True}


class Refused(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Refused(reason)


def destinations(identity, namespace):
    return identity.destinations(namespace)


# line conditions -------------------------------------------------------------------------------------------------
def rc_pattern(namespace, line):
    return re.compile(r'^refs/tags/' + re.escape(namespace) + r'/v' + re.escape(line) + r'-rc\.(\d+)$')


def no_published_successor(remote, identity):
    """RC: no Product has an RC of this line at this ordinal or higher."""
    for namespace in identity.namespaces:
        pattern = rc_pattern(namespace, identity.line)
        require(not any((m := pattern.match(ref)) and int(m[1]) >= identity.ordinal for ref in remote),
                f'RC{identity.ordinal} or higher already published: {namespace}')


def line_state(remote, identity, namespace):
    """RC: the new line's selector and branches are absent or name the same lower RC of this line."""
    refs = destinations(identity, namespace)
    pattern = rc_pattern(namespace, identity.line)
    target = None
    if remote.get(refs['selector']) is not None:
        lower = [remote.get(ref + '^{}') for ref in remote
                 if (m := pattern.match(ref)) and int(m[1]) < identity.ordinal]
        target = remote.get(refs['selector'] + '^{}')
        require(target is not None and target in lower, 'Selector does not name a lower RC of the line: '
                + refs['selector'])
    for kind in ['rc', 'release']:
        value = remote.get(refs[kind])
        require(value is None or value == target, 'Branch does not align with the selector: ' + refs[kind])


def line_conditions(remote, identity, prepare=False):
    """The remote's line before a publication: package C's RC rules (line_state at prepare only, as there), or the
    stable fresh line."""
    if identity.kind == 'stable':
        try:
            rb.fresh_line(remote, identity)
        except rb.BasisRefusal as refusal:
            raise Refused(str(refusal))
        return
    no_published_successor(remote, identity)
    if prepare:
        for namespace in identity.namespaces:
            line_state(remote, identity, namespace)


# the predecessor -------------------------------------------------------------------------------------------------
def predecessor_refs(identity, namespace):
    """Protect each immutable cut. Retain the selector and branches of the last RC line.

    With a stable predecessor the first earlier RC is the previously protected RC line.
    The stable predecessor itself has no selector and has no selected branch.
    """
    refs = {'cut': f'refs/tags/{namespace}/v{identity.predecessor}'}
    rc_line = identity.predecessor_line if rb.RC.fullmatch(identity.predecessor) else None
    for index, earlier in enumerate(identity.earlier):
        refs[f'earlier-{index}'] = f'refs/tags/{namespace}/v{earlier}'
        if rc_line is None and rb.RC.fullmatch(earlier):
            rc_line = rb.RC.fullmatch(earlier)['line']
    if rc_line:
        refs.update({'selector': f'refs/tags/{namespace}/v{rc_line}',
                     'rc': f'refs/heads/rc/{namespace}/{rc_line}',
                     'release': f'refs/heads/release/{namespace}/{rc_line}'})
    return refs


def protected_names(identity):
    return {ref + suffix for n in identity.namespaces for ref in predecessor_refs(identity, n).values()
            for suffix in (['', '^{}'] if ref.startswith('refs/tags/') else [''])}


def predecessor_graph(selection, identity, remote):
    protected = {}
    for product in selection['products']:
        namespace = product['namespace']
        commit = selection['native_predecessor'] if product['commit_role'] == 'native-A' \
            else selection['source_predecessor']
        refs = predecessor_refs(identity, namespace)
        require(remote.get(refs['cut']) and remote.get(refs['cut'] + '^{}') == commit,
                'Predecessor immutable identity differs: ' + namespace)
        stable = rb.STABLE.fullmatch(identity.predecessor)
        if stable:
            require(remote[refs['cut']] == selection['predecessor_tag_objects'][namespace],
                    'Stable predecessor tag object differs: ' + namespace)
        if 'selector' in refs:
            last_rc = next((v for v in identity.earlier if rb.RC.fullmatch(v)), None)
            rc_cut = f'refs/tags/{namespace}/v{last_rc}' if stable else refs['cut']
            rc_commit = remote.get(rc_cut + '^{}')
            require(rc_commit and remote.get(refs['selector']) and remote.get(refs['selector'] + '^{}') == rc_commit
                    and all(remote.get(refs[kind]) == rc_commit for kind in ['rc', 'release']),
                    'Protected RC line does not name its cut: ' + namespace)
        for key, ref in refs.items():
            if key.startswith('earlier-'):
                require(remote.get(ref) and remote.get(ref + '^{}'), 'Earlier published cut missing: ' + ref)
        for ref in refs.values():
            protected[ref] = remote[ref]
            if ref.startswith('refs/tags/'):
                protected[ref + '^{}'] = remote[ref + '^{}']
    return protected


# the plan, as data -----------------------------------------------------------------------------------------------
def product_commit(product, native, carrier):
    role = product.get('commit_role')
    require(role in ROLES, f'{product.get("namespace")}: commit role {role!r} is not one of {ROLES}')
    require((role == 'native-A') == (product.get('namespace') == NATIVE),
            f'{product.get("namespace")}: only {NATIVE} has the commit role native-A')
    return native if role == 'native-A' else carrier


def tag_requests(selection, identity, native, carrier, trees):
    """Every tag object prepare creates (all planned tags but the native cut, which exists already): its ref, tag
    name, target commit and message."""
    out = []
    for product in selection['products']:
        namespace = product['namespace']
        commit = product_commit(product, native, carrier)
        refs = destinations(identity, namespace)
        for kind in identity.tag_kinds():
            if namespace == NATIVE and kind == 'cut':
                continue
            out.append({'ref': refs[kind], 'name': refs[kind][len('refs/tags/'):], 'commit': commit,
                        'message': identity.companion_annotation(namespace, product['root'], trees[namespace], native,
                                                                 selection['release_profile'])})
    return out


def planned_rows(selection, identity, remote, carrier, native, trees, objects):
    """(products, rows, update-ref lines) of the plan, from the trees of each Product and the object of every
    planned tag (a dict, ref to object name)."""
    rows = [{'destination': CARRIER, 'source': carrier, 'object': carrier, 'commit': carrier,
             'immutable': False, 'expected_remote': remote[CARRIER]}]
    products, updates = [], []
    for product in selection['products']:
        namespace = product['namespace']
        commit = product_commit(product, native, carrier)
        tree = trees.get(namespace)
        require(tree is not None, f'{product["root"]} is not a tree at {commit}')
        products.append({'namespace': namespace, 'root': product['root'], 'definition_id': product['definition_id'],
                         'commit_role': product['commit_role'], 'commit': commit, 'subtree_tree': tree})
        refs = destinations(identity, namespace)
        for kind in identity.tag_kinds():
            ref, immutable = refs[kind], kind == 'cut'
            previous = remote.get(ref, '')
            obj = objects.get(ref)
            require(rg.is_object_name(obj), f'no tag object for {ref}')
            if namespace == NATIVE and kind == 'cut':
                updates.append(f'verify {ref} {obj}')
            else:
                updates.append(f'create {ref} {obj}' if immutable or not previous else f'update {ref} {obj} {previous}')
            rows.append({'destination': ref, 'source': ref, 'object': obj, 'commit': commit,
                         'immutable': immutable, 'expected_remote': previous})
        for kind in identity.branch_kinds():
            ref = refs[kind]
            previous = remote.get(ref, '')
            updates.append(f'create {ref} {commit}' if not previous else f'update {ref} {commit} {previous}')
            rows.append({'destination': ref, 'source': ref, 'object': commit, 'commit': commit,
                         'immutable': False, 'expected_remote': previous})
    return products, rows, updates


def assemble_plan(identity, carrier, products, rows, protected, qualified_files):
    plan = {'kind': PLAN_KIND, 'version': identity.version, 'carrier': carrier, 'products': products,
            'refs': rows, 'protected_predecessor_refs': protected, 'qualified_files': qualified_files}
    if identity.record_binding() is not None:
        plan['release_identity'] = identity.record_binding()
    return plan


# the check, on data ------------------------------------------------------------------------------------------------
def observe(repository, plan):
    """One read of everything check decides on: each planned ref and source, each object's kind, peel and (for a
    tag) raw bytes, and each Product's tree. The only git reads of check."""
    refs, objects, trees = {}, {}, {}
    for row in plan.get('refs', []):
        for ref in (row.get('destination'), row.get('source')):
            if isinstance(ref, str) and ref.startswith('refs/'):
                refs[ref] = repository.resolve(ref)
    for oid in {v for v in refs.values() if v} | {r.get('object') for r in plan.get('refs', [])
                                                  if rg.is_object_name(r.get('object'))}:
        kind = repository.object_type(oid)
        objects[oid] = {'type': kind, 'peel': repository.peel(oid),
                        'raw': repository.tag_raw(oid) if kind == 'tag' else None}
    for product in plan.get('products', []):
        trees[f'{product.get("commit")}:{product.get("root")}'] = repository.tree(product.get('commit'),
                                                                                 product.get('root'))
    return {'refs': refs, 'objects': objects, 'trees': trees}


def check(plan, observed, remote, identity):
    namespaces = identity.namespaces
    expected_count = identity.ref_count()
    require(isinstance(plan, dict) and plan.get('kind') == PLAN_KIND and plan.get('version') == identity.version
            and len(plan.get('refs', [])) == expected_count, 'Wrong kind, version or incomplete ref graph')
    try:
        identity.check_binding(plan, 'the ref plan')
    except rb.BasisRefusal as refusal:
        raise Refused(str(refusal))
    destinations_planned = [r['destination'] for r in plan['refs']]
    require(len(set(destinations_planned)) == expected_count, 'Duplicate destination')
    require(len({d.lower() for d in destinations_planned}) == expected_count,
            'Two destinations differ only in letter case')
    products = {p['namespace']: p for p in plan['products']}
    require(list(products) == namespaces, 'Wrong Product membership')
    line_conditions(remote, identity)
    expected_protected = protected_names(identity)
    require(set(plan['protected_predecessor_refs']) == expected_protected, 'Incomplete predecessor preservation graph')
    require(not expected_protected & set(destinations_planned), 'A destination is a protected ref')
    for ref, obj in plan['protected_predecessor_refs'].items():
        require(remote.get(ref) == obj, 'Predecessor immutable ref changed: ' + ref)
    expected = {CARRIER}
    carrier_row = next((r for r in plan['refs'] if r['destination'] == CARRIER), None)
    require(carrier_row is not None and carrier_row['commit'] == plan['carrier'] and carrier_row['object'] ==
            plan['carrier'] and not carrier_row['immutable'], 'Wrong carrier target')
    local_refs, objects, trees = observed['refs'], observed['objects'], observed['trees']
    for namespace, product in products.items():
        commit = product['commit']
        require(trees.get(f'{commit}:{product["root"]}') == product['subtree_tree'], 'Changed Product tree: '
                + namespace)
        require(product.get('commit_role') in ROLES and (product['commit_role'] == 'native-A') == (namespace == NATIVE),
                'Wrong commit role: ' + namespace)
        for kind, destination in destinations(identity, namespace).items():
            expected.add(destination)
            row = next((r for r in plan['refs'] if r['destination'] == destination), None)
            local = local_refs.get(destination)
            require(row is not None and row['commit'] == commit and (objects.get(local) or {}).get('peel') == commit,
                    'Wrong Product target: ' + destination)
            if destination.startswith('refs/tags/'):
                require((objects.get(local) or {}).get('type') == 'tag', 'Unannotated tag: ' + destination)
                try:
                    rb.check_tag(objects[local].get('raw'), local, destination[len('refs/tags/'):], commit, identity)
                except rb.BasisRefusal as refusal:
                    raise Refused(str(refusal))
            require(row['immutable'] == (kind == 'cut'), 'Wrong mutability: ' + destination)
    require(expected == set(destinations_planned), 'Unexpected ref')
    for row in plan['refs']:
        require(local_refs.get(row['source']) == row['object'] if row['source'].startswith('refs/')
                else row['source'] == row['object'], 'Changed local object: ' + row['destination'])
        require(remote.get(row['destination'], '') == row['expected_remote'], 'Changed remote object: '
                + row['destination'])
        require(not (row['immutable'] and row['expected_remote']), 'Immutable tag already exists remotely')
    for item in plan['qualified_files']:
        path = Path(item['path'])
        require(path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == item['sha256'],
                'Changed qualification input: ' + path.name)


def qualified_subjects(repository, qualification, carrier, native, remote, identity):
    """The qualification record prepare reads. Its kind, release and release identity come first, so a record of
    another release or profile refuses before its status is read."""
    require(isinstance(qualification, dict) and qualification.get('kind') == QUALIFICATION_KIND,
            'Qualification record is not of kind ' + QUALIFICATION_KIND)
    require(qualification.get('version') == identity.version,
            f'Qualification record is of release {qualification.get("version")!r}, not {identity.version}')
    try:
        identity.check_binding(qualification, 'the qualification record')
    except rb.BasisRefusal as refusal:
        raise Refused(str(refusal))
    require(qualification.get('status') == PASSED,
            f'Incomplete qualification: status {qualification.get("status")!r}, not {PASSED!r}')
    for field in ['native', 'carrier', 'expected_remote_main']:
        require(rg.is_object_name(qualification.get(field)), f'Qualification record names no {field} commit')
    require(qualification['carrier'] == carrier and qualification['native'] == native, 'Qualification subjects differ')
    files = qualification.get('qualified_files')
    require(isinstance(files, list) and files, 'Qualification record names no qualified files')
    for item in files:
        path = Path(str(item.get('path'))) if isinstance(item, dict) else None
        require(path is not None and path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()
                == item.get('sha256'), 'Changed qualification input: ' + str(item))
    require(CARRIER in remote, 'Remote main absent')
    require(remote[CARRIER] == qualification['expected_remote_main'], 'Remote main changed')
    require(repository.is_ancestor(remote[CARRIER], carrier), 'Carrier does not descend from the remote main')


def publication_inputs(repository, args, plan, plan_raw, identity):
    """The publication checks; a summary for the result, or a Refused."""
    cr, ea = _sibling('cohort_record'), _sibling('expected_assets')
    given = [args.assets, args.expected_assets, args.native_record, args.installs, args.qualification,
             args.expected_remote, args.decision, args.dispositions_commit, args.dispositions_path]
    require(all(g is not None for g in given),
            'Publication needs the asset directory, the expected-asset list and every input of the final cohort '
            'record: --assets, --expected-assets, --native-record, --installs, --qualification, --expected-remote, '
            '--decision, --dispositions-commit, --dispositions-path')
    selection, _, carrier_identity = rb.committed_selection(repository, plan['carrier'], args.release)
    require(carrier_identity.version == identity.version and carrier_identity.kind == identity.kind,
            'The carrier selects another release')
    try:
        rows = ea.derive(selection, identity, args.assets, True)
    except rb.BasisRefusal as refusal:
        raise Refused(f'Asset inventory refused (expected_assets.py final): {refusal}')
    try:
        expected = json.loads(Path(args.expected_assets).read_bytes())
    except ValueError:
        raise Refused('The expected-asset list is not JSON')
    require(isinstance(expected, dict) and expected.get('kind') == EXPECTED_ASSETS_KIND
            and expected.get('version') == identity.version,
            f'The expected-asset list is not of kind {EXPECTED_ASSETS_KIND} for {identity.version}')
    if expected.get('assets') != rows:
        listed = expected.get('assets') if isinstance(expected.get('assets'), list) else []
        differing = [r['name'] for r in rows if r not in listed] + [r.get('name') for r in listed
                                                                    if isinstance(r, dict) and r not in rows]
        raise Refused('The expected-asset list differs from the rows expected_assets.py final derives from the asset '
                      'files: ' + ', '.join(sorted({str(n) for n in differing})))
    qualification_raw = Path(args.qualification).read_bytes()
    require(hashlib.sha256(qualification_raw).hexdigest() in [q.get('sha256') for q in plan['qualified_files']],
            'The qualification record is not one the plan binds among its qualified files')
    record_raw = (Path(args.assets) / identity.cohort).read_bytes()
    inputs = cr.Inputs(args.release, args.repository, args.native_record, args.assets, args.installs, args.qualification,
                       args.plan, None, args.dispositions_commit, args.dispositions_path, args.expected_remote,
                       args.decision)
    try:
        derived = cr.final_bytes(inputs, repository)
    except rb.BasisRefusal as refusal:
        raise Refused(f'The final cohort record does not derive from the bound inputs: {refusal}')
    require(derived == record_raw, f'{identity.cohort} is not the record cohort_record.py final derives from the bound '
                                   f'inputs (SHA-256 {rb.sha(record_raw)}, derived {rb.sha(derived)})')
    record = json.loads(record_raw)
    require(record['refs'] == plan['refs'] and record['protected_predecessor_refs'] == plan['protected_predecessor_refs'],
            'The cohort record binds another ref graph than the plan')
    require(record.get('release_identity') == plan.get('release_identity'),
            'The cohort record binds another release identity than the plan')
    decision = record['publication_contract']['decision_record']
    return {'cohort_record_sha256': rb.sha(record_raw), 'decided_by': decision['decided_by'],
            'decided_by_standing': cr.AUTHORSHIP, 'decision_sha256': record['publication_contract']['decision_sha256'],
            'expected_assets_sha256': rb.sha(Path(args.expected_assets).read_bytes()), 'assets': len(rows),
            'payload_bound_by_decision': len(decision['payload_sha256'])}


# the effects: prepare's local writes and the push ------------------------------------------------------------------
def prepare(repository, args, remote):
    require(args.carrier and args.native and args.qualification, 'prepare needs --carrier, --native and '
                                                                 '--qualification')
    selection, _, identity = rb.committed_selection(repository, args.carrier, args.release)
    qualification = json.loads(Path(args.qualification).read_bytes())
    qualified_subjects(repository, qualification, args.carrier, args.native, remote, identity)
    line_conditions(remote, identity, prepare=True)
    protected = predecessor_graph(selection, identity, remote)
    trees = {p['namespace']: repository.tree(product_commit(p, args.native, args.carrier), p['root'])
             for p in selection['products']}
    native_obj = repository.resolve(identity.native_tag)
    require(repository.object_type(native_obj) == 'tag' and repository.peel(native_obj) == args.native,
            'Native local cut differs')
    try:
        rb.check_tag(repository.tag_raw(native_obj), native_obj, identity.native_tag[len('refs/tags/'):], args.native,
                     identity)
        objects = {identity.native_tag: native_obj}
        for request in tag_requests(selection, identity, args.native, args.carrier, trees):
            body = rb.tag_body(request['name'], request['commit'], repository.ident(), request['message'])
            oid = repository.make_tag(body.decode())
            rb.check_tag(repository.tag_raw(oid), oid, request['name'], request['commit'], identity)
            objects[request['ref']] = oid
    except rb.BasisRefusal as refusal:
        raise Refused(str(refusal))
    products, rows, updates = planned_rows(selection, identity, remote, args.carrier, args.native, trees, objects)
    repository.update_refs(updates)
    plan = assemble_plan(identity, args.carrier, products, rows, protected,
                         qualification['qualified_files'] +
                         [{'path': str(Path(args.qualification).resolve()),
                           'sha256': hashlib.sha256(Path(args.qualification).read_bytes()).hexdigest()}])
    rb.write_new(args.plan, rg.dump(plan).encode())
    return identity


def push_arguments(plan):
    """(refspecs, leases): each destination as its planned object with its expected remote as lease; each protected
    ref (no peel line) as its own value with that value as lease, which never moves it."""
    refspecs = [r['object'] + ':' + r['destination'] for r in plan['refs']]
    leases = [(r['destination'], r['expected_remote']) for r in plan['refs']]
    for ref, value in sorted(plan['protected_predecessor_refs'].items()):
        if ref.endswith('^{}'):
            continue
        require(rg.is_object_name(value), f'Protected ref {ref} has no object to lease')
        refspecs.append(value + ':' + ref)
        leases.append((ref, value))
    pushed = {spec.split(':', 1)[1]: spec.split(':', 1)[0] for spec in refspecs}
    for ref, value in leases:
        if ref in plan['protected_predecessor_refs']:
            require(pushed[ref] == value, f'Protected ref {ref} would move')
    return refspecs, leases


def follows_main(name, before, after):
    """Whether a listing line is the remote's HEAD naming main's value before and after the push. `git ls-remote`
    lists HEAD with the value of the branch it points to, so a HEAD that equals main on both sides moved with main,
    the carrier, and is no other ref's change. A HEAD that names another value on either side is still a change.
    (T-013 Grant B: the published 3.3.1-rc.1 listings show HEAD following main.)"""
    return name == 'HEAD' and before.get('HEAD') == before.get(CARRIER) and after.get('HEAD') == after.get(CARRIER)


def classify(plan, before, after, push_exit):
    """(outcome, detail) of a push attempt from the pre-push listing, the readback (None when it failed) and git's
    exit code (None when git did not run to completion)."""
    if after is None:
        return UNCERTAIN, {'push_exit': push_exit, 'destinations_at_plan': None, 'destinations': len(plan['refs']),
                           'destinations_elsewhere': None, 'protected_changed': None, 'other_refs_changed': None,
                           'reason': 'the remote could not be read back after the push'}
    rows = {r['destination']: r for r in plan['refs']}

    def at_plan(r):
        d = r['destination']
        return after.get(d) == r['object'] and (not d.startswith('refs/tags/') or after.get(d + '^{}') == r['commit'])

    changing = [d for d, r in rows.items() if r['object'] != r['expected_remote']]
    planned = [d for d, r in rows.items() if at_plan(r)]
    unplanned = sorted(d for d, r in rows.items() if not at_plan(r) and after.get(d, '') != r['expected_remote'])
    names = set(before) | set(after)
    others = sorted(n for n in names if n not in rows and n.removesuffix('^{}') not in rows
                    and before.get(n) != after.get(n) and not follows_main(n, before, after))
    protected = sorted(ref for ref, obj in plan['protected_predecessor_refs'].items() if after.get(ref) != obj)
    detail = {'push_exit': push_exit, 'destinations_at_plan': len(planned), 'destinations': len(rows),
              'destinations_elsewhere': unplanned, 'protected_changed': protected, 'other_refs_changed': others}
    if len(planned) == len(rows):
        if protected or others:
            return CONCURRENT, {**detail, 'reason': 'published; a protected or other ref changed during the push'}
        return PUBLISHED, {**detail, 'reason': 'published' + ('' if push_exit == 0 else
                                                              '; git reported a failure, the readback shows the '
                                                              'publication')}
    if push_exit not in (0, None) and not any(d in planned for d in changing):
        return REJECTED, {**detail, 'reason': 'the atomic push was rejected; no destination holds its planned object'}
    return UNCERTAIN, {**detail, 'reason': 'the readback shows ' + (
        'no planned object after a push git reported as done' if push_exit == 0 and not planned
        else f'{len(planned)} of {len(rows)} destinations at their planned objects')}


def publish(repository, transport, args, plan, before):
    refspecs, leases = push_arguments(plan)
    try:
        pushed = transport.push(refspecs, leases)
    except Exception as error:  # the transport failed mid-push: the remote state is read, not assumed
        pushed = {'exit': None, 'stdout': '', 'stderr': f'{type(error).__name__}: {error}', 'argv': None}
    try:
        after = transport.listing()
    except Exception:
        after = None
    outcome, detail = classify(plan, before, after, pushed.get('exit'))
    return outcome, {'push': {'argv': pushed.get('argv'), 'exit': pushed.get('exit'),
                              'porcelain': rg.porcelain_rows(pushed.get('stdout') or ''),
                              'stderr': pushed.get('stderr')},
                     'outcome': STATUS[outcome], 'published': WAS_PUBLISHED[outcome], **detail,
                     'refspecs': len(refspecs), 'leases': len(leases)}


def parser():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('mode', choices=['prepare', 'check', 'publish'])
    p.add_argument('--release', required=True)
    p.add_argument('--repository', type=Path, required=True)
    p.add_argument('--plan', type=Path, required=True)
    p.add_argument('--carrier')
    p.add_argument('--native')
    p.add_argument('--qualification', type=Path)
    p.add_argument('--assets', type=Path)
    p.add_argument('--expected-assets', type=Path)
    p.add_argument('--native-record', dest='native_record', type=Path)
    p.add_argument('--installs', type=Path)
    p.add_argument('--expected-remote', type=Path)
    p.add_argument('--decision', type=Path)
    p.add_argument('--dispositions-commit')
    p.add_argument('--dispositions-path')
    p.add_argument('--result', type=Path, required=True)
    return p


def main(argv=None, repository=None, transport=None):
    args = parser().parse_args(argv)
    try:
        code, line = run(args, repository, transport)
    except (Refused, rb.BasisRefusal, rg.GitRefusal, KeyError, TypeError, AttributeError, ValueError, OSError) as error:
        reason = 'Missing field ' + str(error) if isinstance(error, KeyError) else str(error)
        print(json.dumps({'status': 'refused', 'mode': args.mode, 'published': False, 'reason': reason}),
              file=sys.stderr)
        return REFUSED
    print(json.dumps(line), file=sys.stdout if code == PUBLISHED else sys.stderr)
    return code


def run(args, repository=None, transport=None):
    """(exit code, summary line)."""
    publication_given = any(v is not None for v in [args.assets, args.expected_assets, args.native_record,
                                                    args.installs, args.expected_remote, args.decision,
                                                    args.dispositions_commit, args.dispositions_path])
    require(not (args.mode == 'prepare' and publication_given),
            'prepare takes no publication input: the final cohort record needs the plan')
    require(not args.result.exists() and not args.result.is_symlink(), f'Result exists: {args.result.name}')
    require(args.mode != 'prepare' or not args.plan.exists(), f'Plan exists: {args.plan.name}')
    rb.release_name(args.release)
    repository = repository or rg.Repository(args.repository)
    transport = transport or rg.Transport(args.repository)
    remote = transport.listing()
    if args.mode == 'prepare':
        prepare(repository, args, remote)
    plan_raw = Path(args.plan).read_bytes()
    plan = json.loads(plan_raw)
    require(isinstance(plan, dict) and rg.is_object_name(plan.get('carrier')), 'The plan names no carrier commit')
    _, _, identity = rb.committed_selection(repository, plan['carrier'], args.release)
    check(plan, observe(repository, plan), remote, identity)
    result = {'mode': args.mode, 'release': identity.version, 'local_graph_valid': True,
              'remote_expectations_match': True, 'plan_sha256': rb.sha(plan_raw), 'refs': len(plan['refs'])}
    if identity.record_binding() is not None:
        result['release_identity'] = identity.record_binding()
    if args.mode == 'publish' or publication_given:
        result['publication_inputs'] = publication_inputs(repository, args, plan, plan_raw, identity)
    if args.mode != 'publish':
        rb.write_new(args.result, rg.dump(result).encode())
        return PUBLISHED, {k: v for k, v in result.items()}
    result['tool_provenance'] = rb.tool_provenance(repository, plan['carrier'], args.release, HERE)
    return attempt_publication(repository, transport, args, plan, remote, result)


def attempt_publication(repository, transport, args, plan, before, result):
    """The push and its classified outcome. From here on no exception is reported as a refusal: whatever fails
    after the push starts, the outcome comes from the readback."""
    try:
        outcome, attempt = publish(repository, transport, args, plan, before)
    except Exception as error:
        outcome, attempt = UNCERTAIN, {'outcome': STATUS[UNCERTAIN], 'published': None,
                                       'reason': f'the publication step failed: {type(error).__name__}: {error}',
                                       'destinations_at_plan': None, 'protected_changed': None,
                                       'other_refs_changed': None}
    result.update(attempt)
    try:
        rb.write_new(args.result, rg.dump(result).encode())
        written = args.result.name
    except Exception as error:
        written = None
        attempt['reason'] += f'; the result file was not written: {error}'
    summary = {'status': STATUS[outcome], 'published': WAS_PUBLISHED[outcome], 'reason': attempt.get('reason'),
               'result': written, **{k: attempt.get(k) for k in ['destinations_at_plan', 'protected_changed',
                                                                 'other_refs_changed']}}
    return outcome, summary


if __name__ == '__main__':
    sys.exit(main())
