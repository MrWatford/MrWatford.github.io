#!/bin/sh
# Rebuilds search-index.json on a Mac, using Apple's built-in JavaScript engine
# (no Node or other installs needed). Run it from anywhere:
#   sh "tools/search-index/build-local.sh"
# On GitHub this happens automatically (.github/workflows/build-search-index.yml).
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
LIST="$(mktemp -t search-files)"
OUT="$(mktemp -t search-index)"
cd "$ROOT"
find . -type f -not -path "*/node_modules/*" -not -path "./.git/*" -not -name ".*" | sed 's|^\./||' > "$LIST"
"$JSC" tools/search-index/build.js -- "$ROOT" "$LIST" > "$OUT"
# Only replace the index if the build produced valid-looking output.
if head -c 12 "$OUT" | grep -q '{"format":1'; then
  mv "$OUT" "$ROOT/search-index.json"
  echo "search-index.json updated ($(wc -c < "$ROOT/search-index.json" | tr -d ' ') bytes)"
else
  echo "Build failed; search-index.json was not changed:"; head -c 2000 "$OUT"; rm -f "$OUT"; exit 1
fi
rm -f "$LIST"
