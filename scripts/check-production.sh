#!/usr/bin/env bash
# Run against a local production build with no Clerk credentials.
set -eu
export DEMO_MODE=true NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY='' CLERK_SECRET_KEY=''
node_modules/.bin/next start -H 127.0.0.1 -p 3198 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for attempt in {1..30}; do
  if curl -sf http://127.0.0.1:3198/ | grep -q 'Authentication is not configured'; then
    test "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3198/api/state)" = 503
    test "$(curl -s -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' --data '{"id":"buyer"}' http://127.0.0.1:3198/api/demo)" = 503
    echo 'Production blocked guest data and demo login without Clerk keys.'
    exit 0
  fi
  sleep 1
done
exit 1
