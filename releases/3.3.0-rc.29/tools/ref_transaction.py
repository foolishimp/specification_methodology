#!/usr/bin/env python3
"""Prepare, check and atomically publish the complete 3.3.0-rc.29 ref set of the three-Product cohort.

Carried from releases/3.1.0-rc.3/tools/ref_transaction.py for RELEASE section 7, Two-commit construction
and one publication transaction, steps 6 to 8, and section 3, Immutable RC publication and Monotonic
version-line advancement. Differences from 3.1.0: the Products are the ones COHORT_INPUTS.json selects
(the native method, Purpose Context and STDO Skills); 3.3.0 is a new version line, so its selectors and
RC and release branches are absent remotely or name a lower RC of the same line, and the protected
predecessor refs are each Product's immutable 3.1.0-rc.3 cut tag and its peel; the plan records the
carrier commit for the cohort record.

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
           absence of every destination, and the qualified files.
  publish  checks, then pushes the complete set in one `git push --atomic` with a per-ref lease
           (absence for every immutable tag); there is no sequential fallback. It then reads the remote
           back and refuses on any ref, peel or protected predecessor that differs.

The commit role native-A targets the native commit; source-B targets the carrier commit B. A refusal prints
one JSON line {"status": "refused", ...} to stderr and exits 2; it prints no traceback.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

VERSION = '3.3.0-rc.29'
LINE = '3.3.0'
ORDINAL = 29
PREDECESSOR = '3.1.0-rc.3'
CARRIER = 'refs/heads/main'
QUALIFICATION_KIND = 'stdo.prepublication-qualified-subjects/1'
PASSED = 'qualified-for-declared-prepublication-claims'


def git(root, *args):
    return subprocess.check_output(['git', '-C', str(root), *args], text=True).strip()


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


def predecessor_graph(inputs, remote, namespaces):
    protected = {}
    for product in inputs['products']:
        namespace = product['namespace']
        commit = inputs['native_predecessor'] if product['commit_role'] == 'native-A' else inputs['source_predecessor']
        cut = f'refs/tags/{namespace}/v{PREDECESSOR}'
        if not remote.get(cut) or remote.get(cut + '^{}') != commit:
            raise ValueError('Predecessor immutable identity differs: ' + namespace)
        protected[cut] = remote[cut]
        protected[cut + '^{}'] = commit
    return protected


def tag_object(root, name, commit, message):
    tagger = git(root, 'var', 'GIT_COMMITTER_IDENT')
    body = f'object {commit}\ntype commit\ntag {name}\ntagger {tagger}\n\n{message}'
    return subprocess.check_output(['git', '-C', str(root), 'mktag'], input=body, text=True).strip()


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
    expected_protected = {f'refs/tags/{n}/v{PREDECESSOR}{suffix}' for n in namespaces for suffix in ['', '^{}']}
    if set(plan['protected_predecessor_refs']) != expected_protected:
        raise ValueError('Incomplete predecessor preservation graph')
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
    ancestor = subprocess.run(['git', '-C', str(root), 'merge-base', '--is-ancestor', remote[CARRIER], args.carrier],
                              capture_output=True)
    if ancestor.returncode != 0:
        raise ValueError('Carrier does not descend from the remote main')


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
    subprocess.run(['git', '-C', str(root), 'update-ref', '--stdin'], input='\n'.join(updates) + '\n', text=True,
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
    parser.add_argument('--result', type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        run(args)
    except (ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError) as error:
        reason = str(error) if not isinstance(error, KeyError) else 'Missing field ' + str(error)
        print(json.dumps({'status': 'refused', 'mode': args.mode, 'reason': reason}), file=sys.stderr)
        raise SystemExit(2)


def run(args):
    root = args.root
    if args.mode == 'prepare' and args.plan.exists():
        raise FileExistsError(f'Plan exists: {args.plan}')
    remote = remote_refs(root)
    if args.mode == 'prepare':
        namespaces = prepare(root, args, remote)
    else:
        namespaces = names(json.loads((root / f'releases/{VERSION}/COHORT_INPUTS.json').read_text()))
    plan = json.loads(args.plan.read_text())
    check(root, plan, remote, namespaces)
    result = {'mode': args.mode, 'local_graph_valid': True, 'remote_expectations_match': True,
              'plan_sha256': hashlib.sha256(args.plan.read_bytes()).hexdigest(), 'refs': len(plan['refs'])}
    if args.mode == 'publish':
        argv = ['git', '-C', str(root), 'push', '--atomic']
        argv += [f'--force-with-lease={r["destination"]}:{r["expected_remote"]}' for r in plan['refs']]
        argv += ['origin'] + [r['source'] + ':' + r['destination'] for r in plan['refs']]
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
