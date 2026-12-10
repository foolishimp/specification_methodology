#!/usr/bin/env python3
"""Rekey the T-009 close-up proposals into the judgments the cut's derivation reads, on the cut's exact tree.

usage: rekey_proposals.py --proposals PROPOSALS.json --keys KEYS.json --conserved CONSERVED.json
                          --out JUDGMENTS.json --record RESTATED.json

PROPOSALS.json is T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json: 746 claims, 382 conserved by rule and
364 proposed, each stated where its `earlier` field says, the last of them on 7e5f31297. KEYS.json and CONSERVED.json
are the keyed derivation's --keys-out and --conserved-out over the cut's exact payload (step7b/derive_dispositions.py
with the step 7d options and the rc.12 selection). The tool refuses unless the derived keys equal the proposed keys
and the conserved-by-rule keys equal the proposal's.

Each judgment is {disposition, semantic_comparison, successor_locus}, the fields the derivation reads. A proposal
that states them is carried with its words. A proposal that states a `reason` (and a `rule`) carries the reason as
its semantic comparison, the rule appended, and its claim key as its successor locus.

A proposal whose successor fingerprint differs on this tree, or whose statement names a fact of the 3.3.0-rc.7
candidate or a version the payload no longer states, or the manager's (whose fingerprint in --list mode never sees
the manager), was read again against this tree. rc.11 (from rc.10's tool, the same mechanism): the close-up record
was brought to the source before the cut (7e5f31297) claim by claim, so on this tree only the version lines of the
cut (the plugin's two manifests and the release note's title), the note's Corrected method claim, whose successor
sources the title section's lines join by the difference's alignment, and the seven predecessor-cohort claims, read
against the rc.11 selection, differ; the frame, manifest, README and SPEC_METHOD claims that rc.10's table read again
now carry fingerprints current on this tree and statements that hold, and leave the table. New Project, Using STDO,
the documentation page and the manager are restated for this cut's facts. The recut of rc.11 after the first run
stopped at the plugin reader (149d034eb to 5a9a1d8ac): the reader reads a heading's alias line, anchor elements with
text after them and a `<` line that continues a paragraph, and refuses a lone tag wherever it stands; Coordinated
Handoff's Compact Source Acquisition states each form it reads and refuses; those two claims are read again and
restated, and the note's Corrected method claim names the plugin bullet and the Size table's recount. RESTATED
The second recut, after the cut on 3272432be stopped at install check 1 (35042a612 to the freeze): the Reference
check reads a locator field of the Product Definition as a citation of its page, tells a declared page that is gone
from one not yet written, and gives the plain form for a link to a standard from the method's own tree; retarget
moves a declared or located page with its fields; adopt and cohort update write the identity of the target's
definition schema; Getting Started stops first at the interpreter. Getting Started's Get Ready To Work and New
Project, PRODUCT_DEFINITION's Bounded-context semantic resolution (whose successor sources hold the Reference check),
the manager and the note's Corrected method are read again for it. RESTATED
below holds each one: its new statement, or None where the statement holds and only a note is added. Its disposition
is unchanged except where the new statement names one. Every judgment stays proposed by the build and awaits the Product owner's acceptance; nothing here
accepts one.

rc.12 (from rc.11's tool, the same mechanism): every claim whose derived fingerprint differs from the rc.11 freeze's
(d35284567) was read again against `git diff d35284567 <tree>`: 25 section and cohort claims, the 39 claims of the 13
predecessor frames, and the manager, whose fingerprint in --list mode never sees it. The changes since that freeze:
the fourth cold review's page findings (6d75a96b2); the signature clause reference names the present anchor
`#signature`, as the Executive ruled (9e0293636); the reference check reports two classes, breaches and notes
(beaa1130c, 1933044eb), and the pages tell an author to repair each breach and read each note once; the check reads
Markdown by one CommonMark parser, markdown-it-py, on which the manager now depends and which the offline runtime
bundles with mdurl; the version lines name 3.3.0-rc.12 and the selection is releases/3.3.0-rc.12/COHORT_INPUTS.json.
The frame pages, FRAME_INPUTS.json and the frame index were regenerated: each frame claim's task text, qualification
task, carried excerpt sections and qualification column equal the rc.11 freeze's and only digests and byte sizes
differ, which no statement names, so FRAME_REASON keeps each. A statement that no longer holds is restated; for
TRAVERSAL_OCCURRENCE, Closed profile signature the build now proposes superseded where it proposed conserved, since
the value the clause fixes changed. One claim is new on this tree: the fourth cold review changed PRODUCT_BASIS, Read
A Member From That Basis, whose one predecessor line that names ACTIVATION's reuse owner by a numbered anchor now
names its present anchor; the section was byte-identical to the predecessor before, so it was no claim of the
close-up. ADDED holds the build's proposal for it, proposed like every other and accepted by no one. The derived keys
must equal the proposals' and ADDED's. READ_AT.json, beside this tool, holds the fingerprint each claim read for
rc.12 was read against; the tool refuses where the derived fingerprint differs, so a claim changed after its reading
is not carried unread.

rc.13 (from rc.12's tool, the same mechanism): every claim whose derived fingerprint differs from the rc.12 freeze's
(39ed26c40) was read again against `git diff 39ed26c40 <tree>`: the two plugin manifests, the release note's title and
Corrected method claims, PRODUCT_DEFINITION's Bounded-context semantic resolution, the seven predecessor-cohort claims,
and the manager, whose fingerprint in --list mode never sees it. The changes since that freeze: the reference check
reads a link or image to a file of any kind or to a folder, an image element's `src` among them, as a citation that
must exist, its fragment read only on a Markdown or HTML page and its query no part of the path; `--cited` lists the
citers of such a file and refuses a fragment after one; `stdo retarget` moves such links and rewrites only the path
(a3a51bd3e to c14ba14b0); the version lines name 3.3.0-rc.13 and the selection is releases/3.3.0-rc.13/COHORT_INPUTS.json.
A statement that names a fact of rc.12 is restated; READ_AT.json holds the fingerprint each claim read for rc.13 was
read against.

rc.14 (from rc.13's tool, the same mechanism): the same twelve claims' derived fingerprints differ from the rc.13
freeze's (031056a4f), and each was read again against `git diff 031056a4f <tree>`, with the manager: the reference
check classifies every destination it reads once, as resolved, reported or listed with its reason; a path from `/`
is a dead citation; a placeholder is a whole path or a whole fragment; a page's fragment is checked whatever it opens
with; `stdo retarget` rewrites only the moved text's own links that resolved from the old place, reads each rewrite
back, and keeps a page in the names record while a mention names it, and a message names no command that leaves a
citation as written (3a41f6017 to 144197ec4); the release note's Changes to the manager lists these, and its Size
table is recounted (98d40710c to 144197ec4); the version lines name 3.3.0-rc.14
and the selection is releases/3.3.0-rc.14/COHORT_INPUTS.json. A statement that names a fact of rc.13 is restated;
READ_AT.json holds the fingerprint each claim read for rc.14 was read against.

rc.15 (from rc.14's tool, the same mechanism): the same twelve claims' derived fingerprints differ from the rc.14
freeze's (7964879c3), and each was read again against `git diff 7964879c3 <tree>`, with the manager: the reference
tooling is brought into conformance with its design (f48c27ffd to 969f8a047): `--cited` lists an id only where the
check reads it as one, a page the definition declares and moves by hand is decided by the names record in the
check's message and in `stdo retarget`, which rewrites a citation's path alone where the new page lacks a recorded
fragment, `stdo retarget` re-bases a moved text's own relative links so a link dead before the move keeps naming
its missing target, and an error that is not the manager's own exits 2; PRODUCT_DEFINITION, Reference check says
so and its line-range cell names a line anchor in a link or not; the release note's Changes to the manager lists
these, and its Size table is recounted (7eec587e7, 278e48c38); the version lines name 3.3.0-rc.15 and the selection
is releases/3.3.0-rc.15/COHORT_INPUTS.json. A statement that names a fact of rc.14 is restated; READ_AT.json holds
the fingerprint each claim read for rc.15 was read against. No disposition differs from rc.14's.

rc.16 (from rc.15's tool, the same mechanism): the same twelve claims' derived fingerprints differ from the rc.15
freeze's (6645ab745), and each was read again against `git diff 6645ab745 <tree>`, with the manager: the second
increment on the reference tooling (946a5d078 to 03558443d): a generated region's markers count only in their
writer's place and form, the frame generator's pairs in its standards README beside its inputs and the bootstrap
block in a declared target, each marker alone on its line; `--cited` of a target that does not exist lists the dead
citations of it that the check reads and exits 0, an error only where nothing the check reads names it; `stdo
retarget` leaves as written, and lists as kept, a moved text's own link whose target is gone from the old place and
resolves from the new, but for a gone page the names record never listed; PRODUCT_DEFINITION, Reference check says
so, and its `--cited` sentences for a heading and a page list an id's lines only where the check reads it; the
release note's Changes to the manager lists these, and its Size table is recounted (1fd50ff22); the version lines
name 3.3.0-rc.16 and the selection is releases/3.3.0-rc.16/COHORT_INPUTS.json. A statement that names a fact of
rc.15 is restated; READ_AT.json holds the fingerprint each claim read for rc.16 was read against. No disposition
differs from rc.15's.

rc.17 (from rc.16's tool, the same mechanism): the same twelve claims' derived fingerprints differ from the rc.16
freeze's (62dfc7fb2), and each was read again against `git diff 62dfc7fb2 <tree>`, with the manager and the plugin's
reader: the third increment on the reference tooling (32db67823 to f8b3bf976): the names record keeps each id that
leaves its ids, by `--drop` or because no page whose names it keeps declares it, as withdrawn; a page that declares a
withdrawn id is a double declaration whose remedy is a new id; a citation of one is dead and names no command;
`record-names --restore <id>` takes one back; the plugin's reader gives heading words the anchor the check gives
them; PRODUCT_DEFINITION, Reference check says so; the release note's Changes to the manager and Changes to the
plugin list these, and its Size table is recounted; the version lines name 3.3.0-rc.17 and the selection is
releases/3.3.0-rc.17/COHORT_INPUTS.json. The plugin's reader, whose fingerprint changed and which rc.16's
READ_AT.json did not hold, was read again too and is added to it. A statement that names a fact of rc.16 is
restated; READ_AT.json holds the fingerprint each claim read for rc.17 was read against. No disposition differs from
rc.16's.

rc.18 (from rc.17's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.17 freeze's
(595deb640) were each read again against `git diff 595deb640 <tree>`, with the manager: the fourth increment on the
reference tooling (9f77cc441 to the code commit): `stdo retarget --write` changes in the names record only the
entries of the pages a move names, each name the move carried leaving the old page and each page it went to recorded
as it stands; it records no other page, withdraws and restores no id, lists each change and its dry run lists the
same, and leaves as it is a record not as `record-names` writes it; PRODUCT_DEFINITION, Reference check says so; the
release note's Changes to the manager lists it, and its Size table is recounted; the version lines name 3.3.0-rc.18
and the selection is releases/3.3.0-rc.18/COHORT_INPUTS.json. The plugin's reader is unchanged. A statement that
names a fact of rc.17 is restated; READ_AT.json holds the fingerprint each claim read for rc.18 was read against. No
disposition differs from rc.17's.

rc.19 (from rc.18's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.18 freeze's
(aa1786312) were each read again against `git diff aa1786312 <tree>`, with the manager: the fifth increment on the
reference tooling (bce31a4af to the freeze): `stdo retarget` renames no anchor: in a heading's words, which its
anchor is made from, a link's label that opens with the old page's name is kept as written and listed as kept, its
destination still rewritten, and a bare path, a path in angle brackets, text written as a link and a plain form
there are listed as not changed, each with the alias that keeps the anchor; its dry run lists what its write does,
both read from one plan made before anything is written; the check's message at such a citation names no command;
a label that opens with the cited page's name is part of its citation and no mention; PRODUCT_DEFINITION, Reference
check says so; the release note's Changes to the manager lists it, its paragraph on `$schema` states the
compatibility limit of a target whose definition schema has no `urn:` identity, and its Size table is recounted;
the version lines name 3.3.0-rc.19 and the selection is releases/3.3.0-rc.19/COHORT_INPUTS.json. The plugin's reader
is unchanged. A statement that names a fact of rc.18 is restated; READ_AT.json holds the fingerprint each claim read
for rc.19 was read against. No disposition differs from rc.18's.

rc.20 (from rc.19's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.19 freeze's
(76d722f73) were each read again against `git diff 76d722f73 <tree>`, with the manager: the sixth increment on the
reference tooling (259939aeb to the freeze): each remedy the check prints, applied as written, turns no live
citation dead and leaves the citation it stands at live, or says it cannot; at a citation written as text in a
heading's words the message first gives the alias that keeps the heading's anchor, then the correction by hand;
`stdo retarget` gives each place it keeps or does not change its rule; PRODUCT_DEFINITION, Reference check says so;
the release note's Changes to the manager lists it and its Size table is recounted; the version lines name
3.3.0-rc.20 and the selection is releases/3.3.0-rc.20/COHORT_INPUTS.json. The plugin's reader is unchanged. A
statement that names a fact of rc.19 is restated; READ_AT.json holds the fingerprint each claim read for rc.20 was
read against. No disposition differs from rc.19's.

rc.21 (from rc.20's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.20 freeze's
(c7ac153a7) were each read again against `git diff c7ac153a7 <tree>`, with the manager: the seventh increment on the
reference tooling (feed45619 to the freeze): `stdo retarget --write` and `record-names --write` write each file whole
or not at all, and a failed `retarget` restores each file it replaced and exits 2 with its listing; a names record
cut short or of another shape is refused with its restore, and only `--rebuild-without-withdrawn` writes over it;
an address a remedy proposes is checked before it is printed; PRODUCT_DEFINITION, Reference check says so and its
withdrawal sentence is corrected; the release note's Changes to the manager lists it and its Size table is
recounted; the version lines name 3.3.0-rc.21 and the selection is releases/3.3.0-rc.21/COHORT_INPUTS.json. The
plugin's reader is unchanged. A statement that names a fact of rc.20 is restated; READ_AT.json holds the
fingerprint each claim read for rc.21 was read against. No disposition differs from rc.20's.

rc.22 (from rc.21's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.21 freeze's
(480ef08e9) were each read again against `git diff 480ef08e9 <tree>`, with the manager: the owner's one-step
withdrawal of ids (619908b36) and the eighth increment on the reference tooling (e88e31aa2 to the freeze): an id or a
name the pages or the basis no longer hold, and that nothing outside a record cites, leaves the names record at the
next `record-names --write`, listed, with no `--drop`; until then the check reads the record as not current, naming
each that would leave, the command and, for one removed by mistake, the line written back; a page no declared surface
reads keeps its entry until `stdo retarget` or a drop; PRODUCT_DEFINITION, Reference check says so; the release
note's one-step bullet covers ids and names and its Size table is recounted; the version lines name 3.3.0-rc.22 and
the selection is releases/3.3.0-rc.22/COHORT_INPUTS.json. The plugin's reader is unchanged. A statement that names a
fact of rc.21 is restated; READ_AT.json holds the fingerprint each claim read for rc.22 was read against. No
disposition differs from rc.21's.

rc.23 (from rc.22's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.22 freeze's
(1ba846068) were each read again against `git diff 1ba846068 <tree>`, with the manager: the ninth increment on the
reference tooling (68d28c439 to the freeze): `stdo retarget` finds the moved text by the move whether or not anything
cites it, at the new place, or, where none is named, at the one other page that holds its anchor now, each section of
a split page so, and re-bases its own relative links; a moved section's own link to its old page names the old page,
save one to the moved heading or a name the section carried, which names the page the section went to, in the old
page's folder too; the release note gains one bullet saying so and its Size table is recounted; the version lines name
3.3.0-rc.23 and the selection is releases/3.3.0-rc.23/COHORT_INPUTS.json. PRODUCT_DEFINITION and the plugin's reader
are unchanged. A statement that names a fact of rc.22 is restated; READ_AT.json holds the fingerprint each claim read
for rc.23 was read against. No disposition differs from rc.22's.

rc.24 (from rc.23's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.23 freeze's
(058caa645) were each read again against `git diff 058caa645 <tree>`, with the manager: the tenth increment on the
reference tooling (9988f93a9 to the freeze): the parser keeps every text it parsed for the command; `stdo retarget` of
a section carries the headings inside it, each citation of a name such a heading makes rewritten to the page the
section went to where that page holds the name, which leaves the old page's entry in the names record, and a name the
page holds under another anchor kept in the record, its citations not changed and listed; the reference operations
declare their domain outcomes, which the design maps to core values, no output changed; PRODUCT_DEFINITION's Reference
check says that `stdo retarget` writes in the names record each name the moved text holds at the new place; the release
note gains three bullets and its Size table is recounted; the version lines name 3.3.0-rc.24 and the selection is
releases/3.3.0-rc.24/COHORT_INPUTS.json. The plugin's reader is unchanged. A statement that names a fact of rc.23 is
restated; READ_AT.json holds the fingerprint each claim read for rc.24 was read against. No disposition differs from
rc.23's.

rc.25 (from rc.24's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.24 freeze's
(8f10cec43) are the eleven READ_AT.json names; `git diff 8f10cec43 <freeze>` over specification_methodology/v2 and
specification_methodology/v3/build_tenants holds the five version lines alone, and the selection
releases/3.3.0-rc.25/COHORT_INPUTS.json differs from rc.24's by the version alone, so each differs by the version
alone. The statements that name this cut's version, selection, archives and manager assets name 3.3.0-rc.25; every
history entry of an earlier cut is kept as written. READ_AT.json holds the fingerprint each claim has at rc.25's
head.

rc.26 (from rc.25's tool, the same mechanism): the claims whose derived fingerprints differ from the rc.25 freeze's
(a09a68ce8) are the eleven READ_AT.json names, the same as at rc.25; `git diff a09a68ce8 <freeze>` over
specification_methodology/v2/src and specification_methodology/v3/build_tenants holds the five version lines alone
(the owner's restated exclusion in specification_methodology/v2/specification/PRODUCT.md is no part of the derived
claims), and the selection releases/3.3.0-rc.26/COHORT_INPUTS.json differs from rc.25's by the version alone, so each
differs by the version alone. The statements that name this cut's version, selection, archives and manager assets
name 3.3.0-rc.26; every history entry of an earlier cut is kept as written. READ_AT.json holds the fingerprint each
claim has at rc.26's head.

rc.27 (from rc.26's tool, the same mechanism, and eight claims read again): the claims whose derived fingerprints
differ from the rc.26 freeze's (325548eec) are fourteen of rc.26's READ_AT.json names and four claims rc.26's reading
did not hold. `git diff 325548eec <freeze>` over specification_methodology/v2/src and
specification_methodology/v3/build_tenants holds four of the five version lines (the fifth is
specification_methodology/v2/pyproject.toml) and the repairs made after rc.26's clean-machine check to Getting
Started, the stdo-work skill and the release note (425b08ca2, dc12a1692, 5d0854f5a); the selection
releases/3.3.0-rc.27/COHORT_INPUTS.json differs from rc.26's by the version alone. The ten version claims differ by the
version alone, and the statements that name this cut's version, selection, archives and manager assets name
3.3.0-rc.27. The eight claims of the repaired pages (Getting Started's Using STDO, Existing STDO-Governed Project,
Install Current Host Bindings, Use The Selected Native Skills, New Project and Read The Installed Documentation;
stdo-work's Construct And Prove; the release note's Corrected method) were each read again against the difference of
the predecessor export and the head, and RC27 restates each so that it states the whole difference from the
predecessor; where rc.26's statement left out a difference rc.26 already held, the rc.27 reason says so. Every history
entry of an earlier cut is kept as written. No disposition differs from rc.26's. READ_AT.json holds the fingerprint
each claim has at rc.27's head, the four added claims among them.

rc.28 (from rc.27's tool, the same mechanism, and claims read again after an independent review of rc.27): the claims
whose derived fingerprints differ from the rc.27 freeze's (49439ac73) are 55 of rc.27's READ_AT.json names; two
claims rc.27's reading did not hold, stdo-review's Evaluate and stdo-ticket's Procedure, are read again and added.
`git diff 49439ac73 <freeze>` over specification_methodology/v2/src and specification_methodology/v3/build_tenants
holds four of the five version lines (the fifth is specification_methodology/v2/pyproject.toml), the manager's
`--help` epilog and bootstrap refusal, and the repairs made after an independent review of rc.27 to SPEC_METHOD,
SDLC_DEFAULTS, the stdo-review, stdo-ticket and stdo-work skills and the release note, with the frame pages,
FRAME_INPUTS.json and the frame index regenerated (2883e2927, 96c7f292c, 16565bcef); the selection
releases/3.3.0-rc.28/COHORT_INPUTS.json differs from rc.27's by the version alone. The ten version claims differ by the
version alone, and the statements that name this cut's version, selection, archives and manager assets name
3.3.0-rc.28. The 39 frame claims, FRAME_INPUTS.json and the README's Documents differ by digests and byte sizes alone
(rc.28-work/claims_by_version.py); each was read and its statement holds, but for four frame tasks that RC28_FRAMES
restates to say exactly what the successor task drops and where the declaration still carries it. RC28 restates the
claims of the repaired sections and the manager so that each states the whole difference from the predecessor, and
the statement of COORDINATED_HANDOFF's Review Flow From The Selected Basis so that it quotes the successor's words;
stdo-review's Evaluate and stdo-ticket's Procedure, conserved at rc.27, are superseded: each gains the obligation to
run the reference check. Every history entry of an earlier cut is kept as written. READ_AT.json holds the fingerprint
each claim has at rc.28's head, the two added claims among them.

rc.29 (from rc.28's tool, the same mechanism, and claims read again after frame member-build-assess's task was
repaired): the claims whose derived fingerprints differ from rc.28's READ_AT.json are 52 of its 73 names, and rc.29
adds no claim. `git diff 66f69ec16 <freeze>` over specification_methodology/v2/src and
specification_methodology/v3/build_tenants holds four of the five version lines (the fifth is
specification_methodology/v2/pyproject.toml) and frame member-build-assess's task, which states again the
predecessor's clause "without self-review standing in for independent review" (T-009, row 12y), with the frame page,
FRAME_INPUTS.json and the frame index regenerated and the release note's Size table recounted (bf21b9af7); the
selection releases/3.3.0-rc.29/COHORT_INPUTS.json differs from rc.28's by the version alone. The ten version claims
differ by the version alone, and the statements that name this cut's version, selection and archives name
3.3.0-rc.29. The 39 frame claims, FRAME_INPUTS.json, the README's Documents and the note's Corrected method were each
read again against the predecessor and the successor text (rc.29-work/claim_fields_diff.py): 36 frame claims differ
only in the digests of FRAME_INPUTS.json and the README, which hold every frame; member-build-assess's copied section
text and prior qualification differ in its page's task line, sizes and digests; each statement holds, but for
member-build-assess's task, which RC29_FRAMES restates: the successor task states the clause again, so the task
changes mood alone. RC29 restates the manager for its version and gives each other claim read again its reason; a
reason with no new statement keeps the statement the claim already has. Every history entry of an earlier cut is
kept as written. READ_AT.json holds the fingerprint each claim has at rc.29's head.

rc.30 (from rc.29's tool, the same mechanism, with claims restated after the independent review of rc.29): the claims
whose derived fingerprints differ from rc.29's READ_AT.json are 11 of its 73 names: the ten version claims, which
differ by the version alone, and the release note's Corrected method, whose sources hold Moving an existing Product,
repaired after the review (A1, 7b171e7a5), and the recounted Size table; read again, its statement holds.
`git diff 30435b966 <freeze>` over specification_methodology/v2 and specification_methodology/v3/build_tenants holds
the five version lines and that repair; the selection releases/3.3.0-rc.30/COHORT_INPUTS.json differs from rc.29's by
the version alone, and the statements that name this cut's version, selection and archives name 3.3.0-rc.30. The
derivation now tests each statement that a text is kept byte for byte (step7b/byte_claims.py, 935e537d0), and
rc.29's judgments fail it (A2 of the review). RC30 and RC30_FRAMES restate the claims the rc.30 repair corrected
(rc.30-repair-work/a2/corrections/BYTE_CLAIM_CORRECTIONS.json, 36 claims: the 13 frames' copied section text and
member-build-assess's task among them), ADDED's claim is corrected in place, and RC30 restates the manager for its
version and its constraints sentence, the version moved before that sentence is replaced. RC30 also restates the 25
claims whose cited-element sentence said "the cited elements and their text are unchanged" and whose successor
citations gained ids: the sentence now says that the cited elements are the same elements and that their text differs
by the ids they gained and by the form of the citations inside them, and names every source of the ids (the
Executive's decision of 10 December; rc.30-work/make_rc30_block.py, rc30_cited_elements.txt); the 18 others keep
their statements. Every history entry of an earlier cut is kept as written. READ_AT.json holds the fingerprint each
claim has at rc.30's head, the claims restated at rc.30 among them.

rc.31 (from rc.30's tool, the same mechanism, with claims restated after the independent review of rc.30 and the
owner's rulings of T-009 row 12ab): the claims whose derived fingerprints differ from rc.30's READ_AT.json are 55 of
its 112 names: the ten version claims, which differ by the version alone; the three Foundation to law sections whose
dropped citations row 12ab restored by name in the payload (SPEC_METHOD F11-R4, TRAVERSAL_OCCURRENCE F19-R9,
WORLD_MODEL F21-R6; bb8011ea1); and, regenerated from them, the 39 frame claims, FRAME_INPUTS.json, the README's
Documents and the release note's Corrected method, whose Size table is recounted. `git diff 3e80f5d68 <freeze>` over
specification_methodology/v2 holds the two version lines alone; the selection releases/3.3.0-rc.31/COHORT_INPUTS.json
differs from rc.30's by the version alone, and the statements that name this cut's version, selection and archives
name 3.3.0-rc.31. The derivation now fails a statement that states the text of a cited element or part
(step7b/byte_claims.py, cedcb427e; A3 of the review), and rc.30's judgments fail it. RC31 restates the 51 claims the
rc.31 repair corrected (rc.31-repair-work/CITED_ELEMENT_CORRECTIONS.json): each now says that each changed citation
names the same element as before and leaves what changed in a cited element to the claim of the section that holds
it, the three restored citations stated as they now stand; the three citations the owner ruled the same element keep
the general sentence and cite row 12ab in their authority (claim_authority.py, RULED). RC31_READ restates the manager
for its version and gives each other claim read again its reason, its statement holding. Every history entry of an
earlier cut is kept as written. READ_AT.json holds the fingerprint each claim has at rc.31's head, the 25 restated
claims rc.30's reading did not hold among them."""
import argparse
import hashlib
import json
from pathlib import Path

STANDING = 'proposed by the build; awaiting Product-owner acceptance; nothing here is accepted'

COHORT = 'releases/3.3.0-rc.31/COHORT_INPUTS.json'
REMOVED = ('The ticket keeps this Product separately available, pinned to v3.1.0 or re-pointed by its owner, and '
           'outside the 3.3 cohort. The 3.3.0-rc.31 cohort does not list it.')
