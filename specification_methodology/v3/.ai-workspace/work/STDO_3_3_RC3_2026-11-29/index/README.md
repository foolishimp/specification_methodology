# Package 1L: a Purpose Context index on the 3.3.0-rc.3 cut

T-008 package 1L, 29 Nov 2026. This is a Worker record, not ratified text.

## Result

Purpose Context's own release constructor built
`stdo-3.3.0-rc.3-sdlc-workflow-v1` (purpose `sdlc-workflow/1`) and
`stdo-3.3.0-rc.3-python-pure-refactor-v2`. Both bind the private candidate
`stdo://releases/v3.3.0-rc.3/`: native cut
`1ebb9d0dc8e64e4aa0eab29d81a1ec64dcc2714d`, manifest sha256
`a6743d980d37f72d82d1d561a6502ba0eb67a23d8091dc3396da032a6a6424f2`.

- The tool code was not changed. The inputs were a new release target,
  `purpose_context/authoring/release-targets/3.3.0-rc.3.json`, and the
  predecessors `stdo-3.1.0-rc.3-*`.
- The Purpose Context source commit is `42c0cdd9a`. The source public
  manifest is now `5e13a9d6…b4a7`, with release 3.3.0-rc.3.
- The Product's packager wrote a portable distribution to
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/index/purpose-context`
  (53 files, public manifest pin
  `86bee9ca1b865c8e2ed761baf8ac61679b5e9f6402b382993670bd5b0e9db908`).
- The page for a Worker is
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/index/README.md`.

The SDLC index fits a Worker on the Line Count fixture's T-001: the fixture's
frame basis selects `SDLC_DEFAULTS.md` "Selected default flow", and that
file is byte-identical in rc.2 and rc.3. Its identities:

- index file sha256 `bb1d0ceb…4955`;
- corpus `d5421348…2fc`;
- 40 rules over 12 members.

## Grounds

The predecessor sources come from the tag `specification_methodology/v3.1.0-rc.3`
(`git archive`). Every member hash equals its pin. Between that tag and
rc.3, FOUNDATIONS and ACTIVATION gained only subheadings with blank lines.
Three other members changed text: PRODUCT_DEFINITION §11 at lines
1047-1056, TICKETS at lines 1356-1357, and RELEASE at lines 607-609.

| | Python (190 ground refs, 113 rules) | SDLC (74: 64 heading grounds, 10 carried spans; 40 rules) |
|---|---|---|
| Conserved, placed by the constructor unaided | 177 (163 in place, 14 moved, as SOURCE-DELTA records) | 51 heading grounds (section hash equal) |
| Conserved, carried inside a declaration because the rule has another changed ground | 9 (8 in place, 1 moved) in C01, C06, C09, C10 | 15: 8 equal heading grounds of W01, W12, W18, W30, W33, and 7 carried 3.1.0-rc.3 spans of W11, W38, W40 (3 in place, 4 moved) |
| Re-anchored: old bytes equal new span minus inserted heading and blank lines | 4 (C01, C06, C09, C10) | 6 (W05, W37, W38 span; W12, W18, W33 on ACTIVATION §4) |
| Re-entered for meaning | 0 | 2, both on PRODUCT_DEFINITION §11 |
| Dropped | 0 | 0 |

`evidence/REANCHOR-EVIDENCE.json` holds the byte check for each re-anchor.
An amendment replaces all of a rule's grounds, so each declaration lists
every ground of its rule in the original order. The constructor's
SOURCE-DELTA confirms the result:

- every changed rule changes only in `source_refs`, except W30, which also
  changes `text`;
- the source-id order of every rule is unchanged;
- the purpose fact meanings, the family guard and the unresolved items are
  equal.

The two judgments:

- **W01.** The changed paragraph of §11 adds frame declarations under
  `frames/` and their section-digest manifest to the derived surfaces it
  governs. It also adds an unresolved route or bind as a cause of
  staleness. W01's claims rest on the unchanged paragraphs, so its text
  stays as it was. The existing source-role amendment then applies.
- **W30.** One clause was added. It now reads: "Any mismatch makes it
  stale, as does a route or bind that no longer resolves in a frame
  declaration that a released cut or installation carries; do not use it as
  current." The rest of the rule is byte-equal. I read §11 and ACTIVATION
  §2 "Staleness of derived surfaces" (unchanged) in full first.

