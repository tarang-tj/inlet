#!/bin/sh
# Runs the end-to-end test with a playwright-core install borrowed from another local project.
# Override with PW=/path/to/playwright-core.
cd "$(dirname "$0")/.." || exit 2
PW="${PW:-$HOME/dev/first-flight/node_modules/playwright-core}" exec node tests/e2e.cjs
