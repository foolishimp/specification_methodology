#!/usr/bin/env python3
"""Write the authored sources of both indexes from the rc.7 indexes and the heading map (conv.json).

usage: author.py <conv.json> <purpose_context dir>

Rule objects are copied from the rc.7 INDEX.json unchanged except: their
source_refs become the named grounds of conv.json, and the three rule texts
that carried a position are rewritten to name it (W39, S01, U09). W39 lists
its verbatim quotation of ACTIVATION, Transition evidence as it reads now.
Purposes lose the release name; nothing else in a purpose changes.
"""
import json, sys
from pathlib import Path

IDX = Path('/Users/jim/src/apps/specification_methodology-3.3/purpose_context/skills/stdo-context/indexes')
OLD = {'stdo-sdlc-workflow': 'stdo-3.3.0-rc.7-sdlc-workflow-v1',
       'stdo-python-pure-refactor': 'stdo-3.3.0-rc.7-python-pure-refactor-v2'}
SUBJECT = {'stdo-sdlc-workflow': 'urn:purpose-context:corpus:stdo:sdlc-workflow',
           'stdo-python-pure-refactor': 'urn:purpose-context:corpus:stdo:python-refactoring-closure'}

OLD_QUOTE = ("A reviewable transition identifies the exact candidate and its authors, adopted contributions included"
             " (EVALUATION §3), the affected relations, the changed realisation paths, the authority paths added or"
             " removed, the retained and open seams, the focused proof, any required integration proof, the explicit"
             " non-changes, and any assessor's recommended disposition, with the decision owner's beside it once one is"
             " made (§3). Consumers choose the representation.")
NEW_QUOTE = ("A reviewable transition identifies the exact candidate and its authors, adopted contributions included"
             " (EVALUATION, Independent assessment), the affected relations, the changed realisation paths, the authority"
             " paths added or removed, the retained and open seams, the focused proof, any required integration proof, the"
             " explicit non-changes, and any assessor's recommended disposition, with the decision owner's beside it once"
             " one is made (Step results and disposition). Consumers choose the representation.")
TEXT_EDITS = {
    'W39': [('text', OLD_QUOTE, NEW_QUOTE)],
    'S01': [('precedence', '(DESIGN_MODULE 1866-1876)', '(DESIGN_MODULE, Opportunistic optimisation)')],
    'U09': [('text', 'the stricter source test (sections 4–10, no failure pattern, all review questions answered from design)',
             'the stricter source test (Process model, State transitions, Effect membrane, Carrier binding, Continuation and'
             ' replay, View shape and Type sharing hold, no failure pattern, all review questions answered from design)')],
}
PURPOSE_EDITS = {
    'stdo-sdlc-workflow': ('The selected guidance belongs to exact native STDO 3.3.0-rc.7;',
                           'The selected guidance belongs to the exact native method release this index binds;'),
    'stdo-python-pure-refactor': ('Construct the applicable STDO 3.3.0-rc.7 method constraints',
                                  'Construct the applicable method constraints of the selected STDO release'),
}


def encoded(value):
    return (json.dumps(value, indent=2, sort_keys=True, ensure_ascii=False) + '\n').encode()


def main(conv_path, product):
    conv = json.load(open(conv_path))
    product = Path(product)
    catalog = {e['id']: e for e in json.load(open(IDX / 'CATALOG.json'))['entries']}
    for ident, old_id in OLD.items():
        index = json.load(open(IDX / old_id / 'INDEX.json'))
        sources = json.load(open(IDX / old_id / 'SOURCES.json'))
        purpose = json.load(open(IDX / old_id / 'PURPOSE.json'))
        mapped = {r['id']: r for r in conv[old_id]}
        rules = []
        for rule in index['rules']:
            value = {k: v for k, v in rule.items() if k != 'source_refs'}
            names = []
            for rng in mapped[rule['id']]['ranges']:
                for name in rng['grounds']:
                    if name not in names:
                        names.append(name)
            value['grounds'] = names
            for field, old, new in TEXT_EDITS.get(rule['id'], []):
                if field == 'text':
                    assert value['text'].count(old) == 1, rule['id']
                    value['text'] = value['text'].replace(old, new)
                else:
                    hits = [p for p in value['precedence'] if old in p['reason']]
                    assert len(hits) == 1, rule['id']
                    hits[0]['reason'] = hits[0]['reason'].replace(old, new)
            if rule['id'] == 'W39':
                value['quotes'] = [NEW_QUOTE]
            rules.append(value)
        old_desc, new_desc = PURPOSE_EDITS[ident]
        assert purpose['description'].count(old_desc) == 1
        purpose['description'] = purpose['description'].replace(old_desc, new_desc)
        doc = {'profile': 'purpose-context.authored-rules/1', 'index_id': ident, 'subject_id': SUBJECT[ident],
               'description': purpose['description'],
               'members': [{'id': f['id'], 'path': f['path']} for f in sources['files']],
               'family_guard': catalog[old_id]['family_guard'], 'rules': rules,
               'source_coverage': [{'source_id': c['source_id'], 'status': c['status'], 'reason': c['reason']}
                                   for c in index['source_coverage']],
               'unresolved': [{'text': u['text'], 'material': u['material']} for u in index['unresolved']]}
        assert all(not u['source_refs'] for u in index['unresolved'])
        out = product / 'authoring' / ident
        out.mkdir(parents=True, exist_ok=True)
        (out / 'RULES.json').write_bytes(encoded(doc))
        (out / 'PURPOSE.json').write_bytes(encoded(purpose))
        print(ident, len(rules), 'rules', sum(len(r['grounds']) for r in rules), 'grounds')


if __name__ == '__main__':
    main(*sys.argv[1:3])
