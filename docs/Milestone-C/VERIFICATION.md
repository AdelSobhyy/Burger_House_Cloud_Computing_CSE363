# Verification and demonstration

## Recorded evidence

The repository’s 30 November 2026 local verification and an isolated 13 December 2026 repeat run passed. The approved replacement Learner Lab account was deployed and tested on 13 December 2026, Cairo time. For sanitized AWS resource IDs, measured outcomes, and representative logs, see [AWS evidence](AWS-EVIDENCE.md).

| Test | Command or action and expected result | Actual result |
|---|---|---|
| T1 · Reachability | Request the EC2 frontend from the approved source. Create, retrieve and update a synthetic order through its API. | **Pass.** HTTP 200 and successful customer/staff workflow. |
| T2 · Cooperation | Show Compose status, health and service logs. Read the order via the Nginx proxy. | **Pass.** Three long-running services healthy, init service exited 0, order retrieval succeeded. |
| T3 · Persistence | Force-recreate the stack, then retrieve the existing synthetic order and its state. Also verify the mount and record after EC2 stop/start. | **Pass.** The same order persisted after forced recreation and EC2 stop/start. The data disk remounted and the API returned healthy automatically. |
| T4 · S3 storage protection | Export twice around a synthetic status change, retrieve by version using the instance role and attempt anonymous read. | **Pass.** Two distinct versions, correct changed counts and anonymous denial. |
| T5 · EBS recovery | Take a quiesced snapshot, restore its volume in the same Availability Zone and compare a marker checksum. | **Pass.** Read-only restored copy matched the original marker’s SHA-256. Snapshot retained. |
| T6 · Network isolation | Try the frontend and externally connect to TCP 5000 and 27017 from the approved client. Inspect SG rules and port bindings. | **Pass.** Frontend succeeded. Backend and database connections were blocked. |
| T6 · IAM | Capture instance role identity, use permitted S3 actions and test a lab-restricted AWS operation. | **Pass.** LabRole authenticated, performed the S3 workflow and received an AWS Organizations access denial. A restricted-Region VPC read was also explicitly denied. |
| T7 · AWS CLI | Use CLI to inspect EC2, network associations and S3 settings. Use the export script to write a report. | **Pass.** Live CLI commands confirmed infrastructure and version history. |
| T8 · Operational failure | Stop the frontend, observe failed health, restart, and retrieve the existing order. | **Pass.** Failure observed, health and the same order recovered. |
| R6 · Image measurement | Compare builder and frontend runtime image sizes from the same Dockerfile on one host. | **Pass.** Runtime reduced from 227,012,597 to 32,599,138 bytes (85.6%). |
| R8 · Teardown | Remove the temporary validation resources while retaining the running demonstration and backup. | **Pass for temporary resources.** Local Compose resources and the cloud restore volume were removed. The live demonstration and verified snapshot were retained. |

## 12–15 minute demo

1. Architect introduces the ordering workflow and explains the topology and trade-offs.
2. Compute lead shows the EC2 instance, route associations, and security group.
3. Docker lead demonstrates the order lifecycle, status, health checks, and unpublished database port.
4. Storage lead shows EBS persistence, the restored marker hash and S3 version retrieval.
5. Automation lead runs the CLI script and explains cost and cleanup.
6. Testing lead shows failure diagnosis, recovery, successful rerun, and the evidence log.
