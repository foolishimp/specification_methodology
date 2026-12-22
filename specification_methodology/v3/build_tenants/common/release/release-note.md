# STDO 3.3.4

Kind: release note

A moved link can open the wrong file even when the reference check passes.
The manager now looks for conflicting destinations after links are inserted
or removed, a page is copied or moved again, or a section moves between
existing pages. A tracked folder can also supply evidence of a different
destination. If the evidence conflicts, `stdo retarget` holds the whole
plan for you to inspect. The standards and frame rules are unchanged.

The native tag is `specification_methodology/v3.3.4`, profile `stable-v1`.
Its predecessor and the Method used to build it are
`specification_methodology/v3.3.3`, native commit
`1153110f91b5c43f37572524e627c455d3467745`. The construction basis
does not select a version for an existing Product. Verify the installed
manifest against the exact release assets before adopting this cut.

## Preview a page move

**Check every destination before writing, especially after a restore.**
In 3.3.2 a restored names record and its matching receipt could let a
second repair adjust a link twice. This manager checks the original and
receiving pages, including committed and staged evidence where available.
A page staged at the new location can still contain its original links.
An ordinary unambiguous move needs the current names record with the
original links. It needs no receipt. An optional
`--from-record` must match the old page's entry and cannot establish
freshness or settle a target conflict.

The manager checks the latest commit and staging area. Even a stub at
an old path or a surviving copy at an intermediate path can matter.
For example, a link to `x.md` on a page moved out of `sub/` and then into
`other/` might refer to `sub/x.md`, `x.md` or `other/x.md`. Compare all
three and any earlier locations shown in `prior_targets`. Verify the
actual path spellings, including accented filenames. An unrelated,
unchanged page with the same heading and link alone does not establish
a copy. An identical page can still cause a hold.

For a section move, compare the links under its heading in each page.
For a folder link, look for tracked files inside the folder even if it is
missing from the working tree. A rooted link such as `/specification/PRODUCT.md`
stays rooted during a relative link repair. Check it separately and correct
it by hand if reported.

For a plain move already committed, preview it in a full clone. An
unchanged page moved alone in the latest commit can be recognised when
the parent, matching names record and intended target remain available.
A shallow clone, a changed link or a conflicting target can require a
manual correction. These checks cover selected Git snapshots. They
cannot recover every earlier version or infer the author's choice.

If a partial restore erases all evidence of an uncommitted choice and
its target disappears, the files can look exactly
like a first move. The manager follows the unique committed relationship.
In preview and write, including JSON, it warns beside each rebased link
that lost uncommitted intent cannot be recovered. Even a link to the
wrong document can pass the reference check. Compare the paths with the
originals and any saved edits. If unsure, stop and consult the author.

Use one writer. Back up local edits and keep pages and names record
together. Before moving a page, run `stdo record-names --definition FILE
--write` and `stdo check-references --definition FILE --cited OLD`.
After moving it, preview `stdo retarget --definition FILE OLD NEW`.
Review changes and kept links, then repeat with `--write` only on a
clear plan with unchanged inputs. Inspect the resulting files and run
`stdo check-references --definition FILE`. Replace FILE, OLD and NEW with
the definition filename and actual paths.

## Resolve a held plan

A conflict or uncertain companion move holds the entire plan, including
otherwise clear edits. The hold exits 2 and writes nothing. A write fault
can also exit 2. Inspect the recovery report and files before retrying.
Exit 1 can leave edits with work outstanding.

Compare both paths on the reported line and inspect the committed,
staged and working copies. A matching heading alone cannot establish
a joint move. Restore any missing target still intended. Correct outgoing
and incoming links by hand, including any unintended link to the moved
page itself. For every old path confirmed retired, add one `--drop PATH`
to the same `stdo record-names --definition FILE --write` command.
Review the record and check references again. The printed example
covers one retirement.

