"""Private T-039 archive. Only unpack bytes identical to the checked ZIP."""
import argparse
from hashlib import sha256
from html.parser import HTMLParser
from io import BytesIO
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import tempfile
from zipfile import ZipFile, ZipInfo

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[2] / 'dist/multiverse-lab/self-build'
ARCHIVE = HERE / 'Multiverse.zip'
PACKAGE = 'a8cf9c7364dde0ee98d286a1af34fe90224dcf1382881031b1f3c585d2614ff5'
FULL = '02b8b8e470ba1699304f826ce7215ecbce08ef440b6dfa461b3f5e512fc852e1'
BROWSER = '07ef5aeb49b656583dd0fb922e6787ce9b842efa0b1624ef7177ff343516208a'
SECRET = re.compile(
    rb'-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----|(?:AKIA|ASIA)[A-Z0-9]{16}|'
    rb'github_pat_[\w]{35,}|gh[pousr]_[\w]{30,}|sk-[\w-]{24,}|xox[baprs]-[\w-]{10,}|'
    rb'(?i:bearer\s+[\w.-]{16,}|https?://[^/\s:@]+:[^/\s@]+@|'
    rb"""(?:password|passwd|secret|token|api[_-]?key)["']?\s*[:=]\s*["'][\w./+=-]{12,})""")


def digest(data):
    return sha256(data).hexdigest()


def require(test, reason):
    if not test:
        raise ValueError(reason)


def regular(path):
    info = path.lstat()
    require(stat.S_ISREG(info.st_mode) and info.st_nlink == 1, path)
    return path.read_bytes()


def inventory():
    raw = regular(HERE / 'SHA256SUMS')
    require(digest(raw) == FULL, 'inventory changed')
    lines = raw.splitlines(keepends=True)
    require(digest(b''.join(lines[:48])) == PACKAGE, 'package pin')
    return {line[66:].strip().decode(): line[:64].decode() for line in lines}


def tree(root, pins):
    require(root.resolve() == root and root.is_dir(), root)
    directories = {p.as_posix() for name in pins for p in Path(name).parents}
    data = {}
    for path in root.rglob('*'):
        name = path.relative_to(root).as_posix()
        if stat.S_ISDIR(path.lstat().st_mode):
            require(name in directories, name)
        else:
            require(name in pins, name)
            data[name] = regular(path)
    require({k: digest(v) for k, v in data.items()} == pins, 'tree differs')
    return data


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.targets = []

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            self.targets.append(dict(attrs)['href'])


def inspect(data, pins):
    require({k: digest(v) for k, v in data.items()} == pins, 'member mismatch')
    for name, content in data.items():
        for hit in SECRET.finditer(content):
            # Shipment 42 starter identity, derived in projects/starters/files.mjs.
            require(digest(hit[0]) == 'bebe8698c40b66802b038193242b453aa99716d81bf7d2afba8fd9fb847a93b3'
                    and content[:hit.start()].endswith(b'outputs:["pnl","open","limit"]},'),
                    'possible credential in ' + name)
    for kit in ('seed', 'successor'):
        prefix = kit + '/'
        manifest = json.loads(data[prefix + 'manifest.json'])
        expected = {k.removeprefix(prefix): v for k, v in pins.items()
                    if k.startswith(prefix) and k != prefix + 'manifest.json'}
        require(manifest['files'] == expected, kit)
        print(kit, manifest['build'], len(expected), 'native hashes')
    links = Links()
    links.feed(data['index.html'].decode())
    targets = {href.partition('#')[0] for href in links.targets}
    require(len(links.targets) == 18 and len(targets) == 16 and targets <= pins.keys()
            and {'review/index.html', 'next/index.html', 'world/index.html',
                 'try-seed.html', 'try-successor.html'} <= targets, 'index links')
    print('18 links to 16 local files, no unexplained credential pattern hits')


def pack(data):
    output = BytesIO()
    with ZipFile(output, 'w') as archive:
        for name in sorted(data):
            entry = ZipInfo('Multiverse/' + name)
            entry.create_system = 3
            entry.external_attr = (stat.S_IFREG | 0o600) << 16
            archive.writestr(entry, data[name])
    return output.getvalue()


def verify(raw, pins):
    with ZipFile(BytesIO(raw)) as archive:
        names = ['Multiverse/' + name for name in sorted(pins)]
        require(archive.namelist() == names, 'unsafe or unexpected names')
        data = {}
        for entry in archive.infolist():
            require(entry.compress_type == 0 and entry.file_size == entry.compress_size
                    and stat.S_ISREG(entry.external_attr >> 16), entry.filename)
            data[entry.filename.removeprefix('Multiverse/')] = archive.read(entry)
    inspect(data, pins)
    require(raw == pack(data), 'noncanonical ZIP bytes')
    print(len(data), 'files, ZIP SHA-256', digest(raw), flush=True)


def smoke(raw, pins):
    test = HERE.parent / '05-package/offline.mjs'
    require(digest(regular(test)) == BROWSER, 'browser script changed')
    with tempfile.TemporaryDirectory(prefix='Jim offline ') as tmp:
        parent = Path(tmp).resolve()
        (parent / ARCHIVE.name).write_bytes(raw)
        subprocess.run(['ditto', '-x', '-k', ARCHIVE.name, '.'], cwd=parent, check=True)
        root = parent / 'Multiverse'
        tree(root, pins)
        moved = parent / 'Another parent #2' / 'Study copy'
        moved.parent.mkdir()
        root.rename(moved)
        tree(moved, pins)
        subprocess.run(['node', test, moved], cwd=parent, check=True,
                       env={**os.environ, 'TMPDIR': str(parent)})
        tree(moved, pins)


if __name__ == '__main__':
    os.umask(0o077)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--build', action='store_true')
    parser.add_argument('--browser', action='store_true')
    args = parser.parse_args()
    pins = inventory()
    if args.build:
        require(digest(regular(HERE.parent / '05-package/SHA256SUMS')) == PACKAGE, 'source pin')
        raw = pack(tree(SOURCE, pins))
        verify(raw, pins)
        if not ARCHIVE.exists():
            with ARCHIVE.open('xb') as output:
                output.write(raw)
        require(regular(ARCHIVE) == raw, 'archive differs from source')
    raw = regular(ARCHIVE)
    verify(raw, pins)
    if args.browser:
        smoke(raw, pins)
