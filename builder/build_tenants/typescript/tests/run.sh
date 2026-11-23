#!/bin/sh
# Runs every check of the build tenant: the compiler, the tests and the compliance checks.
# The scale test measures the framework's own time, so it runs alone, after the other tests, and their load does not enter its figure (D228).
cd "$(dirname "$0")/.." || exit 1
[ -d node_modules ] || pnpm install --frozen-lockfile --prefer-offline >/dev/null || exit 1
SCALE=tests/scale_repository.scenario.test.ts
pnpm typecheck && pnpm test --exclude "$SCALE" && pnpm test "$SCALE" && pnpm check:compliance
