# specification/GOALS.md, the current and selection sections (to "### Published 3.0.4 release"):
# references only. The historical delivery sections, the Revision Record and the Historical
# ABG Case Inputs are left for a later group.
F = 'specification/GOALS.md'
R305 = '.ai-workspace/work/STDO305_RC_RESET/RELEASED.md'
A31 = '//.ai-workspace/work/STDO_3_1_RELEASE_2026-11-15/ACTIVATION.md'
A31RC3 = '//.ai-workspace/work/STDO_3_1_RC3_2026-11-18/ACTIVATION.md'
INTAKE = '.ai-workspace/work/STDO304_BUILDER_ADOPTION/INTAKE.json'
EDITS = [dict(e, f=F) for e in [
    dict(old='authorizes\n[3.1.0-rc.3](../../../releases/3.1.0-rc.3/RELEASE.md) under the\n[release activation](../../../.ai-workspace/work/STDO_3_1_RC3_2026-11-18/ACTIVATION.md).',
         new='authorizes\nthe corrective release candidate that the\n[release activation](../../../.ai-workspace/work/STDO_3_1_RC3_2026-11-18/ACTIVATION.md) names.',
         why='a past cut by the activation that names it; the release note stays linked from the release relation page',
         proof=[('held', A31RC3, '3.1.0-rc.3'), ('held', 'specification/requirements/RELEASE_3_1.md', 'releases/3.1.0-rc.3/RELEASE.md')]),
    dict(old='cut. Construction remains on 3.0.4; earlier release records retain their subjects.',
         new='cut. Construction remains on the basis; earlier release records retain their subjects.',
         why='the basis', proof=[('basis', '3.0.4')]),
    dict(old='The owner selects build and publication of **3.1.0-rc.1 on public line 3.1.0**\nunder the [release activation](../../../.ai-workspace/work/STDO_3_1_RELEASE_2026-11-15/ACTIVATION.md)',
         new='The owner selects build and publication of **the initial release candidate on the public line**\nthat the [release activation](../../../.ai-workspace/work/STDO_3_1_RELEASE_2026-11-15/ACTIVATION.md) names, under that activation',
         why='a past cut and line by the activation that names them', proof=[('held', A31, '3.1.0-rc.1')]),
    dict(old='Construction\nuses the selected installed 3.0.4 basis, while the exact native predecessor\nremains 3.0.5-rc.1.',
         new='Construction\nuses the selected installed basis, while the exact native predecessor\nremains the five-Product cut that its [release record](../.ai-workspace/work/STDO305_RC_RESET/RELEASED.md) names.',
         why='the basis; a past cut by its record', proof=[('basis', '3.0.4'), ('held', R305, 'v3.0.5-rc.1')]),
    dict(old='The work retains\nthe exact 3.0.4 builder and preserved 3.0.5-rc.1 source predecessor.',
         new='The work retains\nthe basis as its exact builder and the preserved source predecessor that record names.',
         why='the basis; a past cut by its record', proof=[('basis', '3.0.4'), ('held', R305, 'v3.0.5-rc.1')]),
    dict(old='STDO 3.0.4 remains the\nselected construction basis.',
         new="The Product Definition's basis remains the\nselected construction basis.",
         why='the basis by its binding place', proof=[('basis', '3.0.4')]),
    dict(old='The owner selects the **complete 3.0.5-rc.1 release cohort on public version line 3.0.5**, including all',
         new='The owner selects the **complete five-Product release cohort on its public version line**, including all',
         why='a past cohort; its release record, linked below, names the cut and line', proof=[('held', R305, 'v3.0.5-rc.1'), ('held', R305, '# STDO 3.0.5 released')]),
    dict(old='The selected cohort is now released as normal GitHub Latest at the exact\n`v3.0.5-rc.1` cut.',
         new='The selected cohort is now released as normal GitHub Latest at the exact\ncut its release record names.',
         why='a past cut by its record, linked next', proof=[('held', R305, 'v3.0.5-rc.1')]),
    dict(old='The 3.0.4 adoption below remains the current builder selection.',
         new='The builder adoption below remains the current builder selection.',
         why='the adoption by what it adopts', proof=[('held', INTAKE, '3.0.4')]),
    dict(old="The owner selects **3.0.4 as this source project's builder and released tooling**",
         new="The owner selects **the release the adoption intake records as this source project's builder and released tooling**",
         why='a selection by the record of it, linked next', proof=[('held', INTAKE, '3.0.4')]),
]]
