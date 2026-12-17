# 3.3.2 prepublication scope

This file records what the build checked on the private cut 3.3.2 before
any publication decision. The cut is native commit `4214b0ff9d992ad54a66c28c53e71756e462e8f9`, tag object
`2c5b157235d664444031c3476e13a40e315e71d4`, manifest SHA-256 `bf6c91bb603918f138e7cea170a1d8d94999f81ea65d8c8d38f25ff930e8d226`, built from the frozen source
`6b5a9cf80d27e02d8bca8e45e853a2aa3229d825`; its parent is the native commit of the published cut
3.3.1-rc.1, `ce00962afd617fccf3e6d073921b4ffe3ba226d2`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran
and passed or refused as intended, and they qualify no claim on their own.
No independent assessment of this exact cut is accepted, and no acceptance
of the disposition record as a whole is recorded.

The payload differs from 3.3.1-rc.1's in four members: the two plugin
manifests (the version), `standards/PRODUCT_DEFINITION.md` (five sections
of Reference check) and `release/release-note.md` (the title, the public
line, the predecessor, the new section Changes since 3.3.1-rc.1, Repairs
since 3.3.0-rc.31, Pages bind by name, Changes to the manager, Moving an
existing Product and the Size table). Every other member, each frame among
them, is byte-identical (group `compare`). The manager is 3.3.1-rc.1's with
the repairs of T-013 and its version moved to 3.3.2. The requirement wording
of PRODUCT_DEFINITION, Reference check, is the Worker's under the owner's
delegation of 17 Dec 2026, not the owner's acceptance. Purpose Context's two
release indexes are rebuilt on this cut.

Each group's command records are kept outside the repository, in the cut
folder's `records/<group>/`:

- `method`: package check, frame tests, frame check, link check and the 75
  tests of the release tools, 5 of them the repair of `classify`'s.
- `manager-tests`, `manager-suite`: three named modules, and the whole
  manager suite (751 tests, OK).
- `close`: the construction basis installed, the payload reference check by
  the freeze's manager, the frame generator's check, the frame sizes, the
  payload's proof record, and a new Product from the setup templates checked
  as a predicate.
- `native-commands`: the cut in an isolated clone, its parent the
  predecessor's native commit, its tag read back whole with one stable-v1
  line.
- `manager`: the wheel `stdo_toolchain-3.3.2` from committed source, the
  runtime, and constraints byte-identical to 3.3.1-rc.1's.
- `install-1`, `install-2`: the offline manager, and the cut installed and
  verified in two private stores; the installed manifest's release block
  names this stable cut.
- `installed-check`: the payload reference check by the installed manager.
- `dispositions`: 21 claims against 3.3.1-rc.1, each with its
  authority; the byte claims hold; one intended refusal.
- `index`, `pc-commit-b`, `companions/runs`: Purpose Context's
  checks, its indexes rebuilt, its catalog, its public manifest, the Skills
  pin, and both companions packaged twice, byte-equal.
- `recipe`: Getting Started, New Project, run as written on two clean homes,
  the second with only `python3.13` added to `/usr/bin:/bin`; the Product
  is a Git repository and its check reports 0 breaches; the Monitor And Help
  Triage block runs in the second home.
- `agent-route`: the agent route on the Product the recipe left, each move
  run as MIGRATION.md, From 3.3.1-rc.1, step 4 gives it, with the value
  taken before the move; three intended refusals.
- `moved-from-331`: MIGRATION.md, From 3.3.1-rc.1, on a Product governed
  on 3.3.1-rc.1, and From 3.3.0-rc.31 on a Product governed on
  3.3.0-rc.31: 0 breaches after each move.
- `names-record`: a names record 3.3.1-rc.1's manager wrote, over a page
  whose front matter delimiters carry trailing spaces, is not current to
  this cut's manager: the check is invalid (exit 2) and names `stdo
  record-names --definition stdo_default.json --write`, after which it
  passes.
- `verdicts`: the verdicts the release note says change against
  3.3.1-rc.1, each on the same pages under both managers: a section number
  in prose, a GitHub footnote, a numbered anchor in a definition field, a
  folder at the names record's path, and a move that re-bases own links
  given no value.
- `move-basis`: the installed flow through this cut's installed manager and,
  for earlier records, 3.3.1-rc.1's: receipts, the hold as printed, the
  move with the value, repeated holds, recovery, a record put back, an
  earlier manager's write on this manager's record and its recovery, and
  the frames (119 rows, 83 as predicted, 36 observed, none other than predicted).
- `moved-lines`: MIGRATION.md, From a 3.1 release, on a Product governed on
  3.1.0, in a store that holds this cut alone: 0 breaches after the move.
- `compare`: the manifest and the exported tree against 3.3.1-rc.1's, and
  the release note's Size table against the cut.
- `final`: no `comments/codex` path, no ref of the line 3.3.2 but this
  cut's tag in the private repositories and none in the work repositories,
  and the earlier folders this cut reads unchanged.

What this record does not qualify is listed in
`PREPUBLICATION_QUALIFICATION.json`, `not_qualified`.
