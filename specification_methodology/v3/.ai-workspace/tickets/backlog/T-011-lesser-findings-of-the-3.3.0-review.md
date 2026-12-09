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
| change_class | `realization_refactor` for items 1, 2, 5 and 6; `design_reframe` for items 3 and 4 (proposed) |
| re_entry_point | per item, below |
| intake_source | The independent review of the private candidate 3.3.0-rc.27 on 9 Dec 2026 (T-009, row 12x), its findings graded below "breaks a user" and "states something false"; and the repair of that review's findings |
| parent | T-009 |

## Items

1. The New Project recipe of Getting Started never removes its download folder, which keeps the downloaded assets and the unpacked runtime in the system's temporary folder. Re-entry: the payload page.
2. Twenty of the superseded dispositions that cite SPEC_METHOD, Reference binding share one comparison statement, "The section states T-009's new law or its realisation … The meaning changes by design". For some of them only the form of a citation changed, so the statement does not describe the change. Re-entry: the judgments the disposition record is derived from.
3. The Skills Product Definition points to its bootstrap entrypoint by position (`#/constitution/entrypoints/0`). The reference rule counts that form as a breach once a Product adopts the rule. Skills records no adoption, so nothing fails, but it ships the form the rule forbids. Re-entry: the Skills Product's design.
4. The Purpose Context archive ships release-target files for three candidates that were never published and none for the released cut. Both indexes do bind the cut. Re-entry: Purpose Context's design of what its archive carries.
5. Frame `ticket-build` stands 4 bytes under its adopt-alone limit of 44,000 bytes and 156 under its read-first limit of 20,000. The limits are provisional figures (T-009, row 12v). The next sentence added to SPEC_METHOD, Citing and checking or SDLC_DEFAULTS, Verification and stopping does not fit: the pages print `stdo check-references --definition <definition> --cited` without `<target>` for that reason, while the manager's help prints it whole. Re-entry: measure what a session holds, then set the limits or the frame's routes.
6. Two sections of Getting Started, Use The Selected Native Skills and Read The Installed Documentation, rest on the block that reaches an install from a new shell and stand on their earlier authority in the disposition record, while the sections that introduced the block were put to the owner. Re-entry: the judgments, for uniformity.

## Not in this ticket

The earlier source line's `specification/SCENARIOS.md` line 29 keeps a superseded description of what the manager executes. It is a specification page and waits on the owner's word (T-009, row 12w).
