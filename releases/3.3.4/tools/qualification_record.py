#!/usr/bin/env python3
"""Write a release's prepublication qualification record, which ref_transaction.py prepare and cohort_record.py
final read.

usage: qualification_record.py --release <version> --repository <repo> --native <commit A> --carrier <commit B>
           --expected-remote-main <commit> --scope-record <file>
           (--dispositions <file> | --dispositions-commit <commit> --dispositions-path <repository path>)
           [--evidence <file> ...] [--decision <file>] --out <file>

Staged successor of package C's qualification_record.py, proposed and unaccepted. For a stable-v1 release the
native tag is checked whole (release_basis.check_tag: one standalone marker, commit target, tag name, object name),
the record carries the stable `release_identity`, and a decision record must carry the same binding; the decision's
kind and release identity are read before its status, so a decision of another release or profile is refused first.
An RC release keeps package C's record bytes and carries no release identity.

Successor of releases/3.3.1-rc.1/tools/qualification_record.py, for any release folder; the release selection is
read from the carrier commit. The record binds the native commit (the peel of the local annotated cut tag
refs/tags/specification_methodology/v<version>), the carrier and the remote main the carrier is qualified to
advance, which must be an ancestor of the carrier. The operator supplies the remote main as read from a fresh
fetch; this tool reads no remote. The disposition record is bound by path and SHA-256 (--dispositions) or by the
commit and repository path that hold it and its SHA-256. The scope record, the evidence files and the decision
record are bound by their paths on the building machine: this record is private, and the public cohort record
carries it with each such path reduced to the file's name (release_basis.public_projection).

The tool decides no qualification. Without --decision the status is
identity-and-operation-checks-passed-not-qualified and qualified_files is empty. The status
qualified-for-declared-prepublication-claims is written only when --decision names a decision record of kind
stdo.prepublication-qualification-decision/1 that states that status, names who decided (decided_by), binds the
same native, carrier and remote main, and lists exactly the SHA-256 of every --evidence file and of the
disposition record. decided_by is what that record says; the tool does not authenticate its author.
Git is read through release_git.Repository. Any refusal writes nothing; the output must not exist.
"""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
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
KIND = 'stdo.prepublication-qualified-subjects/1'
DECISION_KIND = 'stdo.prepublication-qualification-decision/1'
PASSED = 'qualified-for-declared-prepublication-claims'
NOT_QUALIFIED = 'identity-and-operation-checks-passed-not-qualified'
Refusal = rb.BasisRefusal
require = rb.require


def commit(repository, name, what):
    require(rg.is_object_name(name), f'{what} {name!r} is not a full object name')
    require(repository.object_type(name) == 'commit', f'{what} {name} is not a commit in the repository')
    return name


def bound_file(path, what):
    path = Path(path)
    require(path.is_file() and not path.is_symlink(), f'{what} {path.name} is not a regular file')
    data = path.read_bytes()
    return {'path': str(path.resolve()), 'sha256': hashlib.sha256(data).hexdigest()}, data


def subjects(repository, args, identity):
    native = commit(repository, args.native, 'native')
    carrier = commit(repository, args.carrier, 'carrier')
    remote_main = commit(repository, args.expected_remote_main, 'expected remote main')
    tag_object = repository.resolve(identity.native_tag)
    require(tag_object is not None and repository.object_type(tag_object) == 'tag',
            f'{identity.native_tag} is not an annotated tag in the repository')
    peel = repository.peel(tag_object)
    require(peel == native, f'{identity.native_tag} peels to {peel}, not the native commit {native}')
    rb.check_tag(repository.tag_raw(tag_object), tag_object, identity.native_tag[len('refs/tags/'):], native, identity)
    require(repository.is_ancestor(remote_main, carrier),
            f'the carrier {carrier} does not descend from the expected remote main {remote_main}')
    return native, tag_object, carrier, remote_main


def committed_dispositions(repository, name, path, carrier):
    record_commit = commit(repository, name, 'disposition record commit')
    require(isinstance(path, str) and path and not path.startswith('/') and '\\' not in path
            and all(part not in ('', '.', '..') for part in path.split('/')),
            f'disposition record path {path!r} is not a relative repository path')
    require(repository.is_ancestor(record_commit, carrier),
            f'the disposition record commit {record_commit} is not an ancestor of the carrier {carrier}')
    data = repository.blob(record_commit, path)
    require(data is not None, f'{path} is not a file at the disposition record commit {record_commit}')
    return {'commit': record_commit, 'path': path, 'sha256': hashlib.sha256(data).hexdigest()}, data


