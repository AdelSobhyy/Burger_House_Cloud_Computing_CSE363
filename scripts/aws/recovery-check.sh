#!/usr/bin/env bash
set -euo pipefail
mode="$1"
app=/opt/burger-house
root=/srv/burger-house-data
cd "$app"
case "$mode" in
  prepare)
    mountpoint -q "$root"
    order_id="$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["id"])' /var/lib/burger-house-verification/order.json)"
    printf 'Burger House synthetic cloud order %s\n' "$order_id" > "$root/restore-marker.txt"
    sha256sum "$root/restore-marker.txt"
    bash scripts/aws/compose.sh stop >&2
    sync
    ;;
  resume)
    bash scripts/aws/compose.sh up -d --wait --wait-timeout 210
    curl -fsS http://127.0.0.1/api/healthz
    printf '\n'
    ;;
  restore-check)
    volume="$2"
    expected="$3"
    [[ "$volume" =~ ^vol-[a-f0-9]+$ && "$expected" =~ ^[a-f0-9]{64}$ ]]
    serial="${volume/-/}"
    device=
    for _ in {1..12}; do
      device="$(lsblk -dn -o PATH,SERIAL | awk -v id="$serial" '$2 == id {print $1}')"
      [[ -b "$device" ]] && break
      sleep 2
    done
    [[ -b "$device" && "$device" != "$(findmnt -n -o SOURCE --mountpoint "$root")" ]]
    target="$(mktemp -d /mnt/burger-house-restore.XXXXXX)"
    cleanup() { if mountpoint -q "$target"; then umount "$target"; fi; rmdir "$target"; }
    trap cleanup EXIT
    mount -t ext4 -o ro,noload "$device" "$target"
    findmnt -n -o SOURCE,TARGET,OPTIONS --mountpoint "$target"
    printf '%s  %s\n' "$expected" "$target/restore-marker.txt" | sha256sum -c -
    echo "PASS restored marker matches source SHA-256 $expected"
    ;;
  *) exit 2 ;;
esac
