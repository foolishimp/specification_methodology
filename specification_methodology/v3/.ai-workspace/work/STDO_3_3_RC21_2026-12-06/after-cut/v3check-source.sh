#!/bin/bash
# rc.21, after the cut: the v3 Product's design pages, names record and whole Product checked by the worktree's SOURCE
# manager (the one-step withdrawal), against the store holding the v3 Product's basis 3.0.4, read only.
C=/Users/jim/src/apps/specification_methodology-3.3-candidates; R=/Users/jim/src/apps/specification_methodology-3.3
V3=$R/specification_methodology/v3; L=$C/rc.21-work/d2
cd "$V3" || exit 9
X() { /usr/bin/env -i HOME=$C/rc.21-work/home/tests PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=$C/rc.21-work/tt/d1/ \
  PYTHONPATH=$R/specification_methodology/v2/src PYTHONDONTWRITEBYTECODE=1 \
  $C/rc.21-work/dev/venv/bin/python -B -m stdo_toolchain.cli --store $C/rc.21/store304 "$@"; }
one() { out=$1; shift; { echo "\$ stdo $*"; X "$@"; echo "[exit=$?]"; } > $L/v3-$out.txt 2>&1; }
P=build_tenants/common-design
one design-pages check-references --definition stdo_3.json $P/reference-tooling.md $P/basis-reader.md $P/definition-adoption.md $P/source-line-seam.md $P/README.md
one design-folder check-references --definition stdo_3.json $P
one names record-names --definition stdo_3.json
one whole check-references --definition stdo_3.json
