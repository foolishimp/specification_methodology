#!/usr/bin/env python3
"""Prepare, check and atomically publish the complete 3.3.1-rc.1 ref set of the three-Product cohort.

Carried from releases/3.3.0-rc.31/tools/ref_transaction.py for RELEASE section 7, Two-commit construction
and one publication transaction, steps 6 to 8, and section 3, Immutable RC publication and Monotonic
version-line advancement. The Products are the ones COHORT_INPUTS.json selects (the native method, Purpose
Context and STDO Skills); 3.3.1 is a new version line, so its selectors and RC and release branches are absent
remotely or name a lower RC of the same line. The protected predecessor refs are, for each Product, the exact
predecessor's immutable cut tag (v3.3.0-rc.31) and its peel, the predecessor line's selector (v3.3.0) and its
peel and its RC and release branches, and the earlier published cut's tag (v3.1.0-rc.3) and its peel: 24 refs.
prepare refuses unless the predecessor cut peels to the commit COHORT_INPUTS.json names for the Product's commit
role, the predecessor line's selector and branches name that commit, and the earlier cut exists; check refuses
unless the protected set is exactly those refs, none is a destination, and each holds the value prepare read.
The plan records the carrier commit for the cohort record.

  prepare  reads the remote refs (git ls-remote origin) and the qualification record that
           qualification_record.py writes; refuses when that record is not of its kind, its status is not
           qualified-for-declared-prepublication-claims, it lacks the native, carrier or remote main commit,
           its subjects differ from --native and --carrier, it names no qualified file or one has changed,
           the remote main is absent or differs from the record's, or the carrier does not descend from it;
           refuses when any Product already has an RC of
           this line at this ordinal or higher, when a predecessor cut tag is missing or peels elsewhere,
           or when a selector or branch of the new line names anything but a lower RC of the line; every
           refusal comes before any local ref changes. It then creates locally, in one update-ref
           transaction, every child cut tag and selector (annotated), and every RC and release branch,
           and writes the plan. The native cut tag already exists locally (native_cut.py) and is verified.
  check    re-runs the local and remote checks over the written plan: every annotated tag object and
           peel, every target commit and Product tree, the exact ref set, the bound remote object or
           absence of every destination, and the qualified files. Given --assets and
           --expected-assets, it also makes the publication checks below.
  publish  checks, makes the publication checks, then pushes the complete set in one `git push --atomic`
           with a per-ref lease (absence for every immutable tag); there is no sequential fallback. Each
           refspec is the planned object and its destination, not a local ref name, so a local ref that moves
           after the checks changes nothing that is pushed, and each tag arrives as its planned tag object. It
           then reads the remote back and refuses on any ref, peel or protected predecessor that differs.

The order of publication: prepare; check; the remote refs fetched before the push; the Product owner's
publication decision; cohort_record.py final, which writes the final cohort record into the asset directory;
expected_assets.py final, which writes the complete asset list; then publish. The publication checks refuse,
before any push, unless --assets names the directory of every selected asset and --expected-assets the list
expected_assets.py final wrote: the list's rows must equal the rows expected_assets.py derives in its final mode
from the files (every asset present with its size and SHA-256, and the cohort record the final record that binds
the same bytes of the other assets). The cohort record must carry the publication decision
(publication_contract.decision_record: decision publish, decided_by, who is the contract's authority), and agree
with the plan: the decision's and the record's native commit are the plan's native commit, the record's refs and
protected predecessor refs are the plan's and its carrier row targets the plan's carrier, the decision's and the
record's manifest digest are the manifest asset's, and the decision's ref-plan digest is the plan file's. The
record's successor_dispositions is read again from the repository with cohort_record.py's committed_dispositions:
it must name a full commit, an ancestor of the plan's carrier, and a relative repository path whose blob at that
commit has the SHA-256 it names, and the decision's dispositions_sha256 and accepts_dispositions_sha256 must be
that SHA-256.

Every git call of this tool runs as `git --no-replace-objects`, so a replace ref (git replace, including
--graft) changes no ancestry it decides and no object it reads.

The commit role native-A targets the native commit; source-B targets the carrier commit B. A refusal prints
one JSON line {"status": "refused", ...} to stderr and exits 2; it prints no traceback.
"""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import subprocess
import sys

