"""T-039 isolated intake. Run with python3.13 -IB. No caller-supplied checkout."""
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import time

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
MAIN = ROOT / 'build_tenants/main'
DEFINITION = 'stdo_app_builder.json'
BOARD = [DEFINITION, 'specification/REFERENCE_FRAME_BASIS.md',
         *('.stdo-builder/' + n for n in ['settings.json', 'graph.json', 'registry.json', '.gitignore'])]
LANES = '.ai-workspace/tickets'
LOCAL = '.stdo-builder/local'
BASE = 'c41f1b69563a95fa7e8306886c084a831fffbb9a1049034acab812ea199cb3ae'
METHOD = '1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba'
VERSION = '3.3.3-dev.w52b.g771c83dda8'
MANIFEST = '333db4807d375d2ab4615b263b70997cbe9fa647d115679baef8599721b512b5'
SYNTHETIC = '1f2fbe195af7fa3073c4102ff8b64e7c84677db6be342809e022364d980cb4e5'
NODE = Path('/opt/homebrew/bin/node').resolve()
GIT = Path('/Library/Developer/CommandLineTools/usr/bin/git')
ENV = dict(PATH=f'{NODE.parent}:{GIT.parent}:/usr/bin:/bin', GIT_CONFIG_NOSYSTEM='1',
           GIT_CONFIG_GLOBAL='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_ALLOW_PROTOCOL='',
           GIT_OPTIONAL_LOCKS='0', GIT_CONFIG_COUNT='2', GIT_CONFIG_KEY_0='core.hooksPath',
           GIT_CONFIG_VALUE_0='/dev/null', GIT_CONFIG_KEY_1='core.fsmonitor', GIT_CONFIG_VALUE_1='false')
EMPTY = 'No ticket is on the board.\nThe event log was not found.\n'


def check(ok, why):
    if not ok:
        raise ValueError(why)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def unique(items):
    check(len(dict(items)) == len(items), 'duplicate JSON key')
    return dict(items)


def parse(data):
    return json.loads(data.decode('utf8'), object_pairs_hook=unique)


def encode(value):
    return (json.dumps(value, indent=2, ensure_ascii=False) + '\n').encode()


def read(p, expected=None):
    s = p.lstat()
    check(p.is_absolute() and p.resolve(strict=True) == p and stat.S_ISREG(s.st_mode)
          and s.st_nlink == 1, 'unsafe file')
    data = p.read_bytes()
    check(expected is None or sha(data) == expected, 'digest mismatch at ' + p.name)
    return data


def tree(root):
    check(root.resolve(strict=True) == root and root.is_dir(), 'unsafe tree')
    h = hashlib.sha256()
    for p in sorted(root.rglob('*')):
        check(not p.is_symlink(), 'linked entry')
        if not p.is_dir():
            h.update(str(p.relative_to(root)).encode() + b'\0' + hashlib.sha256(read(p)).digest())
    return h.hexdigest()


def sync(folder):
    fd = os.open(folder, os.O_RDONLY)
    try:
        os.fsync(fd)
    finally:
        os.close(fd)


def save(p, data):
    with p.open('xb') as f:
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    p.chmod(0o400)
    sync(p.parent)
    check(read(p) == data, 'readback mismatch')


def command(cwd, *args):
    result = subprocess.run(args, cwd=cwd, env=ENV, stdin=subprocess.DEVNULL,
                            capture_output=True, timeout=40)
    check(result.returncode == 0, f'{Path(args[0]).name} {args[1]} failed ({result.returncode})')
    return result.stdout.decode('utf8')


def pins():
    doc = parse(read(HERE.parent / '01-baseline/manifest.json', BASE))
    return {k.removeprefix('app_builder/'): v['sha256'] for k, v in doc['files'].items()
            if k.startswith('app_builder/')}


def preview(packet, expected):
    files = pins()
    for name in ['package.json', 'code/executive/builder.mjs', 'code/executive/files.mjs',
                 'code/executive/review.ts', 'code/executive/history.ts', 'code/executive/project.ts',
                 'code/projects/model.ts', 'code/projects/state.ts']:
        read(MAIN / name, files['build_tenants/main/' + name])
    for d in ['code', 'code/projects', 'code/executive']:
        for n in ['package.json', 'node_modules']:
            check(not os.path.lexists(MAIN / d / n), 'unexpected module resolution')
    check(tree(MAIN / 'node_modules/zod') ==
          '9e0a21817097fc811e269117d0784b96ef38f03a191eecc1a63290a86b5b496d', 'Zod drift')
    read(NODE, 'fe1c0128a4c0163b034ec06b8b290494830ccb49922b5ce9ca4edf497a083e5f')
    raw = read(packet)
    check(packet.name == 'review.json' and len(raw) <= 16 * 1024**2, 'packet file or size')
    parse(raw)
    p = parse(command(MAIN, NODE, 'code/executive/builder.mjs', 'preview', packet).encode())
    check(read(packet) == raw and p['status'] == 'preview' and
          p['sha256'] == sha(p['words'].encode()) == expected, 'proposal or packet mismatch')
    return sha(raw), p


