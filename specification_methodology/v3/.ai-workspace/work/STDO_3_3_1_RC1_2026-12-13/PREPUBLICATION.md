# 3.3.1-rc.1 prepublication scope

This file records what the build checked on the private cut 3.3.1-rc.1
before any publication decision. The cut is native commit `ce00962afd617fccf3e6d073921b4ffe3ba226d2`, tag
object `d8cdfb8e42f0664cf2f802f65b8fd7ca4c30043a`, manifest SHA-256 `38d75439020dd637733f2a54250a988b6dd0f5f73f04a93f1f97ed6245da268e`, built from the frozen
source `cf3fd8164cd3d12c8443313908ed209099136f8e`; its parent is the native commit of the published cut
3.3.0-rc.31, `1e5e757717b4e301b30ee3b955d0307d5cfff627`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran
and passed or refused as intended, and they qualify no claim on their own.
No independent assessment of this exact cut is accepted, and no acceptance
of the disposition record as a whole is recorded.

The payload differs from 3.3.0-rc.31's in four members: the two plugin
manifests (the version), `plugins/spec/references/GETTING_STARTED.md`
(Prerequisites, New Project, Monitor And Help Triage) and
`release/release-note.md` (the title, the public line, the predecessor, the
section Repairs since 3.3.0-rc.31, the line's selector in Moving an existing
Product, and the Size table). Every other member, each standard and frame
among them, is byte-identical (group `compare`). The manager is
3.3.0-rc.31's with the repairs of T-012 and its version moved. Purpose
Context's two release indexes are rebuilt on this cut over the published
3.3.0-rc.31 indexes of the same ids.

Each group's command records are kept outside the repository, in
`specification_methodology-3.3-candidates/3.3.1-rc.1/records/<group>/`:

- `method`: package check, frame tests, frame check, link check and the 59
  tests of the release tools.
- `manager-tests`, `manager-suite`: three named modules, and the whole
  manager suite (639 tests, OK).
- `close`: the construction basis installed, the payload reference check by
  the freeze's manager, the frame generator's check, the frame sizes, the
  payload's proof record, and a new Product from the setup templates checked
  as a predicate.
- `native-commands`: the cut in an isolated clone, its parent the
  predecessor's native commit.
- `manager`: the wheel from committed source, the runtime, and constraints
  byte-identical to 3.3.0-rc.31's.
- `install-1`, `install-2`: the offline manager, and the cut installed and
  verified in two private stores.
- `installed-check`: the payload reference check by the installed manager.
- `dispositions`: 16 claims against 3.3.0-rc.31, each with its
  authority; the byte claims hold; one intended refusal.
- `index`, `pc-commit-b`, `companions/runs`: Purpose Context's
  checks, its indexes rebuilt, its catalog, its public manifest, the Skills
  pin, and both companions packaged twice, byte-equal.
- `recipe`: Getting Started, New Project, run as written on two clean homes,
  the second with only `python3.13` added to `/usr/bin:/bin`; the Product
  is a Git repository and its check reports 0 breaches; the Monitor And Help
  Triage block runs in the second home.
- `agent-route`: rc.31's agent route on the Product the recipe left, with
  its three intended refusals.
- `moved-from-rc31`: MIGRATION.md, From 3.3.0-rc.31, on a Product governed
  on 3.3.0-rc.31: 0 breaches after the move.
- `names-record`: a names record 3.3.0-rc.31's manager wrote, over a
  page that opens with `---` over prose, is not current to this cut's
  manager: the check is invalid (exit 2) and names `stdo record-names
  --definition stdo_default.json --write`, after which it passes.
- `licence-bom`: a licence beside a package manifest that opens with a
  byte order mark: 3.3.0-rc.31's manager checks it as the Product's own
  page and reports its breach (exit 1, intended); this cut's manager lists
  it as third-party text (exit 0).
- `moved-lines`: MIGRATION.md, From a 3.1 release, on a Product governed on
  3.1.0, in a store that holds this cut alone: 0 breaches after the move.
- `compare`: the manifest and the exported tree against 3.3.0-rc.31's, and
  the release note's Size table against the cut.
- `final`: no `comments/codex` path, no tag of the line 3.3.1 in the work
  repository, and the earlier folders this cut reads unchanged.

What this record does not qualify is listed in
`PREPUBLICATION_QUALIFICATION.json`, `not_qualified`.
