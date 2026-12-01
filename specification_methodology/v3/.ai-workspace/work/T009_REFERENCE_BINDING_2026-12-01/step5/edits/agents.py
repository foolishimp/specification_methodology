# AGENTS.md and CLAUDE.md: references only, outside the bootstrap markers; the two files stay byte-parallel.
T001 = '.ai-workspace/tickets/active/T-001-common-definition-and-checkpoints.md'
PC = 'specification/requirements/PREDECESSOR_CLAIMS.md'
GUIDE = 'development/STDO_3_0_4.md'
ONE = [
    dict(old='Historical C3 common input is C3-I5-06 at `4c340f7adec9f3c893e3e267b23e4cadeb357854`, ratified in [T-001]',
         new='Historical C3 common input is C3-I5-06, whose exact source commit is recorded where it is ratified in [T-001]',
         why='a commit id in authored text; the ticket entry that ratifies C3-I5-06 holds it',
         proof=[('held', T001, '4c340f7adec9f3c893e3e267b23e4cadeb357854'), ('held', T001, 'C3-I5-06')]),
    dict(old='This source project now adopts the released 3.0.4 builder by the owner instruction',
         new='This source project now adopts its basis, a released builder, by the owner instruction',
         why='the adopted builder is the basis stdo_3.json binds; the intake records the instruction for it',
         proof=[('basis', '3.0.4'), ('held', '.ai-workspace/work/STDO304_BUILDER_ADOPTION/INTAKE.json', '3.0.4')]),
    dict(old='for the exact `stdo://releases/v3.0.4/` native plugin,',
         new="for the basis's exact native plugin,",
         why='the plugin is the one inside the basis; the release URI is bound at stdo_3.json and in the guide',
         proof=[('basis', 'stdo://releases/v3.0.4/'), ('held', GUIDE, 'stdo://releases/v3.0.4/plugins/spec/')]),
    dict(old='The ignored `.stdo/tools/3.0.4/` tree is the verified writable source materialization.',
         new="The ignored tree that guide names as the writable source destination is the verified writable source materialization.",
         why='the directory name carries the release; the guide binds the path',
         proof=[('held', GUIDE, '`.stdo/tools/3.0.4/`; ignored'), ('held', GUIDE, 'Writable source destination')]),
    dict(old='remain historical on their original 2.5.1-rc.2 basis; adopting 3.0.4 does not classify',
         new='remain historical on their original basis, the reconstruction predecessor that [PREDECESSOR_CLAIMS](specification/requirements/PREDECESSOR_CLAIMS.md) records; adopting the current basis does not classify',
         why='the predecessor release is named by the record that binds it; the adopted release is the basis',
         proof=[('held', PC, 'The product succeeds the installed `stdo://releases/v2.5.1-rc.2/`'), ('basis', '3.0.4')]),
]
EDITS = [dict(e, f=f) for f in ('AGENTS.md', 'CLAUDE.md') for e in ONE]
