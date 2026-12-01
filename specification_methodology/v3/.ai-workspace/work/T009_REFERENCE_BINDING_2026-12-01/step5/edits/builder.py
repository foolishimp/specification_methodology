# development/STDO_3_0_4.md, the builder guide: references only. Not a declared surface; scanned
# with the check's page scanner as an authored page. The member SHA-256 table and the writable
# tree's path are left and listed.
F = 'development/STDO_3_0_4.md'
DEF = 'stdo_3.json'
R304 = '.ai-workspace/work/STDO304_DELIVERY/RELEASED.md'
ADOPT = '.ai-workspace/work/STDO304_BUILDER_ADOPTION/README.md'
PRED = ('held', 'specification/requirements/PREDECESSOR_CLAIMS.md', 'The product succeeds the installed `stdo://releases/v2.5.1-rc.2/`')
EDITS = [dict(e, f=F) for e in [
    dict(old='# STDO 3.0.4 builder and tools', new='# Builder and tools',
         why='the basis is bound at the definition; no link targets this heading', proof=[('basis', '3.0.4')]),
    dict(old='The immutable 3.0.4 source\narchive is historical', new="The basis's immutable source\narchive is historical",
         why='the basis', proof=[('basis', '3.0.4')]),
    dict(old='- Basis: `stdo://releases/v3.0.4/`.\n- Manifest: `stdo://releases/v3.0.4/manifest.json`, SHA-256\n  `102817a3f4bea4dca1d6fa0fc634b94404dd2ba82ba6d8c38b273402dda9f95b`.\n- Native commit: `16bc30d215915a4b7b3ed2f13e52e14510ae1c9d`;\n  tag: `specification_methodology/v3.0.4`.\n- Native plugin: `stdo://releases/v3.0.4/plugins/spec/`, exactly the',
         new='- Basis: the one [stdo_3.json](../stdo_3.json) binds at `constitution.stdo.basis`.\n- Manifest: the basis\'s `manifest.json`, with the SHA-256 bound beside the basis\n  in the definition.\n- Native commit and tag: those the basis\'s\n  [release record](../.ai-workspace/work/STDO304_DELIVERY/RELEASED.md) binds.\n- Native plugin: the basis\'s `plugins/spec/`, exactly the',
         why='the basis and its manifest by their one binding place; the commit and tag by the release record',
         proof=[('held', DEF, '"uri": "stdo://releases/v3.0.4/"'), ('held', DEF, '"manifest_sha256": "102817a3f4bea4dca1d6fa0fc634b94404dd2ba82ba6d8c38b273402dda9f95b"'),
                ('held', R304, '16bc30d215915a4b7b3ed2f13e52e14510ae1c9d'), ('held', R304, 'specification_methodology/v3.0.4')]),
    dict(old='- Tool archive: **191 sources** from original snapshot\n  `9c9626ffd20ea88a75ac8143802c13f4f828ec1c`, as inventoried by `TOOLING.json`.',
         new='- Tool archive: **191 sources** from the original snapshot commit that\n  `TOOLING.json` records, as inventoried by it.',
         why='a commit by the basis member that holds it', proof=[('note', "the basis's standards/tooling/TOOLING.json holds 9c9626ffd20ea88a75ac8143802c13f4f828ec1c (read in the 3.0.4 export)")]),
    dict(old='STDO_RELEASE="$("$STDO_MANAGER" resolve stdo://releases/v3.0.4/manifest.json |',
         new='STDO_BASIS="$(python3 -I -c \'import json; print(json.load(open("stdo_3.json"))["constitution"]["stdo"]["basis"]["uri"])\')"\nSTDO_RELEASE="$("$STDO_MANAGER" resolve "${STDO_BASIS}manifest.json" |',
         why='the release URI read from its one binding place; the resolved string is byte-identical',
         proof=[('held', DEF, '"uri": "stdo://releases/v3.0.4/"'), ('note', 'run from the source project root, the added line prints stdo://releases/v3.0.4/, so the resolve argument is stdo://releases/v3.0.4/manifest.json as before')]),
    dict(old='The definition\'s declared bootstrap is\n`stdo://releases/v3.0.4/standards/frames/bootstrap.md`.',
         new='The definition\'s declared bootstrap is\nthe basis\'s `standards/frames/bootstrap.md`.',
         why='the basis by its binding place; the definition declares the entrypoint against it',
         proof=[('held', DEF, '"uri": "standards/frames/bootstrap.md"'), ('basis', 'stdo://releases/v3.0.4/')]),
    dict(old='preserves the original immutable 3.0.4 archive for historical',
         new="preserves the basis's original immutable archive for historical",
         why='the basis', proof=[('basis', '3.0.4')]),
    dict(old='retain their original static\n3.0.1 construction provenance;',
         new='retain their original static\nconstruction provenance, on the basis the adoption record below names;',
         why='another Product\'s basis by the record that names it', proof=[('held', ADOPT, 'on their own 3.0.1-rc.1 basis')]),
    dict(old='not the adopted native 3.0.4 workflow. Existing C3\nconcrete-operation evidence remains on 2.5.1-rc.2;',
         new="not the basis's adopted native workflow. Existing C3\nconcrete-operation evidence remains on the reconstruction predecessor;",
         why='the basis and the predecessor by role', proof=[('basis', '3.0.4'), PRED]),
]]
