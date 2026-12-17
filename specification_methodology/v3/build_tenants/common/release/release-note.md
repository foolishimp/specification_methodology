# STDO 3.3.2

Kind: release note

This release belongs to public line **STDO 3.3.2**; the title names the
version of its immutable cut. The release record of the cut names its tag,
commit and manifest digest and each asset with its digest. Its exact native
predecessor is the immutable cut `specification_methodology/v3.3.1-rc.1`
(commit `ce00962afd617fccf3e6d073921b4ffe3ba226d2`), which the version-line
selector `specification_methodology/v3.3.1` names. Earlier releases remain
immutable.

Changes since 3.3.1-rc.1 states what this release changes since its
predecessor 3.3.1-rc.1. Repairs since 3.3.0-rc.31 states what 3.3.1-rc.1
repaired since 3.3.0-rc.31; where this release changes one of those
repairs, Changes since 3.3.1-rc.1 says so. Every other section of this note
states what 3.3 changes since 3.1.0, for a Product that arrives from a 3.1
release.

## Changes since 3.3.1-rc.1

This release repairs the manager of 3.3.1-rc.1 and changes one standard,
PRODUCT_DEFINITION, at its Reference check. No frame and no other standard
changes. Purpose Context and STDO Skills change only in the release they
name and in their indexes, rebuilt on this cut. The changed wording of the
Reference check was written under the owner's delegation of these repairs:
it is a delegated technical choice, not yet accepted by the owner.

This is the first `stable-v1` cut of STDO 3.3. Each Product it ships has one
annotated tag, `specification_methodology/v3.3.2`, `purpose_context/v3.3.2`
and `stdo_skills/v3.3.2`, with no candidate ordinal and no selector of its
own: `stdo://channels/3.3.2` resolves to the cut itself. The manager's wheel
version is the version, `3.3.2`.

The repairs, by the nine items of the work that made them:

- The check on a large Product. `check-references` reads a page in time that
  grows with the page's length, not with its square: four reads that went
  back over a page for each link, note, value or breach are gone. On a
  Product of some 700 files whose generated pages run to tens of megabytes,
  where 3.3.1-rc.1's check could run for hours, it finishes in minutes. Its
  report on the method's own Product is unchanged by it.
- No symlink below the root decides a verdict. Every read below the
  Product's root treats a symlink there as one no reader follows: a member
  of a `standards` folder, the names record, a `specification` folder or a
  definition file when one tree is told from another, and `retarget`'s tests
  of an old place, a new place and a declared move among them, where
  3.3.1-rc.1 followed it in eighteen reads. A citation whose path runs
  through such a symlink cites no page and no name: the check lists it as
  not resolved, `--cited` does not list it, and `retarget` lists it as not
  changed under the rule `symlink`.
- Footnotes and front matter. A page is read as CommonMark renders it, with
  GitHub's footnotes and front matter the only forms beyond it. A footnote
  marker such as `[^1]` and its definition `[^1]: Ibid.` cite no file, and
  the footnote's body is read as Markdown. Front matter is read as code, so
  only exact values in it are reported, as notes; its delimiters may carry
  trailing spaces or tabs.
- The cost of `retarget`. `retarget` no longer parses a citing page again
  for each citation it rewrites, and keeps no page it reads back: a move of
  the method's most cited page, with 656 citations, takes seconds and a
  tenth of the memory, where 3.3.1-rc.1 took some forty seconds and more
  than a gigabyte.
- Findings of the text scan are notes. What the check finds by matching
  words or values in free text, in prose, in code or in a data file's
  values, is a note and never changes the verdict or the exit status:
  `version-in-name`, `release-version`, `content-digest`, `section-number`
  and `line-range` are never breaches, and `ordinal` is a breach only as an
  index into a list in a JSON Pointer of the Product Definition. A dead
  citation, a second declaration, a numbered heading and a numbered anchor
  stay breaches, decided from what the Product declares. A numbered
  heading's anchor, or the anchor of a heading whose words another heading
  of its page holds, is a `numbered-anchor` breach by its form, whatever it
  resolves to, in a destination a page declares: a link, an image, a
  reference definition, text written as a link, a path in angle brackets, an
  autolink, an HTML element's destination and a Product Definition field. In
  a bare path and in other text it is a note.
- Messages. One function writes every message and remedy from the typed
  cause the check detected. A citation of a page the names record does not
  list names no command, and its correction is by hand; so does a citation
  that a stopped or second run of a move left naming the old place. The
  table of the schema's reference fields is generated from the basis's
  schema.
- Write faults. A failure during a restore stops no other restore and
  replaces no cause. A failed `retarget` names each file of its plan once,
  and a file it cannot read again with the reason; a file it cannot read
  again before its writes is refused and named. The writer syncs the folder
  after each rename. `record-names` writes over only the record its one read
  found, and names a temporary file it leaves on an interrupt. The write
  outcomes are claimed for one fault: what a run observes after a second is
  reported as a best effort.
- Lesser verdict edges. No read opens a special file: a path is classed
  before it is read, so a page or a manifest that cannot be read is named,
  not a defect of the manager, and a folder or a special file, such as a
  named pipe, at the names record's path makes the report invalid whatever
  the standing, naming what stands there. A paragraph ends at a blank line
  whatever line end the page writes. A JSON string's escapes are read once,
  so a path written with escapes is read as its plain spelling. Words that
  two headings hold cite neither, whatever anchor each took.
- The release tools. The tools that cut and publish a release take one
  release identity, a candidate's or a stable cut's, and every record they
  write carries it. The public cohort record names no machine path, and a
  publication after a checks-only run shares no output with it.

A move re-bases the moved text's own relative links only on evidence of
where they were written from. The names record keeps, under each heading of
each page, a digest of the page's relative links as written. `stdo
record-names --definition <definition> --write --receipt <old page>`, run
while the text stands at its old place, gives that page's move basis, one
value. `stdo retarget --definition <definition> <old> <new> --from-record
<value> --write` re-bases the moved page's or section's own relative links
where that value is the record's for the old page and the record shows them
as written there. Otherwise, as for a completed move run again, a names
record put back from an earlier version, no record, no value or another, it
holds: it writes nothing, in a dry run alike, exits 2, and names each link
and citation it would change, the record that would decide and the
correction by hand. A move that re-bases no own link, as one within a
folder, needs no value. The steps are in
[PRODUCT_DEFINITION, Citers, names record and moves](../standards/PRODUCT_DEFINITION.md#citers-names-record-and-moves).

Verdicts that change against 3.3.1-rc.1, on the same pages:

- A predicate that failed only on a finding of the text scan, such as a
  release version, a content digest, a section number, a line number or an
  ordinal in prose, passes: each is now a note, and a note never fails the
  check.
- A page with a GitHub footnote, which 3.3.1-rc.1 reported as a dead
  citation of a file such as `Ibid.`, passes.
- In a Product Definition field, the anchor of a heading whose words another
  heading of its page holds, such as `#frames` or `#frames-1`, is a
  `numbered-anchor` breach, where 3.3.1-rc.1 reported none. Give the heading
  meant an alias of its own and name the alias there. A numbered heading's
  anchor in a field was a breach already.
