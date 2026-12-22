"""T-016. Use the actual retarget API without the historical test receipt helper."""
from __future__ import annotations

import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import test_reference_scope as setup
from stdo_toolchain import reference_binding as rb
from stdo_toolchain import retarget as rt
from stdo_toolchain.errors import StdoError

REQ = setup.REQ
OLD = f"{REQ}/fee.md"
NEW = f"{REQ}/more/fee.md"
RATES = f"{REQ}/rates.md"
TAX = f"{REQ}/tax.md"
OTHER = f"{REQ}/more/tax.md"


class TargetMoves(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.b = setup.Bench(self.root)

    def fixture(self, other=False, link="tax.md"):
        self.b.page("tax.md", "# Tax\n")
        if other:
            self.b.page("tax.md", "# Another tax\n", folder=f"{REQ}/more")
        self.b.page("fee.md", f"# Fee\n\n[Tax]({link})\n")
        self.b.page("rates.md", "# Rates\n\n[Fee](fee.md)\n")
        return rb.record_names(self.b.definition, write=True, receipts=[OLD])["receipts"][OLD]

    def test_portable_first_move_repeat_and_restored_tree(self):
        self.fixture()
        saved = setup.tree(self.b)
        for folder in ("product", "second checkout", "product"):
            with self.subTest(folder=folder):
                project = self.root / folder
                for path, content in saved.items():
                    p = project / path
                    p.parent.mkdir(parents=True, exist_ok=True)
                    p.write_bytes(content)
                dest = project / NEW
                dest.parent.mkdir(exist_ok=True)
                (project / OLD).replace(dest)
                definition = project / self.b.definition.name
                dry = rt.retarget(definition, OLD, NEW)
                self.assertEqual(dry["written"], [])
                done = rt.retarget(definition, OLD, NEW, write=True)
                self.assertEqual(done["changes"], dry["changes"])
                self.assertEqual(rt.exit_status(done), 0)
                self.assertEqual(dest.read_text(), "# Fee\n\n[Tax](../tax.md)\n")
                self.assertIn("[Fee](more/fee.md)", (project / RATES).read_text())
                files = [dest, project / RATES, rb.names_path(definition)]
                after = [p.read_bytes() for p in files]
                with self.assertRaises(rt._Held):
                    rt.retarget(definition, OLD, NEW, write=True)
                self.assertEqual([p.read_bytes() for p in files], after)

    def test_live_namesakes_hold_every_file_even_with_a_matching_receipt(self):
        receipt = self.fixture(other=True)
        self.b.move(OLD, NEW)
        original = setup.tree(self.b)
        for value in (None, receipt):
            for write in (False, True):
                with self.subTest(receipt=bool(value), write=write):
                    with self.assertRaises(rt._Held) as error:
                        rt.retarget(self.b.definition, OLD, NEW, write=write, from_record=value)
                    listing = error.exception.listing
                    self.assertEqual(listing["hold"], "ambiguous")
                    self.assertEqual([(x["path"], x["line"], x["old_target"], x["current_target"])
                                      for x in listing["targets"]], [(NEW, 3, TAX, OTHER)])
                    self.assertIn(TAX, str(error.exception))
                    self.assertIn(OTHER, str(error.exception))
                    self.assertEqual(setup.tree(self.b), original)

    def test_m1_repeat_and_first_move_with_the_same_visible_inputs(self):
        # The historical M1 record has no link witness. A replay's corrected
        # spellings and a new page written with those spellings are identical.
        old = f"{REQ}/fees.md"
        design = "build_tenants/main/design"
        new = f"{design}/fees.md"
        fixed = ("# Fees\n\nSee [the intent](../../../specification/INTENT.md) and "
                 "[the requirements](../../../specification/requirements/README.md).\n\n"
                 "## Night fees\n\nAt night, see [the intent](../../../specification/INTENT.md).\n")
        b = self.b
        b.page("README.md", "# Design\n\nSee [night](fees.md#night-fees).\n", folder=design)
        b.page("fees.md", fixed, folder=design)
        b.names()
        setup.legacy(b)
        done = setup.tree(b)
        for history in ("repeat", "pairB"):
            if history == "pairB":
                (b.root / new).unlink()
                b.page("fees.md", fixed)
                b.move(old, new)
            self.assertEqual(setup.tree(b), done)
            with self.subTest(history=history), self.assertRaises(rt._Held):
                rt.retarget(b.definition, old, new, write=True)
            self.assertEqual(setup.tree(b), done)

    def test_restored_record_cannot_redirect_a_committed_target_even_after_deletion(self):
        # The second move has the same files as the first except for Git and the matching old receipt.
        b = self.b
        old, new = f"{REQ}/sub/fee.md", OLD
        b.page("x.md", "# Other\n", folder=f"{REQ}/sub")
        b.page("fee.md", "# Fee\n\n[Tax](x.md)\n", folder=f"{REQ}/sub")
        b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
        receipt = rb.record_names(b.definition, write=True, receipts=[old])["receipts"][old]
        names = rb.names_path(b.definition)
        record, citer = names.read_bytes(), (b.root / RATES).read_bytes()
        b.page("x.md", "# Intended\n")
        b.page("fee.md", "# Fee\n\n[Tax](../x.md)\n", folder=f"{REQ}/sub")
        b.names()
        setup.committed_pair(b.root)
        b.move(old, new)
        rt.retarget(b.definition, old, new, write=True)
        self.assertIn("](x.md)", (b.root / new).read_text())
        names.write_bytes(record)
        (b.root / RATES).write_bytes(citer)
        b.remove(f"{REQ}/x.md")
        before = setup.tree(b)
        for value in (None, receipt):
            for write in (False, True):
                with self.assertRaises(rt._Held) as held:
                    rt.retarget(b.definition, old, new, write=write, from_record=value)
                row, = held.exception.listing["targets"]
                self.assertEqual((row["path"], row["line"], row["old_target"], row["current_target"]),
                                 (new, 3, f"{REQ}/sub/x.md", f"{REQ}/x.md"))
                self.assertEqual(setup.tree(b), before)

    def test_restored_witness_cannot_displace_a_committed_or_staged_relationship(self):
        # Same working files, distinct evidence at the original or receiving path.
        for observed in ("staged original", "staged rename", "committed move", "committed dead link", "staged move"):
            with self.subTest(observed=observed), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/sub/fee.md", OLD
                b.page("x.md", "# Other\n", folder=f"{REQ}/sub")
                b.page("fee.md", "# Fee\n\n[Tax](x.md)\n", folder=f"{REQ}/sub")
                b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
                receipt = rb.record_names(b.definition, write=True, receipts=[old])["receipts"][old]
                names = rb.names_path(b.definition)
                record, citer = names.read_bytes(), (b.root / RATES).read_bytes()
                setup.committed_pair(b.root)
                b.page("x.md", "# Intended\n")
                b.page("fee.md", "# Fee\n\n[Tax](../x.md)\n", folder=f"{REQ}/sub")
                b.names()
                if observed in ("staged original", "staged rename"):
                    setup.run_git(b.root, "add", "-A")
                if observed == "staged rename":
                    setup.run_git(b.root, "mv", old, new)
                else:
                    b.move(old, new)
                rt.retarget(b.definition, old, new, write=True)
                self.assertIn("](x.md)", (b.root / new).read_text())
                if observed == "committed move":
                    setup.committed_pair(b.root)
                elif observed == "staged move":
                    setup.run_git(b.root, "add", "-A")
                b.remove(f"{REQ}/x.md")
                if observed == "committed dead link":
                    setup.committed_pair(b.root)
                names.write_bytes(record)
                (b.root / RATES).write_bytes(citer)
                before = setup.tree(b)
                for value in (None, receipt):
                    for write in (False, True):
                        with self.assertRaises(rt._Held) as held:
                            rt.retarget(b.definition, old, new, write=write, from_record=value)
                        row, = held.exception.listing["targets"]
                        self.assertEqual((row["path"], row["line"], row["old_target"], row["current_target"]),
                                         (new, 3, f"{REQ}/sub/x.md", f"{REQ}/x.md"))
                        self.assertEqual(setup.tree(b), before)

    def test_restored_spelling_cannot_override_a_missing_target_retained_in_git(self):
        # A completed repair can leave the same spelling as a staged first move.
        for evidence in ("index", "pages", "target only", "no staged record", "HEAD", "erased"):
            with self.subTest(evidence=evidence), tempfile.TemporaryDirectory() as folder:
                self.b = b = setup.Bench(Path(folder))
                receipt = self.fixture(link="tax.md#tax")
                names = rb.names_path(b.definition)
                record, incoming = names.read_bytes(), (b.root / RATES).read_bytes()
                setup.committed_pair(b.root)
                b.page("tax.md", "# Tax\n\nNew schedule.\n", folder=f"{REQ}/more")
                b.page("fee.md", "# Fee\n\n[Tax](more/tax.md#tax)\n")
                b.names()
                b.move(OLD, NEW)
                rt.retarget(b.definition, OLD, NEW, write=True)
                self.assertEqual((b.root / NEW).read_text(), "# Fee\n\n[Tax](tax.md#tax)\n")
                self.assertIn("](more/fee.md)", (b.root / RATES).read_text())
                if evidence != "erased":
                    setup.run_git(b.root, "add", OTHER)
                if evidence == "HEAD":
                    setup.run_git(b.root, "-c", "user.name=Tests", "-c", "user.email=test@localhost",
                                  "-c", "commit.gpgsign=false", "commit", "-qm", "New schedule only")
                    setup.run_git(b.root, "rm", "--cached", OTHER)
                if evidence != "target only":
                    setup.run_git(b.root, "add", "-A", "--", OLD, NEW)
                if evidence == "pages":
                    setup.run_git(b.root, "add", RATES)
                if evidence == "no staged record":
                    setup.run_git(b.root, "rm", "--cached", names.name)
                b.remove(OTHER)
                names.write_bytes(record)
                (b.root / RATES).write_bytes(incoming)
                before = setup.tree(b)
                if evidence == "erased":
                    result = rt.retarget(b.definition, OLD, NEW, write=True)
                    self.assertEqual(rt.exit_status(result), 0)
                    self.assertIn("](../tax.md#tax)", (b.root / NEW).read_text())
                    self.assertIn("Lost uncommitted intent", rt.render(result))
                    continue
                for write in (False, True):
                    with self.assertRaises(rt._Held) as held:
                        rt.retarget(b.definition, OLD, NEW, write=write, from_record=receipt if write else None)
                    row, = held.exception.listing["targets"]
                    self.assertEqual((row["path"], row["line"], row["old_target"], row["current_target"]),
                                     (NEW, 3, TAX, OTHER))
                    self.assertEqual(setup.tree(b), before)

    def test_a_second_rename_preserves_the_committed_reading_even_when_missing(self):
        for destination, staging in (("other/fee.md", "hand"), ("other/due.md", "git"),
                                     ("fees.md", "hand"), ("Fee.md", "hand"),
                                     ("other/due.md", "no record"), ("other/due.md", "label edit"),
                                     ("other/due.md", "index only"), ("other/due.md", "inferred")):
            with self.subTest(destination=destination, staging=staging), tempfile.TemporaryDirectory() as folder:
                self.b = b = setup.Bench(Path(folder))
                receipt = self.fixture()
                record = rb.names_path(b.definition)
                saved, caller = record.read_bytes(), (b.root / RATES).read_bytes()
                setup.committed_pair(b.root)
                b.page("tax.md", "# Intended\n", folder=f"{REQ}/more")
                b.page("fee.md", "# Fee\n\n[Tax](more/tax.md)\n")
                b.names()
                if staging != "index only":
                    setup.committed_pair(b.root)
                b.move(OLD, NEW)
                rt.retarget(b.definition, OLD, NEW, write=True)
                self.assertIn("](tax.md)", (b.root / NEW).read_text())
                if staging == "no record":
                    record.unlink()
                if staging == "index only":
                    setup.run_git(b.root, "add", "-A")
                else:
                    setup.committed_pair(b.root)
                now = f"{REQ}/more/{destination}"
                if staging == "git":
                    (b.root / now).parent.mkdir()
                    setup.run_git(b.root, "mv", NEW, now)
                else:
                    b.move(NEW, now)
                if staging == "label edit":
                    (b.root / now).write_text("# Fee\n\n[Schedule](tax.md)\n")
                b.remove(OTHER)
                record.write_bytes(saved)
                (b.root / RATES).write_bytes(caller)
                before = setup.tree(b)
                for write in (False, True):
                    with self.assertRaises(rt._Held) as held:
                        rt.retarget(b.definition, OLD, None if staging == "inferred" else now,
                                    write=write, from_record=receipt if write else None)
                    row, = held.exception.listing["targets"]
                    self.assertEqual((row["path"], row["line"], row["old_target"]), (now, 3, TAX))
                    self.assertIn(OTHER, [row["current_target"], *row.get("prior_targets", [])])
                    self.assertIn(OTHER, str(held.exception))
                    self.assertEqual(setup.tree(b), before)

    def test_staged_original_with_unicode_spelling_holds_without_a_tracked_target(self):
        for name in ("fée.md", "fe\u0301e.md"):
            with self.subTest(name=name), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/{name}", f"{REQ}/more/{name}"
                b.page("tax.md", "# Other\n")
                b.page(name, "# Fee\n\n[Tax](tax.md)\n")
                b.page("rates.md", f"# Rates\n\n[Fee]({name})\n")
                b.names()
                names = rb.names_path(b.definition)
                record, caller = names.read_bytes(), (b.root / RATES).read_bytes()
                setup.committed_pair(b.root)
                b.page("tax.md", "# Intended\n", folder=f"{REQ}/more")
                b.page(name, "# Fee\n\n[Tax](more/tax.md)\n")
                b.names()
                setup.run_git(b.root, "add", "--", old)
                staged = setup.run_git(b.root, "hash-object", "--no-filters", old).encode()
                b.move(old, new)
                rt.retarget(b.definition, old, new, write=True)
                b.remove(OTHER)
                names.write_bytes(record)
                (b.root / RATES).write_bytes(caller)
                self.assertIsNone(rt._index_entry(b.root, b.root / OTHER))
                before = setup.tree(b)
                with self.assertRaises(rt._Held) as held:
                    rt.retarget(b.definition, old, new, write=True)
                self.assertEqual(held.exception.listing["hold"], "ambiguous")
                self.assertEqual(rt._index_entry(b.root, b.root / old), staged)
                self.assertEqual(setup.tree(b), before)

    def test_distinct_git_spellings_use_the_selected_row_only(self):
        b = self.b
        self.fixture()
        setup.committed_pair(b.root)
        setup.run_git(b.root, "config", "core.precomposeunicode", "false")
        paths = [f"{REQ}/{name}.md" for name in ("fée", "fe\u0301e", "Fée")]
        blobs = [setup.run_git(b.root, "rev-parse", "HEAD:" + rel) for rel in (OLD, TAX, RATES)]
        for path, obj in zip(paths, blobs):
            setup.run_git(b.root, "update-index", "--add", "--cacheinfo", "100644", obj, path)
        self.assertEqual([rt._index_entry(b.root, b.root / p) for p in paths], [x.encode() for x in blobs])

    def test_only_a_committed_plain_transfer_can_keep_the_original_relationship(self):
        for variant in ("clean clone", "nested", "edited", "new target", "other changes", "working edit",
                        "staged change", "missing parent"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                self.b = b = setup.Bench(Path(folder))
                self.fixture()
                root = b.root.parent if variant == "nested" else b.root
                setup.committed_pair(root)
                (b.root / NEW).parent.mkdir()
                setup.run_git(b.root, "mv", OLD, NEW)
                if variant == "edited":
                    (b.root / NEW).write_text("# Fee\n\n[Edited](tax.md)\n")
                if variant == "other changes":
                    b.page("note.md", "# Note\n")
                if variant == "new target":
                    b.page("tax.md", "# New tax\n", folder=f"{REQ}/more")
                setup.run_git(b.root, "add", "-A")
                setup.run_git(b.root, "-c", "user.name=Tests", "-c", "user.email=test@localhost",
                              "-c", "commit.gpgsign=false", "commit", "-qm", "Move the page")
                if variant == "new target":
                    b.remove(OTHER)
                if variant == "working edit":
                    (b.root / NEW).write_text("# Fee\n\n[Changed](tax.md)\n")
                if variant == "staged change":
                    setup.run_git(b.root, "rm", "--cached", NEW)
                if variant in ("clean clone", "missing parent"):
                    args = ["--depth", "1"] if variant == "missing parent" else []
                    setup.run_git(Path(folder), "clone", "-q", "--no-local", *args, str(b.root), "copy")
                    b.root = b.root.parent / "copy"
                    b.definition = b.root / b.definition.name
                before = setup.tree(b)
                if variant in ("clean clone", "nested"):
                    preview = rt.retarget(b.definition, OLD, NEW)
                    self.assertEqual(before, setup.tree(b))
                    result = rt.retarget(b.definition, OLD, NEW, write=True)
                    self.assertEqual(preview["changes"], result["changes"])
                    self.assertIn("](../tax.md)", (b.root / NEW).read_text())
                    self.assertIn("](more/fee.md)", (b.root / RATES).read_text())
                    self.assertEqual(rt.exit_status(result), 0)
                else:
                    with self.assertRaises(rt._Held):
                        rt.retarget(b.definition, OLD, NEW, write=True)
                    self.assertEqual(before, setup.tree(b))

    def test_a_prose_edit_after_two_moves_does_not_erase_a_git_relationship(self):
        for form in ("fée.md", "fe\u0301e.md"):
            for evidence in ("head", "no record", "old record", "staged"):
                with self.subTest(name=form, evidence=evidence), tempfile.TemporaryDirectory() as folder:
                    b = setup.Bench(Path(folder))
                    old, prior, new = (f"{REQ}/{prefix}{form}" for prefix in ("", "more/", "more/later/"))
                    b.page("tax.md", "# Tax\n\nOriginal.\n")
                    b.page(form, "# Fee\n\n[Tax](tax.md#tax)\n")
                    b.page("rates.md", f"# Rates\n\n[Fee]({form})\n")
                    b.names()
                    record = rb.names_path(b.definition)
                    saved, caller = record.read_bytes(), (b.root / RATES).read_bytes()
                    setup.committed_pair(b.root)
                    b.page("tax.md", "# Tax\n\nIntended.\n", folder=f"{REQ}/more")
                    b.page(form, "# Fee\n\n[Tax](more/tax.md#tax)\n")
                    b.names()
                    setup.committed_pair(b.root)
                    b.move(old, prior)
                    rt.retarget(b.definition, old, prior, write=True)
                    repaired = (b.root / prior).read_text()
                    self.assertIn("](tax.md#tax)", repaired)
                    if evidence in ("no record", "staged"):
                        record.unlink()
                    if evidence == "old record":
                        record.write_bytes(saved)
                    if evidence == "staged":
                        setup.run_git(b.root, "add", "-A")
                    else:
                        setup.committed_pair(b.root)
                    b.move(prior, new)
                    (b.root / new).write_text(repaired + "\nCheck your details.\n")
                    b.remove(OTHER)
                    record.write_bytes(saved)
                    (b.root / RATES).write_bytes(caller)
                    before = setup.tree(b)
                    for write in (False, True):
                        with self.assertRaises(rt._Held) as held:
                            rt.retarget(b.definition, old, new, write=write)
                        row, = held.exception.listing["targets"]
                        self.assertEqual((row["path"], row["line"], row["old_target"]), (new, 3, TAX))
                        self.assertEqual(row["prior_targets"], [OTHER])
                        self.assertIn(OTHER, str(held.exception))
                        self.assertEqual(before, setup.tree(b))

    def test_a_missing_tracked_page_must_supply_the_same_link_unit(self):
        # The new place and old place are both untracked. A missing page with
        # other links, an existing namesake and files outside the declared
        # surfaces cannot turn a supported first move into a second adjustment.
        b = self.b
        b.page("tax.md", "# Tax\n")
        b.page("gone.md", "# Fee\n\n[Other](other.md)\n", folder=REQ + "/elsewhere")
        b.page("fe\u0301e.md", "# Fee\n\n[Tax](tax.md)\n\nOther prose.\n", folder=REQ + "/active")
        for i in range(100):
            b.page(f"{i}.md", f"# Fee\n\n[Tax](tax.md)\n\nOther {i}.\n", folder="unread")
        setup.committed_pair(b.root)
        b.remove(REQ + "/elsewhere/gone.md")
        for i in range(100):
            b.remove(f"unread/{i}.md")
        b.page("fee.md", "# Fee\n\n[Tax](tax.md)\n")
        b.page("rates.md", "# Rates\n\n[Fee](fee.md)\n")
        b.names()
        b.move(OLD, NEW)
        with mock.patch.object(rt, "_local_git", wraps=rt._local_git) as calls:
            result = rt.retarget(b.definition, OLD, NEW, write=True)
        self.assertEqual(rt.exit_status(result), 0)
        self.assertIn("](../tax.md)", (b.root / NEW).read_text())
        reads = [call for call in calls.call_args_list if call.args[1] == "cat-file"]
        self.assertLessEqual(len(reads), 3)

    def test_a_new_staged_location_with_different_prose_invalidates_the_plan(self):
        self.fixture()
        b = self.b
        setup.committed_pair(b.root)
        b.move(OLD, NEW)
        setup.run_git(b.root, "rm", "--cached", OLD)
        source = b.root / "different"
        source.write_text("# Fee\n\n[Tax](tax.md)\n\nEarlier prose.\n")
        obj = setup.run_git(b.root, "hash-object", "-w", "different")
        source.unlink()
        apply = rt._apply

        def stage(*args):
            setup.run_git(b.root, "update-index", "--add", "--cacheinfo", "100644", obj, f"{REQ}/third/due.md")
            self.before = setup.tree(b)
            return apply(*args)

        with mock.patch.object(rt, "_apply", side_effect=stage), self.assertRaisesRegex(StdoError, "index changed"):
            rt.retarget(b.definition, OLD, NEW, write=True)
        self.assertEqual(setup.tree(b), self.before)

    def test_earlier_locations_keep_the_distinct_git_rows_and_their_actual_blobs(self):
        self.fixture()
        b = self.b
        setup.committed_pair(b.root)
        b.move(OLD, NEW)
        setup.run_git(b.root, "rm", "--cached", OLD)
        setup.run_git(b.root, "config", "core.precomposeunicode", "false")
        expected = []
        for i, name in enumerate(("fée", "fe\u0301e", "Fée", "other")):
            link = "other.md" if name == "other" else "tax.md"
            source = b.root / "draft"
            source.write_text(f"# Fee\n\n[Tax]({link})\n\nEarlier draft {i}.\n")
            obj = setup.run_git(b.root, "hash-object", "-w", "draft")
            source.unlink()
            setup.run_git(b.root, "update-index", "--add", "--cacheinfo", "100644", obj, f"{REQ}/{name}/due.md")
            if name != "other":
                expected.append(f"{REQ}/{name}/tax.md")
        before = setup.tree(b)
        with self.assertRaises(rt._Held) as held:
            rt.retarget(b.definition, OLD, NEW, write=True)
        row, = held.exception.listing["targets"]
        self.assertEqual(row["prior_targets"], sorted(expected))
        self.assertEqual(setup.tree(b), before)

    def test_a_new_staged_location_of_the_page_invalidates_the_plan(self):
        self.fixture()
        b = self.b
        setup.committed_pair(b.root)
        b.move(OLD, NEW)
        setup.run_git(b.root, "rm", "--cached", OLD)
        obj = setup.run_git(b.root, "rev-parse", "HEAD:" + OLD)
        apply = rt._apply

        def new_location(*args):
            setup.run_git(b.root, "update-index", "--add", "--cacheinfo", "100644", obj, f"{REQ}/third/due.md")
            self.before = setup.tree(b)
            return apply(*args)

        with mock.patch.object(rt, "_apply", side_effect=new_location), self.assertRaisesRegex(StdoError, "index changed"):
            rt.retarget(b.definition, OLD, NEW, write=True)
        self.assertEqual(setup.tree(b), self.before)

    def test_new_index_target_invalidates_a_staged_transfer_before_writing(self):
        self.fixture()
        b = self.b
        setup.committed_pair(b.root)
        (b.root / NEW).parent.mkdir()
        setup.run_git(b.root, "mv", OLD, NEW)
        obj = setup.run_git(b.root, "rev-parse", "HEAD:" + TAX)
        apply = rt._apply

        def stage(*args):
            setup.run_git(b.root, "update-index", "--add", "--cacheinfo", "100644", obj, OTHER)
            self.before = setup.tree(b)
            return apply(*args)

        with mock.patch.object(rt, "_apply", side_effect=stage), self.assertRaisesRegex(StdoError, "index changed"):
            rt.retarget(b.definition, OLD, NEW, write=True)
        self.assertEqual(setup.tree(b), self.before)

    def test_staging_the_first_move_preserves_the_original_link(self):
        for mode in ("rename", "add destination", "other edits", "joint"):
            with self.subTest(mode=mode), tempfile.TemporaryDirectory() as folder:
                self.b = b = setup.Bench(Path(folder))
                self.fixture()
                setup.committed_pair(b.root)
                b.move(OLD, NEW)
                if mode == "other edits":
                    b.page("fee.md", "# Fee\n\nUpdated. [Tax](tax.md)\n", folder=f"{REQ}/more")
                if mode == "joint":
                    b.move(TAX, OTHER)
                setup.run_git(b.root, "add", NEW if mode == "add destination" else "-A")
                dry = rt.retarget(b.definition, OLD, NEW)
                done = rt.retarget(b.definition, OLD, NEW, write=True)
                self.assertEqual(dry["changes"], done["changes"])
                self.assertEqual(rt.exit_status(done), 0)
                self.assertIn("](tax.md)" if mode == "joint" else "](../tax.md)", (b.root / NEW).read_text())
                self.assertIn("](more/fee.md)", (b.root / RATES).read_text())

    def test_staged_page_changes_invalidate_the_plan_before_writing(self):
        apply = rt._apply
        names = rb.names_path(self.b.definition).name
        for path in (NEW, OLD, names):
            with self.subTest(path=path), tempfile.TemporaryDirectory() as folder:
                self.b = b = setup.Bench(Path(folder))
                self.fixture()
                setup.committed_pair(b.root)
                b.move(OLD, NEW)

                if path == names:
                    setup.run_git(b.root, "add", "-A")

                def stage(*args):
                    if path == names:
                        setup.run_git(b.root, "rm", "--cached", "--", path)
                    else:
                        setup.run_git(b.root, "add", "-A", "--", path)
                    self.before = setup.tree(b)
                    return apply(*args)

                with mock.patch.object(rt, "_apply", side_effect=stage), self.assertRaisesRegex(
                    StdoError, "index changed"
                ):
                    rt.retarget(b.definition, OLD, NEW, write=True)
                self.assertEqual(setup.tree(b), self.before)

    def test_identical_histories_follow_the_unique_committed_reading(self):
        b = self.b
        old = f"{REQ}/sub/fee.md"
        b.page("x.md", "# Committed\n", folder=f"{REQ}/sub")
        b.page("fee.md", "# Fee\n\n[Tax](x.md)\n", folder=f"{REQ}/sub")
        b.names()
        names = rb.names_path(b.definition)
        saved = names.read_bytes()
        setup.committed_pair(b.root)
        b.page("x.md", "# Uncommitted\n")
        b.page("fee.md", "# Fee\n\n[Tax](../x.md)\n", folder=f"{REQ}/sub")
        b.names()
        b.move(old, OLD)
        rt.retarget(b.definition, old, OLD, write=True)
        b.remove(f"{REQ}/x.md")
        names.write_bytes(saved)
        done = rt.retarget(b.definition, old, OLD, write=True)
        self.assertEqual([(row["text"], row["to"]) for row in done["changes"]], [("x.md", "sub/x.md")])
        self.assertIn("](sub/x.md)", (b.root / OLD).read_text())

    def test_only_rebased_links_carry_the_restore_limit_in_both_outputs(self):
        self.fixture()
        setup.committed_pair(self.b.root)
        self.b.move(OLD, NEW)
        for write in (False, True):
            result = rt.retarget(self.b.definition, OLD, NEW, write=write)
            own, incoming = result["changes"]
            self.assertEqual((own["path"], own["to"]), (NEW, "../tax.md"))
            self.assertEqual((incoming["path"], incoming["to"]), (RATES, "more/fee.md"))
            self.assertNotIn("note", incoming)
            self.assertIn("Lost uncommitted intent cannot be recovered", own.get("note", ""))
            self.assertIn(f"tax.md -> ../tax.md; {own['note']}", rt.render(result))

    def test_joint_move_needs_more_than_matching_names_and_a_missing_old_path(self):
        for variant in ("uncommitted", "unrelated", "same names", "committed replacement", "committed pair"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/a/fee.md", f"{REQ}/b/fee.md"
                tax, other = f"{REQ}/a/tax.md", f"{REQ}/b/tax.md"
                b.page("tax.md", "# Tax\n\nReal tax.\n", folder=f"{REQ}/a")
                b.page("fee.md", "# Fee\n\n[Tax](tax.md)\n", folder=f"{REQ}/a")
                b.page("rates.md", "# Rates\n\n[Fee](a/fee.md)\n")
                b.names()
                if variant.startswith("committed"):
                    setup.committed_pair(b.root)
                b.move(old, new)
                if variant in ("uncommitted", "committed pair"):
                    b.move(tax, other)
                else:
                    b.remove(tax)
                    heading = "# Other" if variant == "unrelated" else "# Tax"
                    b.page("tax.md", heading + "\n\nDifferent document.\n", folder=f"{REQ}/b")
                    if variant != "unrelated":
                        b.names()
                before = setup.tree(b)
                for write in (False, True):
                    if variant == "committed pair":
                        result = rt.retarget(b.definition, old, new, write=write)
                        self.assertEqual(result["kept"][0]["rule"], "moved-with-text")
                        if write:
                            self.assertIn("](b/fee.md)", (b.root / RATES).read_text())
                        continue
                    with self.assertRaises(rt._Held) as held:
                        rt.retarget(b.definition, old, new, write=write)
                    row, = held.exception.listing["targets"]
                    self.assertEqual((row["path"], row["line"], row["old_target"], row["current_target"]),
                                     (new, 3, tax, other))
                    self.assertEqual(before, setup.tree(b))

    def test_joint_move_cannot_be_proven_by_a_shared_first_slot(self):
        self.fixture()
        b = self.b
        b.page("fee.md", "# Fee\n\n[Tax](tax.md) and [Rates](rates.md)\n")
        # The names record matches the resulting single link. Only the committed unit differs.
        setup.committed_pair(b.root)
        b.move(OLD, NEW)
        b.move(TAX, OTHER)
        (b.root / NEW).write_text("# Fee\n\n[Tax](tax.md)\n")
        before = setup.tree(b)
        for write in (False, True):
            with self.assertRaises(rt._Held) as hold:
                rt.retarget(b.definition, OLD, NEW, write=write)
            self.assertEqual(hold.exception.listing["hold"], "ambiguous")
            self.assertEqual(before, setup.tree(b))

    def test_changed_head_invalidates_the_plan_before_writing(self):
        self.fixture()
        b = self.b
        setup.committed_pair(b.root)
        b.move(OLD, NEW)
        apply = rt._apply
        def advance(*args):
            subprocess.run(["git", "-C", str(b.root), "-c", "user.name=Tests", "-c", "user.email=test@localhost",
                            "-c", "commit.gpgsign=false", "commit", "-qm", "Advance", "--allow-empty"], check=True)
            self.before = setup.tree(b)
            return apply(*args)
        with mock.patch.object(rt, "_apply", side_effect=advance), self.assertRaises(StdoError):
            rt.retarget(b.definition, OLD, NEW, write=True)
        self.assertEqual(self.before, setup.tree(b))

    def test_target_changed_during_planning_holds_the_whole_write(self):
        for change in ("appeared", "edited", "gone"):
            with self.subTest(change=change), tempfile.TemporaryDirectory() as folder:
                self.b = setup.Bench(Path(folder))
                receipt = self.fixture()
                self.b.move(OLD, NEW)
                original = rt._apply
                def changed(*args, **kwargs):
                    if change == "gone":
                        (self.b.root / TAX).unlink()
                    else:
                        (self.b.root / (OTHER if change == "appeared" else TAX)).write_text("# Changed\n")
                    self.before = setup.tree(self.b)
                    return original(*args, **kwargs)
                with mock.patch.object(rt, "_apply", side_effect=changed), self.assertRaises(StdoError):
                    rt.retarget(self.b.definition, OLD, NEW, write=True, from_record=receipt)
                self.assertEqual(setup.tree(self.b), self.before)

    def test_moved_link_that_now_hits_its_old_address_is_outgoing(self):
        for staged in (False, True):
            with self.subTest(staged=staged), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/a/fee.md", f"{REQ}/a/more/fee.md"
                b.page("fee.md", "# Other fee\n")
                b.page("fee.md", "# Fee\n\n[Other](../fee.md)\n", folder=f"{REQ}/a")
                b.page("rates.md", "# Rates\n\n[Fee](a/fee.md)\n")
                b.names()
                if staged:
                    setup.committed_pair(b.root)
                    (b.root / new).parent.mkdir()
                    setup.run_git(b.root, "mv", old, new)
                else:
                    b.move(old, new)
                preview = rt.retarget(b.definition, old, new)
                result = rt.retarget(b.definition, old, new, write=True)
                self.assertEqual(result["changes"], preview["changes"])
                self.assertEqual(rt.exit_status(result), 0)
                self.assertIn("[Other](../../fee.md)", (b.root / new).read_text())
                self.assertIn("[Fee](a/more/fee.md)", (b.root / RATES).read_text())

    def test_live_self_reading_cannot_replace_a_different_original_target(self):
        b = self.b
        old, new = f"{REQ}/a/fee.md", f"{REQ}/b/tax.md"
        b.page("tax.md", "# Tax\n", folder=f"{REQ}/a")
        b.page("fee.md", "# Fee\n\n[Tax](tax.md)\n", folder=f"{REQ}/a")
        b.page("rates.md", "# Rates\n\n[Fee](a/fee.md)\n")
        b.names()
        b.move(old, new)
        before = setup.tree(b)
        for write in (False, True):
            with self.assertRaises(rt._Held) as error:
                rt.retarget(b.definition, old, new, write=write)
            targets = error.exception.listing["targets"]
            self.assertEqual([(t["old_target"], t["current_target"]) for t in targets],
                             [(f"{REQ}/a/tax.md", new)])
            self.assertEqual(setup.tree(b), before)
            advice = str(error.exception).partition("then run ")[0]
            self.assertIn("unintended self-link", advice)
            self.assertIn("before updating the names record", advice)

    def test_a_real_self_link_follows_the_page(self):
        for new in (f"{REQ}/b/tax.md", f"{REQ}/b/fee.md"):
            with self.subTest(new=new), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old = f"{REQ}/a/fee.md"
                b.page("fee.md", "# Fee\n\n[Self](fee.md#fee) [Here](#fee)\n", folder=f"{REQ}/a")
                b.names()
                b.move(old, new)
                rt.retarget(b.definition, old, new, write=True)
                self.assertIn((b.root / new).read_text(),
                              ("# Fee\n\n[Self](#fee) [Here](#fee)\n", "# Fee\n\n[Self](fee.md#fee) [Here](#fee)\n")
                              if new.endswith("/fee.md") else ("# Fee\n\n[Self](#fee) [Here](#fee)\n",))

    def test_recheck_receivers_and_holder_population_before_any_write(self):
        for change in ("receiver", "new-holder", "new-name", "new-citer"):
            with self.subTest(change=change), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/a/fee.md", f"{REQ}/b/fee.md"
                b.page("rates.md", "# Rates\n\n[Fee](a/fee.md#terms)\n")
                b.page("other.md", "# Other\n")
                b.page("fee.md", "# Fee\n\n## Terms\n\n[Tax](tax.md)\n", folder=f"{REQ}/a")
                b.page("tax.md", "# Tax\n", folder=f"{REQ}/a")
                b.names()
                setup.committed_pair(b.root)
                b.move(old, new)
                b.move(f"{REQ}/a/tax.md", f"{REQ}/b/tax.md")
                b.names()
                self.assertEqual(rt.exit_status(rt.retarget(b.definition, old, new)), 0)
                apply = rt._apply

                def edit(*args):
                    if change == "receiver":
                        (b.root / new).write_text("# Fee\n\n## Changed\n")
                    elif change == "new-citer":
                        b.page("added.md", "# Added\n\n[Fee](a/fee.md)\n")
                    else:
                        b.page("other.md" if change == "new-name" else "added.md", "# Tax\n")
                    self.before = setup.tree(b)
                    return apply(*args)

                with mock.patch.object(rt, "_apply", side_effect=edit), self.assertRaises(StdoError):
                    rt.retarget(b.definition, old, new, write=True)
                self.assertEqual(setup.tree(b), self.before)

    def test_inferred_split_separates_moved_and_existing_identical_links(self):
        for mode in ("split", "heading", "explicit", "retained"):
            with self.subTest(mode=mode), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/a/fee.md", f"{REQ}/a/more/fee.md"
                section = "## Terms\n\n[Other](../fee.md#terms)\n"
                receiving = "# Dest\n\n[Incoming](../fee.md#terms)\n\n"
                b.page("fee.md", "# Root\n")
                b.page("fee.md", "# Fee\n\n" + section, folder=f"{REQ}/a")
                b.page("fee.md", receiving, folder=f"{REQ}/a/more")
                b.page("rates.md", "# Rates\n\n[Fee](a/fee.md#terms)\n")
                b.names()
                if mode == "split":
                    (b.root / old).unlink()
                else:
                    b.page("fee.md", "# Fee\n", folder=f"{REQ}/a")
                b.page("fee.md", receiving + section, folder=f"{REQ}/a/more")
                source = old + "#terms" if mode in ("heading", "explicit") else old
                dest = new + "#terms" if mode == "explicit" else None
                result = rt.retarget(b.definition, source, dest, write=True)
                self.assertEqual(rt.exit_status(result), 0)
                text = (b.root / new).read_text()
                self.assertIn("[Incoming](#terms)", text)
                self.assertIn("[Other](../../fee.md#terms)", text)
                self.assertIn("[Fee](a/more/fee.md#terms)", (b.root / RATES).read_text())
                check = rb.check_references(b.definition)
                self.assertIn((new, "dead-citation"), {(x["path"], x["kind"]) for x in check["breaches"]})

    def test_a_split_pages_original_self_link_follows_its_unique_heading(self):
        for name in ("fee.md", "renamed.md"):
            with self.subTest(name=name), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/a/fee.md", f"{REQ}/a/more/{name}"
                section = "## Terms\n\n[Self](fee.md#terms)\n"
                b.page("fee.md", "# Fee\n\n" + section, folder=f"{REQ}/a")
                b.page(name, "# Dest\n", folder=f"{REQ}/a/more")
                b.page("rates.md", "# Rates\n\n[Fee](a/fee.md#terms)\n")
                b.names()
                (b.root / old).unlink()
                b.page(name, "# Dest\n\n" + section, folder=f"{REQ}/a/more")
                result = rt.retarget(b.definition, old, write=True)
                self.assertEqual(rt.exit_status(result), 0)
                link = "fee.md#terms" if name == "fee.md" else "#terms"
                self.assertIn(f"[Self]({link})", (b.root / new).read_text())
                self.assertIn(f"[Fee](a/more/{name}#terms)", (b.root / RATES).read_text())
                self.assertTrue(rb.check_references(b.definition)["valid"])

    def test_a_surface_swapped_for_a_link_to_the_same_files_stops_every_write(self):
        for receiver_only in (False, True):
            with self.subTest(receiver_only=receiver_only), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/a/fee.md", f"{REQ}/b/fee.md"
                b.page("fee.md", "# Fee\n", folder=f"{REQ}/a")
                if receiver_only:
                    b.page("rates.md", "# Rates\n\n[Fee](../../../specification/requirements/a/fee.md)\n",
                           folder="build_tenants/main/design")
                else:
                    b.page("rates.md", "# Rates\n\n[Fee](a/fee.md)\n")
                b.names()
                b.move(old, new)
                preview = rt.retarget(b.definition, old, new)
                self.assertEqual(len(preview["changes"]), 1)
                apply = rt._apply

                def swap(*args):
                    surface = b.root / REQ
                    moved = b.root / "moved-aside"
                    surface.rename(moved)
                    surface.symlink_to(moved, target_is_directory=True)
                    self.before = setup.tree(b)
                    return apply(*args)

                with mock.patch.object(rt, "_apply", side_effect=swap), self.assertRaises(StdoError):
                    rt.retarget(b.definition, old, new, write=True)
                self.assertEqual(setup.tree(b), self.before)

    def test_removed_target_with_a_preexisting_namesake_blocks_the_other_edits(self):
        self.fixture(other=True)
        self.b.move(OLD, NEW)
        self.b.remove(TAX)
        before = setup.tree(self.b)
        with self.assertRaises(rt._Held) as error:
            rt.retarget(self.b.definition, OLD, NEW, write=True)
        self.assertEqual(error.exception.listing["hold"], "ambiguous")
        self.assertEqual(setup.tree(self.b), before)

    def test_held_joint_move_explains_additional_drops_before_the_single_page_example(self):
        self.fixture()
        setup.committed_pair(self.b.root)
        self.b.move(OLD, NEW)
        self.b.move(TAX, OTHER)
        self.b.page("tax.md", "# Tax\n\nChanged terms.\n", folder=f"{REQ}/more")
        before = setup.tree(self.b)
        with self.assertRaises(rt._Held) as error:
            rt.retarget(self.b.definition, OLD, NEW, write=True)
        self.assertEqual(error.exception.listing["hold"], "ambiguous")
        self.assertEqual(setup.tree(self.b), before)
        advice, _, commands = str(error.exception).partition("then run ")
        self.assertIn("Add `--drop PATH` to the same command once for each other recorded path "
                      "you confirm is retired", advice)
        self.assertIn("Restore any missing target you still need", advice)
        self.assertIn("only the moved page's old entry", advice)
        self.assertEqual(commands, f"`stdo record-names --definition stdo_default.json --write --drop {OLD}` "
                                   "and `stdo check-references --definition stdo_default.json`")

    def test_a_refreshed_record_must_identify_both_pages_of_a_joint_move(self):
        for variant in ("both", "different", "two holders", "no names", "target only"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, new = f"{REQ}/a", f"{REQ}/b"
                source = "# Fees\n\n[Tax](tax.md)\n"
                target = "Text only.\n" if variant == "no names" else "# Tax\n\n## Rate\n"
                b.page("fee.md", source, folder=old)
                b.page("tax.md", target, folder=old)
                b.page("rates.md", "# Rates\n\n[Fee](a/fee.md)\n")
                if variant == "two holders":
                    b.page("other.md", "# Tax\n")
                if variant == "target only":
                    b.page("tax.md", target, folder=new)
                b.names()
                setup.committed_pair(b.root)
                b.move(f"{old}/fee.md", f"{new}/fee.md")
                if variant == "target only":
                    b.remove(f"{old}/tax.md")
                else:
                    b.move(f"{old}/tax.md", f"{new}/tax.md")
                    if variant == "different":
                        b.page("tax.md", "# Tax\n\n## Other rate\n", folder=new)
                    b.names()
                before = setup.tree(b)
                if variant == "both":
                    result = rt.retarget(b.definition, f"{old}/fee.md", f"{new}/fee.md", write=True)
                    self.assertEqual(rt.exit_status(result), 0)
                    self.assertIn("[Fee](b/fee.md)", (b.root / RATES).read_text())
                    self.assertEqual((b.root / new / "fee.md").read_text(), source)
                else:
                    with self.assertRaises(rt._Held) as hold:
                        rt.retarget(b.definition, f"{old}/fee.md", f"{new}/fee.md", write=True)
                    self.assertEqual(hold.exception.listing["hold"], "ambiguous")
                    self.assertEqual(setup.tree(b), before)

    def test_interlinked_pages_in_either_order_explain_the_second_hold(self):
        for first, second in (("tax", "fee"), ("fee", "tax")):
            with self.subTest(first=first), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                b.page("tax.md", "# Tax\n\n[Fee](fee.md)\n")
                b.page("fee.md", "# Fee\n\n[Tax](tax.md)\n")
                b.page("rates.md", "# Rates\n\n[Fee](fee.md) and [Tax](tax.md)\n")
                b.names()
                setup.committed_pair(b.root)
                b.move(OLD, NEW)
                b.move(TAX, OTHER)
                done = rt.retarget(b.definition, f"{REQ}/{first}.md", f"{REQ}/more/{first}.md", write=True)
                self.assertEqual(rt.exit_status(done), 0)
                self.assertEqual(done["kept"][0]["rule"], "moved-with-text")
                self.assertNotIn("note", done["changes"][0])
                before = setup.tree(b)
                for write in (False, True):
                    with self.assertRaises(rt._Held) as held:
                        rt.retarget(b.definition, f"{REQ}/{second}.md", f"{REQ}/more/{second}.md", write=write)
                    self.assertEqual(setup.tree(b), before)
                    self.assertEqual(held.exception.listing["hold"], "ambiguous")
                    advice = str(held.exception).partition("then run ")[0]
                    self.assertIn("one page at a time", advice)
                    self.assertIn("before moving the next", advice)
                    self.assertIn("by hand", advice)
                    self.assertIn("only confirmed", advice)

    def test_folder_move_in_both_page_orders_never_turns_a_live_link_dead(self):
        for first in ("tax", "fee"):
            with self.subTest(first=first), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                b.page("tax.md", "# Tax\n", folder=f"{REQ}/old")
                b.page("fee.md", "# Fee\n\n[Tax](tax.md)\n", folder=f"{REQ}/old")
                b.names()
                setup.committed_pair(b.root)
                b.move(f"{REQ}/old", f"{REQ}/new")
                for page in (first, "fee" if first == "tax" else "tax"):
                    before = setup.tree(b)
                    try:
                        rt.retarget(b.definition, f"{REQ}/old/{page}.md", f"{REQ}/new/{page}.md", write=True)
                    except rt._Held as hold:
                        self.assertEqual((first, page, hold.listing["hold"]), ("tax", "fee", "ambiguous"))
                        self.assertEqual(setup.tree(b), before)
                    self.assertEqual((b.root / REQ / "new/fee.md").read_text(), "# Fee\n\n[Tax](tax.md)\n")


class HistoricalDestinations(unittest.TestCase):
    """B-014. A stale record must not reverse a repair, even after a further move."""

    def assert_held(self, b, old, new, original, current, earlier=None):
        before = setup.tree(b)
        for write in (False, True):
            with self.assertRaises(rt._Held) as held:
                rt.retarget(b.definition, old, new, write=write)
            row, = held.exception.listing["targets"]
            self.assertEqual((row["path"], row["old_target"], row["current_target"]),
                             (new.partition("#")[0], original, current))
            self.assertGreater(row["line"], 0)
            if earlier:
                self.assertIn(earlier, row["prior_targets"])
                self.assertIn(earlier, str(held.exception))
                self.assertIn("The link's origin is uncertain", str(held.exception))
                self.assertNotIn("prior location", str(held.exception))
            self.assertEqual(setup.tree(b), before)

    def page_history(self, b):
        old = b.page("sub/fee.md", "# Fee\n\n[Tax](x.md)\n")
        b.page("sub/x.md", "# Unrelated\n")
        b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
        b.names()
        setup.committed_pair(b.root)
        record = rb.names_path(b.definition)
        saved = record.read_bytes()
        b.page("x.md", "# Intended\n")
        b.page("sub/fee.md", "# Fee\n\n[Tax](../x.md)\n")
        b.names()
        return old, record, saved

    def test_link_readings_survive_insertion_before_a_link(self):
        for place in ("original", "receiving", "index", "new heading", "intermediate"):
            with self.subTest(place=place), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, record, saved = self.page_history(b)
                prefix = "## Details\n\n" if place == "new heading" else "[Why](why.md) and "
                if place == "original":
                    b.page("sub/fee.md", f"# Fee\n\n{prefix}[Tax](../x.md)\n")
                    setup.run_git(b.root, "add", old)
                else:
                    b.remove(old)
                    b.page("fee.md", f"# Fee\n\n{prefix}[Tax](x.md)\n")
                    setup.run_git(b.root, "add", "-A", "--", old, OLD)
                if place != "index":
                    setup.run_git(b.root, "-c", "user.name=Tests", "-c", "user.email=test@localhost",
                                  "commit", "-qm", "Both links")
                if place == "original":
                    b.remove(old)
                if place == "intermediate":
                    b.remove(OLD)
                new = b.page("other/fee.md" if place == "intermediate" else "fee.md", "# Fee\n\n[Tax](x.md)\n")
                b.remove(f"{REQ}/x.md")
                record.write_bytes(saved)
                self.assert_held(b, old, new, f"{REQ}/sub/x.md", str(Path(new).parent / "x.md"),
                                 f"{REQ}/x.md" if place == "intermediate" else None)

    def test_the_declared_move_ignores_a_neighbour_that_keeps_its_link(self):
        for variant in ("ordinary", "staged", "edited", "other prose", "peer edit", "staged peer",
                        "unrelated edit", "missing", "committed", "no Git", "missing committed"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                text = "# Fee\n\n[Tax](x.md)\n"
                old = b.page("sub/fee.md", text)
                if not variant.startswith("missing"):
                    b.page("sub/x.md", "# Tax\n")
                b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
                peer = b.page("other/fee.md", text + ("\nPolicy.\n" if variant == "other prose" else ""))
                b.page("other/x.md", "# Unrelated\n")
                b.names()
                if variant != "no Git":
                    setup.committed_pair(b.root)
                b.move(old, OLD)
                if variant in ("peer edit", "staged peer"):
                    b.page("other/fee.md", text + "\nUpdated.\n")
                if variant in ("staged", "staged peer"):
                    setup.run_git(b.root, "add", "-A")
                if variant.endswith("committed"):
                    setup.committed_pair(b.root)
                if variant == "edited":
                    b.page("fee.md", text + "\nNew detail.\n")
                if variant == "unrelated edit":
                    b.page("other/x.md", "# Unrelated\n\nChanged.\n")
                unchanged = (b.root / peer).read_bytes()
                before = setup.tree(b)
                preview = rt.retarget(b.definition, old, OLD)
                self.assertEqual(setup.tree(b), before)
                written = rt.retarget(b.definition, old, OLD, write=True)
                self.assertEqual(preview["changes"], written["changes"])
                self.assertEqual(rt.exit_status(written), 0)
                self.assertIn("](sub/x.md)", (b.root / OLD).read_text())
                self.assertIn("](fee.md)", (b.root / RATES).read_text())
                self.assertEqual((b.root / peer).read_bytes(), unchanged)
                self.assertEqual((b.root / REQ / "sub/x.md").exists(), not variant.startswith("missing"))

    def test_an_identical_neighbour_in_a_nested_product_keeps_its_own_target(self):
        for algorithm in ("sha1", "sha256"):
            with self.subTest(algorithm=algorithm), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                setup.run_git(root, "init", "-q", "--object-format=" + algorithm)
                b = setup.Bench(root)
                body = b"\xef\xbb\xbf# F\xc3\xa9e\r\n\r\n[Tax](x.md)\n"
                old = b.page("sub/fee.md", "")
                other = b.page("other/fee.md", "")
                for name in (old, other):
                    (b.root / name).write_bytes(body)
                b.page("sub/x.md", "# Tax\n")
                b.page("other/x.md", "# Other\n")
                b.names()
                setup.committed_pair(root)
                b.move(old, OLD)
                setup.run_git(root, "add", "-A")
                result = rt.retarget(b.definition, old, OLD, write=True)
                self.assertEqual(rt.exit_status(result), 0)
                self.assertEqual((b.root / OLD).read_bytes(), body.replace(b"(x.md)", b"(sub/x.md)"))
                self.assertEqual((b.root / other).read_bytes(), body)

    def test_an_unmerged_intermediate_cannot_hide_a_different_reading(self):
        with tempfile.TemporaryDirectory() as folder:
            b = setup.Bench(Path(folder))
            old = b.page("sub/fee.md", "# Fee\n\n[Tax](x.md)\n")
            b.page("sub/x.md", "# Tax\n")
            b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
            b.names()
            setup.committed_pair(b.root)
            b.move(old, OLD)
            # In an add/add conflict diff-files can show only the stage 2
            # link beside the unmerged row. Stage 3 holds the competing one.
            left = subprocess.check_output(["git", "hash-object", "-w", "--stdin"], cwd=b.root,
                                           input="# Fee\n\n[Tax](other.md)\n", text=True).strip()
            right = setup.run_git(b.root, "rev-parse", "HEAD:" + old)
            other = f"{REQ}/middle/fee.md"
            subprocess.run(["git", "update-index", "--index-info"], cwd=b.root, text=True, check=True,
                           input=f"100644 {left} 2\t{other}\n100644 {right} 3\t{other}\n")
            before = setup.tree(b)
            for write in (False, True):
                with self.assertRaisesRegex(StdoError, "middle/fee.md is unmerged"):
                    rt.retarget(b.definition, old, OLD, write=write)
                self.assertEqual(setup.tree(b), before)

    def test_intermediate_copy_stub_or_staged_page(self):
        for variant in ("copy", "copy and edit", "stub", "index", "replacement"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, record, saved = self.page_history(b)
                b.move(old, OLD)
                rt.retarget(b.definition, old, OLD, write=True)
                if variant == "stub":
                    b.page("sub/fee.md", "# Elsewhere now\n")
                    b.names()
                if variant == "index":
                    setup.run_git(b.root, "add", OLD, f"{REQ}/x.md")
                else:
                    setup.committed_pair(b.root)
                if variant == "stub":
                    b.remove(old)
                new = b.page("other/fee.md", (b.root / OLD).read_text() +
                             ("\nSome prose.\n" if variant == "copy and edit" else ""))
                if variant == "replacement":
                    b.page("fee.md", "# Different page\n")
                elif not variant.startswith("copy"):
                    b.remove(OLD)
                b.remove(f"{REQ}/x.md")
                record.write_bytes(saved)
                self.assert_held(b, old, new, f"{REQ}/sub/x.md", f"{REQ}/other/x.md", f"{REQ}/x.md")

    def test_a_retained_link_without_its_own_matching_record_leaves_the_origin_uncertain(self):
        # The names record agrees with the declared old address in every case.
        # The same link also stands at a different address with a different target.
        for variant in ("untracked", "staged", "committed", "changed links", "no Git"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                text = "# Fee\n\n[Tax](x.md)\n"
                old = b.page("sub/fee.md", text)
                b.page("sub/x.md", "# Local tax\n")
                b.page("x.md", "# Main tax\n")
                b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
                if variant == "changed links":
                    b.page("fee.md", text + "\n[Rates](rates.md)\n")
                b.names()
                if variant != "no Git":
                    setup.committed_pair(b.root)
                b.remove(old)
                b.page("fee.md", text)
                if variant == "staged":
                    setup.run_git(b.root, "add", OLD)
                elif variant == "committed":
                    setup.committed_pair(b.root)
                new = b.page("other/fee.md", text)
                self.assert_held(b, old, new, f"{REQ}/sub/x.md", f"{REQ}/other/x.md", f"{REQ}/x.md")

    def test_conflicting_names_records_survive_deletion_of_the_intermediate_page(self):
        for variant in ("deleted", "relisted", "HEAD only", "index only"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old, record, saved = self.page_history(b)
                setup.committed_pair(b.root)
                b.move(old, OLD)
                rt.retarget(b.definition, old, OLD, write=True)
                setup.committed_pair(b.root)
                copy = (b.root / OLD).read_text()
                b.remove(OLD)
                if variant == "relisted":
                    b.page("rates.md", "# Rates\n\nNone.\n")
                    b.names()
                later = record.read_bytes()
                if variant == "index only":
                    record.write_bytes(saved)
                setup.committed_pair(b.root)
                if variant == "HEAD only":
                    record.write_bytes(saved)
                elif variant == "index only":
                    record.write_bytes(later)
                if variant.endswith("only"):
                    setup.run_git(b.root, "add", record.name)
                record.write_bytes(saved)
                new = b.page("other/fee.md", copy)
                self.assert_held(b, old, new, f"{REQ}/sub/x.md", f"{REQ}/other/x.md", f"{REQ}/x.md")

    def test_a_peer_in_both_records_is_independent_of_a_new_page(self):
        with tempfile.TemporaryDirectory() as folder:
            b = setup.Bench(Path(folder))
            text = "# Fee\n\n[Tax](x.md)\n"
            peer = b.page("fee.md", text)
            b.page("x.md", "# Peer tax\n")
            b.names()
            setup.committed_pair(b.root)
            old = b.page("sub/fee.md", text)
            b.page("sub/x.md", "# Local tax\n")
            b.names()
            b.move(old, NEW)
            result = rt.retarget(b.definition, old, NEW, write=True)
            self.assertEqual(rt.exit_status(result), 0)
            self.assertIn("](../sub/x.md)", (b.root / NEW).read_text())
            self.assertEqual(text, (b.root / peer).read_text())

    def test_a_folder_target_can_survive_in_the_index_or_head_alone(self):
        for place in ("HEAD", "index", "neighbour"):
            with self.subTest(place=place), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                old = b.page("sub/fee.md", "# Fee\n\n[Data](data/)\n")
                b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
                b.file(f"{REQ}/sub/data/a.txt")
                b.names()
                setup.committed_pair(b.root)
                address = f"{REQ}/data" + ("base" if place == "neighbour" else "")
                b.file(f"{address}/nested/file.txt")
                if place == "HEAD":
                    setup.committed_pair(b.root)
                    setup.run_git(b.root, "rm", "--cached", "-r", address)
                else:
                    setup.run_git(b.root, "add", address)
                b.remove(address)
                b.move(old, OLD)
                if place == "neighbour":
                    self.assertEqual(rt.exit_status(rt.retarget(b.definition, old, OLD, write=True)), 0)
                    self.assertIn("](sub/data/)", (b.root / OLD).read_text())
                else:
                    self.assert_held(b, old, OLD, f"{REQ}/sub/data", f"{REQ}/data")

    def test_section_moved_twice_between_existing_pages(self):
        for variant in ("recorded", "index only", "stale record", "ordinary"):
            with self.subTest(variant=variant), tempfile.TemporaryDirectory() as folder:
                b = setup.Bench(Path(folder))
                section = "\n## Tax\n\n[T](x.md)\n"
                old = b.page("sub/fee.md", "# Fee\n" + section)
                b.page("sub/x.md", "# Unrelated\n")
                b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md#tax)\n")
                prior = b.page("b.md", "# B\n")
                new = b.page("other/c.md", "# C\n")
                b.names()
                setup.committed_pair(b.root)
                record = rb.names_path(b.definition)
                saved = record.read_bytes()
                b.page("sub/fee.md", "# Fee\n")
                if variant != "ordinary":
                    b.page("b.md", "# B\n" + section)
                    b.page("x.md", "# Intended\n")
                    if variant == "index only":
                        setup.run_git(b.root, "add", prior)
                    else:
                        if variant == "recorded":
                            b.names()
                        setup.committed_pair(b.root)
                    b.page("b.md", "# B\n")
                b.page("other/c.md", "# C\n" + section)
                record.write_bytes(saved)
                if variant == "ordinary":
                    result = rt.retarget(b.definition, old + "#tax", new + "#tax", write=True)
                    self.assertEqual(rt.exit_status(result), 0)
                    self.assertIn("](../sub/x.md)", (b.root / new).read_text())
                else:
                    self.assert_held(b, old + "#tax", new + "#tax", f"{REQ}/sub/x.md",
                                     f"{REQ}/other/x.md", f"{REQ}/x.md")

    def test_committed_rooted_link_is_left_alone_during_ordinary_repair(self):
        with tempfile.TemporaryDirectory() as folder:
            b = setup.Bench(Path(folder))
            old = b.page("sub/fee.md", "# Fee\n\n[Tax](x.md) and [P](/specification/PRODUCT.md)\n")
            b.page("sub/x.md", "# Tax\n")
            b.page("rates.md", "# Rates\n\n[Fee](sub/fee.md)\n")
            b.names()
            setup.committed_pair(b.root)
            b.move(old, OLD)
            preview = rt.retarget(b.definition, old, OLD)
            result = rt.retarget(b.definition, old, OLD, write=True)
            self.assertEqual(preview["changes"], result["changes"])
            self.assertEqual(rt.exit_status(result), 0)
            self.assertEqual((b.root / OLD).read_text(),
                             "# Fee\n\n[Tax](sub/x.md) and [P](/specification/PRODUCT.md)\n")
            self.assertIn("](fee.md)", (b.root / RATES).read_text())


class SelectionLaws(unittest.TestCase):
    """Check the selections separately from file reads, URL spelling and the CLI."""

    def test_sole_candidate_and_precedence(self):
        from stdo_toolchain.decisions import first_match, sole

        self.assertIsNone(sole([]))
        self.assertIsNone(sole(["a", "b"]))
        self.assertIsNone(sole(["a", "a"]))
        self.assertEqual(sole(set(["a", "a"])), "a")
        self.assertEqual(sole([0]), 0)
        self.assertEqual(first_match((True, 0), (True, 2), otherwise=3), 0)
        self.assertEqual(first_match((False, 0), (True, 2), otherwise=3), 2)
        self.assertEqual(first_match(otherwise=3), 3)

    def test_each_heading_has_exactly_one_origin(self):
        from itertools import product

        for witnessed, old, listed, here in product((False, True), repeat=4):
            result = rt._unit_origin(witnessed=witnessed, matches_old=old, listed_old=listed, matches_here=here)
            self.assertEqual(result == "missing", not witnessed)
            self.assertEqual(result == "first", witnessed and old)
            self.assertEqual(result == "completed", witnessed and not old and not listed and here)
            self.assertEqual(result == "obsolete", witnessed and not old and (listed or not here))

    def test_every_plan_requires_one_origin_and_separate_consistency_and_target_checks(self):
        from itertools import product

        for origin, given, conflict in product(rt.ORIGINS, rt.FROM_RECORD, (False, True)):
            with self.subTest(origin=origin, given=given, conflict=conflict):
                hold = rt._hold_reason(origin, given, conflict)
                self.assertEqual(hold is None, origin == "first" and given != "other" and not conflict)
                if hold is not None:
                    self.assertIn(hold, rt.HOLDS)
                if origin != "first":
                    self.assertEqual(hold, origin)
                elif given == "other":
                    self.assertEqual(hold, "other-value")
                elif conflict:
                    self.assertEqual(hold, "ambiguous")

    def test_no_live_link_can_be_rebased_to_a_different_target(self):
        from itertools import product

        # Preserve all sixteen former observations on the smaller decision domain.
        for exists, live, distinct, replay in product((False, True), repeat=4):
            joint = live and not exists and not distinct
            result = rt._link_action(live_here=live, competing=replay, joint=joint)
            self.assertEqual(result == "rebase", not live and not replay)
            self.assertEqual(result == "ask", replay or (live and (exists or distinct)))
            self.assertEqual(result == "keep", live and not exists and not distinct and not replay)

    def test_every_link_decision_including_inconsistent_inputs(self):
        from itertools import product

        for live, competing, joint in product((False, True), repeat=3):
            result = rt._link_action(live_here=live, competing=competing, joint=joint)
            self.assertEqual(result == "rebase", not live and not competing and not joint)
            self.assertEqual(result == "keep", live and not competing and joint)
            self.assertEqual(result == "ask", competing or (live != joint))
