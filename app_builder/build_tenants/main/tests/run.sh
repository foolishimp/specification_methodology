#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

# Keep the normal suite offline even in a shell configured for ticket tests.
unset STDO_G7_SANDBOX
npm run build
node parallel/check.mjs
node --test parallel/*.test.mjs studies/lifecycles/model.test.mjs
node --test tests/*.test.ts tests/server.mjs tests/executive-cli.mjs tests/executive-mcp.mjs
npm run test:browser
