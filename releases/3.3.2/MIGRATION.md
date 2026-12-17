# Migrating to STDO 3.3.2

An existing Product changes its basis only through its own authorized
adoption. Existing installations and receipts are preserved. Install this
release in a fresh store that you select explicitly.

## From 3.3.1-rc.1

3.3.2's frames and standards are 3.3.1-rc.1's, except PRODUCT_DEFINITION,
Reference check. That section changes what the reference check decides and
how `retarget` moves own links. No heading of any standard is renamed, so
no citation of the basis moves. The line is new, 3.3.2, so the move sets
the selector by hand:

1. Set `constitution.stdo.selector` to `stdo://channels/3.3.2`. This cut is
   the line's only release, and the manager resolves the selector to it.
   Then run, in this order:
   - `stdo sync --definition <definition>`;
   - `stdo adopt --definition <definition> --dry-run`;
   - `stdo adopt --definition <definition> --accept-plan-sha256 <digest>`,
     where `<digest>` is the `plan_sha256` the dry run printed;
   - `stdo sync --definition <definition>`.
2. Run `stdo record-names --definition <definition> --write`, then
   `stdo check-references --definition <definition>`.
   - The adoption recorded at `constitution.stdo.adopted` stays.
   - The record is written first because this manager reads front matter
     whose delimiters carry trailing spaces as front matter, and GitHub
     footnotes as footnotes. It can therefore find other names on the same
     pages than 3.3.1-rc.1's manager did. While the record 3.3.1-rc.1 wrote
     differs from what the pages hold, the check of a Product that records
     adoption is invalid (exit 2) and names that command.
   - The record now also keeps a digest of each page's relative links under
     each heading. A record written by an earlier manager lacks it, which
     the check does not mind. A move needs it (step 4).
3. Read the report. Each finding of the text scan that 3.3.1-rc.1 reported
   as a breach is now a note, which never fails the check. Repair each
   breach that remains, and read each note once. In a Product Definition
   field, the anchor of a heading whose words another heading of its page
   holds is now a breach: give the heading meant an alias of its own and
   name the alias there.
4. Run every move with this manager. Before moving a page or section whose
   own relative links the move re-bases:
   - while the text stands at its old place, run
     `stdo record-names --definition <definition> --write --receipt <old page>`
     and keep the value it prints;
   - move the text;
   - run
     `stdo retarget --definition <definition> <old> <new> --from-record <value> --write`;
   - run `stdo record-names --definition <definition> --write`, then
     `stdo check-references --definition <definition>`.

   Without the value, `retarget` holds: it writes nothing, in a dry run
   alike, exits 2, and names each link and citation it would change, the
   record that would decide and the correction by hand. Each hold names its
   class:

   | Hold | What the record shows | What to do |
   |---|---|---|
   | `no-value` | the links as written at the old place, and no value was given | run the line the hold prints with the value; if none was taken, put the text back, take it, and move again, or write the links by hand as the hold's items say |
   | `other-value` | the value given is not the record's for the old page | take the value again from the record that stands, with the text at its old place |
   | `missing` | no digest of the links, as in a record an earlier manager wrote | with the text at its old place, write the record and take the value with this manager, then move |
   | `completed` | the links as they stand at the new place, not as written at the old: a completed move run again, or a record written after the text moved | where the move is done, nothing; otherwise put the text back, write the record, take the value and move again |
   | `obsolete` | the old place with other links than the moved text holds, or the text at neither place, as after an earlier manager's move | the line the hold prints; after an earlier manager's `retarget --write`, the `stdo record-names --definition <definition> --write --drop <old page>` line it prints |
   | `ambiguous` | parts of the moved text that disagree about where their links were written | put the text back and move it in parts, or write the links by hand as the hold's items say |

   A move that re-bases no own link, as one within a folder, needs no value.
   Run a hold's printed line as printed. A dry run's line omits `--write`, and
   a write's carries it.

Do not run an earlier manager's `retarget --write` on a Product whose names
record this manager wrote. The earlier manager rewrites the citations and the
moved text's own links once, refuses to change the names record ("not as
stdo record-names writes it") and exits 1. This manager then holds that move
`obsolete`, with or without the value taken before it, and the check reports
the record not current (exit 2). To recover, run the
`stdo record-names --definition <definition> --write --drop <old page>` line
the hold prints; the check then passes. Run every move with this manager.

The manager of this release reads some pages differently, so the check can
give another verdict on the same pages:

- A predicate that failed only on a finding of the text scan passes. Those
  findings are a release version, a version in a name, a content digest, a
  section number, a line number or range, and an ordinal in prose. Each is
  now a note.
- A page with a GitHub footnote passes. 3.3.1-rc.1 reported `[^1]: Ibid.` as
  a dead citation of the file `Ibid.`.
- A numbered heading's anchor, or the anchor of a heading whose words another
  heading of its page holds, is a `numbered-anchor` breach in these places,
  whatever it resolves to:
  - a destination a page declares;
  - a Markdown link, image or reference definition;
  - text written as a link;
  - a path in angle brackets;
  - an autolink;
  - an HTML element's destination;
  - a Product Definition field.

  In a bare path and in other text it is a note. A Product Definition field
  that names the anchor of a heading whose words another heading of its page
  holds is a breach where 3.3.1-rc.1 reported none; a numbered heading's
  anchor in a field was a breach already.
- A `retarget` whose move re-bases the moved text's own links holds, exit 2,
  and writes nothing, unless it is given the value. 3.3.1-rc.1 wrote that
  move, a folder's move whose text holds relative links among them.
- A folder or a special file at the names record's path makes the report
  invalid, exit 2, whatever the standing, naming what stands there.
  3.3.1-rc.1 read it as no record. Move it aside, then restore or write the
  record as the message says.
- No read follows a symlink below the Product's root. Where a verdict
  depended on what such a symlink points to, it can change:
  - a member of a `standards` folder;
  - the names record;
  - a `specification` folder or a definition file, when one tree is told
    from another;
  - `retarget`'s tests of a place.
- A citation whose path runs through such a symlink cites no page and no
  name. The check lists it as not resolved, `--cited` does not list it, and
  `retarget` lists it as not changed, under the rule `symlink`. Write the path
  without the symlink.

Purpose Context's indexes of this release are `stdo-sdlc-workflow` and
`stdo-python-pure-refactor`, rebuilt on this cut. The cut they bind is named
only in their generated records. Install the Skills distribution of this
release with its pinned Purpose Context, as its Getting Started, New Project,
states.

## From 3.3.0-rc.31

A Product on 3.3.0-rc.31 moves as
[3.3.1-rc.1's migration](../3.3.1-rc.1/MIGRATION.md) gives it, with this
line's selector, `stdo://channels/3.3.2`, in its step 1. Then follow From
3.3.1-rc.1 from its step 2. The verdicts that 3.3.1-rc.1's migration lists
change as it says, and then as this page says.

## From a 3.1 release

A Product on 3.1.0 or an earlier release moves as
[3.3.0-rc.31's migration](../3.3.0-rc.31/MIGRATION.md) gives it, with this
line's selector, `stdo://channels/3.3.2`, in its step 1. Then follow From
3.3.1-rc.1 from its step 2.
