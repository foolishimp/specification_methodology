#!/usr/bin/env python3
"""Tests for expected_assets.py: every row is read from the asset files; the draft admits only a pending
companion archive or cohort record; the final mode requires every asset and a final cohort record that binds
the same bytes.

Run: python3 -I -B releases/3.3.0-rc.10/tools/test_expected_assets.py
"""
import contextlib
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('expected_assets', HERE / 'expected_assets.py')
ea = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ea)
V = ea.VERSION
MANIFEST, ARCHIVE, COHORT = f'stdo-v{V}-manifest.json', f'stdo-skills-v{V}.zip', f'cohort-release-v{V}.json'


def sha(data): return hashlib.sha256(data).hexdigest()


class ExpectedAssets(unittest.TestCase):

    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.assets = self.root / 'assets'
        self.assets.mkdir()
        self.selection = {'version': V, 'assets': [MANIFEST, ARCHIVE, COHORT],
                          'products': [{'namespace': 'specification_methodology'},
                                       {'namespace': 'stdo_skills', 'asset': ARCHIVE}]}
        (self.root / f'releases/{V}').mkdir(parents=True)
        (self.root / f'releases/{V}/COHORT_INPUTS.json').write_text(json.dumps(self.selection))
        (self.assets / MANIFEST).write_bytes(b'{"manifest": 1}\n')

    def cohort(self, final=True, **change):
        rows = [{'name': n, 'bytes': (self.assets / n).stat().st_size, 'sha256': sha((self.assets / n).read_bytes())}
                for n in (MANIFEST, ARCHIVE)]
        value = {'kind': 'stdo.release-cohort/1', 'version': V, 'assets': rows,
                 **({'native_cut': {}, 'publication_contract': {'authority': 'the owner'}} if final else
                    {'native_local_cut': {}, 'publication_contract': {'published': False}})}
        value.update(change)
        (self.assets / COHORT).write_text(json.dumps(value))

    def run_cli(self, mode):
        out = self.root / f'{mode}.json'
        printed = io.StringIO()
        with contextlib.redirect_stdout(printed):
            code = ea.main([mode, '--root', str(self.root), '--assets', str(self.assets), '--out', str(out)])
        return code, printed.getvalue(), out

    def test_draft_rows_are_read_from_files_and_pending_rows_name_their_binding(self):
        code, _, out = self.run_cli('draft')
        self.assertEqual(code, 0)
        rows = json.loads(out.read_text())['assets']
        self.assertEqual(rows[0], {'name': MANIFEST, 'bytes': 16, 'sha256': sha(b'{"manifest": 1}\n')})
        self.assertEqual([r['sha256'] for r in rows[1:]], [None, None])
        self.assertIn('packaging on the exact installed cut', rows[1]['bound_by'])
        self.assertIn('cohort_record.py final', rows[2]['bound_by'])

    def test_draft_refuses_a_missing_native_or_manager_asset(self):
        (self.assets / MANIFEST).unlink()
        code, printed, out = self.run_cli('draft')
        self.assertEqual(code, 2)
        self.assertIn(f'selected asset {MANIFEST} is missing', printed)
        self.assertFalse(out.exists())

    def test_final_binds_the_cohort_row_from_its_file(self):
        (self.assets / ARCHIVE).write_bytes(b'archive')
        self.cohort()
        code, _, out = self.run_cli('final')
        self.assertEqual(code, 0)
        rows = json.loads(out.read_text())['assets']
        self.assertEqual(rows[2], {'name': COHORT, 'bytes': (self.assets / COHORT).stat().st_size,
                                   'sha256': sha((self.assets / COHORT).read_bytes())})
        self.assertTrue(all(r['sha256'] for r in rows))

    def test_final_refuses_a_missing_asset_a_draft_record_or_other_bytes(self):
        code, printed, _ = self.run_cli('final')
        self.assertEqual(code, 2)
        self.assertIn(f'selected asset {ARCHIVE} is missing', printed)
        (self.assets / ARCHIVE).write_bytes(b'archive')
        self.cohort(final=False)
        code, printed, _ = self.run_cli('final')
        self.assertIn('is a draft cohort record', printed)
        self.cohort()
        (self.assets / ARCHIVE).write_bytes(b'archive changed after the record')
        code, printed, out = self.run_cli('final')
        self.assertEqual(code, 2)
        self.assertIn('binds other asset bytes', printed)
        self.assertFalse(out.exists())


if __name__ == '__main__':
    unittest.main(verbosity=2)
