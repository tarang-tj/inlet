#!/bin/sh
# Runs the end-to-end test (or the script given as $1, e.g. tests/og-image.cjs) with a playwright-core install borrowed from another local project.
# Override with PW=/path/to/playwright-core.
cd "$(dirname "$0")/.." || exit 2
PW="${PW:-$HOME/dev/first-flight/node_modules/playwright-core}" exec node "${1:-tests/e2e.cjs}"
