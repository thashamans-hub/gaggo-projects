#!/usr/bin/env bash
# Start Chill AI web interface (Linux).
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec node "$DIR/chill.mjs" web --port "${1:-4646}"
