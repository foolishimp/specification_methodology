"""Stable predecessor checks on immutable data only. No Git or network effects."""
import importlib.util
import json
from pathlib import Path
import unittest


TOOLS = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('ref_transaction', TOOLS / 'ref_transaction.py')
rt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rt)


class StablePredecessor(unittest.TestCase):
    def setUp(self):
        self.selection = json.loads((TOOLS.parent / 'COHORT_INPUTS.json').read_bytes())
        self.identity = rt.rb.release_identity(self.selection, TOOLS.parent.name)
        self.remote = dict(line.split() for line in
                           (TOOLS / 'tests' / 'protected-3.3.5.txt').read_text().splitlines())

    def test_protected_graph(self):
        graph = rt.predecessor_graph(self.selection, self.identity, self.remote)
        self.assertEqual(graph, self.remote)
        self.assertEqual(set(graph), rt.protected_names(self.identity))
        self.assertEqual(len(graph), 48)
        self.assertFalse(any('refs/heads/' in key and ('3.3.5' in key or '3.3.3' in key) for key in graph))
        refs, leases = rt.push_arguments({'refs': [], 'protected_predecessor_refs': graph})
        self.assertEqual(len(leases), 27)
        self.assertEqual(set(refs), {oid + ':' + ref for ref, oid in leases})
        for ref, oid in leases:
            self.assertEqual(oid, graph[ref])

    def test_every_previous_protection_survives(self):
        old = TOOLS.parents[1] / '3.3.5' / 'tools' / 'tests' / 'protected-3.3.3.txt'
        previous = dict(line.split() for line in old.read_text().splitlines())
        self.assertEqual(len(previous), 42)
        self.assertTrue(previous.items() <= self.remote.items())
        added = {f'refs/tags/{ns}/v3.3.5{suffix}' for ns in self.identity.namespaces
                 for suffix in ('', '^{}')}
        self.assertEqual(self.remote.keys() - previous.keys(), added)

    def test_all_required(self):
        for name in self.remote:
            listing = self.remote.copy()
            del listing[name]
            with self.subTest(name), self.assertRaises(rt.Refused):
                rt.predecessor_graph(self.selection, self.identity, listing)

    def test_annotation_replaced_without_moving_peel(self):
        for ns in self.identity.namespaces:
            ref = f'refs/tags/{ns}/v3.3.5'
            moved = {**self.remote, ref: 'f' * 40}
            with self.subTest(ns), self.assertRaisesRegex(rt.Refused, 'tag object differs'):
                rt.predecessor_graph(self.selection, self.identity, moved)

    def test_predecessor_peel_or_previous_rc_line_moved(self):
        for key in self.remote:
            if key.endswith('3.3.5^{}') or key.endswith('3.3.1^{}') or key.startswith('refs/heads/'):
                with self.subTest(key), self.assertRaises(rt.Refused):
                    rt.predecessor_graph(self.selection, self.identity, {**self.remote, key: 'f' * 40})

    def test_unpublished_version_has_no_protected_predecessor(self):
        # The version string is well formed. No release is recorded for it.
        extra = {**self.selection, 'earlier_published_cuts': ['3.3.4', *self.selection['earlier_published_cuts']]}
        identity = rt.rb.release_identity(extra, TOOLS.parent.name)
        with self.assertRaises(rt.Refused):
            rt.predecessor_graph(extra, identity, self.remote)

    def test_stable_destinations(self):
        rt.line_conditions(self.remote, self.identity, prepare=True)
        self.assertEqual(self.identity.ref_count(), 4)
        for ns in self.identity.namespaces:
            ref = f'refs/tags/{ns}/v{TOOLS.parent.name}'
            self.assertEqual(rt.destinations(self.identity, ns), {'cut': ref})
            for collision in [ref, ref + '-rc.1', f'refs/tags/v{TOOLS.parent.name}', f'refs/heads/rc/{ns}/{TOOLS.parent.name}']:
                with self.subTest(collision), self.assertRaises(rt.Refused):
                    rt.line_conditions({**self.remote, collision: 'e' * 40}, self.identity, prepare=True)


if __name__ == '__main__':
    unittest.main()
