#!/usr/bin/env python3
"""companion_archive.py: equal distributions give equal archive bytes, wherever they lie; the archive holds
exactly the inventoried files under the archive root; anything unlisted, missing, changed, linked, excluded or
bound to another release refuses before an archive is written."""
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest
import zipfile

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('companion_archive', HERE / 'companion_archive.py')
ca = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ca)
NATIVE = 'dd07f9fc03c3ad5cd512df51040cd2fcb0b0f4adb645db1ac1fbce5fab86a1d9'
ASSETS = {'purpose_context': 'stdo-purpose-context-v3.3.0-rc.12.zip', 'stdo_skills': 'stdo-skills-v3.3.0-rc.12.zip'}


class CompanionArchive(unittest.TestCase):

    def setUp(self):
        scratch = tempfile.TemporaryDirectory(prefix='stdo-rc7-archive-fixture-')
        self.addCleanup(scratch.cleanup)
        self.base = Path(scratch.name).resolve()
        self.inputs = self.base / 'COHORT_INPUTS.json'
        self.inputs.write_text(json.dumps({'version': '3.3.0-rc.12', 'products': [
            {'namespace': 'specification_methodology', 'root': 'specification_methodology/v3'}] + [
            {'namespace': n, 'root': n, 'asset': a, 'archive_root': n + '/'} for n, a in ASSETS.items()]}))

    def distribution(self, where, namespace, extra=None):
        root = self.base / where / namespace
        files = {'README.md': b'fixture\n', 'scripts/tool.py': b'print(1)\n', 'b/a.json': b'{}\n'}
        for path, data in files.items():
            (root / path).parent.mkdir(parents=True, exist_ok=True)
            (root / path).write_bytes(data)
        rows = [{'path': p, 'bytes': len(d), 'sha256': hashlib.sha256(d).hexdigest()} for p, d in sorted(files.items())]
        inventory = {'files': rows, 'release': {'version': '3.3.0-rc.12', 'native_method': {
            'uri': 'stdo://releases/v3.3.0-rc.12/', 'manifest_sha256': NATIVE}}}
        (root / ca.INVENTORY[namespace]).write_text(json.dumps(inventory, **(extra or {})))
        return root

    def run_tool(self, namespace, root, out_dir='out', native=NATIVE, name=None):
        out = self.base / out_dir / (name or ASSETS[namespace])
        out.parent.mkdir(parents=True, exist_ok=True)
        code = ca.main(['--inputs', str(self.inputs), '--namespace', namespace, '--distribution', str(root),
                        '--native-manifest-sha256', native, '--out', str(out)])
        return code, out

    def test_equal_distributions_give_equal_bytes_and_exact_members(self):
        for namespace in ASSETS:
            with self.subTest(namespace=namespace):
                code1, out1 = self.run_tool(namespace, self.distribution('one', namespace), 'out-1')
                code2, out2 = self.run_tool(namespace, self.distribution('two/deeper', namespace), 'out-2')
                self.assertEqual((code1, code2), (0, 0))
                self.assertEqual(out1.read_bytes(), out2.read_bytes())
                with zipfile.ZipFile(out1) as archive:
                    infos = archive.infolist()
                    names = [i.filename for i in infos]
                    self.assertEqual(names, sorted(names))
                    expected = {namespace + '/' + p for p in
                                ['README.md', 'scripts/tool.py', 'b/a.json', ca.INVENTORY[namespace]]}
                    self.assertEqual(set(names), expected)
                    self.assertTrue(all(i.date_time == ca.STAMP and i.external_attr == 0o100644 << 16
                                        and i.compress_type == zipfile.ZIP_DEFLATED for i in infos))
                    root = self.base / 'one' / namespace
                    for info in infos:
                        self.assertEqual(archive.read(info), (root / info.filename[len(namespace) + 1:]).read_bytes())

    def refused(self, namespace, root, **kwargs):
        code, out = self.run_tool(namespace, root, **kwargs)
        self.assertEqual(code, 2)
        self.assertFalse(out.exists())

    def test_unlisted_missing_changed_linked_and_excluded_files_refuse(self):
        root = self.distribution('a', 'purpose_context')
        (root / 'NOTES.md').write_text('unlisted\n')
        self.refused('purpose_context', root)
        root = self.distribution('b', 'purpose_context')
        (root / 'b/a.json').unlink()
        self.refused('purpose_context', root)
        root = self.distribution('c', 'stdo_skills')
        (root / 'README.md').write_text('changed\n')
        self.refused('stdo_skills', root)
        root = self.distribution('d', 'stdo_skills')
        (root / 'README.md').unlink()
        (root / 'README.md').symlink_to(root / 'b/a.json')
        self.refused('stdo_skills', root)
        root = self.distribution('e', 'stdo_skills')
        (root / '__pycache__').mkdir()
        (root / '__pycache__/tool.pyc').write_bytes(b'\0')
        self.refused('stdo_skills', root)

    def test_another_release_native_name_or_existing_output_refuses(self):
        self.refused('purpose_context', self.distribution('a', 'purpose_context'), native='0' * 64)
        self.refused('purpose_context', self.distribution('b', 'purpose_context'), name='other.zip')
        root = self.distribution('c', 'stdo_skills')
        renamed = root.with_name('skills')
        shutil.move(root, renamed)
        self.refused('stdo_skills', renamed)
        code, out = self.run_tool('stdo_skills', self.distribution('d', 'stdo_skills'))
        self.assertEqual(code, 0)
        before = out.read_bytes()
        code, _ = self.run_tool('stdo_skills', self.distribution('e', 'stdo_skills'))
        self.assertEqual(code, 2)
        self.assertEqual(out.read_bytes(), before)


if __name__ == '__main__':
    unittest.main(verbosity=2)
