#!/usr/bin/env bash
set -euo pipefail

# Read hook payload from stdin to guard against infinite Stop-hook loops
PAYLOAD="$(cat || true)"
if printf '%s' "$PAYLOAD" | grep -q '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

# Only run fast deterministic checks so every turn stays snappy
if [ -f package.json ]; then
  if ! npm run -s test >/tmp/claude-stop-test.log 2>&1; then
    echo "Stop gate blocked: tests are failing. Inspect output and fix before finishing:" >&2
    tail -n 30 /tmp/claude-stop-test.log >&2
    exit 2
  fi
fi

exit 0
