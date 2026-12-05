"""The reference check from the worktree's source manager, read only (the last Worker's refcheck.py, writing here).
usage: python -I -B refcheck.py <outname> <definition> [path ...]   (REFSTORE names the store)
Writes rc.21-work/d2/runs (after the cut)/<outname>.json; prints totals, places, invalid, not-read count and the breaches by top-level area."""
import collections, json, os, sys
from pathlib import Path
sys.path.insert(0, '/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v2/src')
from stdo_toolchain.reference_binding import check_references, exit_status  # noqa: E402
HERE = Path('/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.21-work/d2')
out, definition, *paths = sys.argv[1:]
kwargs = {}
if os.environ.get('REFSTORE'):
    from stdo_toolchain.store import Store
    kwargs['store'] = Store(os.environ['REFSTORE'])
report = check_references(Path(definition), [Path(p) for p in paths], **kwargs)
(HERE / 'runs' / f'{out}.json').write_text(json.dumps(report, indent=1) + '\n')
print('count', report['breach_count'], 'files', report['files_with_breaches'], 'of', report['files_checked'],
      'standing', report['standing'], 'exit', exit_status(report))
print('notes', report.get('note_count'), 'files with notes', report.get('files_with_notes'))
print('totals', {k: v for k, v in report['totals'].items() if v})
print('places', {k: len(v) for k, v in report['places'].items()})
print('invalid', report['invalid'][:10])
print('basis', report['basis_standards'], 'unresolved', len(report['citations_unresolved']))
print('not read', len(report['not_read']), collections.Counter(item['reason'] for item in report['not_read']))
areas = collections.Counter('/'.join(b['path'].split('/')[:3]) for b in report['breaches'])
for area, count in areas.most_common(15):
    print(f'  {count:6} {area}')
sys.exit(exit_status(report))
