# AWS deployment

## Existing resources

The approved replacement Learner Lab account runs `burger-house-ec2` (`i-022ba5d1aaa3d77dd`) in `us-east-1a`, using Ubuntu 24.04 x86-64, `t3.small`, `LabInstanceProfile`, and 16 GiB root plus 10 GiB dedicated encrypted gp3 storage. It uses a custom VPC with public and private subnets. Refer to the [resource and verification evidence](AWS-EVIDENCE.md) for IDs and current access conditions. The last verified demonstration endpoint was `http://44.201.0.92/`. Its inbound rule is limited to the approved source IPv4 address. Refresh the public IP after stop/start. The live deployment used Ubuntu's `docker.io` and `docker-compose-v2` packages and the AWS CLI v2 Linux installer.

## Bootstrap the existing Ubuntu host

1. Connect to the Ubuntu host from the authorized administrator source with the Learner Lab key. Verify the server's SSH fingerprint before accepting a new host key. Use the SSH client tab in EC2 for the current host and key-pair name.
2. Install Docker Engine and the Compose plugin using [Docker's Ubuntu instructions](https://docs.docker.com/engine/install/ubuntu/). Install AWS CLI v2 using the [Linux x86-64 instructions](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html). Confirm `docker compose version` and `aws --version`. Use an authorized deployment account or prefix Docker commands with `sudo` consistently.
3. Transfer a source-only archive of the private repository at the approved commit, including the Milestone C files, over the authorized SSH connection. Extract it under the Ubuntu user's home directory. Exclude untracked database files, local `.env` settings, and credentials. If redeploying, inspect the existing stack and database bind mount first. Preserve and migrate existing project data through a quiesced backup and validated restore before switching its mount.

## Mount the attached data volume

Identify the exact data disk by matching its EBS volume ID to the NVMe serial. Cross-check the root mount and inspect the filesystem and partitions before making changes.

```bash
lsblk -o NAME,TYPE,SERIAL,SIZE,FSTYPE,UUID,MOUNTPOINTS
findmnt /
```

Use the existing filesystem if present. Format only a confirmed new, empty, dedicated data volume with no partitions or signatures. The following example assumes a dedicated, unpartitioned ext4 filesystem. Substitute the verified device, then use its UUID in the persistent mount entry.

```bash
device=/dev/nvmeREPLACE
sudo wipefs --no-act "$device"
# For a confirmed new blank data volume only:
sudo mkfs.ext4 "$device"
sudo blkid "$device"
sudo install -d /srv/burger-house-data
sudoedit /etc/fstab
```

Add one entry, using the actual UUID and preserving existing entries.

```fstab
UUID=ACTUAL_EBS_FILESYSTEM_UUID /srv/burger-house-data ext4 defaults,nofail 0 2
```

```bash
sudo systemctl daemon-reload
sudo mount /srv/burger-house-data
findmnt --mountpoint /srv/burger-house-data
sudo install -d -m 0750 /srv/burger-house-data/mongo
```

Docker must wait for this mount on this dedicated application host. Use `sudo systemctl edit docker.service` and add the dependency below. Review existing drop-ins first. Apply the new dependency during a maintenance window if a Docker restart is needed.

```ini
[Unit]
RequiresMountsFor=/srv/burger-house-data
```

## Deploy the app

Create a new private `.env` from `.env.example` for a fresh deployment. Set independent random values for both Mongo passwords, the admin password, and the JWT secret. Use URI-safe alphanumeric values for Mongo credentials. Retain the established database credentials when updating an existing deployment. Keep `.env` readable only by its owner.

Set `WEB_BIND=0.0.0.0` and `WEB_PORT=80` only when the approved security-group rule is in place. HTTP is suitable for the limited synthetic demonstration. Use an SSH tunnel or approved HTTPS for authenticated demonstration traffic.

```bash
chmod 600 .env
sudo bash scripts/aws/compose.sh config --quiet
sudo bash scripts/aws/compose.sh up -d --build --wait --wait-timeout 300
sudo bash scripts/aws/compose.sh ps --all
curl -fsS http://127.0.0.1/api/healthz
sudo bash scripts/aws/compose.sh logs --tail 40 frontend backend mongodb
```

Only the frontend publishes a port. Nginx proxies `/api/` to Express over the web network. Express reaches MongoDB on the internal data network. For a 502, inspect backend readiness and Nginx logs. If the backend was replaced and the frontend retained an old DNS address, restart the frontend after backend health returns. For Mongo failures, inspect the data mount and the one-time `mongo-init` exit status.

## Private S3 reports

Use the approved project bucket in the lab region. Confirm all four Block Public Access settings, bucket versioning, and default server-side encryption. Export uses role credentials on EC2 and uploads aggregate order counts to one stable object key.

```bash
region=us-east-1
bucket=REPLACE_WITH_PROJECT_BUCKET
key=reports/order-summary.json
bash scripts/aws/inspect.sh "$region" INSTANCE_ID DATA_VOLUME_ID "$bucket"
sudo bash scripts/aws/export-orders.sh "$region" "$bucket"
# Add another synthetic order or update its status through the normal app.
sudo bash scripts/aws/export-orders.sh "$region" "$bucket"
aws s3api list-object-versions --region "$region" --bucket "$bucket" --prefix "$key"
aws s3api get-object --region "$region" --bucket "$bucket" --key "$key" \
  --version-id FIRST_VERSION_ID /tmp/burger-house-prior-summary.json
aws s3api get-object --region "$region" --bucket "$bucket" --key "$key" \
  /tmp/burger-house-current-summary.json
diff -u /tmp/burger-house-prior-summary.json /tmp/burger-house-current-summary.json
```

For controlled access, show both the role-authorized download and the failure of an unauthenticated download. A short-lived presigned URL is an alternative when the audience needs temporary access. Exclude signed URLs and token material from evidence. CLI commands are repeatable and scriptable. The Console is easier for inspecting relationships visually, and either method is subject to Learner Lab permissions.

## EBS snapshot and recovery

Use the already approved maintenance window and the dedicated volume ID. Write a synthetic order reference to a marker outside the database directory. Capture the marker's SHA-256 on the mounted EBS volume, stop the stack cleanly, run `sync`, then initiate the snapshot. Restart the app after AWS acknowledges the snapshot request. Wait for completion before creating the temporary encrypted restore volume.

```bash
region=us-east-1
volume=REPLACE_WITH_DATA_VOLUME_ID
mountpoint -q /srv/burger-house-data
printf '%s\n' 'Burger House restore check, synthetic order ID: REPLACE_ID' \
  | sudo tee /srv/burger-house-data/restore-marker.txt >/dev/null
sudo sha256sum /srv/burger-house-data/restore-marker.txt
sudo bash scripts/aws/compose.sh stop
sync
snapshot="$(aws ec2 create-snapshot --region "$region" --volume-id "$volume" \
  --description "Burger House verified data-volume backup" --query SnapshotId --output text)"
sudo bash scripts/aws/compose.sh up -d --wait --wait-timeout 300
aws ec2 wait snapshot-completed --region "$region" --snapshot-ids "$snapshot"
aws ec2 describe-snapshots --region "$region" --snapshot-ids "$snapshot" \
  --query 'Snapshots[0].{Snapshot:SnapshotId,Source:VolumeId,State:State,Size:VolumeSize}'
```

If snapshot initiation errors, bring the app back up and retain the error. Create the temporary gp3 restore in the same Availability Zone from the completed snapshot and attach it as a distinct device. Verify its NVMe serial independently. Mount the restored ext4 filesystem by its device path under a separate directory, read-only with `ro,noload`. Compare the marker and its SHA-256, then unmount and detach. A matching hash verifies recovery of the sample file. If an operation is denied, capture the exact error and obtain the course-approved alternative.

## Teardown

After saving evidence and once your team is done, unmount and detach any restore volume, then delete it with the team's approval. Stop the demo host between sessions. At final teardown review and remove the approved project resources in dependency order. Record instance termination and disposition of both EBS volumes, retained snapshots, every S3 version and delete marker, then the project networking. Recheck the Region for leftover volumes, snapshots, addresses, and buckets. Keep the teardown result with the evidence.

## Included host scripts

`bootstrap-ubuntu.sh` is the cloud-init user-data script used for the new Ubuntu 24.04 EC2 instance. It installs Docker, the Compose plugin, and AWS CLI v2.

`deploy-existing-host.sh` is the host-side installation wrapper used with the fresh lab instance. It takes the dedicated EBS volume ID, a source-only archive path, and the expected SHA-256. It requires successful Ubuntu cloud-init provisioning and an attached EBS volume. Review the mount and preserve an existing database before reusing this wrapper on a different server.

`burger-house-live-test.sh` and its adjacent `burger-house-live-test.cjs` create a synthetic order, verify persistence and outage recovery, and export successive S3 versions. Run the shell script as an authorized EC2 user with Docker and EBS access, passing the region and bucket. It stores synthetic verification state in a root-only directory for subsequent checks. Run `recovery-check.sh` on EC2 with `prepare` to write the marker and stop the stack, `resume` to recover the service, or `restore-check RESTORE_VOLUME_ID EXPECTED_SHA256` after attaching the restored volume. Run `resume` even if the operator’s snapshot request fails.

## Final verification and existing deployment

The currently verified 13 December deployment archive predates some later repository-only helper scripts. Transfer reviewed source-only files before attempting to run those newer helpers on the EC2 host; never replace its private `.env`, existing credentials, or mounted EBS data. Confirm the current public IPv4 from EC2 before demonstration; it may change. The 19 December read-only recheck is recorded in [the new evidence file](evidence/AWS-LIVE-RECHECK-2026-12-19.txt).

For the IAM negative test use the harmless read `aws organizations describe-organization`, which returned an access denial using this lab role. `iam:GetAccountAuthorizationDetails` was permitted by this account and cannot establish the intended denial. If Organizations access is permitted in a different account, record the outcome as unverified rather than claiming a pass.
