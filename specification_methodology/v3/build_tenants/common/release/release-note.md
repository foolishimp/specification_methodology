# STDO 3.3.5

Kind: release note

**Private release candidate.** Use the included offline installer and
inventory. The public distribution described below requires separate
qualification and publication. Existing projects stay on their verified pin.

[Start in Codex or Claude](../plugins/spec/references/GETTING_STARTED.md#how-to-use-stdo) with the intended outcome and an explicit role. For coordination,
establish the mandate, Executive reference frame and context before acting.
Delegation cannot enlarge a role. Retain the receiving model unless explicitly
selected. Choose and record sufficient effort for each assignment within
the model. The separate Builder preview holds live model dispatch. Direct
Skills remain usable for work within the actor's own grant.

Move a page by hand, then give `stdo retarget` its old and new paths.
The manager checks links to the page and preserves the original targets
of links inside it. An unrelated page that stayed put cannot block the
repair just because its contents match. A conflicting destination still
stops the whole plan before any write. The project entry now points to the model and effort decision.

The native tag is `specification_methodology/v3.3.5`, profile `stable-v1`.
Its predecessor and the Method used to build it are
`specification_methodology/v3.3.3`, native commit
`1153110f91b5c43f37572524e627c455d3467745`. The construction basis
does not select a version for an existing Product. Verify the installed
manifest against the exact release assets before adopting this cut.

## Preview a page move

**Already moved the page with a current names record?** Keep the record
as it was before the move. Preview the move with `stdo retarget`.
Use one writer, save your edits and substitute the definition filename
and actual paths for FILE, OLD and NEW.

1. If the record needs updating, run `stdo record-names --definition FILE --write`
   while the page is still in place.
2. Check callers with `stdo check-references --definition FILE --cited OLD`.
   Move the page by hand.
3. Preview with `stdo retarget --definition FILE OLD NEW`. Check every
   change and kept link. If the plan is clear and inputs still match, run
   `stdo retarget --definition FILE OLD NEW --write`.
4. Inspect the files and run `stdo check-references --definition FILE`.
   Even a link to the wrong document can pass the reference check. Open
   each destination to verify it.

A heading can move on its own. Omit NEW when each cited anchor has
exactly one other page that now holds it.

For example, move `sub/fee.md` to `fee.md`. A caller beside the new page
should now link to `fee.md`. On a clear move, `x.md` inside the page
still names `sub/x.md` even when that file is missing. Restore it if
needed. The new page can be untracked. An ordinary move needs no Git
history or receipt. An optional `--from-record` must match the old
entry and cannot settle a conflict.

Already committed the move? Preview in a full clone. The manager needs
evidence of a plain transfer and no conflicting target. Further edits
or a missing parent can require hand repair.

**After a partial restore, compare the preview with saved edits.** A
restore can erase every trace of a different choice. If the result
looks like a plain move, the manager preserves the unique committed
relationship. Preview and write, including JSON, warn beside each
rebased link that lost uncommitted intent cannot be recovered.

## Resolve a held plan

An ambiguity hold exits 2 and writes nothing. Compare the reported line
with the original, working, staged and committed copies where available.
If you staged `fee.md` before moving it again to `other/fee.md`, the
link `x.md` could mean `sub/x.md`, `x.md` or `other/x.md`. Check every
path shown, including `prior_targets`. For a section, inspect the page
it left. For a folder, look for tracked files inside it. The manager
checks selected changes and cannot reconstruct every earlier version.

A matching heading alone cannot prove a joint move. Repair interlinked
pages one at a time where possible. One repair can retire a name needed
by the next. If a plan holds, confirm the intended targets, restore any
missing files and correct incoming and outgoing links by hand. Add one
`--drop PATH` per confirmed retirement to the same
`stdo record-names --definition FILE --write` command. Inspect the record
and run the check again.

A folder command handles citations of the folder itself. Omit
`--from-record` and handle its pages separately. Rooted links stay
rooted during relative link repair. Correct reported ones by hand.

Exit 1 can leave edits with work outstanding. A write fault can also
exit 2. Inspect the recovery report and files before retrying.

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
`stdo://channels/3.3.5` in the Product's definition. Run
`stdo adopt --definition FILE --dry-run` and check both identities and the
proposed change. Apply only a reviewed plan, using
`stdo adopt --definition FILE --accept-plan-sha256 DIGEST` with the
returned digest. Verify with `stdo status --definition FILE --verify`.
A changed plan needs a new preview. Preserve the earlier basis and its
matching installation for unaffected work.

After a pin change, [refresh and check both project entries](../plugins/spec/references/GETTING_STARTED.md#check-project-startup).
Reinstall the matching Skills and verify their receipts before a fresh session.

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
seven asset names are `stdo-v3.3.5-manifest.json`,
`stdo_toolchain-3.3.5-py3-none-any.whl`,
`stdo-manager-constraints-v3.3.5-python313.txt`,
`stdo-manager-runtime-v3.3.5-macos-arm64-cp313.zip`,
`stdo-purpose-context-v3.3.5.zip`, `stdo-skills-v3.3.5.zip` and
`cohort-release-v3.3.5.json`. Use the release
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
