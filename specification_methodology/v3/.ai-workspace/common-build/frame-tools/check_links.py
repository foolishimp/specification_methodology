#!/usr/bin/env python3
"""Check that every relative link and anchor in a release tree resolves inside it; writes nothing.

ROOT is the payload a cut carries (default: the common tenant, which holds
LICENSE, standards/, plugins/ and release/; a native cut holds the same
roots under its subtree). The check reads every Markdown and HTML file
under ROOT and every JSON file, and reports every failure as
`fail: <file>:<line>: <reason>`. It fails when:

- a relative link (inline or image link, reference definition, autolink, or
  HTML `href`/`src`) names a target outside ROOT, or a file or directory
  that does not exist;
- a link's fragment names no anchor of its Markdown or HTML target: a
  heading slug under the slug rule of generate_frames.py, with the `-N`
  suffix of a repeated heading, or an `id`/`name` attribute; a fragment on
  a JSON target is a JSON pointer that must resolve;
- a Markdown target with a fragment cannot be read under the section rule
  of generate_frames.py;
- a file under ROOT, a link target, or a path recorded in a JSON file under
  ROOT (a manifest's `path`, `owner` or similar field) lies under a
  `research/` directory.

A destination inside a fenced block, an inline code span or an HTML comment
is not a link. A destination holding a placeholder (`<...>`, `{...}`,
`REPLACE_WITH`, `replace-me`) is skipped and counted. A destination with a
scheme is external, counted and not followed.

Usage:
  check_links.py [--root DIR]   exit 0 when every check passes, 1 otherwise
"""
import argparse
import html
import importlib.util
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import sys
from urllib.parse import unquote, urlsplit

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('generate_frames', HERE / 'generate_frames.py')
gf = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gf)

DESTINATION = r'(<[^>\n]+>|(?:\\.|[^\s()]|\([^()\n]*\))+)'
INLINE = re.compile(r'!?\[[^\]\n]*\]\(\s*' + DESTINATION)
DEFINITION = re.compile(r'(?m)^ {0,3}\[[^\]\n]+\]:\s*' + DESTINATION)
AUTOLINK = re.compile(r'<([^<>\s:]+\.(?:md|json|html)(?:#[^<>\s]*)?)>')
ATTRIBUTE = re.compile(r'\b(?:href|src)\s*=\s*["\']([^"\']+)["\']', re.I)
ANCHOR_ATTRIBUTE = re.compile(r'\b(?:id|name)\s*=\s*["\']([^"\']+)["\']', re.I)
PLACEHOLDER = re.compile(r'<[^>]+>|\{[^}]+\}|REPLACE_WITH|replace-me')
FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
HEADING_LINK = re.compile(r'!?\[([^\]]*)\]\([^)]*\)')
RESEARCH = re.compile(r'(?:^|/)research(?:/|$)')


def visible(text: str, markdown: bool) -> str:
    """The text with fenced blocks, HTML comments and inline code blanked, line numbers kept."""
    if markdown:
        lines = text.split('\n')
        fence = None
        for i, line in enumerate(lines):
            match = FENCE.match(line)
            if fence:
                if match and match[1][0] == fence[0] and len(match[1]) >= len(fence) \
                        and line.strip() == match[1]:
                    fence = None
                lines[i] = ''
            elif match:
                fence = match[1]
                lines[i] = ''
        text = '\n'.join(lines)
    text = re.sub(r'<!--[\s\S]*?-->', lambda m: '\n' * m[0].count('\n'), text)
    if markdown:
        text = re.sub(r'(`+)[^`\n]*?\1', lambda m: ' ' * len(m[0]), text)
    return text


def destinations(text: str, markdown: bool):
    """(line, destination) for every link destination in the visible text."""
    shown = visible(text, markdown)
    found = []
    patterns = (INLINE, DEFINITION, AUTOLINK, ATTRIBUTE) if markdown else (ATTRIBUTE,)
    for pattern in patterns:
        for match in pattern.finditer(shown):
            found.append((shown.count('\n', 0, match.start()) + 1, match[1].strip('<>')))
    return sorted(set(found))


