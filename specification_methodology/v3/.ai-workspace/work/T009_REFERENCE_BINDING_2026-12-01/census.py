#!/usr/bin/env python3
"""Count reference-binding breaches in the method payload, by member and kind; decides nothing.

usage: census.py [--root DIR] [--out FILE] [--detail]

DIR is the payload root (default: specification_methodology/v3/build_tenants/common next to this
work directory). Every file under it is a member. The kinds follow SPEC_METHOD, Reference binding:

  a  release or version name: x.y.z with an optional rc suffix, a release URI, or a version-line
     name such as "STDO 3.3" (outside a name counted under d);
  b  content digest: 64-hex digests, 40-hex commit identities, and short or abbreviated hex
     identities of 7 to 12 characters holding both a digit and a letter;
  c  positional reference: a section sign with a number, "section N", a link whose fragment is the
     slug of a numbered heading, "step/item/row/route/... N", an ordinal word naming a part, and a
     line number or range;
  d  version inside a file, index, directory or artifact name.

Each member has a kind, so a check can exempt owners of exact identity by kind, not by file list:
generated (frame pages, written by generate_frames.py from FRAME_INPUTS.json), manifest (the frame
manifest: generated fields are exempt, authored text fields are counted), generated-region (the
README regions between the generator's markers), release-record (the release note), binding-template
(the Product Definition template), template (copied into a project), schema, authored. Counts in
fenced code blocks are reported apart. Patterns are heuristics: a count is a candidate for reading,
not a finding; --detail lists every match with its line.

The headings census reports, per Markdown member, how many headings carry a number, how many carry
an id (such as RF-001, AC-002, UP-012, PC-01) and, for each section-sign reference, whether a
number-to-heading map of the member it names resolves it (mechanical) or it needs reading (a range,
an unnamed or unresolvable member, or a number with no numbered heading).
"""
import argparse
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_ROOT = HERE.parents[2] / 'build_tenants' / 'common'

VERSION = re.compile(r'(?<![\w.])v?\d+\.\d+\.\d+(?:-rc\.\d+|rc\d+)?(?![\w])')
LINE_NAME = re.compile(r'\b(?:STDO|[Ll]ine|[Rr]elease|[Vv]ersion|[Bb]asis)\s+v?\d+\.\d+(?![.\d])')
NAME_WITH_VERSION = re.compile(
    r'[A-Za-z0-9_%/.:-]*?(?:'
    r'[-_/]v?\d+[._]\d+[._]\d+(?:-?rc\.?\d+)?[A-Za-z0-9_%.-]*\.(?:json|zip|whl|txt|md|py|tar\.gz|html)'
    r'|[A-Za-z][A-Za-z0-9]*_\d+_\d+(?:_\d+)?\.md'
    r'|[a-z0-9]+(?:-[a-z0-9]+)*-v\d+(?![\w.])'
    r'|(?:releases|stdo-[a-z-]+)[-/]v?\d+\.\d+\.\d+(?:-rc\.\d+|rc\d+)?/'
    r')')
DIGEST64 = re.compile(r'(?<![0-9a-fA-F])[0-9a-f]{64}(?![0-9a-fA-F])')
COMMIT40 = re.compile(r'(?<![0-9a-fA-F])[0-9a-f]{40}(?![0-9a-fA-F])')
SHORTHEX = re.compile(r'(?<![0-9A-Za-z_-])[0-9a-f]{7,12}(?:…[0-9a-f]{4,12})?(?![0-9A-Za-z_])')
SECTION_SIGN = re.compile(r'§\s*\d+(?:\.\d+)*')
SECTION_WORD = re.compile(r'\b[Ss]ections?\s+\d+(?:\.\d+)*\b')
NUMBERED_LINK = re.compile(r'\]\([^)\s]*#\d[^)\s]*\)')
NUMBERED_PART = re.compile(
    r'\b(?:[Ss]teps?|[Ii]tems?|[Rr]ows?|[Rr]outes?|[Rr]ules?|[Pp]aragraphs?|[Cc]lauses?|[Qq]uestions?|'
    r'[Cc]riteri(?:on|a)|[Pp]arts?|[Dd]iscriminators?|[Ss]tages?|[Pp]hases?)\s+\d+\b')
ORDINAL = re.compile(
    r'\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last)\s+'
    r'(?:rows?|items?|steps?|sections?|paragraphs?|bullets?|routes?|clauses?|sentences?|columns?|lines?|'
    r'parts?|headings?|subsections?)\b')
