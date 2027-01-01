#!/usr/bin/env bash
set -eu
export MATERIALMATCH_DATA_DIR="$(mktemp -d)"
export DEMO_MODE=true
npm run db:migrate
npm run db:seed
exec node_modules/.bin/next dev --hostname 127.0.0.1 --port 3001
