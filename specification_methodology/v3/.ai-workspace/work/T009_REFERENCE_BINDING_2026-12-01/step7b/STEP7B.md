# T-009 step 7b: method repairs before the cut

Worker record for the Executive. Commentary, not law. Nothing here accepts a
disposition or assesses a candidate.

## Re-entry

`design_reframe` of the manager's reference check, whose text is
PRODUCT_DEFINITION, Reference check, with one additive field in the
definition schema (a build tenant's `fixtures`). `realization_refactor` for
the frame tools, the adoption plan's schema refusal and DESIGN_MODULE's
duplicated words. The release note is the release's record.

## Dispositions keyed by name

The rc.7 record numbered its claims by position (`D01` to `D93`), so a claim
added above another renumbered it, and the judgments cited claims and
sections by number. Here:

- `derive_dispositions.py` is the rc.7 derivation with each claim keyed by a
  stable name (its docstring states the keys) and a frame's copied sections
  compared with the successor's routes by heading, without numbers. Over the
  rc.7 inputs it reproduces the rc.7 record: 93 claims, 68 superseded, 9
  conserved, 16 intentionally removed, and every source, hunk and carried
  count equal; only the claim ids, titles and judgment texts differ.
- `rekey.py` gives each rc.7 judgment its claim's key after checking that row
  n of the keyed derivation has the title of `D<n>`, turns claim ids into
  keys and section signs into member and heading (17), and applies
  `READINGS.json`, 17 positions named by reading (bootstrap block items, the
  fit step, the verification step, the section that sets a variable). No
  position is left. `JUDGMENTS.json` is the result; `REKEY.json` maps each
  rc.7 id to its key. Dispositions are unchanged and none is accepted.
- `compare.py` compares the judged claims with a keyed derivation over this
  branch's payload (`COMPARE.json`): 93 judged, 718 claims; no judgment lost
  its claim; 77 kept claims have successor text that changed since rc.7 and
  must be read again; 625 claims have no judgment (622 changed sections, most
  of them T-009's renaming of headings and references, and three members:
  the definition schema, the definition template and the deterministic
  contracts example).

Rerun: `derive_dispositions.py --list --keys-out` over the predecessor export
of 3.1.0-rc.3 and each successor, with `--retitles ../RETITLES.json`; then
`compare.py`. The cut runs the same derivation with `--native`, `--manager`,
`--judgments JUDGMENTS.json` and `--out` once every claim has a judgment.

## Open for the Executive

- Purpose Context: the DESIGN_MODULE repair marks rule D01 of
  `stdo-python-pure-refactor` for review (its ground is DESIGN_MODULE's
  lead, whose edit removes the repeated words "and retrospective work");
  the index build refuses until it is re-entered and accepted with
  `build_indexes.py` on the development binding, `--index
  stdo-python-pure-refactor --output <new directory> --accept D01`, which
  writes the rule's ground digests to
  `authoring/stdo-python-pure-refactor/GROUNDS.lock.json`. Not accepted
  here.
- The cut sets the release note's title to the cut's version
  (`STDO <version>-rc.<n>` for a candidate): Getting Started, New Project
  sets `STDO_VERSION` from it. The cut also measures the Size table on its
  own source; the table here is this branch's.
- Purpose Context: 156 breaches stay in four evidence and disposition
  records of historical indexes; the rule calls evidence records records, and
  the check has no property that marks them.
- Builder is measured, not judged, on its basis; its framework reads the exit
  status, which is now 0 for a measure.