class Tree:
    def __init__(self, root: Path):
        self.root = root
        self.failures = []
        self.anchor_cache = {}
        self.counts = {'files': 0, 'links': 0, 'anchors': 0, 'external': 0, 'placeholders': 0}

    def fail(self, where, reason):
        self.failures.append(f'fail: {where}: {reason}')

    def anchors(self, target: str):
        """The anchors of one Markdown or HTML file, or a Refusal reason."""
        if target in self.anchor_cache:
            return self.anchor_cache[target]
        data = (self.root / target).read_bytes()
        text = data.decode('utf-8')
        found = set(ANCHOR_ATTRIBUTE.findall(text))
        result = found
        if target.endswith('.md'):
            try:
                member = gf.Member(target, data)
            except gf.Refusal as refusal:
                result = str(refusal)
            else:
                counts = {}
                for _, _, title, _ in member.headings:
                    base = gf.slug(HEADING_LINK.sub(r'\1', html.unescape(title)))
                    n = counts.get(base, 0)
                    counts[base] = n + 1
                    found.add(base if n == 0 else f'{base}-{n}')
        self.anchor_cache[target] = result
        return result

    def json_pointer(self, target: str, pointer: str):
        value = json.loads((self.root / target).read_bytes().decode('utf-8'))
        for part in pointer[1:].split('/') if pointer != '/' else ['']:
            part = part.replace('~1', '/').replace('~0', '~')
            value = value[int(part)] if isinstance(value, list) else value[part]
        return value

    def link(self, source: str, line: int, destination: str):
        where = f'{source}:{line}'
        destination = html.unescape(destination)
        parsed = urlsplit(destination)
        if parsed.scheme or parsed.netloc:
            self.counts['external'] += 1
            return
        if PLACEHOLDER.search(destination):
            self.counts['placeholders'] += 1
            return
        path, fragment = unquote(parsed.path), unquote(parsed.fragment)
        if path.startswith('/'):
            self.fail(where, f'link {destination} is absolute')
            return
        target = posixpath.normpath(posixpath.join(posixpath.dirname(source), path)) if path else source
        self.counts['links'] += 1
        if target == '..' or target.startswith('../'):
            self.fail(where, f'link {destination} leaves the tree')
            return
        if RESEARCH.search(target):
            self.fail(where, f'link {destination} names a path under research/')
            return
        full = self.root / target
        if not full.exists():
            self.fail(where, f'link {destination} names nothing in the tree')
            return
        if not fragment:
            return
        self.counts['anchors'] += 1
        if full.is_dir():
            self.fail(where, f'link {destination} puts a fragment on a directory')
        elif target.endswith(('.md', '.html')):
            anchors = self.anchors(target)
            if isinstance(anchors, str):
                self.fail(where, f'link {destination}: {target} cannot be read for anchors: {anchors}')
            elif fragment not in anchors:
                self.fail(where, f'link {destination} names no anchor of {target}')
        elif target.endswith('.json') and fragment.startswith('/'):
            try:
                self.json_pointer(target, fragment)
            except (KeyError, IndexError, ValueError, TypeError):
                self.fail(where, f'link {destination}: the JSON pointer does not resolve in {target}')
        else:
            self.fail(where, f'link {destination} puts a fragment on a file without anchors')

    def json_paths(self, source: str, value, pointer=''):
        if isinstance(value, dict):
            for key, item in value.items():
                self.json_paths(source, item, f'{pointer}/{key}')
        elif isinstance(value, list):
            for n, item in enumerate(value):
                self.json_paths(source, item, f'{pointer}/{n}')
        elif isinstance(value, str) and RESEARCH.search(value.split('#')[0]) and '/' in value:
            self.fail(f'{source}#{pointer}', f'recorded path {value} lies under research/')

    def run(self):
        for path in sorted(p for p in self.root.rglob('*') if p.is_file()):
            name = path.relative_to(self.root).as_posix()
            if '__pycache__' in PurePosixPath(name).parts:
                continue
            if RESEARCH.search(name):
                self.fail(name, 'file lies under research/')
            if name.endswith('.json'):
                try:
                    self.json_paths(name, json.loads(path.read_bytes().decode('utf-8')))
                except ValueError as exc:
                    self.fail(name, f'JSON unreadable: {exc}')
            if not name.endswith(('.md', '.html')):
                continue
            self.counts['files'] += 1
            try:
                text = path.read_bytes().decode('utf-8')
            except UnicodeDecodeError as exc:
                self.fail(name, f'not valid UTF-8: {exc}')
                continue
            for line, destination in destinations(text, name.endswith('.md')):
                self.link(name, line, destination)
        return self.failures


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--root', type=Path, default=gf.TENANT_ROOT)
    args = ap.parse_args(argv)
    tree = Tree(args.root.resolve())
    failures = tree.run()
    for failure in failures:
        print(failure)
    c = tree.counts
    summary = (f'{c["files"]} Markdown and HTML files; {c["links"]} relative links, {c["anchors"]} with a fragment; '
               f'{c["external"]} external links not followed; {c["placeholders"]} placeholder destinations skipped')
    if failures:
        print(f'{len(failures)} failures; {summary}')
        return 1
    print(f'ok: {summary}; every relative link and anchor resolves inside the tree; no path lies under research/')
    return 0


if __name__ == '__main__':
    sys.exit(main())
