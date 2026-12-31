"""B-010. Reconstruct the two historical source sets from local objects only."""
import importlib.util
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

spec = importlib.util.spec_from_file_location('chain', Path(__file__).with_name('check_build_chain.py'))
chain = importlib.util.module_from_spec(spec)
spec.loader.exec_module(chain)

BEFORE = '73f96912562ed53c695c135f3eebca1f3503e7b5'
VIEWS = '7209ec1b0070099f43b97b7169ffb2a5a467d646'
LINKED = '29a625270a5663c2a7fa2dcf550628b997cd558f'
UX = 'specification/requirements/UX.md'
HOST = 'build_tenants/main/code/projects/host.ts'
VIEW = 'build_tenants/main/code/projects/views.ts'


def read(rev, name):
    return subprocess.check_output(['git', 'show', f'{rev}:app_builder/{name}'], cwd=chain.ROOT)


def load(folder, rev, paths):
    for name in paths:
        path = folder / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(read(rev, name))


class Cohorts(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)

    def test_both_old_snapshots(self):
        load(self.root, BEFORE, chain.LOCAL)
        self.assertIn('73f969125', chain.project(self.root, snapshot='73f969125'))
        load(self.root, VIEWS, chain.NAMED_VIEWS)
        self.assertIn('22 Multiverse', chain.project(self.root, snapshot='T-025 named views'))
        with self.assertRaisesRegex(ValueError, 'changed .*UX.md'):
            chain.project(self.root)

    def test_both_directions_of_ux_drift(self):
        load(self.root, LINKED, chain.LINKED)
        self.assertIn('25 Multiverse', chain.project(self.root))
        with self.assertRaisesRegex(ValueError, 'changed .*UX.md'):
            chain.project(self.root, snapshot='T-025 named views')
        for altered in (read(VIEWS, UX), read(LINKED, UX) + b'\n'):
            (self.root / UX).write_bytes(altered)
            with self.assertRaisesRegex(ValueError, 'changed .*UX.md'):
                chain.project(self.root)

    def test_reject_mixed_code_and_missing_view(self):
        load(self.root, LINKED, chain.LINKED)
        (self.root / HOST).write_bytes(read(BEFORE, HOST))
        with self.assertRaisesRegex(ValueError, 'changed .*host.ts'):
            chain.project(self.root)
        (self.root / HOST).write_bytes(read(LINKED, HOST))
        (self.root / VIEW).unlink()
        with self.assertRaises(FileNotFoundError):
            chain.project(self.root)


if __name__ == '__main__':
    unittest.main(verbosity=2)
