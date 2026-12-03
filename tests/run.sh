#!/bin/sh
# Runs the tests in headless Chrome with a throwaway profile.
cd "$(dirname "$0")" || exit 1
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; P=$(mktemp -d)
"$CH" --headless=new --disable-gpu --no-first-run --user-data-dir="$P" --virtual-time-budget=4000 --dump-dom "file://$(pwd | sed 's/ /%20/g')/index.html" 2>/dev/null >"$P/out" & pid=$!
i=0; while kill -0 $pid 2>/dev/null && [ $i -lt 40 ]; do sleep 1; i=$((i+1)); grep -q '</html>' "$P/out" && break; done; kill $pid 2>/dev/null
sed -n '/<pre/,/<\/pre>/p' "$P/out" | sed 's/<[^>]*>//g'
grep -Eq 'RESULT ([0-9]+)/\1 passed' "$P/out"
