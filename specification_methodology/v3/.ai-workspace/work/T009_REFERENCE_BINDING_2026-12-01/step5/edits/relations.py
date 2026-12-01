# The release-relation pages keep their own release identities (a release's record for the
# releases it relates); their mentions of the builder are the basis or the predecessor by role.
R = 'specification/requirements/'
PRED = ('held', R + 'PREDECESSOR_CLAIMS.md', 'The product succeeds the installed `stdo://releases/v2.5.1-rc.2/`')
EDITS = [
    dict(f=R + 'RELEASE_3_1.md', old='Construction remains installed STDO 3.0.4.', new='Construction remains on the installed basis.',
         why='the builder is the basis', proof=[('basis', '3.0.4')]),
    dict(f=R + 'RELEASE_3_1.md', old='Construction continues under the exact installed STDO 3.0.4 basis selected by\n[stdo_3.json](../../stdo_3.json), manifest\n`102817a3f4bea4dca1d6fa0fc634b94404dd2ba82ba6d8c38b273402dda9f95b`.',
         new='Construction continues under the exact installed basis selected, with its manifest, by\n[stdo_3.json](../../stdo_3.json).',
         why='the basis by its binding place', proof=[('basis', '3.0.4'), ('basis', '102817a3f4bea4dca1d6fa0fc634b94404dd2ba82ba6d8c38b273402dda9f95b')]),
    dict(f=R + 'STDO_3_0_1.md', old='The selected builder remains installed\n2.5.1 RC2 with the Definition\'s unchanged exact manifest.',
         new='The selected builder remains the installed\nreconstruction predecessor with the Definition\'s unchanged exact manifest.',
         why='the predecessor by role (stale against stdo_3.json; listed, not corrected)', proof=[PRED]),
]