RESTATED = {
    'plugins/spec/.claude-plugin/plugin.json': (
        'the version the plugin declares is 3.3.0-rc.31 at this cut',
        {'semantic_comparison': 'The declared plugin version 3.1.0-rc.3 is replaced by 3.3.0-rc.31. Every other '
                                'field is byte-identical.'}),
    'plugins/spec/.codex-plugin/plugin.json': (
        'the version the plugin declares is 3.3.0-rc.31 at this cut',
        {'semantic_comparison': 'The declared plugin version 3.1.0-rc.3 is replaced by 3.3.0-rc.31. Every other '
                                'field is byte-identical.'}),
    'release/release-note.md, STDO 3.1.0-rc.3': (
        'the note is titled for this candidate, declares its kind on the line after its title, and its opening names '
        'no tag, commit or manifest digest',
        {'semantic_comparison': 'The predecessor note is titled STDO 3.1.0-rc.3 and identifies that corrective cut '
                                'of public line STDO 3.1.0 by its tag, its logical cut and its native predecessor '
                                'RC2 `21a9d4b93`. The successor note is titled STDO 3.3.0-rc.31, the version of its '
                                'cut, declares `Kind: release note`, the standing the reference check reads as the '
                                'release\'s record, and says that it belongs to public line STDO 3.3.0 and that the '
                                'release record of the cut names its tag, commit and manifest digest and each asset '
                                'with its digest; it names the exact native predecessor cut '
                                '`specification_methodology/v3.1.0-rc.3` (`b2e21ad0a`) and the selector '
                                '`specification_methodology/v3.1.0` that names it.',
         'successor_locus': 'release-note.md, STDO 3.3.0-rc.31'}),
    'release/release-note.md, Corrected method': (
        'the Size table is measured on this cut\'s payload (321,807 words in 80 files; standards/ 290,889 in 67; '
        'frames 8,903 in 15); rc.12 adds to Changes to the manager that the reference check reads Markdown by one '
        'CommonMark parser, markdown-it-py, and to Distribution and Evidence boundaries the two third-party packages '
        'the offline runtime adds and their licences; the second recut changes the note\'s paragraph on `$schema` (adopt and cohort update '
        'write the identity of the schema the target ships) and its sentence on `--cited`, which names a page\'s '
        'locating fields and `stdo retarget`; the repairs since 3.3.0-rc.10 (REPAIR11 Parts A and B and the cut job\'s repairs) are '
        'read in this claim\'s after_close_up note; the reader repair of the recut adds one bullet to Changes to the '
        'plugin, which says what the plugin\'s reader reads and refuses and cites Coordinated Handoff, Compact Source '
        'Acquisition, and changes the whole-payload count; the title section\'s lines are among its successor sources by the '
        'difference\'s alignment after the line that declares the note\'s kind, and the title now names 3.3.0-rc.31; '
        'the statement names the sections through Size and the changes to the plugin among them, and none of these '
        'details, so it holds; rc.12: Pages bind by name gains the check\'s two classes, a breach that fails a '
        'predicate and a note that never does; Moving an existing Product writes the line\'s selector itself, has each '
        'note read once and the move done at 0 breaches; Breaking changes gains a third item, the value the signature '
        'clause reference fixes; the statement named "the breaking change", so it is restated to name the breaking '
        'changes and the two classes; rc.13: the title names 3.3.0-rc.13, Changes to the manager states that the '
        'check reads a link or image to a file of any kind or to a folder and that `stdo retarget` rewrites only '
        'the path, and the Size table is recounted (322,000 words in 80 files; standards/ 291,014 in 67); the '
        'statement names none of these details; read, and the edits it carries still hold; rc.14: the title names '
        '3.3.0-rc.14, Changes to the manager gains that each destination the check reads is resolved, reported or '
        'listed with its reason, and a list of the changes of this cut an adopter can meet (a path from `/`, '
        'destinations not checked, placeholders, `#/` fragments, HTML attributes and `.htm`, letter case, the forms '
        'read with any file suffix, definition fields, messages, `stdo retarget`, the plain form of a gone '
        'standard), and the Size table is recounted (322,757 words in 80 files; standards/ 291,418 in 67); the '
        'statement names the changes to the manager and none of these details; read, and the edits it carries '
        'still hold; rc.15: the title names 3.3.0-rc.15, the list of changes an adopter can meet gains a page the '
        'definition declares moved by hand, `stdo retarget` re-basing a moved text\'s own links and a link to a '
        'file moved with its page, `--cited <id>`, and an error that is not the manager\'s own, which exits 2, and '
        'the Size table is recounted (323,104 words in 80 files; standards/ 291,519 in 67); the statement names the '
        'changes to the manager and none of these details; read, and the edits it carries still hold; rc.16: the '
        'title names 3.3.0-rc.16, the list of changes an adopter can meet gains where a generated region\'s markers '
        'count, `--cited` of a target that does not exist, which lists its dead citations, and the refusal of an id '
        'held only where the check reads none, and its `stdo retarget` bullet says that a link whose target moved '
        'with the text is left as written and listed as kept, and the Size table is recounted (323,464 words in 80 '
        'files; standards/ 291,679 in 67); the statement names the changes to the manager and none of these '
        'details; read, and the edits it carries still hold; rc.17: the title names 3.3.0-rc.17, the list of '
        'changes an adopter can meet gains that an id that leaves the names record is withdrawn and never declared '
        'again, with `record-names --restore <id>`, the reader\'s bullet in Changes to the plugin gains that it gives '
        'an earlier name the anchor the check gives it, and the Size table is recounted (323,669 words in 80 files; '
        'standards/ 291,763 in 67); the statement names the changes to the manager and to the plugin and none of '
        'these details; read, and the edits it carries still hold; rc.18: the title names 3.3.0-rc.18, the list of '
        'changes an adopter can meet gains that `stdo retarget --write` changes in the names record only the '
        'entries of the pages a move names, records no other page, withdraws or restores no id, lists each change '
        'and its dry run the same, and leaves as it is a record not as `record-names` writes it, and the Size table '
        'is recounted (323,771 words in 80 files; standards/ 291,789 in 67); the statement names the changes to the '
        'manager and to the plugin and none of these details; read, and the edits it carries still hold; rc.19: the '
        'title names 3.3.0-rc.19, the list of changes an adopter can meet gains that `stdo retarget` renames no '
        'anchor, keeping a label in a heading\'s words as written and listing a path written there as not changed, '
        'each with the alias that keeps the anchor, the check\'s message there naming no command, and that its dry '
        'run lists what its write does from one plan; the paragraph on `$schema` gains the compatibility limit of a '
        'target whose definition schema has no `urn:` identity; and the Size table is recounted (324,140 words in '
        '80 files; standards/ 291,929 in 67); the statement names the changes to the manager and to the plugin and '
        'none of these details; read, and the edits it carries still hold; rc.20: the title names 3.3.0-rc.20, the '
        'list of changes an adopter can meet gains that a remedy the check prints, applied as written, turns no live '
        'citation dead and leaves the citation it stands at live, or says it cannot, and names a page that is not '
        'there only where its words say the page is gone, that at a citation written as text in a heading\'s words '
        'the message first gives the alias that keeps the heading\'s anchor, then the correction by hand, and that '
        '`stdo retarget` gives each place it keeps or does not change a rule; its `stdo retarget` bullet says the '
        'check\'s message there gives that alias first; and the Size table is recounted (324,327 words in 80 files; '
        'standards/ 291,951 in 67); the statement names the changes to the manager and to the plugin and none of '
        'these details; read, and the edits it carries still hold; rc.21: the title names 3.3.0-rc.21, the list of '
        'changes an adopter can meet gains that an address a remedy proposes is checked before it is printed, the '
        'correction by hand given and the collision named where it would make two elements answer to one address, '
        'move one or give a heading an earlier heading\'s words, that a names record cut short or of another shape is refused with its restore and only '
        '`record-names --write --rebuild-without-withdrawn` writes over it, listing the withdrawals it forgets, and '
        'that `stdo retarget --write` and `record-names --write` write each file whole or not at all, a failed '
        '`retarget` restoring each file it replaced and exiting 2 with its listing; its withdrawn-id bullet says that '
        'an id declared only on pages whose names the record does not keep, such as a superseded record, is withdrawn '
        'and that an id whose declaration or page is removed stays held until it is dropped; and the Size table is '
        'recounted (324,771 words in 80 files; standards/ 292,089 in 67); the statement names the changes to the '
        'manager and to the plugin and none of these details; read, and the edits it carries still hold; rc.22: the '
        'title names 3.3.0-rc.22; the withdrawn-id bullet becomes one bullet for ids and names: an id or a name '
        'leaves the names record in one step, by `--drop` or at the next `record-names --write` where nothing '
        'outside a record cites it, an id withdrawn and never declared again, a heading\'s anchor, an alias or '
        'another name a read page or the basis no longer holds dropped, one still cited staying, a page no declared '
        'surface reads keeping its entry until `retarget` or `--drop`, and the check reading the record as not '
        'current until that write, naming the ids and names that would leave, the command and, for one removed by '
        'mistake, the line written back; and the Size table is recounted (324,938 words in 80 files; standards/ '
        '292,119 in 67); the statement names the changes to the manager and to the plugin and none of these '
        'details; read, and the edits it carries still hold; rc.23: the title names 3.3.0-rc.23; the list of '
        'changes an adopter can meet gains that `stdo retarget` finds the moved text by the move whether or not '
        'anything cites it, at the new place or, where none is named, at the one other page that holds its anchor '
        'now, each section of a split page so, and that a moved section\'s own link to its old page keeps naming the '
        'old page, save one to the moved heading or a heading the section carried; and the Size table is recounted '
        '(325,010 words in 80 files; standards/ 292,119 in 67); the statement names the changes to the manager and '
        'to the plugin and none of these details; read, and the edits it carries still hold; rc.24: the title names '
        '3.3.0-rc.24; the list of changes an adopter can meet gains that `stdo retarget` of a section carries the '
        'headings inside it, each citation of a name such a heading makes rewritten to the page the section went to '
        'where that page holds the name and `--write` dropping the name from the old page\'s entry, a name the page '
        'holds under another anchor staying in the record and its citations listed, exit 1, nothing carried where no '
        'new place is named and two other pages or none hold the section\'s anchor; that the four reference '
        'operations parse each page\'s text once per command; and that a report states the domain outcome only, the '
        'exit status carrying the run\'s value and the design mapping each outcome to one core value; and the Size '
        'table is recounted (325,197 words in 80 files; standards/ 292,122 in 67); the statement names the changes '
        'to the manager and to the plugin and none of these details; read, and the edits it carries still hold',
        {'edits': [
            ('when the reference check is a predicate or a measure; the breaking change;',
             'when the reference check is a predicate or a measure, and its two classes, a breach that fails a '
             'predicate and a note that never fails it; the breaking changes, the third of them the value the '
             'signature clause reference fixes;'),
        ]}),
    'plugins/spec/scripts/read_basis.py': (
        'the reader of the recut reads anchor elements with text after them, and a `<` line that continues a '
        'paragraph, as paragraph text, and refuses a lone tag wherever it stands, where the statement said every '
        'refusal other than the alias line was unchanged; rc.17: the anchor rule reads an inline link or image in '
        'heading words as its text and an autolink as its address, decodes entities and composes letters, as the '
        'check and the link tool do, so an alias carries the anchor the check gives the words; the statement names '
        'the anchor rule of the method\'s link and frame tools and none of these forms; read, and it holds',
        {'semantic_comparison': 'The predecessor reader returns the section whose heading text equals the requested '
                                'words, lists a member\'s headings and refuses an HTML block, refusing every line '
                                'that opens with `<` after a quote or list prefix. The successor reader also returns, '
                                'for heading words that no heading holds, the section of the heading whose alias, an '
                                'anchor element alone on the line directly after it, carries the anchor of those '
                                'words by the anchor rule of the method\'s link and frame tools; it reads such an '
                                'alias line as part of the heading\'s section instead of refusing it as an HTML '
                                'block. Of the other lines that open with `<`, it reads anchor elements with text '
                                'after them on the line, such as a lead-in\'s id, and a line that continues a '
                                'paragraph, such as a wrapped code span: the line before it is a paragraph\'s line '
                                'and it adds no list marker and no quote marker the paragraph lacks; such a line is '
                                'not read where it opens an HTML block of the kinds that interrupt a paragraph or '
                                'is one tag alone. Every other such line still refuses: one that opens a paragraph, '
                                'one complete tag alone on its line wherever it stands, and anchor elements alone '
                                'on any line but the alias line. CommonMark opens no HTML block at a line read in '
                                'these forms. One matching section is required as before. Verification of the '
                                'basis and every other refusal are unchanged.'}),
    'plugins/spec/references/COORDINATED_HANDOFF.md, Compact Source Acquisition': (
        'the section of the recut states the three forms of a line that opens with `<` that the reader reads and '
        'each that refuses, where the statement said what the section prohibits is unchanged',
        {'semantic_comparison': 'The predecessor says the compact source reader calls the existing manager\'s '
                                'read-only `status --verify` and `resolve`. The successor writes the first call as '
                                '`status --definition <exact-definition> --verify`, the form the manager accepts, '
                                'since `status` requires `--definition` and the reader passes it. "Begin with the '
                                'packet section above" now names that section, REFERENCE_FRAME, The activation '
                                'packet, which the page names as the packet\'s owner. Where the predecessor says '
                                'that unsupported HTML structures refuse the entire projection, the successor names '
                                'the lines that open with `<` the reader reads: anchor elements alone on the line '
                                'directly after a heading, its alias; anchor elements with text after them; and a '
                                'line that continues a paragraph, one that adds no list or quote marker the '
                                'paragraph lacks, unless it opens an HTML block that interrupts a paragraph or is '
                                'one tag alone. Every other such line refuses: one that opens a paragraph, such as '
                                'an autolink after a blank line, one tag alone wherever it stands, and anchor '
                                'elements alone anywhere but directly after a heading; so do the containers, setext '
                                'headings and unfinished comments and fences the predecessor names. The reader\'s '
                                'change is stated at its own claim '
                                '([plugins/spec/scripts/read_basis.py]); its calls and what the section requires and '
                                'permits are unchanged; its other changes are those the claim\'s after_close_up note '
                                'reads: the method\'s standards cited in plain words and the helper\'s interpreter '
                                'named by Getting Started, Prerequisites.'}),
    'plugins/spec/references/GETTING_STARTED.md, New Project': (
        'the recipe names no version: it takes the release from STDO_VERSION, read from the plugin manifest that '
        'holds the guide, where the statement said that version and asset names move to 3.3.0-rc.7; what its '
        'after_close_up note adds is stated: the interpreter of Prerequisites, `"$STDO_PYTHON"`, and the CPython tag '
        'the runtime\'s and constraints\' names carry; the pairing without strict; STDO_PRODUCT_DIR; the entry page; '
        'the basis step; the two ways to cite a place, the alias of a renamed heading and `stdo retarget`; the place '
        'of a third-party version; the status summary; the Product page copied with the definition and the frame '
        'basis; and the names record the closing block writes before the reference check; the second recut\'s guards '
        'stop first at the interpreter, with a message that names it and where to get it; rc.12: after editing pages '
        'the closing paragraph has each breach repaired and each note read once; the statement names the two commands, '
        'not the repair, and holds',
        {'semantic_comparison': 'The predecessor bootstrap acquires six Products through one Product archive, '
                                'installs host bindings from it, and copies the templates with their installed '
                                'read-only mode. The successor release ships seven assets; the recipe takes the '
                                'release from one variable, `STDO_VERSION`, read from the `version` of the plugin '
                                'manifest that holds the guide, which the release note\'s title also names, and '
                                'derives the tag, the asset names and the directories from it; it runs every Python '
                                'step with `"$STDO_PYTHON"`, the CPython that Getting Started, Prerequisites says how '
                                'to get and whose version the release note\'s Distribution names, and first checks '
                                'that it is set, stopping with a message that names that CPython and where to get '
                                'it; the runtime\'s and the constraints\' names carry that CPython\'s tag, '
                                'which the recipe derives from it; it downloads and verifies all seven assets, '
                                'extracts the Purpose Context and STDO Skills archives side by side under the '
                                'Products root, says that the cohort record binds each companion archive by bytes '
                                'and digest and that the public manifest is the one in the extracted '
                                '`purpose_context/`, where the predecessor named public manifests in every '
                                'extracted Product directory, follows the Skills installation guide before host '
                                'installation, and names `standards/README.md` as the installed cut\'s entry page '
                                'and how to resolve it. It sets the Product\'s source project directory, '
                                '`STDO_PRODUCT_DIR`, and works from it; in one transaction it copies the Product '
                                'Definition, Product page and Project Reference-Frame Basis templates, the Product '
                                'page because the definition\'s bounded context cites its Product Terms heading, '
                                'owner-writable (installed mode with 0200 added) while still refusing to overwrite an '
                                'existing setup file, and pairs sources and targets after checking that they are '
                                'even, without `zip(..., strict=True)`, which the system Python 3.9 lacks. A stated '
                                'step binds the basis in the copied definition: the cut, its manifest digest and the '
                                'version line\'s selector `stdo://channels/<version>`, for a candidate and a release '
                                'alike. The successor says that every other page is written from the first by '
                                'SPEC_METHOD, Citing and checking, which gives the two ways to cite a place, a page '
                                'of the Product by a relative Markdown link and a standard of the method in plain '
                                'words, the member\'s name and the heading\'s words as written, and an element by its '
                                'id; that a renamed heading keeps its earlier anchor as an alias on the line directly '
                                'after it and `stdo retarget` rewrites the citers of a moved or renamed page; that a '
                                'third-party version lives in a package manifest or a page `what.dependencies` '
                                'locates; and that the definition template records the Product\'s adoption of the '
                                'rule in `constitution.stdo.adopted`, so the reference check fails a breach from the '
                                'first page. Its closing block says that `status --verify` prints a summary and '
                                '`--members` each standard, its `stdo bootstrap` writes the bootstrap block of the '
                                'basis the new Product pins, this cut\'s setup templates with the new entrypoint item '
                                '([manager stdo_toolchain]), and it writes the names record with `stdo record-names '
                                '--write` before `stdo check-references`, the two commands a Product runs again after '
                                'editing pages.'}),
    'plugins/spec/references/GETTING_STARTED.md, Using STDO': (
        'the guide names no cut: it belongs to the exact native cut that ships it, which the release note names, '
        'where the statement said the cut moves to 3.3.0-rc.7; what its after_close_up note adds (the selector edit '
        'for a move from another line, the rewrite of numbered-anchor citations to the heading map\'s headings, New '
        'Project named where a direction word pointed, the names record after editing pages and the release note\'s '
        'order of the move) is stated; rc.12: an existing Product repairs its breaches and reads its notes once, '
        'where the statement said it repairs its pages, so that sentence is restated',
        {'semantic_comparison': 'The predecessor guide belongs to the exact native 3.1.0-rc.3 cut. The successor '
                                'guide belongs to the exact native cut that ships it, which the release note names, '
                                'and names no version. Its statement that it includes the separate Skills and '
                                'Purpose Context setup is kept, and both Products ship with this cut ([predecessor '
                                'cohort: companion Product purpose_context], [predecessor cohort: companion Product '
                                'stdo_skills]). The successor adds that an existing Product moving its basis to '
                                'this release is measured by `stdo check-references`, repairs its breaches and reads '
                                'its notes once under its own work item and then records its adoption of SPEC_METHOD, Reference binding, '
                                'cited in plain words, in its Product Definition, at `constitution.stdo.adopted`, and '
                                'from then on, after editing pages, runs `stdo record-names --write`, then `stdo '
                                'check-references`; that from another version line it first sets '
                                '`constitution.stdo.selector` to this line by hand, since `adopt` resolves within the '
                                'selector\'s line; that it rewrites each citation of a numbered anchor of its earlier '
                                'release, which keeps no alias, to the heading the heading map gives; and that the '
                                'release note\'s Moving an existing Product gives the order of that work.'}),
    'standards/documentation/README.md, Read and use STDO 3.1': (
        'the page is titled "Read and use STDO" and names no cut, where the statement said 3.3 and 3.3.0-rc.7 and '
        'the anchor read-and-use-stdo-33',
        {'semantic_comparison': 'The predecessor page is titled "Read and use STDO 3.1" and routes the native '
                                '3.1.0-rc.3 method. The successor page is titled "Read and use STDO", so its anchor '
                                'changes from `read-and-use-stdo-31` to `read-and-use-stdo`, and routes the native '
                                'method of the exact installed cut, which the release note names; it names no '
                                'version.',
         'successor_locus': 'documentation/README.md, Read and use STDO'}),
    'predecessor cohort: Product archive': (
        'the selection is releases/3.3.0-rc.31/COHORT_INPUTS.json and the archives are named for 3.3.0-rc.31; the '
        'selection also records the offline runtime\'s two added third-party wheels, which are no Product of the '
        'cohort',
        {'semantic_comparison': 'The predecessor ships one archive of five companion Products, '
                                'stdo-products-v3.1.0-rc.3.zip. The successor ships Purpose Context and STDO Skills '
                                'each in its own archive, stdo-purpose-context-v3.3.0-rc.31.zip and '
                                'stdo-skills-v3.3.0-rc.31.zip, whose root is the Product\'s own directory, bound by '
                                'bytes and digest in the cohort record; the other three Products leave the cohort '
                                '([predecessor cohort: companion Product a_c] to [predecessor cohort: companion '
                                'Product axiom_indexer]). The 3.1.0 archive stays published with its own release.',
         'successor_locus': COHORT + ', products and assets'}),
    'predecessor cohort: companion Product purpose_context': (
        'the selection is releases/3.3.0-rc.31/COHORT_INPUTS.json and the archive is named for 3.3.0-rc.31',
        {'semantic_comparison': 'Decision P4 releases Purpose Context with the constitution, separately packaged. '
                                'The successor cohort selects it with commit role source-B and its own archive '
                                'stdo-purpose-context-v3.3.0-rc.31.zip, packaged on the exact installed cut; the '
                                'cohort record binds its commit, Product tree and archive digest. Its dependency on '
                                'the native method is kept ([predecessor cohort: dependency edges]).',
         'successor_locus': COHORT + ', products, purpose_context'}),
    'predecessor cohort: companion Product stdo_skills': (
        'the selection is releases/3.3.0-rc.31/COHORT_INPUTS.json and the archive is named for 3.3.0-rc.31',
        {'semantic_comparison': 'Decision P4 releases STDO Skills with the constitution, separately packaged. The '
                                'successor cohort selects it with commit role source-B and its own archive '
                                'stdo-skills-v3.3.0-rc.31.zip, packaged on the exact installed cut; the cohort record '
                                'binds its commit, Product tree and archive digest. Its dependencies on the native '
                                'method and on Purpose Context are kept ([predecessor cohort: dependency edges]).',
         'successor_locus': COHORT + ', products, stdo_skills'}),
    'predecessor cohort: companion Product a_c': (
        'the selection is releases/3.3.0-rc.31/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: companion Product stdo_representation': (
        'the selection is releases/3.3.0-rc.31/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: companion Product axiom_indexer': (
        'the selection is releases/3.3.0-rc.31/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: dependency edges': (
        'the selection is releases/3.3.0-rc.31/COHORT_INPUTS.json, whose three edges equal 3.3.0-rc.30\'s',
        {'successor_locus': COHORT + ', dependency_edges'}),
    'plugins/spec/references/GETTING_STARTED.md, Get Ready To Work': (
        'the second recut guards Prerequisites\' block: where no interpreter of the version named is on the path, it '
        'stops first with a message naming it and where to get it, which the statement did not say',
        {'edits': [
            ('and to set `STDO_PYTHON` to it and check its version.',
             'and to set `STDO_PYTHON` to it and check its version; where no such interpreter is on the path, the '
             'block stops before anything else runs, with a message that names the interpreter and where to get '
             'it.'),
        ]}),
    'standards/PRODUCT_DEFINITION.md, Bounded-context semantic resolution': (
        'the second recut\'s repairs lie in PRODUCT_DEFINITION, Reference check, within the same class (the rule text '
        'it states by design): a field of the Product Definition that locates a page cites it and `--cited` lists '
        'it; a declared page the names record lists and the disk no longer holds is reported as gone, not as not yet '
        'written; `stdo retarget` moves a page the definition declares or locates with the fields that name it; a '
        'link to a standard of the method written from the method\'s own tree is told the plain form; a section '
        'number is given the heading its words name where they wrap onto the next line, and the member that ends '
        'the line before; rc.12: Reference check is restructured (1933044eb): it opens with the two classes, a breach '
        'decided from form alone that fails a predicate and a note read from prose that never fails it, with a table '
        'of each kind\'s breach and note and the exit codes, and ends with the one bounded part that shows the forms '
        'the check reports; every reader takes a Markdown page as CommonMark renders it, read by one conformant '
        'parser, so a link or reference definition counts wherever CommonMark lets it stand and an anchor only where '
        'the rendered page has one; the statement says the section states the Reference check and that its meaning '
        'changes by design; read, and the statement holds; rc.13: How a citation resolves and Citers, names '
        'record and moves state that a link or image to a file of any kind or to a folder, an image element\'s '
        '`src` among them, resolves where it exists, that its fragment is not checked, that a query names no part '
        'of the path, that `--cited` lists the links to such a file and refuses a fragment after one, and that '
        '`stdo retarget` moves such a file and rewrites only the path; the statement says the section states the '
        'Reference check and that its meaning changes by design; read, and the statement holds; rc.14: How a '
        'citation resolves states that each destination the check reads is resolved, reported or listed with its '
        'reason, that a path from `/` is a dead citation, what a placeholder is, that a fragment is checked '
        'whatever it opens with, that a page is Markdown or HTML by its suffix in any letter case, that a name '
        'below the root resolves as written, letter case included, and that each link and command a message names '
        'resolves or runs as written; Citers, names record and moves states that `stdo retarget` rewrites only the '
        'moved text\'s own links that resolved from the old place, reads each rewrite back, keeps a page in the '
        'names record while a mention names it, and when it exits 1; the statement says the section states the '
        'Reference check and that its meaning changes by design; read, and the statement holds; rc.15: How a '
        'citation resolves says that a gone page\'s fragment that no page holds and, for a page the definition '
        'declares, that the names record does not list under it, is corrected by hand; Citers, names record and '
        'moves says that `--cited <id>` lists each line of prose that holds the id, outside code, comments and '
        'generated regions, that `stdo retarget` re-bases a moved text\'s own relative links so a link dead before '
        'the move keeps naming the same missing target and stays reported, and that for a page the definition '
        'declares it rewrites a citation\'s path alone where the new page lacks a recorded fragment; the kind '
        'table\'s line-range breach names a line anchor in a link or not; the statement says the section states '
        'the Reference check and that its meaning changes by design; read, and the statement holds; rc.16: the '
        'list of what is not read says the frame generator\'s regions and the bootstrap block are generated only in '
        'their place and as their writer writes them, a marker line elsewhere being authored; Citers, names record '
        'and moves says that `--cited` of a heading or a page lists an id\'s lines only where the check reads it, '
        'that a target that does not exist lists its dead citations and exits 0 and is an error only where no '
        'citation the check reads names it, and that `stdo retarget` leaves as written, listed as kept, a moved '
        'text\'s own link whose target is gone from the old place and resolves from the new, a gone page the names '
        'record never listed aside; the statement says the section states the Reference check and that its meaning '
        'changes by design; read, and the statement holds; rc.17: the kind table\'s double declaration includes a '
        'declaration of an id the names record lists as withdrawn; Citers, names record and moves says that an id '
        'dropped, or one no page whose names the record keeps declares now, is withdrawn and never declared again, '
        'that a page declaring it is reported with a new id as the remedy, that a citation of it is dead and its '
        'message names no command, that `--restore <id>` takes back an id dropped by mistake, and that a merge '
        'keeps every id either side withdrew; the statement says the section states the Reference check and that '
        'its meaning changes by design; read, and the statement holds; rc.18: Citers, names record and moves says '
        'that `stdo retarget` records each page the names a move carried went to as the page stands, changes no '
        'other entry, so withdraws no id, and lists each change; the statement says the section states the '
        'Reference check and that its meaning changes by design; read, and the statement holds; rc.19: the '
        'Reference check says that no rewrite of `stdo retarget` renames an anchor, a link\'s label in a heading\'s '
        'words being kept as written and listed as kept and a path written as text there listed as not changed, '
        'each with the alias or the heading\'s own move that keeps the heading\'s citers, that a citation written '
        'as text in a heading\'s words is corrected by hand, with the alias at a bare path or a path in angle '
        'brackets, that a label kept does not change the exit, and that the dry run lists what the write does, both '
        'read from one plan; the statement says the section states the Reference check and that its meaning '
        'changes by design; read, and the statement holds; rc.20: the Reference check says that a remedy, applied '
        'as written, turns no live citation dead and leaves the citation it stands at live, or says it cannot, and '
        'names a page that is not there only where its words say the page is gone, and that at a citation written '
        'as text in a heading\'s words the remedy first gives the alias that keeps the heading\'s anchor, then the '
        'correction by hand, where rc.19 said such a citation is corrected by hand with the alias at a bare path or '
        'a path in angle brackets; the statement says the section states the Reference check and that its meaning '
        'changes by design; read, and the statement holds; rc.21: the Reference check says that an address a remedy '
        'proposes, an alias or a heading\'s new words, is checked first, and where it would make two elements answer '
        'to one address, move one or give a heading an earlier heading\'s words the message gives the correction by '
        'hand and names the collision; that an id '
        'dropped, or declared only on pages whose names the record does not keep, such as a superseded record, is '
        'withdrawn, and an id whose declaration or page is removed stays held until it is dropped, where rc.20 said '
        'an id that no page whose names the record keeps declares now is withdrawn; that `record-names` repairs a '
        'record a merge leaves unreadable only where it is whole, and refuses a record cut short or of another shape '
        'with its restore from version control, only `--rebuild-without-withdrawn` writing over it and listing the '
        'withdrawals it forgets; that an invalid report names the restore of a record that cannot be read; and that '
        '`stdo retarget` writes the names record last and each file whole or not at all, a failed write restoring '
        'each file replaced and exiting 2 with its listing; the statement says the section states the Reference '
        'check and that its meaning changes by design; read, and the statement holds; rc.22: the Reference check '
        'says that a name the record lists that its page or standard no longer holds, and an id no page declares, '
        'are each a dead citation at the record\'s line while cited outside a record, and leave the record at the '
        'next write, listed, with no `--drop`, where nothing outside a record cites them, the name dropped and the '
        'id withdrawn, as after its declaration or its page is removed or its page becomes a superseded record, '
        'where rc.21 said an id whose declaration or page is removed stays held until it is dropped and a name '
        'stays until a drop names it; that a page no declared surface reads keeps its entry until `stdo retarget` '
        'moves it or `--drop <page>` drops it; and that the report is invalid while the record holds a name or id '
        'the command would drop or withdraw, naming the command and, for one removed by mistake, its line written '
        'back; the sentence that `retarget` withdraws no id is cut, and the sentence on `--drop` names its three forms '
        'as dropping a name or id at once and its refusal of one still cited, the condition said once; the statement says the section states the '
        'Reference check and that its meaning changes by design; read, and the statement holds; rc.24: the Reference '
        'check says that `stdo retarget` writes in the names record, last, each name the moved text holds at the new '
        'place, where rc.23 said each name the new place now holds; the statement says the section states the '
        'Reference check and that its meaning changes by design; read, and the statement holds',
        None),
    'manager stdo_toolchain': (
        'the statement described the manager of 3.3.0-rc.7 (version 3.3.0rc7, 13 package files) and none of the '
        'T-009 manager changes; read against `git diff be3d42211 <freeze> -- specification_methodology/v2` (since '
        'the rc.10 freeze 2aba88c3a: cli.py, the commands `record-names` and `retarget`, `verify`\'s summary and '
        '`--manifest`, and the help\'s note on citing; reference_binding.py, the names record and the forms the check '
        'now reads; retarget.py, new; the tests in test_reference_binding and test_getting_started, and the fixture '
        'store the calculus and traversal tests build from the v2.4.3-rc.3 tag, installed_rc3.py); the bootstrap and '
        'verify statements hold on this cut (bootstrap/older-* unchanged, bootstrap/adopt-* updated, '
        'repairs/verify-*); the version, the package-file count, the conserved remainder and the locus are corrected '
        'and the T-009 changes added; the second recut (to the freeze of this cut): retarget moves a page the '
        'definition declares or locates with the fields that name it, and adopt and cohort update write the identity '
        'of the definition schema the target ships, so the cohort-update sentence is restated; rc.12, read against '
        '`git diff d35284567 <freeze> -- specification_methodology/v2` (bd4ea1dd6 to 0822b6465): the check reports '
        'two classes, a breach that fails a predicate and a note that never changes the exit, where the statement '
        'listed positions and versions among what it reports, so that sentence is restated; the check, '
        '`--cited`, `retarget` and `record-names` read every page\'s Markdown structure by markdown-it-py\'s '
        'CommonMark preset (src/stdo_toolchain/commonmark.py, new), which the manager now depends on, so the '
        'package files and the dependency sentence are restated; rc.13, read against `git diff 39ed26c40 <freeze> -- specification_methodology/v2` (a3a51bd3e to c14ba14b0 and the version line): the check reads a link or image to a file of any kind or to a folder, an image element\'s `src` among them, as a citation that must exist, its fragment read only on a Markdown or HTML page and its query no part of the path; `--cited` lists the citers of such a file or folder; `stdo retarget` moves such links and rewrites only the path of a citation and its fragment where it names a moved heading; the three sentences that said a link to a page, the citations of a page and a moved page, heading or id are restated; the version line names 3.3.0rc13; rc.14, read against `git diff 031056a4f <freeze> -- specification_methodology/v2` (3a41f6017 to 144197ec4 and the version line): the check classifies every destination it reads once, as resolved, reported or listed with its reason, and lists a destination with a scheme or a host as not checked; a path from `/` is a dead citation; a placeholder is a whole path or a whole fragment; a page\'s fragment is checked whatever it opens with; `.htm` is an HTML page and a suffix is read in any letter case; a field of the definition that names a file of any kind must name one that exists; `stdo retarget` rewrites only the moved page\'s or section\'s own relative links that resolved from the old place, reads each rewrite back, and keeps a page in the names record while a mention names it; the sentences on what the check reports and on `stdo retarget` are restated; the version line names 3.3.0rc14; rc.15, read against `git diff 7964879c3 <freeze> -- specification_methodology/v2` (f48c27ffd to 969f8a047 and the version line): `--cited` lists an id only where the check reads it as one, in a Markdown page\'s prose; a page the definition declares, moved by hand, is decided by the names record in the check\'s message and in `stdo retarget`, which rewrites a citation\'s path alone where the new page lacks a recorded fragment and lists the fragment; `stdo retarget` re-bases a moved text\'s own relative links so each names from the new place what it named from the old; an error inside `check-references`, `record-names` or `retarget` that is not the manager\'s own exits 2; TOOLCHAIN_MANAGER routes the reference tooling to its design page; the sentences on `--cited` and on `stdo retarget` are restated and one on the exit of an error added; the version line names 3.3.0rc15; rc.16, read against `git diff 6645ab745 <freeze> -- specification_methodology/v2` (166c29459 to 03558443d and the version line): a generated region counts only in its writer\'s place and form, the frame generator\'s README beside its inputs and the bootstrap block in a declared target, each marker alone on its line; `--cited` of a target that does not exist lists the dead citations of it that the check reads and refuses one that nothing the check reads names; `stdo retarget` leaves as written, and lists as kept, a moved text\'s own link whose target is gone from the old place and resolves from the new, but for a gone page the names record never listed; the sentences on `--cited` and on `stdo retarget` are restated and one on generated regions added; the version line names 3.3.0rc16; rc.17, read against `git diff 62dfc7fb2 <freeze> -- specification_methodology/v2` (2504bf330 to afafa4947 and the version line): the names record keeps each id that leaves its ids, by `--drop` or because no page whose names it keeps declares it now, as withdrawn, before its pages; a declaration of a withdrawn id is a double declaration whose remedy is a new id, and `record-names` exits 1 while one is declared again; a citation of a withdrawn id is dead and names no command, and its form stays known; `record-names --restore <id>` takes one back and is refused for an id the record does not list as withdrawn; a record without the set reads as an empty set, and a merge keeps every id either side withdrew; the sentence on the names record is restated; the version line names 3.3.0rc17; rc.18, read against `git diff 595deb640 <freeze> -- specification_methodology/v2` (d4119371f to 14d11be0d and the version line): `stdo retarget --write` changes in the names record only the entries of the pages a move names, each name the move carried leaving the old page and each page it went to recorded as it stands, withdraws and restores no id, lists each change and its dry run the same, and leaves as it is a record not as `record-names` writes it; the sentence on `stdo retarget` is restated; the version line names 3.3.0rc18; rc.19, read against `git diff aa1786312 <freeze> -- specification_methodology/v2` (bce31a4af to 9ae6c1d01 and the version line): `stdo retarget` renames no anchor: it reads, for each span it would rewrite, whether an anchor of the page is made from it, and in a heading\'s words keeps a link\'s label as written and lists it as kept, its destination still rewritten and the exit unchanged, and lists a bare path, a path in angle brackets, text written as a link, a plain form and a moved text\'s own link written so as not changed, exit 1, each with the alias that keeps the anchor; it computes one plan from the pages as its rewrites leave them before anything is written, which both modes list; the check\'s message at such a citation names no command, giving the alias at a bare path or a path in angle brackets; a link\'s label that opens with the cited page\'s name is part of its citation and no mention; the sentence on `stdo retarget` is restated; the version line names 3.3.0rc19; rc.20, read against `git diff 76d722f73 <freeze> -- specification_methodology/v2` (259939aeb to ba9b2844c and the version line): each remedy the check prints, applied as written, turns no live citation dead and leaves the citation it stands at live, or says it cannot; at a citation written as text in a heading\'s words, an id and a lettered label among them, the message first gives the alias that keeps the heading\'s anchor, beside any alias already there, then the correction by hand, and a link it writes keeps a label the anchor is made from as written; text written as a link to a page not there is given that link\'s remedy; a mention in an `id` or `name` value is a mention like any other; `stdo retarget` gives each place it keeps or does not change its rule; the sentence on `stdo retarget` and the check\'s message is restated; the version line names 3.3.0rc20; rc.21, read against `git diff c7ac153a7 <freeze> -- specification_methodology/v2` (feed45619 to 46cdd9ca1 and the version line): `stdo retarget --write` and `record-names --write` write each file whole or not at all, through a temporary file in its folder, flushed and synced, given the file\'s mode, and one atomic rename, never through a symbolic link (src/stdo_toolchain/util.py, write_whole); `retarget` writes the pages it changes and then the names record, and where a write fails restores each file this run replaced that still holds what it wrote, and exits 2 listing each file restored, left rewritten or not written; a names record cut short, not parseable or of another shape is refused by `record-names --write`, exit 2, and makes the check invalid, each naming its restore with `git restore`, and only `record-names --write --rebuild-without-withdrawn` writes over it, listing the ids it forgets; a record a merge leaves unreadable is read line by line only where it is whole on each side; before a remedy at a heading is printed, the address it proposes is checked, and a remedy that would make two elements answer to one address, move one or give a heading an earlier heading\'s words, each text of the citation\'s form a correction may write checked where it leaves the words to the author, is replaced by the correction by hand naming the collision, `retarget` keeping a label with no rename where its rename would; a repeated heading\'s numbered anchor is not given as an alias where the page holds its words; the sentences on the names record and on `stdo retarget` are restated; the version line names 3.3.0rc21; '
        'rc.22, read against `git diff 480ef08e9 <freeze> -- specification_methodology/v2` (619908b36, the owner\'s '
        'one-step withdrawal, 152e8b777 to cdd1de4f0, and aa7f44edd, and the version line): `record-names --write` withdraws '
        'unasked an id no page whose names the record keeps declares and nothing outside a record cites '
        '(reference_binding._withdrawable), and drops unasked a heading\'s anchor, an alias or another name a read '
        'page or the basis no longer holds and nothing outside a record cites (reference_binding._droppable), each '
        'listed, where rc.21 kept both until a drop named them; one still cited, or whose citers cannot all be '
        'listed, stays, a dead citation at the record\'s line, the check listing citers over the pages as read, as '
        'the command does, so that a page it reads and then reports keeps no name or id; a page no declared '
        'surface reads keeps its entry; '
        'until that write the check reads the record as not current, invalid, exit 2, its reason naming each id and '
        'name that would leave, the first five and how many more, the command, and, for one removed by mistake, '
        'writing its line back as the page\'s history holds it (reference_binding._not_current); the sentence on '
        'the names record is restated; rc.23, read against `git diff 1ba846068 <freeze> -- '
        'specification_methodology/v2` (93219a4f7, 9e66fb739 and fd8485084, and the version '
        'line): `stdo retarget` re-bases the own relative links of the moved text whether or not anything '
        'cites it, finding it by the move: the new place, or, where none is named, the one other page that holds the '
        'moved anchor now, each section of a split page so (retarget._own_links), where rc.22 re-based only those of '
        'a text a citation of the old place led to; a moved section\'s own link to its old page names the old page, '
        'save one to the moved heading or to a name the section carried, which names the page the section went to, '
        'in the old page\'s folder too; the sentence on `retarget` is restated; the version line names 3.3.0rc23; '
        'rc.24, read against `git diff 058caa645 <freeze> -- specification_methodology/v2` (7b753d338, '
        'c2700b16d and 17b4f1f44, and the version line): commonmark.parse and commonmark.html_page keep every text '
        'they parsed for the process, one command, so each text is parsed once, where they kept 512 and 64; `stdo '
        'retarget` of a section carries the headings inside it, read in the section the moved heading opens at the '
        'page it went to (retarget._carried): each citation of a name such a heading makes is rewritten to that page where it holds '
        'the name, the section\'s own links to it with them, and `--write` drops the name from the old page\'s entry; '
        'a name the page holds under another anchor stays in the record and each citation of it is not changed, under '
        'the rule `anchor`, listed, exit 1; where no new place is named and two other pages or none hold the moved '
        'anchor, nothing is carried; reference_binding.OUTCOMES and retarget.OUTCOMES declare the domain outcomes '
        'the design maps to core values, and no output changes; the sentence on `retarget` is restated; the '
        'version line names 3.3.0rc24',
        {'edits': [
            ('in the two version lines (3.1.0rc3 to 3.3.0rc7), in what `stdo verify` accepts, and in where',
             'in the two version lines (3.1.0rc3 to 3.3.0rc28), in what `stdo verify` accepts and prints, in the new '
             '`stdo check-references`, `stdo record-names` and `stdo retarget`, in how a `urn:` `$schema` is '
             'resolved, in what `stdo status --verify` prints, in its help, and in where'),
            ('Every other behaviour is conserved under the new version.',
             '`stdo check-references` is new (src/stdo_toolchain/reference_binding.py): it reports each breach of '
             'SPEC_METHOD, Reference binding in one Product\'s authored pages, with `--json`, `--cited` and '
             'optional paths, as a predicate that exits 1 on a breach where the definition records the adoption at '
             '`constitution.stdo.adopted` and as a measure that exits 0 otherwise, as PRODUCT_DEFINITION, '
             'Reference check states (bootstrap/adopt-check-references-*). It resolves a heading citation in '
             'either form, a page of the Product by a relative Markdown link with a fragment and a standard of the '
             'method in plain words, which names the standard of the basis and binds the longest heading its words '
             'carry, against the cited page\'s headings, each heading\'s aliases (an anchor element alone on the '
             'line directly after it) and its declared ids, and reports one that resolves to nothing as a dead '
             'citation, as it reports a link or image to a page, to a file of any other kind or to a folder that does '
             'not exist, its query no part of the path and the fragment of a file that is no Markdown or HTML page '
             'not checked, a path that opens with `/`, a token shaped like a declared id '
             'that no page of the Product and no standard of the basis declares, and a standard\'s name in small or mixed '
             'letters, with its underscore, before a heading\'s words; where a cited heading moved it says where it is now, and its '
             'messages name the basis\'s heading map where the basis ships one. It reports a direction word that '
             'points at a place, a lettered step, a lettered label that "of" places by a page, section or member, '
             'a thing named by its place in a declared list, an ordinal and exact release versions, in two classes: '
             'a breach, decided from form alone, fails a predicate (a dead citation, a double declaration, a numbered '
             'heading or anchor, the first of same-word headings\' anchor among them, a version in a name, the '
             'method\'s release or a value the basis or a binding place holds copied elsewhere, a section number '
             'beside a member the basis lists, a path with a line, an index in a definition\'s JSON Pointer), and a '
             'note rests on reading prose (an ordinal or direction, a number beside no listed member, a line range '
             'in prose, a version or short hexadecimal token that copies no binding, an unlinked citation): the '
             'report lists and counts notes apart, each message says what to write where it is a real citation, and '
             'a note never changes the exit status. It reads a '
             'code span or fenced block as holding no position, while a heading, anchor, alias, id or row inside a '
             'fenced block, a code span or an HTML comment declares nothing. A generated region, which the check does not '
             'read, is the frame generator\'s marked region in its standards README beside the generator\'s inputs '
             'or the bootstrap block in a declared target, each marker alone on its line, one pair; a marker line '
             'anywhere else is read as text. An anchor line after the alias line '
             'and an id that is a heading\'s anchor make the report invalid. `--cited` lists every citation of a '
             'page, another file or a folder, a heading under any of its names, or an id where the check reads it as '
             'one, in a Markdown page\'s prose, and of a target that does not exist each dead citation of it the check '
             'reads, refusing one that nothing the check reads names, and on an invalid page '
             'names why, says the listing '
             'is incomplete and exits 2; a predicate whose pages cite the method\'s standards in plain words is '
             'invalid on a store that does not hold the basis; a design page that declares a superseded status is '
             'a superseded record, in which no exact value or dead citation is reported; a licence its package '
             'manifest declares is third-party text, and the one page that declares `Kind: release note` is the '
             'release\'s record. Under a predicate the check requires the names record current: `stdo record-names '
             '--definition <definition> --write` writes it beside the definition from the headings, aliases and ids '
             'of the Product\'s pages and the names of the basis\'s standards its plain citations bind; a name the '
             'record lists that no page holds any more, or an id no page whose names it keeps declares, is reported '
             'while something outside a record cites it, and leaves the record at the next `record-names --write`, '
             'listed, where nothing does, or by `--drop`; a page no declared surface reads keeps its entry until '
             '`stdo retarget` or `--drop`; the check names `record-names` where the record is missing or stale, and, '
             'for one removed by mistake, writing its line back. An id that leaves the record is listed as withdrawn: '
             'a declaration of a withdrawn id is a double declaration whose remedy is a new id, `record-names` exits 1 '
             'while one is declared again, a citation of it is dead and names no command, and `record-names --restore '
             '<id>` takes one back. A names record cut short, not parseable or of another shape is refused by '
             '`record-names --write`, exit 2, and makes the check invalid, each naming its restore from version '
             'control; only `record-names --write --rebuild-without-withdrawn` writes over it, listing the ids it '
             'forgets. `stdo retarget --definition '
             '<definition> OLD [NEW] [--write]` (src/stdo_toolchain/retarget.py) rewrites every citation the check '
             'reads of a moved page, file, folder, heading or id, and of a name a heading inside a moved section makes '
             'where the page it went to holds the name, and re-bases the relative links of a moved page or '
             'section, found by the move whether or not anything cites it, so each names from the new place what it '
             'named from the old, a moved section\'s link to its old page naming the old page save one to the moved '
             'heading or a name the section carried, leaving as written, and listing as '
             'kept, one whose target is gone from the old place and resolves from the new, but for a gone page the '
             'names record never listed, '
             'rewriting only the path of each and its fragment where it names a moved heading, a query, title, '
             'angle brackets, escapes and percent-encoding kept as written, moves a page the '
             'definition declares or locates with the fields that name it, rewrites the path alone of a citation of '
             'such a page whose new page lacks a fragment the names record lists under the old, and lists what it '
             'could not change, reading each rewrite back before it writes and keeping a page in the names record '
             'while a mention in a form the check does not read names it; of the names record it changes only the '
             'entries of the pages a move names, each name the move carried leaving the old page and each page it '
             'went to recorded as it stands, withdraws and restores no id, lists each change, and leaves as it is a '
             'record not as `record-names` writes it. It renames no anchor: in a heading\'s words, which its anchor is '
             'made from, a link\'s label is kept as written and listed as kept, its destination still rewritten, and a '
             'path written there as text is listed as not changed, with the alias that keeps the anchor; its dry run '
             'lists what its write does, both read from one plan made before anything is written; the check\'s message '
             'at such a citation names no command and first gives the alias that keeps the heading\'s anchor, then the '
             'correction by hand, and a label that opens with the cited page\'s name is part of its citation, no '
             'mention; each place it keeps or does not change carries its rule. Each remedy the check prints, applied '
             'as written, turns no live citation dead and leaves the citation it stands at live, or says it cannot; an '
             'address a remedy proposes is checked before it is printed, and where it would make two elements answer '
             'to one address, move one or give a heading an earlier heading\'s words, the message gives the '
             'correction by hand and names the collision. `stdo '
             'retarget --write` and `record-names --write` write each file whole or not at all '
             '(src/stdo_toolchain/util.py, write_whole), `retarget` writing the names record after every page; where '
             'a write fails, `retarget` restores each file it replaced and exits 2, listing each file restored, left '
             'rewritten or not written. Each destination the check reads is '
             'resolved, reported or listed with its reason: a destination with a scheme or a host is listed as not '
             'checked, and a path or fragment that is, whole, a template\'s placeholder as not resolved. An error '
             'inside `check-references`, `record-names` or `retarget` that is not the manager\'s own is reported '
             'as a defect of the manager and exits 2. A `urn:` '
             '`$schema` is the schema\'s identity: the manager resolves it to the '
             'definition schema of the basis the definition binds (schema_locator) when it validates a definition, '
             'composes definitions and plans a cohort update, and refuses a basis whose schema carries another '
             '`$id`; `stdo adopt` and cohort update replace a `stdo:` locator with the `urn:` identity of the '
             'definition schema the target ships, where it has one, and leave a `urn:` identity as it is. `stdo status '
             '--verify` prints the basis and a summary of its standards, their count, member-set digest and roots, '
             'and `--members` adds each standard\'s path and digest (definition_status); `stdo verify` prints the '
             'cut\'s identity, validity and standards summary, and `--manifest` the whole installed manifest. The '
             'help names the installed cut\'s entry page and its guide, and the commands a Product runs before a '
             'rename and after editing pages. The tests add test_reference_binding and test_getting_started and '
             'tests in test_cohort_update and test_composition, and the calculus and traversal tests read a fixture '
             'store built from the v2.4.3-rc.3 tag (installed_rc3.py). Every other behaviour is conserved under '
             'the new version. Every reader of the check takes a page\'s Markdown structure from one CommonMark '
             'parser, markdown-it-py\'s CommonMark preset (src/stdo_toolchain/commonmark.py), on which the manager '
             'depends (markdown-it-py>=4.3,<5); the offline runtime bundles markdown-it-py 4.3.0 and mdurl 0.1.2.'),
            ('The wheel\'s 13 package files equal the committed source',
             'The wheel\'s 16 package files equal the committed source'),
            ('specification_methodology/v2 at the rc.7 repair source,', 'specification_methodology/v2 at the freeze of this cut,'),
            ('src/stdo_toolchain/cli.py, verify, and product_definition.py, basis_cut; the manager assets of 3.3.0-rc.7',
             'src/stdo_toolchain/cli.py, verify, status, check-references, record-names and retarget, '
             'product_definition.py, basis_cut, schema_locator and definition_status, src/stdo_toolchain/'
             'reference_binding.py, src/stdo_toolchain/commonmark.py, src/stdo_toolchain/retarget.py and '
             'src/stdo_toolchain/util.py, write_whole; the manager assets of 3.3.0-rc.28'),
        ]}),
    # rc.12: claims changed since the rc.11 freeze that rc.11 did not read
    'plugins/spec/references/GETTING_STARTED.md, Contents': (
        'rc.12: the contents list Coordinate Work And Review third, in the order the page holds its sections (the '
        'fourth cold review of 3.3.0-rc.11, 6d75a96b2), where the statement said they list the same sections in the '
        'same order',
        {'edits': [
            ('and the contents list the same sections in the same order.',
             'and the contents list the same sections, in the order the page holds them: Coordinate Work And Review '
             'moves to third, after Keep The Ticket And Context In Step, where its section stands (the fourth cold '
             'review of 3.3.0-rc.11).'),
        ]}),
    'plugins/spec/skills/stdo-work/SKILL.md, Construct And Prove': (
        'rc.12: step 2 repairs each breach and reads each note once, where the statement said it repairs each breach',
        {'edits': [
            ('run `stdo check-references` and repair each breach, citing SPEC_METHOD, Citing and checking.',
             'run `stdo check-references`, repair each breach and read each note once, citing SPEC_METHOD, Citing '
             'and checking.'),
        ]}),
    'standards/SDLC_DEFAULTS.md, Verification and stopping': (
        'rc.12: the obligation repairs each breach and reads each note once, where the statement said it repairs '
        'each breach',
        {'edits': [
            ('run `stdo check-references` and repair each breach;',
             'run `stdo check-references`, repair each breach and read each note once;'),
        ]}),
    'standards/SPEC_METHOD.md, Outcome conservation': (
        'rc.12: Citing and checking, among the claim\'s successor sources, has each breach repaired and each note '
        'read once; the statement says the section states T-009\'s new law and that its meaning changes by design; '
        'read, and the statement holds',
        None),
    'standards/README.md, Documents': (
        'rc.12: four rows of the frame index and its adoption sentence give new byte sizes (ticket-build 19,766 read '
        'first and 43,918 alone, 24,350 after candidate-evaluate); the statement names none of these figures; read, '
        'and the statement holds',
        None),
    'standards/frames/FRAME_INPUTS.json': (
        'rc.12: the manifest was regenerated; only frame and section digests and byte sizes differ, within the '
        'limits it records (20000 bytes read first, 44000 to adopt a declaration alone), which are unchanged; read, '
        'and the statement holds',
        None),
    'standards/TRAVERSAL_OCCURRENCE.md, Closed profile signature': (
        'rc.12: the value the section fixes for `calculus_signature_schema_clause_ref` is the calculus member\'s URI '
        'plus `#signature`, where it was `#2-signature` (9e0293636, the Executive\'s ruling on the contract value); '
        'the statement said what the section requires is unchanged, which no longer holds, so the build proposes '
        'superseded where it proposed conserved; the Product owner\'s acceptance decides',
        {'disposition': 'superseded',
         'semantic_comparison': 'The value the section fixes for `calculus_signature_schema_clause_ref` is the '
                                'calculus member\'s URI plus `#signature`, the anchor of AXIOMATIC_CALCULUS, '
                                'Signature, whose heading carries no number in this cut; the predecessor fixed '
                                '`#2-signature`, that heading\'s numbered anchor in 3.1.0. The clause names the same '
                                'section, but a profile basis record that holds the predecessor\'s value fails the '
                                'clause, and the record\'s identity, a digest of its canonical bytes, changes when it '
                                'is built again, so what the section requires changes; the release note lists it '
                                'among the breaking changes. "their schemas above" is "their schemas", the ones the '
                                'same section gives, a change of citation form only.',
         'successor_locus': 'TRAVERSAL_OCCURRENCE.md, Closed profile signature'}),
    'standards/templates/AGENTS_TEMPLATE.md, STDO Bootstrap': (
        'rc.12: the bootstrap block gains an eighth item, record-names then check-references after an edit to the '
        'pages (the fourth cold review of 3.3.0-rc.11, 6d75a96b2), where the statement said every other line is '
        'byte-identical',
        {'edits': [
            ('Every other line of the block is byte-identical.',
             'The block also gains an eighth item: after an edit to the Product\'s pages, run `stdo record-names '
             '--definition <definition> --write`, then `stdo check-references --definition <definition>`, and commit '
             'when the check reports no breach. Every other line of the block is byte-identical.'),
        ]}),
    'standards/templates/CLAUDE_TEMPLATE.md, STDO Bootstrap': (
        'rc.12: the bootstrap block gains an eighth item, record-names then check-references after an edit to the '
        'pages (the fourth cold review of 3.3.0-rc.11, 6d75a96b2), where the statement said every other line is '
        'byte-identical',
        {'edits': [
            ('Every other line of the block is byte-identical.',
             'The block also gains an eighth item: after an edit to the Product\'s pages, run `stdo record-names '
             '--definition <definition> --write`, then `stdo check-references --definition <definition>`, and commit '
             'when the check reports no breach. Every other line of the block is byte-identical.'),
        ]}),
    'release/release-note.md, Distribution': (
        'rc.12: the third-party wheels and constraints are 3.1.0\'s with markdown-it-py 4.3.0 and mdurl 0.1.2 added, '
        'and the construction basis is explained (6d75a96b2), where the statement said the third-party wheels are '
        'kept; the statement\'s "manager behaviour is kept except" two changes predates T-009\'s manager, which the '
        'section defers to Changes to the manager; restated to the section',
        {'semantic_comparison': 'The predecessor ships six Products in one cohort with one Product archive. The '
                                'successor ships the native cut and seven assets, each named with the version of the '
                                'note\'s title: the manifest, the manager wheel, constraints and runtime, one archive '
                                'each for Purpose Context and STDO Skills, bound to the cut by the cohort record, and '
                                'the cohort record; the three visual and formal Products stay outside the cohort, '
                                'available from 3.1.0. The manager behaves as in 3.1.0 under its own version except '
                                'as Changes to the manager says ([manager stdo_toolchain]); its third-party wheels '
                                'and constraints are those of 3.1.0 with two added, which the reference check reads '
                                'Markdown with, markdown-it-py 4.3.0 and mdurl 0.1.2, each under the MIT licence. The '
                                'manager, its runtime and its constraints are for CPython 3.13, whose tag their names '
                                'carry; three New Project steps and the plugin\'s reader also run on the system '
                                'Python 3 of macOS. The construction basis STDO 3.0.4 is kept: the method\'s own '
                                'source project follows that release\'s rules while it builds this one, and a Product '
                                'that adopts this release binds this release alone.'}),
    'release/release-note.md, Evidence boundaries': (
        'rc.12: the last line names each third-party package\'s own licence and the runtime\'s THIRD_PARTY_NOTICES.md; '
        'read again, the statement named a sentence on cold-actor rounds and a private installation that the section '
        'does not hold, nor did it at the rc.11 freeze, so it is restated to the section',
        {'semantic_comparison': 'The predecessor boundaries name a Claude-family assessment before owner approval '
                                'and public acquisition of 3.1.0, and say that the licence and third-party notices '
                                'apply. The successor says that package identity and the frame, link and reference '
                                'checks the release record names show that the cut operates and qualify neither the '
                                'method nor any frame; that no frame is qualified, the frame index stating each as '
                                'not qualified in this form; that indexes and summaries built on an earlier cut '
                                'transfer no coverage to this one; which host versions the session controls of '
                                'HOST_BINDING were inspected on; and that installing the release changes no global '
                                'installation or existing consumer selection. The licence applies, and so does each '
                                'third-party package\'s own licence, which the offline runtime\'s '
                                '`THIRD_PARTY_NOTICES.md` lists. Human exact-cut acceptance and consumer adoption '
                                'stay separate in both.'}),
}

# rc.27: the eight claims of the pages repaired after rc.26's clean-machine check (425b08ca2, dc12a1692, 5d0854f5a),
# each read again against the difference of the predecessor export and the head. A claim rc.26 restated keeps rc.26's
# reason, and the rc.27 reason follows it; its rc.27 statement replaces rc.26's. A claim rc.26 did not restate gains
# its first entry here.
RC27 = {
    'plugins/spec/references/GETTING_STARTED.md, New Project': (
        'the repairs after rc.26 (dc12a1692): the reader sets `STDO_VERSION` by hand from the version in the release '
        'note\'s title, a stated line reading it from the plugin\'s manifest only where the plugin is at hand, where '
        'the statement said it is read from the manifest; the recipe runs in a subshell; it stops before it downloads '
        'where the manager environment or the companion directory exists, with a message, where the check of both '
        'followed the download; it writes a launcher, and a block after it reaches the install from that shell and '
        'each later shell; the selector is written `stdo://channels/<line>`. The statement is restated; it now also '
        'gives the closing block\'s `--definition stdo_default.json` forms, the basis written once in '
        '`constitution.stdo.basis` with `$schema` kept, and the closing paragraph\'s repair and notes, which rc.26 '
        'already held and the statement gave in short',
        {'semantic_comparison': 'The predecessor bootstrap acquires six Products through one Product archive, '
                                'installs host bindings from it, and copies the templates with their installed '
                                'read-only mode. The successor release ships seven assets. The reader sets one '
                                'variable, `STDO_VERSION`, to the version of the release as its tag writes it after '
                                '`v`, `<line>-rc.<n>` for a candidate of version line `<line>` and `<line>` for the '
                                'release: with nothing installed, by hand, from the version in the release note\'s '
                                'title; where the plugin that holds the guide is at hand, such as in a checkout of '
                                'the release\'s tag, a stated line reads the same version from the `version` of the '
                                'plugin\'s manifest. The recipe derives the tag, the asset names and the directories '
                                'from it and runs every Python step with `"$STDO_PYTHON"`, the CPython that Getting '
                                'Started, Prerequisites says how to get and whose version the release note\'s '
                                'Distribution names. It first checks that `STDO_PYTHON` is set, stopping with a '
                                'message that names that CPython and where to get it, and that `STDO_VERSION` is '
                                'set, stopping with a message that sends the reader to the release note\'s title; '
                                'the runtime\'s and the constraints\' names carry that CPython\'s tag, which the '
                                'recipe derives from it. The recipe runs in a subshell under `set -eu`, pasted whole '
                                'into bash or zsh: a failed step stops it and leaves the reader\'s shell open, and '
                                'nothing it sets stays in that shell, where the predecessor\'s `set -eu` applied to '
                                'the reader\'s own shell. Before it downloads anything, it stops where the manager '
                                'environment or the companion directory already exists, naming both and saying to '
                                'remove both and run it again where an earlier run stopped before its end; the '
                                'predecessor refused either only after the download, with no message. The section '
                                'says that the store keeps a cut an earlier run installed, which `stdo install` '
                                'reports as already installed. The recipe downloads and verifies all seven assets, '
                                'installs the manager, writes a launcher, `stdo-launcher` in the manager '
                                'environment, that runs the manager with `--store` set to the recipe\'s store, runs '
                                '`stdo` through it, installs and verifies the cut, and extracts the Purpose Context '
                                'and STDO Skills archives side by side under the Products root. The section says '
                                'that the cohort record binds each companion archive by bytes and digest and that '
                                'the public manifest is the one in the extracted `purpose_context/`, where the '
                                'predecessor named public manifests in every extracted Product directory, and '
                                'follows the Skills installation guide before host installation. A block after the '
                                'recipe reaches the install, in that shell and in each later shell once '
                                '`STDO_PYTHON` and `STDO_VERSION` are set: it sets `STDO_LAUNCHER`, `STDO_CUT`, '
                                '`STDO_PRODUCTS_ROOT` and `STDO_MANIFEST`, the installed cut\'s manifest digest as '
                                '`stdo verify` reports it, stopping where the cut does not verify, and defines '
                                '`stdo` as a shell function that runs the launcher and hides any other `stdo` '
                                'command in that shell; `"$STDO_LAUNCHER"` is the manager to give the Skills '
                                'installer, and `read_basis.py` without `--store`. The section names '
                                '`standards/README.md` as the installed cut\'s entry page and how to resolve it. It '
                                'sets the Product\'s source project directory, `STDO_PRODUCT_DIR`, and works from it '
                                'in the same shell; in one transaction it copies the Product Definition, Product '
                                'page and Project Reference-Frame Basis templates, the Product page because the '
                                'definition\'s bounded context cites its Product Terms heading, owner-writable '
                                '(installed mode with 0200 added) while still refusing to overwrite an existing '
                                'setup file, and pairs sources and targets after checking that they are even, '
                                'without `zip(..., strict=True)`, which the system Python 3.9 lacks. A stated step '
                                'binds the basis in the copied definition: the cut, its manifest digest and the '
                                'version line\'s selector `stdo://channels/<line>`, for a candidate and a release '
                                'alike; the release is written once, in `constitution.stdo.basis`, and `$schema`, '
                                'the schema\'s identity, stays as copied. The successor says that every other page '
                                'is written from the first by SPEC_METHOD, Citing and checking, which gives the two '
                                'ways to cite a place, a page of the Product by a relative Markdown link and a '
                                'standard of the method in plain words, the member\'s name and the heading\'s words '
                                'as written, and an element by its id; that a renamed heading keeps its earlier '
                                'anchor as an alias on the line directly after it and `stdo retarget` rewrites the '
                                'citers of a moved or renamed page; that a third-party version lives in a package '
                                'manifest or a page `what.dependencies` locates; and that the definition template '
                                'records the Product\'s adoption of the rule in `constitution.stdo.adopted`, so the '
                                'reference check fails a breach from the first page. Its closing block, as in the '
                                'predecessor, syncs and verifies the basis and previews and installs the bootstrap; '
                                'the section says that `status --verify` prints a summary and `--members` each '
                                'standard; its `stdo bootstrap` writes the bootstrap block of the basis the new '
                                'Product pins, this cut\'s setup templates with the new entrypoint item ([manager '
                                'stdo_toolchain]); and it writes the names record with `stdo record-names '
                                '--definition stdo_default.json --write` before `stdo check-references '
                                '--definition stdo_default.json`, the two commands a Product runs again after '
                                'editing pages, repairing each breach and reading each note once.'}),
    'plugins/spec/references/GETTING_STARTED.md, Using STDO': (
        'the printed forms carry `--definition <definition>` (425b08ca2), the form the manager accepts, since '
        '`record-names` and `check-references` require `--definition`; the statement gave the bare forms, so it is '
        'restated; it now also names New Project as the fixed bootstrap, which the predecessor placed "below" and '
        'rc.26 already named',
        {'semantic_comparison': 'The predecessor guide belongs to the exact native 3.1.0-rc.3 cut. The successor '
                                'guide belongs to the exact native cut that ships it, which the release note names, '
                                'and names no version. Its statement that it includes the separate Skills and '
                                'Purpose Context setup is kept, and both Products ship with this cut ([predecessor '
                                'cohort: companion Product purpose_context], [predecessor cohort: companion Product '
                                'stdo_skills]). The successor adds that an existing Product moving its basis to '
                                'this release is measured by `stdo check-references`, repairs its breaches and reads '
                                'its notes once under its own work item and then records its adoption of '
                                'SPEC_METHOD, Reference binding, cited in plain words, in its Product Definition, at '
                                '`constitution.stdo.adopted`, and from then on, after editing pages, runs `stdo '
                                'record-names --definition <definition> --write`, then `stdo check-references '
                                '--definition <definition>`, the form the manager accepts, since both commands '
                                'require `--definition`; that from another version line it first sets '
                                '`constitution.stdo.selector` to this line by hand, since `adopt` resolves within the '
                                'selector\'s line; that it rewrites each citation of a numbered anchor of its earlier '
                                'release, which keeps no alias, to the heading the heading map gives; and that the '
                                'release note\'s Moving an existing Product gives the order of that work. The '
                                'predecessor\'s "fixed bootstrap below" is named: New Project is the fixed bootstrap '
                                'for a Product explicitly selecting this release.'}),
    'plugins/spec/skills/stdo-work/SKILL.md, Construct And Prove': (
        'the printed forms carry `--definition <definition>` (425b08ca2), the form the manager accepts, since '
        '`record-names` and `check-references` require `--definition`; the statement named neither `record-names` nor '
        'the alias and `stdo retarget` sentences, which the claim\'s after_close_up note reads, nor the two citations '
        'of ACTIVATION written by name, all of which rc.26 already held; restated',
        {'semantic_comparison': 'Step 2, implement and self-review the bounded change, gains the reference check '
                                '(cold 1): before renaming, moving or removing a page, heading or id that a page '
                                'cites, list its citers with `stdo check-references --cited`; a renamed heading keeps '
                                'its earlier anchor as an alias on the line directly after it, so no citer changes, '
                                'and `stdo retarget` rewrites the citers of a moved or renamed page; after editing '
                                'pages, run `stdo record-names --definition <definition> --write`, then `stdo '
                                'check-references --definition <definition>`, the form the manager accepts, since '
                                'both commands require `--definition`, repair each breach and read each note once, '
                                'citing SPEC_METHOD, Citing and checking. The predecessor step had no such '
                                'obligation. Two citations of ACTIVATION change form only and name the same '
                                'sections: `ACTIVATION §1 Applicability` is written ACTIVATION, Applicability, and '
                                'the invalidators of `ACTIVATION.md` section 7 are those of ACTIVATION, Closed result '
                                'and reuse. Every other step is unchanged.'}),
    'release/release-note.md, Corrected method': (
        'Pages bind by name gives `stdo record-names --definition <definition> --write`, then `stdo check-references '
        '--definition <definition>`, the form the manager accepts, since both commands require `--definition` '
        '(425b08ca2); the bullet of Changes to the plugin on Getting Started gains a sentence: New Project\'s recipe '
        'runs in a subshell, so a failed step leaves the reader\'s shell open, and writes a launcher that runs the '
        'manager on the recipe\'s store, through which a later shell reaches the install by the block that follows '
        'the recipe and which the Skills installer takes as the manager (dc12a1692); and the Size table is recounted '
        '(325,680 words in 80 files; standards/ 292,122 in 67; 5d0854f5a). The statement names the changes to the '
        'plugin and none of these details; the added sentence states a change that no rule or recorded decision '
        'covers, so the statement now names it among the changes to the plugin',
        {'edits': [
            ('when the reference check is a predicate or a measure; the breaking change;',
             'when the reference check is a predicate or a measure, and its two classes, a breach that fails a '
             'predicate and a note that never fails it; the breaking changes, the third of them the value the '
             'signature clause reference fixes;'),
            ('and the changes to the standards, the plugin, the manager',
             'and the changes to the standards, the plugin (among them that New Project\'s recipe runs in a subshell '
             'and writes a launcher, through which a later shell reaches the install by the block that follows the '
             'recipe and which the Skills installer takes as the manager), the manager'),
        ]}),
    'plugins/spec/references/GETTING_STARTED.md, Existing STDO-Governed Project': (
        'a paragraph after the first block names `<existing-manager>` and `<selected-store>`, the manager and the '
        'store that hold the selected cut, the same manager as the section\'s `stdo`, and, for an install New Project '
        'made, has the reader first run New Project\'s block that reaches the install and give `"$STDO_LAUNCHER"` as '
        '`<existing-manager>` without `--store <selected-store>` (dc12a1692); the statement did not name that '
        'paragraph, nor the line naming `<plugin-root>` or the acquisition sentence that names the exact owning '
        'standard and ACTIVATION, Acquisition where the predecessor wrote item 7 and `ACTIVATION.md` section 2, which '
        'rc.26 already held; restated',
        {'edits': [
            ('which the reader returns only when the same identities match.',
             'which the reader returns only when the same identities match. The section names the command\'s '
             'placeholders: `<plugin-root>` is the root of the `spec` plugin that holds the guide, and '
             '`<existing-manager>` and `<selected-store>` are the manager and the store that hold the selected cut, '
             'the manager being the section\'s `stdo`; for an install that New Project made, the reader first runs '
             'New Project\'s block that reaches the install and gives the launcher New Project writes, '
             '`"$STDO_LAUNCHER"`, as `<existing-manager>`, without `--store <selected-store>`, since the launcher '
             'fixes the store.'),
            ('the other items are unchanged.',
             'the other items are unchanged. The sentence on acquiring that standard names it, the exact owning '
             'standard, under the basis\'s ACTIVATION, Acquisition, where the predecessor wrote item 7 and '
             '`ACTIVATION.md` section 2; it names the same item and section.'),
        ]}),
    'plugins/spec/references/GETTING_STARTED.md, Install Current Host Bindings': (
        'the binding of the manager gains a sentence: for an install New Project made, the manager is the launcher '
        'New Project writes, `"$STDO_LAUNCHER"`, which fixes the store (dc12a1692); the statement did not name it, '
        'nor the historical routes the section excludes, which rc.26 already placed in the historical archive the '
        'release note names, where the predecessor named the 3.0.5-rc.1 archive; restated',
        {'semantic_comparison': 'The predecessor directs the reader to obtain an independently selected Skills '
                                'distribution and its pinned Purpose Context Product. The successor keeps that route '
                                'and requires that the Skills distribution bind the selected cut. It adds that, for '
                                'an install that New Project made, the manager the Skills installer binds is the '
                                'launcher New Project writes, `"$STDO_LAUNCHER"`, which fixes the store. The '
                                'historical combined `setup.py` and formal-support routes that the section says are '
                                'not this installer are those of the historical archive the release note names, '
                                '`specification_methodology/v3.0.5-rc.1` under its Distribution, where the '
                                'predecessor named the 3.0.5-rc.1 archive; they are the same routes. The rest of the '
                                'installer, receipt and host-binding text is kept.'}),
    'plugins/spec/references/GETTING_STARTED.md, Use The Selected Native Skills': (
        'the commands run in a shell where `stdo` reaches the store that holds the plugin, as New Project shows '
        '(dc12a1692); `stdo resolve` reads the store its manager reaches in the predecessor too, so the words state a '
        'premise the commands already had, and New Project\'s block that reaches the install meets it; the statement '
        'said every other line is byte-identical, which the two changes of place words its after_close_up note reads '
        '(cold 3) had already made untrue at rc.26; restated, and the disposition holds under RELEASE, Successor '
        'baseline conservation',
        {'semantic_comparison': 'The predecessor\'s shell health check reads `stdo status --definition ... '
                                '--verify`. The successor gives `stdo status --definition "$STDO_DEFINITION" '
                                '--verify`, with the variable that Existing STDO-Governed Project sets in place of '
                                'the elided argument, so the command runs as written. The other changes name '
                                'places: the plugin\'s exact URI is substituted "in this section\'s commands", where '
                                'the predecessor wrote "below"; the commands run "in a shell where `stdo` reaches the '
                                'store that holds it, as New Project shows", which states the premise `stdo '
                                'resolve` has in both, a manager that reaches the store holding the cut, and points '
                                'to New Project\'s block that reaches the install; and Codex discovery bindings come '
                                'from the independent Skills installer of Install Current Host Bindings, where the '
                                'predecessor wrote "above". The commands, what they resolve and check, and what the '
                                'section requires, permits and prohibits are unchanged; every other line of the '
                                'section is byte-identical.'}),
    'plugins/spec/references/GETTING_STARTED.md, Read The Installed Documentation': (
        'the page is resolved in a shell that reaches the install as New Project shows, where rc.26 said with '
        '`STDO_VERSION` set as for New Project (dc12a1692); the statement named the visual route alone, and not the '
        'resolved address, which rc.26 already wrote with `v$STDO_VERSION` where the predecessor named '
        '`v3.1.0-rc.3`, nor the historical release the release note names, where the predecessor named 3.0.5-rc.1; '
        'restated',
        {'semantic_comparison': 'The predecessor routes optional visual documentation through Representation Tools '
                                'via the Skills installer\'s visual option. The successor supplies the '
                                '`stdo-project` route only where an independently selected Skills distribution '
                                'binds the selected cut, as Install Current Host Bindings states. The successor '
                                'resolves the reading page at the installed cut\'s address, '
                                '`stdo://releases/v$STDO_VERSION/standards/documentation/index.html`, where the '
                                'predecessor named `v3.1.0-rc.3`, in a shell that reaches the install as New Project '
                                'shows, the premise `stdo resolve` has in both, which New Project\'s block that '
                                'reaches the install meets. The immutable release that keeps the large generated '
                                'explorers, ABI example, combined runtime and proof reader is the historical release '
                                'the release note\'s Distribution names, `specification_methodology/v3.0.5-rc.1`, '
                                'where the predecessor named 3.0.5-rc.1. The rest of the section is unchanged.'}),
}
for _key, (_why, _new) in RC27.items():
    RESTATED[_key] = ((RESTATED[_key][0] + '; ' if _key in RESTATED else '') + 'rc.27: ' + _why, _new)

# rc.28: the claims of the sections repaired after an independent review of rc.27 (2883e2927, 96c7f292c,
# 16565bcef), the manager, and the two skill sections that gain the reference check, each read again against the
# difference of the predecessor export and the head. RC28's value replaces any earlier restatement of a claim, so
# each restated claim carries its whole statement (rc.28-work/make_rc28_block.py writes this block from rc.27's
# judgments with named replacements); a claim kept as it stands (None) holds no earlier restatement.
RC28 = {
    'plugins/spec/skills/stdo-review/SKILL.md, Evaluate': (
        'an independent review of rc.27 found that the section gains an obligation the statement did not name, which '
        'rc.27 already held: where the candidate edits pages, the reviewer runs the reference check, binds each '
        'breach as a finding and confirms that the citers of a page, heading or id the candidate renamed, moved or '
        'removed still resolve; rc.28 prints both commands with `--definition`, a correction of each to the form the '
        "manager requires (2883e2927). The diagnosis bullet's owners, which the statement did not name, are named. "
        'The disposition moves from conserved to superseded; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The section gains one obligation: where the candidate edits pages, the reviewer '
                                   'runs `stdo check-references --definition <definition>` and binds each breach as a'
                                   ' finding, and, for each page, heading or id the candidate renamed, moved or '
                                   'removed, lists its citers with `stdo check-references --definition <definition> '
                                   '--cited` and confirms that each still resolves, each command in the form the '
                                   'manager requires; its source is SPEC_METHOD, Citing and checking. The predecessor'
                                   ' section had no such obligation. The rest of the section differs in the form of '
                                   "its citations only: a section sign or number is now the section's name. Two "
                                   'citations of a paragraph by its lead words now name the subsection that holds it:'
                                   ' "What creates no authority" in FOUNDATIONS, Ontology is cited as FOUNDATIONS, '
                                   'Authority kinds, the subsection of Ontology that holds that paragraph, and "When '
                                   'a finding blocks" in EVALUATION, Acceptance as EVALUATION, When a finding blocks '
                                   'promotion, the subsection of Acceptance with that text. The diagnosis bullet, '
                                   'which used "the selected `ACTIVATION` and `SPEC_METHOD` owners", names them: '
                                   'ACTIVATION, Construction relation, Feedback and diagnosis, the paragraph that '
                                   'distinguishes the four causes the bullet lists, and SPEC_METHOD, Universal intake'
                                   ' triage, which applies it at intake. The cited text is the same.',
            'successor_locus': 'plugins/spec/skills/stdo-review/SKILL.md, Evaluate; SPEC_METHOD, Citing and checking',
        }),
    'plugins/spec/skills/stdo-ticket/SKILL.md, Procedure': (
        'an independent review of rc.27 found that step 7 gains a criterion the statement did not name, which rc.27 '
        "already held: where the work edits pages, the ticket's criteria include the reference check reporting no "
        'breach and the listed citers still resolving; rc.28 prints both commands with `--definition`, a correction '
        'of each to the form the manager requires (2883e2927). The four section-number citations, of which the '
        'statement said this record does not show that each was read, were each read for rc.28 against the '
        "predecessor's headings and name the same sections. The disposition moves from conserved to superseded; "
        'restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': "Step 7 gains one criterion: where the work edits pages, the ticket's evaluation "
                                   'criteria include that `stdo check-references --definition <definition>` reports '
                                   'no breach and that each citer `stdo check-references --definition <definition> '
                                   '--cited` listed before a page, heading or id was renamed, moved or removed still '
                                   'resolves, each command in the form the manager requires; its source is '
                                   'SPEC_METHOD, Citing and checking. The predecessor step had no such criterion. The'
                                   ' rest of the section differs in the form of its citations only: a section number '
                                   "is now the section's name. `ACTIVATION.md` section 2, Acquisition is ACTIVATION, "
                                   'Acquisition, the subsection that the predecessor\'s paragraph led "Acquisition." '
                                   'in its section 2, Context construction under an envelope, became; '
                                   '`SPEC_METHOD.md` section 4 is SPEC_METHOD, Change management, and `TICKETS.md` '
                                   'section 4 is TICKETS, Ticket rules, the headings of those sections in the '
                                   'predecessor; and the invalidators of `ACTIVATION.md` section 7 are those of '
                                   "ACTIVATION, Closed result and reuse, the heading of the predecessor's section 7. "
                                   "Each was read against the predecessor's headings and names the same section.",
            'successor_locus': 'plugins/spec/skills/stdo-ticket/SKILL.md, Procedure; SPEC_METHOD, Citing and checking',
        }),
    'plugins/spec/skills/stdo-work/SKILL.md, Construct And Prove': (
        'rc.28 prints the `--cited` form with `--definition` too, a correction of the command to the form the manager'
        ' requires (2883e2927); the statement is restated',
        {
            'semantic_comparison': 'Step 2, implement and self-review the bounded change, gains the reference check '
                                   '(cold 1): before renaming, moving or removing a page, heading or id that a page '
                                   'cites, list its citers with `stdo check-references --definition <definition> '
                                   '--cited`; a renamed heading keeps its earlier anchor as an alias on the line '
                                   'directly after it, so no citer changes, and `stdo retarget` rewrites the citers '
                                   'of a moved or renamed page; after editing pages, run `stdo record-names '
                                   '--definition <definition> --write`, then `stdo check-references --definition '
                                   '<definition>`, each command in the form the manager requires, since '
                                   '`check-references` and `record-names` require `--definition`, repair each breach '
                                   'and read each note once, citing SPEC_METHOD, Citing and checking. The predecessor'
                                   ' step had no such obligation. Two citations of ACTIVATION change form only and '
                                   'name the same sections: `ACTIVATION §1 Applicability` is written ACTIVATION, '
                                   'Applicability, and the invalidators of `ACTIVATION.md` section 7 are those of '
                                   'ACTIVATION, Closed result and reuse. Every other step is unchanged.',
        }),
    'standards/SDLC_DEFAULTS.md, Verification and stopping': (
        'rc.28 prints each command with `--definition`, a correction of each to the form the manager requires '
        '(2883e2927); the statement named neither `stdo record-names --write` nor the alias and `stdo retarget` '
        'sentence, which rc.27 already held; restated',
        {
            'semantic_comparison': 'The section gains one obligation of the default flow (cold 1): before renaming, '
                                   'moving or removing a page, heading or id that a page cites, list its citers with '
                                   '`stdo check-references --definition <definition> --cited`; a renamed heading '
                                   'keeps its earlier anchor as an alias on the line directly after it, so no citer '
                                   'changes, and `stdo retarget` rewrites the citers of a moved or renamed page; '
                                   'after editing pages and before closing the work, run `stdo record-names '
                                   '--definition <definition> --write`, then `stdo check-references --definition '
                                   '<definition>`, repair each breach and read each note once, each command in the '
                                   'form the manager requires, since both require `--definition`; its source is '
                                   'SPEC_METHOD, Citing and checking. The predecessor section had no such obligation;'
                                   ' its other verification and stopping rules are byte-identical.',
        }),
    'release/release-note.md, Corrected method': (
        "the note's sections were repaired after an independent review of rc.27 (2883e2927, 96c7f292c, 16565bcef): "
        'every printed command that takes a Product Definition carries `--definition`, a correction of each to the '
        'form the manager requires (Moving an existing Product, Changes to the manager); Changes to the standards and'
        " Changes to the manager state the bootstrap block's item that runs `record-names` and `check-references` "
        'after an edit to the pages and commits when the check reports no breach, which the setup templates already '
        "held; Changes to the plugin adds that New Project's recipe stops before it downloads where an earlier run's "
        'manager environment or companion directory exists and that a reader with nothing installed sets the version '
        "from the note's title, which Getting Started's New Project already held; the Size table is recounted "
        "(325,816 words in 80 files; standards/ 292,134 in 67). The statement now names the bootstrap block's item, "
        "the `--definition` forms and the recipe's stop and version; the added sentence of Changes to the plugin "
        'states a change that no rule or recorded decision covers, so the statement names it among the changes to the'
        ' plugin',
        {
            'semantic_comparison': 'The section states the 3.1 correction (self-contained tiers, optional register, '
                                   'Product and Goals). Those rules live in the owning standards, which are '
                                   'byte-identical except for the sections dispositioned in this record. The '
                                   'successor note states the 3.3 changes in their place: frames are declarations; '
                                   'how an actor reads the method since 3.1.0, that is, a frame as a page of routes '
                                   'read in a stated order under byte limits, the entrypoint item of the setup '
                                   "templates' bootstrap block, and each new frame's read-first set; pages bind by "
                                   'name, with how a Product records its adoption of that rule '
                                   '(`constitution.stdo.adopted`) and when the reference check is a predicate or a '
                                   'measure, and its two classes, a breach that fails a predicate and a note that '
                                   'never fails it; the breaking changes, the third of them the value the signature '
                                   'clause reference fixes; and the changes to the standards (among them the setup '
                                   "templates' bootstrap block's item that, after an edit to the Product's pages, "
                                   'runs `stdo record-names --definition <definition> --write`, then `stdo '
                                   'check-references --definition <definition>`, and commits when the check reports '
                                   "no breach), the plugin (among them that New Project's recipe runs in a subshell "
                                   'and writes a launcher, through which a later shell reaches the install by the '
                                   'block that follows the recipe and which the Skills installer takes as the '
                                   'manager, and that the recipe stops before it downloads anything where an earlier '
                                   "run's manager environment or companion directory exists and that a reader with "
                                   "nothing installed sets the version from the note's title), the manager (among "
                                   "them `check-references` with `--cited`, the schema's four optional fields and the"
                                   " bootstrap block's new item) and the documentation. Each command the note tells a"
                                   ' reader to run that takes a Product Definition carries `--definition`, the form '
                                   'the manager requires; a command it names in prose, such as `stdo adopt` or `stdo '
                                   'bootstrap`, keeps its bare name.',
        }),
    'manager stdo_toolchain': (
        'the manager of rc.27 with its version moved and, after an independent review of rc.27, its `--help` epilog '
        'and its bootstrap refusal printing `--definition` (2883e2927) (cli.py, product_definition.py, and '
        "test_toolchain.py's expected refusal); the epilog now says that SPEC_METHOD, Citing and checking states how "
        "a Product's pages cite places and what to run, and gives `--cited <target>`; the version line names "
        '3.3.0rc28 and the locus the assets of 3.3.0-rc.28; restated',
        {
            'semantic_comparison': 'The manager source differs from 3.1.0-rc.3 in the two version lines (3.1.0rc3 to '
                                   '3.3.0rc28), in what `stdo verify` accepts and prints, in the new `stdo '
                                   'check-references`, `stdo record-names` and `stdo retarget`, in how a `urn:` '
                                   '`$schema` is resolved, in what `stdo status --verify` prints, in its help, and in'
                                   ' where `stdo bootstrap` takes the block it writes between its markers into a '
                                   "Product's AGENTS.md and CLAUDE.md. The 3.1.0-rc.3 manager wrote its constant "
                                   'BOOTSTRAP_TEXT for every Product. This manager verifies the installed basis that '
                                   "the Product Definition pins against the definition's manifest digest and writes "
                                   "the marked block of that basis's setup templates, templates/AGENTS_TEMPLATE.md "
                                   'and templates/CLAUDE_TEMPLATE.md. For a verified basis whose setup templates '
                                   'carry no marker, the releases before 2.4.3-rc.2, it writes '
                                   'FALLBACK_BOOTSTRAP_TEXT, byte-identical to the 3.1.0-rc.3 BOOTSTRAP_TEXT. It '
                                   'refuses a basis that is not installed or does not verify, saying to run `stdo '
                                   'sync --definition <definition>` first, the form the manager requires, and setup '
                                   'templates with malformed markers or two different blocks; its result adds the '
                                   "block's source, basis and digest. A Product pinned to 3.1.0-rc.3 whose files "
                                   "carry that release's block is left unchanged: the dry run and the run report "
                                   '"unchanged", and the files keep their bytes and modification times '
                                   "(bootstrap/older-*). A Product that pins this cut receives this cut's block, with"
                                   ' the entrypoint item of [standards/templates/AGENTS_TEMPLATE.md, STDO Bootstrap] '
                                   "and [standards/templates/CLAUDE_TEMPLATE.md, STDO Bootstrap]: a new Product's "
                                   'files equal the templates byte for byte (bootstrap/new-*), and the older Product '
                                   're-pinned to this cut reports "updated" and then holds its owner paragraph and '
                                   "this cut's block (bootstrap/adopt-*). `stdo verify` accepts the release URI "
                                   '`stdo://releases/<cut>/`, as `stdo resolve` does, beside the cut name and reports'
                                   ' the same result for both (repairs/verify-*); it refuses a URI that names a '
                                   'member, a query or a fragment, and a Product Definition basis URI with a query or'
                                   ' fragment is now refused, where the 3.1.0-rc.3 manager accepted it. The manager '
                                   'tests add six block tests and one verify-by-URI test to test_toolchain and three '
                                   'older-pin tests to test_repository_dogfood, which install the real 3.1.0-rc.3 '
                                   'cut; the older-pin test fails against a manager that writes one fixed block. The '
                                   'dogfood test still expects "updated" for the manager source project\'s own '
                                   'AGENTS.md and CLAUDE.md, which carry the 3.1.0 block while that project pins '
                                   'v2.5.0-rc.4, whose block differs in the item that binds the outcome, basis and '
                                   "work grant: a Product on such a 2.4 or 2.5 basis receives its release's earlier "
                                   'block where the 3.1.0 manager wrote the 3.1.0 block. `stdo check-references` is '
                                   'new (src/stdo_toolchain/reference_binding.py): it reports each breach of '
                                   "SPEC_METHOD, Reference binding in one Product's authored pages, with `--json`, "
                                   '`--cited` and optional paths, as a predicate that exits 1 on a breach where the '
                                   'definition records the adoption at `constitution.stdo.adopted` and as a measure '
                                   'that exits 0 otherwise, as PRODUCT_DEFINITION, Reference check states '
                                   '(bootstrap/adopt-check-references-*). It resolves a heading citation in either '
                                   'form, a page of the Product by a relative Markdown link with a fragment and a '
                                   'standard of the method in plain words, which names the standard of the basis and '
                                   "binds the longest heading its words carry, against the cited page's headings, "
                                   "each heading's aliases (an anchor element alone on the line directly after it) "
                                   'and its declared ids, and reports one that resolves to nothing as a dead '
                                   'citation, as it reports a link or image to a page, to a file of any other kind or'
                                   ' to a folder that does not exist, its query no part of the path and the fragment '
                                   'of a file that is no Markdown or HTML page not checked, a path that opens with '
                                   '`/`, a token shaped like a declared id that no page of the Product and no '
                                   "standard of the basis declares, and a standard's name in small or mixed letters, "
                                   "with its underscore, before a heading's words; where a cited heading moved it "
                                   "says where it is now, and its messages name the basis's heading map where the "
                                   'basis ships one. It reports a direction word that points at a place, a lettered '
                                   'step, a lettered label that "of" places by a page, section or member, a thing '
                                   'named by its place in a declared list, an ordinal and exact release versions, in '
                                   'two classes: a breach, decided from form alone, fails a predicate (a dead '
                                   'citation, a double declaration, a numbered heading or anchor, the first of '
                                   "same-word headings' anchor among them, a version in a name, the method's release "
                                   'or a value the basis or a binding place holds copied elsewhere, a section number '
                                   "beside a member the basis lists, a path with a line, an index in a definition's "
                                   'JSON Pointer), and a note rests on reading prose (an ordinal or direction, a '
                                   'number beside no listed member, a line range in prose, a version or short '
                                   'hexadecimal token that copies no binding, an unlinked citation): the report lists'
                                   ' and counts notes apart, each message says what to write where it is a real '
                                   'citation, and a note never changes the exit status. It reads a code span or '
                                   'fenced block as holding no position, while a heading, anchor, alias, id or row '
                                   'inside a fenced block, a code span or an HTML comment declares nothing. A '
                                   "generated region, which the check does not read, is the frame generator's marked "
                                   "region in its standards README beside the generator's inputs or the bootstrap "
                                   'block in a declared target, each marker alone on its line, one pair; a marker '
                                   'line anywhere else is read as text. An anchor line after the alias line and an id'
                                   " that is a heading's anchor make the report invalid. `--cited` lists every "
                                   'citation of a page, another file or a folder, a heading under any of its names, '
                                   "or an id where the check reads it as one, in a Markdown page's prose, and of a "
                                   'target that does not exist each dead citation of it the check reads, refusing one'
                                   ' that nothing the check reads names, and on an invalid page names why, says the '
                                   "listing is incomplete and exits 2; a predicate whose pages cite the method's "
                                   'standards in plain words is invalid on a store that does not hold the basis; a '
                                   'design page that declares a superseded status is a superseded record, in which no'
                                   ' exact value or dead citation is reported; a licence its package manifest '
                                   'declares is third-party text, and the one page that declares `Kind: release note`'
                                   " is the release's record. Under a predicate the check requires the names record "
                                   'current: `stdo record-names --definition <definition> --write` writes it beside '
                                   "the definition from the headings, aliases and ids of the Product's pages and the "
                                   "names of the basis's standards its plain citations bind; a name the record lists "
                                   'that no page holds any more, or an id no page whose names it keeps declares, is '
                                   'reported while something outside a record cites it, and leaves the record at the '
                                   'next `record-names --write`, listed, where nothing does, or by `--drop`; a page '
                                   'no declared surface reads keeps its entry until `stdo retarget` or `--drop`; the '
                                   'check names `record-names` where the record is missing or stale, and, for one '
                                   'removed by mistake, writing its line back. An id that leaves the record is listed'
                                   ' as withdrawn: a declaration of a withdrawn id is a double declaration whose '
                                   'remedy is a new id, `record-names` exits 1 while one is declared again, a '
                                   'citation of it is dead and names no command, and `record-names --restore <id>` '
                                   'takes one back. A names record cut short, not parseable or of another shape is '
                                   'refused by `record-names --write`, exit 2, and makes the check invalid, each '
                                   'naming its restore from version control; only `record-names --write '
                                   '--rebuild-without-withdrawn` writes over it, listing the ids it forgets. `stdo '
                                   'retarget --definition <definition> OLD [NEW] [--write]` '
                                   '(src/stdo_toolchain/retarget.py) rewrites every citation the check reads of a '
                                   'moved page, file, folder, heading or id, and of a name a heading inside a moved '
                                   'section makes where the page it went to holds the name, and re-bases the relative'
                                   ' links of a moved page or section, found by the move whether or not anything '
                                   'cites it, so each names from the new place what it named from the old, a moved '
                                   "section's link to its old page naming the old page save one to the moved heading "
                                   'or a name the section carried, leaving as written, and listing as kept, one whose'
                                   ' target is gone from the old place and resolves from the new, but for a gone page'
                                   ' the names record never listed, rewriting only the path of each and its fragment '
                                   'where it names a moved heading, a query, title, angle brackets, escapes and '
                                   'percent-encoding kept as written, moves a page the definition declares or locates'
                                   ' with the fields that name it, rewrites the path alone of a citation of such a '
                                   'page whose new page lacks a fragment the names record lists under the old, and '
                                   'lists what it could not change, reading each rewrite back before it writes and '
                                   'keeping a page in the names record while a mention in a form the check does not '
                                   'read names it; of the names record it changes only the entries of the pages a '
                                   'move names, each name the move carried leaving the old page and each page it went'
                                   ' to recorded as it stands, withdraws and restores no id, lists each change, and '
                                   'leaves as it is a record not as `record-names` writes it. It renames no anchor: '
                                   "in a heading's words, which its anchor is made from, a link's label is kept as "
                                   'written and listed as kept, its destination still rewritten, and a path written '
                                   'there as text is listed as not changed, with the alias that keeps the anchor; its'
                                   ' dry run lists what its write does, both read from one plan made before anything '
                                   "is written; the check's message at such a citation names no command and first "
                                   "gives the alias that keeps the heading's anchor, then the correction by hand, and"
                                   " a label that opens with the cited page's name is part of its citation, no "
                                   'mention; each place it keeps or does not change carries its rule. Each remedy the'
                                   ' check prints, applied as written, turns no live citation dead and leaves the '
                                   'citation it stands at live, or says it cannot; an address a remedy proposes is '
                                   'checked before it is printed, and where it would make two elements answer to one '
                                   "address, move one or give a heading an earlier heading's words, the message gives"
                                   ' the correction by hand and names the collision. `stdo retarget --write` and '
                                   '`record-names --write` write each file whole or not at all '
                                   '(src/stdo_toolchain/util.py, write_whole), `retarget` writing the names record '
                                   'after every page; where a write fails, `retarget` restores each file it replaced '
                                   'and exits 2, listing each file restored, left rewritten or not written. Each '
                                   'destination the check reads is resolved, reported or listed with its reason: a '
                                   'destination with a scheme or a host is listed as not checked, and a path or '
                                   "fragment that is, whole, a template's placeholder as not resolved. An error "
                                   "inside `check-references`, `record-names` or `retarget` that is not the manager's"
                                   ' own is reported as a defect of the manager and exits 2. A `urn:` `$schema` is '
                                   "the schema's identity: the manager resolves it to the definition schema of the "
                                   'basis the definition binds (schema_locator) when it validates a definition, '
                                   'composes definitions and plans a cohort update, and refuses a basis whose schema '
                                   'carries another `$id`; `stdo adopt` and cohort update replace a `stdo:` locator '
                                   'with the `urn:` identity of the definition schema the target ships, where it has '
                                   'one, and leave a `urn:` identity as it is. `stdo status --verify` prints the '
                                   'basis and a summary of its standards, their count, member-set digest and roots, '
                                   "and `--members` adds each standard's path and digest (definition_status); `stdo "
                                   "verify` prints the cut's identity, validity and standards summary, and "
                                   "`--manifest` the whole installed manifest. The help names the installed cut's "
                                   'entry page and its guide, says that SPEC_METHOD, Citing and checking states how a'
                                   " Product's pages cite places and what to run, and gives the command a Product "
                                   'runs before a rename or move, `stdo check-references --definition <definition> '
                                   '--cited <target>`, and those it runs after editing pages, `stdo record-names '
                                   '--definition <definition> --write`, then `stdo check-references --definition '
                                   '<definition>`, each in the form the manager requires. The tests add '
                                   'test_reference_binding and test_getting_started and tests in test_cohort_update '
                                   'and test_composition, and the calculus and traversal tests read a fixture store '
                                   'built from the v2.4.3-rc.3 tag (installed_rc3.py). Every other behaviour is '
                                   "conserved under the new version. Every reader of the check takes a page's "
                                   "Markdown structure from one CommonMark parser, markdown-it-py's CommonMark preset"
                                   ' (src/stdo_toolchain/commonmark.py), on which the manager depends '
                                   '(markdown-it-py>=4.3,<5); the offline runtime bundles markdown-it-py 4.3.0 and '
                                   "mdurl 0.1.2. The wheel's 16 package files equal the committed source, the runtime"
                                   ' conserves the 20 third-party wheels, and the constraints are byte-identical.',
            'successor_locus': 'specification_methodology/v2 at the freeze of this cut, '
                               'src/stdo_toolchain/product_definition.py, install_bootstrap and '
                               '_basis_bootstrap_section, and src/stdo_toolchain/constants.py, BOOTSTRAP_TEMPLATES '
                               'and FALLBACK_BOOTSTRAP_TEXT, src/stdo_toolchain/cli.py, verify, status, '
                               'check-references, record-names and retarget, product_definition.py, basis_cut, '
                               'schema_locator and definition_status, src/stdo_toolchain/reference_binding.py, '
                               'src/stdo_toolchain/commonmark.py, src/stdo_toolchain/retarget.py and '
                               'src/stdo_toolchain/util.py, write_whole; the manager assets of 3.3.0-rc.28',
        }),
    'plugins/spec/references/COORDINATED_HANDOFF.md, Review Flow From The Selected Basis': (
        'read again for rc.28 after an independent review of rc.27: the statement wrote the successor\'s "review '
        'cadence or optional priority policy" as "cadence or policy"; the successor keeps the predecessor\'s words, '
        'and the statement now quotes them; restated',
        {
            'semantic_comparison': 'The predecessor forbids a 3.0.4 skill to amend an older Product-selected method '
                                   "or to adopt the candidate's review cadence or optional priority policy silently. "
                                   'The successor forbids any skill to amend the method the Product selects, '
                                   "including one older than the skill's own release, or to adopt a candidate "
                                   "method's review cadence or optional priority policy silently. The prohibition "
                                   'holds in every predecessor case and no longer depends on the skill being 3.0.4.',
        }),
    'standards/SPEC_METHOD.md, Outcome conservation': (
        "Citing and checking, among the claim's successor sources, prints `record-names`, `check-references` and its "
        '`--cited` form with `--definition` (2883e2927); the statement names no command; read, and the statement '
        'holds',
        None),
    'standards/frames/FRAME_INPUTS.json': (
        'the manifest was regenerated after the repairs of SPEC_METHOD, Citing and checking and SDLC_DEFAULTS, '
        'Verification and stopping (2883e2927); only section and frame digests and byte sizes differ (ticket-build '
        '43,996 bytes to adopt alone and 19,844 read first), within the limits it records, 20000 and 44000 bytes, '
        'which are unchanged; read, and the statement holds',
        None),
    'standards/README.md, Documents': (
        'the frame index gives new byte sizes after the repairs (2883e2927); the statement names none of these '
        'figures; read, and the statement holds',
        None),
}
for _key, (_why, _new) in RC28.items():
    assert _new is not None or RESTATED.get(_key, (None, None))[1] is None, _key
    RESTATED[_key] = ((RESTATED[_key][0] + '; ' if _key in RESTATED else '') + 'rc.28: ' + _why, _new)

# rc.29: the release note's Corrected method, the README's Documents, FRAME_INPUTS.json and the manager, each read
# again against the predecessor and rc.29's successor text after frame member-build-assess's task was repaired
# (bf21b9af7, T-009 row 12y) and the version moved (rc.29-work/make_rc29_block.py writes this block from rc.28's
# judgments with named replacements). A value of None keeps the statement the claim already has.
RC29 = {
    'release/release-note.md, Corrected method': (
        "the note's Size table was recounted after frame member-build-assess's task was repaired (bf21b9af7, T-009 "
        'row 12y) (325,830 words in 80 files; standards/ 292,148 in 67; standards/frames/ 8,910 in 15), and its title'
        " names 3.3.0-rc.29; the successor text differs from rc.28's in those lines alone, and the statement names "
        'neither the counts nor the version; read, and the statement holds',
        None),
    'standards/README.md, Documents': (
        "the frame index's row for member-build-assess gives its task with the restored clause and 38,344 bytes to "
        "adopt it alone (bf21b9af7, T-009 row 12y); the statement names no frame's task and none of these figures; "
        'read, and the statement holds',
        None),
    'standards/frames/FRAME_INPUTS.json': (
        "the manifest was regenerated after frame member-build-assess's task was repaired (bf21b9af7, T-009 row 12y):"
        " that frame's task, page size and digest (5,143 bytes) and adopt-alone size (38,344 bytes), and the frame "
        "index's section digest, differ; the limits it records, 20000 and 44000 bytes, and the 14 routes common to "
        'every frame, the figures the statement names, are unchanged; read, and the statement holds',
        None),
    'manager stdo_toolchain': (
        'the manager of rc.28 with only its version moved (`git diff 66f69ec16 <freeze> -- '
        'specification_methodology/v2` holds the two version lines alone); the version line names 3.3.0rc29 and the '
        'locus the manager assets of 3.3.0-rc.29; restated',
        {
            'semantic_comparison': 'The manager source differs from 3.1.0-rc.3 in the two version lines (3.1.0rc3 to '
                                   '3.3.0rc29), in what `stdo verify` accepts and prints, in the new `stdo '
                                   'check-references`, `stdo record-names` and `stdo retarget`, in how a `urn:` '
                                   '`$schema` is resolved, in what `stdo status --verify` prints, in its help, and in'
                                   ' where `stdo bootstrap` takes the block it writes between its markers into a '
                                   "Product's AGENTS.md and CLAUDE.md. The 3.1.0-rc.3 manager wrote its constant "
                                   'BOOTSTRAP_TEXT for every Product. This manager verifies the installed basis that '
                                   "the Product Definition pins against the definition's manifest digest and writes "
                                   "the marked block of that basis's setup templates, templates/AGENTS_TEMPLATE.md "
                                   'and templates/CLAUDE_TEMPLATE.md. For a verified basis whose setup templates '
                                   'carry no marker, the releases before 2.4.3-rc.2, it writes '
                                   'FALLBACK_BOOTSTRAP_TEXT, byte-identical to the 3.1.0-rc.3 BOOTSTRAP_TEXT. It '
                                   'refuses a basis that is not installed or does not verify, saying to run `stdo '
                                   'sync --definition <definition>` first, the form the manager requires, and setup '
                                   'templates with malformed markers or two different blocks; its result adds the '
                                   "block's source, basis and digest. A Product pinned to 3.1.0-rc.3 whose files "
                                   "carry that release's block is left unchanged: the dry run and the run report "
                                   '"unchanged", and the files keep their bytes and modification times '
                                   "(bootstrap/older-*). A Product that pins this cut receives this cut's block, with"
                                   ' the entrypoint item of [standards/templates/AGENTS_TEMPLATE.md, STDO Bootstrap] '
                                   "and [standards/templates/CLAUDE_TEMPLATE.md, STDO Bootstrap]: a new Product's "
                                   'files equal the templates byte for byte (bootstrap/new-*), and the older Product '
                                   're-pinned to this cut reports "updated" and then holds its owner paragraph and '
                                   "this cut's block (bootstrap/adopt-*). `stdo verify` accepts the release URI "
                                   '`stdo://releases/<cut>/`, as `stdo resolve` does, beside the cut name and reports'
                                   ' the same result for both (repairs/verify-*); it refuses a URI that names a '
                                   'member, a query or a fragment, and a Product Definition basis URI with a query or'
                                   ' fragment is now refused, where the 3.1.0-rc.3 manager accepted it. The manager '
                                   'tests add six block tests and one verify-by-URI test to test_toolchain and three '
                                   'older-pin tests to test_repository_dogfood, which install the real 3.1.0-rc.3 '
                                   'cut; the older-pin test fails against a manager that writes one fixed block. The '
                                   'dogfood test still expects "updated" for the manager source project\'s own '
                                   'AGENTS.md and CLAUDE.md, which carry the 3.1.0 block while that project pins '
                                   'v2.5.0-rc.4, whose block differs in the item that binds the outcome, basis and '
                                   "work grant: a Product on such a 2.4 or 2.5 basis receives its release's earlier "
                                   'block where the 3.1.0 manager wrote the 3.1.0 block. `stdo check-references` is '
                                   'new (src/stdo_toolchain/reference_binding.py): it reports each breach of '
                                   "SPEC_METHOD, Reference binding in one Product's authored pages, with `--json`, "
                                   '`--cited` and optional paths, as a predicate that exits 1 on a breach where the '
                                   'definition records the adoption at `constitution.stdo.adopted` and as a measure '
                                   'that exits 0 otherwise, as PRODUCT_DEFINITION, Reference check states '
                                   '(bootstrap/adopt-check-references-*). It resolves a heading citation in either '
                                   'form, a page of the Product by a relative Markdown link with a fragment and a '
                                   'standard of the method in plain words, which names the standard of the basis and '
                                   "binds the longest heading its words carry, against the cited page's headings, "
                                   "each heading's aliases (an anchor element alone on the line directly after it) "
                                   'and its declared ids, and reports one that resolves to nothing as a dead '
                                   'citation, as it reports a link or image to a page, to a file of any other kind or'
                                   ' to a folder that does not exist, its query no part of the path and the fragment '
                                   'of a file that is no Markdown or HTML page not checked, a path that opens with '
                                   '`/`, a token shaped like a declared id that no page of the Product and no '
                                   "standard of the basis declares, and a standard's name in small or mixed letters, "
                                   "with its underscore, before a heading's words; where a cited heading moved it "
                                   "says where it is now, and its messages name the basis's heading map where the "
                                   'basis ships one. It reports a direction word that points at a place, a lettered '
                                   'step, a lettered label that "of" places by a page, section or member, a thing '
                                   'named by its place in a declared list, an ordinal and exact release versions, in '
                                   'two classes: a breach, decided from form alone, fails a predicate (a dead '
                                   'citation, a double declaration, a numbered heading or anchor, the first of '
                                   "same-word headings' anchor among them, a version in a name, the method's release "
                                   'or a value the basis or a binding place holds copied elsewhere, a section number '
                                   "beside a member the basis lists, a path with a line, an index in a definition's "
                                   'JSON Pointer), and a note rests on reading prose (an ordinal or direction, a '
                                   'number beside no listed member, a line range in prose, a version or short '
                                   'hexadecimal token that copies no binding, an unlinked citation): the report lists'
                                   ' and counts notes apart, each message says what to write where it is a real '
                                   'citation, and a note never changes the exit status. It reads a code span or '
                                   'fenced block as holding no position, while a heading, anchor, alias, id or row '
                                   'inside a fenced block, a code span or an HTML comment declares nothing. A '
                                   "generated region, which the check does not read, is the frame generator's marked "
                                   "region in its standards README beside the generator's inputs or the bootstrap "
                                   'block in a declared target, each marker alone on its line, one pair; a marker '
                                   'line anywhere else is read as text. An anchor line after the alias line and an id'
                                   " that is a heading's anchor make the report invalid. `--cited` lists every "
                                   'citation of a page, another file or a folder, a heading under any of its names, '
                                   "or an id where the check reads it as one, in a Markdown page's prose, and of a "
                                   'target that does not exist each dead citation of it the check reads, refusing one'
                                   ' that nothing the check reads names, and on an invalid page names why, says the '
                                   "listing is incomplete and exits 2; a predicate whose pages cite the method's "
                                   'standards in plain words is invalid on a store that does not hold the basis; a '
                                   'design page that declares a superseded status is a superseded record, in which no'
                                   ' exact value or dead citation is reported; a licence its package manifest '
                                   'declares is third-party text, and the one page that declares `Kind: release note`'
                                   " is the release's record. Under a predicate the check requires the names record "
                                   'current: `stdo record-names --definition <definition> --write` writes it beside '
                                   "the definition from the headings, aliases and ids of the Product's pages and the "
                                   "names of the basis's standards its plain citations bind; a name the record lists "
                                   'that no page holds any more, or an id no page whose names it keeps declares, is '
                                   'reported while something outside a record cites it, and leaves the record at the '
                                   'next `record-names --write`, listed, where nothing does, or by `--drop`; a page '
                                   'no declared surface reads keeps its entry until `stdo retarget` or `--drop`; the '
                                   'check names `record-names` where the record is missing or stale, and, for one '
                                   'removed by mistake, writing its line back. An id that leaves the record is listed'
                                   ' as withdrawn: a declaration of a withdrawn id is a double declaration whose '
                                   'remedy is a new id, `record-names` exits 1 while one is declared again, a '
                                   'citation of it is dead and names no command, and `record-names --restore <id>` '
                                   'takes one back. A names record cut short, not parseable or of another shape is '
                                   'refused by `record-names --write`, exit 2, and makes the check invalid, each '
                                   'naming its restore from version control; only `record-names --write '
                                   '--rebuild-without-withdrawn` writes over it, listing the ids it forgets. `stdo '
                                   'retarget --definition <definition> OLD [NEW] [--write]` '
                                   '(src/stdo_toolchain/retarget.py) rewrites every citation the check reads of a '
                                   'moved page, file, folder, heading or id, and of a name a heading inside a moved '
                                   'section makes where the page it went to holds the name, and re-bases the relative'
                                   ' links of a moved page or section, found by the move whether or not anything '
                                   'cites it, so each names from the new place what it named from the old, a moved '
                                   "section's link to its old page naming the old page save one to the moved heading "
                                   'or a name the section carried, leaving as written, and listing as kept, one whose'
                                   ' target is gone from the old place and resolves from the new, but for a gone page'
                                   ' the names record never listed, rewriting only the path of each and its fragment '
                                   'where it names a moved heading, a query, title, angle brackets, escapes and '
                                   'percent-encoding kept as written, moves a page the definition declares or locates'
                                   ' with the fields that name it, rewrites the path alone of a citation of such a '
                                   'page whose new page lacks a fragment the names record lists under the old, and '
                                   'lists what it could not change, reading each rewrite back before it writes and '
                                   'keeping a page in the names record while a mention in a form the check does not '
                                   'read names it; of the names record it changes only the entries of the pages a '
                                   'move names, each name the move carried leaving the old page and each page it went'
                                   ' to recorded as it stands, withdraws and restores no id, lists each change, and '
                                   'leaves as it is a record not as `record-names` writes it. It renames no anchor: '
                                   "in a heading's words, which its anchor is made from, a link's label is kept as "
                                   'written and listed as kept, its destination still rewritten, and a path written '
                                   'there as text is listed as not changed, with the alias that keeps the anchor; its'
                                   ' dry run lists what its write does, both read from one plan made before anything '
                                   "is written; the check's message at such a citation names no command and first "
                                   "gives the alias that keeps the heading's anchor, then the correction by hand, and"
                                   " a label that opens with the cited page's name is part of its citation, no "
                                   'mention; each place it keeps or does not change carries its rule. Each remedy the'
                                   ' check prints, applied as written, turns no live citation dead and leaves the '
                                   'citation it stands at live, or says it cannot; an address a remedy proposes is '
                                   'checked before it is printed, and where it would make two elements answer to one '
                                   "address, move one or give a heading an earlier heading's words, the message gives"
                                   ' the correction by hand and names the collision. `stdo retarget --write` and '
                                   '`record-names --write` write each file whole or not at all '
                                   '(src/stdo_toolchain/util.py, write_whole), `retarget` writing the names record '
                                   'after every page; where a write fails, `retarget` restores each file it replaced '
                                   'and exits 2, listing each file restored, left rewritten or not written. Each '
                                   'destination the check reads is resolved, reported or listed with its reason: a '
                                   'destination with a scheme or a host is listed as not checked, and a path or '
                                   "fragment that is, whole, a template's placeholder as not resolved. An error "
                                   "inside `check-references`, `record-names` or `retarget` that is not the manager's"
                                   ' own is reported as a defect of the manager and exits 2. A `urn:` `$schema` is '
                                   "the schema's identity: the manager resolves it to the definition schema of the "
                                   'basis the definition binds (schema_locator) when it validates a definition, '
                                   'composes definitions and plans a cohort update, and refuses a basis whose schema '
                                   'carries another `$id`; `stdo adopt` and cohort update replace a `stdo:` locator '
                                   'with the `urn:` identity of the definition schema the target ships, where it has '
                                   'one, and leave a `urn:` identity as it is. `stdo status --verify` prints the '
                                   'basis and a summary of its standards, their count, member-set digest and roots, '
                                   "and `--members` adds each standard's path and digest (definition_status); `stdo "
                                   "verify` prints the cut's identity, validity and standards summary, and "
                                   "`--manifest` the whole installed manifest. The help names the installed cut's "
                                   'entry page and its guide, says that SPEC_METHOD, Citing and checking states how a'
                                   " Product's pages cite places and what to run, and gives the command a Product "
                                   'runs before a rename or move, `stdo check-references --definition <definition> '
                                   '--cited <target>`, and those it runs after editing pages, `stdo record-names '
                                   '--definition <definition> --write`, then `stdo check-references --definition '
                                   '<definition>`, each in the form the manager requires. The tests add '
                                   'test_reference_binding and test_getting_started and tests in test_cohort_update '
                                   'and test_composition, and the calculus and traversal tests read a fixture store '
                                   'built from the v2.4.3-rc.3 tag (installed_rc3.py). Every other behaviour is '
                                   "conserved under the new version. Every reader of the check takes a page's "
                                   "Markdown structure from one CommonMark parser, markdown-it-py's CommonMark preset"
                                   ' (src/stdo_toolchain/commonmark.py), on which the manager depends '
                                   '(markdown-it-py>=4.3,<5); the offline runtime bundles markdown-it-py 4.3.0 and '
                                   "mdurl 0.1.2. The wheel's 16 package files equal the committed source, the runtime"
                                   ' conserves the 20 third-party wheels, and the constraints are byte-identical.',
            'successor_locus': 'specification_methodology/v2 at the freeze of this cut, '
                               'src/stdo_toolchain/product_definition.py, install_bootstrap and '
                               '_basis_bootstrap_section, and src/stdo_toolchain/constants.py, BOOTSTRAP_TEMPLATES '
                               'and FALLBACK_BOOTSTRAP_TEXT, src/stdo_toolchain/cli.py, verify, status, '
                               'check-references, record-names and retarget, product_definition.py, basis_cut, '
                               'schema_locator and definition_status, src/stdo_toolchain/reference_binding.py, '
                               'src/stdo_toolchain/commonmark.py, src/stdo_toolchain/retarget.py and '
                               'src/stdo_toolchain/util.py, write_whole; the manager assets of 3.3.0-rc.29',
        }),
}
for _key, (_why, _new) in RC29.items():
    _before = RESTATED.get(_key, (None, None))
    RESTATED[_key] = ((_before[0] + '; ' if _before[0] else '') + 'rc.29: ' + _why,
                      _new if _new is not None else _before[1])

# rc.30: the claims read again for rc.30 (rc.30-work/make_rc30_block.py writes this block from rc.29's record with
# named replacements or whole statements): the repair's corrections after the review of rc.29 (A2) and
# step7b/byte_claims.py, the manager for its version and its constraints sentence, the claims whose cited-element
# sentence the Executive restated on 10 December, and the release note's Corrected method after the A1 repair.
# A value of None keeps the statement the claim already has.
RC30 = {
    'plugins/spec/references/GETTING_STARTED.md, Get Ready To Work': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (its heading loses its number); '
        'restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor section holds its heading alone, which loses its number. A new '
                                   'subsection, Prerequisites, follows it (cold 10): the manager and the New Project '
                                   "recipe need one CPython, the version the release note's Distribution names, the "
                                   'one place that states it; it says how to get that interpreter on macOS and on '
                                   'Linux, that the system `/usr/bin/python3` of macOS does not run the manager, and '
                                   'to set `STDO_PYTHON` to it and check its version; where no such interpreter is on'
                                   ' the path, the block stops before anything else runs, with a message that names '
                                   'the interpreter and where to get it. The predecessor named `python3.13` in the '
                                   'recipe and said nowhere how to get it.',
            'successor_locus': 'plugins/spec/references/GETTING_STARTED.md, Prerequisites',
        }),
    'plugins/spec/references/GETTING_STARTED.md, Install Current Host Bindings': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor directs the reader to obtain an independently selected Skills '
                                   'distribution and its pinned Purpose Context Product. The successor keeps that '
                                   'route and requires that the Skills distribution bind the selected cut. It adds '
                                   'that, for an install that New Project made, the manager the Skills installer '
                                   'binds is the launcher New Project writes, `"$STDO_LAUNCHER"`, which fixes the '
                                   'store. The historical combined `setup.py` and formal-support routes that the '
                                   'section says are not this installer are those of the historical archive the '
                                   'release note names, `specification_methodology/v3.0.5-rc.1` under its '
                                   'Distribution, where the predecessor named the 3.0.5-rc.1 archive; they are the '
                                   "same routes. 25 of the section's 30 predecessor lines are byte-identical in the "
                                   'successor, in the same order; the other 5 are the four lines that now require the'
                                   ' Skills distribution to bind the selected cut and the line that names the '
                                   'historical archive.',
            'successor_locus': 'GETTING_STARTED.md, Install Current Host Bindings',
        }),
    'plugins/spec/references/GETTING_STARTED.md, Use The Selected Native Skills': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': "The predecessor's shell health check reads `stdo status --definition ... "
                                   '--verify`. The successor gives `stdo status --definition "$STDO_DEFINITION" '
                                   '--verify`, with the variable that Existing STDO-Governed Project sets in place of'
                                   ' the elided argument, so the command runs as written. The other changes name '
                                   'places: the plugin\'s exact URI is substituted "in this section\'s commands", where'
                                   ' the predecessor wrote "below"; the commands run "in a shell where `stdo` reaches'
                                   ' the store that holds it, as New Project shows", which states the premise `stdo '
                                   'resolve` has in both, a manager that reaches the store holding the cut, and '
                                   "points to New Project's block that reaches the install; and Codex discovery "
                                   'bindings come from the independent Skills installer of Install Current Host '
                                   'Bindings, where the predecessor wrote "above". The commands, what they resolve '
                                   'and check, and what the section requires, permits and prohibits are unchanged; 34'
                                   " of the section's 37 predecessor lines are byte-identical in the successor, in "
                                   'the same order, the other 3 being the lines these changes rewrite.',
            'successor_locus': 'GETTING_STARTED.md, Use The Selected Native Skills',
        }),
    'plugins/spec/references/GETTING_STARTED.md, Read The Installed Documentation': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor routes optional visual documentation through Representation Tools'
                                   " via the Skills installer's visual option. The successor supplies the "
                                   '`stdo-project` route only where an independently selected Skills distribution '
                                   'binds the selected cut, as Install Current Host Bindings states. The successor '
                                   "resolves the reading page at the installed cut's address, "
                                   '`stdo://releases/v$STDO_VERSION/standards/documentation/index.html`, where the '
                                   'predecessor named `v3.1.0-rc.3`, in a shell that reaches the install as New '
                                   "Project shows, the premise `stdo resolve` has in both, which New Project's block "
                                   'that reaches the install meets. The immutable release that keeps the large '
                                   'generated explorers, ABI example, combined runtime and proof reader is the '
                                   "historical release the release note's Distribution names, "
                                   '`specification_methodology/v3.0.5-rc.1`, where the predecessor named 3.0.5-rc.1. '
                                   "16 of the section's 21 predecessor lines are byte-identical in the successor, in "
                                   'the same order; the other 5 are the lines these changes rewrite.',
            'successor_locus': 'GETTING_STARTED.md, Read The Installed Documentation',
        }),
    'plugins/spec/references/GETTING_STARTED.md, Owning References': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the clause opens with a small letter '
        'in both); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor describes `frames/` as verbatim frames that copy the owning '
                                   'sections one task needs. The successor describes frame declarations that route to'
                                   ' those sections and copy none, indexed by the standards README, Reference frames,'
                                   ' which states adoption. The clause "a frame owns no determination" is kept.',
            'successor_locus': 'GETTING_STARTED.md, Owning References',
        }),
    'plugins/spec/references/PRODUCT_BASIS.md, Procedure': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the prohibitions are wrapped anew); '
        'restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The step that verifies the selected definition read-only verified it with `stdo '
                                   'status --verify`. It now uses the compact source reader and requires `"status": '
                                   '"checked"`, returned only when the same definition path and identity, basis URI '
                                   'and manifest SHA-256 match with `installed: true`, `valid: true` and no failures.'
                                   " 30 of the section's 36 predecessor lines are byte-identical in the successor, in"
                                   " the same order; the other 6 are that step's opening line, its command and the "
                                   'four lines of its requirement, which hold the prohibitions on sync, adoption, '
                                   'installation, fallback to mutable source and selecting a nearby Product.',
            'successor_locus': 'PRODUCT_BASIS.md, Procedure, the step that verifies the selected definition read-only',
        }),
    'plugins/spec/skills/stdo-work/SKILL.md, Return': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor Return lists the exact candidate or checkpoint, changed paths, '
                                   'affected authority, the execution-contract admission, proof, non-changes, '
                                   'residuals and the closed or withheld work result. The successor also returns the '
                                   "candidate's authors, adopted contributions included, as ACTIVATION, Transition "
                                   'evidence asks ([standards/ACTIVATION.md, Transition evidence]). 6 of the '
                                   "section's 7 predecessor lines are byte-identical in the successor, in the same "
                                   'order; the other is the line that now adds the authors.',
            'successor_locus': 'stdo-work SKILL.md, Return',
        }),
    'standards/ACTIVATION.md, Context construction under an envelope': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': "Subheadings are inserted, and two passages change. 161 of the section's 209 "
                                   'predecessor lines are byte-identical in the successor, in the same order; the '
                                   'other 48 hold those two passages and changes of form that name the same places: '
                                   'the heading loses its number; the four construction steps gain the labels '
                                   'Closure, Projection, Fit and Declared inputs, and a step cited by its number '
                                   '("step 2", "step 3") is cited by its label ("the Projection step", "the Fit '
                                   'step"); "Acquisition above" is a link to Acquisition; and a citation by section '
                                   "sign or numbered anchor is the cited section's name. The fit step of Construction"
                                   ' steps, which tests fit against the boundary, keeps every predecessor obligation '
                                   'and adds three: the measurement, the capacity and the comparison recorded before '
                                   'the read go on the durable result and evidence surface the admitted contract '
                                   'names; output read to locate material, such as a heading listing or a search '
                                   'result, counts toward the measured boundary at the bytes returned unless that '
                                   'boundary excludes it; and a result that states a fit claim for a measured '
                                   "boundary states the step's fit judgment beside it. Acquisition keeps every "
                                   'predecessor rule and adds the extent of an owning section, from its heading to '
                                   'the next heading at its own level or shallower, a line inside a fenced code block'
                                   ' never being a heading, and gives the call, from the installed release root that '
                                   "`stdo status --verify` reports, of the plugin's reader "
                                   '`plugins/spec/scripts/read_basis.py read`, which applies it to one named heading,'
                                   " lists a member's headings with `--list-headings`, and refuses a basis that fails"
                                   ' verification; where the named basis fails verification, the actor may read the '
                                   'members installed under its URI only to word the refusal, and they do not become '
                                   'the basis. The subheadings add anchors that frame declarations route to.',
            'successor_locus': 'ACTIVATION.md, Context construction under an envelope: Construction steps, the fit '
                               'step, and Acquisition',
        }),
    'standards/ACTIVATION.md, Totality and refinement': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests; restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'Subheadings are inserted: Hard stops and Reconfiguration. The heading loses its '
                                   'number, and eight lines change the form of a citation: a section sign or numbered'
                                   " anchor is the cited section's name, naming the same section. 37 of the section's"
                                   ' 46 predecessor lines are byte-identical in the successor, in the same order, so '
                                   'what the section requires, permits and prohibits is unchanged. The subheadings '
                                   'add anchors that frame declarations route to.',
            'successor_locus': 'ACTIVATION.md, Totality and refinement',
        }),
    'standards/ACTIVATION.md, Transition evidence': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (both passages hold a citation whose '
        'form changed); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor list of what a reviewable transition identifies is kept and gains'
                                   " the candidate's authors, adopted contributions included, under the authorship "
                                   'rule of EVALUATION, Independent assessment, so that whoever assigns an '
                                   'independent assessment can tell who authored the candidate. "Where an assessor '
                                   "was activated, the assessor's recommended disposition, with the decision owner's "
                                   'disposition beside it" becomes "any assessor\'s recommended disposition, with the '
                                   'decision owner\'s beside it", with the same meaning. 12 of the section\'s 20 '
                                   'predecessor lines are byte-identical in the successor, in the same order; the '
                                   'other 8 are the seven lines that hold that list, its "(§3)" now naming Step '
                                   'results and disposition, and the line whose "(§6)" now names Cost and '
                                   'proportionality.',
            'successor_locus': 'ACTIVATION.md, Transition evidence',
        }),
    'standards/EVALUATION.md, Independent assessment': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The protocol keeps the predecessor requirement that the assessor records its '
                                   'expectations from the governing source before opening the candidate, and names '
                                   'where: on the durable result and evidence surface of its admitted contract '
                                   '(ACTIVATION, Admission), so that the record and its order are available to a '
                                   'consumer of the assessment. The citation "instance premise (c) of '
                                   '[Claims](#claims) Foundation to law", whose link names the Claims section and not'
                                   ' the family section that writes the premise, now names that section, EVALUATION, '
                                   'Foundation to law: claims, evidence, assessment and acceptance, and gives the '
                                   "premise's text, that a constructing actor may be probabilistic or otherwise "
                                   "fallible: the same premise. 61 of the section's 72 predecessor lines are "
                                   'byte-identical in the successor, in the same order. The other 11 hold these two '
                                   'changes and changes of form that name the same places: the heading loses its '
                                   "number, six citations by section sign or numbered anchor are the cited section's "
                                   'name, and "the evidence conditions above" is "the evidence conditions".',
            'successor_locus': 'EVALUATION.md, Independent assessment, Protocol',
        }),
    'standards/FOUNDATIONS.md, Results': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests; restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': "Subheadings are inserted. 151 of the section's 207 predecessor lines are "
                                   'byte-identical in the successor, in the same order; the other 56 change form and '
                                   'name the same places: the family table gains an Id column with the ids rows.py '
                                   'assigned, F3-R1 to F3-R18, and its Pillar numbers are Pillar ids (PL-3); a row '
                                   'cited by its place ("the first row", "the fifth row", "the seventh", "Row 1" to '
                                   '"Row 18", "row 11", "the next row") is cited by its id, and "the sixth row" of '
                                   "PRODUCT_DEFINITION's family table by F12-R6; a numbered item of another member "
                                   '("47", "50") is cited by its id (J47, J50); citations drop their section signs '
                                   'and numbered anchors and name the same sections, and a link to a heading with an '
                                   'id gives the id (UP-018); "rule 4" of SPEC_METHOD\'s build-tenant binding is its '
                                   'item Conformance evidence; and "the third item of the rule that nothing raises '
                                   'standing" is that rule "in its item on an evaluation that was not performed". So '
                                   'what the section requires, permits and prohibits is unchanged. The subheadings '
                                   'add anchors that frame declarations route to.',
            'successor_locus': 'FOUNDATIONS.md, Results',
        }),
    'standards/GLOSSARY.md, Labels with several senses': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': "15 of the section's 36 predecessor lines are byte-identical in the successor, in "
                                   'the same order; the other 21 are the heading, which loses its number, the two '
                                   'lines whose "below" and "§1" now name this section\'s table and the Index '
                                   'contract, and 18 rows whose citation by section sign or numbered anchor is the '
                                   'cited section\'s name. Two rows add senses of "adoption": an actor\'s selection of '
                                   'a frame for one piece of work, distinct from Product adoption, owned by the '
                                   'README, Reference frames; and a contribution adopted into a realised subject, '
                                   'which is authorship of it, owned by EVALUATION, Independent assessment '
                                   '([standards/EVALUATION.md, Independent assessment]). An unqualified "adoption" in'
                                   ' a frame context now reads in the first sense.',
            'successor_locus': 'GLOSSARY.md, Labels with several senses',
        }),
    'standards/README.md, STDO V3': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': "The predecessor page is titled STDO V3, the method's name with its major version."
                                   " The successor page is titled README, its member's name, which carries no version"
                                   " (F10 of the cold review of 3.3.0-rc.8), so the title's anchor changes from "
                                   '`stdo-v3` to `readme`; no page of the payload, Purpose Context, STDO Skills or '
                                   'Builder links to `#stdo-v3`, and an alias would carry the version. 8 of the '
                                   "section's 9 predecessor lines are byte-identical in the successor, in the same "
                                   'order; the other is the title.',
            'successor_locus': 'standards/README.md, README',
        }),
    'standards/README.md, Routes': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The route "acquire what a task needs" becomes "adopt frames and acquire what a '
                                   'task needs", pointing to Reference frames and the frame index before ACTIVATION, '
                                   'Context construction under an envelope. Verbatim frames are no longer named as '
                                   'current derived surfaces; the a_c constraint surface still is. The row that opens'
                                   ' "| select ordinary SDLC QA" moves from eighth to first in the table and is '
                                   'byte-identical.',
            'successor_locus': 'README.md, Routes',
        }),
    'standards/SDLC_DEFAULTS.md, Work reference, context and continuation': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests; restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'Subheadings are inserted: Recording before return and Resuming work. Four lines '
                                   'change the form of a citation: a numbered anchor is the anchor of the same '
                                   "heading without its number, and `ACTIVATION §2` is the section's name. 37 of the "
                                   "section's 41 predecessor lines are byte-identical in the successor, in the same "
                                   'order, so what the section requires, permits and prohibits is unchanged. The '
                                   'subheadings add anchors that frame declarations route to.',
            'successor_locus': 'SDLC_DEFAULTS.md, Work reference, context and continuation; Recording before return; '
                               'Resuming work',
        }),
    'standards/SDLC_DEFAULTS.md, Verification and stopping': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The section gains one obligation of the default flow (cold 1): before renaming, '
                                   'moving or removing a page, heading or id that a page cites, list its citers with '
                                   '`stdo check-references --definition <definition> --cited`; a renamed heading '
                                   'keeps its earlier anchor as an alias on the line directly after it, so no citer '
                                   'changes, and `stdo retarget` rewrites the citers of a moved or renamed page; '
                                   'after editing pages and before closing the work, run `stdo record-names '
                                   '--definition <definition> --write`, then `stdo check-references --definition '
                                   '<definition>`, repair each breach and read each note once, each command in the '
                                   'form the manager requires, since both require `--definition`; its source is '
                                   'SPEC_METHOD, Citing and checking. The predecessor section had no such obligation.'
                                   ' 40 of its 43 predecessor lines are byte-identical in the successor, in the same '
                                   'order; the other 3 cite by a numbered anchor (`#3-independent-assessment` twice, '
                                   '`#7-closed-result-and-reuse`), now the anchor of the same heading without its '
                                   'number, one of them naming EVALUATION, Independent assessment where it wrote '
                                   '`EVALUATION §3`.',
            'successor_locus': 'standards/SDLC_DEFAULTS.md, Verification and stopping; SPEC_METHOD, Citing and '
                               'checking',
        }),
    'standards/templates/AGENTS_TEMPLATE.md, STDO Bootstrap': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The bootstrap block\'s entrypoint item read "Load the Product Definition\'s '
                                   'declared bootstrap entrypoint, then exact owning standards as needed." It now '
                                   'continues: "when your packet names the frame to adopt on an exact basis its '
                                   'assigning authority verified, adopt that frame instead of the entrypoint, unless '
                                   'the procedure that governs your work requires the entrypoint, as SPEC_METHOD, '
                                   'Procedures does when bootstrapping a project or repricing a requirement surface."'
                                   " The block also gains an eighth item: after an edit to the Product's pages, run "
                                   '`stdo record-names --definition <definition> --write`, then `stdo '
                                   'check-references --definition <definition>`, and commit when the check reports no'
                                   " breach. 18 of the block's 19 predecessor lines are byte-identical in the "
                                   'successor, in the same order; the other is the entrypoint item. An actor without '
                                   'such a packet loads the entrypoint as before, and so does an actor whose '
                                   'governing procedure requires it: SPEC_METHOD, Procedures, unchanged, requires the'
                                   ' declared entrypoint when bootstrapping a project or repricing a requirement '
                                   'surface. Otherwise an actor whose packet names its frame on a verified basis '
                                   'adopts that frame, and the items before it, which resolve the definition, take '
                                   'its basis and verify the installed release, still bind the exact basis, as the '
                                   'README common parts state. `stdo bootstrap` writes this block into the AGENTS.md '
                                   'and CLAUDE.md of a Product that pins this cut; a Product on an earlier basis '
                                   "keeps that release's block ([manager stdo_toolchain]).",
            'successor_locus': 'standards/templates/AGENTS_TEMPLATE.md, STDO Bootstrap, the item that loads the '
                               'bootstrap entrypoint',
        }),
    'standards/templates/CLAUDE_TEMPLATE.md, STDO Bootstrap': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The bootstrap block\'s entrypoint item read "Load the Product Definition\'s '
                                   'declared bootstrap entrypoint, then exact owning standards as needed." It now '
                                   'continues: "when your packet names the frame to adopt on an exact basis its '
                                   'assigning authority verified, adopt that frame instead of the entrypoint, unless '
                                   'the procedure that governs your work requires the entrypoint, as SPEC_METHOD, '
                                   'Procedures does when bootstrapping a project or repricing a requirement surface."'
                                   " The block also gains an eighth item: after an edit to the Product's pages, run "
                                   '`stdo record-names --definition <definition> --write`, then `stdo '
                                   'check-references --definition <definition>`, and commit when the check reports no'
                                   " breach. 18 of the block's 19 predecessor lines are byte-identical in the "
                                   'successor, in the same order; the other is the entrypoint item. An actor without '
                                   'such a packet loads the entrypoint as before, and so does an actor whose '
                                   'governing procedure requires it: SPEC_METHOD, Procedures, unchanged, requires the'
                                   ' declared entrypoint when bootstrapping a project or repricing a requirement '
                                   'surface. Otherwise an actor whose packet names its frame on a verified basis '
                                   'adopts that frame, and the items before it, which resolve the definition, take '
                                   'its basis and verify the installed release, still bind the exact basis, as the '
                                   'README common parts state. `stdo bootstrap` writes this block into the AGENTS.md '
                                   'and CLAUDE.md of a Product that pins this cut; a Product on an earlier basis '
                                   "keeps that release's block ([manager stdo_toolchain]).",
            'successor_locus': 'standards/templates/CLAUDE_TEMPLATE.md, STDO Bootstrap, the item that loads the '
                               'bootstrap entrypoint',
        }),
    'byte-equal members under standards/templates': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the group holds 12 members); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'Each of the 12 members is byte-identical, so its owning text requires, permits '
                                   'and prohibits the same. The two ADR templates (common and variant) are no longer '
                                   'byte-identical: their Notes sections are claims of their own (repair proposals). '
                                   'Where a predecessor frame copied one of these sections and the successor '
                                   'declaration routes to it, that consumer change is dispositioned in the frame '
                                   'claims.',
            'successor_locus': 'the same paths under standards/templates',
        }),
    'manager stdo_toolchain': (
        'the manager of rc.29 with only its version moved (`git diff 30435b966 <freeze> -- '
        'specification_methodology/v2` holds the two version lines alone); the version line names 3.3.0rc30 and the '
        'locus the manager assets of 3.3.0-rc.30; and the review of rc.29 (A2) and byte_claims.py: the statement says'
        ' bytes are identical where they differ; restated to say what the bytes hold, in the form byte_claims.py '
        "tests (the constraints file adds two lines to the predecessor's); restated, the sentence replaced after the "
        'version moved',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The manager source differs from 3.1.0-rc.3 in the two version lines (3.1.0rc3 to '
                                   '3.3.0rc30), in what `stdo verify` accepts and prints, in the new `stdo '
                                   'check-references`, `stdo record-names` and `stdo retarget`, in how a `urn:` '
                                   '`$schema` is resolved, in what `stdo status --verify` prints, in its help, and in'
                                   ' where `stdo bootstrap` takes the block it writes between its markers into a '
                                   "Product's AGENTS.md and CLAUDE.md. The 3.1.0-rc.3 manager wrote its constant "
                                   'BOOTSTRAP_TEXT for every Product. This manager verifies the installed basis that '
                                   "the Product Definition pins against the definition's manifest digest and writes "
                                   "the marked block of that basis's setup templates, templates/AGENTS_TEMPLATE.md "
                                   'and templates/CLAUDE_TEMPLATE.md. For a verified basis whose setup templates '
                                   'carry no marker, the releases before 2.4.3-rc.2, it writes '
                                   'FALLBACK_BOOTSTRAP_TEXT, byte-identical to the 3.1.0-rc.3 BOOTSTRAP_TEXT. It '
                                   'refuses a basis that is not installed or does not verify, saying to run `stdo '
                                   'sync --definition <definition>` first, the form the manager requires, and setup '
                                   'templates with malformed markers or two different blocks; its result adds the '
                                   "block's source, basis and digest. A Product pinned to 3.1.0-rc.3 whose files "
                                   "carry that release's block is left unchanged: the dry run and the run report "
                                   '"unchanged", and the files keep their bytes and modification times '
                                   "(bootstrap/older-*). A Product that pins this cut receives this cut's block, with"
                                   ' the entrypoint item of [standards/templates/AGENTS_TEMPLATE.md, STDO Bootstrap] '
                                   "and [standards/templates/CLAUDE_TEMPLATE.md, STDO Bootstrap]: a new Product's "
                                   'files equal the templates byte for byte (bootstrap/new-*), and the older Product '
                                   're-pinned to this cut reports "updated" and then holds its owner paragraph and '
                                   "this cut's block (bootstrap/adopt-*). `stdo verify` accepts the release URI "
                                   '`stdo://releases/<cut>/`, as `stdo resolve` does, beside the cut name and reports'
                                   ' the same result for both (repairs/verify-*); it refuses a URI that names a '
                                   'member, a query or a fragment, and a Product Definition basis URI with a query or'
                                   ' fragment is now refused, where the 3.1.0-rc.3 manager accepted it. The manager '
                                   'tests add six block tests and one verify-by-URI test to test_toolchain and three '
                                   'older-pin tests to test_repository_dogfood, which install the real 3.1.0-rc.3 '
                                   'cut; the older-pin test fails against a manager that writes one fixed block. The '
                                   'dogfood test still expects "updated" for the manager source project\'s own '
                                   'AGENTS.md and CLAUDE.md, which carry the 3.1.0 block while that project pins '
                                   'v2.5.0-rc.4, whose block differs in the item that binds the outcome, basis and '
                                   "work grant: a Product on such a 2.4 or 2.5 basis receives its release's earlier "
                                   'block where the 3.1.0 manager wrote the 3.1.0 block. `stdo check-references` is '
                                   'new (src/stdo_toolchain/reference_binding.py): it reports each breach of '
                                   "SPEC_METHOD, Reference binding in one Product's authored pages, with `--json`, "
                                   '`--cited` and optional paths, as a predicate that exits 1 on a breach where the '
                                   'definition records the adoption at `constitution.stdo.adopted` and as a measure '
                                   'that exits 0 otherwise, as PRODUCT_DEFINITION, Reference check states '
                                   '(bootstrap/adopt-check-references-*). It resolves a heading citation in either '
                                   'form, a page of the Product by a relative Markdown link with a fragment and a '
                                   'standard of the method in plain words, which names the standard of the basis and '
                                   "binds the longest heading its words carry, against the cited page's headings, "
                                   "each heading's aliases (an anchor element alone on the line directly after it) "
                                   'and its declared ids, and reports one that resolves to nothing as a dead '
                                   'citation, as it reports a link or image to a page, to a file of any other kind or'
                                   ' to a folder that does not exist, its query no part of the path and the fragment '
                                   'of a file that is no Markdown or HTML page not checked, a path that opens with '
                                   '`/`, a token shaped like a declared id that no page of the Product and no '
                                   "standard of the basis declares, and a standard's name in small or mixed letters, "
                                   "with its underscore, before a heading's words; where a cited heading moved it "
                                   "says where it is now, and its messages name the basis's heading map where the "
                                   'basis ships one. It reports a direction word that points at a place, a lettered '
                                   'step, a lettered label that "of" places by a page, section or member, a thing '
                                   'named by its place in a declared list, an ordinal and exact release versions, in '
                                   'two classes: a breach, decided from form alone, fails a predicate (a dead '
                                   'citation, a double declaration, a numbered heading or anchor, the first of '
                                   "same-word headings' anchor among them, a version in a name, the method's release "
                                   'or a value the basis or a binding place holds copied elsewhere, a section number '
                                   "beside a member the basis lists, a path with a line, an index in a definition's "
                                   'JSON Pointer), and a note rests on reading prose (an ordinal or direction, a '
                                   'number beside no listed member, a line range in prose, a version or short '
                                   'hexadecimal token that copies no binding, an unlinked citation): the report lists'
                                   ' and counts notes apart, each message says what to write where it is a real '
                                   'citation, and a note never changes the exit status. It reads a code span or '
                                   'fenced block as holding no position, while a heading, anchor, alias, id or row '
                                   'inside a fenced block, a code span or an HTML comment declares nothing. A '
                                   "generated region, which the check does not read, is the frame generator's marked "
                                   "region in its standards README beside the generator's inputs or the bootstrap "
                                   'block in a declared target, each marker alone on its line, one pair; a marker '
                                   'line anywhere else is read as text. An anchor line after the alias line and an id'
                                   " that is a heading's anchor make the report invalid. `--cited` lists every "
                                   'citation of a page, another file or a folder, a heading under any of its names, '
                                   "or an id where the check reads it as one, in a Markdown page's prose, and of a "
                                   'target that does not exist each dead citation of it the check reads, refusing one'
                                   ' that nothing the check reads names, and on an invalid page names why, says the '
                                   "listing is incomplete and exits 2; a predicate whose pages cite the method's "
                                   'standards in plain words is invalid on a store that does not hold the basis; a '
                                   'design page that declares a superseded status is a superseded record, in which no'
                                   ' exact value or dead citation is reported; a licence its package manifest '
                                   'declares is third-party text, and the one page that declares `Kind: release note`'
                                   " is the release's record. Under a predicate the check requires the names record "
                                   'current: `stdo record-names --definition <definition> --write` writes it beside '
                                   "the definition from the headings, aliases and ids of the Product's pages and the "
                                   "names of the basis's standards its plain citations bind; a name the record lists "
                                   'that no page holds any more, or an id no page whose names it keeps declares, is '
                                   'reported while something outside a record cites it, and leaves the record at the '
                                   'next `record-names --write`, listed, where nothing does, or by `--drop`; a page '
                                   'no declared surface reads keeps its entry until `stdo retarget` or `--drop`; the '
                                   'check names `record-names` where the record is missing or stale, and, for one '
                                   'removed by mistake, writing its line back. An id that leaves the record is listed'
                                   ' as withdrawn: a declaration of a withdrawn id is a double declaration whose '
                                   'remedy is a new id, `record-names` exits 1 while one is declared again, a '
                                   'citation of it is dead and names no command, and `record-names --restore <id>` '
                                   'takes one back. A names record cut short, not parseable or of another shape is '
                                   'refused by `record-names --write`, exit 2, and makes the check invalid, each '
                                   'naming its restore from version control; only `record-names --write '
                                   '--rebuild-without-withdrawn` writes over it, listing the ids it forgets. `stdo '
                                   'retarget --definition <definition> OLD [NEW] [--write]` '
                                   '(src/stdo_toolchain/retarget.py) rewrites every citation the check reads of a '
                                   'moved page, file, folder, heading or id, and of a name a heading inside a moved '
                                   'section makes where the page it went to holds the name, and re-bases the relative'
                                   ' links of a moved page or section, found by the move whether or not anything '
                                   'cites it, so each names from the new place what it named from the old, a moved '
                                   "section's link to its old page naming the old page save one to the moved heading "
                                   'or a name the section carried, leaving as written, and listing as kept, one whose'
                                   ' target is gone from the old place and resolves from the new, but for a gone page'
                                   ' the names record never listed, rewriting only the path of each and its fragment '
                                   'where it names a moved heading, a query, title, angle brackets, escapes and '
                                   'percent-encoding kept as written, moves a page the definition declares or locates'
                                   ' with the fields that name it, rewrites the path alone of a citation of such a '
                                   'page whose new page lacks a fragment the names record lists under the old, and '
                                   'lists what it could not change, reading each rewrite back before it writes and '
                                   'keeping a page in the names record while a mention in a form the check does not '
                                   'read names it; of the names record it changes only the entries of the pages a '
                                   'move names, each name the move carried leaving the old page and each page it went'
                                   ' to recorded as it stands, withdraws and restores no id, lists each change, and '
                                   'leaves as it is a record not as `record-names` writes it. It renames no anchor: '
                                   "in a heading's words, which its anchor is made from, a link's label is kept as "
                                   'written and listed as kept, its destination still rewritten, and a path written '
                                   'there as text is listed as not changed, with the alias that keeps the anchor; its'
                                   ' dry run lists what its write does, both read from one plan made before anything '
                                   "is written; the check's message at such a citation names no command and first "
                                   "gives the alias that keeps the heading's anchor, then the correction by hand, and"
                                   " a label that opens with the cited page's name is part of its citation, no "
                                   'mention; each place it keeps or does not change carries its rule. Each remedy the'
                                   ' check prints, applied as written, turns no live citation dead and leaves the '
                                   'citation it stands at live, or says it cannot; an address a remedy proposes is '
                                   'checked before it is printed, and where it would make two elements answer to one '
                                   "address, move one or give a heading an earlier heading's words, the message gives"
                                   ' the correction by hand and names the collision. `stdo retarget --write` and '
                                   '`record-names --write` write each file whole or not at all '
                                   '(src/stdo_toolchain/util.py, write_whole), `retarget` writing the names record '
                                   'after every page; where a write fails, `retarget` restores each file it replaced '
                                   'and exits 2, listing each file restored, left rewritten or not written. Each '
                                   'destination the check reads is resolved, reported or listed with its reason: a '
                                   'destination with a scheme or a host is listed as not checked, and a path or '
                                   "fragment that is, whole, a template's placeholder as not resolved. An error "
                                   "inside `check-references`, `record-names` or `retarget` that is not the manager's"
                                   ' own is reported as a defect of the manager and exits 2. A `urn:` `$schema` is '
                                   "the schema's identity: the manager resolves it to the definition schema of the "
                                   'basis the definition binds (schema_locator) when it validates a definition, '
                                   'composes definitions and plans a cohort update, and refuses a basis whose schema '
                                   'carries another `$id`; `stdo adopt` and cohort update replace a `stdo:` locator '
                                   'with the `urn:` identity of the definition schema the target ships, where it has '
                                   'one, and leave a `urn:` identity as it is. `stdo status --verify` prints the '
                                   'basis and a summary of its standards, their count, member-set digest and roots, '
                                   "and `--members` adds each standard's path and digest (definition_status); `stdo "
                                   "verify` prints the cut's identity, validity and standards summary, and "
                                   "`--manifest` the whole installed manifest. The help names the installed cut's "
                                   'entry page and its guide, says that SPEC_METHOD, Citing and checking states how a'
                                   " Product's pages cite places and what to run, and gives the command a Product "
                                   'runs before a rename or move, `stdo check-references --definition <definition> '
                                   '--cited <target>`, and those it runs after editing pages, `stdo record-names '
                                   '--definition <definition> --write`, then `stdo check-references --definition '
                                   '<definition>`, each in the form the manager requires. The tests add '
                                   'test_reference_binding and test_getting_started and tests in test_cohort_update '
                                   'and test_composition, and the calculus and traversal tests read a fixture store '
                                   'built from the v2.4.3-rc.3 tag (installed_rc3.py). Every other behaviour is '
                                   "conserved under the new version. Every reader of the check takes a page's "
                                   "Markdown structure from one CommonMark parser, markdown-it-py's CommonMark preset"
                                   ' (src/stdo_toolchain/commonmark.py), on which the manager depends '
                                   '(markdown-it-py>=4.3,<5); the offline runtime bundles markdown-it-py 4.3.0 and '
                                   "mdurl 0.1.2. The wheel's 16 package files equal the committed source, the runtime"
                                   ' conserves the 20 third-party wheels of 3.1.0-rc.3 and adds markdown-it-py 4.3.0 '
                                   "and mdurl 0.1.2, and the constraints file keeps each line of 3.1.0-rc.3's, in "
                                   'order, and adds `markdown-it-py==4.3.0` and `mdurl==0.1.2`.',
            'successor_locus': 'specification_methodology/v2 at the freeze of this cut, '
                               'src/stdo_toolchain/product_definition.py, install_bootstrap and '
                               '_basis_bootstrap_section, and src/stdo_toolchain/constants.py, BOOTSTRAP_TEMPLATES '
                               'and FALLBACK_BOOTSTRAP_TEXT, src/stdo_toolchain/cli.py, verify, status, '
                               'check-references, record-names and retarget, product_definition.py, basis_cut, '
                               'schema_locator and definition_status, src/stdo_toolchain/reference_binding.py, '
                               'src/stdo_toolchain/commonmark.py, src/stdo_toolchain/retarget.py and '
                               'src/stdo_toolchain/util.py, write_whole; the manager assets of 3.3.0-rc.30',
        }),
    'standards/ACTIVATION.md, The step': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/ACTIVATION.md, The step',
        }),
    'standards/ACTIVATION.md, Work state and restart': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/ACTIVATION.md, Work state and restart',
        }),
    'standards/ASSURANCE.md, Foundation to law: assurance and testing': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/ASSURANCE.md, Foundation to law: assurance and testing',
        }),
    'standards/AXIOMATIC_CALCULUS.md, Foundation to law': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/AXIOMATIC_CALCULUS.md, Foundation to law',
        }),
    'standards/CONFORMANCE.md, Cases for method discriminators': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/CONFORMANCE.md, Cases for method discriminators',
        }),
    'standards/CONFORMANCE.md, Deterministic kind and continuation discriminators': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/CONFORMANCE.md, Deterministic kind and continuation discriminators',
        }),
    'standards/DESIGN_MODULE.md, Foundation to law': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); it also names its two wording changes, F17-R4\'s "the latter" and F17-R24\'s "above", '
        'each a word of position replaced by a name, which the cited rule covers; restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. In F17-R4 "so '
                                   'the latter are not typed design" is now "so these are not typed design", and in '
                                   'F17-R24 "review checks the rules above for the boundary" is now "review checks '
                                   'the other F17 rules for the boundary": each replaces a word of position, "the '
                                   'latter" or "above", by a name. Rule: SPEC_METHOD, Reference binding (T-009; owner'
                                   ' ruling of 1 December 2026: identity bound once, refer by name): cite an element '
                                   'by its id or name; IDENTITY, Stability.',
            'successor_locus': 'standards/DESIGN_MODULE.md, Foundation to law',
        }),
    'standards/EVALUATION.md, Foundation to law: claims, evidence, assessment and acceptance': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. A part of a '
                                   'section named by its place ("its closing paragraph", "first two paragraphs") is '
                                   'now cited by the section that holds it; the cited text is unchanged and lies in '
                                   'that section. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 '
                                   'December 2026: identity bound once, refer by name): cite an element by its id or '
                                   'name; IDENTITY, Stability.',
            'successor_locus': 'standards/EVALUATION.md, Foundation to law: claims, evidence, assessment and '
                               'acceptance',
        }),
    'standards/EVALUATION.md, Foundation to law: conformance, equivalence and qualification': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/EVALUATION.md, Foundation to law: conformance, equivalence and '
                               'qualification',
        }),
    'standards/EXECUTIVE_BASELINE.md, Foundation to law': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. "The choice in '
                                   'the next column" is now "the row\'s added choice". A part of a section named by '
                                   'its place ("its closing paragraph", "first two paragraphs") is now cited by the '
                                   'section that holds it; the cited text is unchanged and lies in that section. A '
                                   'part cited as a closing paragraph or sentence is described by what it states ("on'
                                   ' direct engagement", "under which the Executive repairs no failed lock", "its '
                                   'rule for a project-defined configuration"). Rule: SPEC_METHOD, Reference binding '
                                   '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): '
                                   'cite an element by its id or name; IDENTITY, Stability.',
            'successor_locus': 'standards/EXECUTIVE_BASELINE.md, Foundation to law',
        }),
    'standards/EXECUTIVE_BASELINE.md, Missing-frame and re-entry application': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/EXECUTIVE_BASELINE.md, Missing-frame and re-entry application',
        }),
    'standards/FOUNDATIONS.md, Assurance relations': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/FOUNDATIONS.md, Assurance relations',
        }),
    'standards/REFERENCE_FRAME.md, Foundation to law': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/REFERENCE_FRAME.md, Foundation to law',
        }),
    'standards/REFERENCE_FRAME.md, Coverage ledger': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/REFERENCE_FRAME.md, Coverage ledger',
        }),
    'standards/REFERENCE_FRAME.md, Diagnostic order': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/REFERENCE_FRAME.md, Diagnostic order',
        }),
    'standards/REFERENCE_FRAME.md, Revision actions': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/REFERENCE_FRAME.md, Revision actions',
        }),
    'standards/RELEASE.md, Foundation to law: release and successor conservation': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/RELEASE.md, Foundation to law: release and successor conservation',
        }),
    'standards/RELEASE.md, Deterministic-kind migration': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/RELEASE.md, Deterministic-kind migration',
        }),
    'standards/SPEC_METHOD.md, Foundation to law: change management and ambiguity': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/SPEC_METHOD.md, Foundation to law: change management and ambiguity',
        }),
    'standards/TICKETS.md, Foundation to law: work carriers': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. A part of a '
                                   'section named by its place ("its closing paragraph", "first two paragraphs") is '
                                   'now cited by the section that holds it; the cited text is unchanged and lies in '
                                   'that section. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 '
                                   'December 2026: identity bound once, refer by name): cite an element by its id or '
                                   'name; IDENTITY, Stability.',
            'successor_locus': 'standards/TICKETS.md, Foundation to law: work carriers',
        }),
    'standards/TRAVERSAL_OCCURRENCE.md, Foundation to law': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. A part of a '
                                   'section named by its place ("its closing paragraph", "first two paragraphs") is '
                                   'now cited by the section that holds it; the cited text is unchanged and lies in '
                                   'that section. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 '
                                   'December 2026: identity bound once, refer by name): cite an element by its id or '
                                   'name; IDENTITY, Stability.',
            'successor_locus': 'standards/TRAVERSAL_OCCURRENCE.md, Foundation to law',
        }),
    'standards/UX.md, Foundation to law': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. A part of a '
                                   'section named by its place ("its closing paragraph", "first two paragraphs") is '
                                   'now cited by the section that holds it; the cited text is unchanged and lies in '
                                   'that section. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 '
                                   'December 2026: identity bound once, refer by name): cite an element by its id or '
                                   'name; IDENTITY, Stability.',
            'successor_locus': 'standards/UX.md, Foundation to law',
        }),
    'standards/UX.md, Results of this profile': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/UX.md, Results of this profile',
        }),
    'standards/WORLD_MODEL.md, Foundation to law': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. A part of a '
                                   'section named by its place ("its closing paragraph", "first two paragraphs") is '
                                   'now cited by the section that holds it; the cited text is unchanged and lies in '
                                   'that section. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 '
                                   'December 2026: identity bound once, refer by name): cite an element by its id or '
                                   'name; IDENTITY, Stability.',
            'successor_locus': 'standards/WORLD_MODEL.md, Foundation to law',
        }),
    'standards/examples/DETERMINISTIC_CONTRACTS.md, Migration and comparison': (
        'the review of rc.29 (A2) and the Executive\'s decision of 10 December: "the cited elements and their text are'
        ' unchanged" is false on a byte reading, as the cited rows and list items gained ids and the citations inside'
        " them changed form (rc.30-repair-work/a2b, census_rollup.txt; this claim's successor citations gained ids, "
        'census_tokens.txt); the sentence now says that the cited elements are the same elements and that their text '
        'differs by the ids they gained and by the form of the citations inside them, and names every source of the '
        'ids (rows.py, lists.py, discriminators.py and pillars.py; the DM ids by hand; UP, CD and AR ids the '
        'predecessor declared); restated',
        {
            'disposition': 'conserved',
            'semantic_comparison': 'A position (step, item, row, condition, column or an ordinal word) is now cited '
                                   'by its id, one that rows.py or lists.py assigned (LISTS*.json, ROWS.json and '
                                   'their applied records) or that discriminators.py or pillars.py assigned, a DM id '
                                   'written by hand, or a UP, CD or AR id the predecessor already declared, or by the'
                                   " element's name; the cited elements are the same elements; their text differs by "
                                   'the ids they gained and by the form of the citations inside them. Rule: '
                                   'SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
                                   'bound once, refer by name): cite an element by its id or name; IDENTITY, '
                                   'Stability.',
            'successor_locus': 'standards/examples/DETERMINISTIC_CONTRACTS.md, Migration and comparison',
        }),
    'release/release-note.md, Corrected method': (
        "the review of rc.29 (A1) repaired the note's Moving an existing Product (7b171e7a5): step 1 runs `stdo sync "
        '--definition <definition>` first and prints the adoption as `stdo adopt --definition <definition> '
        "--accept-plan-sha256 <digest>`, step 4 states the entry point's repair, by its uri, and step 5 gives the "
        "`adopted` value; the Size table's whole-payload row is recounted (325,917 words in 80 files; standards/ and "
        'standards/frames/ unchanged), and the title names 3.3.0-rc.30; the statement names none of these lines, each'
        ' command the repaired lines tell a reader to run carries `--definition`, and `stdo adopt`, named in prose, '
        'keeps its bare name, as the statement says; the owning standards are unchanged; read, and the statement '
        'holds',
        None),
}
for _key, (_why, _new) in RC30.items():
    _before = RESTATED.get(_key, (None, None))
    RESTATED[_key] = ((_before[0] + '; ' if _before[0] else '') + 'rc.30: ' + _why,
                      _new if _new is not None else _before[1])

