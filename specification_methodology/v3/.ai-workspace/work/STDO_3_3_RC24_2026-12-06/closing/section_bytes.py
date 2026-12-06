"""Bytes of PRODUCT_DEFINITION's Reference check section at each commit, from its heading to the next heading of its
level or higher (rc.12's count). usage: section_bytes.py <repository> <commit>..."""
import re
import subprocess
import sys

repo, commits = sys.argv[1], sys.argv[2:]
for c in commits:
    text = subprocess.run(['git', '-C', repo, 'show',
                           f'{c}:specification_methodology/v3/build_tenants/common/standards/PRODUCT_DEFINITION.md'],
                          check=True, capture_output=True, text=True).stdout
    lines = text.splitlines(keepends=True)
    start = [i for i, line in enumerate(lines) if re.fullmatch(r'#+ Reference check\n', line)]
    assert len(start) == 1, start
    start = start[0]
    level = len(lines[start]) - len(lines[start].lstrip('#'))
    end = next((j for j in range(start + 1, len(lines)) if re.match('#{1,%d} ' % level, lines[j])), len(lines))
    print(c, ''.join(lines[start:end]).encode().__len__(), 'lines', start + 1, 'to', end)
