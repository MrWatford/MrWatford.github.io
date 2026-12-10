#!/bin/sh
# Runs tools/search-index/test-queries.js with Apple's built-in JavaScript engine.
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc "$ROOT/tools/search-index/test-queries.js" -- "$ROOT"
