#!/bin/bash
set -euxo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -y -q docker.io docker-compose-v2 unzip curl ca-certificates
docker compose version
scratch="$(mktemp -d)"
trap 'rm -rf -- "$scratch"' EXIT
curl --fail --show-error --silent --location --retry 3 https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip -o "$scratch/awscli.zip"
unzip -q "$scratch/awscli.zip" -d "$scratch"
"$scratch/aws/install"
aws --version
install -d -m 0755 /srv/burger-house-data
echo BURGER_HOUSE_BOOTSTRAP_OK
