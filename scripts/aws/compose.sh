#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
mountpoint -q /srv/burger-house-data || {
  echo "The dedicated data volume must be mounted at /srv/burger-house-data." >&2
  exit 1
}
test -d /srv/burger-house-data/mongo || {
  echo "Create the MongoDB directory on the mounted volume first." >&2
  exit 1
}
exec docker compose -f compose.yaml -f compose.aws.yaml "$@"
