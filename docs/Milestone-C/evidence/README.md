# Milestone C AWS evidence index

All evidence concerns the actual Burger House AWS Academy Learner Lab project in `us-east-1`. The two dates must not be conflated.

| File | Capture / verification date | What it establishes |
|---|---|---|
| [Burger_House_EC2.jpg](Burger_House_EC2.jpg) | 13 Dec 2026 | Original console screenshot: running EC2, `t3.small`, custom VPC, public subnet, LabRole. The historical public address is not current. |
| [Burger_House_VPC.jpg](Burger_House_VPC.jpg) | 13 Dec 2026 | Original VPC console resource map showing public/private subnets and route tables. |
| [AWS-CLI-EVIDENCE.txt](AWS-CLI-EVIDENCE.txt) | 13 Dec 2026 | Sanitized original read-only AWS CLI output for EC2, subnet route tables and security group. Approved client address redacted. |
| [AWS-LIVE-RECHECK-2026-12-19.txt](AWS-LIVE-RECHECK-2026-12-19.txt) | 19 Dec 2026 | Selected, sanitized console and Session Manager observations: 3/3 EC2 status checks, service health, mount, persisted order, snapshot, S3 version history / retrieval, IAM denial and representative logs. Transcribed only from observed results, not a full raw terminal dump. |
| [AWS-EXTERNAL-RECHECK-2026-12-19.txt](AWS-EXTERNAL-RECHECK-2026-12-19.txt) | 19 Dec 2026, later follow-up | Approved HTTP security group fix, external login/registration render and public API health response; 3/3 EC2 status checks. |
| [AWS-EVIDENCE.md](../AWS-EVIDENCE.md) | 13 Dec 2026 (with follow-up link) | Primary full test record including snapshot restore marker and prior version count comparison. |
| [VERIFICATION.md](../VERIFICATION.md) | 13 Dec 2026 and 19 Dec 2026 follow-up | Reproducible steps and pass/fail matrix; the 19 Dec tests were read-only checks rather than a second full disruptive test. |

The screenshots and CLI capture were preserved from the team's previous checkpoint package and match the same AWS identifiers. The 19 December record omits session ID, account number, credentials and the bucket name. Original source, screenshots and selected outputs support the report; no fabricated AWS console screenshot or calculator export is included. External HTTP was verified in the 13 December record. The initial 19 December direct request timed out; a later approved security group change restored access and the external browser recheck passed. The PDF and earlier logs describe the initial observation; the follow-up above records the later result.
