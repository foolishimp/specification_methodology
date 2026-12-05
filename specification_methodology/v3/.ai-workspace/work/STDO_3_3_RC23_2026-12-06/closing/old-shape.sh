#!/bin/bash
# Part A reproduction on the installed cut: a names record written by the manager source of 3896f91b1 (rc.16's
# reference tooling, from the git archive in rc.17-work/recheck-b) is read and rewritten by rc.23's private wrapper (rc.20's script, rc.20-work/cut/old-shape.sh, with its paths moved to rc.23; the old source stays rc.17-work's).
# The old manager runs in a replaced environment against store1, read only; nothing is written outside OUT.
# usage: old-shape.sh <OUT>; OUT must not exist.
set -u
C=/Users/jim/src/apps/specification_methodology-3.3-candidates; D=$C/rc.23; OUT=${1:?out}
[ -e "$OUT" ] && { echo "refused: $OUT exists"; exit 9; }
mkdir -p "$OUT/t" "$OUT/home"; W="$OUT/w"; cp -R $C/rc.23-work/increment/base-cut "$W"; cd "$W" || exit 9
OLD() { /usr/bin/env -i HOME=$OUT/home PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=$OUT/t/ PYTHONDONTWRITEBYTECODE=1 \
  PYTHONPATH=$C/rc.17-work/recheck-b/old/specification_methodology/v2/src $D/manager-tests/venv/bin/python -B -c \
  'import sys; from stdo_toolchain.cli import main; sys.exit(main())' --store $D/store1 "$@"; }
S=$D/bin/stdo-private; T="$OUT/old-shape.txt"; R=specification/requirements
run() { who=$1; shift; { echo "\$ [$who] stdo $*"; if [ $who = old ]; then OLD "$@"; else "$S" "$@"; fi; echo "[exit=$?]"; } >> "$T" 2>&1; }
note() { echo "### $1" >> "$T"; }
rec() { note "the names record: its keys, withdrawn ids and the probe's ids"
  /opt/homebrew/bin/python3.13 -I -c "import json; d=json.load(open('stdo_default.names.json')); print(list(d)); print('withdrawn', d.get('withdrawn')); print('ids', [i for i in d['ids'] if i.startswith(('REQ-LOAN', 'OPS'))])" >> "$T" 2>&1; }
run old --version
run new --version
printf '# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Terms\n\nTerms.\n' > $R/loans.md
printf '# Other\n\n## OPS-001 Only\n\nOnly.\n' > $R/other.md
printf '# Cite\n\nUnder REQ-LOAN-001.\n' > $R/cite.md
note "the record written by the old manager"
run old record-names --definition stdo_default.json --write
rec
cp stdo_default.names.json "$OUT/old-record.json"
note "read by this cut: expect the record current, the check passing, both exit 0"
run new record-names --definition stdo_default.json
run new check-references --definition stdo_default.json
note "REQ-LOAN-002 removed and dropped by this cut: expect the record rewritten with withdrawn before pages, exit 0"
printf '# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n' > $R/loans.md
run new record-names --definition stdo_default.json --write --drop REQ-LOAN-002 --drop $R/loans.md#req-loan-002-terms
rec
run new check-references --definition stdo_default.json
note "every key the old record held is kept with its value but ids, pages and generated"
/opt/homebrew/bin/python3.13 -I -c "
import json, sys
a, b = json.load(open(sys.argv[1])), json.load(open('stdo_default.names.json'))
print('keys added', [k for k in b if k not in a], 'keys removed', [k for k in a if k not in b])
print('ids removed', sorted(set(a['ids']) - set(b['ids'])), 'ids added', sorted(set(b['ids']) - set(a['ids'])))
print('same definition and basis', a['definition'] == b['definition'] and a.get('basis') == b.get('basis'))" "$OUT/old-record.json" >> "$T" 2>&1
echo "== old-shape: $(grep -c '^\[exit=' "$T") commands, exits $(grep '^\[exit=' "$T" | tr -d '[]exit=' | tr '\n' ' ')"