A folder command changes citations of the folder itself. A folder gets
no receipt. Omit `--from-record` and handle its pages separately.
Page order could break a sibling link in 3.3.2. For pages that cite one
another, the first repair can retire a name needed by the second.
Where possible, move and repair one page at a time. If both moved and
the second repair holds, finish by hand. Check every destination even
when a command succeeds.

See the rule in
[PRODUCT_DEFINITION, Citers, names record and moves](../standards/PRODUCT_DEFINITION.md#citers-names-record-and-moves).

## Reading the check

- A symlink at the old path can be listed as unchanged. A link through
  a symlinked folder can be omitted even when the command succeeds.
  Inspect unresolved paths and replace indirect links with direct ones.
- A bare prose path like `A.md#9-evidence`, or `A.md#notes` and
  `A.md#notes-1` for duplicate Notes headings, can produce a note.
  A lone fragment in a sentence produces no such note. In a Markdown
  link those anchors are breaches. Use unique, unnumbered headings.
  Notes alone never fail the check.
- If an ID appears twice, inspect both locations. File order can make
  the suggested edit point to the intended declaration. Keep the true
  declaration and change the other occurrence to a citation.
- One check with 3.3.2 on a copy of a 1,668-file Product on macOS arm64
  took 17 minutes 23 seconds and peaked at 7.6 GB. Measure the check
  on a copy of your own workload. No time or memory bound follows here.

## Moving an existing Product

Installation leaves the Product's selected basis intact. For an
authorized migration, preserve existing work and verify the current
installed basis. Select the intended source repository and
`stdo://channels/3.3.4` in the Product's definition. Run
`stdo adopt --definition FILE --dry-run` and check both identities and the
proposed change. Apply only a reviewed plan, using
`stdo adopt --definition FILE --accept-plan-sha256 DIGEST` with the
returned digest. Verify with `stdo status --definition FILE --verify`.
A changed plan needs a new preview. Preserve the earlier basis and its
matching installation for unaffected work.

Check references under the new basis. For migrations from 3.1.0 consult
the [heading map](../plugins/spec/references/HEADING_MAP.md). Repair
citations by name and inspect notes before recording reference-rule
adoption under the Product's authority. Run the check again. Older manager
writes can remove link evidence. Use the matched manager for the move.

## Distribution

The native package contains the standards, declarations,
[reading page](../standards/documentation/index.html), templates and
`plugins/spec`. Its paired manager uses CPython 3.13 on macOS arm64 for
the offline runtime. Verify the native manifest, manager wheel, pinned
constraints and runtime against the supplied inventory. Purpose Context
and STDO Skills require separate archives bound to this exact cut. The
seven asset names are `stdo-v3.3.4-manifest.json`,
`stdo_toolchain-3.3.4-py3-none-any.whl`,
`stdo-manager-constraints-v3.3.4-python313.txt`,
`stdo-manager-runtime-v3.3.4-macos-arm64-cp313.zip`,
`stdo-purpose-context-v3.3.4.zip`, `stdo-skills-v3.3.4.zip` and
`cohort-release-v3.3.4.json`. Use the release
record for the exact asset hashes and verification results. Follow
[Getting Started, New Project](../plugins/spec/references/GETTING_STARTED.md#new-project)
for a new installation from published assets. The selected runtime
covers macOS arm64 only. Other platforms need compatible wheel acquisition
and their own verification.

This distribution covers the Method, its paired manager, Purpose Context
and STDO Skills. It does not distribute a Builder or an SDLC starter kit.
The separate archives bind this Method even when their index IDs also
occur in earlier packages. Recheck each affected source, index and query
before relying on earlier evidence.

The current distribution excludes Representation Tools, STDO
Representation and Axiom Indexer. Their earlier visual documentation
and installation receipts stay with 3.1.0. The historical cut
`specification_methodology/v3.0.5-rc.1` retains its combined tooling,
generated explorers, ABI example, Lean sources, proof reader and results.
The Method retains its axiomatic calculus. The current installation
requires no visual component or replacement world model.

Package and frame checks establish their stated mechanical results.
Prior context assessments remain tied to their original cut and query.
No frame qualification, independent assessment or release verdict
follows from an installation.
