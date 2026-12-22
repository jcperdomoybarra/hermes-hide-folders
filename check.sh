#!/usr/bin/env bash
# Silent when the app still has the markers the plugin needs; prints a warning otherwise.
src="${1:-$HOME/.hermes/hermes-agent}/apps/desktop/src"
for slot in portal-agent-projects portal-project-item; do
  if ! grep -rqF "data-slot=\"$slot\"" "$src" 2>/dev/null; then
    echo "Hide-projects button: a Hermes update removed '$slot' (or $src is unreadable). The button may be gone; ask Atlas to fix it: https://github.com/jcperdomoybarra/hermes-hide-folders"
    exit 0
  fi
done
