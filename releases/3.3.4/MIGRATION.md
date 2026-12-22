# Moving pages with the STDO 3.3.4 manager

Read the installed release note and verify the native Method and paired
manager against the supplied inventory. Work at the standalone Product
root with the matching manager on PATH and its installation store selected.
Back up changes, stop other writers, preserve staged edits, and use
your actual definition filename and paths. Stop on unexpected output.

**Already moved the page?** If the names record still matches the
original, go straight to [Preview the move](#preview-the-move). Keep
the record in place. Rebuilding it now can lose the original links.
If the record is stale, compare with saved originals before repairing.

## When an ID appears twice

Read both locations before following the manager’s “cite it here” advice. File
order can point to the earlier, valid declaration. Keep the true declaration
in requirements. In a design list, change a citation such as
`- REQ-HELLO-001:` to `- REQ-HELLO-001,` and continue the sentence. Run
`stdo check-references --definition FILE` again with your definition filename.
A colon in that list can declare the ID again.

## Before moving

In this example `rates.md` links to `fee.md`, which links to `tax.md`. All
three start in the same folder. Set the definition and folder for
this example. Before the move, refresh the record only if needed.
Check references and see who cites each page.

```sh
definition=stdo_default.json
d=specification/requirements
# Skip this command if the record is current.
stdo record-names --definition "$definition" --write

stdo check-references --definition "$definition" &&
stdo check-references --definition "$definition" --cited "$d/fee.md" &&
stdo check-references --definition "$definition" --cited "$d/tax.md"
```

Keep the pages and their `.names.json` record together. An ordinary
move needs no receipt or Git history. An optional `--from-record` must
match the old entry and cannot decide which target was meant.

## Preview the move

Suppose you moved `fee.md` by hand into `more/` and left `tax.md` in
place. Use the original record. The new page can still be untracked.

```sh
definition=stdo_default.json
d=specification/requirements
stdo retarget --definition "$definition" "$d/fee.md" "$d/more/fee.md"
```

Expect `fee.md` in `rates.md` to become `more/fee.md` and `tax.md` in the
moved page to become `../tax.md`. Even a broken link must keep naming
its original file. Restore a missing file if still intended. An untouched
copy elsewhere, even an identical one, cannot by itself change this plan.
Check every change and kept link. Apply only a clear plan with unchanged
inputs.

```sh
stdo retarget --definition "$definition" "$d/fee.md" "$d/more/fee.md" --write &&
stdo check-references --definition "$definition"
```

Inspect both links and the record on disk. Exit 1 from `retarget` can leave
edits with work outstanding. On a write failure inspect the recovery report
and files before retrying. Exit 2 alone does not prove that nothing changed.

## If the page or section moved twice

If you moved `sub/fee.md` to `fee.md`, staged it, then moved it to
`other/fee.md`, a link to `x.md` can have three readings. Compare
`sub/x.md`, `x.md` and `other/x.md`. The intermediate path can still
matter after the file leaves it. Inspect the reported line, including
`old_target`, `current_target` and any `prior_targets` in JSON. Check
exact path spellings, working files and any staged and committed versions.

For a section, compare the page it left and the page that received it.
For a missing folder, check for tracked files under it. Rooted links
stay rooted. Check reported ones by hand. If destinations conflict,
the whole plan stops. Confirm the intended target and fix both incoming
and outgoing links before recording names.

## If the move is already committed

Preview in a full clone. The manager can recognise an unchanged page
moved alone in the latest commit when its parent, the matching names
record and intended target remain available. A shallow clone or further
edits can require hand repair. Only selected changes are checked.

**A partial restore can hide a change of target.** If it erases every
trace of an uncommitted choice and that target disappears, the result
can look like a plain move. The manager follows the unique committed
relationship. Both preview and write show a warning beside each rebased
link, including in the `note` field with `--json`.

> Lost uncommitted intent cannot be recovered. Check this target after a partial restore.

Compare the destinations with your saved edits. Ask the author if unsure.

## If both pages moved and the plan stops

Take a separate case where `tax.md` went into `more/` too and its body changed.
Even with matching headings, this could be a replacement. The same preview
can show both paths and the line in `more/fee.md`. An ambiguity hold exits 2
and writes nothing, even with `--write`. The link in `rates.md` still needs
repair. Compare the originals and ask the author which file to use.

In **both** cases change the link in `rates.md` by hand to `more/fee.md`.
Correct any other callers too. The manager tells you to restore any missing target
you still need. Its example drops only the old fee path. Add one `--drop PATH`
to that same command for each other recorded path you confirm is retired.
If both pages moved, omitting the tax path leaves a stale entry and the
check exits 1. Choose just one of these routes.

- **The author confirms both moves.** Keep `tax.md` in `more/fee.md` after
  verifying it opens the intended page. Retire both old paths.

```sh
stdo record-names --definition "$definition" --write --drop "$d/fee.md" --drop "$d/tax.md" &&
stdo check-references --definition "$definition"
```

- **The new tax page is unrelated.** Preserve it. Restore the intended
  original at its old location from a trusted copy and edit `more/fee.md`
  to link to `../tax.md`. Retire only the old fee path.

```sh
stdo record-names --definition "$definition" --write --drop "$d/fee.md" &&
stdo check-references --definition "$definition"
```

Read the resulting links, inspect the record diff and resolve any remaining
reports. A clean check cannot establish author intent.

## Interlinked pages and self-links

If `fee.md` and `tax.md` cite each other, move one page at a time where
possible. Preview, apply and check the first repair before moving the
second. Repairing one move can retire an old name needed to verify the
other. When both files move together, the second command can hold in
either order even if the contents match the commit.

A hold leaves the earlier repair in place. Compare the remaining links
with the originals. Correct outgoing and incoming links by hand. For
example, if both moved into `more/` and only the old tax path remains
recorded, check both links inside `more/` and fix any caller still
pointing to the old tax path. Once you confirm its retirement, run
`stdo record-names --definition "$definition" --write --drop "$d/tax.md"`
and `stdo check-references --definition "$definition"`.

A resolving self-link may still be wrong. Suppose `a/fee.md` cited
`tax.md` and you moved that page to `b/tax.md`. The same link now opens
the moved page itself. If you meant the original tax page, change the
link in `b/tax.md` to `../a/tax.md` and repair the incoming links to the
moved page. Verify the destinations **before** updating the names record.
Retire only the confirmed old path `$d/a/fee.md` and run the check again.

## Other limits

- Retargeting a folder handles citations of the folder itself. A folder gets
  no receipt. Omit `--from-record`. Check each page separately, even after a
  successful folder command. In 3.3.2 the order could break a sibling link.
  A verified joint move may keep that link. Finish the companion page too.
- Inspect unresolved symlink paths by hand. A move can list an old symlink
  as unchanged and omit a link through a symlinked folder. Use direct paths.
- A bare prose path like `A.md#9-evidence`, or `A.md#notes` and `A.md#notes-1`
  for duplicate Notes headings, can get a note. A lone fragment in a sentence
  gets no such note. In a Markdown link these anchors are breaches. Use
  unique, unnumbered headings and check the destinations.
- One 3.3.2 check on a copied 1,668-file Product took 17 minutes 23 seconds
  and 7.6 GB peak on macOS arm64. Measure your own workload on a copy.

Installation and adoption are separate. See the installed Method release
note under “Moving an existing Product” before changing a Product's
selected basis. Keep the earlier installation available for recovery.
