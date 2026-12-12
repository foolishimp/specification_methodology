#!/usr/bin/env python3
"""Bind the actual 3.3.0-rc.31 native cut, manager assets, private install evidence and release records.

Adapted from the 3.3.0-rc.2 constructor, which bound a local candidate only, and
from the 3.1.0-rc.3 final cohort constructor. This cohort ships three Products:
the native method with its manager assets, and the two companions of T-008
decision P4, Purpose Context and STDO Skills, each in its own archive whose
members all lie under the Product's own directory. Each companion archive is
packaged on the exact installed cut, after the native cut exists.

Two modes:

  draft  binds the cut, the assets present, the two private installs, the
         successor disposition record, the prepublication qualification record
         and the draft ref plan, by path and digest, and records each companion
         archive not yet packaged as pending. It describes a local candidate:
         nothing is published and no publication authority exists.
  final  binds, in addition, every companion archive, the ref plan with every
         target object, the expected remote refs fetched before the push, and
         the Product owner's publication decision. It refuses unless every one
         of those inputs is given explicitly and agrees. It reads the local
         repository that holds the prepared refs (--repository) and refuses a
         planned object that does not exist there, a tag ref whose object is
         not an annotated tag of that name, a branch ref whose object is not a
         commit, an object that does not peel to the planned commit, and a
         planned local ref that does not resolve to the planned object. The
         decision must name the digest of each
         record it rests on, accepts the disposition record by digest, and the
         qualification record states a passed prepublication qualification of
         the ref plan's carrier (its carrier is the plan's carrier),
         lists at least one qualified file by path and SHA-256, each present
         with those bytes, and names in dispositions_record the SHA-256 of the
         same disposition record, so qualification, decision and dispositions
         bind one record.
         It records that acceptance under the successor dispositions: who
         decided, and the decision by path and digest. It refuses a
         disposition record whose standing still says it awaits acceptance
         unless the decision accepts that exact record by digest, and it never
         copies such a standing into the asset. It carries the decision record
         itself in publication_contract.decision_record, which
         ref_transaction.py check and publish read. The GitHub release of
         the cut must be a normal release, neither draft nor pre-release: the
         final mode refuses a decision that does not carry
         github_normal_release as JSON true, and the record states true.
         The final mode names the disposition record by the commit and
         repository path that hold it (--dispositions-commit,
         --dispositions-path) and its SHA-256, and by no path on the building
         machine. It reads the record with `git cat-file blob <commit>:<path>`
         in --repository and refuses unless that commit is an ancestor of the
         ref plan's carrier, so the published history holds the record, and
         unless those bytes have exactly the SHA-256 that the qualification
         record identifies (by the same commit and path) and the decision
         accepts. A recipient of the carrier verifies the record with
         `git show <commit>:<path> | shasum -a 256`. The draft takes the
         record as a file (--dispositions) and binds it by path and digest.
         The final mode creates no ref, pushes nothing and reads no network.

Every git call of this tool runs as `git --no-replace-objects`, so a
replace ref (git replace, including --graft) changes no ancestry it decides
and no object it reads, the disposition record's bytes among them.

In both modes the ref plan must carry the version-line selector
refs/tags/<project>/v<public version> of every Product it names (RELEASE
section 3: an RC publication advances its selector); every ref under a
Product's namespace targets that Product's planned commit, the native one the
native commit; a ref outside every namespace is the carrier refs/heads/main and
targets the plan's carrier commit. A Product row's commit role is the one the
ref plan names, not the label of the cohort inputs. The final record names the
cut `native_cut`; the draft names it `native_local_cut`.

A refusal prints `refused: <reason>` and exits 2 without writing.
"""
from pathlib import Path
import argparse, hashlib, json, subprocess, sys, zipfile
VERSION = '3.3.0-rc.31'
PUBLIC_VERSION = '3.3.0'
DISTRIBUTION = '3.3.0rc31'
DEFINITION = 'specification_methodology/v3/stdo_3.json'
PASSED = 'qualified-for-declared-prepublication-claims'
DISPOSITIONS = {'conserved', 'superseded', 'intentionally_removed', 'not_applicable'}
AWAITING = ('awaiting', 'awaits', 'no acceptance is recorded')
CUT_FIELDS = ['native_commit', 'native_tree', 'tag', 'tag_object', 'predecessor', 'source_commit', 'source_path',
              'source_tree', 'subtree', 'subtree_tree', 'file_count', 'inventory_sha256', 'source_record_sha256']
