# T-009 step 6: Purpose Context grounds by name

Worker record for the Executive. Commentary, not law.

## Re-entry

`requirement_reprice` of Purpose Context below PRODUCT.md: the new page
`purpose_context/specification/requirements/GROUNDS.md` (PC-G01 to PC-G05),
declared in `stdo_purpose_context.json`. INTENT.md and PRODUCT.md are unchanged.
`requirements/README.md` and `SDLC-WORKFLOW.md` are not edited: the preserved
development recipe and its PROVENANCE pin their bytes, so an edit breaks the
exact rebuild of the development index. Design: DESIGN.md, Grounds by name.

## Conversion

Script chain, all in this directory: `convert.py` (rc.7 line ranges, read from
the rc.7 install tree, to HEAD heading names), `prove.py` (per-ground token
diff of rc.7 text against HEAD text after link and anchor normalisation),
`residuals.py`, `author.py` (writes `authoring/<id>/RULES.json` and
`PURPOSE.json`). `CONVERSION.json` holds each rule's rc.7 ranges, its names,
exactness, widening and each ground's proof status, and every residual hunk.

| Index | Rules | rc.7 ranges | exact | widened | grounds | byte-equal | renamings only | residual |
|---|---|---|---|---|---|---|---|---|
| SDLC workflow | 40 | 74 | 73 | 1 | 74 | 3 | 42 | 7 |
| Python refactoring | 113 | 190 | 118 | 72 | 255 | 23 | 165 | 10 |

Ground counts in the last three columns are distinct grounds (52 and 198).
All 53 residual hunks were read. Hunks 0 to 42 and 48 to 52 are renamings the
prover did not class (step labels, headings named in prose, ordinals replaced).
Hunks 43 to 47 are content: PRODUCT_DEFINITION, Shared installed release basis
and toolchain manager, its lead, gained the manager's reference check and a
schema locator that names the cut. C11 and C15 rest on it. Neither states the
manager's operations or the schema locator; both are re-entered with text
unchanged.

Widening: where an rc.7 range covered part of an unnamed paragraph run, the
ground is the smallest named unit containing it. SDLC W34 widened by 1,744
bytes. Python widened 72 ranges, 207,520 bytes of rc.7 text to 412,479 at HEAD;
the largest are C08 and C16 (ACTIVATION, Work state and restart, its lead) and
D04, D07, D15 (DESIGN_MODULE, Functional realisation checklist: its items have
no IDs). A widened rule is marked by any edit in its unit.

Rule text changes, each replacing a position with a name: W39 (two section
signs, and its quotation declared under `quotes`), S01 precedence reason
(a DESIGN_MODULE line range), U09 (sections 4 to 10 named). Purposes lose the
release name. Nothing else in a rule changes; `SOURCE-DELTA.json` of the build
against the rc.7 entries shows `source_refs` on every changed rule and only
these three other field changes.

The build's `GROUNDS.json` matches the converter's HEAD extents and digests for
all 74 and 255 grounds. Builds are byte-reproducible (two builds, `diff -r`).

## Defect for the method owner

`build_tenants/common/standards/DESIGN_MODULE.md` at HEAD, near "Gate and
retrospective work": the rewrite duplicated words ("as [Gate and retrospective
work](#gate-and-retrospective-work) and retrospective work states"). Not
fixed here.

## Part 3: the manager's reference check

Changes: `v2/src/stdo_toolchain/reference_binding.py`, its tests, the design
line in `v2/design/TOOLCHAIN_MANAGER.md`, and one bullet of
PRODUCT_DEFINITION, Reference check (the method's text of the check), with the
frame records regenerated for the owner digest only.

- Abbreviated hex identities of 7 to 39 characters (was 7 to 12).
- A two-part version is reported with a `v` (`v3.3`), as a series (`3.3.x`),
  or before a release word (cut, candidate, release, line, series, basis,
  constitution, distribution, tag, install, after optional qualifiers such as
  corrective or stable). A decimal, a time and "Python 3.12" are not.
- A page the definition locates by a field, a composition's contract or a
  reference-frame basis (with a fragment, only that section), holds exact
  versions, release URIs and digests of what it binds; never the basis's
  version or digest, a line name, a versioned name or a position.

False breaches, before and after (old check, new check):

| Corpus | New reports | True | False |
|---|---|---|---|
| Payload, `build_tenants/common` | 0 | 0 | 0 (0 breaches before and after) |
| Source project, whole definition | 4 two-part versions | 4 | 0 |
| Source pages before step 5's edits (commit `6017dab04`) | 3 two-part, 1 fifteen-character id | 4 | 0 |
| Installed rc.7 tree, 79 pages | 0 | 0 | 0 |
| Purpose Context | 2 two-part versions | 2 | 0 |

Located binding places on the source project: A_C_DEPENDENCY 13 breaches to 0
(release URI, release, 2 manifest digests, 4 commits, 4 member digests); the
frame basis 4 to 3 (the adopted projection's digest is exempt; the basis
version 3.0.4, `STDO_3_0_4.md` and `bootstrap-v1` stay). Purpose Context's frame
basis: the adopted projection's digest is exempt.

The edit to PRODUCT_DEFINITION, Reference check, moved every later line of the
member; both indexes' `--check` stayed current (C11 and C15 rest on the lead of
the enclosing heading, which ends before Reference check). The frame records
pin whole-owner digests: the same edit failed 17 frame checks as owner drift
with no routed section changed, until the generator rewrote 16 owner digests.
