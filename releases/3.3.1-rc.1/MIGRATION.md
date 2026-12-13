# Migrating to STDO 3.3.1-rc.1

An existing Product changes basis only through its own authorized adoption.
Existing installations and receipts are preserved; install this candidate in
a fresh, explicitly selected store.

## From 3.3.0-rc.31

The standards and frames of this cut are those of 3.3.0-rc.31, byte for
byte, so a Product governed on 3.3.0-rc.31 changes no page to move. The
line is new, 3.3.1, so the move sets the selector by hand:

1. Set `constitution.stdo.selector` to `stdo://channels/3.3.1`. Then run
   `stdo sync --definition <definition>`,
   `stdo adopt --definition <definition> --dry-run`, then
   `stdo adopt --definition <definition> --accept-plan-sha256 <digest>`,
   where `<digest>` is the `plan_sha256` the dry run printed, and
   `stdo sync --definition <definition>`.
2. Run `stdo record-names --definition <definition> --write`, then
   `stdo check-references --definition <definition>`. The adoption recorded
   at `constitution.stdo.adopted` stays. Step 2 writes the names record
   first because this cut's manager can find more names on the same pages
   than 3.3.0-rc.31's did (the cases below), and then reports the record
   3.3.0-rc.31's manager wrote as not current: the check of a Product whose
   adoption is recorded is then invalid (exit 2) and names the same command,
   `stdo record-names --definition <definition> --write`.

The manager of this cut reads some pages differently, so the check can give
another verdict on the same pages:

- A page whose first line is `---` followed by prose has no front matter;
  its citations are read and checked. 3.3.0-rc.31 skipped them.
- Where two headings read `Notes`, the anchor `#notes-1` names the
  repeated one by its place: a citation of it is a numbered-anchor breach.
  A heading named `Notes 1` keeps `#notes-1-1`.
- A page that starts with a byte order mark resolves its anchors.
- A licence or notice file beside a package manifest that opens with a
  byte order mark and declares a licence is third-party text and is not
  checked; 3.3.0-rc.31 could not parse that manifest and checked the file,
  so a breach it reported there is gone.
- A licence or notice file beside a package manifest that is a symlink, or
  lies below one, is checked: the manifest is not read and declares no
  licence. 3.3.0-rc.31 read the manifest through the symlink and, where the
  manifest it points to declares a licence, did not check the file, so a
  breach in it is now reported.
- Where a `standards/frames` folder or a `standards` folder is a symlink
  below the Product's root, or lies below one, the frame generator's inputs
  and the method's member `SPEC_METHOD.md` under it decide nothing: the
  README of that `standards` folder has its marked regions checked, and
  neither the tree nor a plugin manifest beside it is taken for the
  method's own payload. 3.3.0-rc.31 followed the symlink, so a breach in
  those regions, or the method's release version in such a plugin manifest,
  is now reported.
- A licence or notice file beside a `pyproject.toml` or `Cargo.toml` whose
  lines end with a lone carriage return is checked: such a manifest is not
  valid TOML, which ends a line only at a line feed or a carriage return
  and a line feed, so it declares no licence. 3.3.0-rc.31 read each lone
  carriage return as a line feed before parsing and did not check the
  file.
- A line ends only at LF, CRLF or a lone CR; U+2028 and the other Unicode
  separators end no line, so the reported line numbers are the ones a text
  editor shows.
- A declared surface named in another letter case than the files on disk
  is listed as declared and not yet written, on a case-insensitive volume
  too; nothing under it is read.
- A page that is a symlink is listed as not read; a citation of it is
  listed as not resolved, with that reason, and is no breach.
- A citation without a fragment of a folder, of a file that is no page or
  of an unreadable page resolves; 3.3.0-rc.31 stopped there with a defect
  of the manager. A citation with a fragment of an unreadable page makes the
  report invalid (exit 2).

`stdo retarget --write` now compares each page with what it read before it
writes. When its writes stop, at a failed write, a file another hand
changed or an interrupt, it restores each file it replaced that still
holds what it wrote, lists any whose restore fails too, names each file it
cannot read again as such, with the error, without taking the failed read
for another hand's change, and exits 2. These outcomes hold for one writer of a Product at a time: where
another hand stopped a run, one whose restore failed too included, its
message names `stdo check-references --definition <definition>` to run
before any rerun.
`stdo record-names --write` refuses to overwrite a names record another
hand changed since it read it.

Purpose Context's indexes of this cut are `stdo-sdlc-workflow` and
`stdo-python-pure-refactor`, rebuilt on this cut; the cut they bind is
named only in their generated records. Install the Skills distribution of
this release with its pinned Purpose Context as its Getting Started, New
Project, states.

## From a 3.1 release

A Product on 3.1.0 or an earlier release moves as
[3.3.0-rc.31's migration](../3.3.0-rc.31/MIGRATION.md) gives it, with this
line's selector, `stdo://channels/3.3.1`, in its step 1.
