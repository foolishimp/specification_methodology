#!/usr/bin/env python3.13
"""Preflight the selected Product and host tools before writing a project."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

prefix = Path(__file__).resolve().parents[1]
manager = prefix / 'bin/stdo'
skills = prefix / 'products/stdo_skills'
installer = skills / 'scripts/manage_skills.py'
method = prefix / 'store/releases/v3.3.6'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('action', choices=['plan', 'install'])
parser.add_argument('definition', type=Path)
parser.add_argument('host', choices=['codex', 'claude', 'both'])
args = parser.parse_args()
definition = args.definition.absolute()
clients = ['codex', 'claude'] if args.host == 'both' else [args.host]

def run(*cmd):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode:
        sys.exit(res.stderr or res.stdout or 'Project check failed.')
    return json.loads(res.stdout)

def bootstrap(*flags):
    return run(manager, 'bootstrap', '--definition', definition, *flags)

run(manager, 'status', '--definition', definition, '--verify')
plan = bootstrap('--dry-run')
targets = [Path(row['target']) for row in plan['targets']]
if not targets or len({t.parent for t in targets}) != 1:
    sys.exit('Select one project root or use the individual manager and Skills commands.')
project = targets[0].parent
expected = {'codex': project/'AGENTS.md', 'claude': project/'CLAUDE.md'}
if (len(targets) != len(set(targets)) or not set(targets) <= set(expected.values())
        or any(expected[c] not in targets for c in clients)):
    sys.exit('Check the declared host targets. Use the individual commands for custom targets.')

# The manager checks exact marker pairs. Two lost delimiters can leave an
# old block that otherwise looks like local instructions on first install.
for target in targets:
    if not target.is_file():
        continue
    data = target.read_bytes()
    outside, start, rest = data.partition(b'<!-- STDO_BOOTSTRAP_START -->')
    if start:
        outside += b'\n' + rest.partition(b'<!-- STDO_BOOTSTRAP_END -->')[2]
    for line in outside.splitlines():
        line = line.strip()
        if line == b'## STDO Bootstrap' or line.startswith(b'<!-- STDO_BOOTSTRAP_'):
            sys.exit(f'Possible orphaned bootstrap markers or instructions in {target}. '
                     'Inspect local text and reconcile the block before retrying.')

def manage(verb, client, *extra, workspace=project):
    return run(sys.executable, '-IB', installer, verb, '--host', client,
               '--workspace', workspace, *extra)

inputs = ['--package', skills, '--stdo', manager, '--method-root', method,
          '--purpose-context', prefix/'products/purpose_context', '--definition', definition]

def verify(client, digest):
    return manage('verify', client, '--receipt-sha256', digest)

def preflight(client):
    base = project / ('.agents' if client == 'codex' else '.claude')
    receipt = base / 'stdo-skills.receipt.json'
    if not receipt.is_file() or receipt.is_symlink():
        result = manage('plan', client, *inputs)
        print(client, 'Skills plan', ', '.join(result['roots']), flush=True)
        return False

    # Use the pinned installer to derive the exact receipt independently of
    # the checkout. Its digest binds the package, host, paths and file bytes.
    with TemporaryDirectory() as scratch:
        expected = manage('install', client, *inputs, workspace=Path(scratch).resolve(strict=True))
    digest = expected['receipt_sha256']
    verify(client, digest)
    if any(row['action'] != 'unchanged' for row in plan['targets']):
        sys.exit('Startup blocks differ. Inspect and reconcile with stdo bootstrap before retrying.')
    print(client, 'Skills already installed and verified', flush=True)
    print(json.dumps({'status': 'already_installed', 'host': client, 'receipt': str(receipt),
                      'receipt_sha256': digest}), flush=True)
    return True

if args.action == 'plan':
    print(json.dumps({'project': str(project), 'bootstrap': plan}, indent=2), flush=True)
# Check every selected host before changing any project file.
pending = [client for client in clients if not preflight(client)]
if args.action == 'install':
    if any(row['action'] != 'unchanged' for row in plan['targets']):
        applied = bootstrap()
        print(json.dumps({'project': str(project), 'bootstrap': applied}, indent=2), flush=True)
    current = bootstrap('--check')
    if not current['current']:
        sys.exit('Startup blocks could not be verified.')
    print(json.dumps({'bootstrap_verified': True, 'targets': current['targets']}), flush=True)
    for client in pending:
        receipt = manage('install', client, *inputs)
        print(json.dumps(receipt), flush=True)
        check = verify(client, receipt['receipt_sha256'])
        print(client, check['status'], flush=True)
