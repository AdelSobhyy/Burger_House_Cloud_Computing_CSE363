#!/usr/bin/env bash
set -euo pipefail
volume="$1"
archive="$2"
expected_hash="$3"
serial="${volume/-/}"
data_root=/srv/burger-house-data
project=/opt/burger-house
[[ "$volume" =~ ^vol-[a-f0-9]+$ ]] || exit 2
printf '%s  %s\n' "$expected_hash" "$archive" | sha256sum -c -
cloud-init status --wait
docker compose version
/usr/local/bin/aws --version
device="$(lsblk -dn -o PATH,SERIAL | awk -v id="$serial" '$2 == id {print $1}')"
[[ -b "$device" && "$(lsblk -dn -o TYPE "$device")" == disk ]] || {
  echo 'Expected the dedicated EBS volume as a single block device.' >&2
  exit 1
}
fs="$(lsblk -dn -o FSTYPE "$device")"
if [[ -z "$fs" ]]; then
  [[ "$(lsblk -n -o TYPE "$device")" == disk && -z "$(wipefs --noheadings --output TYPE "$device")" ]] || {
    echo 'The EBS volume contains a partition table or signature.' >&2
    exit 1
  }
  mkfs.ext4 -q "$device"
elif [[ "$fs" != ext4 ]]; then
  echo "Unexpected filesystem on data volume: $fs" >&2
  exit 1
fi
uuid="$(blkid -s UUID -o value "$device")"
install -d "$data_root"
if ! awk -v target="$data_root" '$2 == target {found=1} END {exit !found}' /etc/fstab; then
  printf 'UUID=%s %s ext4 defaults,nofail 0 2\n' "$uuid" "$data_root" >> /etc/fstab
fi
systemctl daemon-reload
mountpoint -q "$data_root" || mount "$data_root"
[[ "$(findmnt -n -o UUID --mountpoint "$data_root")" == "$uuid" ]] || {
  echo 'Data mount UUID does not match the selected EBS volume.' >&2
  exit 1
}
install -d -m 0750 "$data_root/mongo"
install -d /etc/systemd/system/docker.service.d "$project"
printf '[Unit]\nRequiresMountsFor=%s\n' "$data_root" > /etc/systemd/system/docker.service.d/40-burger-house-ebs.conf
systemctl daemon-reload
systemctl enable --now docker
tar -xzf "$archive" -C "$project"
cd "$project"
if [[ ! -e .env ]]; then
  umask 077
  cat > .env <<EOF
WEB_BIND=0.0.0.0
WEB_PORT=80
MONGO_DATA_PATH=$data_root/mongo
MONGO_USER=burgeradmin
MONGO_PASSWORD=$(openssl rand -hex 24)
MONGO_APP_USER=burgerapp
MONGO_APP_PASSWORD=$(openssl rand -hex 24)
JWT_SECRET=$(openssl rand -hex 48)
ADMIN_EMAIL=demo-admin@example.invalid
ADMIN_PASSWORD=Demo9!$(openssl rand -hex 24)
ADMIN_NAME=Demo Administrator
EOF
fi
bash scripts/aws/compose.sh config --quiet
bash scripts/aws/compose.sh up -d --build --wait --wait-timeout 350
bash scripts/aws/compose.sh ps --all
findmnt -no SOURCE,TARGET,FSTYPE --mountpoint "$data_root"
curl --fail --silent --show-error http://127.0.0.1/api/healthz
printf '\nCLOUD_DEPLOYMENT_HEALTHY\n'