- A `retarget` whose move re-bases the moved text's own links, given no
  value, holds, exit 2, and writes nothing, where 3.3.1-rc.1 wrote the move;
  a folder's move whose text holds relative links among them. A names record
  an earlier manager wrote holds no digest of the links, so a move on it
  holds `missing` until this manager's `record-names --write --receipt <old
  page>` runs before the text moves.
- A folder or a special file at the names record's path makes the report
  invalid, exit 2, on a Product that has not recorded adoption too, where
  3.3.1-rc.1 read it as no record. Move it aside, then restore or write the
  record as the message says.
- On a Product with a symlink below its root, a verdict that depended on
  what the symlink points to can change, since this manager follows none.

What this release does not repair, each with what to do:

- Do not run an earlier manager's `retarget --write` on a Product whose
  names record this manager wrote. The earlier manager rewrites the
  citations and the moved text's own links once, refuses to change the names
  record ("not as stdo record-names writes it") and exits 1. This manager
  then holds that move `obsolete`, with or without the value taken before
  it, and the check reports the record not current (exit 2). To recover, run
  the `stdo record-names --definition <definition> --write --drop <old
  page>` line the hold prints; the check then passes. Run every move with
  this manager.
- A hold prints the command it was given as its remedy, so a dry run's omits
  `--write` and a write's carries it. Run the printed line as printed.
- A numbered anchor in a destination a page declares is a breach whatever it
  resolves to, a target outside the Product included. Cite the heading's
  words, link to a plain anchor, or write the address as a bare path, which
  is a note.
- A namesake's anchor, such as `#notes-1`, cited in a release, evidence or
  superseded record is not reported, since the check resolves no citation
  there. History kept in place needs nothing; to have such a citation
  judged, move the page out of the record's place.
- Beyond CommonMark the check reads GitHub's footnotes and front matter
  only; another dialect's form is read as CommonMark and can be reported as
  a dead citation or anchor. Write the form in CommonMark.
- A citation whose path runs through a symlink below the Product's root
  cites no page and no name, so `record-names` and `retarget` drop a page's
  names that only such a citation still names. Write the path without the
  symlink, or rewrite it by hand after a move.
- The method's own names record holds no digest of the links, so a move
  inside the method's own Product that re-bases own links holds until
  `record-names --write --receipt <old page>` gives the value before the
  text moves.
- `retarget` reads a page that holds a link reference definition, or a
  citation in a heading or beside `<`, again for each citation it rewrites
  there, so such a much-cited page takes longer to move; the result is the
  same.
- An edit another process makes between `retarget`'s last comparison of a
  file and its rename of the new bytes over it is replaced unseen, and an
  interrupt inside the creation of a writer's temporary file can leave that
  file, `.<name>.<random>.tmp`, unnamed in the folder of the file it was to
  replace; no other file changes. Write a Product with one process at a
  time, and remove such a file.
- `retarget`'s write outcomes hold for one writer of a Product at a time.
  Two runs of one move at once can leave the Product half-moved, which
  `check-references` reports; run `stdo check-references --definition
  <definition>` before any rerun, as a stopped run's message says.

## Repairs since 3.3.0-rc.31

3.3.1-rc.1 repaired the manager, Purpose Context and Getting Started of
3.3.0-rc.31 and changed no standard and no frame. In the manager's
`check-references`, `record-names` and `retarget`:

- A line ends only at a line feed, a carriage return and a line feed, or a
  lone carriage return, so a citation after U+2028 or another Unicode
  separator is checked and reported at the line a text editor shows.
- A page opens with front matter only where its first line is `---` and
  each line up to a closing `---` or `...` is a YAML entry, a line indented
  under one, an item, a comment or a blank line; any other opening `---`
  is a thematic break, and the citations after it are checked.
- Where two headings read `Notes`, the second holds the anchor `notes-1`, as
  GitHub gives it, and a citation of `#notes-1` is a `numbered-anchor`
  breach.
- A byte order mark that opens a page is no part of its first line, so the
  page's anchors resolve, and `retarget` writes the mark back.
- A package manifest that opens with a byte order mark is read, so the
  licence it declares makes the licence or notice file beside it
  third-party text, which the check lists and does not check; 3.3.0-rc.31
  could not parse that manifest and checked the file as the Product's own.
- A package manifest that is a symlink below the Product's root, or lies
  below one, is not read and declares no licence, so the licence or notice
  file beside it is checked; 3.3.0-rc.31 read the manifest through the
  symlink and, where the manifest it points to declares a licence, did not
  check that file.
- The frame generator's inputs, `standards/frames/FRAME_INPUTS.json`, and
  the method's member `standards/SPEC_METHOD.md` decide nothing where they
  are a symlink below the Product's root or lie below one: the README of
  that `standards` folder has its marked regions checked, and neither the
  tree that holds the member nor a plugin manifest beside it is taken for
  the method's own payload. 3.3.0-rc.31 followed the symlink, so its
  verdict there can differ.
- A declared surface, and a path a command names, is found only by its
  names as written, letter case included, on a case-insensitive volume too.
- A citation of a folder, of a file that is no page or of a page that is
  not UTF-8 text resolves where it names no fragment, where 3.3.0-rc.31
  stopped with a defect of the manager; a fragment of a page that cannot
  be read makes the report invalid, naming the page.
- A citation whose path runs through a symlink below the Product's root is
  listed as not resolved, with that reason, and `retarget` lists it as not
  changed, under the rule `symlink`.
- `retarget --write` compares each file with the bytes it read just before
  it replaces it and stops at a file another hand changed, which it leaves
  as that hand left it. On that and on every other exception inside its
  writes, an interrupt among them, it decides from the writer's own
  temporary file which renames happened, restores each file it replaced
  that still holds what it wrote, lists any whose restore fails too, and
  exits 2. Its message says that a file is as it was only where the file
  holds the bytes the command read, and that the Product is as before the
  command only where every file of its plan does. It names each file it
  cannot read again so, with the error, and does not take a failed read
  for another hand's change.
- `record-names --write` exits 2 and writes nothing where another hand
  changed the names record after the command read it. Where a failed write
  leaves a record it cannot read again, it says so, with the error.

In Purpose Context:

- A scoped claim stands on ground digests recomputed from the delivered
  text, so a stale `GROUNDS.json` refuses the claim.
- A scoped claim whose record marks it complete over fewer members than its
  closure is refused.
- The scoped-claim command runs under the default temporary folder of
  macOS, which lies under the symlink `/var`.
- The archive of Purpose Context holds no per-release target of an earlier
  cut.

