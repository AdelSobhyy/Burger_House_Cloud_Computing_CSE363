#!/usr/bin/env bash
set -euo pipefail
umask 077
script_dir="$(cd -- "$(dirname -- "$0")" && pwd)"
region="$1"
bucket="$2"
cd /opt/burger-house
state=/var/lib/burger-house-verification/order.json
install -d -m 0700 "$(dirname "$state")"
compose() { bash scripts/aws/compose.sh "$@"; }
order_test() {
  { printf 'const prior = '; if [[ -s "$state" ]]; then cat "$state"; else printf null; fi;
    printf ';\n'; cat "$script_dir/burger-house-live-test.cjs"; } |
      compose exec -T backend node --input-type=commonjs - "$1"
}
if [[ ! -s "$state" ]]; then
  order_test seed > "$state.next"
  mv "$state.next" "$state"
fi
compose up -d --force-recreate --wait --wait-timeout 180
order_test verify
bindings="$(docker inspect --format '{{json .HostConfig.PortBindings}}' "$(compose ps -q mongodb)")"
[[ "$bindings" == '{}' || "$bindings" == 'null' ]]
echo 'PASS MongoDB does not publish a host port.'
compose ps --all
docker stats --no-stream --format 'table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}'
compose stop frontend
if curl --max-time 3 -fsS http://127.0.0.1/api/healthz >/dev/null 2>&1; then
  echo 'Expected the frontend health request to fail while stopped.' >&2
  exit 1
fi
echo 'PASS frontend outage reproduced.'
compose ps --all
compose up -d --wait --wait-timeout 150
curl -fsS http://127.0.0.1/api/healthz
printf '\nPASS frontend outage recovered.\n'
order_test verify
logs="$(compose logs --tail 6 frontend backend)"
printf '%s\n' "$logs" | sed -E 's/[[:alnum:].%+_-]+@[[:alnum:].-]+/[redacted-email]/g'
aws sts get-caller-identity --query Arn --output text | sed -E 's/[0-9]{12}/[account]/g'
if denied="$(aws iam get-account-authorization-details --max-items 1 --query IsTruncated 2>&1)"; then
  echo 'IAM denial test returned success; record the effective role permissions.'
elif [[ "$denied" == *AccessDenied* ]]; then
  echo 'PASS LabRole denied IAM GetAccountAuthorizationDetails.'
else
  printf 'IAM denial could not be classified: %s\n' "$denied"
fi
key=reports/order-summary.json
scratch="$(mktemp -d)"
trap 'rm -rf -- "$scratch"' EXIT
first="$(bash scripts/aws/export-orders.sh "$region" "$bucket")"
printf 'FIRST_UPLOAD=%s\n' "$first"
older="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["VersionId"])' <<< "$first")"
aws s3api get-object --region "$region" --bucket "$bucket" --key "$key" --version-id "$older" "$scratch/first.json" --query VersionId --output text
order_test update > "$state.next"
mv "$state.next" "$state"
second="$(bash scripts/aws/export-orders.sh "$region" "$bucket")"
printf 'SECOND_UPLOAD=%s\n' "$second"
newer="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["VersionId"])' <<< "$second")"
[[ "$older" != "$newer" ]]
aws s3api get-object --region "$region" --bucket "$bucket" --key "$key" --version-id "$newer" "$scratch/second.json" --query VersionId --output text
aws s3api list-object-versions --region "$region" --bucket "$bucket" --prefix "$key" --query 'Versions[].{Version:VersionId,Latest:IsLatest,Key:Key}' --output json
python3 - "$scratch/first.json" "$scratch/second.json" <<'PY'
import json, sys
with open(sys.argv[1]) as a, open(sys.argv[2]) as b:
    first, second = json.load(a), json.load(b)
assert first["countsByStatus"] != second["countsByStatus"]
print("PASS independently retrieved prior and latest S3 versions reflect an actual order-status change.")
PY
if anon="$(aws --no-sign-request s3api get-object --region "$region" --bucket "$bucket" --key "$key" "$scratch/anonymous.json" 2>&1)"; then
  echo 'Unexpected anonymous S3 access.' >&2
  exit 1
elif [[ "$anon" == *AccessDenied* || "$anon" == *Forbidden* ]]; then
  echo 'PASS anonymous object read denied.'
else
  printf 'Could not classify anonymous-access result: %s\n' "$anon" >&2
  exit 1
fi
