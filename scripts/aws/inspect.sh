#!/usr/bin/env bash
# Prints selected read-only AWS CLI evidence and stops on AWS errors.
set -euo pipefail
[[ $# -eq 4 ]] || { echo "Usage: $0 REGION INSTANCE_ID VOLUME_ID BUCKET" >&2; exit 2; }
export AWS_REGION="$1" AWS_DEFAULT_REGION="$1" AWS_PAGER=""
aws ec2 describe-instances --instance-ids "$2" \
  --query 'Reservations[0].Instances[0].{Type:InstanceType,AMI:ImageId,AZ:Placement.AvailabilityZone,VPC:VpcId,Subnet:SubnetId,State:State.Name,Profile:IamInstanceProfile.Arn,IMDS:MetadataOptions.HttpTokens}'
aws ec2 describe-instance-status --instance-ids "$2" --include-all-instances \
  --query 'InstanceStatuses[0].{State:InstanceState.Name,System:SystemStatus.Status,Instance:InstanceStatus.Status}'
aws ec2 describe-volumes --volume-ids "$3" \
  --query 'Volumes[0].{Id:VolumeId,Size:Size,Type:VolumeType,AZ:AvailabilityZone,Encrypted:Encrypted,Attachments:Attachments[].{Instance:InstanceId,Device:Device,State:State}}'
aws s3api get-bucket-versioning --bucket "$4"
aws s3api get-public-access-block --bucket "$4" --query PublicAccessBlockConfiguration