LINES = re.compile(r'\blines?\s+\d+(?:\s*(?:-|–|to)\s*\d+)?\b')
HEADING = re.compile(r'^(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$')
NUMBERED_HEADING = re.compile(r'^(\d+(?:\.\d+)*)[.)]?\s')
ID_IN_HEADING = re.compile(r'\b(?:[A-Z]{2,}(?:-[A-Z]+)*-\d{2,3}[A-Z]?|STDO-[A-Z]+-\d{3})\b')
FENCE = re.compile(r'^[ ]{0,3}(`{3,}|~{3,})')
SIGN_REF = re.compile(
    r'(?:\b([A-Z][A-Z_]+(?:\.md)?)\s*,?\s*)?§\s*(\d+)(?:\.\d+)*'
    r'(\s*(?:to|-|–)\s*§?\s*\d+)?')

KINDS = {
    'a': ('version', 'line_name'),
    'b': ('digest64', 'commit40', 'short_hex'),
    'c': ('section_sign', 'section_word', 'numbered_anchor_link', 'numbered_part', 'ordinal', 'line_ref'),
    'd': ('name_with_version',),
}
MANIFEST_GENERATED_KEYS = {'owner_sha256', 'section_sha256', 'sha256', 'bytes', 'size', 'common_bytes',
                           'adoption_pairs', 'rows', 'total', 'routes_bytes', 'read_first_bytes',
                           'binds_outside_routes_bytes', 'adopt_alone_bytes', 'first_alone',
                           'second_alone', 'second_after_first', 'first_after_second'}


def member_kind(rel):
    if rel.startswith('standards/frames/') and rel.endswith('.md'):
        return 'generated'
    if rel == 'standards/frames/FRAME_INPUTS.json':
        return 'manifest'
    if rel == 'release/release-note.md':
        return 'release-record'
    if rel == 'standards/templates/PRODUCT_DEFINITION_TEMPLATE.json':
        return 'binding-template'
    if rel.startswith('standards/templates/'):
        return 'template'
    if rel.startswith('standards/schemas/'):
        return 'schema'
    return 'authored'


def scan_text(lines, base_line=1):
    """[(category, line, match, in_code)] over a list of text lines."""
    out, fence = [], None
    for n, line in enumerate(lines, base_line):
        m = FENCE.match(line)
        if m:
            mark = m[1][:1]
            fence = mark if fence is None else (None if fence == mark else fence)
            in_code = True
        else:
            in_code = fence is not None
        taken = []
        for x in NAME_WITH_VERSION.finditer(line):
            out.append(('name_with_version', n, x.group(0), in_code))
            taken.append(x.span())

        def free(span):
            return not any(s <= span[0] < e for s, e in taken)
        for x in VERSION.finditer(line):
            if free(x.span()):
                out.append(('version', n, x.group(0), in_code))
        for x in LINE_NAME.finditer(line):
            out.append(('line_name', n, x.group(0), in_code))
        d64 = [x.span() for x in DIGEST64.finditer(line)]
        for x in DIGEST64.finditer(line):
            out.append(('digest64', n, x.group(0), in_code))
        for x in COMMIT40.finditer(line):
            out.append(('commit40', n, x.group(0), in_code))
        for x in SHORTHEX.finditer(line):
            v = x.group(0)
            if re.search(r'\d', v) and re.search(r'[a-f]', v) and not any(s <= x.start() < e for s, e in d64):
                out.append(('short_hex', n, v, in_code))
        for name, rx in (('section_sign', SECTION_SIGN), ('section_word', SECTION_WORD),
                         ('numbered_anchor_link', NUMBERED_LINK), ('numbered_part', NUMBERED_PART),
                         ('ordinal', ORDINAL), ('line_ref', LINES)):
            for x in rx.finditer(line):
                out.append((name, n, x.group(0), in_code))
    return out


def readme_generated_lines(lines):
    gen, inside = set(), False
    for n, line in enumerate(lines, 1):
        if line.strip() in ('<!-- frame-common:start -->', '<!-- frame-index:start -->'):
            inside = True
        if inside:
            gen.add(n)
        if line.strip() in ('<!-- frame-common:end -->', '<!-- frame-index:end -->'):
            inside = False
    return gen


def manifest_texts(node, key=None, path=''):
    """(json path, text) of every authored string in the frame manifest."""
    if key in MANIFEST_GENERATED_KEYS:
        return
    if isinstance(node, dict):
        for k, v in node.items():
            yield from manifest_texts(v, k, f'{path}/{k}')
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from manifest_texts(v, key, f'{path}/{i}')
    elif isinstance(node, str):
        yield path, node


def headings_of(lines):
    out, fence = [], None
    for n, line in enumerate(lines, 1):
        m = FENCE.match(line)
        if m:
            mark = m[1][:1]
            fence = mark if fence is None else (None if fence == mark else fence)
            continue
        if fence is None:
            h = HEADING.match(line)
            if h:
                out.append((n, len(h[1]), h[2]))
    return out


