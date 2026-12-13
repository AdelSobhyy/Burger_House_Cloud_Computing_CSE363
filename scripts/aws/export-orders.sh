#!/usr/bin/env bash
# Uploads the report through the EC2 instance profile. Keep .env on the EC2 host.
set -euo pipefail
[[ $# -eq 2 ]] || { echo "Usage: $0 REGION BUCKET" >&2; exit 2; }
export AWS_REGION="$1" AWS_DEFAULT_REGION="$1" AWS_PAGER=""
bucket="$2"
cd "$(dirname "$0")/../.."
report="$(mktemp)"
trap 'rm -f -- "$report"' EXIT
versioning="$(aws s3api get-bucket-versioning --bucket "$bucket" --query Status --output text)"
public_blocks="$(aws s3api get-public-access-block --bucket "$bucket" \
  --query '[PublicAccessBlockConfiguration.BlockPublicAcls, PublicAccessBlockConfiguration.IgnorePublicAcls, PublicAccessBlockConfiguration.BlockPublicPolicy, PublicAccessBlockConfiguration.RestrictPublicBuckets]' \
  --output text)"
[[ "$versioning" == Enabled && "$public_blocks" == $'True\tTrue\tTrue\tTrue' ]] || {
  echo "Enable versioning and all four Block Public Access settings first." >&2
  exit 1
}
bash scripts/aws/compose.sh exec -T backend node --input-type=commonjs - \
  < scripts/aws/export-orders.cjs > "$report"
aws s3api put-object --bucket "$bucket" --key reports/order-summary.json --body "$report" \
  --content-type application/json --server-side-encryption AES256 \
  --query '{VersionId:VersionId,Encryption:ServerSideEncryption}'
