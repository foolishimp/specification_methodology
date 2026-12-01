# build_tenants/common-design/, build_tenants/README.md, development/TOOLS.md and
# specification/REFERENCE_FRAME_BASIS.md: references only.
PC = 'specification/requirements/PREDECESSOR_CLAIMS.md'
PRED = ('held', PC, 'The product succeeds the installed `stdo://releases/v2.5.1-rc.2/` (manifest SHA-256 `3d860ff4c1746f06ac25295a9e205cffb8e7725869615ac77cf2304b70ff2782`)')
R303 = '.ai-workspace/work/STDO303_DELIVERY/RELEASED.md'
R304 = '.ai-workspace/work/STDO304_DELIVERY/RELEASED.md'
R305 = '.ai-workspace/work/STDO305_RC_RESET/RELEASED.md'
TK = '.ai-workspace/tickets/active/'
T001 = TK + 'T-001-common-definition-and-checkpoints.md'
T003 = TK + 'T-003-COMMON-standalone-v3-construction.md'
T004 = TK + 'T-004-STDO-3.0.1-delivery.md'
T006 = TK + 'T-006-STDO-3.0.3-documentation.md'
T007 = TK + 'T-007-STDO-3.0.4-coordinated-skills.md'
RFC = '.ai-workspace/work/STDO304_SKILLS/review-flow-001/CONTRACT.md'
CD = 'build_tenants/common-design/'
BR = 'build_tenants/README.md'
TL = 'development/TOOLS.md'
RFB = 'specification/REFERENCE_FRAME_BASIS.md'
FRAME_USE = ('note', 'the C3 acceptance criterion on frames in actual use (the fourth) is cited as the frame-use criterion')


def h(tree, member, ref, words):
    return ('heading', tree, f'standards/{member}.md', ref, words)