def heading_census(root, md_members):
    numbered_map = {}
    for rel in md_members:
        lines = (root / rel).read_text(encoding='utf-8').splitlines()
        heads = headings_of(lines)
        nums = {}
        for _, level, title in heads:
            m = NUMBERED_HEADING.match(title)
            if m and level <= 2:
                nums[m[1].split('.')[0]] = title
        numbered_map[rel] = (heads, nums)
    by_name = {Path(rel).stem: rel for rel in md_members if rel.startswith('standards/')}
    result = {}
    for rel, (heads, nums) in numbered_map.items():
        lines = (root / rel).read_text(encoding='utf-8').splitlines()
        mech, reading = 0, 0
        for line in lines:
            for x in SIGN_REF.finditer(line):
                member, number, rng = x.group(1), x.group(2), x.group(3)
                target = by_name.get(member.removesuffix('.md')) if member else rel
                if rng or target is None:
                    reading += 1
                elif number in numbered_map.get(target, ((), {}))[1]:
                    mech += 1
                else:
                    reading += 1
        result[rel] = {
            'headings': len(heads),
            'numbered_headings': sum(1 for _, lv, t in heads if NUMBERED_HEADING.match(t)),
            'id_headings': sum(1 for _, _, t in heads if ID_IN_HEADING.search(t)),
            'titles_colliding_without_number': len(heads) - len({re.sub(NUMBERED_HEADING, '', t).strip().lower()
                                                                for _, _, t in heads}),
            'section_sign_refs_mechanical': mech,
            'section_sign_refs_need_reading': reading,
        }
    return result


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--root', type=Path, default=DEFAULT_ROOT)
    ap.add_argument('--out', type=Path)
    ap.add_argument('--detail', action='store_true')
    args = ap.parse_args(argv)
    root = args.root.resolve()
    members = sorted(p.relative_to(root).as_posix() for p in root.rglob('*')
                     if p.is_file() and '__pycache__' not in p.parts)
    report = {'kind': 'stdo.reference-binding-census', 'root': str(root), 'standing':
              'heuristic pattern counts; candidates for reading, not findings', 'members': {}}
    totals = {}
    for rel in members:
        raw = (root / rel).read_bytes()
        try:
            text = raw.decode('utf-8')
        except UnicodeDecodeError:
            continue
        kind = member_kind(rel)
        matches = []
        if kind == 'manifest':
            for path, s in manifest_texts(json.loads(text)):
                matches += [(c, path, m, False) for c, _, m, _ in scan_text(s.splitlines())]
        else:
            lines = text.splitlines()
            gen = readme_generated_lines(lines) if rel == 'standards/README.md' else set()
            for c, n, m, code in scan_text(lines):
                matches.append((c if n not in gen else c + '@generated-region', n, m, code))
        counts = {}
        for c, _, _, code in matches:
            key = c + ('@code' if code else '')
            counts[key] = counts.get(key, 0) + 1
        by_kind = {}
        for k, cats in KINDS.items():
            n = sum(v for key, v in counts.items() if key.split('@')[0] in cats
                    and '@generated-region' not in key)
            by_kind[k] = n
            totals.setdefault(kind, {}).setdefault(k, 0)
            totals[kind][k] += n
            g = sum(v for key, v in counts.items() if key.split('@')[0] in cats and '@generated-region' in key)
            if g:
                totals.setdefault('generated-region', {}).setdefault(k, 0)
                totals['generated-region'][k] += g
        entry = {'member_kind': kind, 'by_kind': by_kind, 'by_pattern': dict(sorted(counts.items()))}
        if args.detail:
            entry['matches'] = [{'pattern': c, 'at': n, 'text': m, 'in_code': code} for c, n, m, code in matches]
        report['members'][rel] = entry
    report['totals_by_member_kind'] = totals
    patterns = {}
    for e in report['members'].values():
        for key, v in e['by_pattern'].items():
            k = e['member_kind'] + ':' + key.split('@')[0] + ('@generated-region' if '@generated-region' in key else '')
            patterns[k] = patterns.get(k, 0) + v
    report['totals_by_member_kind_and_pattern'] = dict(sorted(patterns.items()))
    md = [rel for rel in members if rel.endswith('.md')]
    report['headings'] = heading_census(root, md)
    hc = report['headings'].values()
    report['headings_totals'] = {k: sum(v[k] for v in hc) for k in
                                 ('headings', 'numbered_headings', 'id_headings', 'titles_colliding_without_number',
                                  'section_sign_refs_mechanical', 'section_sign_refs_need_reading')}
    data = json.dumps(report, indent=2, ensure_ascii=False) + '\n'
    if args.out:
        args.out.write_text(data, encoding='utf-8')
    else:
        print(data, end='')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