def installation():
    check(not any(k.startswith('STDO_BUILDER_SESSION_') for k in os.environ)
          and 'STDO_G7_SANDBOX' not in os.environ, 'managed session or bridge')
    read(GIT, '5c5d6527325adcf024e229a9eb540cc0bdd21e1e23ce8f125cf3d8b3704e2659')
    files = pins()
    for name in [*BOARD, 'specification/requirements/STDO_4.md', 'contracts/stdo4/INPUTS.sha256']:
        read(ROOT / name, files[name])
    host = ROOT / '.agents/stdo-skills/decision.py'
    read(host, '4627687ed3d6eac06e305ba06ec3b3baece1e1b397f06930c1dca2b0c8e2f80c')
    manager = Path(command(ROOT, sys.executable, '-IB', host, '--manager').strip())
    store = manager.parents[1] / 'store'
    check(str(store) == os.environ['STDO_STORE'], 'Method store')
    read(manager, '5b3d058a212321cc62a315237bc68132e5fe6ae1b6ce8b160efbb15b44f2e8e1')
    read(store / 'releases/v3.3.6/manifest.json', METHOD)
    result = json.loads(command(ROOT, manager, 'status', '--definition', DEFINITION, '--verify'))
    check(result['installed'] and result['valid'] and not result['failures'] and
          result['definition'] == str(ROOT / DEFINITION) and result['manifest_sha256'] == METHOD
          and result['basis'] == 'stdo://releases/v3.3.6/', 'Method verification')
    prefix = Path(os.environ['STDO_BUILDER_PREFIX'])
    base = prefix / 'lib/stdo-builder' / ('stdo-builder-' + VERSION)
    manifest = parse(read(base / 'manifest.json', MANIFEST))
    check(manifest['version'] == VERSION and manifest['product'] == 'stdo-builder', 'Builder version')
    members = {x['path'].removeprefix('lib/'): x['sha256'] for x in manifest['files']
               if x['path'].startswith('lib/') or x['path'] not in ('install.sh', 'CONTEXT_BINDING.example.json')}
    names = set()
    for p in base.rglob('*'):
        check(not p.is_symlink(), 'Builder link')
        if not p.is_dir() and p != base / 'manifest.json':
            names.add(str(p.relative_to(base)))
    check(names == members.keys(), 'Builder inventory')
    for name, digest in members.items():
        read(base / name, digest)
    cli = prefix / 'bin/stdo-builder'
    read(cli, 'dfd529e909f2190c2b0ba1dc730adce753565373b8ffa6ac4a35e6f3dbc9005c')
    check(str(base / 'src/programs/cli.js') in read(cli).decode(), 'Builder entry point')
    return cli


def private(case):
    s = case.lstat()
    check(case.parent == Path('/private/tmp') and re.fullmatch(r'mv-intake-[a-zA-Z0-9_-]{8,}', case.name)
          and case.resolve(strict=True) == case and stat.S_ISDIR(s.st_mode)
          and s.st_uid == os.getuid() and stat.S_IMODE(s.st_mode) == 0o700, 'private case required')
    check(not os.path.lexists(case / 'REVOKED') and not os.path.lexists(case / '.git'), 'revoked or checkout')


def authorize(case, expected, grant_sha):
    private(case)
    packet, p = preview(case / 'review.json', expected)
    grant = parse(read(case / 'grant.json', grant_sha))
    synthetic = packet == SYNTHETIC
    check(set(grant) == {'case', 'scope', 'packet', 'proposal', 'authority', 'qa', 'expires'}
          and grant['case'] == case.name and grant['scope'] == 'one-private-backlog-ticket/1'
          and grant['packet'] == packet and grant['proposal'] == expected
          and type(grant['expires']) is int and time.time() < grant['expires'], 'grant scope or expiry')
    if synthetic:
        check(grant['authority'] == 'T-039-synthetic' and grant['qa'] is None, 'synthetic grant')
    else:
        for field in ('authority', 'qa'):
            check(re.fullmatch('[a-f0-9]{64}', grant[field]), 'missing grant or QA pin')
            check(read(case / (field + '.txt'), grant[field]).strip(), 'empty grant or QA record')
        check(grant['authority'] != grant['qa'], 'separate authority and QA records required')
    private(case)
    check(time.time() < grant['expires'] and sha(read(case / 'review.json')) == packet
          and sha(read(case / 'grant.json')) == grant_sha, 'expired or changed input')
    return packet, p


