#!/usr/bin/env python3
"""Rekey the T-009 close-up proposals into the judgments the cut's derivation reads, on the cut's exact tree.

usage: rekey_proposals.py --proposals PROPOSALS.json --keys KEYS.json --conserved CONSERVED.json
                          --out JUDGMENTS.json --record RESTATED.json

PROPOSALS.json is T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json: 730 claims, 430 conserved by rule
and 300 proposed, stated on build_tenants/common at 749259850. KEYS.json and CONSERVED.json are the keyed derivation's --keys-out and --conserved-out over the
cut's exact payload (step7b/derive_dispositions.py with the step 7d options and the rc.9 selection). The tool
refuses unless the derived keys equal the proposed keys and the conserved-by-rule keys equal the proposal's.

Each judgment is {disposition, semantic_comparison, successor_locus}, the fields the derivation reads. A proposal
that states them is carried with its words. A proposal that states a `reason` (and a `rule`) carries the reason as
its semantic comparison, the rule appended, and its claim key as its successor locus.

A proposal whose successor fingerprint differs on this tree, or whose statement names a fact of the 3.3.0-rc.7
candidate or a version the payload no longer states, or the manager's (whose fingerprint in --list mode never sees
the manager), was read again against this tree. rc.9 (from rc.8's tool, the same mechanism): the table below is
rewritten for this cut's facts; the frame, manifest, README and SPEC_METHOD claims whose successor text the scoping
of the alias sentence of SPEC_METHOD, Reference binding changed are read again and kept; a replaced comparison
carries what its proposal's after_close_up note adds. RESTATED below holds each one: its new statement, or None where
the statement holds and only a note is added. Its disposition is unchanged. Every judgment stays proposed by the
build and awaits the Product owner's acceptance; nothing here accepts one.
"""
import argparse
import hashlib
import json
from pathlib import Path

STANDING = 'proposed by the build; awaiting Product-owner acceptance; nothing here is accepted'

COHORT = 'releases/3.3.0-rc.9/COHORT_INPUTS.json'
REMOVED = ('The ticket keeps this Product separately available, pinned to v3.1.0 or re-pointed by its owner, and '
           'outside the 3.3 cohort. The 3.3.0-rc.9 cohort does not list it.')
FRAME_INPUTS_CHANGE = ('the alias sentence of SPEC_METHOD, Reference binding is scoped to a cited heading that is renamed, '
                       'and the frames were regenerated: FRAME_INPUTS.json changed only in the digest and size of that '
                       'section (5841 to 5855 bytes), the routes bytes and page digests of bootstrap and ticket-build, '
                       'and the digest of the README frame index that bootstrap\'s orientation links')
README_CHANGE = ('standards/README.md changed only in the frame index\'s total bytes of bootstrap and ticket-build, '
                 'after the alias sentence of SPEC_METHOD, Reference binding was scoped to a cited heading that is renamed')
FRAMES = ('ac-task-a', 'acceptance-release', 'binding', 'bootstrap', 'configuration', 'dm-task-d', 'eb-task-d',
          'member-build-assess', 'product-composition', 'rf-task-a', 'rf-task-b', 'stale-summary', 'traversal-task-f')