In Getting Started,
[Prerequisites](../plugins/spec/references/GETTING_STARTED.md#prerequisites)
state that Git must be on the path,
[New Project](../plugins/spec/references/GETTING_STARTED.md#new-project)
makes the Product's folder a Git repository where it is not one, and the
block of
[Monitor And Help Triage](../plugins/spec/references/GETTING_STARTED.md#monitor-and-help-triage)
lists the tickets with `$STDO_PYTHON`, so it runs on a Mac without `rg`,
which 3.3.0-rc.31 called.


## Frames are declarations

Each frame under `standards/frames/` is the declaration of one reference
frame, in the form of REFERENCE_FRAME's
[minimal frame declaration](../standards/REFERENCE_FRAME.md#minimal-frame-declaration):
its twelve parts, in that order, are each filled by links to the owning
sections. A declaration copies no section and states no rule; the owning
sections decide. The manifest `standards/frames/FRAME_INPUTS.json` records
the path, digest and size of each section a declaration routes to, binds or
links, and no digest of a whole member, so an edit outside every named
section leaves every declaration current. Every page is generated from it.

The release ships 15 frames. The 13 frames of 3.1.0 remain, each as a
declaration. Two are added, as slices over existing sections with no new
rule: [`ticket-build`](../standards/frames/ticket-build.md), for building
one admitted ticket, and
[`candidate-evaluate`](../standards/frames/candidate-evaluate.md), for
evaluating one claim about one exact candidate. The entry frame keeps its
path, [`standards/frames/bootstrap.md`](../standards/frames/bootstrap.md),
with a short orientation above its parts; a product definition that names
this entry point needs no change.

The standards' `README.md` has a new section,
[Reference frames](../standards/README.md#reference-frames). It opens with
the rule for a frame whose selected context does not fit the actor's
capacity: silent omission to fit is never a remedy, and the remedies are
those of the common Over capacity line, which [ACTIVATION, Construction steps](../standards/ACTIVATION.md#construction-steps),
Fit, owns. It says what it is to adopt a frame: an actor's
selection of a frame for one piece of work, which grants no authority and
is not Product adoption. Its subsection
[Common parts of every shipped declaration](../standards/README.md#common-parts-of-every-shipped-declaration)
is the only part of the README an actor reads to adopt a frame. It gives
the terms read first, acquire when material, routes, named rows and sizes;
it states once the lines that every declaration shares, and each
declaration points there; and it lists the 14 routes common to every frame,
each with what its section decides. Its generated
[frame index](../standards/README.md#frame-index) lists each declaration
with its task, the size of its read-first set, its total size, the bytes to
adopt it alone and its qualification standing, and states what adopting
`candidate-evaluate` adds to `ticket-build` and the reverse.

## How an actor reads the method, since 3.1.0

- A frame of 3.1.0 held the copied text of its sections, and an actor read
  the frame. A frame of this release is a page of routes. To adopt one, an
  actor reads the README common parts once, then the frame's page and the
  routes it marks to read first, and acquires each other route only when
  the task makes it material. The manifest bounds each read-first set at
  20,000 bytes and the bytes to adopt a frame alone at 44,000; the frame
  index gives each frame's figures.
- The bootstrap block's item that loads the bootstrap entrypoint, in the setup templates
  [`AGENTS_TEMPLATE.md`](../standards/templates/AGENTS_TEMPLATE.md) and
  [`CLAUDE_TEMPLATE.md`](../standards/templates/CLAUDE_TEMPLATE.md), which
  `stdo bootstrap` writes into the `AGENTS.md` and `CLAUDE.md` of a Product
  that pins this release, now ends: "when your packet names the frame to adopt
  on an exact basis its assigning authority verified, adopt that frame
  instead of the entrypoint, unless the procedure that governs your work
  requires the entrypoint, as [SPEC_METHOD, Procedures](../standards/SPEC_METHOD.md#procedures) does when
  bootstrapping a project or repricing a requirement surface". In 3.1.0
  every actor loaded the entrypoint first. The README common parts say the
  same, link
  [SPEC_METHOD, Procedures](../standards/SPEC_METHOD.md#procedures), and
  say that the actor still binds that basis; the skills `stdo-help` and
  `stdo-work` and Getting Started name the same alternative and the same
  exception.
- Each frame names its own read-first set. `ticket-build` reads first the
  default flow, recording before return, evaluation criteria and
  non-closure conditions, test case authority, construction availability,
  transition evidence, core values, the work result, and citing and
  checking pages; `candidate-evaluate` reads first [EVALUATION, Separation](../standards/EVALUATION.md#separation), [EVALUATION, Independent assessment](../standards/EVALUATION.md#independent-assessment) and [EVALUATION, Review results](../standards/EVALUATION.md#review-results), RF-007, the
  minimal evaluation result, recording before return and core values.
- There are two ways to cite a place, and an element is cited by its id: a
  page cites a section of its own Product by a relative Markdown link, such
  as `[PRODUCT, Product Terms](../PRODUCT.md#product-terms)`, and a standard
  of the method in plain words, the member's name and the heading's words
  as written, capitals included, such as SPEC_METHOD, Procedures;
  SPEC_METHOD, Citing and checking, states them. Headings carry no numbers, and no page of the release
  cites a section by number, a part by its position or a line by its
  number.

## Pages bind by name

[SPEC_METHOD, Reference binding](../standards/SPEC_METHOD.md#reference-binding)
is new law for every authored page of a governed Product. A page depends on
a stable name, never on a release version, a content digest or a position:
it cites a member or page by its name, a section by its heading and an
element by its id. The Product Definition binds the basis once, at
`constitution.stdo.basis`, and every other page calls it the basis. Each
other exact identity the Product depends on has one binding place that the
definition holds or locates, such as a package manifest. Exact values
appear otherwise only in records a tool generates, in evidence and in a
release's record. An id is never renumbered or reused, and a repetition a
reader needs is generated from its binding place. A cited heading that is renamed keeps
its earlier anchor as an alias on the line directly after it, so a rename
changes no citation, and the names record makes the check report a rename
that leaves no alias, in the Product's pages or in a cited standard of a
basis it moves to; a design record whose status is superseded keeps the
identities and citations it was decided with.

Adoption: a Product records that it has adopted the rule in its Product
Definition, at `constitution.stdo.adopted`. The definition template records
it, so a Product made from that template keeps the rule from its first
page. A Product governed on an earlier basis moves its basis to this
release, is measured by the reference check, repairs its pages under its
own admitted work item, and then records its adoption, in the order
[Moving an existing Product](#moving-an-existing-product) gives; until a
Product records it, the reference check measures that Product's pages and
is no predicate over them. A Product that records adoption keeps a names
record beside its Product Definition, which the check judges a renamed or
removed heading, page or id by: after editing pages, it runs
`stdo record-names --definition <definition> --write`, then
`stdo check-references --definition <definition>`, and until it
writes the record the check's report is invalid and names that command. A
predicate run on a store that does not hold its basis is invalid where its
pages cite the method's standards in plain words, and names `stdo sync`,
which installs it. The bootstrapping procedure, the routes
for writing a specification artifact, the `bootstrap`, `ticket-build` and `member-build-assess` frames
and Getting Started's New Project route to the rule.

The check reports two classes. A breach, decided from what the Product
declares, such as a dead citation, a numbered heading or a numbered anchor
in a link, fails a predicate. A note is what the check finds by matching
words or values in free text, such as an ordinal in prose, a copied release
or a content digest: the report lists and counts it apart, its message says
what to write where it is a real citation, and it never fails the check.

The check does not decide two things that only meaning tells apart from
domain prose, an ordinal before a noun that names neither a part of a page
nor an element kind and prose that names a section's subject without a
citation form; an author cites such a thing by its id or by a link, as
[PRODUCT_DEFINITION, Reference check](../standards/PRODUCT_DEFINITION.md#reference-check)
states.

The method keeps the rule in its own payload:

- Headings lose their numbers, and every section reference of the
  standards, the plugin and the templates names the heading: by a link
  within its own page, and with the member's name where it cites
  another.
  SPEC_METHOD's section Evidence is retitled Evidence of claims and keeps
  `evidence` as its alias, so a citation of the earlier heading still
  resolves.
- Each row of a family table carries an id in a first Id column, and its
  consumers cite the row by that id. CONFORMANCE's discriminators are cited
  by their ids, and the pillar contributions take ids of their own, which
  FOUNDATIONS, Foundation to law lists.
- The templates ask for the binding, not a copied value: the frame-basis
  template names the basis the Product Definition binds and the member's
  entry in the installed release's manifest, and the composition contract
  template names the binding that holds the selected basis.
- Getting Started's New Project recipe takes the release from one variable,
  `STDO_VERSION`, set to the version this note's title names, and derives
  the tag, the asset names and the directories from it. The documentation
  pages, HOST_BINDING, IDENTITY and RELEASE name no exact release; IDENTITY's
  and RELEASE's examples use placeholders.

## Moving an existing Product

A Product governed on an earlier basis moves to this release under its own
admitted work item, in this order:

1. First run `stdo sync --definition <definition>`: where the selected
   store does not hold the Product's current basis, as a fresh store does
   not, it installs that basis, which `stdo adopt` reads and refuses when
   it is not installed. From another version line, set
   `constitution.stdo.selector` to this line's selector,
   `stdo://channels/3.3.2`, by hand, as
   [New Project](../plugins/spec/references/GETTING_STARTED.md#new-project)
   binds it, since `stdo adopt` resolves within the selector's line. Then
   `stdo adopt --definition <definition> --dry-run`,
   `stdo adopt --definition <definition> --accept-plan-sha256 <digest>`,
   where `<digest>` is the `plan_sha256` the dry run printed, and
   `stdo sync --definition <definition>` move and install the basis.
2. Run `stdo check-references --definition <definition>`. Until the
   Product records adoption it measures the pages, lists each breach and
   each note and exits 0.
3. Rewrite each citation of a numbered heading or anchor of the earlier
   release to the heading that
   [the heading map](../plugins/spec/references/HEADING_MAP.md) gives: a
   generated table from each numbered heading of 3.1.0, at every level of
   its standards, frame pages and plugin pages, to the page, heading and
   anchor that hold its section in this release. A numbered anchor keeps no
   alias, so its citation is reported as dead, with the place the map gives;
   a section number on a line that names the member is given the heading
   the line names after it, or the one the map gives; a number on a line
   that names no member is told to name one.
4. Repair every other breach by name, and read each note: the basis is
   called the basis, and an exact identity moves to its one binding place.
   A definition made
   from the 3.1.0 template holds
   `"entrypoint": "#/constitution/entrypoints/0"` under
   `constitution.agent_bootstrap`, a JSON Pointer to the member's index,
   which the check reports as an `ordinal` breach: name the member by its
   `uri`, `"entrypoint": "standards/frames/bootstrap.md"`, as this
   release's template does. Read each note once; where one is a real
   citation, write the heading, row or id it stands for, as its message
   says.
5. Record the adoption, `"adopted": ["reference-binding"]` in
   `constitution.stdo`, run
   `stdo record-names --definition <definition> --write`, then
   `stdo check-references --definition <definition>`, which is now a
   predicate over the pages. The move is done when it reports 0 breaches;
   notes do not fail it.

## Breaking changes

- A frame file no longer contains the text of the sections it names. A
  consumer, tool or index that read section text out of a frame file must
  follow the frame's routes to the owning sections of the same cut. No
  compatibility copy is shipped. A frame's earlier qualification does not
  carry over to its declaration.
- A heading's anchor no longer starts with its number. A link or tool that
  named a section of 3.1.0 by a numbered anchor must name it by the anchor
  of its heading, and one that cited a family-table row, discriminator or
  list item by its position must cite its id. A numbered anchor is kept as
  no alias; the reference check reports each citation of one as dead.
- The value that
  [TRAVERSAL_OCCURRENCE, Closed profile signature](../standards/TRAVERSAL_OCCURRENCE.md#closed-profile-signature)
  fixes for `calculus_signature_schema_clause_ref` is the calculus member's
  URI plus `#signature`, the anchor of
  [AXIOMATIC_CALCULUS, Signature](../standards/AXIOMATIC_CALCULUS.md#signature).
  It named the numbered anchor of that heading in 3.1.0. A profile basis
  record that holds the earlier value fails that clause, and the record's
  identity, a digest of its canonical bytes, changes when it is built again.

## Changes to the standards

- [PRODUCT_DEFINITION, One constitutional surface and version boundary](../standards/PRODUCT_DEFINITION.md#one-constitutional-surface-and-version-boundary)
  names the frame declarations among the derived surfaces it governs and
  gains a staleness clause: "a frame declaration carries, in the manifest
  `frames/FRAME_INPUTS.json`, the path and section digest of each section
  it routes to or binds. A change to any of those digests is the source
  change that makes it stale under that law, as is a route or bind that no
  longer resolves, and it must be regenerated or explicitly re-accepted
  before an installation treats it as current."
- [PRODUCT_DEFINITION, Reference check](../standards/PRODUCT_DEFINITION.md#reference-check)
  is new: it states the manager's check of
  [SPEC_METHOD, Reference binding](../standards/SPEC_METHOD.md#reference-binding).
- [FOUNDATIONS, Results](../standards/FOUNDATIONS.md#results) gains five
  subheadings, from [Core values](../standards/FOUNDATIONS.md#core-values)
  to the foundation-to-law table.
  [ACTIVATION, Context construction under an envelope](../standards/ACTIVATION.md#context-construction-under-an-envelope)
  gains eight, from Qualified-reference guidance to Joined laws, and
  [ACTIVATION, Totality and refinement](../standards/ACTIVATION.md#totality-and-refinement) gains
  [Hard stops](../standards/ACTIVATION.md#hard-stops) and Reconfiguration, and
  [ACTIVATION, Cost and proportionality](../standards/ACTIVATION.md#cost-and-proportionality)
  gains [Proportionality relation](../standards/ACTIVATION.md#proportionality-relation)
  and Proportion in design, execution and cost.
  [SDLC_DEFAULTS](../standards/SDLC_DEFAULTS.md) gains two,
  [Recording before return](../standards/SDLC_DEFAULTS.md#recording-before-return)
  and [Resuming work](../standards/SDLC_DEFAULTS.md#resuming-work); a
  declaration routes to these parts.
- [ACTIVATION, Construction steps](../standards/ACTIVATION.md#construction-steps),
  Fit, records the fit measurement, the capacity and the comparison
  before the read on the durable result and evidence surface the admitted
  contract names. Output read to locate material, such as a heading listing
  or a search result, counts toward the measured boundary at the bytes
  returned unless that boundary excludes it. A result that states a fit
  claim for a measured boundary states the step's fit judgment beside it.
- [ACTIVATION, Acquisition](../standards/ACTIVATION.md#acquisition) states
  the extent of an owning section: from its heading to the next heading at
  its own level or shallower, where a line inside a fenced code block is
  never a heading. It gives the call, from the installed release root, of
  the plugin's reader `plugins/spec/scripts/read_basis.py read --heading`,
  which returns one section of a verified basis by that rule and refuses a
  basis that fails verification. Where the named basis fails
  verification, the actor may read the members installed under its URI
  only to word the refusal.
- [ACTIVATION, Transition evidence](../standards/ACTIVATION.md#transition-evidence)
  adds the candidate's authors, adopted contributions included, to what a
  reviewable transition identifies, so that an assigning authority can tell
  who may not assess the candidate independently.
- [EVALUATION, Independent assessment](../standards/EVALUATION.md#independent-assessment) has
  the assessor record its expectations on the durable result and evidence
  surface of its admitted contract before it opens the candidate.
- [SPEC_METHOD, Reference binding](../standards/SPEC_METHOD.md#reference-binding)
  is new, as [Pages bind by name](#pages-bind-by-name) states.
- [RELEASE, Coordinated release-matched asset cohorts](../standards/RELEASE.md#coordinated-release-matched-asset-cohorts)
  says that generated frame declarations route to their exact owners and
  are not independent semantic authorities.
- [TICKETS, Recommended shapes](../standards/TICKETS.md#recommended-shapes) says that each
  recommended shape carries the `title` field in its level-one heading.
- [GLOSSARY, Labels with several senses](../standards/GLOSSARY.md#labels-with-several-senses)
  gains two rows for senses of adoption: an actor's selection of a frame for
  one piece of work, not Product adoption, owned by the README's Reference
  frames; and a contribution adopted into a realised subject, which is
  authorship of it, owned by [EVALUATION, Independent assessment](../standards/EVALUATION.md#independent-assessment).
- The standards' `README.md` lists the SDLC default first among its routes;
  its routes table sends an actor that adopts frames to Reference frames and
  the frame index; its list of installed members describes frame
  declarations, which link each task's routes and binds to their owning
  sections and copy none; and its Product composition frame routes to
  [PRODUCT_DEFINITION, Recursive discovery and explicit composition](../standards/PRODUCT_DEFINITION.md#recursive-discovery-and-explicit-composition) and is a declaration, not automatic permission or
  semantic sufficiency.
- The setup templates `AGENTS_TEMPLATE.md` and `CLAUDE_TEMPLATE.md` change
  their bootstrap block's entrypoint item, as
  [How an actor reads the method, since 3.1.0](#how-an-actor-reads-the-method-since-310) states. Their block gains
  an item: after an edit to the Product's pages, run
  `stdo record-names --definition <definition> --write`, then
  `stdo check-references --definition <definition>`, and commit when the
  check reports no breach. The Product Definition
  template names its schema by identity, as
  [Changes to the manager](#changes-to-the-manager) states.

## Changes to the plugin

- The skills `stdo-help` and `stdo-work` tell an actor to enter on the
  entry frame, or on the frame its packet names on an exact basis its
  assigning authority verified unless the procedure governing the work
  requires the declared entrypoint, and to adopt it in the README's sense:
  read what it marks to read first, and acquire each other route when the
  task makes it material. `stdo-help` treats a complete basis that its Product
  owner has not accepted as a draft: it returns the draft for ratification
  and names that decision and its owner as the next step. `stdo-work`
  returns the candidate's authors, adopted contributions included, as
  ACTIVATION, Transition evidence asks.
- `references/REFRESH.md` lists all 15 frames in its registry and says how
  to adopt a loaded declaration.
- `references/HEADING_MAP.md` is new and generated: a table from each
  numbered heading of the predecessor's standards, frame pages and plugin
  pages, at every level, to the page, heading and anchor that hold its
  section now, which the reference check reads for its messages. The page
  states how it is generated.
- `references/PRODUCT_BASIS.md` verifies the selected definition with
  the compact source reader, `scripts/read_basis.py check`, and requires its
  `"status": "checked"`; the reader prints the verified identities and not
  the basis's member inventory. [GETTING_STARTED, Get Ready To Work](../plugins/spec/references/GETTING_STARTED.md#get-ready-to-work)
  gives the same command, before and after `stdo sync`, and its list of
  what to resolve before acting names the frame a packet names beside the
  entrypoint, with the same exception.
- `references/COORDINATED_HANDOFF.md` states, with no version name, that a
  loaded skill cannot amend the method its Product selects.
- `scripts/read_basis.py` reads a renamed heading's alias, an id at the
  opening of a paragraph and a paragraph's line that opens with `<`, such as
  a wrapped code span, and still refuses a member where an HTML block could
  hide a heading;
  [COORDINATED_HANDOFF, Compact Source Acquisition](../plugins/spec/references/COORDINATED_HANDOFF.md#compact-source-acquisition)
  states each form it reads and each it refuses. It gives an earlier
  name the anchor the check gives it where the words hold an inline link,
  an image, an autolink or an entity, or letters not composed.
- `references/GETTING_STARTED.md` and `references/COORDINATED_HANDOFF.md`
  give the `status` command with the `--definition` argument it requires.
- `references/GETTING_STARTED.md` describes frames as declarations. Its New
  Project bootstrap installs the assets listed under Distribution, extracting
  the Purpose Context and STDO Skills archives side by side where 3.1.0
  extracted one archive of five Products, and its template copy writes
  owner-writable copies and copies the Product page with the definition and
  the frame basis, since the definition's bounded context cites that page's
  Product Terms heading. Its host-binding section asks for a Skills
  distribution that binds the selected cut. Its context section selects the
  `sdlc-workflow/1` entry that binds the native source of the selected cut,
  where 3.1.0 named its own cut. Its visual route says that the
  `stdo-project` route comes from a Skills distribution only where that
  distribution binds the selected cut. Its New Project recipe states
  the interpreter it needs once, under Prerequisites, and runs every Python
  step with `"$STDO_PYTHON"`; it works from the Product's own directory, `STDO_PRODUCT_DIR`, binds
  the basis with its manifest digest and the version line's selector by a
  stated step, and names `standards/README.md` as the installed cut's entry
  page. The recipe runs in a subshell, so a failed step leaves the reader's
  shell open, and writes a launcher that runs the manager on the recipe's
  store; a later shell reaches the install through it by the block that
  follows the recipe, and the Skills installer takes it as the manager.
  The recipe stops before it downloads anything where an earlier run's
  manager environment or companion directory exists, and a reader with
  nothing installed sets the version from this release note's title.

Three requirements of this method's source project change. SDLC-08 requires
each shipped frame to be a declaration with the parts of the minimal frame
declaration, whose every route, bind and link resolves to an owning section
of the same release, which copies none, and whose recorded digests and
sizes match the frame manifest. QF-08 says that the skills project the
single owners and that the generated frames are declarations routing to
them. The new Reference Binding Requirement asks the method to state at one
owning section how an authored page refers to what it depends on, and to
keep that rule in its own payload.

## Changes to the manager

`stdo check-references --definition <definition> [--json] [--cited <target>] [<path> ...]`
is new, stated at
[PRODUCT_DEFINITION, Reference check](../standards/PRODUCT_DEFINITION.md#reference-check).
It reports each breach of Reference binding in the authored pages of one
Product, one line each with what the rule asks instead, then a summary by
kind; `--json` gives the same report as data. It writes nothing, and reads
the store only to find the basis's standards. It learns what to read from
the Product Definition and from properties of the files, and keeps no list
of waived files: a build tenant's `fixtures` locate the test inputs that
hold a breach on purpose; an installed-release manifest and a lock file,
each a JSON record by its kind, are generated records, and so is a file the
Product's `.gitattributes` mark `linguist-generated`: a JSON data record
anywhere, and any page on an implementation surface, where a licence's name
and a release note's name apply to a page too. No file name, folder name or
attribute exempts any other page on a declared goals, WHAT, design, common
HOW, frame-basis or bootstrap surface; a licence that its package manifest
declares in a `license` field is third-party text there too, and the one
page that declares `Kind: release note` near its top, on a common HOW or
implementation surface, is the release's record. A value
that "such as" or "for example" introduces is an example of a form unless
it equals a value the basis or a binding place holds. The method's release
identity is lawful only at the basis. A declared surface or located page
that is a symlink, a record root or check fixtures that equal or contain
a declared goals, WHAT, common HOW, design or frame-basis surface or a
located page, a page that is not text, a named path
that does not exist and a run that reads no authored page, only the
definition or nothing, make the report invalid, with exit 2; the report
lists each file it did not read with the reason, a symlink inside a
declared surface among them, and names each declared surface not yet
written beside its summary. It resolves each heading citation, in the forms
the Reference check names, against the cited page's present headings, an
override's own `uri` against the Product's pages, and reports one that
resolves to nothing as a dead citation, as it reports a cited id that no
page of the Product and no standard of the basis declares, such as
`REQ-LOAN-099` beside a declared `REQ-LOAN-001`, and a link or image to a
page, to a file of any other kind or to a folder that does not exist, with
or without a fragment, its query no part of the path; it checks no fragment
of a file that is no Markdown or HTML page. Where another page of the
Product now holds a heading a link names, the message gives the link to
write. `--cited` lists what cites a page, another file, a folder, a heading
or an id, a heading's citers by the id it opens with too and a page's by
each field of the Product Definition that locates it, so an author sees a
rename's or a move's citers before making it; `stdo retarget` moves a page
the definition locates with those fields, and rewrites only the path of
each citation it moves, and the fragment where it names a moved heading,
keeping a query, title, angle brackets, escapes and percent-encoding as
written. A plain citation binds the longest heading
whose words it carries; words that two headings of one member hold cite
neither and are reported. A heading, anchor, alias, id or row inside a
fenced block, a code span or an HTML comment declares nothing. It reads a
Markdown page as CommonMark renders it, with GitHub's footnotes and front
matter the only forms beyond it, by the bundled parser markdown-it-py, so a
link or definition inside a blockquote or a list item
counts and escaped HTML declares no anchor. A page that
`what.dependencies` locates is read wherever it lies. The report is a predicate where the Product Definition
records adoption of the rule, and a measure otherwise: it lists every
breach, states "measure: this Product has not recorded adoption of the
reference rule", and exits 0 for them.

Each destination the check reads has one outcome: resolved, reported, or
listed with the reason. Changes in this cut an adopter can meet:

- A link whose path opens with `/` is a dead citation. Its message gives
  the relative path where the target exists, and `stdo retarget` writes
  it relative.
- A destination with a scheme or a host is listed as not checked, after the
  summary and as `destinations_not_checked`.
- A placeholder is a whole path or a whole fragment, listed in every form;
  `{…}` inside a name or a query, and `replace-with` inside a heading's
  anchor, are read as any destination.
- A page's fragment that opens with `/` is checked.
- An HTML element's `src`, a `srcset` candidate, an `object`'s `data` and a
  `video`'s `poster` are read; an `.htm` page is read as HTML; a page's
  suffix counts in any letter case.
- A path that differs from the file's name only in letter case is a dead
  citation, whose message gives the name as the file system holds it.
- A path in angle brackets outside a link and text written as a link are
  read with any file suffix.
- A field of the Product Definition that names a file of any kind must
  name one that exists, and a page's fragment there must name an anchor.
- A message writes its remedy in the form of the place, and each command it
  names is written to run as printed: `./` before a root name with no
  suffix, `%3F` for a `?` in a name. A path outside the Product's root, and
  a gone page's fragment that no page holds, name no command. A printed
  `stdo retarget` whose move re-bases the moved text's own links says that
  it needs the value taken before the move, without which it holds.
- A page the definition declares, moved by hand: a citation of it with a
  fragment that no page holds and the names record does not list under it
  names no command; with a fragment the record lists, the message names
  `stdo retarget`, which rewrites the citation's path alone where the new
  page lacks the fragment, lists the fragment beside the change and exits
  0, and the check then gives the fragment its remedy.
- `stdo retarget` rewrites, of the links in text that did not move, only a
  citation of the moved place. Given the value taken before the move, as
  Changes since 3.3.1-rc.1 states, it re-bases the moved page's or
  section's own relative links, so each names from the new place what it
  named from the old: a link dead before the move keeps naming the same
  missing target and stays reported. A link whose target is gone from the
  old place and
  resolves from the new, a file or a page the names record lists moved by
  hand with the page, is left as written and listed as kept with the old
  place it named, for the author to check: a target removed rather than
  moved, beside a namesake at the new place, looks the same. A link to a
  gone page the names record does not list is re-based and stays reported.
  It reads every rewrite
  back before writing, and keeps the old page in the names record while a
  mention still names it, exiting 1;
  the check then reports the kept name, with the mention, until the mention
  is rewritten.
- `stdo retarget` finds the moved text by the move, whether or not anything
  cites it: the page or section at the new place, or, where none is named,
  at the one other page that holds its anchor now, each section of a split
  page so. A moved section's own link to its old page keeps naming the old
  page, save one to the moved heading or a heading the section carried.
- `stdo retarget --write` changes, in the names record, only the entries of
  the pages a move names: each name the move carried leaves the old page,
  and each page it went to is recorded as it stands. It records no other
  page and withdraws or restores no id, lists each change, and its dry run
  lists the same; a record not as `record-names` writes it is left as it
  is, and the command exits 1.
- `stdo retarget` of a section carries the headings inside it: each
  citation of a name such a heading makes is rewritten to the page the
  section went to where that page holds the name, and `--write` drops the
  name from the old page's entry in the names record, so the check after
  the move reads the record as current. A carried name the page holds
  under another anchor, as where the heading's words repeat an earlier
  heading's there, stays in the record, and its citations are left as
  written and listed, exit 1, each naming its remedy: an alias of its own
  for the heading meant. Where no new place is named and two other pages,
  or none, hold the section's anchor, nothing is carried.
- `stdo retarget` renames no anchor. In a heading's words, which its anchor
  is made from, a link's label that opens with the old page's name is kept
  as written and listed as kept, its destination still rewritten and the
  exit unchanged; a bare path, a path in angle brackets, text written as a
  link and a plain form there, a moved page's own link written so among
  them, are listed as not changed, exit 1, each with the alias that keeps
  the heading's anchor; the check's message at each names no command and
  gives that alias first. A
  label that opens with the cited page's name is part of its citation, and
  no message lists it as a mention. The dry run lists what the write does:
  both read one plan, made from the pages as the rewrites leave them, before
  anything is written.
- A remedy the check prints, applied as written, turns no live citation dead
  and leaves the citation it stands at live, or says it cannot, and it names
  a page that is not there only where its words say the page is gone. At a
  citation written as text in a heading's words, a bare path, a path in
  angle brackets, text written as a link, a plain form, an id and a lettered
  label among them, the message first gives the alias that keeps the
  heading's anchor, beside any alias already there, then the correction by
  hand. Where a heading's anchor is made from a link's label, a link the
  message writes keeps the label as written. Elsewhere, text written as a
  link to a page not there is given that link's remedy, and a gone standard
  of the method's own tree the `retarget` that rewrites its member's name
  where it was renamed in its folder. `stdo retarget` gives each place it
  keeps or does not change a `rule` in its data.
- An address a remedy proposes is checked before it is printed: an alias,
  a heading's new words as a correction or `stdo retarget`'s rename writes
  them, or, where the remedy leaves them to the author, any words and each
  path or id the correction may write that makes another element's address.
  Where it would make two elements answer to one address, move an address to
  another element, as a rename of the first of two headings of the same
  words moves the second's anchor, or give a heading an earlier heading's
  words, the message gives the correction by hand, or `retarget` keeps a
  label with no rename, and names the collision. A
  repeated heading's numbered anchor is not given as an alias where the page
  holds its words. A numbered heading whose words without the number
  another heading holds is named by words no other heading holds.
- `--cited <id>` lists an id only where the check reads it as one: in the
  prose of a Markdown page, never in code, a comment, a link or a generated
  region, nor in a file that is no Markdown page; `--cited` of a heading or
  a page lists the id it opens with or declares the same way. An id held
  only where the check reads none is refused, exit 2, as an id no page
  declares or holds.
- `--cited` of a target that does not exist, a page, file or folder not
  there, named by its path from the Product's root, or a heading, alias or
  id its page does not hold, lists the dead citations of it the check
  reports, and exits 0; it is an error, exit 2, only where no citation the
  check reads names it.
- A marker line opens a generated region only where its writer places it
  and as its writer writes it: the frame generator's pairs in
  `standards/README.md` beside `frames/FRAME_INPUTS.json`, and the
  bootstrap block in a declared target, each marker alone on its line, one
  pair. Elsewhere, or with spaces or text beside it, the lines after it are
  read, and a dead citation there is reported.
- An error inside `check-references`, `record-names` or `retarget` that is
  not the manager's own exits 2, as an invalid report does, never 1, which
  means a breach; it names itself a defect of the manager and prints its
  traceback on standard error.
- The plain form of a standard the names record lists as gone is a dead
  citation, and `stdo retarget` moves it.
- An id or a name leaves the names record in one step. It leaves by
  `--drop`, or at the next `record-names --write` without one where nothing
  outside a record cites it: an id no page whose names the record keeps
  declares, its declaration or its page removed or its page a superseded
  record, is withdrawn, listed as withdrawn and never declared again; a
  heading's anchor, an alias or another name a read page no longer holds,
  as after a heading is removed or renamed by hand, and a name the basis no
  longer holds, is dropped. One still cited stays, its citation the dead
  citation the check reports. A page no declared surface reads keeps its
  entry until `retarget` or `--drop`. Until that write the check reads the
  record as not current, naming the ids and names that would leave, the
  command and, for one removed by mistake, the line written back. A
  mistyped rename of an id or a heading nothing cites withdraws or drops
  the old name with no breach once written: the command's output and the record's diff
  show it. A page that declares a withdrawn id is a `double-declaration`, whose
  remedy is a new id, `record-names` exits 1 while one does, and a citation
  of it is dead with no command named. `record-names --restore <id>` takes
  back an id withdrawn by mistake. An earlier manager writing the record leaves
  the withdrawn ids out, and an id dropped before this release is not
  known as withdrawn.
- A names record cut short or of another shape, whose withdrawn ids cannot
  be read, is never written over silently: the check is invalid and
  `record-names` refuses it, exit 2, each naming its restore with `git
  restore`; only `record-names --write --rebuild-without-withdrawn` writes a
  new one, listing the withdrawals it forgets. A record a merge leaves
  unreadable is read line by line only where it is whole.
- `stdo retarget --write` and `record-names --write` write each file whole
  or not at all, through a temporary file and one atomic rename that keeps
  the file's mode, and never through a symbolic link. `retarget` writes the
  names record after every page; where a write fails it restores each file
  it replaced and exits 2, listing each file restored, left rewritten or not
  written, so a rerun finishes the move.
- `check-references`, `--cited`, `record-names` and `retarget` parse each
  page's text once per command, however many pages they read.
- A report of `check-references`, `--cited`, `record-names` or `retarget`
  states the domain outcome only, and the command's exit status carries
  the run's value. The design of the reference tooling maps each outcome
  to one core value of FOUNDATIONS, Results, once.

The template's `$schema` is now `urn:stdo:schema:product-definition:3`, the
schema's own identity, which names no release. The manager resolves it to
the definition schema of the basis the definition binds and refuses the
definition when that schema's `$id` differs, in validation, composition
and cohort update. Existing definitions keep verifying: a
`stdo://releases/<cut>/standards/schemas/product-definition.schema.json`
locator must still name the basis's cut. `stdo adopt` and cohort update
leave an identity alone and replace a locator with the identity of the
schema the target ships, since a definition names its schema by its
identity and the method's release only at the basis; the adoption plan
names the `$schema` it writes. A target whose definition schema has no
`urn:` identity is a compatibility limit: there `stdo adopt` writes the
locator `<basis uri>standards/schemas/product-definition.schema.json`, which
the check reports as a `version-in-name` note at the `$schema` line, which
fails no check. Every release that ships the definition schema
gives it a `urn:` identity, so only a cut built otherwise meets this limit.
`stdo adopt --dry-run` refuses a target whose
definition schema has another identity than the one a definition names, as
`stdo adopt` does, before anything is installed.

The schema gains four optional fields: `what.dependencies`, which locates
the pages that hold the exact versions of the Product's third-party
dependencies; a build tenant's `fixtures`; `constitution.stdo.adopted`,
which records the rules of the basis the Product has adopted; and an
override's `basis`, against which its overridden clauses resolve, so an
override names a clause of the method relative to the basis. Its identity,
`urn:stdo:schema:product-definition:3`, is unchanged while its content
gained these fields. That is lawful because no field is removed, narrowed
or made required, so every definition valid under the schema of 3.1.0 is
valid under this one, and because the identity names no cut: under
[PRODUCT_DEFINITION, Shared installed release basis and toolchain manager](../standards/PRODUCT_DEFINITION.md#shared-installed-release-basis-and-toolchain-manager)
the manager reads the schema of the basis a definition binds, and no cache
or registry entry may replace it. A validator outside the manager that
keeps schemas by `$id` alone must also key them by the basis.

`stdo bootstrap` takes the bootstrap block from the Product's own basis. It
verifies the installed release that the Product Definition pins against the
definition's manifest digest, then writes the block of that release's setup
templates, `templates/AGENTS_TEMPLATE.md` and `templates/CLAUDE_TEMPLATE.md`,
into the Product's `AGENTS.md` and `CLAUDE.md`. A Product that pins this
release receives its block, with the new entrypoint item: where its two
files carry the block of 3.1.0, `stdo bootstrap --dry-run` reports that it
would update both. That block also gains an item that tells the actor,
after an edit to the Product's pages, to run
`stdo record-names --definition <definition> --write`, then
`stdo check-references --definition <definition>`, and to commit when the
check reports no breach. A Product on an earlier basis receives that
release's block, and this release's wording only when it adopts this release. On
3.1.0, where the files hold the block the 3.1.0 manager wrote, which is that
release's block, the dry run reports both files unchanged. Some 2.4 and 2.5
releases, among them v2.5.0-rc.4, carry an earlier block: where a Product on
such a basis holds the block the 3.1.0 manager wrote, the dry run reports
that it would update both files, and `stdo bootstrap` writes that release's
block. A basis whose setup templates carry no block, a release before
2.4.3-rc.2, receives the block of 3.1.0, which the 3.1.0 manager wrote for
every basis. `stdo bootstrap` refuses a basis that is not installed or does
not verify, so run `stdo sync --definition <definition>` first, as Getting
Started does; it also
refuses setup templates with malformed markers or two different blocks. It
still replaces only the text between the block's markers, and its result
names the block's source and digest.

`stdo verify` accepts the release URI, `stdo://releases/<cut>/`, as
`stdo resolve` does, beside the cut name, and reports the same result for
both. It refuses a URI that names a member below the release root or
carries a query or fragment; a Product Definition whose basis URI carries a
query or fragment is refused too. It prints the cut's identity, validity,
release and a summary of its standards, their count and the digest of their
member set, as `stdo install` does; `--manifest` adds the installed
manifest.

`stdo --help` and `stdo check-references --help` name SPEC_METHOD, Citing
and checking, and the commands to run before a rename and after editing
pages.

`stdo status --verify` prints the basis and a summary of its standards:
their count, the digest of their member set and their roots;
`--members` adds each standard's path and digest.

## Purpose Context indexes ground by heading

Purpose Context's indexes of this release name each rule's grounds by
source member and heading words, and hold a rule's standing in a generated
review lock: an edit outside a rule's grounds changes no standing, and an
edit inside one marks exactly the rules resting on it for review. Their
index ids state purpose and no release: `stdo-sdlc-workflow`, for the
purpose `sdlc-workflow/1`, and `stdo-python-pure-refactor`, for
`python-pure-refactor/2`. The method release binds them through the method
source the build selects and appears only in their generated records.
Earlier indexes keep their ids and recipes.

## Changes to the documentation

- `standards/documentation/README.md` is retitled "Read and use STDO",
  so its heading anchor changes from `read-and-use-stdo-31` to
  `read-and-use-stdo`. It routes to the Purpose Context and STDO Skills
  archives of this release, named under Distribution, where 3.1.0 linked one Product archive, and it
  says that Representation Tools, STDO Representation and Axiom Indexer stay
  separately available from the 3.1.0 release. Its visual route carries the
  same qualification as the guide's.
- `standards/documentation/index.html` replaces its table of six Products
  with a table of what this release ships, and says that the release
  distributes the native manifest, the manager assets, one archive for each
  companion Product and the cohort record.

## Size

Markdown words of the payload, counted with
`find <root> -type f -name '*.md' -print0 | LC_ALL=C sort -z | xargs -0 cat | LC_ALL=C wc -w`:

| Tree | 3.1.0, `b2e21ad0a` | This release |
|---|---|---|
| whole payload | 456,324 words, 77 files | 329,268 words, 80 files |
| `standards/` | 438,528 words, 65 files | 292,679 words, 67 files |
| `standards/frames/` | 173,168 words, 13 frames | 8,910 words, 15 frames |

## Distribution

The release holds the standards, templates, default guidance, frame
declarations, the [reading page](../standards/documentation/index.html) and
the workflow plugin `plugins/spec` with its five skills. It ships seven
assets, each named with the version of this note's title, `<version>`, and
listed with its digest in the release record: the native manifest
`stdo-v<version>-manifest.json`; the manager wheel
`stdo_toolchain-<wheel version>-py3-none-any.whl`, where `<wheel version>`
spells a candidate's `-rc.<n>` as `rc<n>`; its constraints
`stdo-manager-constraints-v<version>-python313.txt`; its offline runtime
`stdo-manager-runtime-v<version>-macos-arm64-cp313.zip`; the Purpose Context
archive `stdo-purpose-context-v<version>.zip`; the STDO Skills archive
`stdo-skills-v<version>.zip`; and the cohort record
`cohort-release-v<version>.json`. The manager behaves as in 3.1.0 under its
own version, the wheel version, except as Changes to the manager says; its
third-party wheels and constraints are those of 3.1.0 with two added, which
the reference check reads Markdown with: markdown-it-py 4.3.0 and mdurl
0.1.2, each under the MIT licence.

The manager, its offline runtime and its constraints are for CPython 3.13,
whose tag their names carry as `cp313` and `python313`. Getting Started's
Prerequisites cites this paragraph for that interpreter and says how to get
it, and its New Project recipe derives the tag from the interpreter it runs. Three steps of the New Project recipe run on the system Python 3
of macOS as well: the template copy, the reads of the paths `stdo resolve`
prints, and the basis bind; so does the plugin's `scripts/read_basis.py`.
Downloading and verifying the assets, the manager's environment and the
manager itself need that CPython.

Purpose Context and STDO Skills ship with this release, each in its own
archive, where 3.1.0 shipped one archive of five Products; the cohort record
binds each to this cut. Representation Tools, STDO Representation and Axiom
Indexer stay separately available from the 3.1.0 release. Combined tooling,
generated explorers, the ABI example, Lean sources, the proof reader, results
and original receipts remain on the historical cut
`specification_methodology/v3.0.5-rc.1`. The method's construction basis remains STDO 3.0.4: the
method's own source project follows that release's rules while it builds
this one, and a Product that adopts this release binds this release alone. Follow
[Getting Started](../plugins/spec/references/GETTING_STARTED.md#new-project)
for the installation.

## Evidence boundaries

Package identity and the frame, link and reference checks that the release
record names show that this cut operates; they qualify neither the method
nor any frame. No frame is qualified; the frame index states each as not
qualified in this form. Indexes and summaries built on an earlier cut
transfer no coverage to this one. Human exact-cut acceptance and existing
consumer adoption remain separate. The session controls that
`plugins/spec/references/HOST_BINDING.md` describes were inspected on Claude
Code 2.1.306 and Codex 0.164.0. Installing the release changes no global
installation or existing consumer selection.
The [licence](../LICENSE) applies, and so does each third-party package's
own licence, which the offline runtime's `THIRD_PARTY_NOTICES.md` lists.
