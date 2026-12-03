# STDO 3.3.0-rc.11: the private cut, second recut

Ticket T-009 cuts 3.3.0-rc.11 privately a third time, into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11/`
(`D` below), from the freeze this README is committed with. Each command is
recorded here by `run.py`, one `COMMANDS.json` per group. Scratch, `TMPDIR`
and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/recut2/`.

Two earlier cuts stopped. Their groups are kept unchanged:

- `stopped-04e32fa1a/`: the cut on the freeze `04e32fa1a`, stopped at the
  repairs group (the installed reader refused four members).
- `stopped-3272432be/`: the cut on the freeze `3272432be`, stopped at install
  check 1 (the agent route could not move a page the Product Definition
  locates). Its directory is now
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-stopped-3272432be/`.
  Its README says why it stopped.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. The groups of this cut follow the freeze.

## Repairs after the second stop

The commits `0fd043cc8` to `ea2443faf` repair what the second stop found,
each test first. A rehearsal built the wheel and payload from the head into
scratch twice and ran the four install checks from the installed pages.
Rehearsal 1 found one defect, fixed in `ea2443faf`. Rehearsal 2 found none.

The design for moving a located page:

- A locator field of the Product Definition cites the page it names. The
  fields are chosen by JSON path in `reference_binding._LOCATOR_FIELDS`:
  the declared surfaces and located pages, the frame bases' `uri` and
  `authority`, the bootstrap targets and additional authorities, the
  composition contracts, each local entry's `uri` and `authority`, and the
  bounded context's definition. `--cited` lists them, and the check judges
  them as it judges a link to a page.
- The names record tells a page not yet written from a page that moved. A
  declared page the record never listed stays "declared, not yet written",
  with no breach. A declared page the record lists and the disk no longer
  holds is "declared, and gone". Each field that names it is then a dead
  citation, and its message names `stdo retarget <old> <new page> --write`.
  The record's own line for the page names the same command.
- `stdo retarget` accepts a new place that exists on disk when the old page
  is gone and the definition declares or locates it. It binds the
  definition's surfaces again with the fields naming the new place, so the
  page is read where it now lies and its own relative links are rewritten. It
  rewrites the fields from their spans, relative to the definition's root, and
  drops the old page from the names record. A page that only other pages
  cite and that moved off every declared surface is still refused. The
  refusal says whether the new place does not exist or no declared surface
  reads it.

The choice for `$schema`: `stdo adopt` and cohort update write the identity
(`$id`) of the definition schema the target ships when that identity is a
`urn:`. They leave an identity as it is, and keep the locator rule only for a
target whose schema has no `urn:` identity. Grounds: PRODUCT_DEFINITION,
Required definition relations, says the definition names its schema by the
schema's identity, which the manager resolves in the basis. The adoption plan
shows `schema` in both `from` and `to`. In both rehearsals the rc.7 Product's
move by the five migration steps alone reached a passing check with no edit
of `$schema`.
