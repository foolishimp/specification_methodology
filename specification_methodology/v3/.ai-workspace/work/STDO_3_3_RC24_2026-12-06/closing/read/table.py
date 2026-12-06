"""rc.24 work: the statement read's table. The page and the Reference check section at the freeze are read into
skeleton-24.json (statements.py). Each statement whose section and text equal a statement of rc.23's read
(rc.23-work/read/out/statement-read.json) keeps that row's mapping. A row is read again where it can have changed: every
statement of a section the increment edited (the section's text differs from rc.23's freeze), every statement that
names `retarget`, the names record or the parser, and every row a probe holds, all the probes being run again on the
freeze's source. Every other row is carried from rc.23's read by reference to rc.23's freeze. A statement with no equal
in rc.23's read is mapped here by hand (HAND). usage: table.py <head> <tests> <out.md> <out.json>"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).parent
C = Path('/Users/jim/src/apps/specification_methodology-3.3-candidates')
R = Path('/Users/jim/src/apps/specification_methodology-3.3')
RC23_FREEZE = '058caa64560747879504dcd697c017b1fca52814'
HEAD, TESTS = sys.argv[1], sys.argv[2]
OLD = json.loads((C / 'rc.23-work/read/out/statement-read.json').read_text())['rows']
NEW = json.loads((HERE / 'out/skeleton-24.json').read_text())
PAGE = 'specification_methodology/v3/build_tenants/common-design/reference-tooling.md'
STANDARD = 'specification_methodology/v3/build_tenants/common/standards/PRODUCT_DEFINITION.md'
P = 'read-probes-24-at-' + HEAD + '.txt'
ROW = 'ScopeTable.test_each_row_on_real_files'
ENOUGH = 'RetargetLaws.test_retarget_rewrites_enough_over_every_move'
LAW = 'RetargetNamesRecord.test_the_law_over_every_move_the_outcome_table_runs'
SECTION = 'SectionMoves.test_a_section_move_carries_its_sub_headings'
CORE = 'CoreValues.test_the_mapping_is_total_over_the_declared_outcomes'
UNITS = 'DesignCodeUnits.test_every_code_unit_a_design_page_names_exists'
NAMES = 'names_probe.py (names-probe.json): each test the statement names exists'
U4_PROBES = f'sub_heading_names, sub_heading_cited, sub_heading_collision, sub_heading_found ({P})'
U4_NOTE = ('U4, in this increment: design 970ee245d and 79d61be6e, tests 76ba5de37 and 655a8d26e, code c2700b16d; the '
           'tests failed first on 76ba5de37\'s archive (tf/tests-first-archive-76ba5de37-U4.log)')
U2_NOTE = ('U2, in this increment: design 6d9dec508 and f3813a730, tests 991bb9171, 0cfedd031 and b7ea30be6, code '
           '17b4f1f44; the tests failed first on 0cfedd031\'s archive (tf/tests-first-archive-0cfedd031-U2.log) and '
           'b7ea30be6\'s on the page before f3813a730 (tf/tests-first-archive-b7ea30be6-CoreValues-on-page-17b4f1f44.log)')
U1_NOTE = ('U1, in this increment: design 9988f93a9, tests 924628b17 and 25968fe17, code 7b753d338; the test failed '
           'first on 924628b17\'s and 25968fe17\'s archives (tf/tests-first-archive-924628b17-ParsedOnce.log, '
           'tf/tests-first-archive-25968fe17-ParsedOnce*.log)')
CV_VALUE = (f'{CORE}: the row is the operation\'s declared outcome and its value one core value', 'the value is the '
            'design\'s declaration, which a consumer applies; no code computes it; ' + U2_NOTE)
CV_OUTCOME = (f'{CORE}: the outcome is one the code declares (reference_binding.OUTCOMES, retarget.OUTCOMES) and '
              'has this one row; an item outcome is a list the operation\'s result holds as the code emits it',
              U2_NOTE)

# statements with no equal in rc.23's read, mapped by hand: id -> (class, held, note); a range D1-D2 maps each id
HAND = {
    'D023': ('test', f'ParsedOnce.test_each_page_text_is_parsed_once_per_process; parses_by_cache, '
                     f'parses_by_cache_600 ({P})', U1_NOTE),
    'D161': ('test', f'{SECTION}, {LAW}, RetargetNamesRecord.test_each_change_is_listed_and_a_dry_run_lists_the_same',
             'a name kept: ' + U4_NOTE),
    'D223': ('test', f'{SECTION}, {ENOUGH}, {ROW} (outcome rows 81 to 85)', U4_NOTE),
    'D231': ('test', UNITS, ''),
    'D232': ('probe', NAMES, ''),
    'D237': ('test', CORE, U2_NOTE),
    'D238': ('test', CORE, U2_NOTE),
    'D239': ('test', f'{CORE}; CommandLine.test_text_by_default_json_by_flag_and_the_exit_states_the_verdict', U2_NOTE),
    'D240': ('test', CORE, U2_NOTE),
    'D241': ('test', f'{CORE}; core_values_absent ({P})', U2_NOTE),
    'D242': ('nonclaim', '', 'the predicates the mapping reads; a declaration'),
    'D243': ('test', f'{CORE}, {UNITS}', U2_NOTE),
    'D244': ('test', f'{CORE}; resolved_not_listed ({P}), a resolving link and a code span with no destination, '
                     'no list naming the page; SupersededRecords.test_a_superseded_record_keeps_its_history_and_an_active_one_is_checked, '
                     'a dead citation a record keeps, reported in no list', U2_NOTE),
    'D245': ('nonclaim', '', 'lead-in'),
    'D246': ('probe', NAMES, ''),
    'D330': ('test', f'{ENOUGH}, {SECTION}', U4_NOTE),
    'D332': ('probe', NAMES, ''),
    'D344': ('test', f'{LAW}, {SECTION}', U4_NOTE),
    'D345': ('test', f'{SECTION}; sub_heading_collision ({P})', U4_NOTE),
    'D346': ('test', f'{LAW}, RetargetNamesRecord.test_the_named_command_leaves_the_record_current_for_the_moved_names',
             'rc.23\'s D321, its clause on a moved section\'s names restated'),
    'D353': ('probe', NAMES, ''),
    'D412': ('test', f'{CORE}; NamesAPageNoLongerHolds.test_a_mention_keeps_no_name, '
                     'ScopeFindings.test_f4_retarget_keeps_a_name_a_mention_still_names', U2_NOTE),
    'D443': ('test', f'{ROW} (outcome rows 79, 80 and 82), {ENOUGH}, {SECTION}; own_link_to_old_page, '
                     f'own_link_same_folder, sub_heading_collision ({P})', 'rc.23\'s D418 with the carried name held '
                     'by the page the section went to; ' + U4_NOTE),
    'D464': ('test', f'{SECTION}, {ROW} (outcome rows 81 to 85); {U4_PROBES}', U4_NOTE),
    'D465': ('test', f'{SECTION}; {U4_PROBES}', U4_NOTE),
    'D466': ('test', f'{SECTION} (a named receiver and one found), {ROW} (outcome row 84); sub_heading_found ({P})',
             U4_NOTE),
    'D467': ('test', f'{SECTION} (two holders), {ROW} (outcome row 85); no_record_carries_nothing ({P})', U4_NOTE),
    'D468': ('test', f'{SECTION}, {UNITS}', U4_NOTE),
    'D469': ('test', f'{SECTION}, {ROW} (outcome rows 81, 83 and 84); sub_heading_names ({P})', U4_NOTE),
    'D470': ('test', f'{SECTION} (numbering holds, numbers them, old numbered them), {ROW} (outcome row 82); '
                     f'sub_heading_collision ({P})', U4_NOTE),
    'D471': ('nonclaim', '', 'lead-in'),
    'D472': ('test', f'{SECTION}, {ENOUGH}, {LAW}, {ROW} (outcome rows 81, 83 and 84); sub_heading_cited ({P})', U4_NOTE),
    'D473': ('test', f'{SECTION}, {ROW} (outcome row 82); sub_heading_collision ({P})', U4_NOTE),
    'D476-D487': ('test', f'{SECTION}, {ROW} (outcome rows 81 to 85)', 'a cell of the case table; ' + U4_NOTE),
    'D488': ('probe', NAMES, ''),
    'D224': ('test', f'{ENOUGH} (LawBench.own_links: a link to a carried name held under another anchor listed), '
                     f'{SECTION}; own_link_to_old_page, own_link_same_folder, sub_heading_collision ({P})',
             'rc.23\'s D224, read again by hand at ad35b9e52 and found not held: U4 leaves a section\'s own link to a '
             'name it carried that the page it went to holds under another anchor not changed, under the rule anchor; '
             'repaired in the design by 3fb8f3959, the link set aside and decided as every citation of the name is'),
    'D474': ('probe', f'sub_heading_renamed ({P})', 'U4: the carrier\'s case of a heading renamed in the move, stated by '
             '3fb8f3959; ' + U4_NOTE),
    'D475': ('probe', f'sub_heading_renamed ({P}): retarget exits 0, lists nothing, the old page keeps the name, the '
                      'check reports the citation and the record\'s line dead and, uncited, the record not current',
             'U4, stated by 3fb8f3959'),
    'P131': ('test', f'{LAW}, {SECTION}, {ROW} (outcome rows 81 and 84)', 'U4: rc.23\'s P131 restated (79d61be6e); '
                     + U4_NOTE),
}
# statements rc.23's read found not held whose text is unchanged, read again here: new id -> (class, held, note)
UNHELD_SAME = {
    'D227': ('test', f'{LAW}, {SECTION}, RetargetNamesRecord.test_each_change_is_listed_and_a_dry_run_lists_the_same',
             'rc.23\'s D226, not held there (U4): the law now names a moved section\'s carried names; ' + U4_NOTE),
}
for d in range(247, 303):
    HAND[f'D{d}'] = ('test',) + (CV_OUTCOME if d % 2 else CV_VALUE)

TOPIC = re.compile(r'retarget|names record|record-names|record_names|\bpars(?:e|er|es|ed|ing)\b|commonmark|markdown-it',
                   re.I)


def ids(spec):
    a, _, b = spec.partition('-')
    if not b:
        return [a]
    return [f'{a[0]}{n:03d}' for n in range(int(a[1:]), int(b[1:]) + 1)]


hand = {}
for spec, entry in HAND.items():
    for i in ids(spec):
        hand[i] = entry


def section_key(where):
    w = re.sub(r', (paragraph|quoted message) at line \d+.*$', '', where)
    return w.split(', row')[0]


def key(s):
    return (section_key(s['where']), s['text'])


def sections(text, prefix=''):
    out, name, body = {}, None, []
    for line in text.splitlines():
        if line.startswith('#'):
            if name is not None:
                out[name] = '\n'.join(body)
            name, body = line.lstrip('# ').strip(), []
        elif name is not None:
            body.append(line)
    if name is not None:
        out[name] = '\n'.join(body)
    return out


def show(rev, path):
    return subprocess.run(['git', '-C', str(R), 'show', f'{rev}:{path}'], capture_output=True, text=True,
                          check=True).stdout


old_sec = {**sections(show(RC23_FREEZE, PAGE)), **{('P', k): v for k, v in sections(show(RC23_FREEZE, STANDARD)).items()}}
new_sec = {**sections(show(HEAD, PAGE)), **{('P', k): v for k, v in sections(show(HEAD, STANDARD)).items()}}
EDITED = sorted(k if isinstance(k, str) else 'PRODUCT_DEFINITION, ' + k[1] for k in new_sec
                if old_sec.get(k) != new_sec[k])


def edited(part, where):
    s = section_key(where)
    if s.startswith('Outcome table') or s.startswith('Traceability'):
        s = s.split(',')[0]
    return (s if part == 'design' else 'PRODUCT_DEFINITION, ' + s) in EDITED


def generated(item):
    where = item['where']
    col = where.rsplit(', ', 1)[1]
    if where.startswith('Outcome table, row'):
        row = re.match(r'Outcome table, row (\d+)', where).group(1)
        if col == 'Form → target':
            return ('nonclaim', '', f'the case outcome row {row} builds (ScopeTable\'s row_{row}); a case, not a '
                                    'behaviour of the code')
        return ('test', f'{ROW}, outcome row {row}, this cell asserted', 'outcome-table cell')
    if where.startswith('Traceability, row'):
        if col == 'Code unit':
            return ('test', UNITS, '')
        if col == 'Test':
            return ('probe', NAMES, '')
        return ('nonclaim', '', 'names a design element stated and read above')
    return None


# rc.24: tests whose helpers changed since rc.23's freeze (changed_tests.txt), and code units that changed
# (closing/changed_units.txt, and commonmark.parse and html_page, whose decorators alone changed)
AT_RISK_HELD = re.compile(r'RetargetLaws|RemedyLaw|LawBench|test_the_design_page_is_the_tables_one_source')
AT_RISK_TEXT = re.compile(r'_own_links|_plan\b|_record_changes|retarget\.retarget|commonmark\.parse|html_page|\bparse\b')


def at_risk_note(held, text, nid):
    why = []
    if 'RemedyLaw' in held:
        why.append('RemedyLaw changed only by adding rows 81, 82 and 85 to NOT_MECHANICAL')
    if re.search(r'RetargetLaws|LawBench', held):
        why.append('the law bench now reads the declared carrier (LawBench.carried, own_links, enough), a widening for '
                   'rows 81 to 85; rows 1 to 80 unchanged')
    if 'test_the_design_page_is_the_tables_one_source' in held:
        why.append('the table now runs rows 1 to 85')
    if AT_RISK_TEXT.search(text):
        why.append('names a code unit changed since rc.23\'s freeze')
    extra = {'P126': ' The own link U4 leaves not changed is listed, as P128 and P133 state for the links an anchor '
                     'decides, the reading rc.23\'s read gave this sentence.'}.get(nid, '')
    return 'read by hand against the code at ad35b9e52 (' + '; '.join(why) + '): holds.' + extra


rows = []
for part, prefix in (('design', 'D'), ('standard', 'P')):
    old = [r for r in OLD if r['id'][0] == prefix]
    new = NEW[part]
    sm = difflib.SequenceMatcher(a=[key(s) for s in old], b=[key(s) for s in new], autojunk=False)
    carried = {}
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                carried[new[j1 + k]['id']] = old[i1 + k]
    for item in new:
        nid, o = item['id'], carried.get(item['id'])
        if o is None:
            entry = hand.get(nid) or generated(item)
            if entry is None:
                raise SystemExit(f'unmapped statement {nid}: {item["where"]}: {item["text"][:80]}')
            cls, held, note = entry
            if cls == 'test' and note == 'outcome-table cell' and re.match(r'Outcome table, row 8[1-5]', item['where']):
                note = 'outcome-table cell; ' + U4_NOTE
            how = 'new'
        else:
            if o['class'] == 'unheld':
                # a statement rc.23 found not held, its text unchanged: read again here, by hand
                assert nid in UNHELD_SAME, (nid, o['id'])
                cls, held, note = UNHELD_SAME[nid]
                how = 'reread'
            else:
                cls, held, note = o['class'], o['held'], o['note']
                reread = edited(part, item['where']) or bool(TOPIC.search(item['text'])) or cls == 'probe'
                how = 'reread' if reread else 'carried'
            if cls == 'probe' and re.search(r'read-probes-[\w.-]+\.txt', held):
                held = re.sub(r'read-probes-[\w.-]+\.txt', P, held)
        if how in ('reread', 'carried') and (AT_RISK_HELD.search(held) or AT_RISK_TEXT.search(item['text'])):
            how = 'read by hand'
            note = (note + '; ' if note else '') + at_risk_note(held, item['text'], nid)
        rows.append({'id': nid, 'where': item['where'], 'text': item['text'], 'class': cls, 'held': held,
                     'note': note, 'how': how, 'rc23_id': o['id'] if o else '',
                     'rc23_result': o.get('result', '') if o else ''})

counts = {c: sum(1 for r in rows if r['class'] == c) for c in ('test', 'probe', 'nonclaim', 'unheld')}
assert sum(counts.values()) == len(rows), counts
how = {h: sum(1 for r in rows if r['how'] == h) for h in ('new', 'read by hand', 'reread', 'carried')}
by_part = {p: {c: sum(1 for r in rows if r['class'] == c and r['id'][0] == p) for c in counts} for p in 'DP'}


def result(r):
    c = r['class']
    if r['how'] == 'carried':
        if c == 'test':
            return (f'carried: held at rc.23\'s freeze {RC23_FREEZE} by the named test (rc.23\'s read; whole suite, '
                    '595 tests, OK); the test passes here too (whole suite on ' + HEAD + f', {TESTS} tests, OK)')
        return f'carried: no behaviour of the code stated (rc.23\'s read at its freeze {RC23_FREEZE})'
    if c == 'test':
        return f'holds: the named test passes (whole suite on {HEAD}, {TESTS} tests, OK)'
    if c == 'probe':
        return f'holds: the probe\'s output agrees (run on {HEAD}\'s source)'
    if c == 'nonclaim':
        return 'no behaviour of the code stated'
    return 'not held, listed in OPEN_FOR_OWNER.md'


def cell(text, n=320):
    text = text.replace('|', '\\|')
    return text if len(text) <= n else text[:n] + '…'


for r in rows:
    r['result'] = result(r)
out_md, out_json = Path(sys.argv[3]), Path(sys.argv[4])
lines = [
    '# The statement read of rc.24',
    '',
    'Every statement of the reference tooling design page (`build_tenants/common-design/reference-tooling.md`) and '
    'every sentence of PRODUCT_DEFINITION, Reference check (`build_tenants/common/standards/PRODUCT_DEFINITION.md`, '
    'from `### Reference check` to the next section), at the freeze, as rc.23\'s read split them '
    '(`rc.24-work/read/statements.py`); D numbers the design page\'s, P the standard\'s, in page order. A row is '
    f'read again where it can have changed: every statement of a section this increment edited ({len(EDITED)}: '
    + '; '.join(EDITED) + '), every statement that names `retarget`, the names record or the parser, and every row a '
    'probe holds, every probe being run again on the source of ' + HEAD + ', which equals the freeze\'s. A statement '
    'rc.23\'s read holds with the same section and text and none of these is carried: its result is rc.23\'s, read '
    f'at rc.23\'s freeze {RC23_FREEZE} (`../../STDO_3_3_RC23_2026-12-06/closing/statement-read.md`, its id in the '
    'last column where it differs). A statement with no equal in rc.23\'s read is read here for the first time.',
    '',
    f'Counts: {len(rows)} statements ({sum(by_part["D"].values())} of the design page, {sum(by_part["P"].values())} '
    f'of the standard). Held by a test: {counts["test"]}. Held by a probe: {counts["probe"]}, each run. No behaviour '
    f'of the code stated: {counts["nonclaim"]}. Not held: {counts["unheld"]}. The four sum to the total.',
    '',
    f'Read here: {how["new"]} new or changed statements, each read against the code; {how["read by hand"]} with '
    'rc.23\'s text whose holder\'s helpers changed since rc.23\'s freeze (RemedyLaw, the law bench, the table\'s '
    'row range) or whose text names a code unit that changed, each read against the code at ad35b9e52, whose '
    'source this head\'s equals; '
    f'{how["reread"]} read again by running their holders; carried from rc.23: {how["carried"]}.',
    '',
    f'By page: the design page: test {by_part["D"]["test"]}, probe {by_part["D"]["probe"]}, nonclaim '
    f'{by_part["D"]["nonclaim"]}, unheld {by_part["D"]["unheld"]}; the standard: test {by_part["P"]["test"]}, probe '
    f'{by_part["P"]["probe"]}, nonclaim {by_part["P"]["nonclaim"]}, unheld {by_part["P"]["unheld"]}.',
    '',
    'rc.23\'s 28 statements not held: U1 (D023), U4 (D226, D320, P131) and U2 (D232, D233, the odd ids D235 to D275, '
    'D387). Each is restated by its ruling or its text is unchanged, and each is held now: D023 (U1); D161, D223, '
    'D227 (rc.23\'s D226, its text unchanged), D330, D344 to D346, D443, D464 to D488, P131 and outcome rows 81 to 85 '
    '(U4); the Core values section, D237 to D302, and D412 (U2). rc.23\'s table of operation, predicate, outcome '
    'and core value, under Operations, is now the Core values section\'s table, one row for each outcome the code '
    'declares.',
    '',
    'What "read again" is: the row\'s text equals rc.23\'s, so its mapping to a test or a probe is rc.23\'s, and '
    'the holder was run again on this source: the whole suite and every probe. It is not a new judgment of the text '
    'against the code. A "new" row was read against the code and mapped here (HAND in `table.py`, or the outcome '
    'table\'s and the traceability table\'s generated mapping).',
    '',
    f'Probe outputs: `{P}`, every case of `read_probes.py` on the source of {HEAD}; `names-probe.json`, every test '
    'and code name the page and the standard name; `rules-reached.json`, the Move items rules the two modules\' '
    'tests reach. Statement texts longer than 320 characters are cut with an ellipsis.',
    '',
    '| Id | Statement | Where | Held by | Result | Note | How | rc.23 id |',
    '|---|---|---|---|---|---|---|---|',
]
for r in rows:
    lines.append(f'| {r["id"]} | {cell(r["text"])} | {cell(r["where"], 160)} | {cell(r["held"]) or "—"} | '
                 f'{r["result"]} | {cell(r["note"]) or "—"} | {r["how"]} | '
                 f'{r["rc23_id"] if r["rc23_id"] != r["id"] else ""} |')
out_md.write_text('\n'.join(lines) + '\n', encoding='utf-8')
out_json.write_text(json.dumps({'counts': counts, 'how': how, 'by_page': by_part, 'edited_sections': EDITED,
                                'rows': rows}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print(json.dumps({'statements': len(rows), 'counts': counts, 'how': how, 'edited': EDITED}, indent=1))
