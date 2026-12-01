#!/bin/bash
# The manager suite of the worktree, under the rc.7 manager environment's interpreter
# (it carries the declared jsonschema[format-nongpl] extras), read-only, scratch HOME.
S=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.8-work/step5
PY=/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.7/install-1/manager/bin/python
out=$1
mkdir -p "$S/home-$out" "$S/tmp-$out"
cd /Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v2 || exit 3
env -i HOME="$S/home-$out" PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR="$S/tmp-$out/" PYTHONPATH=src \
  "$PY" -B -m unittest discover -s tests > "$S/suite-$out.txt" 2>&1
echo "exit $?" >> "$S/suite-$out.txt"
