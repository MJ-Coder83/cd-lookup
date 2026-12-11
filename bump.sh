#!/usr/bin/env bash
# Bump the build number in one place, keep index.html and sw.js in step.
# usage: ./bump.sh 67   |   ./bump.sh        (auto: current + 1)
set -euo pipefail
cd "$(dirname "$0")"

cur_html=$(grep -o "APP_V = 'v[0-9]*'" index.html | head -1 | grep -o '[0-9]*')
cur_sw=$(grep -o "cd-v[0-9]*" sw.js | head -1 | grep -o '[0-9]*')

if [ "$cur_html" != "$cur_sw" ]; then
  echo "!! out of sync: index.html v$cur_html, sw.js v$cur_sw" >&2
  exit 1
fi

next="${1:-$((cur_html + 1))}"
sed -i "s/APP_V = 'v$cur_html'/APP_V = 'v$next'/" index.html
sed -i "s/cd-v$cur_sw/cd-v$next/" sw.js

echo "build v$next  (index.html + sw.js)"
grep -o "APP_V = 'v[0-9]*'" index.html | head -1
grep -o "const V = 'cd-v[0-9]*'" sw.js | head -1
