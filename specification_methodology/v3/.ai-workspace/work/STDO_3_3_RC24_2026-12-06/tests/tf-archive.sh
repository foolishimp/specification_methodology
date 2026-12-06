#!/bin/bash
# rc.24: the tests-first archive of a commit, as rc.23 made it: `git archive <commit>` of the manager's source and
# tests and the pages the tests read, extracted into rc.24-work/tf/<commit>/ and checked to hold no `comments`
# folder. usage: tf-archive.sh <commit>
set -eu
C=/Users/jim/src/apps/specification_methodology-3.3-candidates; R=/Users/jim/src/apps/specification_methodology-3.3
c=${1:?commit}; A=$C/rc.24-work/tf/$c
[ -e "$A" ] && { echo "refused: $A exists"; exit 9; }
mkdir -p "$A"
git -C $R archive "$c" -- specification_methodology/v2/src specification_methodology/v2/tests \
  specification_methodology/v3/build_tenants/common/standards \
  specification_methodology/v3/build_tenants/common-design/reference-tooling.md \
  specification_methodology/v3/build_tenants/common/plugins/spec/references/GETTING_STARTED.md | /usr/bin/tar -x -C "$A"
n=$(find "$A" -type d -name comments | /usr/bin/wc -l | tr -d ' ')
[ "$n" = 0 ] || { echo "refused: $n comments folders in the archive"; exit 9; }
echo "archive $c: $(find "$A" -type f | /usr/bin/wc -l | tr -d ' ') files, no comments folder"
