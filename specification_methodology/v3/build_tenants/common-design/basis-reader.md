# Basis reader design

- Status: active
- Implements: CS-09 of the [coordinated skills requirements](../../specification/requirements/COORDINATED_SKILLS.md), source reading of a verified basis, and the owning-section rule of [ACTIVATION, Acquisition](../common/standards/ACTIVATION.md#acquisition).
- Derives from: ticket T-009, and the helper the [coordinated skills design](COORDINATED_SKILLS.md#qualification-and-distribution) lists.
- Supersedes: none
- Superseded by: none

The `spec` plugin's basis reader, [`read_basis.py`](../common/plugins/spec/scripts/read_basis.py), returns named sections, a heading list or a delivery context on the verified basis, or a refusal. It reads Markdown with a closed subset of CommonMark and Python's standard library alone, since the plugin runs where no parser is installed. This page declares its calculus as the [reference tooling design](reference-tooling.md) does: closed carrier sets, each operation as a total function, the laws and their tests. Code units are named `read_basis.function`. The tests are the class `PluginReader` and `HeadingAliases.test_the_plugin_reader_reads_a_member_with_an_alias_by_either_name` in the manager's [`test_reference_binding`](../../../v2/tests/test_reference_binding.py).

## Operational assumptions

- The caller names the manager, the store and the Product Definition; the reader selects none. It reads files and calls `stdo status --verify` and `stdo resolve`, and writes nothing.
- A page is read as UTF-8, its lines split at LF, CRLF or CR, each line's ending kept. Structural white space is a space or a tab.
- Its anchor of heading words follows the reference check's rule (`reference_binding._anchor_slug`) over the domain the [anchor law](#laws) states.

## Carrier sets

Reader state, carried from line to line: inside a fenced block or not, with its opening run; inside an HTML comment or not; whether the line before opened or continued a paragraph, and that paragraph's quote depth.

Line kinds. A line's visible text is the line with its HTML comment text removed; a comment may open only at column zero, and a line any comment covers is a commented line. Container markers are the quote marker `>` and a list marker, stripped from the visible text before the later tests. `read_basis.headings` gives each line exactly one kind, the first in this order that it meets; the end of the text closes the run.

| Kind | Test | Disposition |
|---|---|---|
| fenced line | inside a fence: a closing run of the opening character, at least as long, after at most three spaces, then spaces or tabs, closes it; any other line | code, no heading |
| comment out of place | an HTML comment opener that does not open the line, or a second opener on it | refused, `unsupported_comment_placement` |
| fence opener | a run of three or more backticks or tildes after the container markers | opens a fence at column zero; refused on a commented line (`unsupported_fence_comment`), inside a container or indented (`unsupported_container_fence`), and for a backtick run whose info holds a backtick (`unsupported_fence_info`) |
| heading out of place | an ATX marker after container markers or indentation | refused, `unsupported_container_heading` |
| alias line | directly after a heading, anchor elements alone, not commented | the heading's alias, no heading |
| `<` line | the visible text after container markers opens with `<` | read as text only where it is anchor elements with text after them, or continues a paragraph and opens no HTML block that interrupts one; refused, `unsupported_markdown_html_block`, where it is anchor elements alone, one lone tag, or anything else |
| commented heading | a commented line that is an ATX heading | refused, `unsupported_heading_comment` |
| setext underline | `=` or `-` alone after a line that is not blank | refused, `unsupported_setext_heading` |
| heading | an ATX marker of one to six `#` at column zero, then a space, a tab or the end | a heading: its line, level and words, a closing run of `#` dropped |
| text | any other line | text; it opens or continues a paragraph unless it is blank, commented, indented code, a thematic break or a list marker alone |
| end of text | an open fence or an open comment | refused, `unterminated_markdown_structure` |

Outcomes: `checked`, with the verified identities and, for `read`, the sections or the headings, exit 0; `refused`, with one reason, exit 1; `incomplete`, the manager's timeout, exit 2.

Refusal reasons of the verification, in the order `read_basis.verified` and `run` test them: `timeout_must_be_positive`, `immutable_basis_required`, `invalid_manifest_digest`, `manager_failed:<command>:exit=<code>`, `manager_response_not_object`, `duplicate_json_key`, `basis_verification_mismatch`, `manifest_route_mismatch`, `manifest_digest_mismatch`, `definition_changed`, `invalid_member_route`, `unsupported_standards_root`, `invalid_member_inventory`, `member_missing_or_ambiguous`, `member_route_mismatch`, `member_digest_mismatch`, `member_changed`; and of the projection, the line kinds' reasons and `section_missing_or_ambiguous:<words>`. An `OSError`, `ValueError`, `KeyError` or `TypeError` is refused with its text.

## Operations

| Operation | Signature | Totality obligation | Code | Test |
|---|---|---|---|---|
| headings | page text → each heading's line, level and words; or one refusal reason | every line takes exactly one kind of the table; the run ends refused or with the list | `read_basis.headings`, `physical_lines` | `PluginReader` |
| anchor | heading words → anchor | every string has one anchor | `read_basis.anchor` | `PluginReader.test_the_reader_gives_heading_words_the_anchor_the_check_gives_them` |
| sections | page text, requested words → one section per request: its heading, first and last line, digest and text; or a refusal | each request names exactly one heading, by its words or else by an alias that holds the anchor of the words, or the run is refused; a section runs from its heading to the next heading of its level or a shallower one, or to the end | `read_basis.sections` | `HeadingAliases.test_the_plugin_reader_reads_a_member_with_an_alias_by_either_name`, `PluginReader.test_an_id_at_a_paragraph_opening_is_resolved_by_the_check_in_the_section_the_reader_reads` |
| check | manager, store, definition → the verified identities; or a refusal | the manager's verification, the manifest's route and digest and the definition's bytes are each compared before anything is returned | `read_basis.verified`, `run` | `PluginReader.test_the_reader_reads_a_section_of_a_verified_basis_through_the_manager` |
| read | check's inputs, member route, words or the heading list → sections or headings of the verified member; or a refusal | as check, and the member's route, inventory entry, resolved path and digest before the text is parsed, and its bytes again after | `read_basis.run`, `main` | `PluginReader.test_the_reader_reads_a_section_of_a_verified_basis_through_the_manager` |
| frame | check inputs, one delivery role, optional experiment, retained identity and section budget → verified projection or refusal | resolve a unique catalogue entry, validate the page and named sections and compare their declared and actual sizes and digests | `read_basis.frame` | `test_delivery_contexts.py` |

## Laws

The [delivery contexts](COORDINATED_SKILLS.md#host-and-context-binding)
extend the reader through composition of existing operations. The
catalogue is the verified `standards/frames/FRAME_INPUTS.json`. Resolve
`sdlc-` plus the requested role to exactly one entry. Retain its task,
page identity, read-first section identities and the conditional cycle.
Bind a reusable role digest to the definition path and bytes, installed
Method, catalogue and declaration. Reuse is valid only for an actor
holding those ordinary sections after rechecking the project selection,
assignment and evidence. An extension adds only the cycle. The digest
cannot attest that the caller retained the input or still has authority.

Reject an unknown role, mismatched retained identity, absent owner,
ambiguous section, inconsistent size or digest, input drift, or excess
before returning any section. The budget counts returned UTF-8 section
bytes. Return the full declaration and common lines at first use. Validate the
adoption cost, deliver shared lines once when retained by digest and
withhold all bodies on frame budget overflow. Count these and the
requested sections in the delivered frame cost. The caller accounts
separately for the rest of the request, including metadata, transport,
history and evidence.

- **Every line has one kind.** `headings` gives each line exactly one kind of the table and returns headings only for a page every line of which it placed. A page it cannot place is refused with the reason of the first line it could not place. Tests: `PluginReader.test_the_reader_refuses_an_html_block_of_a_kind_that_interrupts_a_paragraph`, `PluginReader.test_the_reader_refuses_a_div_block`, `PluginReader.test_the_reader_refuses_a_lone_tag_line_wherever_it_stands`, `PluginReader.test_the_reader_refuses_a_lone_tag_that_opens_a_list_item_or_a_quote_and_would_hide_a_heading`, `PluginReader.test_the_reader_refuses_a_line_opening_with_an_angle_bracket_after_a_list_or_quote_marker_it_adds`, `PluginReader.test_the_reader_refuses_script_that_continues_a_paragraph`, `PluginReader.test_the_reader_refuses_an_anchor_line_alone_anywhere_but_directly_after_a_heading`, `PluginReader.test_the_reader_refuses_an_autolink_that_opens_a_paragraph`, `PluginReader.test_the_reader_reads_anchor_elements_that_open_a_line_with_text_after_them`, `PluginReader.test_the_reader_reads_a_line_opening_with_an_angle_bracket_that_continues_a_paragraph`.
- **Refusal over a guess.** Where CommonMark could hide a heading or make one the subset does not read, in an HTML block, a container, an indented line, a comment or a setext underline, the reader refuses; it never returns a heading CommonMark would not give. The tests of the law that every line has one kind hold it case by case; no test proves it over every page.
- **Every shipped page is read as the check reads it.** The reader accepts every Markdown page under the payload's `standards/`, the only members it may read, and finds on each the headings, by line and words, that the reference check's parser finds. Tests: `PluginReader.test_the_reader_reads_every_standard_and_frame_the_payload_ships`, `PluginReader.test_the_reader_and_the_check_find_the_same_headings_in_every_shipped_page`. The guard holds for the pages the payload ships; a page outside them is held only by the law of refusal over a guess.
- **One anchor for heading words.** The reader reads only the headings of the pages the payload ships, and for every such heading its anchor of the heading's words equals the reference check's; the shipped-page guard compares the two for every heading of every such page. A request matches heading words exactly first, so the anchor decides only a request by words no heading holds, read as an alias. For words in the forms [D6](#differences-between-design-and-code) lists, which no shipped heading holds, the reader's anchor may differ from the check's, and the result is stated: a request by such words finds no heading by its alias and is refused, unless another heading's alias equals the reader's anchor of them, when that heading's section is returned. Tests: `PluginReader.test_the_reader_and_the_check_find_the_same_headings_in_every_shipped_page`, `PluginReader.test_the_reader_gives_heading_words_the_anchor_the_check_gives_them`.
- **One section or a refusal.** A request returns exactly one section, or the run is refused; two headings with the requested words are refused, never chosen between. Tests: `HeadingAliases.test_the_plugin_reader_reads_a_member_with_an_alias_by_either_name`, `PluginReader.test_the_reader_refuses_words_two_headings_hold`.
- **Verified before read.** No section or heading is returned unless the manager verifies the definition's immutable basis and its manifest digest, and the member's digest equals its inventory entry; a definition or member that changes while it is read is refused. Tests: `PluginReader.test_the_reader_reads_a_section_of_a_verified_basis_through_the_manager`.

## Differences between design and code

Class A: the code conforms, and only the design was missing. Class B: a small change, with its size. Class C: larger, or the owner's.

| Id | Difference | Class |
|---|---|---|
| D1 | The line kinds, their order and the refusal reasons are as the code tests them. The heading pattern admits up to three spaces before the marker, but an indented marker is refused first as a heading out of place, so only column zero is read. | A |
| D2 | The guard tests read every page under the payload's `standards/`, frames included; the reader reads no other member. | A |
| D3 | The reader's anchor differed from the check's for words holding an inline link, an image, an autolink or an entity, and for letters not in NFC; no heading the payload ships was affected. Four lines in `read_basis.anchor` and two imports, one test of those forms, and the anchors compared in the shipped-page guard, built in the increment that wrote this page. | B, built |
| D4 | A page that opens with YAML front matter is refused by the reader as a setext underline; the check reads front matter as no Markdown. No shipped page holds any. | A |
| D5 | The law of refusal over a guess is held case by case; a property test that generates pages would need a CommonMark parser beside the reader's tests, more than a few lines. | C |
| D6 | Words holding emphasis by `_`, a backslash escape, a reference link or a code span that holds a tag still anchor otherwise than the check: the reader holds no inline parser. Such a request finds no heading by its alias and is refused, unless another heading's alias equals the reader's anchor of it. No heading the payload ships holds these forms. | C |

## Traceability

| Requirement | Design element | Code unit | Test |
|---|---|---|---|
| CS-09: source reading verifies the exact definition, basis and member | check; read; verified before read | `read_basis.verified`, `run` | `PluginReader.test_the_reader_reads_a_section_of_a_verified_basis_through_the_manager` |
| CS-09: it returns a unique bounded section or an explicit refusal or incomplete result | sections; outcomes; one section or a refusal | `read_basis.sections`, `main` | `HeadingAliases.test_the_plugin_reader_reads_a_member_with_an_alias_by_either_name` |
| the owning-section rule of ACTIVATION, Acquisition: a section runs to the next heading of its level or a shallower one, and a line in a fenced block is never a heading | line kinds; headings; sections | `read_basis.headings`, `sections` | `PluginReader` |
| none: the reader agrees with the reference check | every shipped page read as the check reads it; one anchor | `read_basis.headings`, `anchor` | `PluginReader.test_the_reader_and_the_check_find_the_same_headings_in_every_shipped_page`, `PluginReader.test_the_reader_gives_heading_words_the_anchor_the_check_gives_them` |

## Direct delivery for the software starter

After resolving the single local project basis, `frame` checks the exact
level-two Software starter profile field. Its only active value is
`SDLC_DEFAULTS+EXECUTIVE_BASELINE`. An absent, duplicate, differently
nested or contrary field refuses starter delivery even if a caller
provides the digest of the changed file. Other projects retain their
named-section reader and selected procedure.

`--direct` returns verified decision sections and source identities.
It validates the same catalogue, declaration, common owner and budgets
as formal acquisition. It makes no claim that a declaration or common
text was held. The two modes have distinct reuse keys. When a prototype
becomes relevant later, use the same mode and valid role key to add
the cycle only. Never infer sufficient authority from delivery.

The project field begins the declaration after optional YAML front matter
and an optional single Markdown `#` title. Its value runs to the next
level-one or level-two ATX heading, a plain letter-led underlined title
or the end. Use an ATX heading for a complex title immediately following
the field. A thematic break after a list, quote or subheading does not end
the field. A second profile heading, including
an underlined name, or a legacy choice slot requires reconciliation.
Quote those reserved forms in a closed example with the opening fence
at column zero. Its opening and closing lines must agree whether or not
indented openers are counted. An ambiguous, indented or unclosed fence
cannot hide a competing field. The rest of the project page can
use its own Markdown, including HTML and setext headings. The restricted
shipped-page parser applies to the installed Method alone.
