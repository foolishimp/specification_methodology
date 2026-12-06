# STDO 3.3.0-rc.24: the private cut

Ticket T-009 cut 3.3.0-rc.24 privately, once, from the freeze
`8f10cec43c109831d8038dacf90744f98d0b70ae` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.24/`
(`D` below), with the scripts in `D/scripts/`, ported from rc.23's. Each
command is recorded here by `run.py`, one `COMMANDS.json` per group.
Scratch, `TMPDIR` and logs are in
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.24-work/cut/`
and `rc.24-work/logs/`; each step's command line and output is in
`rc.24-work/logs/cut/<step>.log`, written by `rc.24-work/cut/step.sh`, and
`rc.24-work/cut/phase.sh` ran the steps in rc.23's order, phase a from the
freeze to the pin and phase b from Purpose Context's checks on commit B to
the whole suite.

One step failed on the first run. `D/scripts/s6b-repin-cases.sh`, as the
port left it, replaced rc.22's manifest digest in the two case definitions,
which, copied from rc.23, pin rc.23's; it matched nothing (its log printed
0 for this cut's digest in both), every later command that verifies those
definitions refused for the digest (`cases/`: 2, `bootstrap/`: 6 `new-*`
commands, `repairs/`: 13 of `s12`'s and `s12b`'s), and phase a stopped at `s12b-reader-call`, whose
summary could not parse a refusal. The step now replaces rc.23's digest,
`355aa39e…4adf`. A sweep of every token of 9 to 64 hex characters on a
non-comment line of the cut scripts found each other token equal to
rc.23's same script a fixed one (the predecessor 3.1.0-rc.3's native
commit and manifest, rc.7's and rc.10's manifests, the fetched origin/main
and its merge, the stopped rc.11's folder name), and each token that
differs from it moved on to rc.23's or this cut's identities. `rc.24-work/cut/rerun-cases.sh` moved the first run aside, kept in
`rc.24-work/logs/cut-first-run/` (the three groups' records, the five step
logs and the case state `s7` and `s8` wrote, `store-older` among it), and
ran `s6b`, `s7`, `s8`, `s12` and `s12b` again in phase order; `phase.sh
a-rest` then ran phase a from `s10a`. Nothing before `s6b` ran again: the
freeze, the native commit and tag, the manager, the installs and store 1
are the first run's. The second run's `s6b` log equals rc.23's, and its
groups' names, exits and outputs equal rc.23's (Groups).

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record.

The designs are
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md),
[the basis reader](../../../build_tenants/common-design/basis-reader.md),
[definition adoption](../../../build_tenants/common-design/definition-adoption.md)
and [the source-line seam](../../../build_tenants/common-design/source-line-seam.md).
This increment changes the first only. The manager's test
`tests/test_reference_scope.py` reads its outcome table, its move rules and
its core values table from the reference tooling page.

This cut is the tenth small increment on the reference tooling. It holds
the Executive's three rulings on the 28 statements rc.23's statement read
found not held:

- **U4, a section move carries its sub-headings** (design_reframe of what
  `retarget` carries). `stdo retarget` of a section decides by the declared
  carrier, the section as it stands at the page it went to read against the
  names record, which names it carried: each it carried and that page
  holds is rewritten in every citation the check reads, a section's own
  link among them, and dropped from the old page's entry at the write; each
  it carried that the page holds under another anchor is left, its
  citations not changed under the rule `anchor` and listed, the record
  keeping it; where two other pages hold the moved anchor, or none, or no
  names record is read, nothing is carried (`retarget._carried`). Outcome
  rows 81 to 85; `SectionMoves`, a property over section moves; the law
  that `retarget` rewrites enough reads the carrier.
- **U1, the parser cache** (realization_refactor). `commonmark.parse` and
  `commonmark.html_page` keep every text for the process, one command, so
  each page's text is parsed once per command; the memory grows with the
  texts the command reads. `ParsedOnce` with 600 Markdown and 80 HTML
  pages.
