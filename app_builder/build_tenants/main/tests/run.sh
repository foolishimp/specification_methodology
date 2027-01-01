#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

# Keep the normal suite offline even in a shell configured for ticket tests.
unset STDO_G7_SANDBOX
npm run build
node --test tests/independent-canvas.mjs
node parallel/check.mjs
node --test parallel/*.test.mjs studies/lifecycles/model.test.mjs
node --test tests/*.test.ts tests/server.mjs tests/executive-cli.mjs tests/executive-mcp.mjs
npm run test:browser
node code/preview.mjs --compare=shortcut
node code/preview.mjs --compare=return
node studies/world-canvas/check.mjs
node --test --test-concurrency=2 --test-timeout=30000 tests/observation.mjs tests/editor.mjs tests/continuity.mjs tests/observers.mjs tests/return.mjs studies/world-canvas/trial/boundary.test.mjs