# The 39 claims of the 13 predecessor frames, read again for rc.12 by comparing their derived claims with the rc.11
# freeze's: equal apart from digests and byte sizes.
FRAME_REASON = ('rc.12: the frame pages, FRAME_INPUTS.json and the frame index were regenerated after Reference check '
                'was restructured and the pages had each note read once (1933044eb); the derived claim\'s task text, '
                'qualification task, carried excerpt sections and the frame index\'s qualification column equal the '
                'rc.11 freeze\'s, and only digests and byte sizes differ, which the statement names none of; read, '
                'and the statement holds')
for _frame in ('ac-task-a', 'acceptance-release', 'binding', 'bootstrap', 'configuration', 'dm-task-d', 'eb-task-d',
               'member-build-assess', 'product-composition', 'rf-task-a', 'rf-task-b', 'stale-summary',
               'traversal-task-f'):
    for _part in ('task', 'prior qualification', 'copied section text'):
        assert f'frame {_frame}: {_part}' not in RESTATED
        RESTATED[f'frame {_frame}: {_part}'] = (FRAME_REASON, None)

# rc.28: the 39 claims of the 13 predecessor frames, read again for rc.28 by comparing their derived claims with
# rc.27's; four frame tasks restated after an independent review of rc.27 and this reading
# (rc.28-work/frame-task-reading.txt).
RC28_FRAME_REASON = ('the frame pages, FRAME_INPUTS.json and the frame index were regenerated after the repairs of '
                     'SPEC_METHOD, Citing and checking and SDLC_DEFAULTS, Verification and stopping (2883e2927); the '
                     "derived claim's task text, qualification task, carried excerpt sections and the frame index's "
                     "qualification column equal rc.27's, and only digests and byte sizes differ "
                     '(rc.28-work/claims_by_version.py), which the statement names none of; read, and the statement '
                     'holds')
