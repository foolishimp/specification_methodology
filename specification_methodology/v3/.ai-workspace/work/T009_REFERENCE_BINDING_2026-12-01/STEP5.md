# T-009 step 5: the source project's own pages to the reference rule

Worker record, 2 Dec 2026. Branch `release-prep/stdo-3.3`, from `6017dab04`.
Edits are data: each page is derived from `6017dab04` plus its edits, the
result must equal the committed page, and every edit carries a proof that the
new reference reaches the same target (a heading in the basis or the
reconstruction predecessor, a record that holds the value, the basis bound at
the definition, an id in a ticket). [Every edit](STEP5_EDITS.md) and
[the proof run](STEP5_PROOF.txt): 237 edits in 30 files, no failure. Every
link target an edit adds (22) resolves from its page's directory, anchors
included (`step5/linkcheck.py`). The tools
are in `step5/` (`step5.py prove <group>...`; they read exports kept in the
Worker's scratch).

## Commits

| Commit | Group |
|---|---|
| `184888e7e` | AGENTS.md and CLAUDE.md, references only (table below) |
| `801c543a0` | PRODUCT.md, references only (table below) |
| `e27f30d6a` | requirements and conformance |
| `bafa7f3ed` | common design, tenant entry, TOOLS, frame basis |
| `24ee08a6e` | GOALS, current and selection sections |
| `42a5eacd6` | release-relation pages: builder mentions only |
| `4bcc69596` | GOALS, historical sections and Revision Record |
| `f0f763ef0` | README |
| `89fd432e1` | this record (first form) |
| `52eb425a6` | builder guide, `development/STDO_3_0_4.md` |

## Classification and counts

The check on `stdo_3.json`, before (`6017dab04`) and after.

| Group | Kind by the rule | Before | After | Done |
|---|---|---|---|---|
| AGENTS.md, CLAUDE.md | authored (bootstrap targets) | 14 | 2 | references edited; left: the link to the builder guide, whose file name carries the release |
| PRODUCT.md | authored (owner's page) | 55 | 4 | references edited; left: links to three pages whose file names carry a release |
| requirements other than those below, conformance | authored | 104 | 1 | edited; left: one link to a version-named page |
| GOALS.md | authored | 101 | 8 | edited; left: three version-named links, the one commit no record holds, an ordinal inside the owner's quoted words, the three pins of the Historical ABG Case Inputs table |
| REFERENCE_FRAME_BASIS.md | authored, frame basis | 31 | 4 | edited; left: the adopted SDLC projection's SHA-256 (a binding place the definition locates), two declaration identifiers that carry a version, one version-named link |
| common design, tenant entry, TOOLS | authored (HOW, common) | 40 | 5 | edited; left: version-named links |
| A_C_DEPENDENCY.md | binding place the definition locates (`composition`), not recognised by the check | 15 | 12 | prose edited; the pin tables left |
| COMPLETE_RELEASE, RELEASE_3_1, STDO_3_0_1 | a release's record by content, under a declared specification directory | 31 | 24 | builder, section and ticket references edited; their own release identities left |
| PREDECESSOR_CLAIMS.md | record (the C3 claim inventory) under a declared specification directory | 684 | 684 | left; proposal below |
| tenant trees `claude/`, `codex/` | outside current surfaces in practice; declared by `how.build_tenants` | 33,007 | 33,007 | left (Executive's ruling at step 2); proposal below |
| release payload `build_tenants/common/` | authored, release payload | 0 | 0 | unchanged |
| README.md (not declared) | authored | 21 | 3 | edited, scanned with the check's page scanner; left: version-named links |
| development/STDO_3_0_4.md (not declared) | authored (current builder guide) | 27 | 12 | edited, scanned with the page scanner; the resolve command reads the basis URI from `stdo_3.json` and yields the same argument; left: the ten-row member SHA-256 table, which duplicates the manifest's pins, and the writable tree's path `.stdo/tools/<release>/`, bound only here (two lines) |

Version-named links: 16 on declared pages to `development/STDO_3_0_4.md`,
`requirements/STDO_3_0_1.md` and `requirements/RELEASE_3_1.md`, one link into a
release directory from RELEASE_3_1, and three in the README. Renaming the
pages clears them; a rename removes a path, which this step's grant does not
allow.

## Proposals, not made

1. Rename `development/STDO_3_0_4.md` to `development/BUILDER.md`,
   `requirements/STDO_3_0_1.md` to a name stating its purpose, and
   `requirements/RELEASE_3_1.md` to a name stating the release relation, with
   their links. The builder guide then drops the member SHA-256 table the
   manifest already holds, or becomes a generated record, and its writable
   tree takes a name without the release.
2. PREDECESSOR_CLAIMS and the three release-relation pages are records placed
   under `what.specification`'s `./specification/requirements/`. Listing the
   other requirement files one by one would be a waiver by another name. The
   repair is a move into the C3 and release record lanes with a link left
   behind, or a records entry in the definition, which needs a schema change.
3. Remove the `urn:stdo-3:build-tenant:codex` and `urn:stdo-3:build-tenant:claude`
   objects from `how.build_tenants` in `stdo_3.json`; PRODUCT.md's Source
   Project Construction still says in the present tense that two tenants
   supply HOW, so this is the owner's ruling first. Untested against the
   manager's definition validation. Exact change:

   ```diff
        "build_tenants": [
   -      {
   -        "id": "urn:stdo-3:build-tenant:codex",
   -        "root": "./build_tenants/codex/",
   -        "design": [
   -          "./build_tenants/codex/design/"
   -        ],
   -        "implementation": [
   -          "./build_tenants/codex/successor/",
   -          "./build_tenants/codex/a_c/"
   -        ]
   -      },
   -      {
   -        "id": "urn:stdo-3:build-tenant:claude",
   -        "root": "./build_tenants/claude/",
   -        "design": [
   -          "./build_tenants/claude/design/"
   -        ],
   -        "implementation": [
   -          "./build_tenants/claude/standards/",
   -          "./build_tenants/claude/a_c/"
   -        ]
   -      },
          {
            "id": "urn:stdo-3:build-tenant:common",
   ```
4. The check learns the binding places a definition locates
   (`composition[].contracts`, a frame basis's adopted projection), or those pins
   move into the definition.
5. Move GOALS's Revision Record and Historical ABG Case Inputs into a record;
   GOALS is the bounded current surface.

## Stale statements, listed, not corrected

- PRODUCT_COMPOSITION, PROOF_READER, COORDINATED_SKILLS and the common-design
  README say the reconstruction predecessor remains the builder;
  `stdo_3.json` binds the basis.
- STDO_3_0_1: "The selected builder remains the installed reconstruction
  predecessor".
- PRODUCT.md, Source Project Construction: two tenants; the definition lists three.
- AGENTS.md and CLAUDE.md: "neither tenant" (three); the T-001 pen statement;
  the writable tree named for the release.
- GOALS "Current corrective release" and RELEASE_3_1 "Current corrective cut"
  name the 3.1 corrective candidate; the current work is 3.3.
- README: "The owner now selects" the 3.1 corrective candidate; its link to
  `../../.ai-workspace/work/SDLC_DEFAULTS_2026-11-14/DELIVERY.md` does not resolve.

## Check gaps seen

A 15-character commit prefix and a two-part version ("3.1") are not reported;
both were edited by the rule.

## Precision limit, for the review

Where T-001 records many commits, "the commit T-001 records" names the record,
not one entry; the sentence's date and event identify the entry. A link to the
T-001 section would pin it.

## Close

Payload check 0 breaches in 80 files; check_links 6,583 links; generator
`--check` clean; frame tests 128 pass; check_frames 15 declarations within
limits; package check 97 members valid; manager suite under the rc.7 manager
environment, run again at `89fd432e1` (the later builder-guide commit touches no
file the suite reads), 237 tests, the same two failures as at step 4 (an old
release installed under the home directory). The payload, link, generator,
frame and package checks were rerun at `f0f763ef0` with the same results; no
later commit touches the payload.

## PRODUCT.md, references only (commit 801c543a0)

| Line (at BASE) | Before | After | Why |
|---|---|---|---|
| specification/PRODUCT.md:9 | The original v3 reconstruction succeeded the method's 2.5.1-rc.2 release. That immutable predecessor, `stdo://releases/v2.5.1-rc.2/` (manifest SHA-256 `3d860ff4c1746f06ac25295a9e205cffb8e7725869615ac77cf2304b70ff2782`), governed that construction. | The original v3 reconstruction succeeded an earlier release of the method, its reconstruction predecessor. That immutable predecessor, whose release URI and manifest SHA-256 [PREDECESSOR_CLAIMS](requirements/PREDECESSOR_CLAIMS.md) records, governed that construction. | the predecessor release and its digest are named once, in the record of its claims |
| specification/PRODUCT.md:11 | The previous release's own rule [STDO-UP-015](stdo://releases/v2.5.1-rc.2/standards/RELEASE_METHOD.md#successor-baseline-conservation-stdo-up-015) requires this | The previous release's own rule STDO-UP-015, RELEASE_METHOD, Successor Baseline Conservation, requires this | the rule by its id and heading; the link named the release |
| specification/PRODUCT.md:17 | The complete five-Product [3.0.5-rc.1 cohort](requirements/COMPLETE_RELEASE.md) is a historical distribution subject on public version line STDO 3.0.5. | The complete five-Product [release cohort](requirements/COMPLETE_RELEASE.md) is a historical distribution subject; its [release record](../.ai-workspace/work/STDO305_RC_RESET/RELEASED.md) names its exact cut and public version line. | a past release by its record |
| specification/PRODUCT.md:30 | The adopted construction builder remains exact STDO 3.0.4. | The adopted construction builder remains the exact basis. | the builder is the basis |
| specification/PRODUCT.md:33 | The preceding distribution increment, STDO 3.0.4, is published under the owner's | The preceding distribution increment is published under the owner's | a past release; the release record the sentence cites binds it |
| specification/PRODUCT.md:39 | to the published 3.0.3 payload. | to the published payload of its predecessor, which that record names. | a past release by the record that names it |
| specification/PRODUCT.md:43 | The preceding 3.0.3 distribution introduced [installed interactive documentation](requirements/INSTALLED_DOCUMENTATION.md) under [T-006](../.ai-workspace/tickets/active/T-006-STDO-3.0.3-documentation.md). | The distribution before it introduced [installed interactive documentation](requirements/INSTALLED_DOCUMENTATION.md) under T-006. | a past release by its relation to the one above; the ticket by its id, since its path carries a release and its lane moves |
| specification/PRODUCT.md:55 | constructed over the published 3.0.1 baseline. The owner now selects its standalone native 3.0.2 stable release under the [release selection](../.ai-workspace/work/STDO302_DELIVERY/SELECTION.md). | constructed over the published baseline before it. The owner now selects its standalone native stable release under the [release selection](../.ai-workspace/work/STDO302_DELIVERY/SELECTION.md), which names both. | past releases by the record that names them |
| specification/PRODUCT.md:58 | The preceding bounded common successor work is the [selected 3.0.1 amendment](requirements/STDO_3_0_1.md) under T-004, targeting `3.0.1-rc.1` from the exact native `3.0.0-rc.1` predecessor it names. | The preceding bounded common successor work is the [selected amendment](requirements/STDO_3_0_1.md) under T-004, targeting the release candidate T-004 names from the exact native predecessor it names. | past releases by the ticket that names them |
| specification/PRODUCT.md:100 | The owner now selects `stdo://releases/v3.0.4/`, manifest SHA-256 `102817a3f4bea4dca1d6fa0fc634b94404dd2ba82ba6d8c38b273402dda9f95b`, as the builder for future work in this source project. | The owner now selects the basis, which the Product Definition binds with its manifest SHA-256, as the builder for future work in this source project. | the basis by its binding place |
| specification/PRODUCT.md:111 | subjects and 2.5.1-rc.2 basis under which they were admitted. Future work enters through the selected 3.0.4 owners and an exact current grant. | subjects and the reconstruction predecessor's basis under which they were admitted. Future work enters through the basis's owners and an exact current grant. | the predecessor and the basis by role |
| specification/PRODUCT.md:113 | where relevant, 3.0.4 deterministic-operation classification; | where relevant, the basis's deterministic-operation classification; | the basis |
| specification/PRODUCT.md:187 | task sufficiency is evaluated through criterion 4 of the [C3 contract](#c3-construction-contract). | task sufficiency is evaluated through the frame-use criterion of the [C3 contract](#c3-construction-contract). | a list item by what it requires, not its number |
| specification/PRODUCT.md:220 | check it in every member under acceptance criterion 5 of the [C3 Construction Contract](#c3-construction-contract). | check it in every member under the discriminator acceptance criterion of the [C3 Construction Contract](#c3-construction-contract). | a list item by what it requires |
| specification/PRODUCT.md:226 | This capability's contract is derived from the steel thread's evidence at step 3 below. | This capability's contract is derived from the steel thread's evidence in the step below that corrects the method from it. | a sequence step by what it does |
| specification/PRODUCT.md:253 | A failed derivation is attributed under step 3 and counts against the method | A failed derivation is attributed as the sequence's correction step states and counts against the method | a sequence step by what it does |
| specification/PRODUCT.md:202 | current release work follows [RELEASE](stdo://releases/v3.0.4/standards/RELEASE.md), while historical cuts | current release work follows the basis's RELEASE, while historical cuts | a member of the basis by name |
| specification/PRODUCT.md:203 | \| Reconstruction predecessor \| `stdo://releases/v2.5.1-rc.2/`, immutable; current development basis is declared above \| | \| Reconstruction predecessor \| the immutable release whose URI and manifest SHA-256 [PREDECESSOR_CLAIMS](requirements/PREDECESSOR_CLAIMS.md) records; current development basis is declared above \| | the predecessor by the record that names it |
| specification/PRODUCT.md:281 | binds current actors and activations under the adopted 3.0.4 release, with the historical | binds current actors and activations under the adopted basis, with the historical | the basis |
| specification/PRODUCT.md:293 | remain scoped to original C3 reconstruction under 2.5.1-rc.2. They do not supply current 3.0.4 workflow authority or renew old acceptance. The installed rule for agent-performed construction, [STDO-UP-020](stdo://releases/v2.5.1-rc.2/standards/SPEC_METHOD.md#agentic-construction-execution-stdo-up-020), defines | remain scoped to original C3 reconstruction under the reconstruction predecessor. They do not supply current workflow authority under the basis or renew old acceptance. The installed rule for agent-performed construction, STDO-UP-020, SPEC_METHOD, Agentic Construction Execution, defines | the predecessor and the basis by role; the rule by id and heading |
| specification/PRODUCT.md:304 | under the installed [Applicability And Required Results](stdo://releases/v2.5.1-rc.2/standards/REFERENCE_FRAME_METHOD.md#applicability-and-required-results) rule. | under the installed rule REFERENCE_FRAME_METHOD, Applicability And Required Results. | a predecessor section by member and heading |
| specification/PRODUCT.md:306 | under the installed [Result Conjunction](stdo://releases/v2.5.1-rc.2/standards/REFERENCE_FRAME_METHOD.md#result-conjunction). | under the installed REFERENCE_FRAME_METHOD, Result Conjunction. | a predecessor section by member and heading |
| specification/PRODUCT.md:334 | - Current work carrier. Use [TICKETS §5](stdo://releases/v3.0.4/standards/TICKETS.md#5-from-carrier-to-execution) and the exact current grant | - Current work carrier. Use the basis's TICKETS, From carrier to execution, and the exact current grant | a basis section by member and heading |
| specification/PRODUCT.md:336 | [Work-Carrier-To-Execution Rule](stdo://releases/v2.5.1-rc.2/standards/TICKET_METHOD.md#work-carrier-to-execution-rule)   requires | TICKET_METHOD, Work-Carrier-To-Execution Rule,   requires | a predecessor section by member and heading |
| specification/PRODUCT.md:381 | current release work uses the adopted [RELEASE](stdo://releases/v3.0.4/standards/RELEASE.md) owner. | current release work uses the adopted basis's RELEASE owner. | a member of the basis by name |
| specification/PRODUCT.md:403 | Criterion 4 requires actual use under its declared conditions | The frame-use criterion requires actual use under its declared conditions | a list item by what it requires |
| specification/PRODUCT.md:422 | This section retains the original C3 construction contract under installed 2.5.1-rc.2, | This section retains the original C3 construction contract under the installed reconstruction predecessor, | the predecessor by role |
| specification/PRODUCT.md:424 | - the [Complete Engagement Transition](stdo://releases/v2.5.1-rc.2/standards/STDO_REFERENCE_FRAME_BASELINE.md#complete-engagement-transition), the step sequence | - STDO_REFERENCE_FRAME_BASELINE, Complete Engagement Transition, the step sequence | a predecessor section by member and heading |
| specification/PRODUCT.md:425 | - [Executive attention and drift locks](stdo://releases/v2.5.1-rc.2/standards/STDO_REFERENCE_FRAME_BASELINE.md#executive-attention-evaluation-and-action), which keep | - Executive attention and drift locks, in STDO_REFERENCE_FRAME_BASELINE, Executive Attention, Evaluation, And Action, which keep | a predecessor section by member and heading; the link text kept |
| specification/PRODUCT.md:426 | - [STDO-UP-020](stdo://releases/v2.5.1-rc.2/standards/SPEC_METHOD.md#agentic-construction-execution-stdo-up-020) dispositions; | - STDO-UP-020 dispositions; | a predecessor rule by its id |
| specification/PRODUCT.md:429 | Within that original C3 scope, the 2.5.1-rc.2 baseline (STDO_REFERENCE_FRAME_BASELINE) governs any difference with this section. That historical precedence does not replace the current 3.0.4 basis. | Within that original C3 scope, the predecessor's baseline (STDO_REFERENCE_FRAME_BASELINE) governs any difference with this section. That historical precedence does not replace the current basis. | the predecessor and the basis by role |
| specification/PRODUCT.md:456 | Criterion 4 evaluates whether the actor uses the resulting context adequately. | The frame-use criterion evaluates whether the actor uses the resulting context adequately. | a list item by what it requires |
| specification/PRODUCT.md:464 | Criterion 4 qualifies standalone successor task use | The frame-use criterion qualifies standalone successor task use | a list item by what it requires |
| specification/PRODUCT.md:509 | the actual-use evidence in criterion 4; | the actual-use evidence in the frame-use criterion; | a list item by what it requires |
| specification/PRODUCT.md:520 | The steel thread is step 2 of [Categorical Construction](#categorical-construction). | The steel thread is the step of that name in the sequence of [Categorical Construction](#categorical-construction). | a sequence step by its name |
| specification/PRODUCT.md:523 | The original reconstruction used installed 2.5.1-rc.2; future work uses the adopted 3.0.4 builder. | The original reconstruction used the installed reconstruction predecessor; future work uses the adopted basis as its builder. | the predecessor and the basis by role |

## AGENTS.md and CLAUDE.md, references only (commit 184888e7e)

| Line (at BASE) | Before | After | Why |
|---|---|---|---|
| AGENTS.md:13 | Historical C3 common input is C3-I5-06 at `4c340f7adec9f3c893e3e267b23e4cadeb357854`, ratified in [T-001] | Historical C3 common input is C3-I5-06, whose exact source commit is recorded where it is ratified in [T-001] | a commit id in authored text; the ticket entry that ratifies C3-I5-06 holds it |
| AGENTS.md:19 | This source project now adopts the released 3.0.4 builder by the owner instruction | This source project now adopts its basis, a released builder, by the owner instruction | the adopted builder is the basis stdo_3.json binds; the intake records the instruction for it |
| AGENTS.md:23 | for the exact `stdo://releases/v3.0.4/` native plugin, | for the basis's exact native plugin, | the plugin is the one inside the basis; the release URI is bound at stdo_3.json and in the guide |
| AGENTS.md:23 | The ignored `.stdo/tools/3.0.4/` tree is the verified writable source materialization. | The ignored tree that guide names as the writable source destination is the verified writable source materialization. | the directory name carries the release; the guide binds the path |
| AGENTS.md:25 | remain historical on their original 2.5.1-rc.2 basis; adopting 3.0.4 does not classify | remain historical on their original basis, the reconstruction predecessor that [PREDECESSOR_CLAIMS](specification/requirements/PREDECESSOR_CLAIMS.md) records; adopting the current basis does not classify | the predecessor release is named by the record that binds it; the adopted release is the basis |
| CLAUDE.md:13 | Historical C3 common input is C3-I5-06 at `4c340f7adec9f3c893e3e267b23e4cadeb357854`, ratified in [T-001] | Historical C3 common input is C3-I5-06, whose exact source commit is recorded where it is ratified in [T-001] | a commit id in authored text; the ticket entry that ratifies C3-I5-06 holds it |
| CLAUDE.md:19 | This source project now adopts the released 3.0.4 builder by the owner instruction | This source project now adopts its basis, a released builder, by the owner instruction | the adopted builder is the basis stdo_3.json binds; the intake records the instruction for it |
| CLAUDE.md:23 | for the exact `stdo://releases/v3.0.4/` native plugin, | for the basis's exact native plugin, | the plugin is the one inside the basis; the release URI is bound at stdo_3.json and in the guide |
| CLAUDE.md:23 | The ignored `.stdo/tools/3.0.4/` tree is the verified writable source materialization. | The ignored tree that guide names as the writable source destination is the verified writable source materialization. | the directory name carries the release; the guide binds the path |
| CLAUDE.md:25 | remain historical on their original 2.5.1-rc.2 basis; adopting 3.0.4 does not classify | remain historical on their original basis, the reconstruction predecessor that [PREDECESSOR_CLAIMS](specification/requirements/PREDECESSOR_CLAIMS.md) records; adopting the current basis does not classify | the predecessor release is named by the record that binds it; the adopted release is the basis |
