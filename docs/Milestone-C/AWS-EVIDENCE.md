# AWS deployment evidence

Captured on 13 December 2026, Cairo time, in the approved replacement Learner Lab account. The original application source was `origin/milestone-b` at `a38df33`.

| Resource | Verified value |
|---|---|
| Region and Availability Zone | `us-east-1`, `us-east-1a` |
| VPC | `vpc-0396f12c1b67946a2`, `10.42.0.0/16` |
| Public subnet | `subnet-06286df8f80a042ff`, `10.42.1.0/24` |
| Private subnet | `subnet-00e98858fc6054381`, `10.42.2.0/24` |
| Public route table | `rtb-0dffee01dd60fe958`, associated to public subnet, with active VPC-local and Internet Gateway routes |
| Private route table | `rtb-0f1fc9a9ecc77565c`, associated to private subnet, with active VPC-local route only |
| Internet Gateway | `igw-06afd79e706d7074d` |
| Security group | `sg-0ca4c92a2aeaeed74`, TCP 22 and 80 limited to the demonstration client's IPv4 address |
| EC2 | `i-022ba5d1aaa3d77dd`, `t3.small`, Ubuntu 24.04 x86-64, AMI `ami-0a084a1652a5603a3`, Standard T3 credits |
| EC2 status | Instance, system and attached EBS checks each returned `ok` |
| EC2 SSH | Lab key matched the AWS key pair. Server ED25519 fingerprint was verified against authenticated EC2 console output. |
| Dedicated data volume | `vol-0a5e7da71ab4aa875`, encrypted 10 GiB gp3, separate from the encrypted 16 GiB root volume |
| Role | `LabInstanceProfile`, containing `LabRole` |
| S3 | Project bucket versioning enabled. All four Block Public Access flags returned `true`. |

## Local image measurement and verification

Docker Engine 29.6.2 and Compose 5.3.1. Build, startup, customer and staff authentication, order creation, retrieval, staff status update, customer admin-route denial, and order persistence after recreation passed. The local MongoDB container published no host port. The AWS Compose merge used `/srv/burger-house-data/mongo` with implicit host-path creation disabled. Test project containers and networks were then removed.

| Frontend image | Bytes |
|---|---:|
| Node builder | 227,012,597 |
| Nginx runtime | 32,599,138 |
| Reduction | 194,413,459 (85.6%) |

## EC2 build and network checks

- Cloud bootstrap completed on Ubuntu using Docker Compose 2.40.3 and AWS CLI 2.43.7.
- Build and startup completed. The frontend, backend, and MongoDB all reached healthy. The one-time Mongo app-user provisioning service exited with status 0.
- Linux mounted the dedicated EBS filesystem as ext4 at `/srv/burger-house-data`. The MongoDB service uses its `mongo` subdirectory as `/data/db`.
- From the approved external client, `GET /` returned HTTP 200 and `GET /api/healthz` returned `{"status":"ok"}`. TCP 5000 and 27017 could not connect from that client. Neither service has a host port mapping.
- Synthetic cloud order `6b1de645081f76283e3e3cad` was created, retrieved by customer and staff, updated by staff, and retrieved in the updated state by the customer. The customer's request to the admin dashboard was denied.
- The same order ID and status survived forced recreation of the Compose stack. Docker inspect returned no host port publication for MongoDB.
- Stopping the frontend produced a failed HTTP health request. Restarting it with Compose brought back `{"status":"ok"}` and the previously written order. The backend log showed successful MongoDB connection and the Nginx log recorded HTTP 200 for health and order retrieval.
- A single idle-time `docker stats --no-stream` sample measured about 8.6 MiB frontend memory, 37.5 MiB backend memory and 86.2 MiB MongoDB memory. These are point measurements, not load-test estimates.

## IAM and private S3

- EC2 authenticated to AWS as an assumed session of `LabRole`.
- The private bucket accepted two AES256 encrypted writes to `reports/order-summary.json`. AWS listed both version IDs, and the instance role independently downloaded the earlier and later versions.
- Prior version `MXWxvyxmEQl_vHMI8FBRihXQ0rfdl0Hs`.
- Latest version `.Kcism5Gs9Ns6sRPL7SseI2HaKLIMZtF`.
- The otherwise identical report key reflected a real order transition from `ready` to `completed` between exports. The unauthenticated object request was denied.
- The lab role permitted `iam:GetAccountAuthorizationDetails`. This command was therefore unsuitable as the denial case for this account.
- From the same EC2 role session, `aws organizations describe-organization` returned `AccessDeniedException`. A read-only EC2 VPC listing in the lab-restricted `eu-central-1` Region returned `UnauthorizedOperation` with an explicit service-control-policy deny. The intended S3 report workflow succeeded in the approved Region.

## EBS backup and restore

- Original encrypted EBS data volume `vol-0a5e7da71ab4aa875`.
- After the database stopped cleanly and files were synced, AWS created snapshot `snap-0f84aac3a7a569cb2`. The application returned healthy after snapshot initiation.
- The completed snapshot was restored as a new encrypted 10 GiB gp3 volume `vol-0923d9d003b0c20f9` in the same Availability Zone.
- The temporary disk mounted on its own device with read-only options. `sha256sum -c` verified `restore-marker.txt` against the source digest `00639903f642ef4c07d665799c55c8a9d1237e344372f59d7d203e8a3d265ad8`.
- The temporary restore disk was unmounted, detached and deleted after the test. The verified snapshot was retained.

## EC2 stop/start persistence

- AWS reported the instance stopped, then running after an explicit start.
- The instance received public IPv4 address `44.201.0.92` after restart. TCP 80 and 22 are available from the approved demonstration source.
- The EBS ext4 filesystem remounted at `/srv/burger-house-data`. The HTTP health endpoint returned healthy automatically, and the customer retrieved synthetic order `6b1de645081f76283e3e3cad` with its final `completed` status.

## 19 December 2026 live read-only recheck

The same EC2, VPC, subnet, security group and role were confirmed in the Console; EC2 was running and all three status checks passed. Session Manager confirmed the three healthy Compose services, completed provisioning service, EBS mount, host-local API health and retrieval of the prior synthetic order in `completed` state. The retained encrypted EBS snapshot remained completed. Both previous S3 object versions were independently retrieved using the role; versioning and all public access blocks were still enabled, objects used AES256, an anonymous request was denied, and the Organizations read was denied. Only frontend TCP 80 was published by Compose. Selected application access and connection logs were recorded.

See the [19 December live recheck output](evidence/AWS-LIVE-RECHECK-2026-12-19.txt) and [indexed original screenshots and CLI output](evidence/README.md). A fresh exterior HTTP request was blocked by the browser client, so it was not independently verified on this date; the 13 December exterior network results remain historical evidence. The independent restore, service-outage test and stop/start were not repeated during the nondisruptive recheck. No new resources were created.
