#!/usr/bin/env python3
"""Read the exact public GitHub release of 3.3.0-rc.30 back and verify every downloaded asset byte.

Carried from releases/3.1.0-rc.3/tools/public_readback.py for RELEASE section 3, Immutable RC publication,
step 9, and section 7 ("Post-publication qualification verifies the same relation from remote refs and
refuses a partial cohort"). It runs after the atomic ref transaction and the release upload, with network
access, as the act of publication; the build never runs it against the network.

It reads the release by id, requires the cut tag, a normal (not draft, not prerelease) release and exactly
the assets of the final expected-asset list (expected_assets.py final), downloads each asset and requires
its bytes and SHA-256 to equal both that list and GitHub's own size and digest metadata. It writes the
release metadata, the acquisition attempts and ASSET_READBACK.json into a new directory.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import time
import urllib.error
import urllib.request

VERSION = '3.3.0-rc.30'
TAG = f'specification_methodology/v{VERSION}'
API = 'https://api.github.com/repos/foolishimp/specification_methodology/releases/'


class Refusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Refusal(reason)


def expected_rows(expected):
    """{name: row} of a final expected-asset list, or a Refusal."""
    require(expected.get('kind') == 'stdo.expected-public-assets/1' and expected.get('version') == VERSION,
            'the expected-asset list has the wrong kind or version')
    rows = expected.get('assets') or []
    require(rows and all(isinstance(r.get('bytes'), int) and isinstance(r.get('sha256'), str) for r in rows),
            'the expected-asset list is a draft: an asset has no bytes or digest')
    names = [r['name'] for r in rows]
    require(len(set(names)) == len(names), 'the expected-asset list repeats an asset')
    return {r['name']: r for r in rows}


def readback(release_id, expected, out, opener=urllib.request.urlopen, pause=time.sleep):
    """Verify the public release against the expected rows; write the evidence into `out`. Returns the result."""
    rows_expected = expected_rows(expected)
    out.mkdir(parents=True, exist_ok=False)
    attempts = []

    def get(url):
        accept = 'application/octet-stream' if '/download/' in url else 'application/vnd.github+json'
        for attempt in range(1, 4):
            try:
                request = urllib.request.Request(url, headers={'User-Agent': 'STDO-exact-public-readback/3.3',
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

    raw = get(API + str(release_id))
    (out / 'RELEASE_API.json').write_bytes(raw)
    release = json.loads(raw)
    require(release.get('id') == release_id and release.get('tag_name') == TAG and release.get('draft') is False
            and release.get('prerelease') is False, 'wrong release identity or public status')
    assets = {asset['name']: asset for asset in release.get('assets', [])}
    require(len(assets) == len(release.get('assets', [])) and set(assets) == set(rows_expected),
            'the public asset set differs from the expected-asset list')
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


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--release-id', type=int, required=True)
    parser.add_argument('--expected', type=Path, required=True, help='the final list of expected_assets.py')
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        result = readback(args.release_id, json.loads(args.expected.read_text()), args.out)
    except Refusal as refusal:
        print(f'refused: {refusal}')
        return 2
    print(json.dumps({'valid': True, 'release_id': result['release_id'], 'assets': len(result['assets']),
                      'url': result['url']}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
