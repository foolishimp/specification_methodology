#!/bin/bash
# Closing read: does `stdo retarget --write` write into the names record only the drops of the moved names?
# A fresh copy of the Product the agent route left; an unrelated page added and not recorded; a page moved by hand
# and repaired by retarget; then record-names and the record's lines for the unrelated page. usage: <OUT>
set -u
C=/Users/jim/src/apps/specification_methodology-3.3-candidates; OUT=${1:?out}
[ -e "$OUT" ] && { echo "refused: $OUT exists"; exit 9; }
mkdir -p "$OUT"; cp -R $C/rc.17-work/increment/base-cut "$OUT/w"; cd "$OUT/w" || exit 9
S=$C/rc.17/bin/stdo-private; R=specification/requirements; T="$OUT/retarget-record.txt"
run() { { echo "\$ stdo $*"; "$S" "$@"; echo "[exit=$?]"; } >> "$T" 2>&1; }
printf '# Fees\n\n## Scope\n\nFees.\n' > $R/fees2.md; printf '# Cite\n\nSee [fees](fees2.md).\n' > $R/cite2.md
run record-names --definition stdo_default.json --write
echo "### unrelated.md added, not recorded; fees2.md moved by hand to moved/fees2.md" >> "$T"
printf '# Unrelated\n\n## Fresh heading\n\nText.\n' > $R/unrelated.md; mkdir -p $R/moved; mv $R/fees2.md $R/moved/fees2.md
echo "### names record lines naming unrelated.md before retarget: $(grep -c unrelated stdo_default.names.json)" >> "$T"
run retarget --definition stdo_default.json $R/fees2.md $R/moved/fees2.md --write
echo "### names record lines naming unrelated.md after retarget: $(grep -c unrelated stdo_default.names.json)" >> "$T"
grep unrelated stdo_default.names.json >> "$T"
run record-names --definition stdo_default.json