GIT = ['git', '--no-replace-objects']  # replace refs change no ancestry and no object these calls read


class Refusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Refusal(reason)


def sha(data): return hashlib.sha256(data).hexdigest()
def canonical(value): return json.dumps(value, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode()


def load(path, what):
    require(path is not None, f'no {what} input')
    path = Path(path)
    require(path.is_file(), f'{what} {path} is missing')
    raw = path.read_bytes()
    try:
        return json.loads(raw), raw
    except ValueError as exc:
        raise Refusal(f'{what} {path} is not JSON: {exc}')


def record_ref(path, raw):
    return {'path': str(Path(path).resolve()), 'sha256': sha(raw)}


DISPOSITIONS_KIND = 'stdo.successor-dispositions/2'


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
            require(isinstance(row.get('sha256'), str) and len(row['sha256']) == 64,
                    f'claim {c.get("claim") or c.get("key")} names evidence without a digest')


NATIVE_NAMESPACE = 'specification_methodology'
CARRIER = 'refs/heads/main'


def selector_ref(native, namespace=None):
    """The version-line selector of a Product's line, refs/tags/<project>/v<version> (RELEASE section 2)."""
    return 'refs/tags/' + (namespace or native['tag'].rsplit('/v', 1)[0]) + '/v' + PUBLIC_VERSION


def ref_namespace(destination):
    """The Product namespace of a planned ref, or None for a ref outside every Product namespace."""
    parts = destination.split('/')
    if destination.startswith('refs/tags/') and len(parts) >= 4:
        return parts[2]
    if destination.startswith(('refs/heads/rc/', 'refs/heads/release/')) and len(parts) >= 5:
        return parts[3]
    return None


def plan_commits(plan, native):
    """{namespace: planned commit} of the plan's Product rows; the native Product targets the native commit."""
    commits = {}
    for row in plan.get('products') or []:
        namespace = row.get('namespace')
        require(isinstance(namespace, str) and namespace not in commits, 'ref plan repeats or omits a namespace')
        commits[namespace] = row.get('commit')
    require(commits.get(NATIVE_NAMESPACE) == native['native_commit'],
            f'ref plan binds {NATIVE_NAMESPACE} to another commit')
    return commits


def check_plan(plan, native, final):
    require(plan.get('kind') == 'stdo.atomic-ref-transaction/1' and plan.get('version') == VERSION,
            'ref plan has the wrong kind or version')
    refs = plan.get('refs')
    require(isinstance(refs, list) and refs, 'ref plan names no refs')
    destinations = [r.get('destination') for r in refs]
    require(len(set(destinations)) == len(destinations), 'ref plan repeats a destination')
    cut = 'refs/tags/' + native['tag']
    require(cut in destinations, 'ref plan omits the immutable cut tag')
    commits = plan_commits(plan, native)
    selectors = {selector_ref(native, namespace) for namespace in commits}
    for selector in sorted(selectors):
        require(selector in destinations, f'ref plan omits the version-line selector {selector}, which RELEASE '
                                          f'section 3 requires: an RC publication advances its selector')
    for namespace in commits:
        require(f'refs/tags/{namespace}/v{VERSION}' in destinations,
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
                    f'{r["destination"]} does not target the planned commit of {namespace}'
                    + (', the native commit' if namespace == NATIVE_NAMESPACE else ''))
        if r['destination'] == cut:
            require(r.get('object') == native['tag_object'] and r.get('immutable') is True,
                    'the immutable cut tag differs from the local cut')
        if r['destination'] in selectors:
            require(r.get('immutable') is False,
                    f'{r["destination"]} is the mutable version-line selector, not immutable')
            if final:
                require(r.get('object') not in (r.get('commit'), native['tag_object']),
                        f'{r["destination"]} names no annotated selector object of its own')
        if r.get('immutable'):
            require(r.get('expected_remote') == '', f'{r["destination"]} is immutable and must be bound absent')
        if final:
            require(is_object_name(r.get('object')), f'{r["destination"]} has no prepared local object: its '
                                                     f'object is not 40 lowercase hexadecimal characters')
            require(isinstance(r.get('expected_remote'), str), f'{r["destination"]} has no expected remote binding')
    if final:
        require(not plan.get('open_questions'), 'ref plan still holds open questions')


def git_text(repository, *argv):
    """Stripped stdout of a git command in the repository, or None when it fails."""
    result = subprocess.run([*GIT, '-C', str(repository), *argv], capture_output=True, text=True)
    return result.stdout.strip() if result.returncode == 0 else None


def check_plan_objects(plan, repository):
    """Every planned object exists in the repository, has the kind its ref needs, names its tag, peels to the
    planned commit, and is what the planned local ref resolves to; or a Refusal."""
    require(repository is not None, 'the final mode needs the repository that holds the prepared refs '
                                    '(--repository)')
    require(Path(repository).is_dir(), f'repository {repository} is missing')
    for r in plan['refs']:
        destination, obj, commit = r['destination'], r.get('object'), r.get('commit')
        kind = git_text(repository, 'cat-file', '-t', obj)
        require(kind is not None, f'{destination}: object {obj} does not exist in {repository}')
        if destination.startswith('refs/tags/'):
            require(kind == 'tag', f'{destination}: object {obj} is a {kind}, not an annotated tag')
            header = (git_text(repository, 'cat-file', 'tag', obj) or '').split('\n\n', 1)[0].splitlines()
            require(f'tag {destination[len("refs/tags/"):]}' in header,
                    f'{destination}: tag object {obj} names another tag')
        else:
            require(kind == 'commit', f'{destination}: object {obj} is a {kind}, not a commit')
        peeled = git_text(repository, 'rev-parse', '--verify', '--quiet', obj + '^{commit}')
        require(peeled == commit, f'{destination}: object {obj} peels to {peeled}, not the planned commit {commit}')
        source = r.get('source') or destination
        local = git_text(repository, 'rev-parse', '--verify', '--quiet', source)
        require(local == obj, f'{destination}: local ref {source} resolves to {local}, not the planned object {obj}')
    if plan.get('carrier'):
        require(git_text(repository, 'cat-file', '-t', plan['carrier']) == 'commit',
                f'carrier {plan["carrier"]} is not a commit in {repository}')
    for row in plan.get('products') or []:
        if row.get('subtree_tree'):
            tree = git_text(repository, 'rev-parse', '--verify', '--quiet', f'{row["commit"]}:{row["root"]}')
            require(tree == row['subtree_tree'], f'{row["namespace"]}: {row["root"]} at {row["commit"]} is tree '
                                                 f'{tree}, not the planned {row["subtree_tree"]}')


def plan_commit_role(plan, native, namespace):
    """The commit role the ref plan gives the Product, or a Refusal."""
    rows = [p for p in plan.get('products') or [] if p.get('namespace') == namespace]
    require(len(rows) == 1, f'ref plan names no single product row for {namespace}')
    if namespace == NATIVE_NAMESPACE:
        require(rows[0].get('commit') == native['native_commit'], f'ref plan binds {namespace} to another commit')
    else:
        require(is_object_name(rows[0].get('commit')), f'ref plan binds {namespace} to no commit')
    role = rows[0].get('commit_role')
    require(isinstance(role, str) and role.strip(), f'ref plan names no commit role for {namespace}')
    return role


def cut_entry(native, final):
    """The cut binding: `native_cut` in the final record, `native_local_cut` in the draft."""
    return {('native_cut' if final else 'native_local_cut'): {k: native[k] for k in CUT_FIELDS}}


def is_repository_path(value):
    """A relative repository path: no leading slash, no empty, '.' or '..' part, no backslash."""
    return (isinstance(value, str) and value != '' and not value.startswith('/') and '\\' not in value
            and all(part not in ('', '.', '..') for part in value.split('/')))


def committed_dispositions(repository, commit, path, carrier):
    """The disposition record as the carrier's history holds it: (value, bytes, {commit, path, sha256}), or a
    Refusal. The commit must be a commit in the repository and an ancestor of the carrier, and the path a file at
    that commit, so that `git show <commit>:<path>` gives a recipient of the carrier the same bytes."""
    require(repository is not None and Path(repository).is_dir(),
            f'the final mode reads the disposition record from the repository that holds the prepared refs, '
            f'and {repository} is not a directory')
    require(is_object_name(commit), f'the disposition record\'s commit {commit!r} is not 40 lowercase hexadecimal '
                                    f'characters')
    require(is_repository_path(path), f'the disposition record\'s path {path!r} is not a relative repository path')
    require(git_text(repository, 'cat-file', '-t', commit) == 'commit',
            f'the disposition record\'s commit {commit} is not a commit in {repository}')
    require(is_object_name(carrier), 'the ref plan names no carrier commit, of which the disposition record\'s '
                                     'commit must be an ancestor')
    ancestor = subprocess.run([*GIT, '-C', str(repository), 'merge-base', '--is-ancestor', commit, carrier],
                              capture_output=True)
    require(ancestor.returncode == 0, f'the disposition record\'s commit {commit} is not an ancestor of the carrier '
                                      f'{carrier}, so the published history would not hold the record')
    require(git_text(repository, 'cat-file', '-t', f'{commit}:{path}') == 'blob',
            f'{path} is not a file at the disposition record\'s commit {commit}')
    shown = subprocess.run([*GIT, '-C', str(repository), 'cat-file', 'blob', f'{commit}:{path}'], capture_output=True)
    require(shown.returncode == 0, f'git cannot read {commit}:{path} in {repository}')
    raw = shown.stdout
    try:
        value = json.loads(raw)
    except ValueError as exc:
        raise Refusal(f'disposition record {commit}:{path} is not JSON: {exc}')
    require(isinstance(value, dict), f'disposition record {commit}:{path} is not a JSON object')
    return value, raw, {'commit': commit, 'path': path, 'sha256': sha(raw)}


def accepted_dispositions(dispositions, source, dispositions_raw, decision, decision_path, decision_raw):
    """The successor-dispositions entry of the final record with the owner's acceptance, or a Refusal. `source` is
    the record's {commit, path, sha256} in the carrier's history; the entry names no path on the building machine."""
    digest = sha(dispositions_raw)
    require(source.get('sha256') == digest, f'the disposition record\'s bytes have SHA-256 {digest}, not the '
                                            f'{source.get("sha256")} its source names')
    accepts = decision.get('accepts_dispositions_sha256') == digest
    standing = dispositions.get('standing') or ''
    if any(word in standing.lower() for word in AWAITING):
        require(accepts, 'the disposition record still awaits acceptance, and the publication decision does not '
                         'accept that exact record by digest')
    require(accepts, 'the publication decision does not accept this disposition record')
    decided = {'path': str(Path(decision_path).resolve()), 'sha256': sha(decision_raw)}
    return {'commit': source['commit'], 'path': source['path'], 'sha256': digest,
            'claims': len(dispositions['claims']),
            'conserved_by_rule': len(dispositions.get('conserved_by_rule', [])),
            'standing': f'accepted by the publication decision of {decision["decided_by"]}, {decided["path"]}, '
                        f'SHA-256 {decided["sha256"]}, which accepts this record by its digest; each disposition '
                        f'was proposed by the build',
            'acceptance': {'decided_by': decision['decided_by'], 'decision': decided,
                           'accepts_dispositions_sha256': digest}}


def is_digest(value):
    return isinstance(value, str) and len(value) == 64 and all(c in '0123456789abcdef' for c in value)


def is_object_name(value):
    """A Git object name: 40 lowercase hexadecimal characters."""
    return isinstance(value, str) and len(value) == 40 and all(c in '0123456789abcdef' for c in value)


def check_qualified_evidence(qualification, dispositions_raw, source=None):
    """A passed qualification names its evidence files by path and digest, each present with those bytes, and
    identifies by digest the disposition record the final mode is given, or a Refusal. Given the record's `source`
    ({commit, path, sha256} in the carrier's history), the qualification must name it by that commit and path."""
    files = qualification.get('qualified_files')
    require(isinstance(files, list) and files, 'qualification record names no qualified files')
    for row in files:
        require(isinstance(row, dict) and isinstance(row.get('path'), str) and row['path'].strip()
                and is_digest(row.get('sha256')), f'qualified file row {row!r} has no path and SHA-256')
        path = Path(row['path'])
        require(path.is_file(), f'qualified file {row["path"]} is missing')
        require(sha(path.read_bytes()) == row['sha256'], f'qualified file {row["path"]} changed')
    record = qualification.get('dispositions_record')
    require(isinstance(record, dict) and is_digest(record.get('sha256')),
            'qualification record identifies no disposition record by SHA-256')
    require(record['sha256'] == sha(dispositions_raw),
            f'qualification identifies disposition record {record["sha256"]}, not the given record '
            f'{sha(dispositions_raw)}')
    if source is not None:
        require(record.get('commit') == source['commit'] and record.get('path') == source['path'],
                f'qualification names the disposition record at {record.get("commit")!r}:{record.get("path")!r}, '
                f'not at {source["commit"]}:{source["path"]} in the carrier\'s history')


def final_contract(native, manifest_sha, plan, plan_raw, remote, remote_raw, dispositions_commit, dispositions_path,
                   qualification, qualification_raw, decision, decision_raw, decision_path, repository):
    """The publication binding of the final record, or a Refusal. Every input is required. The disposition record
    is read as `dispositions_commit:dispositions_path` from the repository (committed_dispositions)."""
    check_plan(plan, native, True)
    check_plan_objects(plan, repository)
    require(remote.get('kind') == 'stdo.expected-remote-refs/1', 'expected remote refs have the wrong kind')
    observed = remote.get('refs')
    require(isinstance(observed, dict), 'expected remote refs hold no ref map')
    planned = {r['destination']: r['expected_remote'] for r in plan['refs']}
    require(set(observed) == set(planned), 'expected remote refs do not cover exactly the planned destinations')
    for destination, oid in planned.items():
        require(observed[destination] == oid, f'{destination}: fetched remote {observed[destination]!r} '
                                               f'differs from the plan {oid!r}')
    dispositions, dispositions_raw, source = committed_dispositions(repository, dispositions_commit,
                                                                    dispositions_path, plan.get('carrier'))
    check_dispositions(dispositions)
    require(qualification.get('kind') == 'stdo.prepublication-qualified-subjects/1',
            'qualification record has the wrong kind')
    require(qualification.get('status') == PASSED,
            f'prepublication qualification is {qualification.get("status")!r}, not {PASSED!r}')
    require(qualification.get('native') == native['native_commit'], 'qualification binds another native commit')
    require(qualification.get('carrier') == plan.get('carrier'),
            f'the qualification record qualifies carrier {qualification.get("carrier")!r}, not the ref plan\'s '
            f'carrier {plan.get("carrier")!r}')
    check_qualified_evidence(qualification, dispositions_raw, source)
    require(decision.get('kind') == 'stdo.publication-decision/1', 'publication decision has the wrong kind')
    require(decision.get('decision') == 'publish', 'the publication decision does not decide to publish')
    require(isinstance(decision.get('decided_by'), str) and decision['decided_by'].strip(),
            'the publication decision names no deciding authority')
    require(decision.get('version') == VERSION, 'the publication decision names another version')
    require(decision.get('github_normal_release') is True,
            'the publication decision does not carry github_normal_release as JSON true: the GitHub release of the '
            'cut must be a normal release, neither draft nor pre-release')
    bound = {'native_commit': native['native_commit'], 'tag_object': native['tag_object'],
             'manifest_sha256': manifest_sha, 'ref_plan_sha256': sha(plan_raw),
             'expected_remote_sha256': sha(remote_raw), 'dispositions_sha256': sha(dispositions_raw),
             'qualification_sha256': sha(qualification_raw)}
    for key, value in bound.items():
        require(decision.get(key) == value, f'the publication decision binds {key} {decision.get(key)!r}, '
                                            f'not {value!r}')
    successor_dispositions = accepted_dispositions(dispositions, source, dispositions_raw, decision,
                                                   decision_path, decision_raw)
    graph = {k: plan[k] for k in ['refs', 'protected_predecessor_refs'] if k in plan}
    return {'successor_dispositions': successor_dispositions,
            'refs': plan['refs'], 'protected_predecessor_refs': plan.get('protected_predecessor_refs', {}),
            'ref_graph_sha256': sha(canonical(graph)),
            'ref_graph_hash_scope': 'Canonical JSON of refs and protected_predecessor_refs.',
            'expected_remote': {'fetched_at': remote.get('fetched_at'), 'sha256': sha(remote_raw)},
            'publication_contract': {'authority': decision['decided_by'], 'decision_sha256': sha(decision_raw),
                                     'decision': successor_dispositions['acceptance']['decision'],
                                     'atomic_refs': len(plan['refs']), 'immutable_tags_create_only': True,
                                     'mutable_destinations_explicit_leases': True,
                                     'github_normal_release': True,
                                     'existing_consumers_adopted': False,
                                     'decision_record': decision}}


def companion_rows(selection, assets_dir, plan, native, final):
    """The cohort rows of the companions the selection ships: each archive bound by bytes and digest, its members
    all under the Product's archive root; in the draft, an archive not yet packaged is pending. Or a Refusal."""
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
                                   'standing': 'not yet packaged; packaged on the exact installed cut before '
                                               'the final mode'}
        rows.append(row)
    return rows


