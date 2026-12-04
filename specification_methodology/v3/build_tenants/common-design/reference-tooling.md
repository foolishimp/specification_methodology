# Reference tooling design

- Status: active
- Implements: the [Reference Binding Requirement](../../specification/requirements/README.md#reference-binding-requirement), its item that the toolchain manager checks a Product's authored pages and reports each breach by kind, and through the check the items it judges. The citer listing, the writing of the names record, `stdo retarget` and the commands a message names have no requirement item; the [traceability table](#traceability) marks each.
- Derives from: ticket T-009, and the shared manager source the [Product Boundary](../../specification/PRODUCT.md#product-boundary) places under the method's earlier source line.
- Supersedes: the reference-tooling entries of the [toolchain manager design](../../../v2/design/TOOLCHAIN_MANAGER.md): the `reference_binding.py` component and the `check-references`, `record-names` and `retarget` operations.
- Superseded by: none

The manager's reference tooling is four operations over one Product: the check (`check-references`), the citer listing (`check-references --cited`), the names record (`record-names`) and the move repair (`retarget`). They implement [PRODUCT_DEFINITION, Reference check](../common/standards/PRODUCT_DEFINITION.md#reference-check). This page declares their calculus as [SPEC_METHOD, Build-tenant binding](../common/standards/SPEC_METHOD.md#build-tenant-binding) asks: closed carrier sets, each operation as a total function, the laws that bind the operations, and the trace from requirement to test. The code is the modules `reference_binding`, `retarget` and `commonmark` of the manager's package [`stdo_toolchain`](../../../v2/src/stdo_toolchain/). The tests are `test_reference_scope` and `test_reference_binding` in the manager's [tests](../../../v2/tests/). Code units are named `module.function`.

## Operational assumptions

- Every page is read as UTF-8. A page that is not, a declared surface or located page reached through a symlink, and a definition that cannot be read make the report invalid.
- One CommonMark parser, the one the manager's `pyproject.toml` names, gives every reader its code, HTML, headings, links and definitions. The parse is verified against the page's offsets, and a page where they disagree is invalid and none of it is read (`reference_binding._read_pages`).
- Below the Product's root a path resolves by each name as written, letter case included, whatever the file system folds (`reference_binding._exists`).
- A symlink inside a surface, a version-control store and a record root are not followed or read.
- The operations read files only. `record-names --write` and `retarget --write` are the only writers, and each writes only what its codomain names.
- The basis's standards are read from the store where it holds the basis; otherwise the report says so.
- Resource measures: each page on a declared surface is read and parsed once per run, so a run's cost grows with the bytes on those surfaces; `retarget` writes only the spans its plan holds (`retarget._apply`). No operation uses the network.

## Carrier sets

Each set is closed: the code yields only its members, and a value outside a set is an error, exit 2, never a pass. An error of any kind exits 2; none exits 1, which means a breach.

The parts of a destination:

| Part | How the check reads it | How `retarget` treats it |
|---|---|---|
| path | Percent-decoded and read from the citing page's folder. A path that opens with `/` is read from the Product's root and is a dead citation wherever it stands. An empty path names the citing page. Below the root, each name must exist as written, letter case included (`reference_binding._exists`). | Replaced by the new place's path, in the old style. A path that opened `/` is written relative. |
| query | No part of the path. | Kept as written. |
| fragment | Percent-decoded. On a Markdown or HTML page it names an anchor, whatever it opens with. A fragment that is wholly a placeholder leaves the page cited and is listed. On any other file it is not read. | Kept. Replaced only where the anchor changed. |
| title, enclosing form, escapes, entities | Decoded by the parser. | Kept. Angle brackets are added where the new path needs them. |

Target kinds:

| Kind | Test in the code |
|---|---|
| Markdown page (`.md`, `.markdown`) and HTML page (`.html`, `.htm`), suffix in any letter case | `reference_binding._page_target`, `_markdown` |
| whole target: any other file, a folder, a name without a suffix | `reference_binding._whole`; resolves where `_exists` |
| target outside the Product's root | resolves where it exists; when dead, the message names no command (`reference_binding._dead_reason`) |
| basis member; a standard of the method's own tree that the names record lists as gone | `reference_binding._members`, `_Gone` |
| id; lettered label | `reference_binding._dead_ids`; `_lettered` |
| scheme or host | `reference_binding._classify`: listed as not checked |

Citation forms. The parser yields the link forms and HTML attributes; a pattern of the check yields each other form. Every link form and HTML attribute passes through `reference_binding._classify`; the bare path, plain form, id and label readers each own the text their pattern matches.

| Form | Read by |
|---|---|
| inline link, image, reference definition, in any container | `commonmark._Reader`; `reference_binding._page_citations`, shape `inline`, `image`, `definition` |
| HTML `href` or `src` of any element, `srcset` candidate, `object` `data`, `video` `poster`, in a Markdown page or an `.html` or `.htm` page | `commonmark._URL_ATTRIBUTES`, `_srcset`, `_html_places`, `html_page`; the shape is the attribute |
| CommonMark autolink | `commonmark`, attribute `autolink`; it carries a scheme, so it is listed as not checked |
| path with a file suffix in angle brackets outside a link | `reference_binding._AUTOLINK`, shape `angle` |
| text written as an inline link that CommonMark reads as none, with a file suffix | `reference_binding._WRITTEN_AS_LINK`, `_BROKEN_PAGE` |
| bare path in prose; a fragment that is wholly a placeholder is listed | `reference_binding._BARE_PATH`, shape `path` |
| plain form, member and heading | `reference_binding._MEMBER_CITATION`, `_CODE_MEMBER_CITATION`, `_LOWER_MEMBER_CITATION`, `_SMALL_MEMBER_CITATION` |
| id; lettered label | `reference_binding._dead_ids`, `_lettered` |
| field of the Product Definition | `reference_binding._page_citations`, JSON branch: each string value, no key (`_definition_ids` for the ids the definition declares) |
| mention: text that names a place by its path or anchor in a region the check reads no citation in; no citation, listed by `retarget` and by the check's message for a gone page | `reference_binding._mention_matches` |

The other sets:

| Set | Members | Closed by | Code |
|---|---|---|---|
| Surface | goals, intent, product, specification, common HOW, design, implementation, reference-frame basis, agent bootstrap target, the definition, a located page | the definition's fields, and no other source | `reference_binding.definition_surfaces`, `Surfaces` |
| Place | authored, binding place, located binding place, release record, evidence record, superseded record, generated record, third-party text, check fixture | one return of `_place` for every file | `reference_binding._place`, `PLACE_EXEMPTIONS`, `SKIPPED_PLACES` |
| Not read | record root, version-control store, symlink, binary file, not yet written, declared and gone; invalid where the [operational assumptions](#operational-assumptions) say | one reason for every entry not read | `reference_binding._walk`, `_read_page`, `_read_pages` |
| Region | prose, code (span, block, a file whose suffix is no page), HTML comment, generated region (a pair of marker lines in its writer's place and form, as the [marker contract](#generated-regions) states: the frame generator's pairs in its README, the bootstrap block in a declared bootstrap target) | the parser and the marker contract place each offset; prose is the rest | `commonmark.parse`, `reference_binding._visible`, `_skip_lines`, `_marked_region`, `_frame_readme`, `GENERATED_REGION_MARKERS` |
| Breach kind | the kinds of the rule's table, each a breach or a note by its stated condition | the keys of `KINDS`; another kind fails where its advice is read | `reference_binding.KINDS`, `Breach` |
| Destination outcome | resolves; breach; listed unresolved; listed not checked; dead, kept in a record; no destination | one report list for each member | `reference_binding.check_references` |
| Names-record entry | a page with its anchors and aliases; an id; a withdrawn id; a basis standard with the names a plain citation binds | the record's kind and shape; another shape makes the report invalid; a record without the withdrawn set reads as one whose set is empty, and an id both sets list reads as withdrawn | `reference_binding._read_names`, `_merged_names`, `_names_document` |
| Move item | changed; kept, in a record; kept as written, a moved text's own link whose target is gone from the old place and resolves from the new, listed with the old place it named, a file or page moved with the text and a look-alike alike, a gone Markdown page the names record never listed aside while a record is read; not changed, with its reason; mention; names record: a name or page dropped, a name or page recorded, a page kept for a mention, a drop refused, the record left unchanged with its reason | one list of the plan for each member; the two kinds kept share one list, each with its reason | `retarget._Plan`, `_record_changes` |

Breach kinds. Each kind is a breach or a note by a condition read from form alone; this is the scan's codomain per kind, as `reference_binding.KINDS` and the comment above it state. A note never changes the exit status.

| Kind | A breach where | A note where |
|---|---|---|
| `release-version` | it names the method's release: a release name or URI of the method stands in its line, it follows the method's name or the word basis, or it equals the basis's version; or it equals a value a binding place holds | any other version |
| `content-digest` | it is 64 or 40 hexadecimal characters; a shorter one where it opens a value a binding place holds or its line names a release of the method | any other short hexadecimal token |
| `section-number` | a member the basis lists stands directly before the number | no such member stands before it, or the basis's member list is not read |
| `line-range` | a path with a line, or a line anchor, in a link or not | lines that prose names, and a pair of line labels |
| `ordinal` | an index into a list in a JSON Pointer in a field of a Product Definition, which is no prose | every other position that prose names |
| `unlinked-citation` | never | a heading of the same page named without a link |
| `double-declaration` | a second declaration of an id on a page of the Product, a record aside; and a declaration there of an id the names record lists as withdrawn | never |
| `version-in-name`, `numbered-anchor`, `numbered-heading`, `dead-citation` | always | never |

## Operations

| Operation | Signature | Totality obligation | Code | Test |
|---|---|---|---|---|
| classify | link-form destination or definition string → citation, listed unresolved or listed not checked, each with its reason | one return per outcome, no fallthrough; a destination the split cannot read raises, and the report is invalid | `reference_binding._classify` | `ScopeProperties.test_a_every_destination_is_classified_exactly_once`, `ScopeProperties.test_a_a_destination_no_reading_classifies_is_an_error` |
| region | read page → the region of every offset | an offset is prose unless the parser places it in code or a comment, or a pair of marker lines in its writer's place and form places it in a generated region | `reference_binding._visible`, `_skip_lines`, `_marked_region` | `CommonMarkCode`, `PlacesTheParserReads`, `ScopeProperties.test_a_every_line_has_one_outcome_across_all_readers`, `ScopeFindings.test_a_marker_opens_a_generated_region_only_in_its_writers_place_and_form` |
| resolve | citation, pages, basis, names record → resolves or dead with its reason | every target kind has a branch; a citation in a record keeps the place's exemption | `reference_binding._Targets`, `_dead_reason` | `ScopeTable.test_each_row_on_real_files`, `DeadLinksToAnyFile`, `DeadIds` |
| scan | prose and code text of a place → each exact value or position with its kind, as a breach or a note | each pattern's match takes one kind; the place's exemptions apply after | `reference_binding._scan_segment`, `_scan_found` | `EachKind`, `BreachesAndNotes` |
| check | definition, paths, store → report: breaches, notes, citations unresolved, destinations not checked, not read, invalid; exit 0, 1 or 2 | every page the surfaces hold is read, listed as not read or invalid; every destination has one outcome; every declaration, on a page of the Product's own tree and in no record, of an id the names record lists as withdrawn is a double declaration | `reference_binding.check_references`, `exit_status`; `cli.main` | `NewProjectSteelThread`, `ScopeFindings.test_f11_the_exit_status_and_the_rule_sentence_agree`, `ScopeFindings.test_an_error_other_than_the_managers_own_exits_2`, `WithdrawnIds` |
| message | dead citation, pages, names record → the remedy that costs least, in the form of its place | every dead citation has a remedy; a command or link is named only where the [named-command law](#laws) holds; a citation of a withdrawn id says that it was withdrawn and names no command and no form that would declare it again | `reference_binding._located_advice`, `_dead_reason`, `_dead_ids`, `_gone_advice`, `_Moved` | `Messages`, `ScopeProperties.test_each_command_a_message_names_runs_as_written`, `WithdrawnIds` |
| cited | definition, target, paths → the citations of the target the check reads; or an error, exit 2 | a target that does not exist, a page, file or folder that is not there or a heading, alias or id its page does not hold, lists the citations of it the check reads, each a dead citation, and exits 0; it is an error, never an empty list, only where it does not exist, no citation the check reads names it and the names record does not list it; an id the record lists as withdrawn is listed by its citations, an empty listing where none, exit 0; a target that is not there is named by its path from the Product's root, one that leaves the root included, as a link outside the root is a dead citation the check reports; an invalid cited page makes the listing incomplete and says so | `reference_binding.cited_by`, `_cited_target`, `_cited_page`, `_id_lines` | `CitedTargets`, `ScopeFindings.test_cited_lists_an_id_only_where_the_check_reads_it`, `ScopeFindings.test_cited_lists_the_dead_citations_of_a_target_that_does_not_exist`, `WithdrawnIds` |
| record-names | definition, write, drops, restores → names added, kept and dropped; ids withdrawn, restored, and declared again though withdrawn; drops and restores refused with their reasons; with write, the record; exit 1 where a drop or restore is refused or an id is declared again though withdrawn | every name a read page holds is recorded, but an id the withdrawn set holds, which stays withdrawn and is listed with each line that declares it; a drop is refused while anything cites the name, and nothing is written; an id that leaves the record's ids, by a drop or because no page whose names the record keeps declares it now, joins the withdrawn set; an id leaves the set only by a restore that names it, and a restore of an id the set does not hold is refused, and nothing is written | `reference_binding.record_names`, `render_names` | `NamesRecord`, `WithdrawnIds` |
| retarget | definition, old place, new place or none, write → the plan's move items, or a refusal, exit 2 | every citation of the old place the check reads is changed, kept or not changed with its reason; every own link of the moved text that names from the new place another target than from the old is re-based, or kept as written and listed with the old place it named where that target is gone from the old place and the link resolves from the new, a gone Markdown page the names record never listed aside while a record is read, which is re-based; every rewrite is read back before anything is written; of the names record it changes only the entries the [law on the names record](#laws) names and lists each change, and without `write` it lists the same changes | `retarget.retarget`, `_plan`, `_destination`, `_verify`, `_verify_plain`, `_own_links`, `_mentions`, `_apply`, `_record_changes`; `reference_binding._drop_refusal` | `Retarget`, `RetargetChangesOnlyThePath`, `ScopeProperties.test_b_a_rewrite_changes_only_the_path`, `ScopeFindings.test_a_page_and_a_file_moved_together_by_hand_keep_their_link`, `RetargetNamesRecord` |

Each outcome maps to one value of [FOUNDATIONS, Results](../common/standards/FOUNDATIONS.md#results). The predicate is the one named; the domain outcome stays in the report beside the core value.

| Operation and predicate | Outcome | Core value |
|---|---|---|
| check, for a destination: it keeps the rule at its place | resolves; dead, kept in a record | `satisfied` |
| | breach | `falsified` |
| | note; listed unresolved | `indeterminate` |
| | listed not checked | `out_of_frame` |
| | no destination | none: no evaluation opens, and the report never counts it as satisfied |
| check, for the Product: its pages keep the rule | predicate, exit 0 | `satisfied` |
| | predicate, exit 1 | `falsified` |
| | measure, the definition records no adoption | `out_of_frame` |
| | invalid, exit 2 | `invalid_basis` |
| cited: the listing holds every citation of the target | listing, of a target there or not there | `satisfied` |
| | listing incomplete, the cited page invalid | `indeterminate` |
| | the target does not exist and no citation the check reads names it | `invalid_basis` |
| record-names: the record holds the pages' names | written or current | `satisfied` |
| | a drop or a restore refused; an id declared again though withdrawn | `falsified` |
| retarget, for a citation: it follows the move | changed; kept in a record; kept as written, its target gone from the old place and the link resolving from the new, listed with the old place it named because a target moved with the text and a look-alike both give it | `satisfied` |
| | not changed, with its reason; mention | `falsified` |
| | several pages hold the anchor, so the new place is not known | `indeterminate` |
| retarget, for the run | refused | `invalid_basis` |
| retarget, for the names record: it follows the move | entries changed as the law states; nothing to change | `satisfied` |
| | a page kept for a mention; a drop refused; the record left unchanged because it is not as `record-names` writes it | `falsified` |

The permitted transformations are `retarget`'s rewrites: a citation's path; its fragment where the heading it names moved; a plain citation's member name; a link's label that opens with the old page's name; a moved text's own relative links, each re-based to name from the new place what it named from the old, so that one dead before the move keeps naming the same missing target (see [Pages and files moved together](#pages-and-files-moved-together) for the links left as written); a definition field that locates the old page; and, in the names record, the entries of the pages the move names, as the [law on the names record](#laws) states. `record-names` writes the names record. Nothing else is written.

## Laws

- **Classification.** Every destination a link form or a definition field yields is classified exactly once, and one that no reading classifies is an error. Every other text of a read page is owned by one reader or is no destination, by its region. Tests: `ScopeProperties.test_a_every_destination_is_classified_exactly_once`, `ScopeProperties.test_a_a_destination_no_reading_classifies_is_an_error`, `ScopeTable.test_each_row_on_real_files`, `ScopeProperties.test_a_every_line_has_one_outcome_across_all_readers`.
- **A rewrite changes only the part asked.** Tests: `ScopeProperties.test_b_a_rewrite_changes_only_the_path`, `ScopeProperties.test_b_the_reviewers_query_and_fragment_are_kept`, `ScopeFindings.test_verify_refuses_a_rewrite_that_changes_more_than_its_path`, `ScopeFindings.test_the_plain_forms_member_name_edit_is_read_back`.
- **Named command.** The law is stated against the state before the move, as the names record written then witnesses it. Each command a message names runs as written with the place's new path and rewrites the citation the message stands at, and the outcome is no worse: the citation resolves wherever the gone page held its fragment when the names record was written. Each link a message names resolves where it is pasted. Where no command rewrites the citation, the message says to correct it by hand and names none. The command exits 1 only for other places, each listed in its result. No command a message names turns a citation that resolved before the move into a dead one, and after it the count of dead citations on the Product's pages is no higher than before the move; a page moved by hand that no command followed is reported at the names record, by the law on the names record. A moved text's own link to a page the names record never listed was dead before the move; that it resolves from the new place is an accident of the move, so `retarget` re-bases it and it stays reported, as [Pages and files moved together](#pages-and-files-moved-together) states. Tests: `ScopeProperties.test_each_command_a_message_names_runs_as_written`, `ScopeProperties.test_no_command_a_message_names_turns_a_live_citation_dead`, which measures before each move, maps a moved page's citations to their new place and holds both a link live before the move and one dead before it that resolves after the move by hand, `ScopeFindings.test_a_page_and_a_file_moved_together_by_hand_keep_their_link`, `ScopeFindings.test_f3_a_moved_pages_dead_link_stays_dead_and_reported`, `ScopeFindings.test_f6_the_command_a_message_names_runs_for_a_root_name_without_a_suffix`, `ScopeFindings.test_f7_a_link_a_message_writes_resolves_where_the_name_holds_a_question_mark`, `ScopeFindings.test_f4_a_dead_path_from_the_root_names_no_dead_link`, `ScopeFindings.test_f10_a_target_outside_the_root_names_no_command`, and for the [declared page moved by hand](#a-declared-page-moved-by-hand) `ScopeFindings.test_a_declared_page_moved_by_hand_with_a_recorded_fragment_names_retarget_which_rewrites_its_path`.
- **One decision for message and move.** With the names record current, as a predicate requires, the message names `retarget` at a citation of a gone page exactly where `retarget` rewrites it; both decide by `_Moved.left_as_written`. Tests: `ScopeFindings.test_f3_the_message_and_retarget_decide_by_the_same_pages`, `ScopeFindings.test_f3_a_fragment_dead_before_a_move_names_no_command`, and for a page the definition declares `ScopeFindings.test_a_declared_page_moved_by_hand_with_a_fragment_it_never_held_names_no_command`, `ScopeFindings.test_a_declared_page_moved_by_hand_with_a_recorded_fragment_names_retarget_which_rewrites_its_path`.
- **Citer listing and check agree.** `cited` lists exactly the citations of the target that the check reads, ids included, of a target that does not exist as of one that does: there, each is a dead citation the check reports, or keeps in a record. Text in code, a comment or a generated region is no citation, and a mention is listed by `retarget` and by the check's message for a gone page. Tests: `CitedTargets`, `ScopeTable.test_each_row_on_real_files`, `ScopeFindings.test_cited_lists_an_id_only_where_the_check_reads_it`, `ScopeFindings.test_cited_lists_the_dead_citations_of_a_target_that_does_not_exist`.
- **The names record changes only as its operation declares.** `record-names --write` writes it whole: it adds every name a read page holds, keeps a name the pages no longer hold until a drop names it, refuses a drop while a citation or mention names the name, and repairs a merged record keeping every name either side kept and every id either side withdrew. `retarget --write` changes the entries of the pages the move names and no other. The old page's entry loses each name the move carried, a moved heading's anchor or a name of the old page that the new place now holds, or leaves whole where the old page is gone, unless a mention still names that page; a drop is refused as `record-names` refuses one. A name went to the new place, unless no new place is named or, for a gone page's name, the new place does not hold it; then it went to the one other page that holds it now. Each page a name went to then has its entry list every name it holds now, besides those it listed, so the check finds the moved names recorded. Every other page's entry, `ids`, `withdrawn` and `basis` stay byte-equal: `retarget` withdraws and restores no id, and a record not current for another reason stays so. Where a drop is refused or the record is not as `record-names` writes it, nothing in it changes, and where there is none, none is written. Each change is listed, and a dry run lists the same changes and writes nothing. Tests: `NamesRecord`, `ScopeFindings.test_f4_retarget_drops_a_name_only_where_nothing_names_it`, `ScopeFindings.test_f4_retarget_keeps_a_name_a_mention_still_names`, `WithdrawnIds.test_a_merged_record_keeps_every_id_either_side_withdrew`, `RetargetNamesRecord`, and over the moves of the outcome table `RetargetNamesRecord.test_the_law_over_every_move_the_outcome_table_runs`.
- **An id, once withdrawn, is never declared again.** An id that leaves the names record's ids, by `--drop` or because no page whose names the record keeps declares it now, joins the record's withdrawn set, and only `--restore` naming it takes it out. While the set holds it, its form stays known, a declaration of it on a page of the Product is a double declaration whose remedy is a new id for the element, `record-names` keeps it withdrawn and exits 1, and a citation of it is a dead citation whose message says it was withdrawn and names no command that would declare it again. [Withdrawn ids](#withdrawn-ids) states what the record cannot tell. Tests: `WithdrawnIds.test_a_dropped_id_is_withdrawn_and_declaring_it_again_is_a_breach`, `WithdrawnIds.test_an_id_no_kept_page_declares_is_withdrawn_unasked`, `WithdrawnIds.test_a_citation_of_a_withdrawn_id_names_no_command_that_would_declare_it`, `WithdrawnIds.test_a_withdrawn_id_keeps_its_form_known`, `WithdrawnIds.test_restore_takes_an_id_out_of_the_withdrawn_set_and_is_refused_for_any_other`, `WithdrawnIds.test_a_record_without_the_withdrawn_set_reads_as_an_empty_set`, `WithdrawnIds.test_a_merged_record_keeps_every_id_either_side_withdrew`, outcome rows 37, 38 and 39.
- **Places by kind.** No list of waived files exists; a place is exempt only by its kind, and a record root or fixture that holds a declared surface makes the report invalid. Tests: `NoSilencing`, `DeclaredPlacesHideNoPage`, `PlacesByKind`.
- **Exit and notes.** A note never changes the exit status, and the exit status agrees with the rule's sentence. Tests: `BreachesAndNotes`, `ScopeFindings.test_f11_the_exit_status_and_the_rule_sentence_agree`.
- **Writes stay inside their codomain.** `retarget` writes the edits its plan holds and, of the names record, only the entries the law on the names record names; it writes nothing in any other record place, a generated region, another Product's tree or the basis, and a dry run writes nothing. Tests: `Retarget`, `RetargetChangesOnlyThePath`.

## Text with no destination

Text in a region the check reads no citation in has the region's type, and each operation treats it as follows.

| Region | `check-references` | `--cited` | `retarget` | `record-names` |
|---|---|---|---|---|
| code: a code span or block, a code file, a JSON file other than a Product Definition, a text file | exact values scanned; no position, citation or declaration; no destination | not listed | a name of the old place listed as a mention not changed, exit 1; the names record keeps the old page until the mention is rewritten by hand | no names |
| HTML comment | no citation or declaration; no destination | not listed | as code | no names |
| prose path that names no page read or recorded, a file that is no page, or a path without a suffix in angle brackets | no destination | not listed | as code | no names |
| generated region | not read | not listed | untouched, exit 0; regenerating the region from its binding place carries the move | no names: the generator renames what it writes |
| generated record, third-party text, check fixture | not read, listed with the reason | not listed | untouched | no names |

A mention is found by `reference_binding._mention_matches`, the one finder the check's message for a gone page and `retarget` share; the message names each mention to rewrite by hand. Its core value is none: it opens no evaluation.

## Generated regions

Two writers write text between marker lines. The check reads a region as generated only where its writer's contract places the markers and only in the form its writer writes them. The contract, read from each writer's code:

| Writer | Markers | Page | Form | Well formed |
|---|---|---|---|---|
| the frame generator of the method's common build (`generate_frames.py`, `between_markers`) | the `frame-common` pair, around the common parts of every frame declaration, and the `frame-index` pair, around the frame index (`reference_binding.GENERATED_REGION_MARKERS`); the author writes each pair once | `standards/README.md` beside the generator's inputs: a page named `README.md` in a folder named `standards` that holds `frames/FRAME_INPUTS.json` (`reference_binding._frame_readme`) | the marker alone on its line, byte for byte, nothing before or after it but the line end | the page holds one start line and one end line of the pair, the start first; otherwise the generator refuses the page |
| `stdo bootstrap` (`product_definition.install_bootstrap`, `_marked_span`) | `<!-- STDO_BOOTSTRAP_START -->` and `<!-- STDO_BOOTSTRAP_END -->` (`constants`) | a declared bootstrap target, a file `constitution.agent_bootstrap.targets` names | the marker alone on its line, byte for byte, as the command writes it when it creates or appends the block | the page's text holds the start marker once and the end marker once, anywhere, the start first; otherwise the command refuses the page |

A region runs from its start line through its end line, both marker lines in it (`reference_binding._marked_region`, `_skip_lines`). Anywhere else, and in any other form, a marker line is an HTML comment: its own line holds no citation or declaration, and the lines after it are read as authored text. A frame pair on any other page, a marker with spaces or other text beside it, a second pair in the README, a start line with no end line after it, and a bootstrap block in a file that is no declared target therefore open no region, and a dead citation there is reported. The generator's `--inputs` option can name inputs elsewhere; the check honours the default place alone.

What a region holds is not compared with what its writer would write. `generate_frames.py --check` reports a README region that differs from what it would write, and `stdo bootstrap --dry-run` a target whose block it would update. A comparison in the check would need the basis's templates, verified in the store, for the bootstrap block, the generator itself for the frame regions, and a new kind of report: more than a few lines, so outside this increment. Tests: `ScopeFindings.test_a_marker_opens_a_generated_region_only_in_its_writers_place_and_form`, outcome rows 35 and 36, `GeneratedPlaces`.

## A declared page moved by hand

A page the definition declares or locates, moved without `retarget`, is gone from the surfaces the check reads, and its new place is read only once the definition names it. The check therefore decides from what it does read whether a move repairs a citation of the gone page with a fragment. Any move leaves the citation as written where no other read page holds the anchor and either the page is not declared or the names record does not list the anchor under it; without a names record, the anchor counts as not listed. An undeclared page's new place is read, so for it the names record adds nothing. `_Moved.left_as_written` holds this predicate, and the message and `retarget` both call it. Where it says the citation of a declared page moves and the new page does not hold the anchor, `retarget` rewrites the path alone and lists the fragment as one the new page does not hold, which leaves the exit unchanged: the anchor was the gone page's when the names record was written, the citation is no worse, and the check then gives the fragment's own remedy. Tests: `ScopeFindings.test_a_declared_page_moved_by_hand_with_a_fragment_it_never_held_names_no_command`, whose message names no command; and `ScopeFindings.test_a_declared_page_moved_by_hand_with_a_recorded_fragment_names_retarget_which_rewrites_its_path`, whose message names `retarget`, which rewrites its path and exits 0.

## Pages and files moved together

`retarget` of a moved page or section re-bases its own relative links, so each names from the new place what it named from the old. Where the author moved by hand both the page and a file its link names, that link resolves from the new place after the hand move, and re-basing it to the file's old place would turn it dead. `retarget._own_links` therefore decides each own link whose target from the old place is gone by the predicate the check's message decides that target by: a Markdown page that the names record, where one is read, never listed is no page that moved (`reference_binding._Moved.unknown`, `_dead_reason`); any other gone target, a file that is no Markdown page or a page the record lists, is one that may have moved, and the message names `stdo retarget` of it.

| Target from the old place | The link as written, from the new place | `retarget` |
|---|---|---|
| there | any | re-based to it |
| gone, a Markdown page the names record never listed, a record being read | any | re-based to it: it keeps naming the same missing page and stays reported |
| gone, any other target | resolves | left as written, resolving from the new place; listed as kept with the old place it named, for the author to check, the exit unchanged |
| gone, any other target | does not resolve | re-based to it: it stays dead, and its message names `stdo retarget` of that target |

The [named-command law](#laws) is stated against the state before the move, as the names record witnesses it, and these rows keep it. A link to a gone Markdown page the names record never listed named, before the move, a page the record shows was never there: it was dead then. That the hand move put it beside another page of the same name, so that it resolves as written from the new place, is an accident of the move; re-based, it keeps naming the missing page and stays reported, as it was before the move. A link kept as written resolves after the command, so no citation that resolved before the move turns dead. What `retarget` cannot tell is whether a kept link names the file it named before: for a file that is no Markdown page the names record holds no history, so a file moved with its page and a link dead before the move that now resolves to another file of the same name look alike; and for a page the record lists, a page removed rather than moved, beside whose new place another page of its name stands, looks like one moved with the text. Each is left as written and listed as kept with the old place it named, for the author to check. Tests: `ScopeFindings.test_a_page_and_a_file_moved_together_by_hand_keep_their_link`, from the case where `x.md` and `notes.txt` moved together; `ScopeFindings.test_f3_a_moved_pages_dead_link_stays_dead_and_reported`, the link to a page never listed; and `ScopeProperties.test_no_command_a_message_names_turns_a_live_citation_dead`, both clauses, measured before each move, on each case a message names a command for, these two among them.

## Withdrawn ids

The names record lists the ids the Product's pages declare under `ids`, and each id that leaves them under `withdrawn`. An id is in one of three states, and each operation treats it as follows.

| State | The record | A declaration of it | A citation of it | `record-names` |
|---|---|---|---|---|
| held | in `ids`; a page declares it | its element's; another is a double declaration | resolves | kept |
| held, its declaration gone | in `ids`; no page declares it | restores it | dead; the message names its declaration at its element or `--drop` | kept, and reported at the record's line until a declaration restores it or `--drop` withdraws it |
| withdrawn | in `withdrawn` | a double declaration, whose remedy is a new id for the element | dead; the message says it was withdrawn and names no command | kept withdrawn and listed as declared again, exit 1; `--restore` makes it held |

The record holds an id, not where its element stood or what it said: an element may move to another page with its id, and its words may change, so the record keeps no identity of an element that a declaration could be compared with. Before the drop, a declaration of the id anywhere therefore reads as its element restored, and an id given to another element then passes unreported. After the drop, every declaration of it is reported, its own element's included.

`record-names --restore <id>`, for an id dropped by mistake, moves the id from `withdrawn` back to `ids`. It can as well give the id to another element, and the check cannot tell which: the command lists the id it restored, and the record's diff in version control shows the id leaving `withdrawn`; nothing else reports it. A restored id is held: where a page declares it, it is recorded, and where none does, the check reports it at the record as an id whose declaration is gone.

The record's shape changes compatibly. `withdrawn` is written only where it holds an id, as the basis's names are, so a record an earlier manager wrote with nothing withdrawn is already in this shape and stays current, and the first id to leave writes the set. It is written before the pages: an earlier manager that repairs a merged record reads its names line by line and would read a set written after the ids as more ids. An id an earlier manager dropped was forgotten, and no record recovers it. An earlier manager reads a record that holds the set and, writing it again, leaves the set out, so a withdrawal is kept while this manager or a later one writes the record. A merged record keeps both sides' withdrawn ids, and an id one side withdrew and the other still lists is withdrawn.

## Outcome table

Each form and kind of target, with each operation's outcome. `ScopeTable` in `test_reference_scope` runs each row on real files; this table is the source its rows are read from.

| # | Form → target | `check-references` | `--cited` | `retarget` | `record-names` |
|---|---|---|---|---|---|
| 1 | Markdown link → page, no fragment | live: resolves; dead: breach | live: listed; dead: listed | rewritten, exit 0; then resolves | names recorded |
| 2 | Markdown link → page, fragment | live: resolves; dead: breach | live: listed; dead: listed | rewritten, exit 0; then resolves | names recorded |
| 3 | Markdown link → page, fragment opening `/`; same-page `#/x` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 4 | Markdown link → other file, folder (with or without `/`) | live: resolves; dead: breach | live: listed; dead: listed | rewritten, exit 0; then resolves | not recorded |
| 5 | Markdown link → file at the root with no suffix (`ROADMAP`) | live: resolves; dead: breach | live: listed; dead: listed | by the command the message names: rewritten, exit 0; then resolves | not recorded |
| 6 | Markdown link → file outside the Product's root | live: resolves; dead: breach | listed | the message names no command; refused, exit 2 | not recorded |
| 7 | Markdown link → page whose suffix is in capitals (`NOTES.MD`) | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 8 | Markdown link → page named in other letter case | live: resolves; other letter case: breach | live: listed; other letter case: not listed | no move: the message writes the name as the file system holds it; written so, resolves | names recorded |
| 9 | Markdown link → path from `/` | live: breach; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 10 | Markdown link or autolink → scheme or `//host` (`https:`, `mailto:`, `file:`, `notes:`) | listed not checked | not listed | untouched, exit 0; then listed not checked | n/a |
| 11 | Markdown link → empty path: `()`, `(#)`, `(?q=1)`, `(<>)` | resolves | listed | untouched, exit 0; then resolves | n/a |
| 12 | Markdown link with a placeholder: `{…}`, `<…>`, `replace-with…` | whole path: listed unresolved; whole fragment: listed unresolved, or breach where the path is dead; inside a name or a query: breach where dead, resolves where live | whole fragment: listed under its page | whole fragment: path rewritten; whole path: untouched, exit 0 | n/a |
| 13 | HTML `href` or `src` with a placeholder | whole path: listed unresolved; whole fragment: listed unresolved, or breach where the path is dead; inside a name or a query: breach where dead, resolves where live | whole fragment: listed under its page | whole fragment: path rewritten; whole path: untouched, exit 0 | n/a |
| 14 | Reference use, full, collapsed or shortcut, and its definition | definition: resolves; use: no destination | listed once, at the definition | the definition rewritten, exit 0; then resolves | names recorded |
| 15 | HTML `href` or `src` of any element, in a Markdown or an HTML page | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 16 | HTML `srcset` candidate, `object` `data`, `video` `poster` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | n/a |
| 17 | Text written as an inline link that CommonMark reads as none (`[a](my page.md)`), any file suffix | breach | listed | rewritten, exit 0; then resolves | names recorded |
| 18 | Escaped link `\[d](water.md)` | resolves, as a bare path | listed | rewritten, exit 0; then resolves | names recorded |
| 19 | Path with a file suffix in angle brackets outside a link (`<notes.txt>`) | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 20 | Path with no suffix in angle brackets (`<docs/ROADMAP>`) | no destination | not listed | mention, exit 1; then no destination | n/a |
| 21 | Bare path in prose naming a page the Product reads | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 22 | Bare path naming a page the names record lists as gone | breach | listed | rewritten, exit 0; then resolves | the gone page kept |
| 23 | Bare path naming no page read or recorded, or a file that is no page | no destination | not listed | mention, exit 1; then no destination | n/a |
| 24 | Plain form `MEMBER, Heading` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 25 | Plain form with the heading's words in small letters, or the member's name not in capitals | breach | not listed | member name rewritten, exit 0 | n/a |
| 26 | Id form | live: resolves; dead: breach | listed | `retarget REQ-001`: a link to its heading rewritten, the id itself untouched, exit 0 | ids recorded |
| 27 | Lettered label | live: resolves; dead: breach | n/a | n/a | labels not recorded |
| 28 | Any form in a code span, a code block or an HTML comment | no destination | not listed | mention, exit 1; the names record keeps the old page | n/a |
| 29 | Citing file `.txt`, code, YAML, or JSON other than a Product Definition | no destination | not listed | mention, exit 1; the names record keeps the old page | n/a |
| 30 | Definition locator field → page | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 31 | Definition locator field → another file, a page with a fragment, a fragment alone, a URI, an id, a folder | a file: resolves, or breach where it is missing; a page with a fragment: resolves, or breach where the page holds no such anchor; a fragment alone: resolves; a URI with a scheme: listed not checked; the definition's own id: resolves, as an id the definition declares; a folder: no destination | listed | rewritten, exit 0; then resolves | n/a |
| 32 | Any definition string `x.md#a`, `x.md#/a` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | n/a |
| 33 | Entrypoint `uri` against the basis | live: resolves; dead: breach | listed | n/a | n/a |
| 34 | Any form in a release, evidence or superseded record | live: resolves; dead: dead, not reported | listed | kept, exit 0 | not recorded |
| 35 | Any form in a generated region | no destination | not listed | untouched, exit 0 | n/a |
| 36 | Any form between marker lines outside their writer's place or form: a frame pair on another page, a marker with spaces beside it, a bootstrap block in a file that is no declared target | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 37 | Id form → an id the names record lists as withdrawn | breach; the message says it was withdrawn and names no command | listed | refused, exit 2 | kept withdrawn |
| 38 | Declaration of an id the names record lists as withdrawn, at a heading, a list item or a row of an Id column | breach; after `--restore`, resolves | n/a | n/a | kept withdrawn and listed as declared again, exit 1; with `--restore`, ids recorded |
| 39 | Id form → another id of a form whose every id is withdrawn | breach | listed | n/a | n/a |

## Traceability

Requirement items are cited by their words under the [Reference Binding Requirement](../../specification/requirements/README.md#reference-binding-requirement).

| Requirement | Design element | Code unit | Test |
|---|---|---|---|
| an authored page names no release version, content digest, section number, ordinal position or line range, and its headings carry no numbers | breach kinds; scan | `reference_binding._scan_segment`, `_scan_found` | `EachKind`, `BreachesAndNotes`, `MissedVersionForms` |
| each exact identity has one binding place the definition holds or locates | place: binding place, located binding place | `reference_binding._place`, `definition_surfaces` | `PlacesByKind`, `LocatedOutsideSurfaces` |
| exact values appear only in binding places, generated records, evidence and a release's record | place exemptions | `reference_binding.PLACE_EXEMPTIONS` | `GeneratedPlaces`, `EvidenceByDeclaration`, `SupersededRecords` |
| a cited element keeps its id or heading; an id is never renumbered or reused | resolve; dead citation; double declaration; names record; the withdrawn set and its law | `reference_binding._Targets`, `_dead_ids`, `_declarations`, `check_references`, `record_names`, `_read_names`, `_merged_names` | `DeadIds`, `OneDeclarationPerId`, `NamesRecord`, `WithdrawnIds`, outcome rows 37, 38 and 39; an id given to another element before its drop, or after a restore, is not detected, as [Withdrawn ids](#withdrawn-ids) states |
| the name of a file states its purpose | breach kind version in a name | `reference_binding._scan_segment` | `EachKind` |
| a repetition is generated and marked | region: generated region, by the marker contract; place: generated record | `reference_binding._skip_lines`, `_marked_region`, `_place` | `GeneratedByDeclaration`, `GeneratedPlaces`, `ScopeFindings.test_a_marker_opens_a_generated_region_only_in_its_writers_place_and_form` |
| the adoption clause | standing | `reference_binding.standing`, `exit_status` | `Adoption` |
| the manager checks pages, reports each breach by kind, learns surfaces from the definition and exempt places by kind, and keeps no list of waived files | check; surface; place | `reference_binding.check_references`, `definition_surfaces`, `_read_pages` | `NewProjectSteelThread`, `NoSilencing`, `DeclaredPlacesHideNoPage` |
| none | cited | `reference_binding.cited_by` | `CitedTargets` |
| none; the check judges renames by the record | names record | `reference_binding.record_names` | `NamesRecord` |
| none | retarget | `retarget.retarget` and its plan | `Retarget`, `RetargetChangesOnlyThePath`, `ScopeProperties` |
| none | retarget: the names record's entries of the pages a move names, and no other | `retarget._record_changes`; `reference_binding._drop_refusal` | `RetargetNamesRecord` |
| none | retarget: a moved text's own links, decided by the message's predicate | `retarget._own_links`; `reference_binding._Moved.unknown` | `ScopeFindings.test_a_page_and_a_file_moved_together_by_hand_keep_their_link`, `ScopeProperties.test_no_command_a_message_names_turns_a_live_citation_dead`, `ScopeFindings.test_f3_a_moved_pages_dead_link_stays_dead_and_reported` |
| none | message: named command | `reference_binding._located_advice`, `_gone_advice`, `_Moved` | `Messages`, `RepairsTheMessagesName`, `ScopeFindings` |
| none | message and move decide by one predicate, for a declared page | `reference_binding._Moved.left_as_written`; `retarget.retarget`, `_plan` | `ScopeFindings.test_a_declared_page_moved_by_hand_with_a_fragment_it_never_held_names_no_command`, `ScopeFindings.test_a_declared_page_moved_by_hand_with_a_recorded_fragment_names_retarget_which_rewrites_its_path` |
| the manager checks pages | cited reads ids as the check reads them | `reference_binding.cited_by`, `_cited_target`, `_id_lines` | `ScopeFindings.test_cited_lists_an_id_only_where_the_check_reads_it` |
| the manager checks pages | classification across every reader | `reference_binding._citations` and each reader | `ScopeProperties.test_a_every_line_has_one_outcome_across_all_readers` |
| the manager checks pages | an error of any kind exits 2 | `cli.main` | `ScopeFindings.test_an_error_other_than_the_managers_own_exits_2` |
