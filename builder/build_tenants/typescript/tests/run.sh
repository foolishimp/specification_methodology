#!/bin/sh
# Runs every check of the build tenant: the compiler, the tests and the compliance checks.
# The tests that cut a release run after the other tests, apart from them: each cut builds, installs and walks the guide's tickets, and that load does not enter the tests that time the framework's own processes (D233).
# The scale test measures the framework's own time, so it runs alone, after the other tests, and their load does not enter its figure (D228).
# Scenario S4 runs alone, after the other tests and before the cuts: its one hook holds the whole scenario, about 25 runs of the program, and in the other tests' load, 15 files at once, it slows about three times and runs past its guard (D290).
# The scenarios of a context run with the cuts: their workspaces and the provider's processes do not enter the tests that time the framework's own processes (D261).
# The cases with a real provider of the context run on every full check, from the inputs scripts/context_inputs.mjs provides, each pinned and verified before it is used: by default the canonical provider of the Purpose Context archive the package manifest binds, kept in .cache/context or fetched from its public release (D266, D271), and the trial in tests/fixtures/context; STDO_CONTEXT_PROVIDER, STDO_CONTEXT_PRODUCTS and STDO_CONTEXT_TRIAL name others. An input that cannot be provided stops the check before any test. Those cases are counted apart, from the cuts' report, and the check fails where a group of them is skipped or not found (D262).
# While the product is bound to a pre-release of the method and no assessment of the query is accepted, the tests' own trial is taken without one, those cases are reported by name as not run, and the check's exit rests on the others; on any other binding it is as above (D289).
cd "$(dirname "$0")/.." || exit 1
[ -d node_modules ] || pnpm install --frozen-lockfile --prefer-offline >/dev/null || exit 1
SCALE=tests/scale_repository.scenario.test.ts
S4=tests/s4.scenario.test.ts
CUTS="tests/bundle.test.ts tests/cut_changed.test.ts tests/cut_fails.test.ts tests/library.scenario.test.ts tests/release.test.ts tests/release_record.scenario.test.ts tests/s1.scenario.test.ts tests/setup_inside_repository.scenario.test.ts tests/context.scenario.test.ts tests/context_provider.scenario.test.ts"
APART=""
for f in $CUTS $SCALE $S4; do APART="$APART --exclude $f"; done
HELD=$(mktemp -d "${TMPDIR:-/tmp}/stdo-builder-run-XXXXXX") || exit 1
trap 'rm -rf "$HELD"' EXIT
node scripts/context_inputs.mjs "$HELD/inputs" > "$HELD/inputs.json" || exit 1
node -e 'const i = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")); console.log(`run.sh: the real-provider cases use ${i.provided}; the trial ${i.trialProvided}; the method release ${i.method.uri}, verified by stdo`); if (i.notRun !== undefined) console.log(`run.sh: the real-provider cases are not run, ${i.notRun}, while the product is bound to a pre-release of the method; the check rests on the others`)' "$HELD/inputs.json"
pnpm typecheck && pnpm test $APART || exit 1
pnpm test "$S4" || exit 1
pnpm test --reporter=default --reporter=json --outputFile.json="$HELD/cuts.json" $CUTS
CUT=$?
node scripts/context_inputs.mjs --count "$HELD/cuts.json" && [ "$CUT" -eq 0 ] || exit 1
pnpm test "$SCALE" && pnpm check:compliance
