# STDO Toolchain Manager Design

- Status: active
- Implements: `.ai-workspace/tickets/completed/T-013-create-stdo-toolchain-manager.md`,
  `.ai-workspace/tickets/completed/T-014-make-version-line-selector-latest.md`,
  `.ai-workspace/tickets/completed/T-020-consolidate-specification-stack-monorepo.md`,
  `.ai-workspace/tickets/completed/T-021-qualify-monorepo-release-refs.md`,
  `.ai-workspace/tickets/completed/T-029-complete-consumer-cohort-adoption.md`,
  `.ai-workspace/tickets/completed/T-034-support-standalone-v3-installation.md`
- Derives from: `specification/PRODUCT.md#product-definition-overlay`
- Supersedes: none
- Superseded by: none

## Boundary

### Stable-v1 release acquisition

The owner's selected STDO 3.0.2 release adds an immutable stable profile to the
manager in version 0.1.6. It implements the prospective common RELEASE contract;
the v2 source builder remains its pinned 2.5.0 RC4. Installed releases and legacy
RC semantics are conserved.

Stable syntax is `vMAJOR.MINOR.PATCH` with canonical decimal components. Syntax
normalization is not release classification. Actual acquisition requires the
qualified annotated ref, its matching embedded tag name, direct commit target,
and exactly one unindented `STDO-Release-Profile: stable-v1` annotation line.
The fresh version line must contain neither RC refs in either namespace nor a
historical bare alias. RC absence alone is insufficient. An explicit profile
tag also cannot become a legacy selector if RC refs are subsequently added.

Only stable manifests add `release.profile = stable-v1`. The legacy canonical
manifest algorithm and installed identities remain unchanged. The successor
manifest schema couples stable syntax to its profile/qualified coordinates;
the successor Product Definition schema permits the new exact basis URI.
Installed byte verification enforces that profile relation in addition to
existing member checks. Wrong digests, payload tampering and identity drift
continue to refuse before replacement.

Stable channel discovery returns the same exact tag, with `cut_ordinal = null`.
There is no second selector and no implicit next-patch adoption. Legacy channels
retain their prior highest-RC and historical/qualified-transition algorithm;
their selected annotations must not assert an explicit final-release profile.
The existing same-line downgrade guard also refuses stable-to-RC regression.
Different version-line selection remains explicit; no global version-policy
algorithm is introduced. Complete V2 cohort updating retains its existing
contract and is not widened into a synthetic stable cohort.

The native standalone package does not carry this Python project. Distribution
therefore includes a separately checksummed manager wheel. Qualification binds
the actual wheel import/entrypoint to the changed source and exercises stable
install/verify/URI and pinned-definition paths from an isolated environment.

### Selected composition-verification increment

The owner's 26 October 2026 instruction selects the implementation of the
reviewed recursive Product-composition proposal. The manager increment restores
the existing Product Definition target, identity, relation and contract
resolution obligations. The source builder remains the exact `v2.5.0-rc.4`
basis in `stdo_default.json`; this does not adopt the methodology amendment.

`fleet verify` checks each selected definition and its explicitly declared
composition closure. `--root` selects definitions; `--resolver-root` optionally
declares a larger local acquisition boundary, without selecting unrelated
Products or granting operation authority. The default boundary is the selected
directory, or a selected file's parent. Each target is checked against its own
schema and installed basis. Shared targets are acquired once while every edge
retains its own index, relation and contract observations. Cycles terminate by
visited physical definition identity; a mechanical cycle establishes neither
work readiness nor semantic compatibility. Duplicate Product identities refuse.

The resolver supports local relative/absolute and local `file:` references
inside that boundary, and exact immutable `stdo:` references through the
explicitly selected installed Store. It does not fetch network resources,
install missing cuts or resolve mutable selectors. Unsupported schemes or
fragment formats are reported as unsupported rather than resolved or silently
ignored. Local symlink components and path escapes refuse before acquisition.
Markdown fragments use the shared Axiom Indexer heading convention, outside
fenced examples, plus explicit HTML anchors. Markdown escapes and matching
backtick spans (including multiline spans) cannot supply those HTML anchors;
raw tags are consumed as units so their attributes are not interpreted as code
delimiters. The existing heading-slug function is unchanged. This bounded
fragment scanner is not a general Markdown renderer. JSON fragments use JSON Pointer;
HTML fragments use explicit IDs/anchor names. A directory contract establishes
directory existence, not an enumeration or assessment of all its descendants.

The 3.0.2 repair recognizes list/blockquote containers when excluding fenced
examples, including a list marker on the fence opener. Container normalization
does not expand heading recognition: original physical lines retain the existing
heading convention. Leaving a containing list or quote ends its nested fence,
so genuine following anchors remain visible. An unfinished HTML comment hides
through end of input; a comment marker inside a matched code span, escaped text
or an atomic raw HTML tag does not start that exclusion.

`composition.verify_composition` is the reusable read-only API. Its report
retains the resolver boundary, limits, definition and acquired-file digests,
per-edge reference results and exact failures. Graph limits and per-file size
limits fail closed; unavailable or changed inputs are not successful resolution.
There is no authority-prose interpreter, proof of semantic sufficiency,
filesystem sandbox or hostile concurrent mutation guarantee. This increment
does not add a runtime dependency on any sibling Product.

The manager is a dependency-light Python command-line application installed
once per user or build image. It manages exact STDO distribution bytes and
Product Definition routing. It does not evaluate semantic conformance, govern a
consumer workflow, infer product composition, or own a consumer's selection.

The Product Definition is the sole authored selection surface. Its exact basis
is an immutable logical release URI plus the SHA-256 of a deterministic
installed-release manifest. Its version-line selector is discovery input for
the highest-ordinal published immutable RC, or the exact stable-v1 tag on a
fresh stable version line.

