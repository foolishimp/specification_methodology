# README.md of the source project: references only. Not a declared surface, so the definition's
# check does not read it; scanned with the check's own page scanner as an authored page.
F = 'README.md'
PC = 'specification/requirements/PREDECESSOR_CLAIMS.md'
PRED = ('held', PC, 'The product succeeds the installed `stdo://releases/v2.5.1-rc.2/`')
A31RC3 = '//.ai-workspace/work/STDO_3_1_RC3_2026-11-18/ACTIVATION.md'
REL31 = 'specification/requirements/RELEASE_3_1.md'
R303 = '.ai-workspace/work/STDO303_DELIVERY/RELEASED.md'
R305 = '.ai-workspace/work/STDO305_RC_RESET/RELEASED.md'
TK = '.ai-workspace/tickets/active/'
EDITS = [dict(e, f=F) for e in [
    dict(old='Its current builder is the exact installed **STDO 3.0.4** selected by [stdo_3.json](stdo_3.json),',
         new='Its current builder is the exact installed **basis** selected by [stdo_3.json](stdo_3.json),',
         why='the basis by its binding place', proof=[('basis', '3.0.4')]),
    dict(old='[The versioned binding and guide](development/STDO_3_0_4.md) pins',
         new='[The builder binding and guide](development/STDO_3_0_4.md) pins',
         why='the version in the link text dropped; the file name is left', proof=[('basis', '3.0.4')]),
    dict(old='reconstruction and its evidence retain their 2.5.1-rc.2 basis;',
         new='reconstruction and its evidence retain their basis, the reconstruction predecessor that [PREDECESSOR_CLAIMS](specification/requirements/PREDECESSOR_CLAIMS.md) records;',
         why='the predecessor by the record that names it', proof=[PRED]),
    dict(old='The owner now selects **3.1.0-rc.3 on public line 3.1.0** under the\n[release relation](specification/requirements/RELEASE_3_1.md) and\n[activation](../../.ai-workspace/work/STDO_3_1_RC3_2026-11-18/ACTIVATION.md).',
         new='The owner now selects **the corrective release candidate on its public line** that the\n[release relation](specification/requirements/RELEASE_3_1.md) and\n[activation](../../.ai-workspace/work/STDO_3_1_RC3_2026-11-18/ACTIVATION.md) name.',
         why='a past cut and line by the records that name them', proof=[('held', A31RC3, '3.1.0-rc.3'), ('held', REL31, 'public version line **3.1.0**')]),
    dict(old="The exact installed 3.0.4 builder remains this source Product's construction",
         new="The exact installed basis remains this source Product's construction",
         why='the basis', proof=[('basis', '3.0.4')]),
    dict(old='the [3.0.4 native workflow](development/STDO_3_0_4.md).',
         new='the [native workflow of the basis](development/STDO_3_0_4.md).',
         why='the basis; the file name is left', proof=[('basis', '3.0.4')]),
    dict(old='work/review guidance are selected for 3.1 with preserved bounded development',
         new='work/review guidance are selected for the corrective release above with preserved bounded development',
         why='a past release by the relation above (the check does not report a two-part version; the rule covers it)', proof=[('held', REL31, 'STDO 3.1')]),
    dict(old='bind the actual final native 3.1.0-rc.3 cut through',
         new='bind the actual final native cut that activation names through',
         why='a past cut by the activation that names it', proof=[('held', A31RC3, '3.1.0-rc.3')]),
    dict(old='The installed 3.0.4 construction\nbasis', new='The installed construction\nbasis',
         why='the basis', proof=[('basis', '3.0.4')]),
    dict(old='**Historical publication: STDO 3.0.5 was published as a normal release and GitHub Latest**, using\nthe immutable [3.0.5-rc.1 cut](https://github.com/foolishimp/specification_methodology/releases/tag/specification_methodology%2Fv3.0.5-rc.1) and five corresponding Product selectors.',
         new='**Historical publication: the five-Product release was published as a normal release and GitHub Latest**, using\nthe immutable cut its release record names and five corresponding Product selectors.',
         why='a past release, cut and public link by its record, linked next', proof=[('held', R305, '# STDO 3.0.5 released'), ('held', R305, 'releases/tag/specification_methodology%2Fv3.0.5-rc.1')]),
    dict(old='The former stable 3.0.5 line is archived', new='The former stable line of that release is archived',
         why='a past line by the record above', proof=[('held', R305, 'the former stable 3.0.5 objects')]),
    dict(old='and the builder selection above remains 3.0.4.', new='and the builder selection above remains the basis.',
         why='the basis', proof=[('basis', '3.0.4')]),
    dict(old='**STDO 3.0.4 remains a published normal standalone release and the selected source-project builder.**',
         new='**The basis remains a published normal standalone release and the selected source-project builder.**',
         why='the basis', proof=[('basis', '3.0.4')]),
    dict(old='The 3.0.4 review-flow source is reviewed', new="The basis's review-flow source is reviewed",
         why='the basis; the review-flow contract names the release', proof=[('basis', '3.0.4'), ('held', '.ai-workspace/work/STDO304_SKILLS/review-flow-001/CONTRACT.md', '3.0.4')]),
    dict(old='[T-007](.ai-workspace/tickets/active/T-007-STDO-3.0.4-coordinated-skills.md)\nselects', new='T-007\nselects',
         why='the ticket by id; its path carries a version', proof=[('id', 'T-007', TK + 'T-007-STDO-3.0.4-coordinated-skills.md')]),
    dict(old='**STDO 3.0.3 remains available as the preceding standalone release.**',
         new='**The release T-006 names remains available as the preceding standalone release.**',
         why='a past release by the ticket that names it', proof=[('held', TK + 'T-006-STDO-3.0.3-documentation.md', '3.0.3')]),
    dict(old='Resolve it with `stdo resolve stdo://releases/v3.0.3/standards/documentation/index.html`.',
         new='Resolve its documentation home with the manager command its release record gives.',
         why='a command naming a release by the record that holds it', proof=[('held', R303, 'stdo resolve stdo://releases/v3.0.3/standards/documentation/index.html')]),
]]