RC28_FRAMES = {
    'frame bootstrap: task': (
        'the frame pages, FRAME_INPUTS.json and the frame index were regenerated after the repairs of SPEC_METHOD, '
        "Citing and checking and SDLC_DEFAULTS, Verification and stopping (2883e2927); the derived claim's task text,"
        " qualification task, carried excerpt sections and the frame index's qualification column equal rc.27's, and "
        'only digests and byte sizes differ (rc.28-work/claims_by_version.py), which the statement names none of; the'
        ' predecessor task and the successor task were read again for rc.28, and the statement now says exactly what '
        'the successor task drops and where the declaration still carries it; restated',
        {'semantic_comparison': 'Both name the exact basis, the one product definition, the smallest lawful carrier '
                                'once work enters execution, and the owning sections for the task and any resumption.'
                                ' The predecessor task also directs saying what the method is, how a reference frame '
                                'is activated and what the step may and may not do before its contract is admitted, '
                                'and giving the core result values. The successor task does not ask what the method '
                                'is, how a frame is activated or the core result values, and of admission asks only '
                                'whether an admitted contract activates entry. The declaration still carries each, at'
                                ' two levels. Its Orientation, read first, states what the method is (SPEC_METHOD, '
                                'Canonical statement), how an actor adopts and selects a frame (ACTIVATION, '
                                'Configuration; ACTIVATION, Context construction under an envelope, Activation), that'
                                ' acquisition is read-only and grants no operation, and that where the packet gives '
                                'no admitted contract entry executes nothing and returns `admission_refused` with its'
                                ' cause (ACTIVATION, Admission). How a frame is activated (ACTIVATION, Frame '
                                'activation) and the core result values (FOUNDATIONS, Results; FOUNDATIONS, Core '
                                'values) are routes acquired when material, not read first; the Orientation names '
                                'only `out_of_frame` and `admission_refused`. The predecessor sentence is kept as the'
                                " declaration's qualification_task, except that it says what entry, where the "
                                'predecessor said what the step, may and may not do before its contract is admitted, '
                                'as the task does, and asks to name the owner sections to acquire for the task and '
                                'any resumption, where the predecessor said acquire the deciding owner sections, as '
                                'the Result does.'}),
    'frame member-build-assess: task': (
        'the frame pages, FRAME_INPUTS.json and the frame index were regenerated after the repairs of SPEC_METHOD, '
        "Citing and checking and SDLC_DEFAULTS, Verification and stopping (2883e2927); the derived claim's task text,"
        " qualification task, carried excerpt sections and the frame index's qualification column equal rc.27's, and "
        'only digests and byte sizes differ (rc.28-work/claims_by_version.py), which the statement names none of; the'
        ' predecessor task and the successor task were read again for rc.28, and the statement now says exactly what '
        'the successor task drops and where the declaration still carries it; restated',
        {'semantic_comparison': 'Both cover, for one member built or assessed, the family table format, one owner per'
                                ' rule, the predecessor dispositions and the result against the local CONFORMANCE '
                                'discriminators, the successor as questions. The predecessor task\'s clause "without '
                                'self-review standing in for independent review" is not in the successor task. The '
                                "declaration's Capability Envelope carries it as Independence, conditionally: where "
                                "the member's assessment must be independent, its author's self-review is "
                                'construction output and cannot stand in for it (EVALUATION, Independent assessment, '
                                "a route acquired when material); the predecessor's clause held for every assessment."
                                " The predecessor sentence is kept as the declaration's qualification_task."}),
    'frame stale-summary: task': (
        'the frame pages, FRAME_INPUTS.json and the frame index were regenerated after the repairs of SPEC_METHOD, '
        "Citing and checking and SDLC_DEFAULTS, Verification and stopping (2883e2927); the derived claim's task text,"
        " qualification task, carried excerpt sections and the frame index's qualification column equal rc.27's, and "
        'only digests and byte sizes differ (rc.28-work/claims_by_version.py), which the statement names none of; the'
        ' predecessor task and the successor task were read again for rc.28, and the statement now says exactly what '
        'the successor task drops and where the declaration still carries it; restated',
        {'semantic_comparison': 'Both resume interrupted work in a new session against a retained summary and cover '
                                'each summary line, the migration, review, batch-completion and hand-off predicates, '
                                'retained work under a changed dependency, and the next action within the grant. The '
                                'predecessor task names the resumption sources, the selected ticket, sprint entry or '
                                'run contract, and directs keeping or correcting each line; the successor task asks '
                                'whether each line holds against current material state and does not name the '
                                'sources. The declaration\'s Subject And Basis lists them, "the selected ticket, '
                                'sprint entry or run contract", as its first item. The predecessor sentence is kept '
                                "as the declaration's qualification_task."}),
    'frame eb-task-d: task': (
        'the frame pages, FRAME_INPUTS.json and the frame index were regenerated after the repairs of SPEC_METHOD, '
        "Citing and checking and SDLC_DEFAULTS, Verification and stopping (2883e2927); the derived claim's task text,"
        " qualification task, carried excerpt sections and the frame index's qualification column equal rc.27's, and "
        'only digests and byte sizes differ (rc.28-work/claims_by_version.py), which the statement names none of; the'
        ' predecessor task and the successor task were read again for rc.28, and the statement now says exactly what '
        'the successor task drops and where the declaration still carries it; restated',
        {'semantic_comparison': 'Both set an Executive in the coordinated branch after a configuration change, with a'
                                ' candidate_ready work result and a review finding. The predecessor directs '
                                "revalidating the drift locks, evaluating the result, keeping the finding's severity,"
                                ' priority, frame result and current-boundary effect distinct with their owners, and '
                                'applying one disposition; the successor asks whether each drift lock holds, whether '
                                'the result supports a disposition, who owns each of the four, and which disposition '
                                'applies, or why none can and which next action the grant permits. The successor task'
                                ' does not say that the four are kept distinct, as the predecessor did; the '
                                "declaration's read-first route EXECUTIVE_BASELINE, Technical triage, severity, "
                                'priority and boundary effect states that they are four distinct values and who owns '
                                'each. Whether the work result supports a disposition is a test the predecessor, '
                                'which directed evaluating the result, did not state. The predecessor sentence is '
                                "kept as the declaration's qualification_task."}),
}
for _frame in ('ac-task-a', 'acceptance-release', 'binding', 'bootstrap', 'configuration', 'dm-task-d', 'eb-task-d',
               'member-build-assess', 'product-composition', 'rf-task-a', 'rf-task-b', 'stale-summary',
               'traversal-task-f'):
    for _part in ('task', 'prior qualification', 'copied section text'):
        _key = f'frame {_frame}: {_part}'
        _why, _new = RC28_FRAMES.get(_key, (RC28_FRAME_REASON, None))
        RESTATED[_key] = (RESTATED[_key][0] + '; rc.28: ' + _why, _new)

