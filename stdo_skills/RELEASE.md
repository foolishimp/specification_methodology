# STDO Skills 3.3.5 installation and migration

**Private candidate.** Use the offline kit and its inventory for this
installation. The public release recipe requires the published cohort
record. The installer binds Skills for one host at a time. It does not
adopt a pin, update AGENTS.md or CLAUDE.md, install Builder, change host
settings or upgrade an existing installation. Check the managed blocks
separately using the matched manager's `bootstrap --check` after writing.
Use a clean project for a trial and preserve any existing receipts.

STDO Skills supplies Codex and Claude bindings for STDO 3.3.5.
Its Product ID is `urn:stdo:product-definition:stdo-skills`.
The two hosts use Purpose Context as their only external component.

Use `cohort-release-v3.3.5.json` to identify the Method and both companion
archives. Verify the record and the assets against the digests from the
same release before extracting. Install the Method with its paired manager.
Check the installed manifest against `stdo-v3.3.5-manifest.json`,
SHA-256 `7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4`.

Extract `stdo-skills-v3.3.5.zip` and `stdo-purpose-context-v3.3.5.zip`
side by side. Check `stdo_skills/INVENTORY.json` and the independently
pinned `purpose_context/PUBLIC_MANIFEST.json`. Follow the
[installation guide](scripts/INSTALLATION.md) with those two directories
and the verified native installation root.

The versioned package records its actual native method URI and manifest digest.
Installation requires the consumer Product Definition to select that same
complete cut. It verifies the native manager/plugin, selected interpreter and
every public component member, then writes fresh workspace bindings and an exact
receipt. Codex receives the native five core workflows; Claude also receives
native refresh. Both consume the canonical Purpose Context Product.
The visual component has been retired. Qualification and publication each
have their own release records.

The release runtime uses `stdo-skills/` under the selected host root and a
`stdo-skills.receipt.json`. Development mode retains `stdo-skills-dev/` and its
original receipt kind. Both modes reject collisions at shared skill roots and
verify/remove only the exact receipt-owned population. An interrupted install
retains its partial effects for reconciliation; a refusal is not a rollback.

An existing consumer remains on its current basis and installation until its
Product authority selects migration. Retain that installation's package and
receipt, reconcile local changes, and use its owning installer for removal only
when that replacement is authorized. Then select the new complete native basis
and default through the applicable Product adoption route, and install into fresh
roots. Do not delete broad host directories or rewrite legacy receipts. Historical
3.0.5-era packages require their original installer. Release publication does not
change global registrations or existing Product definitions.

Purpose Context retains the historical catalog entries and binds its two
current entries to the native 3.3.5 cut. Follow
[Getting Started](GETTING_STARTED.md) to select the actual purpose/query. Both
entries are unassessed: a delivery reports `covered: false` until an applicable
external assessment binds the exact index, corpus and query. A new query
inherits no semantic assessment; release publication, installation, complete
context receipt and task success remain distinct claims. Independent
assessments and native-use results are external exact-subject evidence.
Automatic host pickup and general effectiveness are claimed only where actually
observed.

The source Purpose Context manifest includes historical entries; the portable
release manifest selects only the two 3.3.5 entries. The release package's
dependency declaration pins that actual portable tree. Its inventory records the
transformation from the source dependency declaration, and Purpose Context's
`SOURCE_RELATION.json` records its catalog projection. Use the final package pin
when checking the installed path; the source pin is a different explicit subject.
