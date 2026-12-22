#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

# Keep the normal suite offline even in a shell configured for ticket tests.
unset STDO_G7_SANDBOX
npm run build
node --test tests/*.test.ts tests/server.mjs tests/executive-cli.mjs tests/executive-mcp.mjs
npm run test:browser