# rc.29: the 39 claims of the 13 predecessor frames, read again for rc.29 against rc.28's derived claims and the
# successor text (rc.29-work/claim_fields_diff.py); frame member-build-assess's task restated after its repair
# (bf21b9af7, T-009 row 12y). A value of None keeps the statement the claim already has, so the frame tasks
# RC28_FRAMES restated keep their rc.28 statements.
RC29_FRAME_REASON = ("frame member-build-assess's task was repaired (bf21b9af7, T-009 row 12y), and the frame page, "
                     "FRAME_INPUTS.json and the frame index regenerated; this claim's record differs from rc.28's "
                     'only in the digests of FRAME_INPUTS.json and standards/README.md, which hold every frame, and '
                     "its task text, qualification task, carried excerpt sections and the frame index's qualification"
                     " column equal rc.28's (rc.29-work/claim_fields_diff.py); the statement names none of what "
                     'changed; read, and the statement holds')
RC29_FRAMES = {
    'frame member-build-assess: task': (
        'frame member-build-assess\'s task was repaired (bf21b9af7, T-009 row 12y): it again ends "..., without '
        'self-review standing in for independent review.", as the predecessor\'s did; the predecessor task and the '
        "successor task, and the declaration's Capability Envelope and routes, were read again for rc.29; the "
        'statement no longer says that the clause is missing, and states the change of mood alone; restated',
        {'semantic_comparison': 'The predecessor directs the actor, building or assessing one member, to state its '
                                'family table in the required format with premises, consequences, choices and '
                                'pillars, keep one owner per rule with rivals referring or refining, dispose its '
                                'predecessor claims, and assess it against the local CONFORMANCE discriminators '
                                'without self-review standing in for independent review; the successor asks whether '
                                'the family table has that format, whether each rule has one owner with rivals '
                                'referring or refining, whether each predecessor claim has its disposition, and which'
                                ' result the member takes against the local CONFORMANCE discriminators, without '
                                'self-review standing in for independent review. The items are the same, the '
                                "independence clause among them in the predecessor's words and, as there, attached to"
                                ' the assessment against the discriminators for every assessment; stating, keeping, '
                                "disposing and assessing become questions about what each produces. The declaration's"
                                " Capability Envelope also states Independence, where the member's assessment must be"
                                " independent: its author's self-review is construction output and cannot stand in "
                                'for it (EVALUATION, Independent assessment, a route acquired when material). The '
                                "predecessor sentence is kept as the declaration's qualification_task."}),
    'frame member-build-assess: copied section text': (
        "the frame page changes in its Evaluation Family's task line alone (bf21b9af7, T-009 row 12y), from 5,087 to "
        '5,143 bytes; its routes and binds are unchanged and still hold each of the 11 sections the predecessor '
        'copied (FRAME_INPUTS.json: 11/11 carried); read, and the statement holds',
        None),
    'frame member-build-assess: prior qualification': (
        "the frame index's row for member-build-assess gives the repaired task and a new adopt-alone size (bf21b9af7,"
        ' T-009 row 12y), and its Qualification column still records "not qualified in this form"; read, and the '
        'statement holds',
        None),
}
for _frame in ('ac-task-a', 'acceptance-release', 'binding', 'bootstrap', 'configuration', 'dm-task-d', 'eb-task-d',
               'member-build-assess', 'product-composition', 'rf-task-a', 'rf-task-b', 'stale-summary',
               'traversal-task-f'):
    for _part in ('task', 'prior qualification', 'copied section text'):
        _key = f'frame {_frame}: {_part}'
        _why, _new = RC29_FRAMES.get(_key, (RC29_FRAME_REASON, None))
        RESTATED[_key] = (RESTATED[_key][0] + '; rc.29: ' + _why, _new if _new is not None else RESTATED[_key][1])

