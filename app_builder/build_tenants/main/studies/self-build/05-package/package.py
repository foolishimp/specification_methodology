"""Reconstitute a private study or check its retained offline inventory."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
S = HERE.parent
PINS = ('1062bc5fa72a9dc02b98905ec69c41661c85bad64eb9acfe8e99faf9d2af37c6',
        '46ec2b2188a911785d73816a2d704c76f909feea3aad78b02e5531e73e02eae7')
KITS = ('seed', 'successor')
ROOTS = (*KITS, 'review', 'next', 'files', 'index.html', 'try-seed.html', 'try-successor.html')


def require(test, subject):
    if not test:
        raise ValueError(str(subject))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def tree(root):
    require(root.is_dir() and not root.is_symlink(), root)
    result = {}
    for path in sorted(root.rglob('*')):
        require(not path.is_symlink(), path)
        if not path.is_dir():
            require(path.is_file(), path)
            result[str(path.relative_to(root))] = digest(path)
    return result


def inventory(out):
    result = {}
    for name in ROOTS:
        path = out / name
        require(not path.is_symlink(), path)
        if name.endswith('.html'):
            result[name] = digest(path)
        else:
            result.update({name + '/' + k: v for k, v in tree(path).items()})
    return ''.join(f'{value}  {key}\n' for key, value in sorted(result.items()))


def inspect(pair, browser, pins):
    report = pair / 'report.json'
    require((digest(report), digest(browser)) == pins, 'report pins')
    a, b = read(report), read(browser)
    require(a['status'] == 'compared' and a['before'] == a['after'], 'assembly')
    require(b['mode'] == 'comparison' and b['result'] == 'satisfied'
            and not b['failures'], 'browser')
    for base, values in [('04s-assembly', a['before']['assembly']),
                         ('04s-assembly', a['before']['inputs']),
                         ('04-spec', a['before']['app']), ('04r-browser', b['inputs'])]:
        for name, sha in values.items():
            require(digest(S / base / name) == sha, name)
    require(len(b['sessions']) == 30, 'session count')
    first, second, repeat_b, repeat_a = a['runs']
    for run, repeat, kit, key, tag in zip(
            (first, second), (repeat_a, repeat_b), KITS, 'AB', ('ed2828d2afb4', 'e5845170a37c')):
        record = run['output']
        require(record == repeat['output'] and record['build'] == tag, kit)
        manifest = pair / kit / 'manifest.json'
        require(digest(manifest) == record['manifest'], manifest)
        m = read(manifest)
        require(m['build'] == tag and tree(pair / kit) ==
                {**m['files'], 'manifest.json': record['manifest']}, kit)
        require(m['files']['index.html'] == record['page'] and
                b['builds'][key] == dict(tag=tag, sha256=record['page']), key)
        sessions = [s for s in b['sessions'] if s['id'] == key]
        require({s['width'] for s in sessions} == {390, 1344} and
                all(not s['faults'] and s['htmlSHA256'] == record['page'] for s in sessions), key)


def node(script, *args):
    return subprocess.check_output(['node', script, *args])


def generate(pair, browser, out, pins):
    inspect(pair, browser, pins)
    original, follow = S / '04-spec', S / '05-next'
    first = read(original / 'project.json')['applications']
    apps = read(follow / 'project.json')['applications']
    require(len(first) == 1 and len(apps) == 2 and first[0] == apps[0], 'original history')
    reviews = []
    for kit, source in zip(KITS, (original, follow)):
        packet = source / 'packet/review.json'
        review = read(packet)['review']
        identity = review['id']
        history = apps[len(reviews)]
        require(history['current'] == identity and review in history['reviews'], identity)
        project = source / 'project.json'
        result = json.loads(node(pair / kit / 'proxy.mjs', 'verify', '--project', project,
                                 '--expect-project', digest(project), '--app', review['brief']['id'],
                                 '--expect', identity))
        require(result['status'] == 'verified', project)
        verified = json.loads(node(pair / kit / 'proxy.mjs', 'verify', '--packet', packet,
                                   '--expect', identity))
        require(verified['status'] == 'verified', packet)
        preview = json.loads(node(pair / kit / 'builder.mjs', 'preview', packet))
        require(preview['review'] == identity and preview['words'].encode() ==
                (source / 'packet/proposal.txt').read_bytes(), packet)
        reviews.append(review)
    require(reviews[0]['brief']['id'] != reviews[1]['brief']['id'] and
            'scroll' in preview['words'].lower(), 'distinct scroll proposal')
    sources = {'models.json': S / '02-model/models.json', 'project.json': S / '02-model/project.json',
               'application.json': original / 'project.json', 'next.json': follow / 'project.json',
               'specification.txt': original / 'APP_SPECIFICATION.md',
               'proposal.txt': original / 'packet/proposal.txt',
               'next-proposal.txt': follow / 'packet/proposal.txt',
               'comparison.json': browser, 'builds.json': pair / 'report.json'}
    require(not pair.is_relative_to(out) and not out.is_relative_to(pair), 'separate output')
    out.mkdir(exist_ok=True)
    for name in ROOTS:
        require(not (out / name).exists() and not (out / name).is_symlink(), out / name)
    (out / 'files').mkdir()
    for name, path in sources.items():
        shutil.copyfile(path, out / 'files' / name)
    for kit, source, target in zip(KITS, (original, follow), ('review', 'next')):
        shutil.copytree(pair / kit, out / kit)
        project = source / 'project.json'
        result = json.loads(node(pair / kit / 'proxy.mjs', 'present', '--project', project,
                                 '--expect-project', digest(project), '--out', out / target))
        require(result['projectSha256'] == digest(project) and
                tree(out / target) == {'index.html': result['htmlSha256']}, target)
        node(S / 'demo/make.mjs', '--app', pair / kit / 'index.html',
             '--out', out / f'try-{kit}.html', '--label', kit)
    node(S / '05-guide/render.mjs', '--pair', pair, '--next', follow, '--out', out / 'index.html')
    inspect(pair, browser, pins)
    for kit in KITS:
        require(tree(pair / kit) == tree(out / kit), kit)
    require(tree(out / 'files') == {k: digest(v) for k, v in sources.items()}, 'offline data')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('out', type=Path)
    cli.add_argument('--check', type=Path, help='read back against an existing SHA256SUMS')
    cli.add_argument('--pair', type=Path)
    cli.add_argument('--browser', type=Path)
    cli.add_argument('--pins', nargs=2, default=PINS, help='independently verified fresh report hashes')
    args = cli.parse_args()
    out = args.out.absolute()
    require(not out.is_symlink(), out)
    if out.resolve() == (S / '../../dist/multiverse-lab/self-build').resolve():
        require(tuple(args.pins) == PINS, 'fresh reports need a separate destination')
    if args.check:
        require(inventory(out) == args.check.read_text(), 'offline inventory differs')
        print('Verified', out)
    else:
        require(args.pair and args.browser, 'supply --pair and --browser')
        generate(args.pair.resolve(), args.browser.resolve(), out, tuple(args.pins))
        print(inventory(out), end='')
