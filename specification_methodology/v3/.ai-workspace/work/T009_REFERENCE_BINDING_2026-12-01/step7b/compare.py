#!/usr/bin/env python3
"""Compare the keyed judgments with the claims a keyed derivation finds against a later successor.

usage: compare.py --judgments FILE --before FILE --after FILE --out FILE

--before and --after are derive_dispositions.py --keys-out over the judged successor and the later
one. A judgment still applies to a claim of the same key; where that claim's successor fingerprint
differs, its comparison describes text the later successor no longer has and must be read again.
A claim with no judgment needs one; a judgment with no claim no longer applies.
"""
import argparse
import collections
import json
from pathlib import Path


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for name in ['judgments', 'before', 'after', 'out']:
        p.add_argument('--' + name, type=Path, required=True)
    args = p.parse_args()
    judged = json.loads(args.judgments.read_text())
    before = {r['key']: r for r in json.loads(args.before.read_text())}
    after = {r['key']: r for r in json.loads(args.after.read_text())}
    kept = [k for k in after if k in judged]
    changed = [k for k in kept if after[k]['successor_fingerprint'] != before[k]['successor_fingerprint']]
    new = [k for k in after if k not in judged]
    value = {
        'judged_claims': len(judged), 'claims_after': len(after),
        'judgments_without_claim': [k for k in judged if k not in after],
        'kept': len(kept),
        'kept_successor_changed': changed,
        'kept_successor_unchanged': [k for k in kept if k not in changed],
        'claims_without_judgment': len(new),
        'claims_without_judgment_by_kind': dict(collections.Counter(after[k]['kind'] for k in new)),
        'claims_without_judgment_by_member': dict(collections.Counter(k.split(', ')[0] for k in new).most_common()),
    }
    args.out.write_text(json.dumps(value, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in value.items()
                      if not k.endswith('by_member')}))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