def dependency_edges(selection, products, manifest_sha):
    """The selection's dependency edges, each bound to the provider's distribution digest where it exists."""
    by_namespace = {p['namespace']: p for p in products}
    edges = []
    for edge in selection.get('dependency_edges', []):
        require(edge['consumer'] in by_namespace and edge['provider'] in by_namespace,
                f'dependency edge {edge} names a Product outside the cohort')
        provider = by_namespace[edge['provider']]
        row = dict(edge)
        if edge['provider'] == NATIVE_NAMESPACE:
            row['selected'] = {'uri': f'stdo://releases/v{VERSION}/', 'manifest_sha256': manifest_sha}
        elif provider['distribution'].get('sha256'):
            row['distribution_sha256'] = provider['distribution']['sha256']
        else:
            row['distribution_sha256'] = None
        edges.append(row)
    return edges


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('mode', choices=['draft', 'final'])
    for name in ['root', 'native', 'assets', 'installs', 'qualification', 'plan', 'out']:
        p.add_argument('--' + name, type=Path, required=True)
    p.add_argument('--dispositions', type=Path, help='draft: the disposition record file')
    p.add_argument('--dispositions-commit', help='final: the commit, an ancestor of the carrier, that holds the '
                                                 'disposition record')
    p.add_argument('--dispositions-path', help='final: the repository path of the disposition record at that commit')
    p.add_argument('--repository', type=Path, help='final: the local repository that holds the prepared refs')
    p.add_argument('--expected-remote', type=Path, help='final: the remote refs fetched before the push')
    p.add_argument('--decision', type=Path, help="final: the Product owner's explicit publication decision")
    args = p.parse_args(argv)
    try:
        return build(args)
    except Refusal as refusal:
        print(f'refused: {refusal}')
        return 2