def git(root, *args):
    return command(root, GIT, *args).rstrip('\n')


def fixture(root):
    # Exclusive parent and child creation. Never initialise, repair or clean an existing repo.
    root.mkdir()
    for lane in ['backlog', 'active', 'completed']:
        (root / LANES / lane).mkdir(parents=True)
    files = pins()
    for name in BOARD:
        (root / name).parent.mkdir(exist_ok=True)
        save(root / name, read(ROOT / name, files[name]))
    git(root, 'init', '--template=', '--initial-branch=main', '-q')
    git(root, 'add', '--', *BOARD)
    git(root, '-c', 'user.name=Offline fixture', '-c', 'user.email=fixture@example.invalid',
        'commit', '-qm', 'Isolated intake fixture')


def check_board(root, ticket=None):
    files = pins()
    extra = set() if not ticket else {f'{LANES}/backlog/{ticket}.md', f'{LOCAL}/written/{ticket}',
                                       f'{LOCAL}/events.log'}
    actual = set()
    for p in root.rglob('*'):
        check(not p.is_symlink() and p.stat().st_uid == os.getuid(), 'foreign or linked board entry')
        name = str(p.relative_to(root))
        if p.is_file():
            check(p.stat().st_nlink == 1, 'linked board file')
            if not name.startswith('.git/'):
                actual.add(name)
        else:
            check(p.is_dir(), 'special board entry')
    check(actual == set(BOARD) | extra, 'unexpected board contents')
    for name in BOARD:
        read(root / name, files[name])
    check(not any((root / '.git' / n).exists() for n in
                  ['hooks', 'objects/info/alternates', 'commondir', 'worktrees']), 'non-private git')
    check(git(root, 'rev-parse', '--show-toplevel') == str(root) and
          git(root, 'branch', '--show-current') == 'main' and not git(root, 'remote')
          and git(root, 'status', '--porcelain=v1', '--untracked-files=all') ==
          (f'?? {LANES}/backlog/{ticket}.md' if ticket else ''), 'wrong git target or changes')
    s = root.stat()
    return dict(head=git(root, 'rev-parse', 'HEAD'), git=tree(root / '.git'),
                checkout=sha(f'{s.st_dev}/{s.st_ino}'.encode()))


REGISTRY = '49376bcca4b56b72222e57c91b6e9395782aac0aeae398aef2eb08f9e8454f15'


def basis():
    files = pins()
    return dict(method='stdo://releases/v3.3.6/', methodManifest=METHOD, builder=VERSION,
                builderManifest=MANIFEST, baseline=BASE, binding={n: files[n] for n in BOARD})


def take(case, expected, grant_sha):
    packet, p = authorize(case, expected, grant_sha)
    cli = installation()
    attempt = case / 'attempt'
    check(not os.path.lexists(attempt), 'already reserved')
    check({f.name for f in case.iterdir()} ==
          {'review.json', 'grant.json'} | (set() if packet == SYNTHETIC else {'authority.txt', 'qa.txt'}),
          'unexpected case contents')
    attempt.mkdir()
    sync(case)
    root = attempt / 'app_builder'
    fixture(root)
    origin = check_board(root)
    before = command(root, cli, 'show', '.')
    registry = command(root, cli, 'registry', '.')
    check(before == EMPTY and sha(registry.encode()) == REGISTRY, 'initial board or registry')
    record = dict(format='multiverse.private-backlog/1', basis=basis(), origin=origin, packet=packet,
                  grant=grant_sha, proposal=expected, before=before, registry=registry, reserved=int(time.time()))
    save(attempt / 'before.json', encode(record))
    check(cli == installation() and check_board(root) == origin and not (root / LOCAL).exists()
          and read(attempt / 'before.json') == encode(record), 'drift before effect')
    check(authorize(case, expected, grant_sha) == (packet, p), 'review changed')
    # Sole ticket call. Even interruption before the first byte of a reply consumes the reservation.
    reply = command(root, cli, 'ticket', '.', p['words'])
    save(attempt / 'reply.txt', reply.encode())


