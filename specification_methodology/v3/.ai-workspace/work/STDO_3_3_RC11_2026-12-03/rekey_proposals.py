#!/usr/bin/env python3
"""Rekey the T-009 close-up proposals into the judgments the cut's derivation reads, on the cut's exact tree.

usage: rekey_proposals.py --proposals PROPOSALS.json --keys KEYS.json --conserved CONSERVED.json
                          --out JUDGMENTS.json --record RESTATED.json

PROPOSALS.json is T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json: 746 claims, 382 conserved by rule and
364 proposed, each stated where its `earlier` field says, the last of them on 7e5f31297. KEYS.json and CONSERVED.json
are the keyed derivation's --keys-out and --conserved-out over the cut's exact payload (step7b/derive_dispositions.py
with the step 7d options and the rc.11 selection). The tool refuses unless the derived keys equal the proposed keys
and the conserved-by-rule keys equal the proposal's.

Each judgment is {disposition, semantic_comparison, successor_locus}, the fields the derivation reads. A proposal
that states them is carried with its words. A proposal that states a `reason` (and a `rule`) carries the reason as
its semantic comparison, the rule appended, and its claim key as its successor locus.

A proposal whose successor fingerprint differs on this tree, or whose statement names a fact of the 3.3.0-rc.7
candidate or a version the payload no longer states, or the manager's (whose fingerprint in --list mode never sees
the manager), was read again against this tree. rc.11 (from rc.10's tool, the same mechanism): the close-up record
was brought to the source before the cut (7e5f31297) claim by claim, so on this tree only the version lines of the
cut (the plugin's two manifests and the release note's title), the note's Corrected method claim, whose successor
sources the title section's lines join by the difference's alignment, and the seven predecessor-cohort claims, read
against the rc.11 selection, differ; the frame, manifest, README and SPEC_METHOD claims that rc.10's table read again
now carry fingerprints current on this tree and statements that hold, and leave the table. New Project, Using STDO,
the documentation page and the manager are restated for this cut's facts. The recut of rc.11 after the first run
stopped at the plugin reader (149d034eb to 5a9a1d8ac): the reader reads a heading's alias line, anchor elements with
text after them and a `<` line that continues a paragraph, and refuses a lone tag wherever it stands; Coordinated
Handoff's Compact Source Acquisition states each form it reads and refuses; those two claims are read again and
restated, and the note's Corrected method claim names the plugin bullet and the Size table's recount. RESTATED
The second recut, after the cut on 3272432be stopped at install check 1 (35042a612 to the freeze): the Reference
check reads a locator field of the Product Definition as a citation of its page, tells a declared page that is gone
from one not yet written, and gives the plain form for a link to a standard from the method's own tree; retarget
moves a declared or located page with its fields; adopt and cohort update write the identity of the target's
definition schema; Getting Started stops first at the interpreter. Getting Started's Get Ready To Work and New
Project, PRODUCT_DEFINITION's Bounded-context semantic resolution (whose successor sources hold the Reference check),
the manager and the note's Corrected method are read again for it. RESTATED
below holds each one: its new statement, or None where the statement holds and only a note is added. Its disposition
is unchanged. Every judgment stays proposed by the build and awaits the Product owner's acceptance; nothing here
accepts one.
"""
import argparse
import hashlib
import json
from pathlib import Path

STANDING = 'proposed by the build; awaiting Product-owner acceptance; nothing here is accepted'

COHORT = 'releases/3.3.0-rc.11/COHORT_INPUTS.json'
REMOVED = ('The ticket keeps this Product separately available, pinned to v3.1.0 or re-pointed by its owner, and '
           'outside the 3.3 cohort. The 3.3.0-rc.11 cohort does not list it.')