## Legacy Installer Disposition

ABIogenesis `gen-install.py` supplied three useful precedents: an explicit
verify-only path, idempotent marker-delimited `AGENTS.md`/`CLAUDE.md` updates,
and machine-readable install results. The manager retains those properties.

It intentionally does not retain that installer's adjacent mutable-source copy,
wholesale `.genesis` replacement, fixed project scaffold, or presence-only
standards verification. Those behaviors coupled method upgrades to one source
checkout and rewrote every consumer. The replacement installs immutable cuts in
one shared store and lets each layout-neutral Product Definition select its own
exact basis.

## Components

- `git_source.py` reacquires one annotated immutable RC tag into an isolated
  temporary bare object store and resolves a mutable version-line alias only
  when it matches the highest-ordinal published immutable RC. During the
  shared-source transition it conserves historical unqualified cuts and
  resolves future `specification_methodology/` qualified tags to the unchanged
  product-local cut and public `stdo:` URI. Additional refs to the same exact
  tag object are conserved; equal local cuts naming different tag objects are
  ambiguous and refuse. Channel resolution selects the qualified successor;
  direct logical-cut reacquisition keeps the historical ref when an identical
  preserving alias also exists, so an installed historical manifest does not
  drift. A cut selects exactly one source layout: `specification/standards`
  below the historical repository root, `specification_methodology/`, or the
  cut's major-version root `specification_methodology/v<major>/`. V3 also
  supports the standalone package described below. Physical paths are projected
  back to canonical logical source paths before manifest construction.
- `manifest.py` derives the exact tag, commit, trees, standards inventory,
  canonical member-set digest, member bytes, license, release note, and plugin
  payload admitted to an installation. A qualified shared-source cut also
  retains its Project Release Namespace, qualified ref, Project Subtree root,
  and Project Subtree tree; historical manifests remain byte-reproducible.
- `store.py` atomically materializes immutable cuts, records logical URI
  mappings, resolves members within the release root, and detects missing,
  extra, changed, or redirected state.
- `product_definition.py` discovers overlays, validates them against their
  exact schema, reports and synchronizes pinned bases, performs explicit
  selector adoption, and updates marker-bounded agent bootstraps.
- `cohort_update.py` derives and applies one explicitly selected complete
  consumer update using the existing upstream cohort and Product release
  inventories. Temporary Git views and plan/result objects carry observations;
  they do not become a second dependency registry.
- `cohort_assets.py` owns the shared release-asset integrity checks used by
  both this operation and the existing root stack-release checker. The root
  checker imports the extracted functions; the manager supplies an exact Git
  view and the verified STDO inventory to the same checks.
- The reference tooling, the modules `reference_binding.py`, `retarget.py` and
  `commonmark.py` and the operations `check-references`, `record-names` and
  `retarget`, is designed in the method's
  [reference tooling design](../../v3/build_tenants/common-design/reference-tooling.md).