- **U2, core values by declaration** (design_reframe, no output changed).
  The design page's Core values section maps each domain outcome the code
  declares (`reference_binding.OUTCOMES`, `retarget.OUTCOMES`) to one value
  of FOUNDATIONS, Results, once, as a total function; the exit status
  carries the run's value; a report states the domain outcome only.
  `CoreValues` reads the table and checks it total over the declared
  outcomes.
- The statement read, rerun where it can have changed
  (`closing/statement-read.md`: 1,311 statements; 1,055 held by a test,
  107 by a probe, 149 stating no behaviour of the code, 0 not held). It
  found one statement not held, repaired in the design.
- The release note gains one bullet for each ruling; its Size table is
  recounted. PRODUCT_DEFINITION's Reference check is 33,608 bytes, 14 more
  than rc.23's (P131).

Commits on `release-prep/stdo-3.3`, from `4376784b36e08bffa70eab80366a8bbf68d766a3` (rc.23's records):

- `9988f93a961c36a5a4ecaa0a7308747baf0a119f`: U1's design, the operational assumption on parsing.
- `924628b179379dca49e2deca73e3c31910d55f96`, `25968fe17d98bd6c53d53e7ee2c3dc1bbe4c469a`: U1's test, written first, then widened to the
  HTML page cache, each run from its commit's archive and failing on the
  earlier code (`tests/tests-first-archive-924628b17-ParsedOnce.log`,
  `tests/tests-first-archive-25968fe17-ParsedOnce*.log`).
- `7b753d338f402ca555ea4b97433ba17043688359`: U1's code, both caches unbounded.
- `970ee245d012f95de688a55c76d88a875761378a`: U4's design, Names a moved section carries, outcome rows 81
  to 85.
- `76ba5de3721f831c792cdea4a07ef0082654456a`: U4's tests, written first, run from this commit's archive,
  whose source equals `7b753d338f402ca555ea4b97433ba17043688359`'s
  (`tests/tests-first-archive-76ba5de37-U4.log`): 33 cases fail, row 85
  passes.
- `c2700b16d07cf06b0200a5eeed12a36ab94e915c`: U4's code, `retarget._carried`.
- `79d61be6e03177a3a286064498359066e02206db`: U4's design again, P131 and the law on the names record.
- `655a8d26e940ec4d9e1adeeb9849d6d5ce40c13b`: U4's tests again, `RemedyLaw`'s list and the check's
  reading of the record after a name is left.
- `6d9dec508149b23aa20a692c34ef0d716314c53b`: U2's design, Core values.
- `991bb9171752ddce7d9439d84a9863f296d44b65`, `0cfedd0313debb10bafa00e728bd469aaf5d18ff`: U2's test, written first, and its bench
  repaired, each failing on the earlier code with `AttributeError`
  (`tests/tests-first-archive-991bb9171-U2.log`,
  `tests/tests-first-archive-0cfedd031-U2.log`).
- `17b4f1f44628ccf41bd865a874f6a624ad574252`: U2's code, the declared outcome sets.
- `f3813a730bd2bba6681df30a2178ed9d7b69e4f6`: U2's design again, a mention maps to `out_of_frame`.
- `b7ea30be6bb22b87bd620fb7e507ee30d29950fe`: U2's test, each row's value one core value; it fails on the
  page before `f3813a730bd2bba6681df30a2178ed9d7b69e4f6` and passes after
  (`tests/tests-first-archive-b7ea30be6-CoreValues*.log`).
- `f66724618ed74738fbab2ee1b2552dc4c80fd9bd`: the release note's bullets; the Size table recounted.
- `be9eb482124279bd1e3732e93bbf00f08c0d7ac2`: the version 3.3.0-rc.24 (the manager's `pyproject.toml` and
  `__init__.py`, both plugin manifests, the release note's title).
- `542f5055eadc6967755954a31e77f151611d1975`: `releases/3.3.0-rc.24/`, rc.23's tools with the version set;
  the 46 tool tests pass.
- `9452134f81ac0117ee46ac30f48aadef590f78d2`: design wording, the case table's row written out.
- `ad35b9e52b74504c212897e06ef89a105a8509d1`: the v3 names record, the design page's two new headings.
  Rehearsal 1 ran on this commit.
- `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334`: design, the statement read's repair of the `retarget` row's
  own-link clause and the renamed sub-heading's case.
- `8f10cec43c109831d8038dacf90744f98d0b70ae`, the freeze: this directory's work tools (`run.py`,
  `install_catalog_entries.py`, `write_qualification.py`,
  `rekey_proposals.py`, `READ_AT.json`). Its source equals `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334`'s
  (`v2`, `v3/build_tenants`, the v3 names record and `releases/`, by
  `git diff --quiet`, `rc.24-work/cut/freeze.sh`).
- `f9fa2edd3dd9b3c1d1911ba2a81f5e633ba78a53`: commit B.

Each tests-first archive was made by `git archive <commit> --
specification_methodology/v2/src specification_methodology/v2/tests
specification_methodology/v3/build_tenants/common/standards
specification_methodology/v3/build_tenants/common-design/reference-tooling.md
specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md`
into `rc.24-work/tf/<commit>/` (`tests/tf-archive.sh`), and checked before
the run to hold no `comments` folder; `tests/run-from-archive.sh` ran each.

SPEC_METHOD is unchanged, so every frame keeps its size: the ticket-build
adopt-alone set stays 43,918 bytes, 82 under its limit of 44,000, and the
largest read-first set 19,766, 234 under its limit of 20,000
(`close/frame-sizes.stdout`).

## What exists

- native commit `77698d58e679e2d32d369aa203f2e8a0aed47b64`, tree
  `c713e9fac9d52e0c3542db7fe2c69015b78ae576`, parent `b2e21ad0a2bab04e59afd5246b990da992417047`; annotated
  tag `specification_methodology/v3.3.0-rc.24`, object
  `8495cb119d73c8e26c4131a9f89b765e6ddf8cfb`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `0828e33043378bab8fb7c8f25723eaef5665e337bc08ff3b4b24d3057916ebd6`
  (`D/assets/stdo-v3.3.0-rc.24-manifest.json`, and the store's
  `releases/v3.3.0-rc.24/manifest.json`); `D/store1` and `D/store2` verify
  valid against it
- manager `stdo 3.3.0rc24`: wheel
  `1a378b688f922370c6aacc45b6028e523052b5521238e4e3c03ecb13e84a23b6`
  (194,713 bytes, its package files equal to the source), runtime
  `f2bfd1852085e2334ae7cbab5977f8531b8e050c11f9001a2454d7620079fc49`
  (3,234,829 bytes, 23 wheels: the 20 third-party wheels byte-equal, the two
  of rc.12's `runtime-additions/ADDED.json`, and the manager's), constraints
  `8c2b01c27d202ffc253656cc892dd74a39bd3efc607c7e4f8b413edfb2f5127f`,
  byte-equal to rc.23's
- commit B `f9fa2edd3dd9b3c1d1911ba2a81f5e633ba78a53`. It holds both
  indexes rebuilt on this cut and the companions' pages on its version and
  manifest, and pins STDO Skills to Purpose Context's regenerated public
  manifest: 18 paths, rc.23's commit B's. The two indexes'
  `SOURCE-DELTA.json` are left out as at rc.23: this increment changes one
  sentence of `standards/PRODUCT_DEFINITION.md` (P131), and both indexes,
  built before the freeze from rehearsal 1's installed release, gave
  `SOURCE-DELTA.json` files equal to the worktree's
  (`rehearsals/source-delta-measure.log`); `rc.24-work/cut/commit-b.sh`
  refuses a changed path it does not name, and none stood. Archives:
  `stdo-purpose-context-v3.3.0-rc.24.zip` `748899c1…5e00` (361,319 bytes)
  and `stdo-skills-v3.3.0-rc.24.zip` `d87efa30…e964` (55,820 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `45220514…4006`: 365 claims (251
  conserved, 98 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `4cc6ea5e…4422`: status
  `identity-and-operation-checks-passed-not-qualified`, 276 commands in 18
  groups (255 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`; each command's group, name, exit
  and outcome equal rc.23's (`rc.24-work/compare_qualification.py`). It
  binds `PREPUBLICATION.md`, `7f622efa…3ce1`, written once before it.
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `dd7a74bb…88d4`: `identity-and-operation-checks-passed-not-qualified`,
  carrier commit B
- `COHORT_DRAFT.json` `516a0fc3…67b8`: 3 Products, 6 assets bound, on the
  native-only stand-in plan; `EXPECTED_ASSETS.json` `523116f3…059c`: 7
  assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in the clones `D/rc7-cut-only.git` and
  `D/r10-repo.git` only: the line's selector `specification_methodology/v3.3.0`

## Groups

"Equals rc.23's" means line for line once the cut's identities (commits,
trees, tag objects, digests, release labels), test timings, file times,
scratch paths and this directory's date are written alike. Each group's
command names and exits were compared with rc.23's by
`rc.24-work/compare_groups.py`, the names written alike; the probe folders
file by file by `rc.24-work/compare_dirs.py`. Where a command's name holds
the predecessor's label (rc.23's `export-rc22`, rc.24's `export-rc23`, in
`catalog`, `index` and `compare`), the names differ by that label only.

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files (6,682 relative links).
  The payload's reference check is 0 breaches and 0 notes in 79 files, and
  `proof.py` resolves 6,725 references with 0 unresolved, one more than
  rc.23: the release note's U2 bullet cites FOUNDATIONS, Results. The
  largest read-first frame is 19,766 bytes and the largest adopt-alone
  frame 43,918; no frame is over a limit. A fresh Product's check is a
  predicate with 0 breaches. The manager tests pass (48, 7 and 8), and so
  does the whole suite on the freeze (598 tests, rc.23's 595 and three added, `ParsedOnce`, `CoreValues` and
  `SectionMoves`, none removed, `closing/test_ids.txt`; the listing differs
  from rc.23's by those three and the count alone). Every other output equals
  rc.23's.
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  exits as at rc.23, and every output equals rc.23's but the bytes and
  digests of the four changed members, the wheel and the runtime, the
  whole payload's and the standards' word counts, two file times in each of
  four of the bootstrap fixture's state listings and a scratch folder's
  random name and the release label in `test_companion_archive`'s stderr.
  `cases` and `bootstrap` are the second run's (the first paragraphs).
  Sizes: the whole payload is 325,197 words in 80 files, the standards
  292,122 words in 67 files, the frames 8,903 words in 15 files, as the
  release note's Size table states. The bootstrap fixture's adopted Product
  is judged with 27 breaches and 12 notes, the same lines as rc.23. The
  tools' tests: 46 pass; `tools/` gains the expected-assets draft's entry
  when `s13b` runs, as at rc.23. The inventory of 98 members differs from
  rc.23's only in the digests of the two plugin manifests (the version),
  the bytes and digest of `release-note.md` (48,624 bytes, 1,109 more) and
  of `standards/PRODUCT_DEFINITION.md` (126,131 bytes, 14 more, P131).
- `repairs`: after the cut, from the installed store only; the second run's
  (the first paragraphs). All commands exit 0 except the three meant
  refusals. The installed reader reads all 67 standards members; under
  `/usr/bin/python3` it lists the same 30 headings as under CPython 3.13.
  The installed manager's reference check of the payload is 0 breaches and
  0 notes, and lists as not checked 3 external URLs in `HOST_BINDING.md`.
  The installed release equals the freeze's payload except for the store's
  `manifest.json`. Every output equals rc.23's.
- `dispositions`: derived with nothing accepted. Against rc.23's freeze the
  derived keys are equal (`keys-equal-freeze`), and the claims conserved by
  rule equal the freeze's but for the proof record's path and digest, as at
  rc.23 (`conserved-equal-freeze` exits 1 and `conserved-equal-but-proof-record`
  0); `proof-record-cut` resolves 6,725 references, one more than rc.23's.
  Against rc.23's record (`rc.24-work/cmp/compare_dispositions.py`) the 365
  claim keys are equal and 26 claims' successor sources differ: the 14
  rc.23's differed in (the two plugin manifests, four sections of the
  release note, the seven predecessor-cohort claims and the manager) and
  the 12 claims on PRODUCT_DEFINITION's sections, whose evidence names the
  whole file's digest, which P131 changes, one of them (Bounded-context
  semantic resolution) also the Reference check section's own digest. 10
  statements differ: 9 by the version alone and the manager's, which names
  this increment's carriage of a moved section's sub-headings; 9 loci
  differ by the version alone, the dependency edges among them. No
  disposition differs from rc.23's. `D/scripts/s10a-manager-source.py` ran
  before `D/scripts/s10-dispositions.sh`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Purpose Context's tests pass on the freeze and
  on commit B; `pc-commit-b` ran once, with the installed cut's root and
  manifest. The page edits ran through `run.py` (`index/12b-pages-check` and
  `index/12c-pages`, by `rc.24-work/cut/p5-run.sh`); they list the same
  replacements as rc.23's once the labels are written alike, the
  predecessor's version and manifest digest being rc.23's where rc.23's
  were rc.22's, and the edits are those commit B holds. `pc-freeze`'s
  catalog lists the indexes the freeze holds, rc.23's build, so its digests
  differ from rc.23's record, which listed rc.22's. Commit B holds 18 paths
  (What exists). The Purpose Context archive is 9 bytes shorter than
  rc.23's and the STDO Skills archive 2 bytes shorter, each built twice and
  byte-equal. Every other output equals rc.23's.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3.
  The final check there is a predicate with 0 breaches. Home 2 stops at the
  first line Prerequisites runs. Every output equals rc.23's.
- `agent-route` (install check 1, the agent route): each change ends at a
  predicate with 0 breaches, by the command the check's message names; 7
  hand edits. Every output equals rc.23's.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone; 26 breaches and 12 notes measured, then a predicate with
  0 breaches and 0 notes. Every output equals rc.23's.
- `moved-rc10` (install check 4): 1 breach and 1 note; after 2 hand edits
  and `record-names`, a predicate with 0 breaches. Every output equals
  rc.23's.
- `probes` (install check 5, the defects reviewed on rc.11): all 26
  outputs of `named-rc24/` equal rc.23's `named-rc23/`. The probe source is
  rc.20's with `3.3.0-rc.20` written `3.3.0-rc.24`, checked equal file by
  file to rc.23's with its version written anew
  (`probes/PROBE_SOURCE.json`).
- `reproductions` (the defects reviewed on rc.12), by `D/scripts/repros.sh`
  through `D/bin/stdo-private` on copies of `D/home/r1/product`: `base`,
  `d1`, `d2` and `d1-cited-fragment` equal rc.23's; `d1-cited-fragment` ran
  as a recorded step in `d1`'s copy.
- `scope-probes` (the findings of rc.13's scope record), by
  `rc.24-work/scope/probes.sh` through the installed manager and store 1:
  all 27 outputs equal rc.23's cut. The Product copy each probe starts from
  was made before the step, so it ran once.
- `increment-probes`, by `D/scripts/increment_probes.sh` through
  `D/bin/stdo-private` on copies of `D/home/r1/product`:
  - `uncited-moves/`, rc.23's nine cases, each also run on installed rc.23
    (`uncited-moves/before-rc23/`, equal to rc.23's own cut outputs, 9 of
    9); `OPEN_FOR_OWNER.md`, U4, before and after, gives each step's exit.
    Three differ from rc.23's by U4: `own-page-links` and
    `own-page-links-same-folder`, where `retarget --write` drops the
    carried sub-heading's anchor `#part` with the moved heading's and the
    check after it exits 0, where rc.23's read the record as not current,
    exit 2; and `section-variants`, where it drops `#see-otherxmd` too and
    the check reports the breaches outcome row 74 states alone, exit 1,
    where rc.23's also read the record as not current, exit 2.
  - Every other output equals rc.23's: `section-moved/`,
    `heading-id-cases/`, `withdraw-one-step/`, `moved-together/`,
    `remedy-cases/`, `heading-link/`, `heading-neighbours/`,
    `retarget-record/`, `reviewer-cases/`, the earlier probes and
    `withdrawn-old-manager-record.txt` (by `rc.24-work/cut/old-shape.sh`,
    `closing/old-shape.sh`): 79 of the 82 files common to rc.23's records
    and this cut's, the other three U4's. rc.23's `before-rc22/`
    runs were not run again.
  - Each output equals rehearsal 1's once scratch paths are written alike.
- `compare`: against rc.23, 94 members are equal and 4 differ: both plugin
  manifests, the release note and `standards/PRODUCT_DEFINITION.md`.
  `compare_groups.py` matches outputs by command name, and these commands'
  names hold the predecessor's label, so their outputs, and those of
  `catalog`'s three and `index`'s two such commands, were compared by
  `rc.24-work/cmp/compare_renamed.py` (`compare_renamed.txt`): the two
  `compare` listings differ by that fourth member alone, the other ten
  outputs are equal.
- `cohort`, `qualification`: the cohort draft and the expected-assets
  draft by `D/scripts/s13b-cohort-standin.sh`, once, after
  `PREPUBLICATION.md` and `PREPUBLICATION_QUALIFICATION.json` existed; it
  appends the expected-assets draft's entry to `tools/COMMANDS.json`, as at
  rc.23. Then the qualification record by `s13c-qualification-record.sh`,
  once, which binds `PREPUBLICATION.md` as its scope record; its carrier is
  commit B's full name, which `vars.sh` held before the step
  (`need_full`). Each of `write_qualification.py`, `s13b` and `s13c` ran
  once (`rc.24-work/logs/cut/write-qualification.log`, `s13b-cohort-standin.log`,
  `s13c-qualification-record.log`). All exit 0; names, exits and outputs
  equal rc.23's.
- `final` (`D/scripts/final-checks.sh`): no `comments/codex` path in `D`,
  in the cut's scratch `rc.24-work/cut/`, in `rc.24-work/` or in the cut's
  tag tree. The stand-in selector only in `D/rc7-cut-only.git` and
  `D/r10-repo.git`; no cut or selector tag in the work repository.
  `earlier-candidates-unchanged` counts 0: nothing under `rc.7`, `rc.10` to
  `rc.23`, the stopped rc.11, `rc.13-work` to `rc.20-work` and `rc.23-work`
  changed since 09:20 on 6 December, the folders named
  `*-independent-review-*` and every `comments/codex` path pruned before
  the sweep; `rc.21-work/` and `rc.22-work/` are not swept, as the brief
  asks. The runs on installed rc.23 for U4's before results went through
  `rc.24-work/before/stdo-rc23`, rc.23's installed manager and store 1 with
  `HOME` and `TMPDIR` in `rc.24-work/before/`. Names, exits and outputs
  equal rc.23's.
- `closing`: the statement read's evidence (below); the tests-first logs
  and their runners are in `tests/`; rehearsal 1's logs and the
  `SOURCE-DELTA.json` measure in `rehearsals/`.

## What ran on the installed cut, and what only the tests show

Run on the installed cut through `D/bin/stdo-private` or the installed
manager: rc.23's nine `uncited-moves` cases, each also on installed rc.23
(`increment-probes/uncited-moves/`), three of which show U4's carriage at
the check after `retarget --write`; rc.22's hazard of the section moved by
hand (`section-moved/`); every increment probe rc.23 ran; F1 to F4 and the
other 23 scope probes; the reviewer's reproductions of rc.12; install
checks 1 to 5; every check rc.23 ran, with equal results except the
differences named above. The statement read's probes ran on the source of
`3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334` through the manager built from it (`closing/read/probes/`),
not on the installed cut; they include U4's cases with no record, a
resolved citation of a carried name and a renamed sub-heading.

The design pages and the v3 names record were checked by the installed
manager against the store that holds the v3 Product's basis, 3.0.4
(`D/store304`, by `rc.24-work/cut/v3check.sh`): the four design pages and
the common design README are 0 breaches and 0 notes in 5 files, exit 0;
the common design folder as a whole is 0 breaches in 10 files; `stdo
record-names --definition stdo_3.json` says the record is current, exit 0
(`rc.24-work/logs/cut-v3-design-pages-304.txt`,
`cut-v3-design-folder-304.txt`, `cut-v3-names-304.txt`). The whole v3
Product measures 5 breaches and 8 notes
(`rc.24-work/logs/cut-v3-whole-304.txt`), equal line for line to the same
check run with installed rc.23's manager on `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334` before the freeze
(`rc.24-work/pre/out-c/whole.txt`). They are the owner's
(`OPEN_FOR_OWNER.md`, Dead citations on the Product page).

Shown only by the manager's tests on the source (`test_reference_scope`:
`ScopeTable`, `RemedyLaw`, `RecordStates`, `WriteFaults`, `RetargetLaws`,
`ScopeProperties`, `SectionMoves`, `CoreValues`; `test_reference_binding`:
`NamesAPageNoLongerHolds`, `WithdrawnIds`, `BasisNamesAcrossAMove`,
`DesignCodeUnits`, `ParsedOnce`): the outcome table's 85 rows, each cell;
the law that `retarget` rewrites enough over every move, the own links of
the moved text found from the move's arguments and the pages and the
names a moved section carries; the carriage over section moves; the core
values table total over the declared outcomes; one parse per page text
past 512 texts; the one-step removal over every row; every write of each
command refused in turn, each command on each names-record state and a
record cut at every byte.

## Rehearsals before this cut

`reh1`, from `ad35b9e52b74504c212897e06ef89a105a8509d1`, labelled rc.24, built the source head into
`rc.24-work/reh1/` and ran the route, the moved rc.7 and rc.10 Products,
install check 5, the reproductions, the scope probes and the increment
probes as the cut's scripts do; every step exited 0
(`rehearsals/reh1*.log`). Both Purpose Context indexes were built from its
installed release to measure the two `SOURCE-DELTA.json` files, equal to
the worktree's (`rehearsals/source-delta-measure.log`). The statement
read's repair, `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334`, came after it and changed the design page
only; the freeze differs from `ad35b9e52b74504c212897e06ef89a105a8509d1` in that page and this
directory's five work tools. The cut's install check 5, reproductions,
scope probes and increment probes equal `reh1`'s once scratch paths are
written alike: install check 5, the reproductions and the scope probes
file for file, the Product copies they leave in scratch among them
(2,618, 38 and 27 files), and the increment probes in 1,305 of 1,306
common files, the one other the git index of a scratch Product copy
(`reviewer-cases/w-record-cut-by-hand/.git/index`), which records file
times.

## The statement read

`closing/statement-read.md` holds it; `OPEN_FOR_OWNER.md`, The statement
read, gives the counts. Its tools and probes are in `closing/read/`:
`statements.py` splits the page and the Reference check into statements,
`table.py` writes the table, `changed_tests.py` lists the test units that
changed since rc.23's freeze, and `closing/read/probes/` holds the probes
and their run on `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334`. Every code unit and test the four design
pages name was checked to exist (`closing/names_exist.txt`: 157, 26, 16
and 2 names; the only misses are two file names and the basis reader
page's naming convention, `read_basis.function`, as at rc.23). The code
units changed since rc.23's freeze are `__init__.__version__`,
`reference_binding.OUTCOMES` (added), `retarget._own_links`, `_plan`,
`_record_changes` and `retarget` (changed) and `retarget.OUTCOMES`,
`_Carried`, `_carried` and `_lacking` (added)
(`closing/changed_units.txt`, by `closing/changed_units.py`, which lists
module-level units and does not see the decorators U1 changed on
`commonmark.parse` and `commonmark.html_page`). The test names on rc.23's
freeze and this one are listed by `closing/test_ids.py`
(`closing/test_ids.txt`: 595 and 598; `ParsedOnce`, `CoreValues` and
`SectionMoves` added, none removed).
