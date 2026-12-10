# STDO 3.3.0-rc.31: the private cut

Ticket T-009 cut 3.3.0-rc.31 privately, once, on 10 December 2026
(11:52 to 12:40 AEDT), from the freeze
`8772eee24d3eaeee6a776993982f37b7dbb28718` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.31/` (`D`).
It follows rc.30's procedure. The step scripts are in `D/scripts/`, moved
one candidate on by `move_scripts.py` (`rc.31-work/port.sh`) and corrected
by named replacement before the run (`rc.31-work/fix_ports.py`). The
drivers are in `rc.31-work/cut/`. Each step's log is in
`rc.31-work/logs/cut/`. No rehearsal cut was made. Under T-009 row 12q, the
group command records are kept outside the repository in
`rc.31-work/records/`.

An independent review of rc.30 found statements that state the text of a
cited element or part (A3), and three family-table citations that had
dropped a paragraph the predecessor cited by its place. The owner's word of
row 12ab settled both before this cut. In the payload the three citations
are restored by name (SPEC_METHOD F11-R4, TRAVERSAL_OCCURRENCE F19-R9,
WORLD_MODEL F21-R6), three frame pages, `FRAME_INPUTS.json` and the frame
index are regenerated, and the release note's Size table is recounted
(`bb8011ea1`). In the disposition tools (`cedcb427e`) the derivation fails a
statement that states the text of a cited element or part
(`step7b/byte_claims.py`), three changed citations stand on row 12ab as
naming the same element as before (`claim_authority.py`, RULED), and the
conserved-by-rule rule names list-item ids beside row and Pillar ids
(`derive_dispositions.py`). The tools' sha256 at the freeze equal the
repair's `PORT.md`: `byte_claims.py` `2fb166df…bdae1`,
`derive_dispositions.py` `778e7113…23856`, `claim_authority.py`
`c87e954b…f312d`, and `proof.py` `0ad0dee3…acc20c`, unchanged. The manager
is rc.30's with only its version moved: `git diff 3e80f5d68 8772eee24` over
`v2` holds its two version lines alone. Over `v2` and `v3/build_tenants` it
holds 13 files: the five version lines and that payload repair.

Procedure differences from rc.30:

- `s10` runs `derive-refuses-rc30-judgments` in place of
  `derive-refuses-rc29-judgments`: the derivation refuses rc.30's own
  judgments (`rc.30-work/records/dispositions/JUDGMENTS.json`), exit 2,
  "refused: 76 byte claims fail (byte_claims.py)", and writes nothing. The
  brief expected 74. The 74 are the sentences that state the text of a
  cited element or part, the same 74 FAILS lines as the repair's run on
  `cedcb427e` (`rc.31-repair-work/source/runs/n1`). On this tree the two
  plugin manifests' claims, which name 3.3.0-rc.30, fail as well. The dry
  run before the freeze gave the same 76 (`rc.31-work/pre/neg-rc30-dry.sh`).
- `write_qualification.py` names that row and its count in place of
  rc.29's (`rc.31-work/port_writer.py`).
- `READ_AT.json` holds rc.30's 112 readings and adds the 25 claims rc.31
  restates that they did not hold, 137 in all (`rc.31-work/read_at.py`).
  Of the 112, 55 moved their fingerprints: 10 by the version alone; the
  three Foundation to law sections whose citations row 12ab restored; and,
  regenerated from them, the 39 frame claims, `FRAME_INPUTS.json`, the
  standards README's Documents and the release note's Corrected method.
  Each was read again against its record fields
  (`rc.31-work/claim_fields_diff.py`, `logs/claim-fields-diff.log`) and
  the successor text (`logs/succ-tree-diff.txt`). Every statement holds but
  the three Foundation to law sections', which rc.31 restates.
- `rekey_proposals.py` carries two rc.31 blocks, written by
  `rc.31-work/make_rc31_block.py`, each statement whole: `RC31`, the
  repair's 51 corrections, and `RC31_READ`, the manager for its version
  and the reason for each claim read again. The corrections are
  `rc.31-repair-work/CITED_ELEMENT_CORRECTIONS.json` (sha256
  `f48ab6596344b5bc36e42a2c4009d7e67548da58e59c0c90ea959920a6ae7c96`). The
  evidence they rest on, in `rc.31-repair-work/`, takes the place of
  rc.30's `rc30_cited_elements.txt`:
  - `s05_resolve.txt`
    (`5728600f800c39bb5d09c8d2001692af0f74c05fe9e14f9811963fa7a33bbf3b`)
  - `READ.json`
    (`50c1e2b09fa9ca0e29e66b6924116ed53e37304000878ead11d95058c440003c`)
  - `s11_holders.json`
    (`ee4a4306ad76b0208afdc6adc6ccf1937f8168447e9708fa3537c225e8474f20`)
- The rekey reproduces the repair's `JUDGMENTS-corrected.json` (sha256
  `d1a34746e93526981c17ad6ae74c5338eadf0c159f2808a7dcefa9d4aac4732e`), but
  for the version. Of 365 judgments, 354 are byte-equal and 11 differ by
  the version alone: the ten version claims and the manager. The repair
  built its file on rc.30's judgments, which name 3.3.0-rc.30. All 51
  corrected judgments are byte-equal (`rc.31-work/rekey_vs_corrected.py`,
  `logs/rekey-vs-corrected-dry.log` and `-cut.log`). The cut's
  `dispositions/JUDGMENTS.json` equals the dry run's, sha256 `08e0e031…0a883`.
- Scripts changed for counts and rule text: no step script pins rc.30's
  counts or rule text. Three work tools did, and are changed:
  - `compare_dispositions.py` allows exactly the three authorities RULED
    names to differ, where rc.30's allowed none. Before it compares, it
    writes rc.30's conserved-by-rule rule text as rc.31's, and it requires
    the rc.31 text in every rc.31 record.
  - `port_writer.py` sets the negative row's count to 76, where rc.30's was
    40.
  - `prep-b.sh` checks 25 added readings, where rc.30's checked 39.
- The derivation ran dry on the head before the freeze with the counts,
  statements and authorities below. Its conserved-by-rule records differed
  from rc.30's only in the rule text and in naming the dry run's proof
  record (`logs/compare-dispositions-dry*.log`).
- Two first runs stopped and wrote nothing. The second one's log is kept
  beside the run that followed; the first one's failure (an AssertionError
  in `port_rekey.py`) went to `logs/port-rekey.log`, which the rerun
  overwrote, so the log named for it shows only the step before it:
  - `prep-b.sh` stopped at `port_rekey.py`'s check of the docstring's last
    sentence, which rc.30's tool wraps across two lines. The check was
    narrowed, the one written file (`READ_AT.json`) was removed, and the
    script ran again (`logs/read-at-first-run.log`).
  - `write_qualification.py` stopped because `PREPUBLICATION.md`, which the
    record binds by digest, was not yet written. It was written and the
    qualification steps ran again
    (`logs/cut/write-qualification-first-run.log`, `logs/qual-first-run.log`).

## Commits on `release-prep/stdo-3.3`, from `cedcb427e`

- `ed90e976f`: the version 3.3.0-rc.31, in the same five places as rc.30.
- `729faa356`: `releases/3.3.0-rc.31/`, rc.30's tools with the version set.
  Its `RELEASE.md` summary states three things: the manager moves only its
  version; three family-table citations are restored by name (row 12ab);
  and each cited element is left to the claim of the section that holds
  it. `MIGRATION.md` is rc.30's with the version moved. The 46 tool tests
  pass.
- `8772eee24d3eaeee6a776993982f37b7dbb28718`, the freeze: this
  directory's three work tools, `READ_AT.json`, `rekey_proposals.py` and
  `write_qualification.py`. Its source equals `729faa356`'s.
- `35829ce432d6c9ddfe77e648f16c8a570648ff9d`, commit B: 18 paths, the
  two companions' version lines and Purpose Context's rebuilt indexes, as
  at rc.30. The same development build of each index on exports of rc.30's
  freeze and of `cedcb427e` gives each `SOURCE-DELTA.json` equal to the
  other and to the worktree's (`rc.31-work/logs/source-delta-measure.log`).
- The records commit: this README, `OPEN_FOR_OWNER.md` and the machine
  records listed below.

## What exists

- Native commit `1e5e757717b4e301b30ee3b955d0307d5cfff627`, tree
  `824b9e6c161f59dc21b11f45938b498ba172102d`, parent `b2e21ad0a`, as at
  rc.30.
- Annotated tag `specification_methodology/v3.3.0-rc.31`, object
  `6ecc472e1a0b1e487cbbb88eb2f1befe5de2f291`. It exists only in this cut's
  private repositories under `D`.
- Manifest SHA-256
  `24e5de0ca070ac721d71b7cc10baf3a739a08e3c1b571bc700bc3050c7e74d6e`,
  16,072 bytes. `D/store1` and `D/store2` install and verify it.
- `D/assets/`:
  - wheel `98f2abe2…3b65a`, 194,748 bytes
  - runtime `f0a31720…fce30`, 3,234,864 bytes
  - constraints `8c2b01c2…5127f`, 389 bytes, byte-equal to rc.30's
  - Purpose Context archive `14eb85cd…79353`, 361,355 bytes
  - STDO Skills archive `a8125714…87449`, 55,931 bytes

  Each companion archive was built twice, and the two builds are
  byte-equal. Compared member by member with rc.30's
  (`rc.31-work/compare_assets.py`), the wheel, the runtime, the Purpose
  Context archive and the Skills archive differ by the version alone. The
  manifest's entries differ in the release's identities, the standards
  tree and member set, and eleven members: the two plugin manifests, the
  release note and the eight payload members of the repair.

## Checks, beside rc.30's

| Check | rc.31 | rc.30 |
|---|---|---|
| Whole manager suite | 598 pass | 598 |
| Frame tests | 137 pass | 137 |
| Release tool tests | 46 pass | 46 |
| Payload reference check | 0 breaches, 0 notes (79 files) | 0, 0 |
| Whole v3 Product, installed manager on `D/store304` | 0 breaches, 8 notes | 0, 8 |
| Manifest members against the predecessor's | 87 equal, 11 differ | 95, 3 |
| Moved across version lines (`moved-lines`) | 43 commands; the predicate 0 breaches | 43; 0 |
| Byte claims: candidates, tested and holding, declared, failing | 125, 57, 68, 0 | 102, 57, 45, 0 |
| ticket-build adopt-alone, of 44,000 bytes | 43,996 (4 to spare) | 43,996 |
| ticket-build read-first, of 20,000 bytes | 19,844 (156 to spare) | 19,844 |

- The outputs of the whole v3 Product's check, the common design folder's
  and pages' checks and the names record equal rc.30's
  (`rc.31-work/logs/cut-v3-*-304.txt`).
- Each group's command names and exits equal rc.30's
  (`rc.31-work/compare_groups.py`), but for the row
  `dispositions/derive-refuses-rc30-judgments`, which takes the place of
  rc.30's `derive-refuses-rc29-judgments`. Outputs differ in:
  - version labels;
  - the wheel's and runtime's bytes;
  - file times in bootstrap listings;
  - a scratch folder's random name in one tool test's refusal;
  - and, from the repair:
    - the payload's and standards' words (325,943 against 325,917;
      292,174 against 292,148);
    - the manifest and export members compared with the predecessor's;
    - the rekey's counts (fingerprint changed 76, read again 140 and
      restated 114, against 73, 115 and 89);
    - the refusal of the predecessor's judgments (76 failing, against 40);
    - the character at which `cmp` first finds the two conserved-by-rule
      records differ (621 against 610), the rule text being 11 characters
      longer.

  The frames' words, the frame sizes, the dispositions' counts, the link
  checks', `proof.py`'s and the package check's counts equal rc.30's. The
  records directory's date is rc.30's, so no output differs by it.
- `moved-lines`: a Product governed on 3.1.0 moves to this cut by the
  printed steps in a fresh store that holds this cut alone. Its 43
  commands' names, exits and outputs equal rc.30's.
- The manager source record (`dispositions/MANAGER_SOURCE.json`) equals
  rc.30's once the version, identities and records directory are written
  alike, its standing naming rc.30's manager as the one whose version
  alone moved (`rc.31-work/compare_manager_source.py`).
- `PREPUBLICATION_QUALIFICATION.json`: 339 rows in 19 groups, 320 of them
  commands (297 passed, 17 refused as intended, 4 known differences, 2
  listings), as at rc.30. Each row of rc.30's has its equal here but
  `derive-refuses-rc29-judgments`, whose place `derive-refuses-rc30-judgments`
  takes (`rc.31-work/compare_qualification.py`). It names each output by
  its path in this directory at the cut. That output now sits at the same
  relative path under `rc.31-work/records/`, with the same digest.
- The probe outputs equal rc.30's recorded ones (`rc.31-work/dirs.sh`):
  - install check 5 (26 files);
  - the reproductions (4);
  - the scope probes (27);
  - the increment probes (1,305 of 1,306 files; the one is in one fixture
    repository's `.git` folder, `reviewer-cases/w-record-cut-by-hand`,
    which differs as at rc.30);
  - the old-shape record (15).

  The final checks find no `comments/codex` path and no cut tag in the
  work repository. They find nothing changed in the earlier candidate
  folders this cut reads, in the rc.30 repair's `migrate_edits.py` or in
  the rc.31 repair's files.
- Dispositions: 365 claims (249 conserved, 100 superseded, 16
  intentionally removed) and 382 conserved by rule, as at rc.30.
  - Authorities: 281 rule, 78 owner decision, 6 mechanical, none for the
    owner. No disposition differs from rc.30's.
  - Three authorities differ, each as `claim_authority.py` RULED gives it
    on row 12ab, with rc.30's authority kept after "the rest stands on":
    - IDENTITY, Boundaries and sufficiency claims;
    - DESIGN_MODULE, Foundation to law;
    - TICKETS, Upward propagation check.
  - 61 statements differ: 10 by the version alone and 51 beyond it, each
    equal to the statement `make_rc31_block.py` wrote.
  - Each conserved-by-rule record carries the rule text of row 12ab item
    (3).
  - `rc.31-work/compare_dispositions.py` finds no failure.
  - `claim_authority.py` checks its citations against the main checkout's
    tickets with 0 failures (`rc.31-work/logs/authority-check.log`).
  - [The open list](OPEN_FOR_OWNER.md) holds no disposition and names
    what remains the owner's.

## Records committed here

The work tools of the freeze, and the records a later step or procedure
reads:

- `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json`: status
  `identity-and-operation-checks-passed-not-qualified`.
- `PREDECESSOR_DISPOSITIONS.json` and `OPEN_FOR_OWNER.md`.
- `INSTALLS.json` and `REF_PLAN.json`.
- `native/NATIVE.json`, `dispositions/MANAGER_SOURCE.json` and
  `probes/PROBE_SOURCE.json`, which the next cut's scripts read.

Left out, as at rc.30: `QUALIFICATION_RECORD.json` (status
`identity-and-operation-checks-passed-not-qualified`, carrier commit B),
`COHORT_DRAFT.json` and `EXPECTED_ASSETS.json`. They are in
`rc.31-work/records/` with the group records. No step script, driver,
release tool of `releases/3.3.0-rc.31/` or work tool of this directory
reads them from a committed records directory. Within this cut, the
qualification step read `COHORT_DRAFT.json` from this directory before the
records commit.

Nothing is pushed, published, tagged in a shared repository, assessed or
qualified.