def build(args):
    root = args.root.resolve()
    final = args.mode == 'final'
    if final:
        require(args.decision is not None, 'the final mode needs an explicit --decision input; none was given')
        require(args.expected_remote is not None, 'the final mode needs an explicit --expected-remote input')
        require(args.repository is not None, 'the final mode needs the repository that holds the prepared refs '
                                             '(--repository)')
        require(args.dispositions_commit is not None and args.dispositions_path is not None,
                'the final mode names the disposition record by the commit and repository path that hold it '
                '(--dispositions-commit, --dispositions-path)')
        require(args.dispositions is None, 'the final mode reads the disposition record from the carrier\'s history '
                                           'and takes no --dispositions file')
    else:
        require(args.dispositions is not None, 'the draft needs the disposition record file (--dispositions)')
        require(args.dispositions_commit is None and args.dispositions_path is None,
                'the draft takes the disposition record as a file (--dispositions), not by commit and path')
    require(not args.out.exists(), f'{args.out} exists')

    def git(*argv): return subprocess.check_output([*GIT, '-C', str(root), *argv])

    selection_path = root / f'releases/{VERSION}/COHORT_INPUTS.json'
    selection = json.loads(selection_path.read_text())
    native, _ = load(args.native, 'native record')
    source = native['source_commit']
    require(selection['version'] == native['version'] == VERSION, 'version differs')
    require(selection['public_version'] == PUBLIC_VERSION, 'public version differs')
    require(git('show', source + f':releases/{VERSION}/COHORT_INPUTS.json') == selection_path.read_bytes(),
            'release selection differs from the frozen source')

    def committed(rel):
        data = git('show', source + ':' + rel)
        require(data == (root / rel).read_bytes(), f'{rel} differs from the frozen source')
        return {'commit': source, 'path': rel, 'sha256': sha(data)}

    manifest_name = f'stdo-v{VERSION}-manifest.json'
    manifest_raw = (args.assets / manifest_name).read_bytes()
    manifest = json.loads(manifest_raw)
    release = manifest['release']
    require(release['commit'] == native['native_commit'] and release['tag_object'] == native['tag_object'],
            'manifest binds another cut')
    require(release['cut'] == 'v' + VERSION and release['project_subtree_tree'] == native['subtree_tree'],
            'manifest binds another subtree')
    manifest_sha = sha(manifest_raw)

    companion_assets = {item['asset'] for item in selection['products'][1:]}
    assets = []
    for name in selection['assets']:
        if name.startswith('cohort-release-'):
            continue
        if name in companion_assets and not (args.assets / name).is_file():
            require(not final, f'companion archive {name} is missing; the final mode binds every selected asset')
            continue
        data = (args.assets / name).read_bytes()
        assets.append({'name': name, 'bytes': len(data), 'sha256': sha(data)})
    by_name = {a['name']: a for a in assets}
    wheel_name = f'stdo_toolchain-{DISTRIBUTION}-py3-none-any.whl'
    with zipfile.ZipFile(args.assets / f'stdo-manager-runtime-v{VERSION}-macos-arm64-cp313.zip') as z:
        wheels = json.loads(z.read('WHEELS.json'))
        require(z.read('wheels/' + wheel_name) == (args.assets / wheel_name).read_bytes(), 'runtime wheel differs')
        require(z.read('constraints-python313.txt') ==
                (args.assets / f'stdo-manager-constraints-v{VERSION}-python313.txt').read_bytes(),
                'runtime constraints differ')
    manager_row = next(r for r in wheels['members'] if r['name'] == 'stdo-toolchain')
    require(manager_row['sha256'] == by_name[wheel_name]['sha256'] and manager_row['version'] == DISTRIBUTION,
            'runtime inventory names another manager')

    installs, _ = load(args.installs, 'install record')
    require(len(installs['stores']) == 2 and all(s['verify_valid'] and s['manifest_sha256'] == manifest_sha
                                                 and s['installed_manifest_sha256'] == manifest_sha
                                                 for s in installs['stores']), 'a private install does not verify')

    plan, plan_raw = load(args.plan, 'ref plan')
    check_plan(plan, native, final)
    basis = json.loads((root / DEFINITION).read_text())['constitution']['stdo']['basis']
    product = selection['products'][0]
    require(product['namespace'] == NATIVE_NAMESPACE, 'the first selected Product is not the native method')
    products = [{**product, 'commit_role': plan_commit_role(plan, native, product['namespace']),
                 'source_commit': source, 'subtree_tree': native['subtree_tree'],
                 'definition': {**committed(DEFINITION), 'construction_basis': basis},
                 'distribution': {'asset': manifest_name, 'manifest_sha256': manifest_sha,
                                  'native_members': native['file_count']}}]
    products += companion_rows(selection, args.assets, plan, native, final)
    edges = dependency_edges(selection, products, manifest_sha)

    dispositions_entry = None  # the final mode's entry comes from final_contract, in this place
    if not final:
        dispositions, dispositions_raw = load(args.dispositions, 'disposition record')
        check_dispositions(dispositions)
        dispositions_entry = {**record_ref(args.dispositions, dispositions_raw), 'claims': len(dispositions['claims']),
                              'standing': dispositions.get('standing')}
    qualification, qualification_raw = load(args.qualification, 'qualification record')
    require(qualification.get('native') == native['native_commit'], 'qualification binds another native commit')

    value = {'kind': 'stdo.release-cohort/1', 'profile': selection['release_profile'], 'version': VERSION,
             'public_version': selection['public_version'], 'repository': selection['repository'],
             'native': release, 'native_manifest_sha256': manifest_sha,
             **cut_entry(native, final),
             'predecessor': {'version': selection['predecessor_cohort'], 'cut': selection['native_predecessor_cut'],
                             'native_commit': selection['native_predecessor'],
                             'version_line_selector': selection['native_predecessor_selector'],
                             'source_carrier': selection['source_predecessor']},
             'products': products,
             'dependency_edges': edges,
             'manager': {'distribution_version': DISTRIBUTION, 'source': selection['manager_source'],
                         'runtime_inventory': wheels, 'build_dependencies': selection['build_dependencies']},
             'assets': assets,
             'asset_digest_policy': 'This asset is excluded from its own digest inventory; the expected-asset list '
                                    'and the publication metadata bind its final bytes.',
             'private_installs': installs,
             'successor_dispositions': dispositions_entry,
             'qualification': {'prepublication': {**record_ref(args.qualification, qualification_raw),
                                                  'status': qualification.get('status')}},
             'limits': ['Finite declared claims only; no whole-method qualification or arbitrary-query coverage.',
                        'Purpose Context and STDO Skills, selected by decision P4, ship each in its own archive; '
                        'a companion archive not yet packaged is recorded as pending and only the draft admits it.',
                        'Human exact-cut acceptance and consumer adoption remain separate.',
                        'Earlier immutable cuts, index assets, models and judgments retain their original subjects.']}
    if final:
        remote, remote_raw = load(args.expected_remote, 'expected remote refs')
        decision, decision_raw = load(args.decision, 'publication decision')
        binding = final_contract(native, manifest_sha, plan, plan_raw, remote, remote_raw, args.dispositions_commit,
                                 args.dispositions_path, qualification, qualification_raw, decision, decision_raw,
                                 args.decision, args.repository)
        value['qualification']['prepublication'] = {**value['qualification']['prepublication'],
                                                    'record': qualification}
        value['qualification']['public_verification'] = ('Recorded separately after actual public acquisition '
                                                          'and fresh installation; not supplied by this asset.')
        value.update(binding)
    else:
        value['ref_plan'] ={**record_ref(args.plan, plan_raw), 'standing': 'draft; objects and remote '
                             'expectations are bound by the final mode'}
        value['refs'] = [{'ref': 'refs/tags/' + native['tag'], 'object': native['tag_object'],
                          'peels_to': native['native_commit'],
                          'location': 'local clone only; not in the source repository; not pushed'}]
        value['publication_contract'] = {'authority': 'None granted. The Product owner decides publication.',
                                         'published': False, 'existing_consumers_adopted': False}
        value['standing'] = 'draft cohort record of a local candidate; not published and not a release asset'
    args.out.write_text(json.dumps(value, indent=2) + '\n')
    print(json.dumps({'mode': args.mode, 'out': str(args.out), 'sha256': sha(args.out.read_bytes()),
                      'bytes': args.out.stat().st_size, 'products': len(products),
                      'companions_pending': sum(1 for p in products if p['distribution'].get('pending')),
                      'assets_bound': len(assets),
                      'dispositions': value['successor_dispositions']['claims'], 'refs': len(value['refs'])}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
