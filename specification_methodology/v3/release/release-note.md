# STDO 3.3.6

Kind: release note

Use the [engagement guide](../plugins/spec/references/GETTING_STARTED.md#how-to-use-stdo)
to start in Codex or Claude. Verify the selected project and recover the
assignment before acting. For coordination, use the Executive procedure
in the matching Skills package. Keep a separate Writer grant and preserve
independent assessment on resumption. Direct work needs no Builder.

The new software starter selects the [delivery contexts](../standards/SDLC_DEFAULTS.md#delivery-contexts)
and the Executive profile when admitted. Use the basis reader to
acquire one role and its sources. Work from a prototype follows
[the experiment cycle](../standards/SDLC_DEFAULTS.md#from-a-proof-of-concept-to-the-next-experiment).

## Distribution

The manager carries the matching version. Purpose Context and Skills are separate
packages with their own checks. Existing projects keep their recorded
basis until explicitly migrated. The private Builder preview and World
Model trial are excluded. Live Builder dispatch remains disabled.

The native tag is `specification_methodology/v3.3.6` under `stable-v1`.
Its predecessor is `specification_methodology/v3.3.5` at
`ea7a9f4e20af69cb8cceb132bf7f81600ec9ecf0`.
Qualification and publication require separate evidence.

## Moving an existing Product

Preserve the previous installation and local work. Verify the old basis
and obtain the Product's migration authority. For a selected successor
preview `stdo adopt --definition FILE --dry-run`. Check the complete plan,
including the new manifest. Apply a reviewed plan with
`stdo adopt --definition FILE --accept-plan-sha256 DIGEST`. Recheck
`stdo status --definition FILE --verify` and
[refresh project startup](../plugins/spec/references/GETTING_STARTED.md#check-project-startup).
Keep the existing frame selection unless explicitly changed.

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

## Resolve a held plan

An ambiguity hold leaves files unchanged. Check the original, staged,
committed and working versions. Inspect `prior_targets` and confirm the
intended destinations with the owner. Restore missing files and repair
ambiguous links by hand. Preview again. After a partial restore the
remaining evidence can miss lost edits. Compare against your backup.