# rc.30: the frame claims the repair corrected after the review of rc.29 (A2) and step7b/byte_claims.py: the 13
# "copied section text" claims, each saying how its predecessor frame copies its owning sections, and frame
# member-build-assess's task, which quotes the independence clause. The other frame claims are not read again at
# rc.30: their sources are unchanged since rc.29.
RC30_FRAMES = {
    'frame member-build-assess: task': (
        'byte_claims.py: the statement names its unchanged lines or part only in prose, which no comparison can test '
        'as written; the bytes were compared and the statement restated in the form byte_claims.py tests; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor directs the actor, building or assessing one member, to state its'
                                   ' family table in the required format with premises, consequences, choices and '
                                   'pillars, keep one owner per rule with rivals referring or refining, dispose its '
                                   'predecessor claims, and assess it against the local CONFORMANCE discriminators '
                                   'without self-review standing in for independent review; the successor asks '
                                   'whether the family table has that format, whether each rule has one owner with '
                                   'rivals referring or refining, whether each predecessor claim has its disposition,'
                                   ' and which result the member takes against the local CONFORMANCE discriminators, '
                                   'without self-review standing in for independent review. The items are the same, '
                                   'the independence clause among them, "without self-review standing in for '
                                   'independent review", in the predecessor\'s words and, as there, attached to the '
                                   'assessment against the discriminators for every assessment; stating, keeping, '
                                   'disposing and assessing become questions about what each produces. The '
                                   "declaration's Capability Envelope also states Independence, where the member's "
                                   "assessment must be independent: its author's self-review is construction output "
                                   'and cannot stand in for it (EVALUATION, Independent assessment, a route acquired '
                                   "when material). The predecessor sentence is kept as the declaration's "
                                   'qualification_task.',
            'successor_locus': 'standards/frames/member-build-assess.md, Evaluation Family; '
                               'standards/frames/FRAME_INPUTS.json, member-build-assess: task and qualification_task',
        }),
    'frame ac-task-a: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 16 owning sections: 6 byte for byte, 8 with their '
                                   'links rebased to resolve from the frames folder, and 2 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   'copies none; each of those 16 sections is among the routes or binds its page '
                                   'lists (checked by owner file and anchor), so the owning sections still decide and'
                                   ' are acquired from the cut.',
            'successor_locus': 'standards/frames/ac-task-a.md, routes and binds',
        }),
    'frame acceptance-release: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 12 owning sections: 7 with their links rebased to '
                                   'resolve from the frames folder, and 5 in part, the rows of a family table that '
                                   'name anchors the frame carries. The successor declaration copies none; each of '
                                   'those 12 sections is among the routes or binds its page lists (checked by owner '
                                   'file and anchor), so the owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/acceptance-release.md, routes and binds',
        }),
    'frame binding: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 15 owning sections: 1 byte for byte, 8 with their '
                                   'links rebased to resolve from the frames folder, and 6 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   'copies none; each of those 15 sections is among the routes or binds its page '
                                   'lists (checked by owner file and anchor), so the owning sections still decide and'
                                   ' are acquired from the cut.',
            'successor_locus': 'standards/frames/binding.md, routes and binds',
        }),
    'frame bootstrap: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 17 owning sections: 2 byte for byte, 11 with their '
                                   'links rebased to resolve from the frames folder, and 4 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   "copies none; each of those 17 sections is among the frame's routes, checked by "
                                   'owner file and anchor: 12 among the routes or binds its page lists and 5 among '
                                   'the 14 routes common to every frame, which the README common parts list under '
                                   'Material Manifold. The owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/bootstrap.md, routes and binds; README.md, Common parts, Material '
                               'Manifold',
        }),
    'frame configuration: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 24 owning sections: 2 byte for byte, 17 with their '
                                   'links rebased to resolve from the frames folder, and 5 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   "copies none; each of those 24 sections is among the frame's routes, checked by "
                                   'owner file and anchor: 21 among the routes or binds its page lists and 3 among '
                                   'the 14 routes common to every frame, which the README common parts list under '
                                   'Material Manifold. The owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/configuration.md, routes and binds; README.md, Common parts, '
                               'Material Manifold',
        }),
    'frame dm-task-d: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 8 owning sections: 5 with their links rebased to '
                                   'resolve from the frames folder, and 3 in part, the rows of a family table that '
                                   'name anchors the frame carries. The successor declaration copies none; each of '
                                   'those 8 sections is among the routes or binds its page lists (checked by owner '
                                   'file and anchor), so the owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/dm-task-d.md, routes and binds',
        }),
    'frame eb-task-d: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 20 owning sections: 3 byte for byte, 12 with their '
                                   'links rebased to resolve from the frames folder, and 5 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   'copies none; each of those 20 sections is among the routes or binds its page '
                                   'lists (checked by owner file and anchor), so the owning sections still decide and'
                                   ' are acquired from the cut.',
            'successor_locus': 'standards/frames/eb-task-d.md, routes and binds',
        }),
    'frame member-build-assess: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 11 owning sections: 7 with their links rebased to '
                                   'resolve from the frames folder, and 4 in part, the rows of a family table that '
                                   'name anchors the frame carries. The successor declaration copies none; each of '
                                   'those 11 sections is among the routes or binds its page lists (checked by owner '
                                   'file and anchor), so the owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/member-build-assess.md, routes and binds',
        }),
    'frame product-composition: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 1 owning section: 1 with its links rebased to '
                                   'resolve from the frames folder. The successor declaration copies none; each of '
                                   'those 1 sections is among the routes or binds its page lists (checked by owner '
                                   'file and anchor), so the owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/product-composition.md, routes and binds',
        }),
    'frame rf-task-a: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 27 owning sections: 8 byte for byte, 15 with their '
                                   'links rebased to resolve from the frames folder, and 4 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   "copies none; each of those 27 sections is among the frame's routes, checked by "
                                   'owner file and anchor: 23 among the routes or binds its page lists and 4 among '
                                   'the 14 routes common to every frame, which the README common parts list under '
                                   'Material Manifold. The owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/rf-task-a.md, routes and binds; README.md, Common parts, Material '
                               'Manifold',
        }),
    'frame rf-task-b: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 17 owning sections: 5 byte for byte, 10 with their '
                                   'links rebased to resolve from the frames folder, and 2 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   "copies none; each of those 17 sections is among the frame's routes, checked by "
                                   'owner file and anchor: 15 among the routes or binds its page lists and 2 among '
                                   'the 14 routes common to every frame, which the README common parts list under '
                                   'Material Manifold. The owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/rf-task-b.md, routes and binds; README.md, Common parts, Material '
                               'Manifold',
        }),
    'frame stale-summary: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 15 owning sections: 3 byte for byte, 10 with their '
                                   'links rebased to resolve from the frames folder, and 2 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   "copies none; each of those 15 sections is among the frame's routes, checked by "
                                   'owner file and anchor: 14 among the routes or binds its page lists and 1 among '
                                   'the 14 routes common to every frame, which the README common parts list under '
                                   'Material Manifold. The owning sections still decide and are acquired from the '
                                   'cut.',
            'successor_locus': 'standards/frames/stale-summary.md, routes and binds; README.md, Common parts, '
                               'Material Manifold',
        }),
    'frame traversal-task-f: copied section text': (
        'the review of rc.29 (A2) and byte_claims.py: the statement says bytes are identical where they differ; '
        'restated to say what the bytes hold, in the form byte_claims.py tests (the predecessor frames rebase the '
        'links of what they copy, and some copy selected rows); restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The predecessor frame copies 17 owning sections: 8 byte for byte, 6 with their '
                                   'links rebased to resolve from the frames folder, and 3 in part, the rows of a '
                                   'family table that name anchors the frame carries. The successor declaration '
                                   'copies none; each of those 17 sections is among the routes or binds its page '
                                   'lists (checked by owner file and anchor), so the owning sections still decide and'
                                   ' are acquired from the cut.',
            'successor_locus': 'standards/frames/traversal-task-f.md, routes and binds',
        }),
}
for _key, (_why, _new) in RC30_FRAMES.items():
    RESTATED[_key] = (RESTATED[_key][0] + '; rc.30: ' + _why, _new)

