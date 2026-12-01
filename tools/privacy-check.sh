#!/usr/bin/env bash
# Blocks publishing if personal data slips into the portfolio.
# Generic patterns are committed. Real names to block are kept in an untracked
# local file (tools/privacy-patterns.local.txt, one pattern per line) so the
# check itself never discloses them.
set -u
cd "$(dirname "$0")/.."
PATTERNS='@gmail|@yahoo|vercel\.app|lophoc-thay-thinh|\b(11|09|12)0[0-9]{3}\b'
LOCAL=tools/privacy-patterns.local.txt
if [ -f "$LOCAL" ]; then
  extra=$(grep -v '^\s*$' "$LOCAL" | paste -sd'|' -)
  [ -n "$extra" ] && PATTERNS="$PATTERNS|$extra"
fi
hits=$(grep -rniE "$PATTERNS" --include='*.md' --include='*.csv' --include='*.mjs' --include='*.cjs' --include='*.html' --include='*.yml' \
  --exclude-dir=node_modules --exclude-dir=.git . | grep -v '^./tools/privacy-check.sh' || true)
if [ -n "$hits" ]; then
  echo "PRIVACY CHECK FAILED:"; echo "$hits"; exit 1
fi
echo "Privacy check passed."
