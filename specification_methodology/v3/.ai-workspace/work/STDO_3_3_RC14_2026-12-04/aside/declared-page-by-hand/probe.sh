#!/bin/bash
# One probe of the residual of ruling 6 for a page the definition declares: PRODUCT.md, cited with a fragment
# no page holds, moved by hand; the message's command is read from the message and run.
set -u
S=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.14/bin/stdo-private
SRC=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.14/home/r1/product
CF=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.14-work/reh-scripts/command_from.py
PY=/opt/homebrew/bin/python3.13
OUT=${1:?out}; [ -e "$OUT" ] && { echo "refused: $OUT exists"; exit 9; }
mkdir -p "$OUT"; W="$OUT/w"; cp -R "$SRC" "$W"; cd "$W" || exit 9
D="--definition stdo_default.json"
run() { { echo "\$ stdo $*"; "$S" "$@"; echo "[exit=$?]"; } >> "$OUT/out.txt" 2>&1; }
printf '# Q\n\nSee [the product](../PRODUCT.md#nope).\n' > specification/requirements/q.md
run record-names $D --write
echo "### before the move" >> "$OUT/out.txt"
run check-references $D
mv specification/PRODUCT.md specification/PRODUCT-moved.md
echo "### after PRODUCT.md moved by hand" >> "$OUT/out.txt"
run check-references $D
COMMAND=$($PY -I -B "$CF" "$OUT/out.txt" q.md retarget '<new page>=specification/PRODUCT-moved.md')
echo "### the command the message names for q.md: stdo $COMMAND" >> "$OUT/out.txt"
[ -n "$COMMAND" ] && eval "run $COMMAND"
echo "### q.md after" >> "$OUT/out.txt"; cat specification/requirements/q.md >> "$OUT/out.txt"
run check-references $D