def observe(case, expected, grant_sha):
    packet, p = authorize(case, expected, grant_sha)
    attempt = case / 'attempt'
    root = attempt / 'app_builder'
    before = parse(read(attempt / 'before.json'))
    check(set(before) == {'format', 'basis', 'origin', 'packet', 'grant', 'proposal', 'before',
                          'registry', 'reserved'} and before['format'] == 'multiverse.private-backlog/1'
          and type(before['reserved']) is int and 0 < before['reserved'] <= time.time()
          and before['basis'] == basis() and before['packet'] == packet and before['proposal'] == expected
          and before['grant'] == grant_sha and before['before'] == EMPTY
          and sha(before['registry'].encode()) == REGISTRY, 'attempt mismatch')
    check(tree(root / '.git') == before['origin']['git'], 'Git state changed')
    folder = root / LOCAL / 'written'
    check(folder.resolve(strict=True) == folder, 'linked record')
    name, = [f.name for f in folder.iterdir()]
    check(re.fullmatch(r'\d{6}-\d{6}-[a-f0-9]{4}-[a-z0-9-]+', name), 'ticket name')
    path = f'{LANES}/backlog/{name}.md'
    check(check_board(root, name) == before['origin'], 'different origin')
    cli = installation()
    check(authorize(case, expected, grant_sha) == (packet, p), 'changed before status')
    after = command(root, cli, 'show', '.')
    check(after == f'The tickets:\n- {name}: backlog\nThe event log is at {LOCAL}/events.log.\n',
          'board readback mismatch')
    ticket = read(root / path, expected)
    written = read(folder / name).decode()
    check(ticket == p['words'].encode() and written == git(root, 'hash-object', '--no-filters', path) + '\n'
          and written[:4] == name[14:18], 'ticket or Builder marker mismatch')
    reply_file = attempt / 'reply.txt'
    reply = read(reply_file).decode() if os.path.lexists(reply_file) else None
    check(reply is None or reply == f'The ticket {name} is written in the backlog, at {path}.\n'
          'Next: start a run, stdo-builder run ..\n', 'reply mismatch')
    check(check_board(root, name) == before['origin'], 'changed during observation')
    receipt = dict(attempt=before, after=after, path=path, written=written,
                   reply=reply, replyState='unknown' if reply is None else 'acknowledged',
                   observed=int(time.time()), status='historical-backlog-observation')
    return receipt, p, ticket


def export(case, receipt, p, ticket):
    proof = case / 'proof'
    proof.mkdir()
    sync(case)
    for name, data in [('ticket.md', ticket), ('ticket.sha256', (p['sha256']+'  ticket.md\n').encode()),
                       ('preview.json', encode(p)), ('receipt.json', encode(receipt))]:
        save(proof / name, data)
    proof.chmod(0o500)
    # Only the newly created fixture is sealed. No action ever edits a ticket's contents.
    root = case / 'attempt/app_builder'
    for f in root.rglob('*'):
        check(not f.is_symlink(), 'linked entry during seal')
        if f.is_file():
            check(f.stat().st_nlink == 1, 'shared file during seal')
            f.chmod(0o400)
        elif f.is_dir():
            f.chmod(0o500)
    root.chmod(0o500)
    sync(case)


def main(args):
    os.umask(0o077)
    check(len(args) == 4 and args[0] in ('take', 'status', 'recover'),
          'use take|status|recover CASE PROPOSAL_SHA256 GRANT_SHA256')
    verb, directory, expected, grant = args
    case = Path(directory)
    if verb == 'take':
        take(case, expected, grant)
    receipt, p, ticket = observe(case, expected, grant)
    if verb != 'status':
        check(authorize(case, expected, grant) == (receipt['attempt']['packet'], p), 'changed before export')
        export(case, receipt, p, ticket)
    print(json.dumps(dict(status='observed', ticket=receipt['path'], sha256=sha(ticket),
                          reply=receipt['replyState'], receiptSHA256=sha(encode(receipt))
                          if verb != 'status' else None)))


if __name__ == '__main__':
    try:
        main(sys.argv[1:])
    except Exception as e:
        reason = str(e) if type(e) is ValueError and len(str(e)) < 90 else type(e).__name__
        print('No confirmation. ' + reason + '. Keep the original case. Never retry a write.', file=sys.stderr)
        sys.exit(2)
