#!/bin/bash
# rc.24: rc.23's runner moved to rc.24-work. rc.23: rc.22's tests-first runner (its records' tests/run-from-archive.sh) moved to rc.24-work: the named test classes
# run from a git archive of a commit (its tests, its source and the one design page they read), in a replaced
# environment. usage: run-from-archive.sh <commit folder> <log> <unittest args...>
C=/Users/jim/src/apps/specification_methodology-3.3-candidates; T=$C/rc.24-work/tf; A=$T/$1; L=$T/$2; shift 2
mkdir -p $C/rc.24-work/t/tf
cd $A/specification_methodology/v2/tests || exit 9
/usr/bin/env -i HOME=$C/rc.24-work/home/tests PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=$C/rc.24-work/t/tf/ \
  PYTHONPATH=$A/specification_methodology/v2/src PYTHONDONTWRITEBYTECODE=1 \
  $C/rc.24-work/dev/venv/bin/python -B -m unittest "$@" > $L 2>&1
# rc.24: the exit read before any other command runs (rc.23's line printed the exit of `basename`, always 0)
e=$?; echo "$(basename $L): exit $e; $(tail -n 1 $L)"