- `page.py` owns what the reference tooling knows of one file it reads: the
  [page model](#page-model) below.
- `cli.py` exposes singular and fleet operations without creating another
  authority surface.

## Page model

The reference tooling, `check-references`, `check-references --cited`,
`record-names` and `retarget`, reads every file through one value made once
from the file's bytes. `page.py` owns that value. No reader splits a page into
lines, counts its line ends, parses it, numbers its headings or finds its
generated regions for itself; each takes these from the page.

Reading. A command reads each file once (`page.reading`), and every later
request for that file in the same command gets the same value. Three reads lie
outside the reading: each writer reads each file it writes again, `retarget`
before any write and at each write, and `record-names` at its one write, to
refuse one that changed since the command read it, and `retarget` at each
restore, to refuse one that changed since this run wrote it, and once more to
say what a file holds after a failure: `retarget`, where its writes stop, each
file of its plan, and `record-names`, where an OSError stops its write before
the rename, its record ([Retarget's writes](#retargets-writes)); and the store,
which verifies the basis once in a command
(`page.basis`), reads its registry once, or twice where it does not hold the
basis, the release's manifest twice, parsed and then digested, and each file the
manifest lists once, for its digest, a standard the command also reads as a page
among them. The value is a `Page`, or a `NotAPage` that holds its reason:

- no file at the path: absent;
- a folder: not a page;
- a special file, a named pipe, a socket or a device: not a regular file;
- a file the process cannot stat or open, with the error: it cannot be read;
- a file that holds a NUL byte: not UTF-8 text;
- bytes that do not decode as UTF-8: not UTF-8 text.

The read classifies the path by its status before it opens it, and opens only a
regular file, with a flag that waits on no writer, then confirms from the open
file that it is the regular file it classified (`util.classified_bytes`). No
special file is opened, so none blocks a command, and a page cited whole or by
a fragment is decided from that one classification. What the read found,
absence included, is the value every later request in the command gets. The
bytes of a file that is no text page are not kept, save the names record's:
`record-names` asks its one read to keep them (`page.read`, `page.held`), and
compares its write with them, or with no file where that read found none; no
later read decides what it writes over. A folder or a special file at the
names record's path is no record and no absent one: the check is invalid,
naming what stands there, and `record-names` refuses, writing nothing, and
neither names a command that would write over it (`_read_names`,
`_misplaced_record`).
A UTF-8 byte order mark that opens the bytes is removed before any reader sees
the text. The page records that it held one, so a writer that rewrites the page
writes it back. Offsets name the text without the mark.

Lines. A line ends at a line feed, at a carriage return followed by a line
feed, or at a carriage return alone. This is CommonMark's line ending, and
markdown-it-py's normalizer, which the parser runs first, ends lines at the
same three. No other character ends a line: U+2028, U+2029, U+0085, a vertical
tab, a form feed and U+001C to U+001E are characters within a line, as a
Markdown host renders them. A final line end opens no line. `Page.lines` and
`Page.line_at` are the one numbering of a page: every set of lines (a generated
region, a section, code, a heading's lines, the lines a reader skips) and every
citation's line come from them. The parser reads the text with the carriage
return of each CR LF pair as a space and each lone carriage return as a line
feed, so each of its offsets and lines is the page's own (`commonmark.source`).
Every pattern a reader matches across a line end, a paragraph's end, a plain
citation's words and a member's name broken over a line among them, reads that
same text (`reference_binding._visible`), so a page reads alike whichever line
end it writes. A package manifest is parsed by its own grammar, not by this
line model: TOML ends a line at a line feed or a carriage return and line feed
only, so a TOML manifest with a lone carriage return is no TOML and declares no
licence, while JSON reads a carriage return as white space
(`reference_binding._declared_licence`). A JSON text is read by one tokenizer (`_json_strings`) that
gives each string its path of keys and indexes, the span of its text between
its quotes and its line by this numbering; a field's citation and its rewrite
are that occurrence, never the first equal text on its line. A field's rewrite
keeps a leading `./` and a folder's closing `/` as the old path reads, its
escapes decoded (`retarget._destination`). A mention in a JSON page is matched
in each string's value, its escapes decoded, at the string's place as written
(`_mention_matches`, `_named_places`): a path written with an escaped slash or
a `\u` escape is listed as its plain spelling is, and keeps the page in the
names record as it does. A report of the
scan carries where on its line the scan found it, a JSON string's escapes as
written, one that wraps onto the next line from where it opens to its line's
end (`Breach.span`), and its message reads that occurrence
(`reference_binding.remedy`). Where a JSON string's value differs from its text as
written, the string's escapes are read once, at its first report, each escape
one character of the value and a pair of escaped surrogates one character, and
each report's place is looked up among them (`_Written`): a string's reports
cost its length once, never once each.

Reference fields. Which strings of a Product Definition name a place, and
how, is one table (`reference_fields.FieldRoles`): each path whose value the
schema of the Product's basis types as `$defs/referenceUri`, with a role keyed
by the schema's carrier, a `$defs` member or the document, and the field's path
in it (`reference_fields._ROLES`): a surface or located page, a page of the
Product, a place in the basis its carrier names, or no place. A field the
basis's schema types that no role names is a page of the Product: its citation
is checked, listed and moved, and it declares no surface; the surfaces the
check reads are the fields `reference_binding.definition_surfaces` names. The check,
`--cited`, `retarget`'s plan (`reference_binding._with_moved_page`) and its
rewrite read that one table. Where the store holds the basis verified, the
table is generated from the basis's `standards/schemas/product-definition.schema.json`,
read once in a command (`reference_fields.for_basis`, `page.read`); without a
verified basis, or where the basis holds no such schema, it is the table
generated from the method's source schema and shipped in the package
(`reference_fields_shipped`), which `python -m stdo_toolchain.reference_fields
<schema>` writes and a test regenerates. A schema with a keyword or a reference
the reader does not follow is refused, exit 2. No schema is read from a
working tree, chosen by a selector, or read from outside the verified basis.

Reports and messages. Each report of the check names its finder, which alone
decides whether it is a breach or a note (`reference_binding.FINDERS`,
`_is_note`, `Breach.note`), and its cause, what detection observed, typed and
in no words (`reference_binding.Cause`, `Breach.cause`; a citation's own reason
where its reading knows it, `_Why`). One function writes each report's
message from its cause and the state the check read before it
(`reference_binding.remedy`, `Before`), once, while the report's page is read;
the text report and `--json` print that message. A cause no case of it names
raises, and the check exits 2 as for a defect of the manager. The function
decides no class and no exit. A write's failure (`WriteFailure`), an invalid
entry's reason and the names record's standing are no report and keep their
own messages.

Front matter. A Markdown page opens with front matter where its first line is
`---`, a later line is `---` or `...`, each with any spaces or tabs after it
and none before (`commonmark._delimiter`, the host's rule), and each line
between is one of these:

- a mapping entry, opening with a key of letters, digits, `_` and `-`, then
  `:`, then nothing, or white space and a value that is quoted whole or holds
  no `: `;
- a line indented under an entry, or an item opening `- `;
- a comment opening `#`;
- a blank line.

The region from the first line through the closing line is read as a code
block is read: it holds no Markdown, no heading, link, anchor, position or
citation, and only the exact values the check reports in code. Any other first
line is what CommonMark reads it as, a thematic break or text, and the lines
after it are Markdown. The parser and the pattern readers take this one
decision from `commonmark.parse`; `reference_binding._letter_decidable` takes
the opening line by the same rule (`commonmark.front_opening`).

Structure. A page's text is parsed once per command (`commonmark.parse`). The
parse gives the page's code, HTML, headings, links, definitions, autolinks and
the anchors HTML elements declare, each at offsets of the page. An HTML page is
read once by the HTML reader (`commonmark.html_page`). A text no file holds,
a page as one rewrite or one remedy would leave it, read back to decide or
verify that rewrite or remedy (`reference_binding._anchor_reads`,
`reference_binding._address_change`, `retarget._verify_plain`), is read apart
(`page.apart`): parsed once, by the same parser, and what is read of it
computed once, in that reading, and dropped with it; no cache of the process
keeps any of it (`page.through`). A page as `retarget`'s whole plan leaves it
(`retarget._planned`), one for each file the plan edits, is parsed once and
kept, as a file's page is.

Headings. `Page.headings` holds each heading the parser reads, with its first
and last line, its level, its words as written, its base anchor and its anchor.
The base anchor is the frame generator's slug of the words as rendered
(`commonmark.slug` of `commonmark.plain`). One function numbers a page's
headings in page order (`page.numbered`): a count is kept for each base anchor,
and each anchor a heading takes is held; a heading whose base anchor is not
held takes it, and any other takes its base anchor, a hyphen and the count of
that base anchor stepped until the anchor is not held. Headings `Notes`, `Notes`
and `Notes 1` hold `notes`, `notes-1` and `notes-1-1`. Headings of the same
words are one group by their base anchor, whatever anchor each takes, so a
plain citation whose words a group of two or more holds cites none of them,
also where another group's heading took the group's base anchor
(`reference_binding._Targets.ambiguous`). A heading's aliases are
the anchors on the alias line, the one line directly after its last line where
that line holds anchor elements only.

Generated regions. `Page.region` gives the lines of the one region a pair of
marker lines encloses, each marker alone on its line as its writer writes it;
which markers apply to a page is the check's decision by the page's path and
the Product Definition.

Markdown beyond CommonMark. The check reads CommonMark and, beyond it, front
matter as Front matter defines it and GitHub's footnotes, and nothing else, as
the Product Definition standard's Reference check states. A footnote definition
is a line opening, at most three spaces in, with `[^`, a label of one or more
characters none of which is `]`, a space, a tab or a line end, then `]:`; it may
end a paragraph or a link reference definition. Its body is Markdown, read by
the same parser as any block: the rest of that line, white space after `:`
skipped, and each later line four columns in, continuing its paragraph, or
blank (`commonmark._footnote`). A link in the body is a citation; the label
and each marker `[^label]` are text and cite nothing. A label with a space or
a tab, or none, opens no footnote: the line is what CommonMark reads, a link
reference definition where it is one, and `[^ 1]` beside `[^ 1]: x` a
reference link.

Paths below the Product's root. `reference_binding._exists` alone decides
whether a path below the root exists: each name as written, letter case
and Unicode normalization form included, against its folder's listing, and no folder that is a symlink is
listed, so nothing below one is there. A declared surface, an entry the walker
lists and a citation's target are each found by it, so a miscased declared
surface is not yet written on every host, as is one written in NFC over a
folder the disk names in NFD; a heading's anchor is made from words normalized
to NFC, a path is not. No symlink below the root is followed
or read, and what one leads to decides no verdict: the walker lists one as not
read; a declared surface or located page that is one or lies below one makes
the report invalid and is not walked, and a record root or check fixture
declared through one is taken as written, so it exempts nothing the symlink
leads to (`reference_binding._local_reference`); a package manifest that is one
or lies below one declares no licence for the file beside it
(`reference_binding._declared_licence`); the frame generator's inputs or the
method's member SPEC_METHOD that is one or lies below one makes no README the
generator's, so the README's marked regions are checked, and no tree or plugin
manifest the method's payload (`_frame_readme`, `_method_trees`,
`_method_package`), and, given no root, where no symlink below it can be told
apart, neither exemption is granted (`_frame_readme`, `scan_page`); a member of a `standards` folder is there by its name, so
one that is a symlink is the member, never read (`_members`); a
`specification` folder or a definition file that is one tells no tree from
another (`_Trees`); a names record that is one is not read: the report is
invalid, naming it, and `record-names` refuses, writing nothing
(`_read_names`); a path the caller names that runs through one makes the
report invalid, naming it, and `--cited` refuses it (`_named`); `--cited` of a
target whose path runs through one lists the citations the check reads that
name it from the root, and, as for a target that is not there, is an error
where none does (`_cited_page`); a link's fragment that names a page through
one is a numbered anchor by its form alone (`_Anchors.numbered`), and a
numbered anchor in a link to a standard's name through one is advised as one
to a standard the Product does not hold (`_located`); and a citation
of a path through one is listed as not resolved, with that reason. The rule follows
PRODUCT_DEFINITION, Reference check: "a symlink inside a surface … not read",
and "Each destination the check reads is resolved, reported, or listed with the
reason: as not resolved". `retarget` refuses a new place that runs through one
(`retarget._page`), and a page the definition declares makes no declared move
where its old place or its new runs through one (`retarget._declared_move`).
It takes an old place that runs through one for gone, and lists under the rule
`symlink`, not changed, each citation it would otherwise change through one,
each bare path of such an old place, and each own link of moved text whose
path from the new place or from the old runs through one
(`reference_binding._citations_through` hands them back); no reader takes one
for a mention. For the names record such a
citation cites nothing: the standard does not say whether it still cites the
page, and the reference tooling design states this as a limit.

A cited target is absent, a folder, a file that is no page, a readable page or
a page that cannot be read, a special file and one the process cannot read
among them. A citation without a fragment resolves where the
target is any but absent. A fragment of a folder or of a file that is no page is
not checked. A fragment of a page that cannot be read makes the report invalid,
naming the page and its reason, as a page that is not UTF-8 does.

## Retarget's writes

`retarget --write` writes through one path, `retarget._apply`, and one writer,
`util.write_whole`. The other writer, `util.atomic_write`, which the store,
`adopt` and `cohort-update` use, is not on it.

- Before any write, each file the plan edits, the names record among them,
  must be no symlink and hold the bytes the command read, from which the plan
  was computed: the command's reading of the file (`page.read`), its byte order
  mark included. Otherwise the command refuses, exit 2, naming the file, and
  writes nothing; a file it cannot read again there, its mode taken or its
  read failing, is refused the same way, with the error.
- Each write compares again. `write_whole`, given the bytes the command read
  (`expected`), writes the new bytes to a temporary file in the file's folder,
  flushes and syncs it and gives it the file's mode; it then reads the file,
  compares it with those bytes, and only then renames the temporary file over
  it. Then it syncs the folder (`util.sync_folder`): the folder opened for
  reading and synced with `os.fsync`, where the platform gives that; where the
  folder cannot be opened so, as on Windows, or the file system takes no folder
  sync, nothing is synced. Any other error of that sync is raised after the
  rename, so the run takes it as a failed write whose rename happened.
  `os.fsync` is `fsync(2)`, which on macOS asks no full flush of the drive's
  cache, so no outcome is claimed to survive a power loss. A file that holds other bytes, or is a symlink now, is not written
  (`util.FileChanged`): the run stops there. Just before the rename the writer
  records the file and the name of its temporary file (`renames`), which only
  it knows. After any exception the run decides from that temporary file alone
  which renames happened (`util.renamed`): gone, the rename put it in place,
  an interrupt after the rename among them; still there, the rename did not
  happen, and the temporary file is removed. Each recorded rename is
  observed apart, and none raises an OSError (`util.Renamed`): a temporary file the run
  cannot remove is named with the error; one whose state cannot be read, as
  in a folder the process can no longer search, leaves that rename
  undetermined, which is never taken for one that happened. A write stopped
  before that record replaced nothing, whatever bytes the file holds; the
  writer removes its temporary file itself, save in the windows named below,
  or, where it cannot, records it for the run, which observes it as not
  renamed and names it; the cause that stopped the write is the one raised,
  and no reader infers a rename from a file's bytes.
- One restore, `retarget._restore`, is taken on every exception inside the
  writes: a file another hand changed, a failed write, a refusal, an interrupt
  and a defect of the manager alike. Each file this run's rename replaced, as
  its temporary file shows it, one an interrupt reached after its rename among
  them, is restored, the last first, to the bytes the command read, by the
  same writer, compared just before its rename with the bytes this run wrote.
  A file whose write stopped before its rename, another hand's change among
  the causes, is not restored. The command names each file of the plan once,
  where it says what became of the file: the file that stopped the run in the
  clause that names the cause, unless its rename happened or cannot be told,
  when its listing below says it; each other file in its listing. Where the
  write stopped because the file had changed since the command read it, the
  command names it as the other hand left it. Where the write stopped for
  another reason, it names it as it was where it holds the bytes the command
  read, and otherwise as the other hand left it. A file the command cannot read
  again after the restore carries that, with the error, in its one naming, and
  is named as no other hand's on that ground. A file another hand changed since this run wrote it
  is left as that hand left it and listed as changed since; a file whose
  restore fails before its rename, for any other reason, is listed as left
  rewritten, with the text each own link the run re-based there had, and one
  whose restore's rename happened is listed as restored, whatever followed
  it. A file whose rename the run cannot tell is listed as such and not
  restored, and each temporary file the run cannot remove is named, to remove
  by hand. An error the run catches while it restores or observes is named,
  stops no other restore and replaces no cause: a best effort, for which no
  outcome is claimed beyond the one fault that stopped the run. Nothing more
  is written, and the command exits 2
  (`reference_binding.WriteFailure`), naming the file that stopped it and why.
  It says that the Product is as before the command, and a rerun a first run,
  only where every file of the plan holds the bytes the command read, read
  again after the restore, and no rename is undetermined and no temporary file
  left. Where one does not
  hold those bytes and none is left rewritten, it says that no file is left as
  this run wrote it. Where another hand acted, a failed restore included, it
  ends, after any own links to write back, by saying, once the other hand is
  done, to run `check-references` to see the Product's state before any rerun,
  since a move another run completed leaves the moved page's own links
  re-based, on which a rerun holds; where a file cannot be read
  again, a rename is undetermined or a temporary file is left, and no other
  hand acted, to run `check-references` before any rerun. No outcome is
  claimed beyond what the run observed of each file.

These outcomes hold for one writer of a Product at a time, the reference
tooling design's operating assumption. Where another run of the same move
writes during this one, a run the other stops restores the files it wrote,
which the other run's completed move may rely on: the Product can be left
half-moved, its names record recording a move the pages do not hold, which
`check-references` reports, and a rerun is no first run. A citation the
stopped run restored names the old place, which that record no longer lists,
so the check's message there, and `retarget`'s reason there where it names no
new place, give the correction by hand and name no command. `retarget`'s
reason is the words of one function (`reference_binding._no_move_known`). The
check's message holds them where no more particular correction applies, such as
the heading's remedy in text an anchor is made from. Naming no new place,
`retarget` re-bases no own link there either, the page or a section of it
alike, since no move of the old page is known: one predicate decides the
citations and the moved text (`retarget._Move.no_move_known`). Of a heading
whose page stands, a citation put back after the heading's completed move
names the old page, under which the record read no longer lists the anchor,
while it lists it under the page that holds it now: the check's message there
gives the link to write and names no command, since `retarget` of the old
page would take the moved section for moved again and hold on its own links
(`reference_binding._Moved.move_recorded`). A rerun that names the new place,
where its plan re-bases an own link, holds, exit 2, and writes nothing, after
one writer's completed move as after another run's; one whose plan re-bases
none, as after a move within one folder, finds nothing to rewrite and exits 0.
The names record's own-link witness then shows the moved links
as they stand at the new place and not as written at the old, and `retarget`
re-bases an own link only where it shows them as written at the old place
(`retarget._origin`; the reference tooling design, A re-base needs its origin
shown). A receipt supplied with `--from-record` must match the old page's
record. A move needs no separate receipt. The same pure selections in
`decisions.py` serve the check and the plan. The reference tooling design,
Computational calculus for a move, binds their laws and actual call sites.
The private successor compares a historical link with its current
reading before a second adjustment, including when the original target
has gone. A conflicting destination or unsupported joint move holds the
whole plan, including the record. The reference tooling design,
Pages and files moved together, states the committed companion test. The manager
classifies a moved relative link from its original directory before treating
it as incoming or self-referential. It checks the declared readers, possible
name holders and target observations again before the first write, as the
reference tooling design specifies. A changed observation requires a new
plan. The manager keeps no private move history.

Read the original and receiving pages at HEAD and in the index.
A committed destination can contradict a proposed adjustment even
when a preceding link disappears or a heading changes. Compare
destinations across the moved page. For a section compare only its
heading, using its original name at the source and its receiving name
here. These readings can stop a write. Only the exact slot within the
heading can establish a companion relationship. Give the historical
reader the same Product root as the working reader so it can distinguish
rooted links, which remain for the checker to diagnose.

Staging a rename can put the original spelling at the receiving path
before the first repair. Read the staged destination from the original
directory too. A staged destination alone supplies no contrary reading
if its unit matches the staged original witness, or if neither place
has a staged witness and the link still names the observed original
when read from there. For literal Git paths compare canonically
equivalent spellings only among the rows Git selected. This preserves
independent entries where the index distinguishes them. A committed
destination still counts except for a proven plain transfer.
Matching spellings cannot rule out a completed repair. Before re-basing
a broken link, `_own_links` also asks `_History` about its current target.
A separate tracked file or folder there corroborates the competing
reading even if deleted locally. A tree at HEAD or an indexed descendant
below the exact folder name suffices. Exclude the moving page and paths
outside the Product. Recheck every observed index absence before writing.
Without competing evidence a staged first move and an indistinguishable
restore follow the same original target.
Staging cannot prove a joint move. The existing committed companion,
current names and byte checks still decide whether to keep a live link.

A page or section can move more than once. Search both snapshots even
if one address still holds a different version of the page. Consider
identical copies and matching recorded link units, and missing or changed
Markdown pages on declared surfaces. If a snapshot records the same
unit at both the source and an unchanged neighbour, that match alone
says nothing moved between them. An identical blob still counts.
A stub can hide a prior location.
The page that gave up a section may still exist. Retain Git's exact name
and object ID. Use Git's reported object format and the page reader's
original bytes for blob comparison, including the UTF-8 byte order
mark and line endings. Match a heading and the path of its relative link, even
if other links changed. Each different target found this way holds the
plan. List it alongside the old and current readings. Recheck staged
candidate membership and identities before the first write.

An unchanged move in the latest commit can still need its first repair.
Require a single available parent, the same page blob moved alone
within the Product, the same staged page, unchanged working text and
the matching committed and staged old witness. Require a surviving
committed original target and a broken link here. Any competing evidence
still holds. No ordinary uncommitted move needs a parent search.

Compute the historical maps once per observed page version in
`retarget._History`. Reuse the citation reader, `_positions` and
`_from_old`. Feed the replay decision to `_link_action` before the live
test and combine conflicts through the existing `_hold_reason`. Outside
Git the existing names and target checks still apply. Within a plan,
read each requested tree entry and staged file once, including absence.
Before writing compare the commit and each observed index entry again.
Recheck a relied-on parent and any staged candidate set, including absence.
An unreadable or unmerged input stops the write. No Git state is written.
For P distinct paths this adds O(P) local Git queries, each subject to
Git's own lookup cost. Parsing and storage scale with the historical
page and names bytes read, plus O(P) observations. Each extra location
search reads O(N) tree or index metadata for N Product entries, with
a transient buffer of that size. Comparing declared text to Git blobs also
reads O(B) bytes for B bytes of that text per search. Each link adds map lookups and the
cost of retaining and displaying any alternatives. End all reuse with the plan. The preflight assumes
one writer after comparison. The restored and staged cases in
`TargetMoves` and `HistoricalDestinations` check the conflict, ordinary transfer and drift.

When conflicting targets hold a page move and the names record still
lists the missing old page, `retarget._hold` shows how to retire that
entry alone. Before the example it tells the author to restore any
missing target still intended and add one `--drop PATH` to the same
command for each other recorded path confirmed retired. The author
decides which paths to retire and checks the result with `check-references`.
Recording one of two pages that cite each other can remove the old name
needed by the next command in either order. The hold advises moving and
repairing one at a time where possible. Otherwise correct links by hand
before recording names, since an unintended self-link can resolve.

For each rebased link on an unheld plan, `retarget` adds the same
partial-restore limit to the existing optional `note` of the change.
The JSON result and `render` share that note in preview and write.
Use the existing `plan.own` entries, which also belong to `plan.changes`.
Incoming edits and held proposals receive no such note. This adds one
constant-size field per rebase, linear in the number of rebases, with
no new reads or cache. The note makes no inference about lost intent.

`record-names --write` writes its one file, the names record, by the same
writer. `write_whole` is given the record's bytes as the command read it, or,
where the command found no record, `util.NO_FILE`, which only a path that holds
nothing matches (`reference_binding._record_as_read`). A record another hand
changed, or wrote where none was, is not written: the command exits 2
(`reference_binding.WriteFailure`), naming it, and the other hand's record
stands. Its writer records the rename before it makes it, and the command
decides by the temporary file, as `retarget` does (`util.renamed`): a write
that an OSError stops before its rename leaves the record as it was, or, where
another hand changed it meanwhile, as that hand left it, and the command reads
the record again to say which, or, where that read fails, that it cannot read
the record again, with the error, naming no other hand; an OSError after the
rename, which only the folder's sync raises, exits 2 and says the record is
written as this run wrote it, and why; any other exception, an interrupt among
them, before the rename or after it, reaches the caller as it is,
the record as it was or as this run wrote it, and a temporary file the run
cannot remove named in a note on the exception; where its rename is
undetermined it exits 2 and says it cannot tell whether the record was written,
and a temporary file it cannot remove is named. It replaces no other file, so
nothing is restored. What it compares with is the record as its one
read found it, its bytes or no file (`reference_binding._read_names`,
`_record_as_read`): a record another hand writes, replaces or removes after
that read is never taken for the record read; it only stops the write.

The window left lies between the comparison's read and the rename: one read of
the file and one rename, with the new bytes already synced, and no planning or
parsing between them. An edit that lands in it is replaced unseen, and no read
after the rename can find it, since the rename removed the file that held it.
Closing it needs a lock that every writer of the Product takes, which editors
and Git do not, or an atomic exchange of two names (Linux `renameat2` with
`RENAME_EXCHANGE`, macOS `renamex_np` with `RENAME_SWAP`), which Python's
standard library does not offer. The design takes neither. The reference
tooling design's operating assumption, that one process writes a Product at a
time, covers the window. An interrupt leaves no rename undecided, since the
writer records each rename before it makes it, and no temporary file, save in
one window inside `tempfile.mkstemp`, after the temporary file is created and
before its name is returned: an interrupt that lands there leaves that
temporary file, `.<name>.<random>.tmp`, in the file's folder, and changes no
file of the Product; the command's message does not know of that file, and
names none. The outcomes above are claimed for one fault, the one that stops
the writes. After it the run recovers as far as it can, and no outcome is
claimed: an error of a call it makes while it restores, observes or reads a
file again, where it catches one, is named, and the run goes on with the other
files, so its message reports what it observed. An interrupt can land at any
line. One inside the writes, or inside a restore's own write, is decided by
its temporary file, as above. One that lands elsewhere while the run restores,
observes, reads again or builds its message can reach the caller as it is,
with no message: each file is whole, as read, as planned or as another hand
left it, but a file can be left as this run wrote it and a temporary file
left, neither named. One that lands before the writes start, or at
`retarget._apply`'s return after the last write, reaches the caller as it is
too, every file as read or every file as planned. No outcome is claimed for
two interrupts. What the comparisons remove is the loss of an edit made at any
other moment of the run, which lasts from seconds to a minute on a large
Product. A comparison finds an edit by the bytes it changes, so a write
of the very bytes a file holds is no edit it can find.

## Standalone V3 Package

For a V3 cut, the published project root may instead contain `standards/`,
`plugins/spec/`, `LICENSE`, and `release/release-note.md`. The project root is
exactly `specification_methodology/v3/`. Build tenants are not searched or
selected. If both `standards/` and `specification/standards/` exist there, or
another recognized project layout competes, acquisition refuses. Missing
required package members refuse; the adapter does not fall back to another
layout's release note. The existing optional plugin rule remains unchanged.

The adapter maps `standards/<member>` to logical
`specification/standards/<member>` and the package release note to logical
`releases/v<line>.md`. Installed paths and the canonical path-sensitive
standards digest recipe remain unchanged. The recorded project and standards
trees are the actual Git trees of the selected physical package. The manifest
schema and all historical manifest bytes remain unchanged. A physical layout
does not supply release authority: acquisition still requires an exact annotated
immutable cut and validates any expected manifest digest.

Basic install, manifest, verify, resolve, sync, adopt, and bootstrap operations
have no a_c or Representation prerequisite. The separately selected
`cohort-update` operation retains its existing contract. A V2-to-V3 consumer
migration must explicitly review entrypoints and other selected routes;
adoption still changes only the exact basis, and a `$schema` locator that names
the cut again. Schema validation
does not establish that every declared locator resolves. The
[V3 installation guide](../V3_INSTALLATION.md) identifies the changed built-in
entrypoints without introducing automatic route rewriting.

## Store

The logical layout is:

```text
<store>/
├── registry.json
└── releases/
    └── v<version>-rc.<n>/
        ├── manifest.json
        ├── standards/
        ├── plugins/spec/
        ├── release/release-note.md
        └── LICENSE
```

The physical root defaults to the user data directory for the host platform and
may be overridden by `STDO_STORE` or `--store`. Product Definitions never carry
that machine-local path. `stdo://releases/<cut>/...` resolves through the local
registry only after the entry is confined to the expected release directory.

Installation is staged under the store, verified, made read-only, and renamed
atomically. Existing bytes are never repaired or overwritten in place. A
damaged installation fails closed so the operator can inspect it.
Manager-owned store roots, registries, release directories, payload
directories, and payload files must be physical entries of their declared
type. Verification inventories directories, regular files, redirects, and
special entries without following them; every undeclared entry is damage.

## Operations

- `install` names an immutable RC cut directly and changes only the store.
- `verify` names a cut, or the release URI `stdo://releases/<cut>/` that
  `resolve` takes, and reports the same result for both; a URI that names a
  member, a query or a fragment is refused.
- `sync` installs and verifies the basis already pinned in one definition; it
  never follows the selector and never edits the definition.
- `adopt --dry-run` resolves and reports the exact latest selector target plus a
  digest over current definition bytes, cut, annotated tag, commit, tree, and
  manifest; a lagging selector or same-line downgrade fails closed, as does a
  target whose definition schema has another identity than a `urn:` `$schema`
  names, so the plan refuses what adoption would refuse, before any install.
- mutating `adopt` requires that externally accepted digest, re-derives it,
  installs only the bound target, rechecks the definition bytes, then atomically
  changes only `constitution.stdo.basis`, and a `$schema` that is a locator
  rather than the schema's identity. A `$schema` that is the schema's `$id`
  (`urn:stdo:schema:product-definition:3`) names no release: the manager reads
  the schema at `standards/schemas/product-definition.schema.json` in the basis
  and refuses it when its `$id` differs, so a definition names its release once.
- `bootstrap` owns only one delimited block in each declared agent file and
  preserves all other project bytes exactly. Targets are relative to the
  resolved `product.source_project`; every target is preflighted before writes.
- `fleet` discovers `stdo_<label>.json` files recursively while excluding VCS,
  dependency, generated, and managed-store directories. Every fleet write
  requires `--all`; adoption also requires its aggregate accepted plan digest,
  while bootstrap confines every source project to the fleet root.

## Complete Consumer Update

`cohort-update --definition <path> --selection <path> --dry-run` selects one
consumer by exact definition ID and emits its complete plan. The mutually
exclusive apply form requires `--accept-plan-sha256 <digest>`. A held dry-run
returns exit 1 with explicit source re-entry reasons; an invalid or unaccepted
operation returns exit 2. A successful dry-run is `planned`, never `complete`.
Only a verified successful application is `updated` and `complete: true` for
the explicitly selected relation.

The temporary invocation selection uses `kind: stdo.cohort-update-selection`,
`schema_version: 1`, the consumer `definition_id`, and three selections:

- `cohort`: repository transport, exact project-qualified annotated RC `ref`,
  accepted `tag_object`, and cohort-document `path`. The document supplies the
  STDO cut, Product population, portable member inventories, dependencies and
  publication repository. The existing GitHub publication convention supplies
  immutable commit/member URLs; unsupported publication locators refuse rather
  than infer a URL mapping.
- `companions`: one row per non-STDO cohort Product, naming `product`, its
  existing consumer `target_definition_id`, exact `definition_member`, proposed
  immutable `product_definition` and `contracts` locators, external physical
  `install_root`, and `links` (`path` relative to the consumer source project,
  `member` within the exact Product subtree, or `.` for its root). Each selected
  composition must already exist uniquely. Native routes are ordinary selected
  links; the manager does not discover host policy or claim native-host trigger
  qualification from a link check.
- `derived_context`: the complete owner-selected list of `program`, `map` and
  `bindings` paths relative to the consumer source project. An explicitly empty
  list is a scope selection, not semantic absence inferred by the tool.

The Axiom Indexer adapter reads its existing binding-set and logical-map
carriers. It verifies the map's canonical intrinsic digest, the canonical
program digest, and every declared `resolved_sources` digest. It uses
the program's calculus, frame, record-source, residual re-entry and optional
frame-index source edges and the map's source routes to require complete
declared source coverage. Frame-index membership sources are required directly
from the program even if the map omits their routes and observations;
removing a stale observation and recomputing the map digest cannot establish
readiness. Local URIs use
whole-document digest coverage: distinct fragments of the same URI document
share its exact byte evidence, including residual re-entry routes. They use
the existing Indexer Markdown heading convention to verify each required
fragment separately; a whole-document digest cannot satisfy an absent heading.
Physical resolution uses
the longest unique explicit binding prefix, confined to its physical root;
STDO URIs must select the target exact cut and are checked against its immutable
source bytes. If the consumer definition is a source, its proposed bytes are
used. This catches a map that would become stale through the update itself.
This adapter checks existing evidence; it neither executes semantic judgments
nor rewrites or regenerates a program or map. Source owners still own their
completeness and meaning.

Each companion install contains the cohort's exact qualified inventory, the
selected Product Definition and release record, and its declared semantic-index
assets. All are acquired at the exact companion commit; the plan binds this
install closure separately from the independently verified qualified inventory.
Unselected historical fixtures and other subtree content are not installed.
Selected native routes and symlink targets must resolve within this closure;
missing members, unsafe links and traversal refuse. Installs are
external to the consumer, nonoverlapping, and physically rooted. Files retain
their executable distinction; escaping symlinks, extra directories, changed
members and missing members refuse. Existing installs are never overwritten.
Absent installs are staged and verified before rename. No companion registry
or copied consumer dependency declaration is introduced.

The declared plugin and semantic-index assets are mandatory. The operation
verifies both native plugin manifests at the exact STDO cut and the exact
Representation program, map, validation report and source-corpus carrier at
the companion cut. The shared checker conserves their existing source-release
identity and complete ordered inventory, canonical program/map/report digest
relations, declared program-source coverage, resolved-source digests and exact
release-note member bindings. Missing or stale assets refuse before effects;
portable companion inventory alone cannot prove the complete cohort.

The plan binds selection bytes, definition bytes, immutable source identities,
all link preimages/targets, physical destinations and source observations. The
definition's unrelated fields and every unselected consumer file survive.
After staging, the operation rechecks source evidence and all consumer
preimages. It replaces selected links and then writes the definition atomically
as one file. A caught failure restores changed links and definition bytes and
removes newly created empty consumer directories; immutable staged installs can
remain for reuse. Callers must supply an exclusive consumer write scope. There
is no claim of a multi-path crash transaction: abrupt interruption or rollback
failure requires preimage-based owner recovery and cannot produce complete
readiness. The returned acceptance object is reproducible evidence for that
bounded operation, not a new workflow engine or persistent lock.

## Refusals

The manager refuses unannotated or malformed cut identities, lightweight or
lagging version-line selectors, a selector that does not match the highest
published RC, absent or ambiguous matching RC tags, zero or multiple recognized STDO project
layouts, channel downgrades, unaccepted or stale adoption plans, unexpected
manifest digests, damaged or extra installed entries of any type, store or
registry redirection, URI traversal, cross-basis schema locators, invalid
Product Definition shape or formats, bootstrap boundary escape, malformed
markers, and implicit fleet writes.

## Verification

The executable boundary is tested against unrelated temporary Git releases for
installation, reinstallation, tamper detection, URI escape, exact-basis sync,
latest-selector adoption, lagging-selector and downgrade refusal, marker
idempotence, fleet discovery, and refusal paths. A
repository dogfood tests independently install the immutable released
`v2.4.3-rc.1` and `v2.5.0-rc.1` cuts and check their known commits, inventories,
canonical aggregate digests, and historical manifest bytes. Synthetic
repository tests also prove the exact `specification_methodology/` monorepo
prefix, repository-root and standards-subtree identities, project-relative
logical members, and refusal of absent or ambiguous layouts. A second dogfood
boundary binds the source Product Definition to the exact installed public RC4
builder basis.
