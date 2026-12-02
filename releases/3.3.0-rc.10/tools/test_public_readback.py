#!/usr/bin/env python3
"""Tests for public_readback.py with a fake opener; nothing reads the network. The readback refuses a draft
expected-asset list, a wrong tag or publication status, a different asset set, downloaded bytes that differ
from the list, and GitHub metadata that differs from the bytes; a matching release writes its evidence.

Run: python3 -I -B releases/3.3.0-rc.10/tools/test_public_readback.py
"""
import copy
import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import urllib.error

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('public_readback', HERE / 'public_readback.py')
pr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pr)
DOWNLOAD = 'https://github.com/foolishimp/specification_methodology/releases/download/x/'


def sha(data): return hashlib.sha256(data).hexdigest()


class Response:
    def __init__(self, url, data):
        self.url, self.data, self.status = url, data, 200

    def read(self): return self.data
    def __enter__(self): return self
    def __exit__(self, *exc): return False


class Readback(unittest.TestCase):

    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.out = Path(scratch.name) / 'readback'
        self.files = {f'stdo-v{pr.VERSION}-manifest.json': b'manifest', f'cohort-release-v{pr.VERSION}.json': b'{}'}
        self.expected = {'kind': 'stdo.expected-public-assets/1', 'version': pr.VERSION,
                         'assets': [{'name': n, 'bytes': len(d), 'sha256': sha(d)} for n, d in self.files.items()]}
        self.release = {'id': 7, 'tag_name': pr.TAG, 'draft': False, 'prerelease': False, 'html_url': 'page',
                        'assets': [{'name': n, 'id': i, 'size': len(d), 'digest': 'sha256:' + sha(d),
                                    'browser_download_url': DOWNLOAD + n}
                                   for i, (n, d) in enumerate(self.files.items())]}
        self.served = dict(self.files)
        self.failures = 0

    def opener(self, request, timeout):
        url = request.full_url
        if self.failures:
            self.failures -= 1
            raise urllib.error.URLError('transient')
        if url == pr.API + '7':
            return Response(url, json.dumps(self.release).encode())
        return Response(url, self.served[url[len(DOWNLOAD):]])

    def run_readback(self):
        return pr.readback(7, self.expected, self.out, opener=self.opener, pause=lambda seconds: None)

    def refused(self, words):
        with self.assertRaises(pr.Refusal) as caught:
            self.run_readback()
        self.assertIn(words, str(caught.exception))

    def test_matching_release_writes_its_evidence(self):
        self.failures = 1
        result = self.run_readback()
        self.assertTrue(result['valid'])
        self.assertEqual(len(result['assets']), 2)
        self.assertEqual(json.loads((self.out / 'ASSET_READBACK.json').read_text()), result)
        attempts = json.loads((self.out / 'ACQUISITION.json').read_text())
        self.assertEqual(attempts[0]['error'], '<urlopen error transient>')

    def test_draft_list_is_refused_before_any_read(self):
        self.expected['assets'][1].update(bytes=None, sha256=None)
        self.refused('the expected-asset list is a draft')
        self.assertFalse(self.out.exists())

    def test_wrong_tag_or_status(self):
        for change in [{'tag_name': 'specification_methodology/v3.3.0-rc.6'}, {'draft': True},
                       {'prerelease': True}]:
            with self.subTest(change=change):
                saved = copy.deepcopy(self.release)
                self.release.update(change)
                self.refused('wrong release identity or public status')
                self.release = saved
                self.out = self.out.with_name(self.out.name + 'x')

    def test_asset_set_must_equal_the_list(self):
        self.release['assets'] = self.release['assets'][:1]
        self.refused('public asset set differs')

    def test_downloaded_bytes_must_equal_the_list_and_metadata(self):
        name = f'stdo-v{pr.VERSION}-manifest.json'
        self.served[name] = b'tampered'
        self.refused('downloaded asset differs from the expected-asset list: ' + name)
        self.served[name] = self.files[name]
        self.out = self.out.with_name('second')
        self.release['assets'][0]['digest'] = 'sha256:' + '0' * 64
        self.refused('GitHub asset metadata differs: ' + name)


if __name__ == '__main__':
    unittest.main(verbosity=2)