EDITS = [
    # common-design
    dict(f=CD + 'COORDINATED_SKILLS.md', old='the exact Product-selected method, with 3.0.3 as the conservation subject.',
         new='the exact Product-selected method, with its native predecessor, which the\n[release record](../../.ai-workspace/work/STDO304_DELIVERY/RELEASED.md) names, as the conservation subject.',
         why='a past release by its record', proof=[('held', R304, '(3.0.3)')]),
    dict(f=CD + 'COORDINATED_SKILLS.md', old='The native plugin member inventory will include the added reference in the\n3.0.4 release. Until that separate release operation, candidate edits do not\nalter the published 3.0.3 plugin',
         new='The native plugin member inventory will include the added reference in the\nrelease T-007 names. Until that separate release operation, candidate edits do not\nalter the published plugin of its native predecessor',
         why='past releases by the ticket and the record that name them', proof=[('held', T007, '3.0.4'), ('held', R304, '(3.0.3)')]),
    dict(f=CD + 'README.md', old='binds the selected\n3.0.4 native plugin increment under T-007.',
         new='binds the selected\nnative plugin increment under T-007, for the release T-007 names.',
         why='a release by the ticket that names it', proof=[('held', T007, '3.0.4')]),
    dict(f=CD + 'README.md', old='binds the\n3.0.3 constraint-explorer distribution under T-006.',
         new='binds the\nconstraint-explorer distribution under T-006, for the release T-006 names.',
         why='a release by the ticket that names it', proof=[('held', T006, '3.0.3')]),
    dict(f=CD + 'README.md', old='the common native realisation of the selected [3.0.1 amendment](../../specification/requirements/STDO_3_0_1.md)\nunder [T-004](../../.ai-workspace/tickets/active/T-004-STDO-3.0.1-delivery.md).\nThe installed 2.5.1 RC2 release remains the builder. The native predecessor is\n3.0.0 RC1 at `0a04feb788c080183b58cf4a162e88372be1d87e`, manifest\n`069285ad5a79d59ca2dd835e34a54b3e537b0eeef99c29994b18c339dbe62232`.',
         new='the common native realisation of the selected [amendment](../../specification/requirements/STDO_3_0_1.md)\nunder T-004.\nThe installed reconstruction predecessor remains the builder. The native predecessor is\nthe release candidate T-004 names, at the commit and with the manifest T-004 records.',
         why='the ticket by id; the predecessor by role; a past release, commit and manifest by the ticket that records them',
         proof=[('id', 'T-004', '../../.ai-workspace/tickets/active/T-004-STDO-3.0.1-delivery.md'), PRED,
                ('held', T004, '3.0.0-rc.1'), ('held', T004, '0a04feb788c080183b58cf4a162e88372be1d87e'), ('held', T004, '069285ad5a79d59ca2dd835e34a54b3e537b0eeef99c29994b18c339dbe62232')]),
    dict(f=CD + 'REVIEW_FLOW.md', old='native 3.0.4 candidate.', new='native candidate that the review-flow contract names.',
         why='a release by the contract that names it', proof=[('held', RFC, '3.0.4')]),
    dict(f=CD + 'REVIEW_FLOW.md', old='| EXECUTIVE_BASELINE §12 automatically reactivates', new='| EXECUTIVE_BASELINE, Complete engagement transition, automatically reactivates',
         why='a predecessor section by member and heading', proof=[h('b303', 'EXECUTIVE_BASELINE', '12', 'Complete engagement transition')]),
    dict(f=CD + 'REVIEW_FLOW.md', old='landing/closure/release projection in EVALUATION §5 |', new='landing/closure/release projection in EVALUATION, Acceptance |',
         why='a predecessor section by member and heading', proof=[h('b303', 'EVALUATION', '5', 'Acceptance')]),
    dict(f=CD + 'REVIEW_FLOW.md', old='it cannot claim a published 3.0.4\nor silently substitute', new="it cannot claim the candidate's published release\nor silently substitute",
         why='the candidate\'s own release by role', proof=[('held', RFC, '3.0.4')]),
    dict(f=CD + 'installed-documentation.md', old='manager through a synthetic stable 3.0.3 tag in an isolated repository',
         new="manager through a synthetic stable tag of the distribution's version in an isolated repository",
         why='the release by the distribution this page designs, which T-006 names', proof=[('held', T006, '3.0.3')]),
    dict(f=CD + 'installed-documentation.md', old='The 3.0.3\nasset set requires', new="The distribution's\nasset set requires",
         why='the release by the distribution this page designs', proof=[('held', T006, '3.0.3')]),
    dict(f=CD + 'installed-tooling.md', old='SHA-256 identities at\n`9c9626ffd20ea88a75ac8143802c13f4f828ec1c`:',
         new='SHA-256 identities at the snapshot commit the\n[release record](../../.ai-workspace/work/STDO303_DELIVERY/RELEASED.md) records:',
         why='a commit by the record that holds it', proof=[('held', R303, '9c9626ffd20ea88a75ac8143802c13f4f828ec1c')]),
    dict(f=CD + 'proof-reader.md', old='The fixed documentary subject is the T011 independent full-path report, SHA-256\n`8b002e3821e99cd88bae0ccf07794d2e99818ba4e5b38d919fc3e3b45c672061`.',
         new='The fixed documentary subject is the T011 independent full-path report, whose SHA-256\nthe [local URI checks](../../.ai-workspace/work/STDO303_DELIVERY/native-release/release-run-01/URI_CHECKS_LOCAL.json) of its distribution record.',
         why='a digest by the record that holds it', proof=[('held', '.ai-workspace/work/STDO303_DELIVERY/native-release/release-run-01/URI_CHECKS_LOCAL.json', '8b002e3821e99cd88bae0ccf07794d2e99818ba4e5b38d919fc3e3b45c672061')]),
    # build_tenants/README.md
    dict(f=BR, old='Future v3 work uses the [adopted 3.0.4 builder and released tools](../development/STDO_3_0_4.md),',
         new='Future v3 work uses the [adopted builder and released tools](../development/STDO_3_0_4.md),',
         why='the basis is named by its guide; the version in the link text dropped', proof=[('basis', '3.0.4')]),
    dict(f=BR, old='The preceding common-tenant task was [T-004](../.ai-workspace/tickets/active/T-004-STDO-3.0.1-delivery.md):\nthe bounded [3.0.1 amendment](../specification/requirements/STDO_3_0_1.md),\ntargeting `3.0.1-rc.1` from exact native `3.0.0-rc.1` in the isolated\n`codex/stdo-3.0.1-delivery` worktree.',
         new='The preceding common-tenant task was T-004:\nthe bounded [amendment](../specification/requirements/STDO_3_0_1.md),\ntargeting the release candidate T-004 names from the exact native predecessor it names, in the isolated\nworktree it records.',
         why='the ticket by id; releases and a branch by the ticket that records them',
         proof=[('id', 'T-004', '../.ai-workspace/tickets/active/T-004-STDO-3.0.1-delivery.md'), ('held', T004, '3.0.1-rc.1'), ('held', T004, '3.0.0-rc.1'), ('held', T004, 'codex/stdo-3.0.1-delivery')]),
    dict(f=BR, old='Its first candidate is committed at `494451522072ec34381c644f1ccfa2331f2b1e27` on `tenant/common/standalone-v3`.',
         new='Its first candidate is committed on the branch T-003 binds, at the commit T-003 records.',
         why='a commit and a branch name with a version by the ticket that records them',
         proof=[('held', T003, '494451522072ec34381c644f1ccfa2331f2b1e27'), ('held', T003, 'tenant/common/standalone-v3')]),
    dict(f=BR, old='The product owner ratifies [C3-I5-06](../.ai-workspace/tickets/active/T-001-common-definition-and-checkpoints.md#iteration-5-ratification) at `4c340f7`.',
         new='The product owner ratifies [C3-I5-06](../.ai-workspace/tickets/active/T-001-common-definition-and-checkpoints.md#iteration-5-ratification) at the commit recorded there.',
         why='a commit by the record that holds it', proof=[('held', T001, '4c340f7')]),
    dict(f=BR, old='I4 common input C3-I4-03 at `3c4c503` is ratified, as recorded in T-001.',
         new='I4 common input C3-I4-03 is ratified, at the commit recorded in T-001.',
         why='a commit by the record that holds it', proof=[('held', T001, '3c4c503'), ('held', T001, 'C3-I4-03')]),
    dict(f=BR, old='The task contract is this file at commit `8a77d02`.',
         new='The task contract is this file at the commit T-001 records.',
         why='a commit by the record that holds it', proof=[('held', T001, '8a77d02')]),
    # development/TOOLS.md
    dict(f=TL, old='- [STDO 3.0.4 binding](STDO_3_0_4.md) still selects', new='- The [builder binding](STDO_3_0_4.md) still selects',
         why='the version in the link text dropped; the file name is left', proof=[('basis', '3.0.4')]),
    dict(f=TL, old='binds their applicable indexes to the actual\nfinal native 3.1.0-rc.3 cut and manifest.',
         new='binds their applicable indexes to the actual\nfinal native cut and manifest that the root activation below names.',
         why='a past release by the activation that names it', proof=[('held', '//.ai-workspace/work/STDO_3_1_RC3_2026-11-18/ACTIVATION.md', '3.1.0-rc.3')]),
    dict(f=TL, old="do not use a Product's 3.0.4 construction basis as a\nsubstitute", new="do not use a Product's construction basis as a\nsubstitute",
         why='the basis by role', proof=[('basis', '3.0.4')]),
    dict(f=TL, old='remain in exact `stdo://releases/v3.0.5-rc.1/`\nand preserved source.',
         new='remain in the exact five-Product release cut, which its\n[release record](../.ai-workspace/work/STDO305_RC_RESET/RELEASED.md) names, and preserved source.',
         why='a past release by its record', proof=[('held', R305, 'v3.0.5-rc.1')]),
    # specification/REFERENCE_FRAME_BASIS.md
    dict(f=RFB, old='| Governing method | stdo://releases/v3.0.4/ |\n| Manifest SHA256 | 102817a3f4bea4dca1d6fa0fc634b94404dd2ba82ba6d8c38b273402dda9f95b |',
         new='| Governing method | the basis, bound with its manifest SHA-256 at the [Product Definition](../stdo_3.json) |',
         why='the basis by its one binding place', proof=[('basis', 'stdo://releases/v3.0.4/'), ('basis', '102817a3f4bea4dca1d6fa0fc634b94404dd2ba82ba6d8c38b273402dda9f95b')]),
    dict(f=RFB, old='The adopted [REFERENCE_FRAME](stdo://releases/v3.0.4/standards/REFERENCE_FRAME.md),\n[ACTIVATION](stdo://releases/v3.0.4/standards/ACTIVATION.md),\n[EVALUATION](stdo://releases/v3.0.4/standards/EVALUATION.md) and\n[EXECUTIVE_BASELINE](stdo://releases/v3.0.4/standards/EXECUTIVE_BASELINE.md)\nnow supply',
         new="The basis's adopted REFERENCE_FRAME, ACTIVATION, EVALUATION and\nEXECUTIVE_BASELINE now supply",
         why='members of the basis by name', proof=[('member', 'b304', 'standards/REFERENCE_FRAME.md'), ('member', 'b304', 'standards/ACTIVATION.md'), ('member', 'b304', 'standards/EVALUATION.md'), ('member', 'b304', 'standards/EXECUTIVE_BASELINE.md')]),
    dict(f=RFB, old='Work-carrier selection follows installed\n[TICKETS §5](stdo://releases/v3.0.4/standards/TICKETS.md#5-from-carrier-to-execution).',
         new='Work-carrier selection follows installed\nTICKETS, From carrier to execution.',
         why='a basis section by member and heading', proof=[h('b304', 'TICKETS', '#5-from-carrier-to-execution', 'From carrier to execution')]),
    dict(f=RFB, old='Their reuse under 3.0.4 needs task-specific', new='Their reuse under the basis needs task-specific',
         why='the basis by role', proof=[('basis', '3.0.4')]),
    dict(f=RFB, old="resolved in this Product's verified\n`stdo://releases/v3.0.4/` basis,", new="resolved in this Product's verified\nbasis,",
         why='the basis by role', proof=[('basis', 'stdo://releases/v3.0.4/')]),
    dict(f=RFB, old='This authorized continuation supersedes the selected projection\n`47d851a4ed1c6b1a97ed67759d5217415470cdf16d5843ad5d44d3a0480003a3`.',
         new='This authorized continuation supersedes the earlier selected projection, whose\nSHA-256 the 3.1 release assessment\'s [source conservation record](../../../.ai-workspace/work/STDO_3_1_RELEASE_2026-11-15/assessment/final/SOURCE_CONSERVATION.json) holds.',
         why='a superseded digest by the record that holds it', proof=[('held', '//.ai-workspace/work/STDO_3_1_RELEASE_2026-11-15/assessment/final/SOURCE_CONSERVATION.json', '47d851a4ed1c6b1a97ed67759d5217415470cdf16d5843ad5d44d3a0480003a3')]),
    dict(f=RFB, old='installed\nTICKETS §1/§2/§5/§7 and ACTIVATION §2/§5/§7 without changing their law.\nThe development clarification in TICKETS §5 is',
         new='installed\nTICKETS, Work carriers; TICKETS, Layout and authority; TICKETS, From carrier to execution;\nTICKETS, Authority, judgment, closure and state; ACTIVATION, Context construction under an envelope;\nACTIVATION, Work state and restart; and ACTIVATION, Closed result and reuse, without changing their law.\nThe development clarification in TICKETS, From carrier to execution, is',
         why='basis sections by member and heading',
         proof=[h('b304', 'TICKETS', '1', 'Work carriers'), h('b304', 'TICKETS', '2', 'Layout and authority'), h('b304', 'TICKETS', '5', 'From carrier to execution'), h('b304', 'TICKETS', '7', 'Authority, judgment, closure and state'),
                h('b304', 'ACTIVATION', '2', 'Context construction under an envelope'), h('b304', 'ACTIVATION', '5', 'Work state and restart'), h('b304', 'ACTIVATION', '7', 'Closed result and reuse')]),
    dict(f=RFB, old='installed §12 QA cadence and its four independent recheck triggers.',
         new='installed EXECUTIVE_BASELINE, QA cadence and repair rechecks, and its four independent recheck triggers.',
         why='a basis section by member and heading', proof=[h('b304', 'EXECUTIVE_BASELINE', '#qa-cadence-and-repair-rechecks', 'QA cadence and repair rechecks'), ('note', '"§12 QA cadence" is the QA cadence subsection of EXECUTIVE_BASELINE §12, Complete engagement transition, in the basis')]),
    dict(f=RFB, old='The remainder preserves the original reconstruction configuration on\n2.5.1-rc.2.',
         new='The remainder preserves the original reconstruction configuration on\nthe reconstruction predecessor.',
         why='the predecessor by role', proof=[PRED]),
    dict(f=RFB, old='| Governing method | stdo://releases/v2.5.1-rc.2/ |\n| Manifest SHA256 | 3d860ff4c1746f06ac25295a9e205cffb8e7725869615ac77cf2304b70ff2782 |',
         new='| Governing method | the reconstruction predecessor, whose URI and manifest SHA-256 [PREDECESSOR_CLAIMS](requirements/PREDECESSOR_CLAIMS.md) records |',
         why='the predecessor by the record that names it', proof=[PRED]),
    dict(f=RFB, old='The installed [Reference Frame Method](stdo://releases/v2.5.1-rc.2/standards/REFERENCE_FRAME_METHOD.md#reference-frame-laws) and its [baseline](stdo://releases/v2.5.1-rc.2/standards/STDO_REFERENCE_FRAME_BASELINE.md#canonical-compression) supply',
         new='The installed Reference Frame Method, REFERENCE_FRAME_METHOD, Reference Frame Laws, and its baseline, STDO_REFERENCE_FRAME_BASELINE, Canonical Compression, supply',
         why='predecessor sections by member and heading; the link texts kept',
         proof=[h('b251', 'REFERENCE_FRAME_METHOD', '#reference-frame-laws', 'Reference Frame Laws'), h('b251', 'STDO_REFERENCE_FRAME_BASELINE', '#canonical-compression', 'Canonical Compression')]),
    dict(f=RFB, old='Produces actual-use evidence for acceptance criterion 4.', new='Produces actual-use evidence for the frame-use acceptance criterion.',
         why='a list item by what it requires', proof=[FRAME_USE]),
    dict(f=RFB, old='Criterion-4 use is standalone', new='Frame-use criterion use is standalone',
         why='a list item by what it requires', proof=[FRAME_USE]),
]
EDITS.append(dict(f=BR, old='under [T-003](../.ai-workspace/tickets/active/T-003-COMMON-standalone-v3-construction.md).',
                  new='under T-003.', why='the ticket by id; its path carries a version and its lane moves',
                  proof=[('id', 'T-003', '../.ai-workspace/tickets/active/T-003-COMMON-standalone-v3-construction.md')]))
