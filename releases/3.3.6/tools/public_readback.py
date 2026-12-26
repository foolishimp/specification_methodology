#!/usr/bin/env python3
"""Read a release's public GitHub release back and verify every downloaded asset byte.

Staged successor of package C's public_readback.py, proposed and unaccepted: the tag is the identity's native tag
(specification_methodology/v<major>.<minor>.<patch> for stable-v1), and the release metadata is decided by the pure
`check_release`, which a test feeds data, never a response. No test here passes an opener.

Successor of releases/3.3.1-rc.1/tools/public_readback.py, for any release folder. The release identity and the
GitHub repository come from COHORT_INPUTS.json as the carrier commits it (`repository`,
https://github.com/<owner>/<name>.git). It runs after the atomic ref transaction and the release upload, with
network access, as the act of publication; nothing else runs it against the network.

It reads the release by id, requires the cut tag, a normal release (draft false, prerelease false) and exactly the
assets of the final expected-asset list, downloads each asset and requires its bytes and SHA-256 to equal both that
list and GitHub's own size and digest metadata. It writes the release metadata, the acquisition attempts and
ASSET_READBACK.json into a new directory. The opener is the one network boundary; a test passes its own.
"""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import sys
import time
import urllib.error
import urllib.request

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
GITHUB = re.compile(r'https://github\.com/(?P<owner>[A-Za-z0-9_.-]+)/(?P<name>[A-Za-z0-9_.-]+?)(?:\.git)?')


class Refusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Refusal(reason)


def release_target(selection, identity):
    """(tag name, API base) of a release, or a Refusal."""
    match = GITHUB.fullmatch(str(selection.get('repository')))
    require(match is not None, f'the selection\'s repository {selection.get("repository")!r} is not a GitHub URL')
    return (identity.native_tag[len('refs/tags/'):],
            f'https://api.github.com/repos/{match["owner"]}/{match["name"]}/releases/')


def expected_rows(expected, identity):
    require(isinstance(expected, dict) and expected.get('kind') == 'stdo.expected-public-assets/1'
            and expected.get('version') == identity.version, 'the expected-asset list has the wrong kind or version')
    rows = expected.get('assets') or []
    require(rows and all(isinstance(r.get('bytes'), int) and isinstance(r.get('sha256'), str) for r in rows),
            'the expected-asset list is a draft: an asset has no bytes or digest')
    names = [r['name'] for r in rows]
    require(len(set(names)) == len(names), 'the expected-asset list repeats an asset')
    return {r['name']: r for r in rows}


def check_release(release, release_id, tag, rows_expected):
    """The release metadata as data: the release by id, the cut tag's, a normal release (draft and prerelease JSON
    false), and exactly the expected assets, each once. Returns the assets by name."""
    require(isinstance(release, dict) and release.get('id') == release_id and release.get('tag_name') == tag
            and release.get('draft') is False and release.get('prerelease') is False,
            'wrong release identity or public status: the release must be the cut tag\'s, neither draft nor '
            'pre-release')
    listed = release.get('assets', [])
    require(isinstance(listed, list) and all(isinstance(a, dict) and isinstance(a.get('name'), str) for a in listed),
            'the release lists no assets')
    assets = {asset['name']: asset for asset in listed}
    require(len(assets) == len(listed) and set(assets) == set(rows_expected),
            'the public asset set differs from the expected-asset list')
    return assets


def readback(release_id, expected, out, tag, api, identity, opener=urllib.request.urlopen, pause=time.sleep):
    rows_expected = expected_rows(expected, identity)
    out.mkdir(parents=True, exist_ok=False)
    attempts = []

    def get(url):
        accept = 'application/octet-stream' if '/download/' in url else 'application/vnd.github+json'
        for attempt in range(1, 4):
            try:
                request = urllib.request.Request(url, headers={'User-Agent': 'STDO-exact-public-readback',
                                                               'Accept': accept})
                with opener(request, timeout=120) as response:
                    data = response.read()
                    attempts.append({'url': url, 'attempt': attempt, 'status': response.status,
                                     'bytes': len(data), 'final_url': response.url})
                    return data
            except (urllib.error.URLError, TimeoutError) as error:
                attempts.append({'url': url, 'attempt': attempt, 'error': str(error)})
                if attempt == 3:
                    raise
                pause(attempt * 2)
            finally:
                (out / 'ACQUISITION.json').write_text(json.dumps(attempts, indent=2) + '\n')

    raw = get(api + str(release_id))
    (out / 'RELEASE_API.json').write_bytes(raw)
    release = json.loads(raw)
    assets = check_release(release, release_id, tag, rows_expected)
    rows = []
    downloads = out / 'assets'
    downloads.mkdir()
    for name, asset in sorted(assets.items()):
        data = get(asset['browser_download_url'])
        digest = hashlib.sha256(data).hexdigest()
        require(len(data) == rows_expected[name]['bytes'] and digest == rows_expected[name]['sha256'],
                'downloaded asset differs from the expected-asset list: ' + name)
        require(len(data) == asset.get('size') and asset.get('digest') == 'sha256:' + digest,
                'GitHub asset metadata differs: ' + name)
        (downloads / name).write_bytes(data)
        rows.append({'name': name, 'id': asset.get('id'), 'bytes': len(data), 'sha256': digest,
                     'url': asset['browser_download_url']})
    result = {'kind': 'stdo.public-asset-readback/1', 'release_id': release['id'], 'url': release.get('html_url'),
              'tag': release['tag_name'], 'authentication': 'none; public HTTPS GET', 'assets': rows, 'valid': True}
    (out / 'ASSET_READBACK.json').write_text(json.dumps(result, indent=2) + '\n')
    return result


def main(argv=None, repository=None, opener=urllib.request.urlopen):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--release', required=True)
    parser.add_argument('--repository', type=Path, required=True)
    parser.add_argument('--carrier', required=True)
    parser.add_argument('--release-id', type=int, required=True)
    parser.add_argument('--expected', type=Path, required=True, help='the final list of expected_assets.py')
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        repository = repository or rg.Repository(args.repository)
        selection, _, identity = rb.committed_selection(repository, args.carrier, args.release)
        tag, api = release_target(selection, identity)
        result = readback(args.release_id, json.loads(args.expected.read_text()), args.out, tag, api, identity,
                          opener=opener)
    except (Refusal, rb.BasisRefusal, rg.GitRefusal) as refusal:
        print(f'refused: {refusal}')
        return 2
    print(json.dumps({'valid': True, 'release_id': result['release_id'], 'assets': len(result['assets']),
                      'url': result['url']}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
