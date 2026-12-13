#!/usr/bin/env bash
# Compares the builder and runtime stages from a single Dockerfile.
set -euo pipefail
cd "$(dirname "$0")/../.."
builder="burger-house-cse363/benchmark:builder"
runtime="burger-house-cse363/benchmark:runtime"
docker build --target build -t "$builder" .
docker build -t "$runtime" .
builder_bytes="$(docker image inspect --format '{{.Size}}' "$builder")"
runtime_bytes="$(docker image inspect --format '{{.Size}}' "$runtime")"
printf 'builder_bytes=%s\nruntime_bytes=%s\nbytes_saved=%s\n' \
  "$builder_bytes" "$runtime_bytes" "$((builder_bytes - runtime_bytes))"
