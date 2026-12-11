# T-011 Lesser findings of the 3.3.0 review

| Field | Value |
|---|---|
| id | T-011 |
| title | Lesser findings of the 3.3.0 review |
| type | bug |
| status | backlog; triaged 9 Dec 2026; scheduled for the release after 3.3.0 |
| severity | low: none breaks a user and none states something false |
| priority | after 3.3.0, behind T-010 (proposed; the owner sets it) |
| owner | Jim |
| assigned | none |
| change_class | `realization_refactor` for items 1, 2, 5, 6 and 8 to 12; `design_reframe` for items 3, 4 and 7 (proposed) |
| re_entry_point | per item, below |
| intake_source | The independent reviews of the private candidates 3.3.0-rc.27 on 9 Dec 2026 (T-009, row 12x; items 1 to 6) and 3.3.0-rc.29, rc.30 and rc.31 on 10 Dec 2026 (items 7 to 12), their findings graded below "breaks a user" and "states something false"; and the repair of those reviews' findings |
| parent | T-009 |

## Items

1. The New Project recipe of Getting Started never removes its download folder, which keeps the downloaded assets and the unpacked runtime in the system's temporary folder. Re-entry: the payload page.
2. Twenty of the superseded dispositions that cite SPEC_METHOD, Reference binding share one comparison statement, "The section states T-009's new law or its realisation … The meaning changes by design". For some of them only the form of a citation changed, so the statement does not describe the change. Re-entry: the judgments the disposition record is derived from.
3. The Skills Product Definition points to its bootstrap entrypoint by position (`#/constitution/entrypoints/0`). The reference rule counts that form as a breach once a Product adopts the rule. Skills records no adoption, so nothing fails, but it ships the form the rule forbids. Re-entry: the Skills Product's design.
4. The Purpose Context archive ships release-target files for three candidates that were never published and none for the released cut. Both indexes do bind the cut. Re-entry: Purpose Context's design of what its archive carries.
5. Frame `ticket-build` stands 4 bytes under its adopt-alone limit of 44,000 bytes and 156 under its read-first limit of 20,000. The limits are provisional figures (T-009, row 12v). The next sentence added to SPEC_METHOD, Citing and checking or SDLC_DEFAULTS, Verification and stopping does not fit: the pages print `stdo check-references --definition <definition> --cited` without `<target>` for that reason, while the manager's help prints it whole. Re-entry: measure what a session holds, then set the limits or the frame's routes.
6. Two sections of Getting Started, Use The Selected Native Skills and Read The Installed Documentation, rest on the block that reaches an install from a new shell and stand on their earlier authority in the disposition record, while the sections that introduced the block were put to the owner. Re-entry: the judgments, for uniformity.

7. The manager's refusal "STDO release is not installed: <cut>" names no remedy when `stdo adopt` meets a basis the selected store lacks, where bootstrap's refusal names `stdo sync --definition <definition>`. The message is shared by `verify`, `resolve` and the status failures, which have no definition to name. The migration page carries the remedy since rc.30. Re-entry: the manager's design of that refusal.
8. Three entries of the disposition record are incomplete, with no meaning hidden: the statement for PRODUCT_DEFINITION_TEMPLATE.json omits the entrypoint and `what.dependencies` changes; Cost and proportionality omits its two inserted subheadings; New Project's authority does not name the reference rule behind two parts added after row 12v. Re-entry: the judgments.
9. Getting Started's Monitor block fails on a clean Mac: `rg` is not installed there, and `git status` exits 128 because New Project never runs `git init`. Re-entry: the payload page.
10. Thirty-four claims cite "T-008, decision P1-a" where the owner's covering word is the row "owner, 1 Dec". Re-entry: `claim_authority.py`.
11. A statement about an element cited by id or name says, since rc.31, what happened to the citation and leaves what changed in the cited element to the claim of the section that holds it. The recheck of rc.31 (`rc.31-recheck/REVIEW.md`) found that honest in substance and left five lesser findings: (a) UX, Review questions says only ids and citation forms differ, and its heading also lost its number; (b) COORDINATED_HANDOFF, Evaluate The Return relies on a holder (EXECUTIVE_BASELINE, Executive disposes and checkpoints) that is silent on eight section-sign citations now named; (c) a numbered list that became bulleted with ids is called "an added list-item id" by the conserved-by-rule text and "numbered, now bulleted" by four claims; (d) 112 of 227 positional targets are held by conserved-by-rule entries, which carry no claim, and no citing claim points to its holder; (e) 71 claims whose heading lost its number do not say so. A tested class needs the inverse of each id tool, a name resolver and a pointer from a citing claim to its holder. Re-entry: `byte_claims.py`, `derive_dispositions.py` and the judgments.

12. The recheck of rc.30 (`rc.30-recheck/REVIEW.md`) left two more: two "At the close-up … byte-identical" sentences describe a tree other than the candidate's and two rest on run records, all four declared and untested; and a cut's `MIGRATION.md` is edited in place in the previous candidate's release folder, so that folder then disagrees with its own installed note. Re-entry: the judgments; the cut procedure.
13. The recheck of the release-tool repair (`rc.31-carrier-recheck/REVIEW.md`) left four: the publication decision binds only the manifest among the seven assets (B-5); the final cohort record still names the qualification, decision and evidence records by paths on the building machine, each with a digest (B-6); 13 test mutants survive (B-8); the stale tool copy under `rc.31-work/derive/` has no publication gate, so the tool's digest is checked against `PROVENANCE.json` before publishing (B-10). Also: no tool checks that the GitHub release is a normal release; the qualification's expected remote main is not compared with the plan; `companion_archive.py`'s docstring says "packaged from commit B"; `REF_PLAN.json` and one sentence of `PREPUBLICATION_QUALIFICATION.json` in `c9b3a7729` name the earlier carrier `35829ce43`.

## Not in this ticket

The earlier source line's `specification/SCENARIOS.md` line 29 keeps a superseded description of what the manager executes. It is a specification page and waits on the owner's word (T-009, row 12w).
