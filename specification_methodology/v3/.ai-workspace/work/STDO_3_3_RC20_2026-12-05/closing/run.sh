#!/bin/bash
# Run a probe script with the worktree's manager source and tests on the path, in a replaced environment.
W=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.20-work
R=/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v2
SRC=${SRC:-$R/src}
TESTS=${TESTS:-$R/tests}
exec env -i HOME=$W/home TMPDIR=$W/t/ PATH=/opt/homebrew/bin:/usr/bin:/bin PYTHONDONTWRITEBYTECODE=1 \
  PYTHONPATH=$SRC:$TESTS $W/venv/bin/python -B "$@"