**Outside every ground.** The TICKETS line 1356 sentence ("Each shape
carries the `title` field in its level-one heading") and the RELEASE line
607 sentence sit outside every ground. No rule covers them. Whether the
purpose needs them is for the assessor.

## Checks

The commands are in `COMMANDS.json`; output paths and sha256 are in
`OUTPUTS.json`.

- The constructor first ran with `--check` (stale, no refusal), then built,
  then ran `--check` again: `current`.
- `test_sdlc_index.py`: 28 tests OK.
- `test_successor_boundaries.py` on the new entry: 7 of 8 pass.
  `test_only_w35_guard_changes_from_rc1` requires the index to differ from
  3.1.0-rc.1 only in W35's guard. That describes the rc.2 index. The
  committed 3.1.0-rc.3 index already differs in W09 and W11, so this is the
  test's fixed subject and was not caused by this entry.
- `stdo-private verify`: valid, and byte-equal to `install-1/verify.stdout`.

## Asking a question, served and refused

The demonstration outputs are under
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.3/index/demo/`.
The query was a Worker on T-001 with `action: work`, `boundary_kind: none`,
the rc.3 basis and the trial of this package.

**Served.** The commands were `bind`, `select`, `consume` and `check` from
the distribution's `context.py` (README block; the smoke test reran it as
written).

- Result: `selection_status: ready`, 20 rules (18 applicable), `gaps: []`,
  `use: experimental-candidate`, `covered: false`, check `content_verified`.
- `CONTEXT.md` is 15,840 bytes and `CONTEXT.json` is 40,288 bytes.

**Refused.** The refusal used a byte-only scratch copy of the method root.
Line 928 of `standards/ACTIVATION.md` sits inside the grounds of W37 and
W38, which were both selected. After binding, it was changed from "makes it
stale" to "leaves it current". Both commands then exited 2:

- `select` returned `{"status": "refused", "reason": "stale source: ACTIVATION"}`;
- a new `bind` returned `refused: actual selected source differs: ACTIVATION`.

The first attempt copied with `cp -R`, which kept the store's read-only
modes, so the change failed to write. That attempt is kept under
`demo/runs/attempt-1-copy-kept-readonly/`.

**What a Worker reads.** To use the index for this query, a Worker reads
the page (3,897 bytes), PURPOSE.json (3,536 bytes), the four command outputs
(15,103 bytes) and CONTEXT.md (15,840 bytes). That is 38,376 bytes in all,
before any owning section it follows.

## Standing

Built by the constructor, current under `--check`, mechanically valid,
**unassessed**, so `covered: false`. It is usable only under a trial that a
grant names.

`covered: true` needs an assessment bound to the exact index file, corpus
and complete query, query id included, with no material unknowns. I may
not assess my own index. EVALUATION §3 states that "Whether two activations
of one model family are independent for a semantic judgment is a policy the
governing basis states for the claim; the default where it is not stated is
that they are not independent." Unless T-008 states that policy, a Claude
reviewer is not independent of this author.

The next package therefore has two routes for item 8:

1. Fix the Worker's `QUERY.json` in advance and have an assessor of another
   model family assess it.
2. Run under trial and record `covered: false`.

Item 8 says a covered query is answered. Which route meets it is for the
Executive or the owner.

## Left as found

- The README, `RELEASE.md`, `AGENTS.md`, `authoring/README.md`,
  `references/sdlc-workflow.md` and `references/method-targets.md` of
  Purpose Context still name 3.1.0-rc.3 as current. The distribution
  carries them. Editing them would change the public manifest; they are
  outside this package.
- The source public manifest now names release 3.3.0-rc.3. A Skills
  distribution that pins the Purpose Context manifest needs a fresh pin; no
  Skills file was changed. The companions decision remains the owner's.
- The fixture under `rc.2/cases/` binds rc.2. `rc.3/cases/basis/` holds only
  an rc.3 `stdo_default.json`. The next package needs a fixture bound to
  rc.3 so that `operative_basis` and the adoption facts are observed.
- `test_only_w35_guard_changes_from_rc1` is bound to the rc.2 subject.