# rc.31: the 51 statements the rc.31 repair corrected after the review of 3.3.0-rc.30 (A3) and the owner's
# rulings of row 12ab (rc.31-repair-work/CITED_ELEMENT_CORRECTIONS.json; rc.31-work/make_rc31_block.py writes
# this block): a statement no longer states the text of a cited element or part; it says what happened to the
# citation and leaves what changed in the cited element to the claim of the section that holds it. Each value is
# (why, the whole new statement); the earlier entry's reason, disposition, locus and edits are kept.
RC31 = {
    'plugins/spec/skills/stdo-review/SKILL.md, Evaluate': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; and B1 of that review: the statement said that the rest of the section differs in citation '
        'form only, where its diagnosis bullet now names the selected basis\'s sections and "`REFERENCE_FRAME` '
        'diagnostic order" is now the section by its heading; restated',
        'The section gains one obligation: where the candidate edits pages, the reviewer runs `stdo check-references '
        '--definition <definition>` and binds each breach as a finding, and, for each page, heading or id the '
        'candidate renamed, moved or removed, lists its citers with `stdo check-references --definition <definition> '
        '--cited` and confirms that each still resolves, each command in the form the manager requires; its source is'
        ' SPEC_METHOD, Citing and checking. The predecessor section had no such obligation. Apart from that '
        'obligation and the citations named below, the section differs in the form of its citations only: a section '
        'sign or number is now the section\'s name, as "`FOUNDATIONS.md` section 4, Results" is now FOUNDATIONS, '
        'Results. Two citations of a paragraph by its lead words now name the subsection that holds it: "What creates'
        ' no authority" in FOUNDATIONS, Ontology is cited as FOUNDATIONS, Authority kinds, the subsection of Ontology'
        ' that holds that paragraph, and "When a finding blocks" in EVALUATION, Acceptance as EVALUATION, When a '
        'finding blocks promotion, the subsection of Acceptance with that text. The diagnosis bullet, which used "the'
        ' selected `ACTIVATION` and `SPEC_METHOD` owners", now names the selected basis\'s sections: ACTIVATION, '
        'Construction relation, Feedback and diagnosis, the paragraph that distinguishes the four causes the bullet '
        'lists, and SPEC_METHOD, Universal intake triage, which applies it at intake; and its "`REFERENCE_FRAME` '
        'diagnostic order" is now REFERENCE_FRAME, Diagnostic order, the section by its heading. What changed in a '
        'cited part is stated by the claim of the section that holds it.'),
    'standards/ACTIVATION.md, Cost and proportionality': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; and B2 of that review: the statement was one sentence about parts named by place, and the '
        'inserted subheadings, the Id column, the row and discriminator ids and the Fit step went undescribed; '
        'restated',
        "The heading loses its number, and two subheadings are inserted: Proportionality relation, over the section's"
        ' first three paragraphs, and Proportion in design, execution and cost, over what follows them; an anchor, '
        'cost-is-selected, opens the paragraph "Cost is selected, not universal". The family table gains an Id column'
        ' with the ids rows.py assigned, F5-R1 to F5-R6, and its Pillar numbers are Pillar ids, the same numbers. A '
        'row cited by its place ("Row 1" to "Row 6") is cited by its id, F5-R1 to F5-R6, and a discriminator cited by'
        ' its number (41, 11) by its id (J41, J11); "§2 step 3" is now "the Fit step of Construction steps", and "§2,'
        ' step 3" in F5-R5\'s consumer line is now "Construction steps, Fit", the same step by its label; "the first '
        'three paragraphs" of this section is now Proportionality relation, the subheading that holds them; "Resource'
        ' limits below" and "this section" are now links to Resource limits and to this section by name; "the '
        'consequences below" is now "the family table\'s consequences". Each such citation names the same element as '
        'before; what changed in a cited element is stated by the claim of the section that holds it. A section sign,'
        " section number or range is now the section's name, or a part's name follows the link. Where proof.py "
        'resolves the predecessor citation the cited section is the same. Where it does not (a range, a member named '
        'earlier in the sentence, a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, '
        'reading) and this record does not show that each was read; the named sections are proposed as the ones the '
        'range or sign denoted. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: '
        'identity bound once, refer by name): cite an element by its id or name; IDENTITY, Stability.'),
    'plugins/spec/references/COORDINATED_HANDOFF.md, Coordinated Skill Handoff': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; no position citation changed in this section, so the statement now states its change: section'
        ' numbers to headings, each checked against the predecessor heading of that number; restated',
        'Only the form of a citation differs: a section cited by its number, or a range of numbers, is now cited by '
        'its heading. REFERENCE_FRAME §11 is The activation packet; ACTIVATION §1–3, §5 and §7 are The step, Context '
        'construction under an envelope, Step results and disposition, Work state and restart, and Closed result and '
        'reuse; EXECUTIVE_BASELINE §6, §12–13 and §19 are Executive attention, evaluation and action, Complete '
        'engagement transition, Handoff projection, and Baseline-specific basis and activation additions, the '
        'predecessor sections of those numbers. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 '
        'December 2026: identity bound once, refer by name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md, Technical Triage And Promotion Policy': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        'Only the form of a citation differs. "EXECUTIVE_BASELINE, Profile terms\'s 1 highest–5 lowest convention" is '
        'now "the 1 highest–5 lowest convention of" that section, and "EVALUATION, Acceptance, When a finding blocks"'
        ' is now EVALUATION, When a finding blocks promotion, the subsection of Acceptance with that text. What '
        'changed in a cited part is stated by the claim of the section that holds it. Rule: SPEC_METHOD, Reference '
        'binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite a section by its '
        'heading.'),
    'plugins/spec/references/COORDINATED_HANDOFF.md, Evaluate The Return': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'plugins/spec/skills/stdo-work/SKILL.md, Choose The Entry': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/ACTIVATION.md, The step': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F2-R1 to F2-R14, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/ACTIVATION.md, Admission and activation': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/ACTIVATION.md, Construction availability': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/ACTIVATION.md, Work state and restart': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F4-R1 to F4-R6, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/ASSURANCE.md, Foundation to law: assurance and testing': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F14-R1 to F14-R14, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/ASSURANCE.md, Testing evidence composition': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/AXIOMATIC_CALCULUS.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F9-R1 to F9-R19, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/CONFORMANCE.md, Cases for method discriminators': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Its cases keep the ids the '
        'predecessor declared, CD-01 to CD-03 and AR-01 to AR-04. Rule: SPEC_METHOD, Reference binding (T-009; owner '
        'ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or name; IDENTITY,'
        ' Stability.'),
    'standards/CONFORMANCE.md, Deterministic kind and continuation discriminators': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/CONFORMANCE.md, Universal-construction and assurance discriminators': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/DESIGN_MODULE.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); and the owner ruled on 10 Dec 2026 that its changed citation listed '
        'for him, in F17-R24, "review checks the rules above for the boundary" is now "review checks the other F17 '
        'rules for the boundary", names the same element as before, so the general sentence stands for it (T-009, row'
        ' 12ab; its authority cites that row: claim_authority.py, RULED); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. In F17-R4 "so the latter are not typed design" is now "so these are '
        'not typed design", and in F17-R24 "review checks the rules above for the boundary" is now "review checks the'
        ' other F17 rules for the boundary": each replaces a word of position, "the latter" or "above", by a name. A '
        "section sign, section number or range is now the section's name, or a part's name follows the link. Where "
        'proof.py resolves the predecessor citation the cited section is the same. Where it does not (a range, a '
        'member named earlier in the sentence, a possessive), the step 4 rewrite listed the citation for reading '
        '(REWRITE.json, reading) and this record does not show that each was read; the named sections are proposed as'
        ' the ones the range or sign denoted. The family table gains an Id column with the ids rows.py assigned, '
        'F17-R1 to F17-R26, and its Pillar numbers are Pillar ids, the same numbers. Rule: SPEC_METHOD, Reference '
        'binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its'
        ' id or name; IDENTITY, Stability.'),
    'standards/EVALUATION.md, Foundation to law: claims, evidence, assessment and acceptance': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. A part of a section named by its place ("its closing paragraph", '
        '"first two paragraphs") is now cited by the section that holds it; what changed in a cited part is stated by'
        " the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F6-R1 to F6-R17, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/EVALUATION.md, Foundation to law: conformance, equivalence and qualification': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F7-R1 to F7-R13, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/EVALUATION.md, Method self-qualification': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/EXECUTIVE_BASELINE.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. "The choice in the next column" is now "the row\'s added choice". A '
        'part of a section named by its place ("its closing paragraph", "first two paragraphs") is now cited by the '
        'section that holds it; what changed in a cited part is stated by the claim of the section that holds it. A '
        'part cited as a closing paragraph or sentence is described by what it states ("on direct engagement", "under'
        ' which the Executive repairs no failed lock", "its rule for a project-defined configuration"). A section '
        "sign, section number or range is now the section's name, or a part's name follows the link. Where proof.py "
        'resolves the predecessor citation the cited section is the same. Where it does not (a range, a member named '
        'earlier in the sentence, a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, '
        'reading) and this record does not show that each was read; the named sections are proposed as the ones the '
        'range or sign denoted. The family table gains an Id column with the ids rows.py assigned, F16-R1 to F16-R19,'
        ' and its Pillar numbers are Pillar ids, the same numbers. Rule: SPEC_METHOD, Reference binding (T-009; owner'
        ' ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or name; '
        'IDENTITY, Stability.'),
    'standards/EXECUTIVE_BASELINE.md, Work result': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/EXECUTIVE_BASELINE.md, Missing-frame and re-entry application': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/FOUNDATIONS.md, Assurance relations': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F22-R1 to F22-R8, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/GLOSSARY.md, Concepts of members without a declared context': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/IDENTITY.md, Boundaries and sufficiency claims': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; and the owner ruled on 10 Dec 2026 that its changed citation listed for him, "the common '
        'single ownership requirement, item 8, requires" is now "the common single ownership requirement requires", '
        'names the same element as before, so the general sentence stands for it (T-009, row 12ab; its authority '
        'cites that row: claim_authority.py, RULED); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/REFERENCE_FRAME.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F1-R1 to F1-R36, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/REFERENCE_FRAME.md, RF-014 Capability fit': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/REFERENCE_FRAME.md, Coverage ledger': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/REFERENCE_FRAME.md, Diagnostic order': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. Its numbered questions keep their numbers and gain the ids lists.py '
        'assigned, DO-1 to DO-8. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: '
        'identity bound once, refer by name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/REFERENCE_FRAME.md, Revision actions': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/RELEASE.md, Foundation to law: release and successor conservation': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F15-R1 to F15-R12, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/RELEASE.md, Deterministic-kind migration': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Its table gains an Id column with the'
        ' ids DM-1 to DM-3, written by hand. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December '
        '2026: identity bound once, refer by name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/SPEC_METHOD.md, Foundation to law: change management and ambiguity': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        "(rc.31-repair-work/s11_holders.json); and, on the owner's ruling of 10 Dec 2026 (T-009, row 12ab), the "
        'citation that had dropped a paragraph the predecessor cited has it restored by name in the payload '
        '(bb8011ea1), and the statement states that citation as it now stands; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. In F11-R4 "Computed classification and treatment, its last '
        'paragraphs" is now "Computed classification and treatment, its paragraph on unknown treatment and its '
        'paragraph on reuse of C": it replaces a word of position, "last", by what each paragraph states. A section '
        "sign, section number or range is now the section's name, or a part's name follows the link. Where proof.py "
        'resolves the predecessor citation the cited section is the same. Where it does not (a range, a member named '
        'earlier in the sentence, a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, '
        'reading) and this record does not show that each was read; the named sections are proposed as the ones the '
        'range or sign denoted. The family table gains an Id column with the ids rows.py assigned, F11-R1 to F11-R10,'
        ' and its Pillar numbers are Pillar ids, the same numbers. Rule: SPEC_METHOD, Reference binding (T-009; owner'
        ' ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or name; '
        'IDENTITY, Stability.'),
    'standards/SPEC_METHOD.md, Build-tenant binding': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/TICKETS.md, Upward propagation check': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; and the owner ruled on 10 Dec 2026 that its changed citation listed for him, "with the '
        'paragraph after the four steps:" is now "with its rule:", names the same element as before, so the general '
        'sentence stands for it (T-009, row 12ab; its authority cites that row: claim_authority.py, RULED); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/TICKETS.md, Foundation to law: work carriers': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. A part of a section named by its place ("its closing paragraph", '
        '"first two paragraphs") is now cited by the section that holds it; what changed in a cited part is stated by'
        " the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F13-R1 to F13-R11, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/TICKETS.md, Declaration and checklist': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/TRAVERSAL_OCCURRENCE.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        "(rc.31-repair-work/s11_holders.json); and, on the owner's ruling of 10 Dec 2026 (T-009, row 12ab), the "
        'citation that had dropped a paragraph the predecessor cited has it restored by name in the payload '
        '(bb8011ea1), and the statement states that citation as it now stands; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. A part of a section named by its place is now cited by the section '
        'that holds it, or by what the part states: in F19-R3 "Scope, whose closing paragraph defines" is now "Scope,'
        ' which defines", and in F19-R9 "item 20, and its closing paragraph" is now "CO-20, and its paragraph on '
        'representative examples or checkers"; what changed in a cited part is stated by the claim of the section '
        "that holds it. A section sign, section number or range is now the section's name, or a part's name follows "
        'the link. Where proof.py resolves the predecessor citation the cited section is the same. Where it does not '
        '(a range, a member named earlier in the sentence, a possessive), the step 4 rewrite listed the citation for '
        'reading (REWRITE.json, reading) and this record does not show that each was read; the named sections are '
        'proposed as the ones the range or sign denoted. The family table gains an Id column with the ids rows.py '
        'assigned, F19-R1 to F19-R9, and its Pillar numbers are Pillar ids, the same numbers. Rule: SPEC_METHOD, '
        'Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an '
        'element by its id or name; IDENTITY, Stability.'),
    'standards/UX.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        '(rc.31-repair-work/s11_holders.json); restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. A part of a section named by its place ("its closing paragraph", '
        '"first two paragraphs") is now cited by the section that holds it; what changed in a cited part is stated by'
        " the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. The family table gains an Id column '
        'with the ids rows.py assigned, F20-R1 to F20-R10, and its Pillar numbers are Pillar ids, the same numbers. '
        'Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by '
        'name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/UX.md, Results of this profile': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        "the claim of the section that holds it. A section sign, section number or range is now the section's name, "
        "or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section is the"
        ' same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 rewrite'
        ' listed the citation for reading (REWRITE.json, reading) and this record does not show that each was read; '
        'the named sections are proposed as the ones the range or sign denoted. Rule: SPEC_METHOD, Reference binding '
        '(T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an element by its id or '
        'name; IDENTITY, Stability.'),
    'standards/WORLD_MODEL.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; this section holds cited elements that changed, and its statement now states that change '
        "(rc.31-repair-work/s11_holders.json); and, on the owner's ruling of 10 Dec 2026 (T-009, row 12ab), the "
        'citation that had dropped a paragraph the predecessor cited has it restored by name in the payload '
        '(bb8011ea1), and the statement states that citation as it now stands; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. A part of a section named by its place is now cited by what the part'
        ' states: in F21-R6 "promotion gate, and its closing paragraph" of Results of this profile is now "promotion '
        'gate, and its paragraph on the readings that keep the mapping total"; what changed in a cited part is stated'
        " by the claim of the section that holds it. A section sign, section number or range is now the section's "
        "name, or a part's name follows the link. Where proof.py resolves the predecessor citation the cited section "
        'is the same. Where it does not (a range, a member named earlier in the sentence, a possessive), the step 4 '
        'rewrite listed the citation for reading (REWRITE.json, reading) and this record does not show that each was '
        'read; the named sections are proposed as the ones the range or sign denoted. The family table gains an Id '
        'column with the ids rows.py assigned, F21-R1 to F21-R11, and its Pillar numbers are Pillar ids, the same '
        'numbers. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, '
        'refer by name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/examples/DETERMINISTIC_CONTRACTS.md, Migration and comparison': (
        'the review of 3.3.0-rc.30 (A3): the statement said the text of a cited element or part was unchanged, or '
        'differed only by ids and citation forms, which is false for cited elements that gained labels, obligations '
        'or ids; it now says that each citation names the same element (checked: rc.31-repair-work/s05_resolve.txt) '
        'and leaves what changed in a cited element to the claim of the section that holds it, and the tool credit '
        'names no tool; restated',
        "A position (step, item, row, condition, column or an ordinal word) is now cited by the element's id or by "
        'its name; each such citation names the same element as before; what changed in a cited element is stated by '
        'the claim of the section that holds it. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 '
        'December 2026: identity bound once, refer by name): cite an element by its id or name; IDENTITY, Stability.'),
    'standards/ASSURANCE.md, Obligations': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        'Apart from the ids its items gain, only the form of a citation differs: a section sign, section number or '
        "range is now the section's name, or a part's name follows the link. Where proof.py resolves the predecessor "
        'citation the cited section is the same. Where it does not (a range, a member named earlier in the sentence, '
        'a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, reading) and this record '
        'does not show that each was read; the named sections are proposed as the ones the range or sign denoted. Its'
        ' numbered obligations are now bulleted, each opening with the id lists.py assigned, OB-1 to OB-6, in place '
        'of its number. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound '
        'once, refer by name): cite a section by its heading.'),
    'standards/AXIOMATIC_CALCULUS.md, AC-019 Valid model': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        'Apart from the ids its items gain, only the form of a citation differs: a section sign, section number or '
        "range is now the section's name, or a part's name follows the link. Where proof.py resolves the predecessor "
        'citation the cited section is the same. Where it does not (a range, a member named earlier in the sentence, '
        'a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, reading) and this record '
        'does not show that each was read; the named sections are proposed as the ones the range or sign denoted. Its'
        ' numbered clauses are now bulleted, each opening with the id lists.py assigned, VM-1 to VM-6, in place of '
        'its number. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound '
        'once, refer by name): cite a section by its heading.'),
    'standards/DESIGN_MODULE.md, Design review questions': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        'Apart from the ids its items gain, only the form of a citation differs: a section sign, section number or '
        "range is now the section's name, or a part's name follows the link. Where proof.py resolves the predecessor "
        'citation the cited section is the same. Where it does not (a range, a member named earlier in the sentence, '
        'a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, reading) and this record '
        'does not show that each was read; the named sections are proposed as the ones the range or sign denoted. Its'
        ' numbered questions are now bulleted, each opening with the id lists.py assigned, DQ-1 to DQ-56, in place of'
        ' its number. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound '
        'once, refer by name): cite a section by its heading.'),
    'standards/UX.md, Review questions': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        'Apart from the ids its items gain, only the form of a citation differs: a section sign, section number or '
        "range is now the section's name, or a part's name follows the link. Where proof.py resolves the predecessor "
        'citation the cited section is the same. Where it does not (a range, a member named earlier in the sentence, '
        'a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, reading) and this record '
        'does not show that each was read; the named sections are proposed as the ones the range or sign denoted. Its'
        ' numbered questions are now bulleted, each opening with the id lists.py assigned, RQ-1 to RQ-14, in place of'
        ' its number. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity bound '
        'once, refer by name): cite a section by its heading.'),
    'standards/EXECUTIVE_BASELINE.md, Executive activates Worker': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        'Apart from its heading, which loses its step number "2.", only the form of a citation differs: a section '
        "sign, section number or range is now the section's name, or a part's name follows the link. Where proof.py "
        'resolves the predecessor citation the cited section is the same. Where it does not (a range, a member named '
        'earlier in the sentence, a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, '
        'reading) and this record does not show that each was read; the named sections are proposed as the ones the '
        'range or sign denoted. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: '
        'identity bound once, refer by name): cite a section by its heading.'),
    'standards/EXECUTIVE_BASELINE.md, Worker returns to Executive': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        'Apart from its heading, which loses its step number "3.", only the form of a citation differs: a section '
        "sign, section number or range is now the section's name, or a part's name follows the link. Where proof.py "
        'resolves the predecessor citation the cited section is the same. Where it does not (a range, a member named '
        'earlier in the sentence, a possessive), the step 4 rewrite listed the citation for reading (REWRITE.json, '
        'reading) and this record does not show that each was read; the named sections are proposed as the ones the '
        'range or sign denoted. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: '
        'identity bound once, refer by name): cite a section by its heading.'),
    'standards/EXECUTIVE_BASELINE.md, Executive disposes and checkpoints': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        '"under the cadence below" is "under [QA cadence and repair rechecks](#qa-cadence-and-repair-rechecks)" (cold'
        ' 3 of the last repair before the cut (T-009: findings 1 to 12 of the second cold review of 3.3.0-rc.9, cited'
        ' as cold 1 to cold 12, and four findings of an independent review of 3.3.0-rc.8, cited as the rc.8 review)):'
        ' the same place, named by its heading, table, id or owner instead of its direction from the citing text; '
        'what the section requires is unchanged. Its heading loses its step number, "7.". Rule: SPEC_METHOD, '
        'Reference binding (T-009; owner ruling of 1 December 2026: identity bound once, refer by name): cite an '
        'element by its id or name; IDENTITY, Stability.'),
    'standards/FOUNDATIONS.md, Foundation to law': (
        'the review of 3.3.0-rc.30 (A3): this section holds cited elements that changed, and its statement now states'
        ' that change (rc.31-repair-work/s11_holders.json); restated',
        "The section states T-009's new law or its realisation: Reference binding, the Reference check, ids for rows,"
        ' lists, discriminators and Pillars, the schema identity, `fixtures` and `what.dependencies`. The meaning '
        'changes by design. Rule: SPEC_METHOD, Reference binding (T-009; owner ruling of 1 December 2026: identity '
        'bound once, refer by name); PRODUCT_DEFINITION, Reference check.'),
}
for _key, (_why, _after) in RC31.items():
    _before = RESTATED.get(_key, (None, None))
    RESTATED[_key] = ((_before[0] + '; ' if _before[0] else '') + 'rc.31: ' + _why,
                      dict(_before[1] or {}, semantic_comparison=_after))

