# Verification and demonstration

## Recorded evidence

The repository’s 30 November 2026 local verification and an isolated 13 December 2026 repeat run passed. The approved replacement Learner Lab account was deployed and tested on 13 December 2026, Cairo time. For sanitized AWS resource IDs, measured outcomes, and representative logs, see [AWS evidence](AWS-EVIDENCE.md).

| Test | Reproduction steps and expected result | Actual result | Date and evidence |
|---|---|---|---|
| T1 · Reachability | From the approved external client, request `/` and `/api/healthz` at the current EC2 address. Use the synthetic customer/staff workflow in the live-test script. Expect HTTP 200, healthy API, and a customer-visible status change. | **Pass.** HTTP 200 and successful customer/staff workflow. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#ec2-build-and-network-checks) |
| T2 · Cooperation | Run `sudo bash scripts/aws/compose.sh ps --all` and `sudo bash scripts/aws/compose.sh logs --tail 40 frontend backend mongodb`. Retrieve the synthetic order through Nginx. Expect healthy services and init exit 0. | **Pass.** Three long-running services healthy, init service exited 0, order retrieval succeeded. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#ec2-build-and-network-checks) |
| T3 · Persistence | Run `sudo bash scripts/aws/compose.sh up -d --force-recreate --wait --wait-timeout 180`. After recreation and after EC2 stop/start, retrieve the same order. Use `findmnt --mountpoint /srv/burger-house-data` after restart. Expect the same status and a mounted data disk. | **Pass.** The same order persisted after forced recreation and EC2 stop/start. The data disk remounted and the API returned healthy automatically. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#ec2-stopstart-persistence) |
| T4 · S3 storage protection | Run `bash scripts/aws/export-orders.sh "$region" "$bucket"` before and after a synthetic status change. Use `aws s3api list-object-versions` and `aws s3api get-object --version-id` on `reports/order-summary.json`, then repeat the download with `aws --no-sign-request`. Expect distinct versions, changed counts, and anonymous denial. | **Pass.** Two distinct versions, correct changed counts and anonymous denial. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#iam-and-private-s3) |
| T5 · EBS recovery | Use `recovery-check.sh prepare` and `resume` around the snapshot request. Restore the snapshot in the same AZ and run `recovery-check.sh restore-check RESTORE_VOLUME_ID EXPECTED_SHA256` after attachment. Expect the restored marker checksum to match. | **Pass.** Read-only restored copy matched the original marker’s SHA-256. Snapshot retained. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#ebs-backup-and-restore) |
| T6 · Network isolation | From the approved external client, request HTTP and attempt TCP connections on ports 5000 and 27017. Inspect the security group and Compose port bindings. Expect HTTP success and both direct TCP connections to fail. | **Pass.** Frontend succeeded. Backend and database connections were blocked. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#ec2-build-and-network-checks) |
| T6 · IAM | Run `aws sts get-caller-identity --query Arn --output text`, exercise the S3 workflow, and run `aws organizations describe-organization` from the instance. Expect an assumed LabRole session, successful role-based S3 access, and a denied Organizations read. | **Pass.** LabRole authenticated, performed the S3 workflow and received an AWS Organizations access denial. A restricted-Region VPC read was also explicitly denied. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#iam-and-private-s3) |
| T7 · AWS CLI | Run `bash scripts/aws/inspect.sh "$region" "$instance" "$volume" "$bucket"` and `bash scripts/aws/export-orders.sh "$region" "$bucket"`. Expect EC2/EBS inventory and S3 settings, then a new report version. | **Pass.** Live CLI commands confirmed infrastructure and version history. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#iam-and-private-s3) |
| T8 · Operational failure | Run `sudo bash scripts/aws/compose.sh stop frontend`, check `curl --max-time 3 -fsS http://127.0.0.1/api/healthz`, then run `sudo bash scripts/aws/compose.sh up -d --wait --wait-timeout 150`. Expect health to fail during the outage and the same order to be retrievable after recovery. | **Pass.** Failure observed, health and the same order recovered. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#ec2-build-and-network-checks) |
| R6 · Image measurement | Run `bash scripts/aws/measure-images.sh` on a Docker host to compare the build-stage and runtime image bytes. Expect the runtime to be smaller. | **Pass.** Runtime reduced from 227,012,597 to 32,599,138 bytes (85.6%). | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#local-image-measurement-and-verification) |
| R8 · Teardown | Remove the temporary local Compose resources and the temporary EBS restore volume after verification. Record which demonstration resources and snapshots are retained. | **Pass for temporary resources.** Local Compose resources and the cloud restore volume were removed. The live demonstration and verified snapshot were retained. | 13 Dec 2026 · [Recorded evidence](AWS-EVIDENCE.md#ebs-backup-and-restore) |

Reproduction steps use the checked-in [AWS scripts](../../scripts/aws) and [deployment runbook](DEPLOYMENT.md). Shell variables and uppercase arguments are placeholders for the approved lab resources. For the earlier local run and its exact outcomes, see the [30 November checkpoint log](../Milestone-B/INITIAL-VERIFICATION.md).

## 19 December 2026 follow-up (read-only)

| Test | Recheck observation |
|---|---|
| T1 | Host-local health returned `{"status":"ok"}` and stored order was readable. Direct external browser request was blocked by the client; exterior test not rerun successfully. |
| T2 | Three long-running Compose services healthy, one-time initialization exited 0. |
| T3 | Existing encrypted EBS volume mounted at `/srv/burger-house-data`; previously written synthetic order returned completed. No new forced recreation/restart. |
| T4 | Both retained versions retrieved via role; AES256, versioning enabled, all public blocks enabled, anonymous read denied. |
| T5 | Existing encrypted 10 GiB snapshot remained completed. Independent restore/checksum evidence is dated 13 December; not repeated. |
| T6 | Frontend TCP 80 published, backend and MongoDB no host bindings; Organizations read denied. External TCP probe not rerun. |
| T7 | Read-only CLI inventory and S3 reads confirmed; no new export written. |
| T8 | No disruptive outage injection on 19 December. Earlier full pass retained. |

[Selected live evidence and log excerpts](evidence/AWS-LIVE-RECHECK-2026-12-19.txt). The historical complete T1-T8 run remains dated 13 December.

## 12–15 minute demo

1. Architect introduces the ordering workflow and explains the topology and trade-offs.
2. Compute lead shows the EC2 instance, route associations, and security group.
3. Docker lead demonstrates the order lifecycle, status, health checks, and unpublished database port.
4. Storage lead shows EBS persistence, the restored marker hash and S3 version retrieval.
5. Automation lead runs the CLI script and explains cost and cleanup.
6. Testing lead shows failure diagnosis, recovery, successful rerun, and the evidence log.


## 19 December later external HTTP follow-up

The initial browser request timed out. The current client's IPv4 was absent from the inbound rules. With approval, a single client-specific IPv4 /32 rule for TCP 80 was added; all prior HTTP and SSH rules were preserved. A fresh external browser reached the login page, navigated to signup and back, and `/api/healthz` returned `{"status":"ok"}`. All three EC2 status checks passed. This confirms the public reachability component of T1 from the approved client; authenticated order creation, disruptive tests and recovery were not rerun in this browser follow-up. See [sanitized external recheck](evidence/AWS-EXTERNAL-RECHECK-2026-12-19.txt).
