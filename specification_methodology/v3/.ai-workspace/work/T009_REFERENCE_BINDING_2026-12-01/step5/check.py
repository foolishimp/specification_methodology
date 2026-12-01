"""The reference check on the source project's whole definition (or narrowed paths), from this source tree's manager.
usage: python3 -I -B check.py <outname> [path ...]   (run with cwd = the source project)"""
import sys, json, os
SRC = '/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v3'
os.chdir(SRC)
sys.path.insert(0, '../v2/src')
from pathlib import Path
from stdo_toolchain.reference_binding import check_references
out = sys.argv[1]
paths = [Path(p) for p in sys.argv[2:]]
r = check_references(Path('stdo_3.json'), paths)
json.dump(r, open(f'/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.8-work/step5/{out}.json', 'w'), indent=1)
print({k: v for k, v in r['totals'].items() if v}, r['breach_count'], r['files_with_breaches'], 'of', r['files_checked'])