RESTATED = {
    'plugins/spec/.claude-plugin/plugin.json': (
        'the version the plugin declares is 3.3.0-rc.11 at this cut',
        {'semantic_comparison': 'The declared plugin version 3.1.0-rc.3 is replaced by 3.3.0-rc.11. Every other '
                                'field is byte-identical.'}),
    'plugins/spec/.codex-plugin/plugin.json': (
        'the version the plugin declares is 3.3.0-rc.11 at this cut',
        {'semantic_comparison': 'The declared plugin version 3.1.0-rc.3 is replaced by 3.3.0-rc.11. Every other '
                                'field is byte-identical.'}),
    'release/release-note.md, STDO 3.1.0-rc.3': (
        'the note is titled for this candidate, declares its kind on the line after its title, and its opening names '
        'no tag, commit or manifest digest',
        {'semantic_comparison': 'The predecessor note is titled STDO 3.1.0-rc.3 and identifies that corrective cut '
                                'of public line STDO 3.1.0 by its tag, its logical cut and its native predecessor '
                                'RC2 `21a9d4b93`. The successor note is titled STDO 3.3.0-rc.11, the version of its '
                                'cut, declares `Kind: release note`, the standing the reference check reads as the '
                                'release\'s record, and says that it belongs to public line STDO 3.3.0 and that the '
                                'release record of the cut names its tag, commit and manifest digest and each asset '
                                'with its digest; it names the exact native predecessor cut '
                                '`specification_methodology/v3.1.0-rc.3` (`b2e21ad0a`) and the selector '
                                '`specification_methodology/v3.1.0` that names it.',
         'successor_locus': 'release-note.md, STDO 3.3.0-rc.11'}),
    'release/release-note.md, Corrected method': (
        'the Size table is measured on this cut\'s payload (323,090 words in 80 files; standards/ 292,441 in 67; '
        'frames 8,903 in 15); the second recut changes the note\'s paragraph on `$schema` (adopt and cohort update '
        'write the identity of the schema the target ships) and its sentence on `--cited`, which names a page\'s '
        'locating fields and `stdo retarget`; the repairs since 3.3.0-rc.10 (REPAIR11 Parts A and B and the cut job\'s repairs) are '
        'read in this claim\'s after_close_up note; the reader repair of the recut adds one bullet to Changes to the '
        'plugin, which says what the plugin\'s reader reads and refuses and cites Coordinated Handoff, Compact Source '
        'Acquisition, and changes the whole-payload count; the title section\'s lines are among its successor sources by the '
        'difference\'s alignment after the line that declares the note\'s kind, and the title now names 3.3.0-rc.11; '
        'the statement names the sections through Size and the changes to the plugin among them, and none of these '
        'details, so it holds',
        None),
    'plugins/spec/scripts/read_basis.py': (
        'the reader of the recut reads anchor elements with text after them, and a `<` line that continues a '
        'paragraph, as paragraph text, and refuses a lone tag wherever it stands, where the statement said every '
        'refusal other than the alias line was unchanged',
        {'semantic_comparison': 'The predecessor reader returns the section whose heading text equals the requested '
                                'words, lists a member\'s headings and refuses an HTML block, refusing every line '
                                'that opens with `<` after a quote or list prefix. The successor reader also returns, '
                                'for heading words that no heading holds, the section of the heading whose alias, an '
                                'anchor element alone on the line directly after it, carries the anchor of those '
                                'words by the anchor rule of the method\'s link and frame tools; it reads such an '
                                'alias line as part of the heading\'s section instead of refusing it as an HTML '
                                'block. Of the other lines that open with `<`, it reads anchor elements with text '
                                'after them on the line, such as a lead-in\'s id, and a line that continues a '
                                'paragraph, such as a wrapped code span: the line before it is a paragraph\'s line '
                                'and it adds no list marker and no quote marker the paragraph lacks; such a line is '
                                'not read where it opens an HTML block of the kinds that interrupt a paragraph or '
                                'is one tag alone. Every other such line still refuses: one that opens a paragraph, '
                                'one complete tag alone on its line wherever it stands, and anchor elements alone '
                                'on any line but the alias line. CommonMark opens no HTML block at a line read in '
                                'these forms. One matching section is required as before. Verification of the '
                                'basis and every other refusal are unchanged.'}),
    'plugins/spec/references/COORDINATED_HANDOFF.md, Compact Source Acquisition': (
        'the section of the recut states the three forms of a line that opens with `<` that the reader reads and '
        'each that refuses, where the statement said what the section prohibits is unchanged',
        {'semantic_comparison': 'The predecessor says the compact source reader calls the existing manager\'s '
                                'read-only `status --verify` and `resolve`. The successor writes the first call as '
                                '`status --definition <exact-definition> --verify`, the form the manager accepts, '
                                'since `status` requires `--definition` and the reader passes it. "Begin with the '
                                'packet section above" now names that section, REFERENCE_FRAME, The activation '
                                'packet, which the page names as the packet\'s owner. Where the predecessor says '
                                'that unsupported HTML structures refuse the entire projection, the successor names '
                                'the lines that open with `<` the reader reads: anchor elements alone on the line '
                                'directly after a heading, its alias; anchor elements with text after them; and a '
                                'line that continues a paragraph, one that adds no list or quote marker the '
                                'paragraph lacks, unless it opens an HTML block that interrupts a paragraph or is '
                                'one tag alone. Every other such line refuses: one that opens a paragraph, such as '
                                'an autolink after a blank line, one tag alone wherever it stands, and anchor '
                                'elements alone anywhere but directly after a heading; so do the containers, setext '
                                'headings and unfinished comments and fences the predecessor names. The reader\'s '
                                'change is stated at its own claim '
                                '([plugins/spec/scripts/read_basis.py]); its calls and what the section requires and '
                                'permits are unchanged; its other changes are those the claim\'s after_close_up note '
                                'reads: the method\'s standards cited in plain words and the helper\'s interpreter '
                                'named by Getting Started, Prerequisites.'}),
    'plugins/spec/references/GETTING_STARTED.md, New Project': (
        'the recipe names no version: it takes the release from STDO_VERSION, read from the plugin manifest that '
        'holds the guide, where the statement said that version and asset names move to 3.3.0-rc.7; what its '
        'after_close_up note adds is stated: the interpreter of Prerequisites, `"$STDO_PYTHON"`, and the CPython tag '
        'the runtime\'s and constraints\' names carry; the pairing without strict; STDO_PRODUCT_DIR; the entry page; '
        'the basis step; the two ways to cite a place, the alias of a renamed heading and `stdo retarget`; the place '
        'of a third-party version; the status summary; the Product page copied with the definition and the frame '
        'basis; and the names record the closing block writes before the reference check; the second recut\'s guards '
        'stop first at the interpreter, with a message that names it and where to get it',
        {'semantic_comparison': 'The predecessor bootstrap acquires six Products through one Product archive, '
                                'installs host bindings from it, and copies the templates with their installed '
                                'read-only mode. The successor release ships seven assets; the recipe takes the '
                                'release from one variable, `STDO_VERSION`, read from the `version` of the plugin '
                                'manifest that holds the guide, which the release note\'s title also names, and '
                                'derives the tag, the asset names and the directories from it; it runs every Python '
                                'step with `"$STDO_PYTHON"`, the CPython that Getting Started, Prerequisites says how '
                                'to get and whose version the release note\'s Distribution names, and first checks '
                                'that it is set, stopping with a message that names that CPython and where to get '
                                'it; the runtime\'s and the constraints\' names carry that CPython\'s tag, '
                                'which the recipe derives from it; it downloads and verifies all seven assets, '
                                'extracts the Purpose Context and STDO Skills archives side by side under the '
                                'Products root, says that the cohort record binds each companion archive by bytes '
                                'and digest and that the public manifest is the one in the extracted '
                                '`purpose_context/`, where the predecessor named public manifests in every '
                                'extracted Product directory, follows the Skills installation guide before host '
                                'installation, and names `standards/README.md` as the installed cut\'s entry page '
                                'and how to resolve it. It sets the Product\'s source project directory, '
                                '`STDO_PRODUCT_DIR`, and works from it; in one transaction it copies the Product '
                                'Definition, Product page and Project Reference-Frame Basis templates, the Product '
                                'page because the definition\'s bounded context cites its Product Terms heading, '
                                'owner-writable (installed mode with 0200 added) while still refusing to overwrite an '
                                'existing setup file, and pairs sources and targets after checking that they are '
                                'even, without `zip(..., strict=True)`, which the system Python 3.9 lacks. A stated '
                                'step binds the basis in the copied definition: the cut, its manifest digest and the '
                                'version line\'s selector `stdo://channels/<version>`, for a candidate and a release '
                                'alike. The successor says that every other page is written from the first by '
                                'SPEC_METHOD, Citing and checking, which gives the two ways to cite a place, a page '
                                'of the Product by a relative Markdown link and a standard of the method in plain '
                                'words, the member\'s name and the heading\'s words as written, and an element by its '
                                'id; that a renamed heading keeps its earlier anchor as an alias on the line directly '
                                'after it and `stdo retarget` rewrites the citers of a moved or renamed page; that a '
                                'third-party version lives in a package manifest or a page `what.dependencies` '
                                'locates; and that the definition template records the Product\'s adoption of the '
                                'rule in `constitution.stdo.adopted`, so the reference check fails a breach from the '
                                'first page. Its closing block says that `status --verify` prints a summary and '
                                '`--members` each standard, its `stdo bootstrap` writes the bootstrap block of the '
                                'basis the new Product pins, this cut\'s setup templates with the new entrypoint item '
                                '([manager stdo_toolchain]), and it writes the names record with `stdo record-names '
                                '--write` before `stdo check-references`, the two commands a Product runs again after '
                                'editing pages.'}),
    'plugins/spec/references/GETTING_STARTED.md, Using STDO': (
        'the guide names no cut: it belongs to the exact native cut that ships it, which the release note names, '
        'where the statement said the cut moves to 3.3.0-rc.7; what its after_close_up note adds (the selector edit '
        'for a move from another line, the rewrite of numbered-anchor citations to the heading map\'s headings, New '
        'Project named where a direction word pointed, the names record after editing pages and the release note\'s '
        'order of the move) is stated',
        {'semantic_comparison': 'The predecessor guide belongs to the exact native 3.1.0-rc.3 cut. The successor '
                                'guide belongs to the exact native cut that ships it, which the release note names, '
                                'and names no version. Its statement that it includes the separate Skills and '
                                'Purpose Context setup is kept, and both Products ship with this cut ([predecessor '
                                'cohort: companion Product purpose_context], [predecessor cohort: companion Product '
                                'stdo_skills]). The successor adds that an existing Product moving its basis to '
                                'this release is measured by `stdo check-references`, repairs its pages under its '
                                'own work item and then records its adoption of SPEC_METHOD, Reference binding, '
                                'cited in plain words, in its Product Definition, at `constitution.stdo.adopted`, and '
                                'from then on, after editing pages, runs `stdo record-names --write`, then `stdo '
                                'check-references`; that from another version line it first sets '
                                '`constitution.stdo.selector` to this line by hand, since `adopt` resolves within the '
                                'selector\'s line; that it rewrites each citation of a numbered anchor of its earlier '
                                'release, which keeps no alias, to the heading the heading map gives; and that the '
                                'release note\'s Moving an existing Product gives the order of that work.'}),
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
        'the selection is releases/3.3.0-rc.11/COHORT_INPUTS.json and the archives are named for 3.3.0-rc.11',
        {'semantic_comparison': 'The predecessor ships one archive of five companion Products, '
                                'stdo-products-v3.1.0-rc.3.zip. The successor ships Purpose Context and STDO Skills '
                                'each in its own archive, stdo-purpose-context-v3.3.0-rc.11.zip and '
                                'stdo-skills-v3.3.0-rc.11.zip, whose root is the Product\'s own directory, bound by '
                                'bytes and digest in the cohort record; the other three Products leave the cohort '
                                '([predecessor cohort: companion Product a_c] to [predecessor cohort: companion '
                                'Product axiom_indexer]). The 3.1.0 archive stays published with its own release.',
         'successor_locus': COHORT + ', products and assets'}),
    'predecessor cohort: companion Product purpose_context': (
        'the selection is releases/3.3.0-rc.11/COHORT_INPUTS.json and the archive is named for 3.3.0-rc.11',
        {'semantic_comparison': 'Decision P4 releases Purpose Context with the constitution, separately packaged. '
                                'The successor cohort selects it with commit role source-B and its own archive '
                                'stdo-purpose-context-v3.3.0-rc.11.zip, packaged on the exact installed cut; the '
                                'cohort record binds its commit, Product tree and archive digest. Its dependency on '
                                'the native method is kept ([predecessor cohort: dependency edges]).',
         'successor_locus': COHORT + ', products, purpose_context'}),
    'predecessor cohort: companion Product stdo_skills': (
        'the selection is releases/3.3.0-rc.11/COHORT_INPUTS.json and the archive is named for 3.3.0-rc.11',
        {'semantic_comparison': 'Decision P4 releases STDO Skills with the constitution, separately packaged. The '
                                'successor cohort selects it with commit role source-B and its own archive '
                                'stdo-skills-v3.3.0-rc.11.zip, packaged on the exact installed cut; the cohort record '
                                'binds its commit, Product tree and archive digest. Its dependencies on the native '
                                'method and on Purpose Context are kept ([predecessor cohort: dependency edges]).',
         'successor_locus': COHORT + ', products, stdo_skills'}),
    'predecessor cohort: companion Product a_c': (
        'the selection is releases/3.3.0-rc.11/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: companion Product stdo_representation': (
        'the selection is releases/3.3.0-rc.11/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: companion Product axiom_indexer': (
        'the selection is releases/3.3.0-rc.11/COHORT_INPUTS.json',
        {'semantic_comparison': REMOVED, 'successor_locus': COHORT}),
    'predecessor cohort: dependency edges': (
        'the selection is releases/3.3.0-rc.11/COHORT_INPUTS.json, whose three edges equal 3.3.0-rc.10\'s',
        {'successor_locus': COHORT + ', dependency_edges'}),
    'plugins/spec/references/GETTING_STARTED.md, Get Ready To Work': (
        'the second recut guards Prerequisites\' block: where no interpreter of the version named is on the path, it '
        'stops first with a message naming it and where to get it, which the statement did not say',
        {'edits': [
            ('and to set `STDO_PYTHON` to it and check its version.',
             'and to set `STDO_PYTHON` to it and check its version; where no such interpreter is on the path, the '
             'block stops before anything else runs, with a message that names the interpreter and where to get '
             'it.'),
        ]}),
    'standards/PRODUCT_DEFINITION.md, Bounded-context semantic resolution': (
        'the second recut\'s repairs lie in PRODUCT_DEFINITION, Reference check, within the same class (the rule text '
        'it states by design): a field of the Product Definition that locates a page cites it and `--cited` lists '
        'it; a declared page the names record lists and the disk no longer holds is reported as gone, not as not yet '
        'written; `stdo retarget` moves a page the definition declares or locates with the fields that name it; a '
        'link to a standard of the method written from the method\'s own tree is told the plain form; a section '
        'number is given the heading its words name where they wrap onto the next line, and the member that ends '
        'the line before; read, and the statement holds',
        None),
    'manager stdo_toolchain': (
        'the statement described the manager of 3.3.0-rc.7 (version 3.3.0rc7, 13 package files) and none of the '
        'T-009 manager changes; read against `git diff be3d42211 <freeze> -- specification_methodology/v2` (since '
        'the rc.10 freeze 2aba88c3a: cli.py, the commands `record-names` and `retarget`, `verify`\'s summary and '
        '`--manifest`, and the help\'s note on citing; reference_binding.py, the names record and the forms the check '
        'now reads; retarget.py, new; the tests in test_reference_binding and test_getting_started, and the fixture '
        'store the calculus and traversal tests build from the v2.4.3-rc.3 tag, installed_rc3.py); the bootstrap and '
        'verify statements hold on this cut (bootstrap/older-* unchanged, bootstrap/adopt-* updated, '
        'repairs/verify-*); the version, the package-file count, the conserved remainder and the locus are corrected '
        'and the T-009 changes added; the second recut (to the freeze of this cut): retarget moves a page the '
        'definition declares or locates with the fields that name it, and adopt and cohort update write the identity '
        'of the definition schema the target ships, so the cohort-update sentence is restated',
        {'edits': [
            ('in the two version lines (3.1.0rc3 to 3.3.0rc7), in what `stdo verify` accepts, and in where',
             'in the two version lines (3.1.0rc3 to 3.3.0rc11), in what `stdo verify` accepts and prints, in the new '
             '`stdo check-references`, `stdo record-names` and `stdo retarget`, in how a `urn:` `$schema` is '
             'resolved, in what `stdo status --verify` prints, in its help, and in where'),
            ('Every other behaviour is conserved under the new version.',
             '`stdo check-references` is new (src/stdo_toolchain/reference_binding.py): it reports each breach of '
             'SPEC_METHOD, Reference binding in one Product\'s authored pages, with `--json`, `--cited` and '
             'optional paths, as a predicate that exits 1 on a breach where the definition records the adoption at '
             '`constitution.stdo.adopted` and as a measure that exits 0 otherwise, as PRODUCT_DEFINITION, '
             'Reference check states (bootstrap/adopt-check-references-*). It resolves a heading citation in '
             'either form, a page of the Product by a relative Markdown link with a fragment and a standard of the '
             'method in plain words, which names the standard of the basis and binds the longest heading its words '
             'carry, against the cited page\'s headings, each heading\'s aliases (an anchor element alone on the '
             'line directly after it) and its declared ids, and reports one that resolves to nothing as a dead '
             'citation, as it reports a link to a page that does not exist, a token shaped like a declared id '
             'that no page of the Product and no standard of the basis declares, and a standard\'s name in small or mixed '
             'letters, with its underscore, before a heading\'s words; where a cited heading moved it says where it is now, and its '
             'messages name the basis\'s heading map where the basis ships one. It reports a direction word that '
             'points at a place, a lettered step, a lettered label that "of" places by a page, section or member, '
             'a thing named by its place in a declared list, an ordinal and exact release versions, and reads a '
             'code span or fenced block as holding no position, while a heading, anchor, alias, id or row inside a '
             'fenced block, a code span or an HTML comment declares nothing. An anchor line after the alias line '
             'and an id that is a heading\'s anchor make the report invalid. `--cited` lists every citation of a '
             'page, a heading under any of its names, or an id, and on an invalid page names why, says the listing '
             'is incomplete and exits 2; a predicate whose pages cite the method\'s standards in plain words is '
             'invalid on a store that does not hold the basis; a design page that declares a superseded status is '
             'a superseded record, in which no exact value or dead citation is reported; a licence its package '
             'manifest declares is third-party text, and the one page that declares `Kind: release note` is the '
             'release\'s record. Under a predicate the check requires the names record current: `stdo record-names '
             '--definition <definition> --write` writes it beside the definition from the headings, aliases and ids '
             'of the Product\'s pages and the names of the basis\'s standards its plain citations bind; a name the '
             'record lists that no page holds any more is reported until an alias restores it or `--drop` names it, '
             'and the check names that command where the record is missing or stale. `stdo retarget --definition '
             '<definition> OLD [NEW] [--write]` (src/stdo_toolchain/retarget.py) rewrites every citation the check '
             'reads of a moved page, heading or id, a moved page\'s own relative links included, moves a page the '
             'definition declares or locates with the fields that name it, and lists what it '
             'could not change. A `urn:` `$schema` is the schema\'s identity: the manager resolves it to the '
             'definition schema of the basis the definition binds (schema_locator) when it validates a definition, '
             'composes definitions and plans a cohort update, and refuses a basis whose schema carries another '
             '`$id`; `stdo adopt` and cohort update replace a `stdo:` locator with the `urn:` identity of the '
             'definition schema the target ships, where it has one, and leave a `urn:` identity as it is. `stdo status '
             '--verify` prints the basis and a summary of its standards, their count, member-set digest and roots, '
             'and `--members` adds each standard\'s path and digest (definition_status); `stdo verify` prints the '
             'cut\'s identity, validity and standards summary, and `--manifest` the whole installed manifest. The '
             'help names the installed cut\'s entry page and its guide, and the commands a Product runs before a '
             'rename and after editing pages. The tests add test_reference_binding and test_getting_started and '
             'tests in test_cohort_update and test_composition, and the calculus and traversal tests read a fixture '
             'store built from the v2.4.3-rc.3 tag (installed_rc3.py). Every other behaviour is conserved under '
             'the new version.'),
            ('The wheel\'s 13 package files equal the committed source',
             'The wheel\'s 15 package files equal the committed source'),
            ('specification_methodology/v2 at the rc.7 repair source,', 'specification_methodology/v2 at the freeze of this cut,'),
            ('src/stdo_toolchain/cli.py, verify, and product_definition.py, basis_cut; the manager assets of 3.3.0-rc.7',
             'src/stdo_toolchain/cli.py, verify, status, check-references, record-names and retarget, '
             'product_definition.py, basis_cut, schema_locator and definition_status, src/stdo_toolchain/'
             'reference_binding.py and src/stdo_toolchain/retarget.py; the manager assets of 3.3.0-rc.11'),
        ]}),
}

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
    value = {'kind': 'stdo.rc11-rekeyed-proposals/1', 'standing': STANDING,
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
