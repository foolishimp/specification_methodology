#!/bin/bash
# rc.23: rc.22's tests-first runner (its records' tests/run-from-archive.sh) moved to rc.23-work: the named test classes
# run from a git archive of a commit (its tests, its source and the one design page they read), in a replaced
# environment. usage: run-from-archive.sh <commit folder> <log> <unittest args...>
C=/Users/jim/src/apps/specification_methodology-3.3-candidates; T=$C/rc.23-work/tf; A=$T/$1; L=$T/$2; shift 2
mkdir -p $C/rc.23-work/t/tf
cd $A/specification_methodology/v2/tests || exit 9
/usr/bin/env -i HOME=$C/rc.23-work/home/tests PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=$C/rc.23-work/t/tf/ \
  PYTHONPATH=$A/specification_methodology/v2/src PYTHONDONTWRITEBYTECODE=1 \
  $C/rc.23-work/dev/venv/bin/python -B -m unittest "$@" > $L 2>&1
echo "$(basename $L): exit $?; $(tail -n 1 $L)"
