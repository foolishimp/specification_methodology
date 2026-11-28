#!/bin/sh
# Runs every check of the build tenant: the compiler, the tests and the compliance checks.
# The tests that cut a release run after the other tests, apart from them: each cut builds, installs and walks the guide's tickets, and that load does not enter the tests that time the framework's own processes (D233).
# The scale test measures the framework's own time, so it runs alone, after the other tests, and their load does not enter its figure (D228).
# The scenarios of a context run with the cuts: their workspaces and the provider's processes do not enter the tests that time the framework's own processes (D261).
# The one with the real Purpose Context provider runs wherever the provider and the trial are on this machine, at STDO_CONTEXT_PROVIDER and STDO_CONTEXT_TRIAL or by default beside this workspace, and is skipped, as said here, where either is not (D261).
cd "$(dirname "$0")/.." || exit 1
[ -d node_modules ] || pnpm install --frozen-lockfile --prefer-offline >/dev/null || exit 1
SCALE=tests/scale_repository.scenario.test.ts
CUTS="tests/bundle.test.ts tests/cut_changed.test.ts tests/cut_fails.test.ts tests/library.scenario.test.ts tests/release.test.ts tests/release_record.scenario.test.ts tests/s1.scenario.test.ts tests/setup_inside_repository.scenario.test.ts tests/context.scenario.test.ts tests/context_provider.scenario.test.ts"
APART=""
for f in $CUTS $SCALE; do APART="$APART --exclude $f"; done
PROVIDER=${STDO_CONTEXT_PROVIDER:-$PWD/../../../../../specification_methodology-3.1-rc3/purpose_context/skills/stdo-context/scripts/context.py}
TRIAL=${STDO_CONTEXT_TRIAL:-$PWD/../../../../notes/trialCONTEXT/rc3}
[ -f "$PROVIDER" ] && [ -f "$TRIAL/hello/query.json" ] && [ -f "$TRIAL/hello/assessment.json" ] || echo "run.sh: the Purpose Context provider at $PROVIDER or the trial at $TRIAL is not on this machine, so tests/context_provider.scenario.test.ts is skipped"
pnpm typecheck && pnpm test $APART && pnpm test $CUTS && pnpm test "$SCALE" && pnpm check:compliance
