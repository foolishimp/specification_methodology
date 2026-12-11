#!/usr/bin/env python3
"""Write the 3.3.0-rc.31 prepublication qualification record that ref_transaction.py prepare and cohort_record.py
final read.

usage: qualification_record.py --repository <repo> --native <commit A> --carrier <commit B>
           --expected-remote-main <commit> --scope-record <file>
           (--dispositions <file> | --dispositions-commit <commit> --dispositions-path <repository path>)
           [--evidence <file> ...] [--decision <file>] --out <file>

RELEASE section 7, Two-commit construction, step 5: prepublication qualification evaluates commit B against the
exact local native tag before the child tags exist. This tool owns the record of that step, of kind
stdo.prepublication-qualified-subjects/1. It binds the subjects the ref transaction needs: the native commit,
the peel of the local annotated cut tag specification_methodology/v3.3.0-rc.31 in the repository; the carrier,
commit B; and the remote main the carrier is qualified to advance, which must be an ancestor of the carrier.
The operator supplies the remote main as read from a fresh fetch; this tool reads no remote. The scope record and
each evidence file are bound by path and SHA-256. The disposition record is bound either by path and SHA-256
(--dispositions) or, as cohort_record.py final requires, by the commit and repository path that hold it and its
SHA-256 (--dispositions-commit, --dispositions-path): it is then read with `git cat-file blob <commit>:<path>` in the
repository, the commit must be an ancestor of the carrier, and the record's dispositions_record holds only that
commit, path and SHA-256, no path on the building machine. The scope record, the evidence files and the decision
record are bound by their paths on the building machine either way.

Every git call of this tool runs as `git --no-replace-objects`, so a replace ref (git replace, including --graft)
changes no ancestry it decides and no object it reads, the disposition record's bytes among them.

The tool decides no qualification. Without --decision the status is
identity-and-operation-checks-passed-not-qualified and qualified_files is empty. The status
qualified-for-declared-prepublication-claims is written only when --decision names a decision record of kind
stdo.prepublication-qualification-decision/1 that states that status, names who decided (decided_by), binds the
same native, carrier and remote main, and lists exactly the SHA-256 of every --evidence file and of the
disposition record; at least one evidence file is required. The qualified files are then the evidence files
and the decision record. Any refusal writes nothing; the output must not exist.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

VERSION = '3.3.0-rc.31'
KIND = 'stdo.prepublication-qualified-subjects/1'
DECISION_KIND = 'stdo.prepublication-qualification-decision/1'
PASSED = 'qualified-for-declared-prepublication-claims'
NOT_QUALIFIED = 'identity-and-operation-checks-passed-not-qualified'
NATIVE_TAG = 'refs/tags/specification_methodology/v' + VERSION
GIT = ['git', '--no-replace-objects']  # replace refs change no ancestry and no object these calls read


class Refusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Refusal(reason)


def is_object_name(value):
    return isinstance(value, str) and re.fullmatch(r'[0-9a-f]{40}', value) is not None


def git(repository, *argv):
    proc = subprocess.run([*GIT, '-C', str(repository), *argv], capture_output=True, text=True)
    return proc.returncode, proc.stdout.strip()


def commit(repository, name, what):
    require(is_object_name(name), f'{what} {name!r} is not a full object name')
    code, kind = git(repository, 'cat-file', '-t', name)
    require(code == 0 and kind == 'commit', f'{what} {name} is not a commit in {repository}')
    return name


def bound_file(path, what):
    path = Path(path).resolve()
    require(path.is_file() and not Path(path).is_symlink(), f'{what} {path} is not a regular file')
    data = path.read_bytes()
    return {'path': str(path), 'sha256': hashlib.sha256(data).hexdigest()}, data


def subjects(args):
    repository = args.repository
    native = commit(repository, args.native, 'native')
    carrier = commit(repository, args.carrier, 'carrier')
    remote_main = commit(repository, args.expected_remote_main, 'expected remote main')
    code, tag_kind = git(repository, 'cat-file', '-t', NATIVE_TAG)
    require(code == 0 and tag_kind == 'tag', f'{NATIVE_TAG} is not an annotated tag in {repository}')
    code, peel = git(repository, 'rev-parse', NATIVE_TAG + '^{commit}')
    require(code == 0 and peel == native, f'{NATIVE_TAG} peels to {peel}, not the native commit {native}')
    code, tag_object = git(repository, 'rev-parse', NATIVE_TAG)
    code, _ = git(repository, 'merge-base', '--is-ancestor', remote_main, carrier)
    require(code == 0, f'the carrier {carrier} does not descend from the expected remote main {remote_main}')
    return native, tag_object, carrier, remote_main


def committed_dispositions(repository, name, path, carrier):
    """({commit, path, sha256}, bytes) of the disposition record at name:path, where the commit `name` is an ancestor
    of the carrier, or a Refusal."""
    record_commit = commit(repository, name, 'disposition record commit')
    require(isinstance(path, str) and path and not path.startswith('/') and '\\' not in path
            and all(part not in ('', '.', '..') for part in path.split('/')),
            f'disposition record path {path!r} is not a relative repository path')
    code, _ = git(repository, 'merge-base', '--is-ancestor', record_commit, carrier)
    require(code == 0, f'the disposition record commit {record_commit} is not an ancestor of the carrier {carrier}')
    code, kind = git(repository, 'cat-file', '-t', f'{record_commit}:{path}')
    require(code == 0 and kind == 'blob', f'{path} is not a file at the disposition record commit {record_commit}')
    proc = subprocess.run([*GIT, '-C', str(repository), 'cat-file', 'blob', f'{record_commit}:{path}'],
                          capture_output=True)
    require(proc.returncode == 0, f'git cannot read {record_commit}:{path}')
    return ({'commit': record_commit, 'path': path, 'sha256': hashlib.sha256(proc.stdout).hexdigest()},
            proc.stdout)


def decided_status(decision_path, native, carrier, remote_main, evidence, dispositions):
    """PASSED with the decision row, or a Refusal; NOT_QUALIFIED when no decision is given."""
    if decision_path is None:
        return NOT_QUALIFIED, None
    row, raw = bound_file(decision_path, 'decision record')
    try:
        decision = json.loads(raw)
    except ValueError:
        raise Refusal('decision record is not JSON')
    require(isinstance(decision, dict) and decision.get('kind') == DECISION_KIND,
            f'decision record is not of kind {DECISION_KIND}')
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


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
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
        require(not args.out.exists() and not args.out.is_symlink(), f'output exists: {args.out}')
        native, tag_object, carrier, remote_main = subjects(args)
        scope, _ = bound_file(args.scope_record, 'scope record')
        by_commit = args.dispositions_commit is not None or args.dispositions_path is not None
        require(by_commit != (args.dispositions is not None),
                'give the disposition record either as a file (--dispositions) or by commit and repository path '
                '(--dispositions-commit, --dispositions-path), not both and not neither')
        if by_commit:
            require(args.dispositions_commit is not None and args.dispositions_path is not None,
                    'the disposition record by commit needs both --dispositions-commit and --dispositions-path')
            dispositions, raw = committed_dispositions(args.repository, args.dispositions_commit,
                                                       args.dispositions_path, carrier)
        else:
            dispositions, raw = bound_file(args.dispositions, 'disposition record')
        require(json.loads(raw).get('kind') == 'stdo.successor-dispositions/2', 'disposition record has the wrong kind')
        evidence = [bound_file(p, 'evidence file')[0] for p in args.evidence]
        require(len({e['path'] for e in evidence}) == len(evidence), 'an evidence file is given twice')
        status, decision = decided_status(args.decision, native, carrier, remote_main, evidence, dispositions)
    except (Refusal, OSError, ValueError) as error:
        print(json.dumps({'status': 'refused', 'reason': str(error)}), file=sys.stderr)
        return 2
    value = {
        'kind': KIND, 'version': VERSION, 'status': status,
        'native': native, 'tag_object': tag_object, 'carrier': carrier, 'expected_remote_main': remote_main,
        'scope_record': scope, 'dispositions_record': dispositions,
        'evidence': evidence, 'decision': decision,
        'qualified_files': evidence + [decision] if status == PASSED else [],
        'written_by': f'releases/{VERSION}/tools/qualification_record.py',
        'limits': ['The status is the decision record\'s, bound to the evidence digests; this tool qualifies '
                   'nothing.' if status == PASSED else
                   'No decision record was given: the status supports only that the evidence files exist with '
                   'these digests; prepare and the final cohort record refuse it.',
                   'expected_remote_main is the operator\'s reading of the remote main; prepare refuses when the '
                   'remote main differs at prepare time.']}
    args.out.write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n')
    data = args.out.read_bytes()
    print(json.dumps({'status': status, 'out': str(args.out), 'sha256': hashlib.sha256(data).hexdigest(),
                      'qualified_files': len(value['qualified_files'])}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