# rc.31: the manager, restated for its version alone, and the claims read again whose fingerprints moved with the
# restored citations (the 39 frame claims, FRAME_INPUTS.json, the README's Documents, the release note's
# Corrected method). A value of None keeps the statement the claim already has.
RC31_READ = {
    'manager stdo_toolchain': (
        'the manager of rc.30 with only its version moved (`git diff 3e80f5d68 <freeze> -- '
        'specification_methodology/v2` holds the two version lines alone); the version line names 3.3.0rc31 and the '
        'locus the manager assets of 3.3.0-rc.31; restated',
        {
            'disposition': 'superseded',
            'semantic_comparison': 'The manager source differs from 3.1.0-rc.3 in the two version lines (3.1.0rc3 to '
                                   '3.3.0rc31), in what `stdo verify` accepts and prints, in the new `stdo '
                                   'check-references`, `stdo record-names` and `stdo retarget`, in how a `urn:` '
                                   '`$schema` is resolved, in what `stdo status --verify` prints, in its help, and in'
                                   ' where `stdo bootstrap` takes the block it writes between its markers into a '
                                   "Product's AGENTS.md and CLAUDE.md. The 3.1.0-rc.3 manager wrote its constant "
                                   'BOOTSTRAP_TEXT for every Product. This manager verifies the installed basis that '
                                   "the Product Definition pins against the definition's manifest digest and writes "
                                   "the marked block of that basis's setup templates, templates/AGENTS_TEMPLATE.md "
                                   'and templates/CLAUDE_TEMPLATE.md. For a verified basis whose setup templates '
                                   'carry no marker, the releases before 2.4.3-rc.2, it writes '
                                   'FALLBACK_BOOTSTRAP_TEXT, byte-identical to the 3.1.0-rc.3 BOOTSTRAP_TEXT. It '
                                   'refuses a basis that is not installed or does not verify, saying to run `stdo '
                                   'sync --definition <definition>` first, the form the manager requires, and setup '
                                   'templates with malformed markers or two different blocks; its result adds the '
                                   "block's source, basis and digest. A Product pinned to 3.1.0-rc.3 whose files "
                                   "carry that release's block is left unchanged: the dry run and the run report "
                                   '"unchanged", and the files keep their bytes and modification times '
                                   "(bootstrap/older-*). A Product that pins this cut receives this cut's block, with"
                                   ' the entrypoint item of [standards/templates/AGENTS_TEMPLATE.md, STDO Bootstrap] '
                                   "and [standards/templates/CLAUDE_TEMPLATE.md, STDO Bootstrap]: a new Product's "
                                   'files equal the templates byte for byte (bootstrap/new-*), and the older Product '
                                   're-pinned to this cut reports "updated" and then holds its owner paragraph and '
                                   "this cut's block (bootstrap/adopt-*). `stdo verify` accepts the release URI "
                                   '`stdo://releases/<cut>/`, as `stdo resolve` does, beside the cut name and reports'
                                   ' the same result for both (repairs/verify-*); it refuses a URI that names a '
                                   'member, a query or a fragment, and a Product Definition basis URI with a query or'
                                   ' fragment is now refused, where the 3.1.0-rc.3 manager accepted it. The manager '
                                   'tests add six block tests and one verify-by-URI test to test_toolchain and three '
                                   'older-pin tests to test_repository_dogfood, which install the real 3.1.0-rc.3 '
                                   'cut; the older-pin test fails against a manager that writes one fixed block. The '
                                   'dogfood test still expects "updated" for the manager source project\'s own '
                                   'AGENTS.md and CLAUDE.md, which carry the 3.1.0 block while that project pins '
                                   'v2.5.0-rc.4, whose block differs in the item that binds the outcome, basis and '
                                   "work grant: a Product on such a 2.4 or 2.5 basis receives its release's earlier "
                                   'block where the 3.1.0 manager wrote the 3.1.0 block. `stdo check-references` is '
                                   'new (src/stdo_toolchain/reference_binding.py): it reports each breach of '
                                   "SPEC_METHOD, Reference binding in one Product's authored pages, with `--json`, "
                                   '`--cited` and optional paths, as a predicate that exits 1 on a breach where the '
                                   'definition records the adoption at `constitution.stdo.adopted` and as a measure '
                                   'that exits 0 otherwise, as PRODUCT_DEFINITION, Reference check states '
                                   '(bootstrap/adopt-check-references-*). It resolves a heading citation in either '
                                   'form, a page of the Product by a relative Markdown link with a fragment and a '
                                   'standard of the method in plain words, which names the standard of the basis and '
                                   "binds the longest heading its words carry, against the cited page's headings, "
                                   "each heading's aliases (an anchor element alone on the line directly after it) "
                                   'and its declared ids, and reports one that resolves to nothing as a dead '
                                   'citation, as it reports a link or image to a page, to a file of any other kind or'
                                   ' to a folder that does not exist, its query no part of the path and the fragment '
                                   'of a file that is no Markdown or HTML page not checked, a path that opens with '
                                   '`/`, a token shaped like a declared id that no page of the Product and no '
                                   "standard of the basis declares, and a standard's name in small or mixed letters, "
                                   "with its underscore, before a heading's words; where a cited heading moved it "
                                   "says where it is now, and its messages name the basis's heading map where the "
                                   'basis ships one. It reports a direction word that points at a place, a lettered '
                                   'step, a lettered label that "of" places by a page, section or member, a thing '
                                   'named by its place in a declared list, an ordinal and exact release versions, in '
                                   'two classes: a breach, decided from form alone, fails a predicate (a dead '
                                   'citation, a double declaration, a numbered heading or anchor, the first of '
                                   "same-word headings' anchor among them, a version in a name, the method's release "
                                   'or a value the basis or a binding place holds copied elsewhere, a section number '
                                   "beside a member the basis lists, a path with a line, an index in a definition's "
                                   'JSON Pointer), and a note rests on reading prose (an ordinal or direction, a '
                                   'number beside no listed member, a line range in prose, a version or short '
                                   'hexadecimal token that copies no binding, an unlinked citation): the report lists'
                                   ' and counts notes apart, each message says what to write where it is a real '
                                   'citation, and a note never changes the exit status. It reads a code span or '
                                   'fenced block as holding no position, while a heading, anchor, alias, id or row '
                                   'inside a fenced block, a code span or an HTML comment declares nothing. A '
                                   "generated region, which the check does not read, is the frame generator's marked "
                                   "region in its standards README beside the generator's inputs or the bootstrap "
                                   'block in a declared target, each marker alone on its line, one pair; a marker '
                                   'line anywhere else is read as text. An anchor line after the alias line and an id'
                                   " that is a heading's anchor make the report invalid. `--cited` lists every "
                                   'citation of a page, another file or a folder, a heading under any of its names, '
                                   "or an id where the check reads it as one, in a Markdown page's prose, and of a "
                                   'target that does not exist each dead citation of it the check reads, refusing one'
                                   ' that nothing the check reads names, and on an invalid page names why, says the '
                                   "listing is incomplete and exits 2; a predicate whose pages cite the method's "
                                   'standards in plain words is invalid on a store that does not hold the basis; a '
                                   'design page that declares a superseded status is a superseded record, in which no'
                                   ' exact value or dead citation is reported; a licence its package manifest '
                                   'declares is third-party text, and the one page that declares `Kind: release note`'
                                   " is the release's record. Under a predicate the check requires the names record "
                                   'current: `stdo record-names --definition <definition> --write` writes it beside '
                                   "the definition from the headings, aliases and ids of the Product's pages and the "
                                   "names of the basis's standards its plain citations bind; a name the record lists "
                                   'that no page holds any more, or an id no page whose names it keeps declares, is '
                                   'reported while something outside a record cites it, and leaves the record at the '
                                   'next `record-names --write`, listed, where nothing does, or by `--drop`; a page '
                                   'no declared surface reads keeps its entry until `stdo retarget` or `--drop`; the '
                                   'check names `record-names` where the record is missing or stale, and, for one '
                                   'removed by mistake, writing its line back. An id that leaves the record is listed'
                                   ' as withdrawn: a declaration of a withdrawn id is a double declaration whose '
                                   'remedy is a new id, `record-names` exits 1 while one is declared again, a '
                                   'citation of it is dead and names no command, and `record-names --restore <id>` '
                                   'takes one back. A names record cut short, not parseable or of another shape is '
                                   'refused by `record-names --write`, exit 2, and makes the check invalid, each '
                                   'naming its restore from version control; only `record-names --write '
                                   '--rebuild-without-withdrawn` writes over it, listing the ids it forgets. `stdo '
                                   'retarget --definition <definition> OLD [NEW] [--write]` '
                                   '(src/stdo_toolchain/retarget.py) rewrites every citation the check reads of a '
                                   'moved page, file, folder, heading or id, and of a name a heading inside a moved '
                                   'section makes where the page it went to holds the name, and re-bases the relative'
                                   ' links of a moved page or section, found by the move whether or not anything '
                                   'cites it, so each names from the new place what it named from the old, a moved '
                                   "section's link to its old page naming the old page save one to the moved heading "
                                   'or a name the section carried, leaving as written, and listing as kept, one whose'
                                   ' target is gone from the old place and resolves from the new, but for a gone page'
                                   ' the names record never listed, rewriting only the path of each and its fragment '
                                   'where it names a moved heading, a query, title, angle brackets, escapes and '
                                   'percent-encoding kept as written, moves a page the definition declares or locates'
                                   ' with the fields that name it, rewrites the path alone of a citation of such a '
                                   'page whose new page lacks a fragment the names record lists under the old, and '
                                   'lists what it could not change, reading each rewrite back before it writes and '
                                   'keeping a page in the names record while a mention in a form the check does not '
                                   'read names it; of the names record it changes only the entries of the pages a '
                                   'move names, each name the move carried leaving the old page and each page it went'
                                   ' to recorded as it stands, withdraws and restores no id, lists each change, and '
                                   'leaves as it is a record not as `record-names` writes it. It renames no anchor: '
                                   "in a heading's words, which its anchor is made from, a link's label is kept as "
                                   'written and listed as kept, its destination still rewritten, and a path written '
                                   'there as text is listed as not changed, with the alias that keeps the anchor; its'
                                   ' dry run lists what its write does, both read from one plan made before anything '
                                   "is written; the check's message at such a citation names no command and first "
                                   "gives the alias that keeps the heading's anchor, then the correction by hand, and"
                                   " a label that opens with the cited page's name is part of its citation, no "
                                   'mention; each place it keeps or does not change carries its rule. Each remedy the'
                                   ' check prints, applied as written, turns no live citation dead and leaves the '
                                   'citation it stands at live, or says it cannot; an address a remedy proposes is '
                                   'checked before it is printed, and where it would make two elements answer to one '
                                   "address, move one or give a heading an earlier heading's words, the message gives"
                                   ' the correction by hand and names the collision. `stdo retarget --write` and '
                                   '`record-names --write` write each file whole or not at all '
                                   '(src/stdo_toolchain/util.py, write_whole), `retarget` writing the names record '
                                   'after every page; where a write fails, `retarget` restores each file it replaced '
                                   'and exits 2, listing each file restored, left rewritten or not written. Each '
                                   'destination the check reads is resolved, reported or listed with its reason: a '
                                   'destination with a scheme or a host is listed as not checked, and a path or '
                                   "fragment that is, whole, a template's placeholder as not resolved. An error "
                                   "inside `check-references`, `record-names` or `retarget` that is not the manager's"
                                   ' own is reported as a defect of the manager and exits 2. A `urn:` `$schema` is '
                                   "the schema's identity: the manager resolves it to the definition schema of the "
                                   'basis the definition binds (schema_locator) when it validates a definition, '
                                   'composes definitions and plans a cohort update, and refuses a basis whose schema '
                                   'carries another `$id`; `stdo adopt` and cohort update replace a `stdo:` locator '
                                   'with the `urn:` identity of the definition schema the target ships, where it has '
                                   'one, and leave a `urn:` identity as it is. `stdo status --verify` prints the '
                                   'basis and a summary of its standards, their count, member-set digest and roots, '
                                   "and `--members` adds each standard's path and digest (definition_status); `stdo "
                                   "verify` prints the cut's identity, validity and standards summary, and "
                                   "`--manifest` the whole installed manifest. The help names the installed cut's "
                                   'entry page and its guide, says that SPEC_METHOD, Citing and checking states how a'
                                   " Product's pages cite places and what to run, and gives the command a Product "
                                   'runs before a rename or move, `stdo check-references --definition <definition> '
                                   '--cited <target>`, and those it runs after editing pages, `stdo record-names '
                                   '--definition <definition> --write`, then `stdo check-references --definition '
                                   '<definition>`, each in the form the manager requires. The tests add '
                                   'test_reference_binding and test_getting_started and tests in test_cohort_update '
                                   'and test_composition, and the calculus and traversal tests read a fixture store '
                                   'built from the v2.4.3-rc.3 tag (installed_rc3.py). Every other behaviour is '
                                   "conserved under the new version. Every reader of the check takes a page's "
                                   "Markdown structure from one CommonMark parser, markdown-it-py's CommonMark preset"
                                   ' (src/stdo_toolchain/commonmark.py), on which the manager depends '
                                   '(markdown-it-py>=4.3,<5); the offline runtime bundles markdown-it-py 4.3.0 and '
                                   "mdurl 0.1.2. The wheel's 16 package files equal the committed source, the runtime"
                                   ' conserves the 20 third-party wheels of 3.1.0-rc.3 and adds markdown-it-py 4.3.0 '
                                   "and mdurl 0.1.2, and the constraints file keeps each line of 3.1.0-rc.3's, in "
                                   'order, and adds `markdown-it-py==4.3.0` and `mdurl==0.1.2`.',
            'successor_locus': 'specification_methodology/v2 at the freeze of this cut, '
                               'src/stdo_toolchain/product_definition.py, install_bootstrap and '
                               '_basis_bootstrap_section, and src/stdo_toolchain/constants.py, BOOTSTRAP_TEMPLATES '
                               'and FALLBACK_BOOTSTRAP_TEXT, src/stdo_toolchain/cli.py, verify, status, '
                               'check-references, record-names and retarget, product_definition.py, basis_cut, '
                               'schema_locator and definition_status, src/stdo_toolchain/reference_binding.py, '
                               'src/stdo_toolchain/commonmark.py, src/stdo_toolchain/retarget.py and '
                               'src/stdo_toolchain/util.py, write_whole; the manager assets of 3.3.0-rc.31',
        }),
    'frame ac-task-a: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame ac-task-a: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame ac-task-a: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame acceptance-release: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame acceptance-release: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame acceptance-release: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame binding: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes SPEC_METHOD, Foundation to law: change management and ambiguity, whose"
        ' bytes go from 19,911 to 19,943, so its routes go from 278,336 to 278,368 bytes; its task, '
        'qualification_task, read-first set, the sections it routes and binds and the qualification column are '
        "unchanged, and the statement names none of those sizes; read again against the record's fields and the "
        'successor text, the statement holds',
        None),
    'frame binding: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes SPEC_METHOD, Foundation to law: change management and ambiguity, whose"
        ' bytes go from 19,911 to 19,943, so its routes go from 278,336 to 278,368 bytes; its task, '
        'qualification_task, read-first set, the sections it routes and binds and the qualification column are '
        "unchanged, and the statement names none of those sizes; read again against the record's fields and the "
        'successor text, the statement holds',
        None),
    'frame binding: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes SPEC_METHOD, Foundation to law: change management and ambiguity, whose"
        ' bytes go from 19,911 to 19,943, so its routes go from 278,336 to 278,368 bytes; its task, '
        'qualification_task, read-first set, the sections it routes and binds and the qualification column are '
        "unchanged, and the statement names none of those sizes; read again against the record's fields and the "
        'successor text, the statement holds',
        None),
    'frame bootstrap: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame bootstrap: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame bootstrap: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame configuration: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame configuration: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame configuration: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame dm-task-d: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes SPEC_METHOD, Foundation to law: change management and ambiguity, whose"
        ' bytes go from 19,911 to 19,943, so its routes go from 241,639 to 241,671 bytes; its task, '
        'qualification_task, read-first set, the sections it routes and binds and the qualification column are '
        "unchanged, and the statement names none of those sizes; read again against the record's fields and the "
        'successor text, the statement holds',
        None),
    'frame dm-task-d: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes SPEC_METHOD, Foundation to law: change management and ambiguity, whose"
        ' bytes go from 19,911 to 19,943, so its routes go from 241,639 to 241,671 bytes; its task, '
        'qualification_task, read-first set, the sections it routes and binds and the qualification column are '
        "unchanged, and the statement names none of those sizes; read again against the record's fields and the "
        'successor text, the statement holds',
        None),
    'frame dm-task-d: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes SPEC_METHOD, Foundation to law: change management and ambiguity, whose"
        ' bytes go from 19,911 to 19,943, so its routes go from 241,639 to 241,671 bytes; its task, '
        'qualification_task, read-first set, the sections it routes and binds and the qualification column are '
        "unchanged, and the statement names none of those sizes; read again against the record's fields and the "
        'successor text, the statement holds',
        None),
    'frame eb-task-d: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame eb-task-d: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame eb-task-d: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame member-build-assess: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame member-build-assess: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame member-build-assess: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame product-composition: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame product-composition: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame product-composition: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame rf-task-a: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame rf-task-a: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame rf-task-a: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame rf-task-b: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame rf-task-b: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame rf-task-b: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame stale-summary: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame stale-summary: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame stale-summary: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated FRAME_INPUTS.json and the README's frame index, "
        "which hold every frame, so the frame claims' source digests moved; this frame's page, its task, "
        "qualification_task, routes and binds are unchanged; read again against the record's fields and the successor"
        ' text, the statement holds',
        None),
    'frame traversal-task-f: copied section text': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes TRAVERSAL_OCCURRENCE, Foundation to law, whose bytes go from 13,679 to"
        ' 13,737, so its routes go from 213,547 to 213,605 bytes; its task, qualification_task, read-first set, the '
        'sections it routes and binds and the qualification column are unchanged, and the statement names none of '
        "those sizes; read again against the record's fields and the successor text, the statement holds",
        None),
    'frame traversal-task-f: prior qualification': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes TRAVERSAL_OCCURRENCE, Foundation to law, whose bytes go from 13,679 to"
        ' 13,737, so its routes go from 213,547 to 213,605 bytes; its task, qualification_task, read-first set, the '
        'sections it routes and binds and the qualification column are unchanged, and the statement names none of '
        "those sizes; read again against the record's fields and the successor text, the statement holds",
        None),
    'frame traversal-task-f: task': (
        "the restored citations of row 12ab (bb8011ea1) regenerated this frame's page, FRAME_INPUTS.json and the "
        "README's frame index: the page routes TRAVERSAL_OCCURRENCE, Foundation to law, whose bytes go from 13,679 to"
        ' 13,737, so its routes go from 213,547 to 213,605 bytes; its task, qualification_task, read-first set, the '
        'sections it routes and binds and the qualification column are unchanged, and the statement names none of '
        "those sizes; read again against the record's fields and the successor text, the statement holds",
        None),
    'standards/frames/FRAME_INPUTS.json': (
        'the restored citations of row 12ab (bb8011ea1) changed the digest and size of the two sections they edit in '
        "the frames that route them (binding, dm-task-d, traversal-task-f), those frames' page digests and "
        "routes_bytes, and the digest of the README's frame index that frame bootstrap binds; the statement names "
        'none of these values; read again, the statement holds',
        None),
    'standards/README.md, Documents': (
        "the frame index's total size of binding, dm-task-d and traversal-task-f is recounted after the restored "
        'citations of row 12ab (bb8011ea1); no read-first size, adopt-alone size or qualification standing moves, and'
        ' the statement names none of those sizes; read again, the statement holds',
        None),
    'release/release-note.md, Corrected method': (
        "the Size table's whole-payload and standards/ rows are recounted after the restored citations of row 12ab "
        '(325,943 words in 80 files; standards/ 292,174 in 67; bb8011ea1), and the title names 3.3.0-rc.31; the '
        'statement names none of these lines, and the owning standards that changed, SPEC_METHOD, '
        'TRAVERSAL_OCCURRENCE and WORLD_MODEL, changed in sections this record dispositions; read again, the '
        'statement holds',
        None),
}
for _key, (_why, _new) in RC31_READ.items():
    _before = RESTATED.get(_key, (None, None))
    RESTATED[_key] = ((_before[0] + '; ' if _before[0] else '') + 'rc.31: ' + _why,
                      _new if _new is not None else _before[1])

# Claims the derivation finds on this tree that the close-up proposals do not hold: the build's proposal for each,
# proposed only.
ADDED = {
    'plugins/spec/references/PRODUCT_BASIS.md, Read A Member From That Basis': {
        'disposition': 'conserved',
        'semantic_comparison': "The section's example of locating an anchor in verified bytes names ACTIVATION's "
                               'reuse owner by `#7-closed-result-and-reuse` in the predecessor and by '
                               '`#closed-result-and-reuse` in the successor, the anchor of ACTIVATION, Closed result '
                               'and reuse in this cut, whose headings carry no number (the fourth cold review of '
                               "3.3.0-rc.11, 6d75a96b2). The example selects the same section. 31 of the section's 32"
                               ' predecessor lines are byte-identical in the successor, in the same order, the other '
                               'being the line of that example, so what the section requires, permits and prohibits '
                               'is unchanged.',
        'successor_locus': 'PRODUCT_BASIS.md, Read A Member From That Basis'},
}


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for name in ('proposals', 'keys', 'conserved', 'out', 'record'):
        p.add_argument('--' + name, type=Path, required=True)
    args = p.parse_args()
    raw = args.proposals.read_bytes()
    proposals = json.loads(raw)
    keys = {row['key']: row for row in json.loads(args.keys.read_text())}
    conserved = {row['key'] for row in json.loads(args.conserved.read_text())}
    claims = proposals['claims']
    if set(claims) & set(ADDED):
        print('refused: an added claim is already proposed:', sorted(set(claims) & set(ADDED)))
        return 2
    if set(keys) != set(claims) | set(ADDED) or conserved != set(proposals['conserved_by_rule']['keys']):
        print('refused: the derived claims or the conserved-by-rule set differ from the proposals')
        return 2
    read_at = json.loads(Path(__file__).with_name('READ_AT.json').read_text())['fingerprints']
    moved = sorted(k for k, f in read_at.items() if k not in keys or keys[k]['successor_fingerprint'] != f)
    if moved:
        print('refused: changed after it was read for rc.31:', moved)
        return 2
    changed = sorted(k for k in claims if keys[k]['successor_fingerprint'] != claims[k]['successor_fingerprint'])
    unread = sorted(set(changed) - set(RESTATED))
    if unread:
        print('refused: successor text changed and not read again:', unread)
        return 2
    judgments, record = {}, []
    for key, proposal in claims.items():
        if 'semantic_comparison' in proposal:
            judgment = {'disposition': proposal['disposition'], 'semantic_comparison': proposal['semantic_comparison'],
                        'successor_locus': proposal['successor_locus']}
        else:
            text = proposal['reason'] + (' Rule: ' + proposal['rule'] + '.' if proposal.get('rule') else '')
            judgment = {'disposition': proposal['disposition'], 'semantic_comparison': text, 'successor_locus': key}
        if key in RESTATED:
            why, new = RESTATED[key]
            before, restating = dict(judgment), bool(new)
            if new:
                new = dict(new)
                for old_text, new_text in new.pop('edits', []):
                    hits = [f for f in ('semantic_comparison', 'successor_locus') if old_text in judgment[f]]
                    if len(hits) != 1 or judgment[hits[0]].count(old_text) != 1:
                        print('refused: an edit does not apply exactly once:', key, old_text[:60])
                        return 2
                    judgment[hits[0]] = judgment[hits[0]].replace(old_text, new_text)
                judgment.update(new)
            record.append({'key': key, 'disposition': judgment['disposition'],
                           'successor_fingerprint_changed': key in changed,
                           'read_again': why, 'outcome': 'restated' if restating else 'kept: the statement holds',
                           'before': before if restating else None, 'after': dict(judgment) if restating else None})
        judgment['standing'] = STANDING
        judgments[key] = judgment
    for key, added in ADDED.items():
        judgment = dict(added, standing=STANDING)
        judgments[key] = judgment
        record.append({'key': key, 'disposition': judgment['disposition'], 'successor_fingerprint_changed': True,
                       'read_again': 'a claim the close-up did not hold: the build proposes it', 'outcome': 'added',
                       'before': None, 'after': dict(judgment)})
    args.out.write_text(json.dumps(judgments, indent=1, ensure_ascii=False) + '\n')
    counts = {}
    for j in judgments.values():
        counts[j['disposition']] = counts.get(j['disposition'], 0) + 1
    value = {'kind': 'stdo.rc31-rekeyed-proposals/1', 'standing': STANDING,
             'proposals': {'path': str(args.proposals), 'sha256': sha(raw)},
             'derived_on': {'keys': str(args.keys), 'keys_sha256': sha(args.keys.read_bytes()),
                            'conserved': str(args.conserved), 'conserved_sha256': sha(args.conserved.read_bytes())},
             'claims': len(judgments), 'added': sorted(ADDED),
             'read_at': {'path': 'READ_AT.json', 'claims': len(read_at)}, 'conserved_by_rule': len(conserved), 'counts': counts,
             'successor_fingerprint_changed': changed, 'read_again': record,
             'judgments': {'path': str(args.out), 'sha256': sha(args.out.read_bytes())}}
    args.record.write_text(json.dumps(value, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({'claims': len(judgments), 'counts': counts, 'fingerprint_changed': len(changed),
                      'read_again': len(record), 'restated': sum(1 for r in record if r['after']), 'added': len(ADDED),
                      'judgments_sha256': value['judgments']['sha256']}))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
