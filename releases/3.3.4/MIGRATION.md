# Moving pages with the STDO 3.3.4 manager

Read the installed release note and verify the native Method and paired
manager against the supplied inventory. Work at the standalone Product
root with the matching manager on PATH and its installation store selected.
Back up changes, stop other writers, preserve staged edits, and use
your actual definition filename and paths. Stop on unexpected output.

## When an ID appears twice

Read both locations before following the manager’s “cite it here” advice. File
order can point to the earlier, valid declaration. Keep the true declaration
in requirements. In a design list, change a citation such as
`- REQ-HELLO-001:` to `- REQ-HELLO-001,` and continue the sentence. Run
`stdo check-references --definition FILE` again with your definition filename.
A colon in that list can declare the ID again.

## Before moving

In this example `rates.md` links to `fee.md`, which links to `tax.md`. All
three start in the same folder. Refresh the generated names record while
the original files are in place and list who cites them.

```sh
definition=stdo_default.json
d=specification/requirements
stdo record-names --definition "$definition" --write &&
stdo check-references --definition "$definition" &&
stdo check-references --definition "$definition" --cited "$d/fee.md" &&
stdo check-references --definition "$definition" --cited "$d/tax.md"
```

Review and commit the original pages and the matching `.names.json` record together
before the move. Preserve any uncommitted changes separately. When restoring,
keep pages and record from the same revision. A restored record and its own
receipt could allow a second adjustment in 3.3.2. The manager needs no receipt here.
An optional `--from-record` must match the old page entry. It cannot prove
freshness or choose a target. The manager compares committed and
staged versions at the original and receiving paths where available.
An already corrected link can block a second adjustment even after
target deletion. An ordinary staged transfer can still contain its
original spelling. A completed repair can have that same spelling.
Inspect the committed, staged and working versions of both pages and
the targets. If the link in the moved page is broken but Git still
has a separate file at the path it names now, the manager holds the
whole plan and shows both targets. Restore any intended file, correct
the outgoing and incoming links by hand and check them before recording
names. Preserve any staged edits throughout.

## If the page or section moved twice

A page moved out of `sub/` and then into `other/` can have three readings
of `x.md`. Compare `sub/x.md`, `x.md` and `other/x.md`. Inspect the latest
commit, staged versions and saved edits even if a stub took the old name
or a copy remains in the middle. Compare the actual links and path spellings
at each location, including accented filenames. The manager can now detect
conflicting readings after other links were inserted or removed. It can
also check for an earlier location of a section even when both pages
still exist. An unrelated, unchanged page sharing a heading and a link
alone does not establish a copy. Identical pages may still cause a hold.

For a held plan, compare the link on the reported line with `old_target`,
`current_target` and, when present, `prior_targets` in the JSON report.
Check the same heading on each page for a moved section. If the link names
a missing folder, look for tracked files beneath that path in the latest
commit and staging area. Their presence can establish a competing folder
even when it has been removed locally. Restore the intended destination
if needed, then correct the links by hand before updating the record.

Rooted links such as `/specification/PRODUCT.md` stay rooted while nearby
relative links are repaired. Run the reference check and correct reported
rooted links by hand. The manager compares selected snapshots. It does
not search every older commit or recover lost edits. Checking repeated
moves adds a scan of Product paths and comparison of declared page text
for each receiving page. Measure on a copy for a large Product.

## If the move is already committed

If you already committed a plain move, try the preview in a full clone.
The manager can recognise an unchanged page moved alone in the latest
commit when its parent and matching names record are available, the old
target remains and there is no conflicting evidence. A shallow clone
missing that parent, other edits in the commit or an uncertain original
can require correction by hand. Moving and repairing before committing
still works without a previous checkout.

**A partial restore can hide a change of target.** Suppose the committed
page in `sub/` linked to `sub/x.md`. You changed the link to a different
`x.md` outside `sub/` and moved the page there. If the restore erases all
evidence of that edit and the intended file disappears, the manager sees the same
state as a first move. It can print a change from `x.md` to `sub/x.md`
and pass the check. It follows the unique committed target.

In preview and write the manager adds this note beside each rebased link,
including in the `note` field of that change with `--json`.

> Lost uncommitted intent cannot be recovered. Check this target after a partial restore.

The note describes a limit. It cannot tell whether a restore happened.
Compare with your saved edits. If intent is unclear, stop and ask the author.

## Preview the move

Move `fee.md` by hand into a new `more/` folder. Leave `tax.md` in place
for the ordinary case. Preview the repair before refreshing the record.

```sh
stdo retarget --definition "$definition" "$d/fee.md" "$d/more/fee.md"
```

Expect `fee.md` in `rates.md` to become `more/fee.md` and `tax.md` in the
moved page to become `../tax.md`. Read every change and kept link. Confirm
the actual files. Apply only a clear plan while the inputs are unchanged.

```sh
stdo retarget --definition "$definition" "$d/fee.md" "$d/more/fee.md" --write &&
stdo check-references --definition "$definition"
```

Inspect both links and the record on disk. Exit 1 from `retarget` can leave
edits with work outstanding. On a write failure inspect the recovery report
and files before retrying. Exit 2 alone does not prove that nothing changed.

## If both pages moved and the plan stops

Take a separate case where `tax.md` went into `more/` too and its body changed.
Even with matching headings, this could be a replacement. The same preview
can show both paths and the line in `more/fee.md`. An ambiguity hold exits 2
and writes nothing, even with `--write`. The link in `rates.md` still needs
repair. Compare the committed originals and ask the author which file to use.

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
