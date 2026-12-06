#!/bin/bash
# rc.24 work: the statement read's probes on the source of one commit, from its tests-first archive (tf-archive.sh):
# every case of read_probes.py, the names probe over the skeleton, and the Move items rules the two modules' tests
# reach, in a replaced environment whose HOME and TMPDIR are under rc.24-work. usage: run-read.sh <commit>
C=/Users/jim/src/apps/specification_methodology-3.3-candidates; c=${1:?commit}; A=$C/rc.24-work/tf/$c/specification_methodology/v2
O=$C/rc.24-work/read/out; P=$C/rc.24-work/read/probes; mkdir -p $C/rc.24-work/t/read $C/rc.24-work/home/read
X="/usr/bin/env -i HOME=$C/rc.24-work/home/read PATH=/opt/homebrew/bin:/usr/bin:/bin TMPDIR=$C/rc.24-work/t/read/ PYTHONDONTWRITEBYTECODE=1 $C/rc.24-work/dev/venv/bin/python -B"
cases=$(/opt/homebrew/bin/python3.13 -I -c "import ast,sys; t=ast.parse(open(sys.argv[1]).read()); print(' '.join(f.name for f in t.body if isinstance(f, ast.FunctionDef) and ast.get_docstring(f) and not f.name.startswith('_') and f.args.args and f.args.args[0].arg == 'b' and f.name not in ('show','record','go')))" $P/read_probes.py)
cd $A/tests || exit 9
$X $P/run_probes.py $A $cases > $O/read-probes-24-at-$c.txt 2>&1; echo "probes: exit $? ($(echo $cases | wc -w | tr -d ' ') cases)"
$X $C/rc.24-work/read/names_probe.py $O/skeleton-24.json $A $O/names-probe.json > $O/names-probe.log 2>&1; echo "names probe: exit $?; $(tail -n 2 $O/names-probe.log | tr '\n' ' ')"
# the rules probe runs the two reference test modules whole, whose payload tests read pages the archive does not hold,
# so it runs on the worktree, refused unless the worktree is clean at the commit
R=/Users/jim/src/apps/specification_methodology-3.3
test "$(git -C $R rev-parse HEAD)" = "$c" -a -z "$(git -C $R status --porcelain)" || { echo "refused: the worktree is not clean at $c"; exit 9; }
cd $R/specification_methodology/v2/tests || exit 9
$X $P/rules_reached.py $R/specification_methodology/v2 $O/rules-reached.json > $O/rules-reached.log 2>&1; echo "rules reached: exit $?; $(head -c 300 $O/rules-reached.json | tr '\n' ' ')"