def decided_status(decision_path, native, carrier, remote_main, evidence, dispositions, identity):
    if decision_path is None:
        return NOT_QUALIFIED, None
    row, raw = bound_file(decision_path, 'decision record')
    try:
        decision = json.loads(raw)
    except ValueError:
        raise Refusal('decision record is not JSON')
    require(isinstance(decision, dict) and decision.get('kind') == DECISION_KIND,
            f'decision record is not of kind {DECISION_KIND}')
    identity.check_binding(decision, 'the qualification decision record')
    require(decision.get('status') == PASSED, f'decision record states {decision.get("status")!r}, not {PASSED!r}')
    require(isinstance(decision.get('decided_by'), str) and decision['decided_by'].strip(),
            'decision record names no decider (decided_by)')
    for field, value in (('native', native), ('carrier', carrier), ('expected_remote_main', remote_main)):
        require(decision.get(field) == value, f'decision record binds {field} {decision.get(field)!r}, not {value}')
    require(evidence, 'a passing status needs at least one evidence file')
    require(sorted(decision.get('evidence_sha256') or []) == sorted(e['sha256'] for e in evidence),
            'decision record does not bind exactly the evidence files given')
    require(decision.get('dispositions_sha256') == dispositions['sha256'],
            'decision record binds another disposition record')
    return PASSED, row


def main(argv=None, repository=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--release', required=True)
    parser.add_argument('--repository', type=Path, required=True)
    parser.add_argument('--native', required=True)
    parser.add_argument('--carrier', required=True)
    parser.add_argument('--expected-remote-main', required=True)
    parser.add_argument('--scope-record', type=Path, required=True)
    parser.add_argument('--dispositions', type=Path)
    parser.add_argument('--dispositions-commit')
    parser.add_argument('--dispositions-path')
    parser.add_argument('--evidence', type=Path, action='append', default=[])
    parser.add_argument('--decision', type=Path)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        require(not args.out.exists() and not args.out.is_symlink(), f'output exists: {args.out.name}')
        repository = repository or rg.Repository(args.repository)
        _, _, identity = rb.committed_selection(repository, args.carrier, args.release)
        native, tag_object, carrier, remote_main = subjects(repository, args, identity)
        scope, _ = bound_file(args.scope_record, 'scope record')
        by_commit = args.dispositions_commit is not None or args.dispositions_path is not None
        require(by_commit != (args.dispositions is not None),
                'give the disposition record either as a file (--dispositions) or by commit and repository path '
                '(--dispositions-commit, --dispositions-path), not both and not neither')
        if by_commit:
            require(args.dispositions_commit is not None and args.dispositions_path is not None,
                    'the disposition record by commit needs both --dispositions-commit and --dispositions-path')
            dispositions, raw = committed_dispositions(repository, args.dispositions_commit, args.dispositions_path,
                                                       carrier)
        else:
            dispositions, raw = bound_file(args.dispositions, 'disposition record')
        require(json.loads(raw).get('kind') == 'stdo.successor-dispositions/2', 'disposition record has the wrong kind')
        evidence = [bound_file(p, 'evidence file')[0] for p in args.evidence]
        require(len({e['path'] for e in evidence}) == len(evidence), 'an evidence file is given twice')
        status, decision = decided_status(args.decision, native, carrier, remote_main, evidence, dispositions,
                                          identity)
        value = {
            'kind': KIND, 'version': identity.version,
            **({} if identity.record_binding() is None else {'release_identity': identity.record_binding()}),
            'status': status,
            'native': native, 'tag_object': tag_object, 'carrier': carrier, 'expected_remote_main': remote_main,
            'scope_record': scope, 'dispositions_record': dispositions,
            'evidence': evidence, 'decision': decision,
            'qualified_files': evidence + [decision] if status == PASSED else [],
            'written_by': f'releases/{identity.version}/tools/qualification_record.py',
            'limits': ['The status is the decision record\'s, bound to the evidence digests; this tool qualifies '
                       'nothing and does not authenticate who decided.' if status == PASSED else
                       'No decision record was given: the status supports only that the evidence files exist with '
                       'these digests; prepare and the final cohort record refuse it.',
                       'expected_remote_main is the operator\'s reading of the remote main; prepare refuses when the '
                       'remote main differs at prepare time.']}
        data = rg.dump(value).encode()
        digest = rb.write_new(args.out, data)
    except (Refusal, rg.GitRefusal, OSError, ValueError) as error:
        print(json.dumps({'status': 'refused', 'reason': str(error)}), file=sys.stderr)
        return 2
    print(json.dumps({'status': status, 'out': args.out.name, 'sha256': digest,
                      'qualified_files': len(value['qualified_files'])}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