RESTATED = {
    'plugins/spec/.claude-plugin/plugin.json': (
        'the version the plugin declares is 3.3.0-rc.9 at this cut',
        {'semantic_comparison': 'The declared plugin version 3.1.0-rc.3 is replaced by 3.3.0-rc.9. Every other '
                                'field is byte-identical.'}),
    'plugins/spec/.codex-plugin/plugin.json': (
        'the version the plugin declares is 3.3.0-rc.9 at this cut',
        {'semantic_comparison': 'The declared plugin version 3.1.0-rc.3 is replaced by 3.3.0-rc.9. Every other '
                                'field is byte-identical.'}),
    'release/release-note.md, STDO 3.1.0-rc.3': (
        'the note is titled for this candidate, and its opening names no tag, commit or manifest digest',
        {'semantic_comparison': 'The predecessor note is titled STDO 3.1.0-rc.3 and identifies that corrective cut '
                                'of public line STDO 3.1.0 by its tag, its logical cut and its native predecessor '
                                'RC2 `21a9d4b93`. The successor note is titled STDO 3.3.0-rc.9, the version of its '
                                'cut, and says that it belongs to public line STDO 3.3.0 and that the release '
                                'record of the cut names its tag, commit and manifest digest and each asset with '
                                'its digest; it names the exact native predecessor cut '
                                '`specification_methodology/v3.1.0-rc.3` (`b2e21ad0a`) and the selector '
                                '`specification_methodology/v3.1.0` that names it.',
         'successor_locus': 'release-note.md, STDO 3.3.0-rc.9'}),
    'release/release-note.md, Corrected method': (
        'the Size table is measured on this cut\'s payload (311,099 words in 79 files; standards/ 288,254 in 67; '
        'frames 8,871 in 15); Pages bind by name asks the alias of a cited heading that is renamed; Changes to the '
        'manager states that the reference check reports a cited id that no page declares and carries '
        '`stdo status --verify`\'s summary, which stood among the changes to the plugin; the statement names the '
        'sections through Size and none of these details, so it holds',
        None),
    'plugins/spec/references/GETTING_STARTED.md, New Project': (
        'the recipe names no version: it takes the release from STDO_VERSION, set to the version the release '
        'note\'s title names, where the statement said that version and asset names move to 3.3.0-rc.7; the '
        'steps that its after_close_up note adds (python3.13, the pairing without strict, STDO_PRODUCT_DIR, the '
        'entry page, the basis step, the status summary) and the two citation forms are stated',
        {'semantic_comparison': 'The predecessor bootstrap acquires six Products through one Product archive, '
                                'installs host bindings from it, and copies the templates with their installed '
                                'read-only mode. The successor release ships seven assets; the recipe takes the '
                                'release from one variable, `STDO_VERSION`, set to the cut version the release '
                                'note\'s title names, and derives the tag, the asset names and the directories from '
                                'it; it runs every Python step with `python3.13`; it downloads and verifies all seven '
                                'assets, extracts the Purpose Context and STDO Skills archives side by side under '
                                'the Products root, says that the cohort record binds each companion archive by '
                                'bytes and digest and that the public manifest is the one in the extracted '
                                '`purpose_context/`, where the predecessor named public manifests in every '
                                'extracted Product directory, follows the Skills installation guide before host '
                                'installation, and names `standards/README.md` as the installed cut\'s entry page '
                                'and how to resolve it. It sets the Product\'s source project directory, '
                                '`STDO_PRODUCT_DIR`, and works from it; it copies the templates owner-writable '
                                '(installed mode with 0200 added) while still refusing to overwrite an existing setup '
                                'file, and pairs sources and targets after checking that they are even, without '
                                '`zip(..., strict=True)`, which the system Python 3.9 lacks. A stated step binds the '
                                'basis in the copied definition: the cut, its manifest digest and the version line\'s '
                                'selector `stdo://channels/<version>`, for a candidate and a release alike. The '
                                'successor says that every other page is written from the first under SPEC_METHOD, '
                                'Reference binding, which gives the two citation forms, and that the definition '
                                'template records the Product\'s adoption of that rule in `constitution.stdo.adopted`, '
                                'so the reference check fails a breach from the first page. Its closing block says '
                                'that `status --verify` prints a summary and `--members` each standard, and its '
                                '`stdo bootstrap` writes the bootstrap block of the basis the new Product pins, this '
                                'cut\'s setup templates with the new entrypoint item ([manager stdo_toolchain]).'}),
    'plugins/spec/references/GETTING_STARTED.md, Using STDO': (
        'the guide names no cut: it belongs to the exact native cut that ships it, which the release note names, '
        'where the statement said the cut moves to 3.3.0-rc.7; what its after_close_up note adds (the selector '
        'edit for a move from another line and the rewrite of numbered-anchor citations) is stated',
        {'semantic_comparison': 'The predecessor guide belongs to the exact native 3.1.0-rc.3 cut. The successor '
                                'guide belongs to the exact native cut that ships it, which the release note names, '
                                'and names no version. Its statement that it includes the separate Skills and '
                                'Purpose Context setup is kept, and both Products ship with this cut ([predecessor '
                                'cohort: companion Product purpose_context], [predecessor cohort: companion Product '
                                'stdo_skills]). The successor adds that an existing Product moving its basis to '
                                'this release is measured by `stdo check-references`, repairs its pages under its '
                                'own work item and then records its adoption of SPEC_METHOD, Reference binding, '
                                'cited in plain words, in its Product Definition, at `constitution.stdo.adopted`; '
                                'that from another version line it first sets `constitution.stdo.selector` to this '
                                'line by hand, since `adopt` resolves within the selector\'s line; and that it '
                                'rewrites each citation of a numbered anchor of its earlier release, which keeps no '
                                'alias.'}),
    'standards/documentation/README.md, Read and use STDO 3.1': (
        'the page is titled "Read and use STDO" and names no cut, where the statement said 3.3 and 3.3.0-rc.7 and '
        'the anchor read-and-use-stdo-33',
        {'semantic_comparison': 'The predecessor page is titled "Read and use STDO 3.1" and routes the native '
                                '3.1.0-rc.3 method. The successor page is titled "Read and use STDO", so its anchor '
                                'changes from `read-and-use-stdo-31` to `read-and-use-stdo`, and routes the native '
                                'method of the exact installed cut, which the release note names; it names no '
                                'version.',
         'successor_locus': 'documentation/README.md, Read and use STDO'}),
    'predecessor cohort: Product archive': (
        'the selection is releases/3.3.0-rc.9/COHORT_INPUTS.json and the archives are named for 3.3.0-rc.9',
        {'semantic_comparison': 'The predecessor ships one archive of five companion Products, '
                                'stdo-products-v3.1.0-rc.3.zip. The successor ships Purpose Context and STDO Skills '
                                'each in its own archive, stdo-purpose-context-v3.3.0-rc.9.zip and '
                                'stdo-skills-v3.3.0-rc.9.zip, whose root is the Product\'s own directory, bound by '
                                'bytes and digest in the cohort record; the other three Products leave the cohort '
                                '([predecessor cohort: companion Product a_c] to [predecessor cohort: companion '
                                'Product axiom_indexer]). The 3.1.0 archive stays published with its own release.',
         'successor_locus': COHORT + ', products and assets'}),
    'predecessor cohort: companion Product purpose_context': (
        'the selection is releases/3.3.0-rc.9/COHORT_INPUTS.json and the archive is named for 3.3.0-rc.9',
        {'semantic_comparison': 'Decision P4 releases Purpose Context with the constitution, separately packaged. '
                                'The successor cohort selects it with commit role source-B and its own archive '
                                'stdo-purpose-context-v3.3.0-rc.9.zip, packaged on the exact installed cut; the '
                                'cohort record binds its commit, Product tree and archive digest. Its dependency on '
                                'the native method is kept ([predecessor cohort: dependency edges]).',
         'successor_locus': COHORT + ', products, purpose_context'}),
    'predecessor cohort: companion Product stdo_skills': (
        'the selection is releases/3.3.0-rc.9/COHORT_INPUTS.json and the archive is named for 3.3.0-rc.9',
        {'semantic_comparison': 'Decision P4 releases STDO Skills with the constitution, separately packaged. The '
                                'successor cohort selects it with commit role source-B and its own archive '
                                'stdo-skills-v3.3.0-rc.9.zip, packaged on the exact installed cut; the cohort record '
                                'binds its commit, Product tree and archive digest. Its dependencies on the native '
                                'method and on Purpose Context are kept ([predecessor cohort: dependency edges]).',
         'successor_locus': COHORT + ', products, stdo_skills'}),
    'predecessor cohort: companion Product a_c': (
        'the selection is releases/3.3.0-rc.9/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: companion Product stdo_representation': (
        'the selection is releases/3.3.0-rc.9/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: companion Product axiom_indexer': (
        'the selection is releases/3.3.0-rc.9/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: dependency edges': (
        'the selection is releases/3.3.0-rc.9/COHORT_INPUTS.json, whose three edges equal 3.3.0-rc.8\'s',
        {'successor_locus': COHORT + ', dependency_edges'}),
    'standards/frames/FRAME_INPUTS.json': (
        FRAME_INPUTS_CHANGE + '; the statement names none of these values; read, and the statement holds', None),
    'standards/README.md, Documents': (
        README_CHANGE + '; the statement names no size; read, and the statement holds', None),
    'standards/SPEC_METHOD.md, Outcome conservation': (
        'the successor extent of this claim holds SPEC_METHOD, Reference binding, whose alias sentence now reads "A '
        'cited heading that is renamed keeps each name it had as an alias" (a heading nothing cites needs no '
        'alias); the statement says the section states T-009\'s new law and changes meaning by design; read, and '
        'the statement holds', None),
    'manager stdo_toolchain': (
        'the statement described the manager of 3.3.0-rc.7 (version 3.3.0rc7, 13 package files) and none of the '
        'T-009 manager changes; read against `git diff be3d42211 <freeze> -- specification_methodology/v2` (since '
        'the rc.8 freeze 28f8917c9: cli.py and product_definition.py, status --verify and --members; '
        'reference_binding.py, the alias, the two citation forms, dead ids and the forms the check missed; '
        'test_getting_started, new, test_reference_binding and test_toolchain); the bootstrap and verify statements hold on this cut (bootstrap/older-* unchanged, '
        'bootstrap/adopt-* updated, repairs/verify-*); the version, the package-file count, the conserved remainder '
        'and the locus are corrected and the T-009 changes added',
        {'edits': [
            ('in the two version lines (3.1.0rc3 to 3.3.0rc7), in what `stdo verify` accepts, and in where',
             'in the two version lines (3.1.0rc3 to 3.3.0rc9), in what `stdo verify` accepts, in the new '
             '`stdo check-references`, in how a `urn:` `$schema` is resolved, in what `stdo status --verify` '
             'prints, and in where'),
            ('Every other behaviour is conserved under the new version.',
             '`stdo check-references` is new (src/stdo_toolchain/reference_binding.py): it reports each breach of '
             'SPEC_METHOD, Reference binding in one Product\'s authored pages, with `--json`, `--cited` and '
             'optional paths, as a predicate that exits 1 on a breach where the definition records the adoption at '
             '`constitution.stdo.adopted` and as a measure that exits 0 otherwise, as PRODUCT_DEFINITION, '
             'Reference check states (bootstrap/adopt-check-references-*). It resolves a heading citation in '
             'either form, a page of the Product by a relative Markdown link with a fragment and a standard of the '
             'method in plain words, which names the standard of the basis, against the cited page\'s headings, each heading\'s aliases '
             '(an anchor element alone on the line after it) and its declared ids, and reports one that resolves '
             'to nothing as a dead citation, as it reports a token shaped like a declared id that no page of the '
             'Product and no standard of the basis declares; `--cited` lists every citation of a heading under any '
             'of its names, or of an id; a predicate whose pages cite the method\'s standards in plain words is '
             'invalid on a store that does not hold the basis; and a design page that declares a superseded status '
             'is a superseded record, in which no exact value or dead citation is reported. A `urn:` `$schema` is the schema\'s '
             'identity: the manager resolves it to the definition schema of the basis the definition binds '
             '(schema_locator) when it validates a definition, composes definitions and plans a cohort update, '
             'and refuses a basis whose schema carries another `$id`; cohort update rewrites a `stdo:` locator '
             'and leaves a `urn:` identity as it is. `stdo status --verify` prints the basis and a summary of its '
             'standards, their count, member-set digest and roots, and `--members` adds each standard\'s path and '
             'digest (definition_status). The tests add test_reference_binding and test_getting_started and tests '
             'in test_cohort_update and test_composition. Every other behaviour is conserved under the new '
             'version.'),
            ('The wheel\'s 13 package files equal the committed source',
             'The wheel\'s 14 package files equal the committed source'),
            ('specification_methodology/v2 at the rc.7 repair source,', 'specification_methodology/v2 at the freeze of this cut,'),
            ('src/stdo_toolchain/cli.py, verify, and product_definition.py, basis_cut; the manager assets of 3.3.0-rc.7',
             'src/stdo_toolchain/cli.py, verify, status and check-references, product_definition.py, basis_cut, '
             'schema_locator and definition_status, and src/stdo_toolchain/reference_binding.py; the manager '
             'assets of 3.3.0-rc.9'),
        ]}),
}
for frame in FRAMES:
    RESTATED[f'frame {frame}: task'] = (
        FRAME_INPUTS_CHANGE + '; this frame\'s task, qualification task and parts are unchanged; read, and the '
        'statement holds', None)
    RESTATED[f'frame {frame}: copied section text'] = (
        FRAME_INPUTS_CHANGE + '; this declaration still copies no section and its routes and binds are unchanged; '
        'read, and the statement holds', None)
    RESTATED[f'frame {frame}: prior qualification'] = (
        README_CHANGE + '; the frame index still records "not qualified in this form" for this frame; read, and the '
        'statement holds', None)

def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for name in ('proposals', 'keys', 'conserved', 'out', 'record'):
        p.add_argument('--' + name, type=Path, required=True)
    args = p.parse_args()
    raw = args.proposals.read_bytes()
    proposals = json.loads(raw)
    keys = {row['key']: row for row in json.loads(args.keys.read_text())}
    conserved = {row['key'] for row in json.loads(args.conserved.read_text())}
    claims = proposals['claims']
    if set(keys) != set(claims) or conserved != set(proposals['conserved_by_rule']['keys']):
        print('refused: the derived claims or the conserved-by-rule set differ from the proposals')
        return 2
    changed = sorted(k for k in keys if keys[k]['successor_fingerprint'] != claims[k]['successor_fingerprint'])
    unread = sorted(set(changed) - set(RESTATED))
    if unread:
        print('refused: successor text changed and not read again:', unread)
        return 2
    judgments, record = {}, []
    for key, proposal in claims.items():
        if 'semantic_comparison' in proposal:
            judgment = {'disposition': proposal['disposition'], 'semantic_comparison': proposal['semantic_comparison'],
                        'successor_locus': proposal['successor_locus']}
        else:
            text = proposal['reason'] + (' Rule: ' + proposal['rule'] + '.' if proposal.get('rule') else '')
            judgment = {'disposition': proposal['disposition'], 'semantic_comparison': text, 'successor_locus': key}
        if key in RESTATED:
            why, new = RESTATED[key]
            before, restating = dict(judgment), bool(new)
            if new:
                new = dict(new)
                for old_text, new_text in new.pop('edits', []):
                    hits = [f for f in ('semantic_comparison', 'successor_locus') if old_text in judgment[f]]
                    if len(hits) != 1 or judgment[hits[0]].count(old_text) != 1:
                        print('refused: an edit does not apply exactly once:', key, old_text[:60])
                        return 2
                    judgment[hits[0]] = judgment[hits[0]].replace(old_text, new_text)
                judgment.update(new)
            record.append({'key': key, 'disposition': judgment['disposition'],
                           'successor_fingerprint_changed': key in changed,
                           'read_again': why, 'outcome': 'restated' if restating else 'kept: the statement holds',
                           'before': before if restating else None, 'after': dict(judgment) if restating else None})
        judgment['standing'] = STANDING
        judgments[key] = judgment
    args.out.write_text(json.dumps(judgments, indent=1, ensure_ascii=False) + '\n')
    counts = {}
    for j in judgments.values():
        counts[j['disposition']] = counts.get(j['disposition'], 0) + 1
    value = {'kind': 'stdo.rc9-rekeyed-proposals/1', 'standing': STANDING,
             'proposals': {'path': str(args.proposals), 'sha256': sha(raw)},
             'derived_on': {'keys': str(args.keys), 'keys_sha256': sha(args.keys.read_bytes()),
                            'conserved': str(args.conserved), 'conserved_sha256': sha(args.conserved.read_bytes())},
             'claims': len(judgments), 'conserved_by_rule': len(conserved), 'counts': counts,
             'successor_fingerprint_changed': changed, 'read_again': record,
             'judgments': {'path': str(args.out), 'sha256': sha(args.out.read_bytes())}}
    args.record.write_text(json.dumps(value, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({'claims': len(judgments), 'counts': counts, 'fingerprint_changed': len(changed),
                      'read_again': len(record), 'restated': sum(1 for r in record if r['after']),
                      'judgments_sha256': value['judgments']['sha256']}))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
