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
        self.identity = rt.rb.release_identity(self.selection, '3.3.3')
        self.remote = dict(line.split() for line in
                           (TOOLS / 'tests' / 'protected-3.3.2.txt').read_text().splitlines())

    def test_protected_graph(self):
        graph = rt.predecessor_graph(self.selection, self.identity, self.remote)
        self.assertEqual(graph, self.remote)
        self.assertEqual(set(graph), rt.protected_names(self.identity))
        self.assertEqual(len(graph), 36)
        self.assertFalse(any('refs/heads/' in key and '3.3.2' in key for key in graph))
        refs, leases = rt.push_arguments({'refs': [], 'protected_predecessor_refs': graph})
        self.assertEqual(len(leases), 21)
        self.assertEqual(set(refs), {oid + ':' + ref for ref, oid in leases})
        for ref, oid in leases:
            self.assertEqual(oid, graph[ref])

    def test_all_required(self):
        for name in self.remote:
            listing = self.remote.copy()
            del listing[name]
            with self.subTest(name), self.assertRaises(rt.Refused):
                rt.predecessor_graph(self.selection, self.identity, listing)

    def test_annotation_replaced_without_moving_peel(self):
        for ns in self.identity.namespaces:
            ref = f'refs/tags/{ns}/v3.3.2'
            moved = {**self.remote, ref: 'f' * 40}
            with self.subTest(ns), self.assertRaisesRegex(rt.Refused, 'tag object differs'):
                rt.predecessor_graph(self.selection, self.identity, moved)

    def test_predecessor_peel_or_previous_rc_line_moved(self):
        for key in self.remote:
            if key.endswith('3.3.2^{}') or key.endswith('3.3.1^{}') or key.startswith('refs/heads/'):
                with self.subTest(key), self.assertRaises(rt.Refused):
                    rt.predecessor_graph(self.selection, self.identity, {**self.remote, key: 'f' * 40})

    def test_stable_destinations(self):
        rt.line_conditions(self.remote, self.identity, prepare=True)
        self.assertEqual(self.identity.ref_count(), 4)
        for ns in self.identity.namespaces:
            ref = f'refs/tags/{ns}/v3.3.3'
            self.assertEqual(rt.destinations(self.identity, ns), {'cut': ref})
            for collision in [ref, ref + '-rc.1', 'refs/tags/v3.3.3', f'refs/heads/rc/{ns}/3.3.3']:
                with self.subTest(collision), self.assertRaises(rt.Refused):
                    rt.line_conditions({**self.remote, collision: 'e' * 40}, self.identity, prepare=True)


if __name__ == '__main__':
    unittest.main()