VERSION = '3.3.1-rc.1'
LINE = '3.3.1'
ORDINAL = 1
PREDECESSOR = '3.3.0-rc.31'
PREDECESSOR_LINE = '3.3.0'
EARLIER = '3.1.0-rc.3'
CARRIER = 'refs/heads/main'
QUALIFICATION_KIND = 'stdo.prepublication-qualified-subjects/1'
PASSED = 'qualified-for-declared-prepublication-claims'
DECISION_KIND = 'stdo.publication-decision/1'
EXPECTED_ASSETS_KIND = 'stdo.expected-public-assets/1'
NATIVE = 'specification_methodology'
HERE = Path(__file__).resolve().parent
GIT = ['git', '--no-replace-objects']  # replace refs change no ancestry and no object these calls read


def sibling(name):
    """A tool of this directory, loaded by its path (python3 -I puts no script directory on sys.path)."""
    spec = importlib.util.spec_from_file_location(name, HERE / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def git(root, *args):
    return subprocess.check_output([*GIT, '-C', str(root), *args], text=True).strip()


def remote_refs(root):
    return {line.split('\t')[1]: line.split('\t')[0]
            for line in git(root, 'ls-remote', 'origin').splitlines()}


def write(path, value):
    path.write_text(json.dumps(value, indent=2) + '\n')


def names(inputs):
    namespaces = [p['namespace'] for p in inputs['products']]
    if len(set(namespaces)) != len(namespaces) or namespaces[:1] != ['specification_methodology']:
        raise ValueError('Wrong Product population')
    return namespaces


def destinations(namespace):
    return {'cut': f'refs/tags/{namespace}/v{VERSION}', 'selector': f'refs/tags/{namespace}/v{LINE}',
            'rc': f'refs/heads/rc/{namespace}/{LINE}', 'release': f'refs/heads/release/{namespace}/{LINE}'}


def no_published_successor(remote, namespaces):
    for namespace in namespaces:
        pattern = re.compile(r'^refs/tags/' + re.escape(namespace) + r'/v' + re.escape(LINE) + r'-rc\.(\d+)$')
        if any((match := pattern.match(ref)) and int(match[1]) >= ORDINAL for ref in remote):
            raise ValueError(f'RC{ORDINAL} or higher already published: ' + namespace)


def line_state(remote, namespace):
    """The new line's selector and branches are absent or name the same lower RC of this line."""
    refs = destinations(namespace)
    selector = remote.get(refs['selector'])
    if selector is None:
        target = None
    else:
        lower = [remote.get(ref + '^{}') for ref in remote
                 if re.match(r'^refs/tags/' + re.escape(namespace) + r'/v' + re.escape(LINE) + r'-rc\.(\d+)$', ref)
                 and int(ref.rsplit('.', 1)[1]) < ORDINAL]
        target = remote.get(refs['selector'] + '^{}')
        if target is None or target not in lower:
            raise ValueError('Selector does not name a lower RC of the line: ' + refs['selector'])
    for kind in ['rc', 'release']:
        value = remote.get(refs[kind])
        if value is not None and value != target:
            raise ValueError('Branch does not align with the selector: ' + refs[kind])


def predecessor_refs(namespace):
    """The refs of one Product that this publication keeps as they are."""
    return {'cut': f'refs/tags/{namespace}/v{PREDECESSOR}', 'selector': f'refs/tags/{namespace}/v{PREDECESSOR_LINE}',
            'rc': f'refs/heads/rc/{namespace}/{PREDECESSOR_LINE}',
            'release': f'refs/heads/release/{namespace}/{PREDECESSOR_LINE}', 'earlier': f'refs/tags/{namespace}/v{EARLIER}'}


def protected_names(namespaces):
    return {ref + suffix for n in namespaces for ref in predecessor_refs(n).values()
            for suffix in (['', '^{}'] if ref.startswith('refs/tags/') else [''])}


def predecessor_graph(inputs, remote, namespaces):
    protected = {}
    for product in inputs['products']:
        namespace = product['namespace']
        commit = inputs['native_predecessor'] if product['commit_role'] == 'native-A' else inputs['source_predecessor']
        refs = predecessor_refs(namespace)
        if not remote.get(refs['cut']) or remote.get(refs['cut'] + '^{}') != commit:
            raise ValueError('Predecessor immutable identity differs: ' + namespace)
        if not remote.get(refs['selector']) or remote.get(refs['selector'] + '^{}') != commit or \
                any(remote.get(refs[kind]) != commit for kind in ['rc', 'release']):
            raise ValueError('Predecessor line does not name the predecessor cut: ' + namespace)
        if not remote.get(refs['earlier']) or not remote.get(refs['earlier'] + '^{}'):
            raise ValueError('Earlier published cut missing: ' + namespace)
        for ref in refs.values():
            protected[ref] = remote[ref]
            if ref.startswith('refs/tags/'):
                protected[ref + '^{}'] = remote[ref + '^{}']
    return protected


def tag_object(root, name, commit, message):
    tagger = git(root, 'var', 'GIT_COMMITTER_IDENT')
    body = f'object {commit}\ntype commit\ntag {name}\ntagger {tagger}\n\n{message}'
    return subprocess.check_output([*GIT, '-C', str(root), 'mktag'], input=body, text=True).strip()


def check(root, plan, remote, namespaces):
    expected_count = 1 + 4 * len(namespaces)
    if plan['version'] != VERSION or len(plan['refs']) != expected_count:
        raise ValueError('Wrong version or incomplete ref graph')
    if len({r['destination'] for r in plan['refs']}) != expected_count:
        raise ValueError('Duplicate destination')
    products = {p['namespace']: p for p in plan['products']}
    if list(products) != namespaces:
        raise ValueError('Wrong Product membership')
    no_published_successor(remote, namespaces)
    expected_protected = protected_names(namespaces)
    if set(plan['protected_predecessor_refs']) != expected_protected:
        raise ValueError('Incomplete predecessor preservation graph')
    if expected_protected & {r['destination'] for r in plan['refs']}:
        raise ValueError('A destination is a protected predecessor ref')
    for ref, obj in plan['protected_predecessor_refs'].items():
        if remote.get(ref) != obj:
            raise ValueError('Predecessor immutable ref changed: ' + ref)
    expected = {CARRIER}
    carrier_row = next((r for r in plan['refs'] if r['destination'] == CARRIER), None)
    if carrier_row is None or carrier_row['commit'] != plan['carrier'] or carrier_row['immutable']:
        raise ValueError('Wrong carrier target')
    for namespace, product in products.items():
        commit = product['commit']
        if git(root, 'rev-parse', commit + ':' + product['root']) != product['subtree_tree']:
            raise ValueError('Changed Product tree: ' + namespace)
        for kind, destination in destinations(namespace).items():
            expected.add(destination)
            row = next((r for r in plan['refs'] if r['destination'] == destination), None)
            if row is None or row['commit'] != commit or git(root, 'rev-parse', destination + '^{commit}') != commit:
                raise ValueError('Wrong Product target: ' + destination)
            if destination.startswith('refs/tags/') and git(root, 'cat-file', '-t', destination) != 'tag':
                raise ValueError('Unannotated tag: ' + destination)
            if row['immutable'] != (kind == 'cut'):
                raise ValueError('Wrong mutability: ' + destination)
    if expected != {r['destination'] for r in plan['refs']}:
        raise ValueError('Unexpected ref')
    for row in plan['refs']:
        if git(root, 'rev-parse', row['source']) != row['object']:
            raise ValueError('Changed local object: ' + row['destination'])
        if remote.get(row['destination'], '') != row['expected_remote']:
            raise ValueError('Changed remote object: ' + row['destination'])
        if row['immutable'] and row['expected_remote']:
            raise ValueError('Immutable tag already exists remotely')
    for item in plan['qualified_files']:
        if hashlib.sha256(Path(item['path']).read_bytes()).hexdigest() != item['sha256']:
            raise ValueError('Changed qualification input: ' + item['path'])


def qualified_subjects(root, qualification, args, remote):
    """Refuse, before any ref is created, a qualification record that does not pass the carrier it names over
    the remote main it names, with every qualified file unchanged (record: tools/qualification_record.py)."""
    if not isinstance(qualification, dict) or qualification.get('kind') != QUALIFICATION_KIND:
        raise ValueError('Qualification record is not of kind ' + QUALIFICATION_KIND)
    if qualification.get('status') != PASSED:
        raise ValueError(f'Incomplete qualification: status {qualification.get("status")!r}, not {PASSED!r}')
    for field in ['native', 'carrier', 'expected_remote_main']:
        if not re.fullmatch(r'[0-9a-f]{40}', str(qualification.get(field))):
            raise ValueError(f'Qualification record names no {field} commit')
    if qualification['carrier'] != args.carrier or qualification['native'] != args.native:
        raise ValueError('Qualification subjects differ')
    files = qualification.get('qualified_files')
    if not isinstance(files, list) or not files:
        raise ValueError('Qualification record names no qualified files')
    for item in files:
        path = Path(str(item.get('path'))) if isinstance(item, dict) else None
        if path is None or not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != item.get('sha256'):
            raise ValueError('Changed qualification input: ' + str(item))
    if CARRIER not in remote:
        raise ValueError('Remote main absent')
    if remote[CARRIER] != qualification['expected_remote_main']:
        raise ValueError('Remote main changed')
    ancestor = subprocess.run([*GIT, '-C', str(root), 'merge-base', '--is-ancestor', remote[CARRIER], args.carrier],
                              capture_output=True)
    if ancestor.returncode != 0:
        raise ValueError('Carrier does not descend from the remote main')


def publication_inputs(root, plan, plan_raw, assets, expected_path):
    """Refuse, before any push, unless the final cohort record that cohort_record.py final wrote and the complete
    asset list that expected_assets.py final wrote are given and agree with the files and the plan. Returns a summary
    for the result."""
    if assets is None or expected_path is None:
        raise ValueError('Publication needs the final cohort record and the complete asset list: give --assets, the '
                         'directory of the selected assets with the record cohort_record.py final wrote, and '
                         '--expected-assets, the list expected_assets.py final wrote')
    ea, cr = sibling('expected_assets'), sibling('cohort_record')
    selection = json.loads((root / f'releases/{VERSION}/COHORT_INPUTS.json').read_text())
    try:
        rows = ea.derive(selection, assets, True)
    except ea.Refusal as refusal:
        raise ValueError(f'Asset inventory refused (expected_assets.py final): {refusal}')
    expected = json.loads(expected_path.read_text())
    if not isinstance(expected, dict) or expected.get('kind') != EXPECTED_ASSETS_KIND or \
            expected.get('version') != VERSION:
        raise ValueError(f'The expected-asset list is not of kind {EXPECTED_ASSETS_KIND} for {VERSION}')
    if expected.get('assets') != rows:
        listed = expected.get('assets') if isinstance(expected.get('assets'), list) else []
        differing = [r['name'] for r in rows if r not in listed] + [r.get('name') for r in listed
                                                                    if isinstance(r, dict) and r not in rows]
        raise ValueError('The expected-asset list differs from the rows expected_assets.py final derives from the '
                         'asset files: ' + ', '.join(sorted({str(n) for n in differing})))
    cohort_raw = (assets / ea.COHORT).read_bytes()
    cohort = json.loads(cohort_raw)
    contract = cohort.get('publication_contract')
    decision = contract.get('decision_record') if isinstance(contract, dict) else None
    if not isinstance(decision, dict) or decision.get('kind') != DECISION_KIND:
        raise ValueError(f'{ea.COHORT} carries no publication decision of kind {DECISION_KIND}')
    if decision.get('decision') != 'publish':
        raise ValueError(f'The publication decision is {decision.get("decision")!r}, not \'publish\'')
    decided_by = decision.get('decided_by')
    if not isinstance(decided_by, str) or not decided_by.strip() or contract.get('authority') != decided_by:
        raise ValueError('The publication decision names no deciding authority, or not the record\'s authority')
    if decision.get('version') != VERSION:
        raise ValueError('The publication decision names another version')
    natives = [p.get('commit') for p in plan['products'] if p.get('namespace') == NATIVE]
    native = (cohort.get('native_cut') or {}).get('native_commit')
    if natives != [native] or decision.get('native_commit') != native:
        raise ValueError(f'Native commit differs: plan {natives}, cohort record {native!r}, '
                         f'decision {decision.get("native_commit")!r}')
    if cohort.get('refs') != plan['refs'] or \
            cohort.get('protected_predecessor_refs') != plan['protected_predecessor_refs'] or \
            cohort.get('ref_graph_sha256') != cr.sha(cr.canonical({k: plan[k] for k in
                                                                   ['refs', 'protected_predecessor_refs']})):
        raise ValueError('The cohort record binds another ref graph than the plan')
    carrier = [r.get('commit') for r in cohort['refs'] if r.get('destination') == CARRIER]
    if carrier != [plan['carrier']]:
        raise ValueError(f'Carrier differs: plan {plan["carrier"]}, cohort record {carrier}')
    manifest = [r['sha256'] for r in rows if r['name'] == f'stdo-v{VERSION}-manifest.json']
    if manifest != [cohort.get('native_manifest_sha256')] or decision.get('manifest_sha256') != manifest[0]:
        raise ValueError(f'Manifest digest differs: asset {manifest}, cohort record '
                         f'{cohort.get("native_manifest_sha256")!r}, decision {decision.get("manifest_sha256")!r}')
    if decision.get('ref_plan_sha256') != hashlib.sha256(plan_raw).hexdigest():
        raise ValueError(f'The publication decision binds ref plan {decision.get("ref_plan_sha256")!r}, not this '
                         f'plan {hashlib.sha256(plan_raw).hexdigest()}')
    entry = cohort.get('successor_dispositions')
    if not isinstance(entry, dict):
        raise ValueError(f'{ea.COHORT} names no successor disposition record')
    try:
        _, _, source = cr.committed_dispositions(root, entry.get('commit'), entry.get('path'), plan['carrier'])
    except cr.Refusal as refusal:
        raise ValueError(f'The cohort record\'s disposition record does not verify in the carrier\'s history: '
                         f'{refusal}')
    if entry.get('sha256') != source['sha256']:
        raise ValueError(f'The cohort record names disposition record SHA-256 {entry.get("sha256")!r}, but '
                         f'{source["commit"]}:{source["path"]} has SHA-256 {source["sha256"]}')
    for key in ['dispositions_sha256', 'accepts_dispositions_sha256']:
        if decision.get(key) != source['sha256']:
            raise ValueError(f'The publication decision binds {key} {decision.get(key)!r}, not the disposition '
                             f'record {source["sha256"]}')
    return {'cohort_record_sha256': hashlib.sha256(cohort_raw).hexdigest(), 'decided_by': decided_by,
            'expected_assets_sha256': hashlib.sha256(expected_path.read_bytes()).hexdigest(), 'assets': len(rows)}


def prepare(root, args, remote):
    inputs = json.loads((root / f'releases/{VERSION}/COHORT_INPUTS.json').read_text())
    namespaces = names(inputs)
    if inputs['version'] != VERSION:
        raise ValueError('Wrong selection')
    if not (args.carrier and args.native and args.qualification):
        raise ValueError('prepare needs --carrier, --native and --qualification')
    qualification = json.loads(args.qualification.read_text())
    qualified_subjects(root, qualification, args, remote)
    no_published_successor(remote, namespaces)
    for namespace in namespaces:
        line_state(remote, namespace)
    protected = predecessor_graph(inputs, remote, namespaces)
    rows = [{'destination': CARRIER, 'source': args.carrier, 'object': args.carrier, 'commit': args.carrier,
             'immutable': False, 'expected_remote': remote[CARRIER]}]
    products, updates = [], ['start']
    for product in inputs['products']:
        namespace = product['namespace']
        commit = args.native if product['commit_role'] == 'native-A' else args.carrier
        tree = git(root, 'rev-parse', commit + ':' + product['root'])
        products.append({'namespace': namespace, 'root': product['root'], 'definition_id': product['definition_id'],
                         'commit_role': product['commit_role'], 'commit': commit, 'subtree_tree': tree})
        refs = destinations(namespace)
        for kind in ['cut', 'selector']:
            ref, immutable = refs[kind], kind == 'cut'
            previous = remote.get(ref, '')
            if namespace == 'specification_methodology' and kind == 'cut':
                obj = git(root, 'rev-parse', ref)
                if git(root, 'cat-file', '-t', obj) != 'tag' or git(root, 'rev-parse', ref + '^{commit}') != args.native:
                    raise ValueError('Native local cut differs')
                updates.append(f'verify {ref} {obj}')
            else:
                message = (f'STDO {VERSION} {namespace}\n\nSTDO-Product-Subtree: {product["root"]}\n'
                           f'STDO-Product-Tree: {tree}\nSTDO-Native-Commit: {args.native}\n'
                           f'STDO-Cohort-Profile: {inputs["release_profile"]}\n')
                obj = tag_object(root, ref[len('refs/tags/'):], commit, message)
                updates.append(f'create {ref} {obj}' if immutable or not previous else f'update {ref} {obj} {previous}')
            rows.append({'destination': ref, 'source': ref, 'object': obj, 'commit': commit,
                         'immutable': immutable, 'expected_remote': previous})
        for kind in ['rc', 'release']:
            ref = refs[kind]
            previous = remote.get(ref, '')
            updates.append(f'create {ref} {commit}' if not previous else f'update {ref} {commit} {previous}')
            rows.append({'destination': ref, 'source': ref, 'object': commit, 'commit': commit,
                         'immutable': False, 'expected_remote': previous})
    updates.extend(['prepare', 'commit'])
    subprocess.run([*GIT, '-C', str(root), 'update-ref', '--stdin'], input='\n'.join(updates) + '\n', text=True,
                   capture_output=True, check=True)
    plan = {'kind': 'stdo.atomic-ref-transaction/1', 'version': VERSION, 'carrier': args.carrier,
            'products': products, 'refs': rows, 'protected_predecessor_refs': protected,
            'qualified_files': qualification['qualified_files'] +
                [{'path': str(args.qualification.resolve()),
                  'sha256': hashlib.sha256(args.qualification.read_bytes()).hexdigest()}]}
    write(args.plan, plan)
    return namespaces


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('mode', choices=['prepare', 'check', 'publish'])
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--plan', type=Path, required=True)
    parser.add_argument('--carrier')
    parser.add_argument('--native')
    parser.add_argument('--qualification', type=Path)
    parser.add_argument('--assets', type=Path, help='check, publish: the directory of every selected asset, the '
                                                    'final cohort record among them')
    parser.add_argument('--expected-assets', type=Path, help='check, publish: the list expected_assets.py final '
                                                             'wrote')
    parser.add_argument('--result', type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        run(args)
    except (ValueError, KeyError, TypeError, AttributeError, OSError, subprocess.CalledProcessError) as error:
        reason = str(error) if not isinstance(error, KeyError) else 'Missing field ' + str(error)
        print(json.dumps({'status': 'refused', 'mode': args.mode, 'reason': reason}), file=sys.stderr)
        raise SystemExit(2)


def run(args):
    root = args.root
    publication_given = args.assets is not None or args.expected_assets is not None
    if args.mode == 'prepare' and publication_given:
        raise ValueError('prepare takes no --assets or --expected-assets: the final cohort record needs the plan')
    if args.mode == 'prepare' and args.plan.exists():
        raise FileExistsError(f'Plan exists: {args.plan}')
    remote = remote_refs(root)
    if args.mode == 'prepare':
        namespaces = prepare(root, args, remote)
    else:
        namespaces = names(json.loads((root / f'releases/{VERSION}/COHORT_INPUTS.json').read_text()))
    plan_raw = args.plan.read_bytes()
    plan = json.loads(plan_raw)
    check(root, plan, remote, namespaces)
    result = {'mode': args.mode, 'local_graph_valid': True, 'remote_expectations_match': True,
              'plan_sha256': hashlib.sha256(plan_raw).hexdigest(), 'refs': len(plan['refs'])}
    if args.mode == 'publish' or publication_given:
        result['publication_inputs'] = publication_inputs(root, plan, plan_raw, args.assets, args.expected_assets)
    if args.mode == 'publish':
        argv = [*GIT, '-C', str(root), 'push', '--atomic']
        argv += [f'--force-with-lease={r["destination"]}:{r["expected_remote"]}' for r in plan['refs']]
        argv += ['origin'] + [r['object'] + ':' + r['destination'] for r in plan['refs']]  # planned objects
        proc = subprocess.run(argv, capture_output=True, text=True)
        result.update({'argv': argv, 'exit': proc.returncode, 'stdout': proc.stdout, 'stderr': proc.stderr})
        write(args.result, result)
        if proc.returncode:
            raise SystemExit(proc.returncode)
        after = remote_refs(root)
        for row in plan['refs']:
            if after.get(row['destination']) != row['object']:
                raise ValueError('Remote readback mismatch: ' + row['destination'])
            if row['destination'].startswith('refs/tags/') and after.get(row['destination'] + '^{}') != row['commit']:
                raise ValueError('Remote peel mismatch: ' + row['destination'])
        for ref, obj in plan['protected_predecessor_refs'].items():
            if after.get(ref) != obj:
                raise ValueError('Predecessor changed after publication: ' + ref)
        result['remote_readback_valid'] = True
    write(args.result, result)
    print(json.dumps({k: v for k, v in result.items() if k not in ['argv', 'stdout', 'stderr']}))


if __name__ == '__main__':
    main()
