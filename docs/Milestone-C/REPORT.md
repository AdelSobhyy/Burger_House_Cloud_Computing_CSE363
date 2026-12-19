# Burger House cloud computing project

**CSE363 · Alamein International University**
**Milestone C technical report**

[Final formatted technical report (PDF)](Burger_House_Milestone_C_Technical_Report.pdf). Updated 19 December 2026; the historical test results below are dated 13 December.

## 1. Problem and application scope

Burger House is a restaurant ordering application for customers and restaurant staff. A customer can submit an order and return to check its status. A staff member can retrieve the order, update the status, and verify that the customer's view reflects the change. These workflows exercise application authentication, a write, a later read, and persistence. The prior NoSQL application supplied the React, Express, and MongoDB baseline. The cloud work packages those components for reproducible deployment, isolates the database, and adds a backup and export workflow.

The application uses synthetic users and orders during testing and demonstration. Aggregate order counts give restaurant staff an operational record that can be retained and retrieved independently of the live database. The reports contain a generation timestamp and counts grouped by order status. The exporter does not write names, emails, free-form notes, order IDs, passwords, or tokens into the object.

## 2. Architecture and network paths

![Burger House AWS architecture](Architecture.png)

The approved replacement Learner Lab account runs `burger-house-ec2` (`i-022ba5d1aaa3d77dd`) in `us-east-1a`. The host uses a Linux `t3.small` with Ubuntu 24.04 x86-64 (`ami-0a084a1652a5603a3`), 16 GiB encrypted gp3 root storage and a dedicated encrypted 10 GiB gp3 data volume (`vol-0a5e7da71ab4aa875`). EC2's system, instance and attached EBS status checks returned `ok`. The application was carried over from the existing repository at commit `a38df33`. The new account uses the lab's existing instance profile and its own VPC, subnets and S3 bucket.

Traffic flows from the browser to Internet Gateway to the public-subnet EC2 host, with an inbound security-group rule for the demonstration endpoint. Nginx serves the React build and proxies traffic to Express using the Compose web network. Express uses a second, internal network to reach MongoDB. The base Compose file publishes only the frontend port, and the cloud override binds the database to an explicit directory under a mounted EBS data volume. The VPC uses `10.42.0.0/16`, with public subnet `10.42.1.0/24` and private subnet `10.42.2.0/24`. Route table `rtb-0dffee01dd60fe958` sends public outbound traffic through the Internet Gateway. Route table `rtb-0f1fc9a9ecc77565c` has the VPC-local route only. Security group `sg-0ca4c92a2aeaeed74` limits TCP 22 and 80 to the approved demonstration machine’s public IPv4 address. See [AWS evidence](AWS-EVIDENCE.md). [AWS Internet Gateway documentation](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html)

## 3. Implementation and permissions

| Actor | Required access | Resource boundary and evidence |
|---|---|---|
| Customer | Register, order, and retrieve own order | Application authentication and customer ownership checks. Existing local test records customer and admin separation. |
| Staff | Retrieve a synthetic order and update status | Application administrator role. Validate through the order workflow. |
| Express process | Read and write the application database | MongoDB user scoped to `burgerhouse`. MongoDB root is used by the bootstrap job to provision the app user. |
| EC2 export operator | `s3:GetBucketVersioning`, `s3:GetBucketPublicAccessBlock`, `s3:PutObject` | Project bucket metadata and `reports/order-summary.json`. Verify the role via STS and the upload result. |
| EC2 report reader | `s3:ListBucketVersions`, `s3:GetObject`, `s3:GetObjectVersion` | Project bucket and the report prefix. Verify a prior version and a current version. |
| Authorized lab operator | Relevant EC2 describe calls, snapshot and restore operations, and network inspection | Teaching account permissions and identified project resources. Record allowed actions and a denied harmless read permitted by the course. |

### Observed Learner Lab permissions

The EC2 instance used the AWS Academy-provided `LabInstanceProfile`. The EC2 session identified itself as an assumed `LabRole` via `aws sts get-caller-identity`. The instance profile supplies temporary credentials. The permission matrix above describes the application's intended access. The results below describe the effective access observed on 13 December 2026 in the replacement Learner Lab account.

| Operation | Observed result |
|---|---|
| Read project bucket versioning and Block Public Access | Allowed. Versioning was enabled, and all four public-access blocks were on. |
| Write and retrieve the private report | Allowed. The role wrote two encrypted versions of `reports/order-summary.json`, listed the versions, and retrieved each by its version ID. |
| Retrieve the report without AWS credentials | Denied. The unsigned request failed, confirming the object was private. |
| `aws iam get-account-authorization-details` | Allowed. This IAM read is broader than the access needed by the report exporter. |
| `aws organizations describe-organization` | Denied with `AccessDeniedException` in the same role session. |
| Read VPC inventory in `eu-central-1` | Denied with `UnauthorizedOperation`. The response identified an explicit service-control-policy denial. |

These observations cover the tested operations. A complete managed-policy inventory and the role's effective permissions for untested actions are unverified. See the [recorded IAM and S3 evidence](AWS-EVIDENCE.md#iam-and-private-s3) and [AWS EC2 IAM roles](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html).

MongoDB writes to an EBS filesystem through a bind mount. A container writable layer is tied to that container, and a managed Docker volume persists independently of it on the host. The dedicated EBS volume additionally gives the team control over the AWS volume identity and snapshot lifecycle. The cloud override disables implicit host directory creation, and the wrapper checks that the data mount is present. A systemd mount dependency is part of host setup so Docker waits for the data mount on reboot. Export reports live in S3 as whole objects. A stable report key enables prior-version recovery when the latest report is replaced. [AWS EBS volume setup](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-using-volumes.html) · [S3 Versioning](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)

The original deployment uses two student-authored Dockerfiles and three long-running services. A one-time MongoDB bootstrap job provisions the restricted application user. The frontend is built in a Node stage and served from a small Nginx runtime. Express runs as the non-root `node` user. Health checks and dependency conditions control startup. The benchmarking script measures builder and runtime image sizes from the same Dockerfile, with the same source and architecture. A repeat build on a Windows Docker Desktop host measured 227,012,597 bytes for the builder and 32,599,138 bytes for the Nginx runtime. The runtime image was 194,413,459 bytes smaller, a reduction of 85.6%. [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/) · [Compose startup order](https://docs.docker.com/compose/how-tos/startup-order/)

## 4. Engineering decisions

### Single public-subnet EC2 host versus split hosts

A single EC2 host puts the reverse proxy, Express app, and MongoDB on one Linux machine. It reduces the cost and operational coordination for a small classroom workload. A split design places MongoDB on a private EC2 instance and uses security-group references for service access. That limits the impact of a host compromise and makes independent sizing easier. It requires a second compute environment and a plan to load database packages or images into the private subnet.

The selected single-host design limits exposure using an internal Docker network and the host security group. Its main limitation is a shared failure domain. If the restaurant required higher availability or separate data-operator responsibilities, a separately managed database and independent failure domains would be better candidates. Evidence is the console inventory and the local database port-publication test. The frontend returned HTTP 200 from the approved external client, while external TCP 5000 and 27017 could not connect. [AWS Internet Gateway documentation](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html)

### EBS for database files and S3 for reports

Using EBS for both data types would simplify host-side permissions, and a server-side download endpoint could serve exports. The alternative uses EBS for database files and S3 for generated reports. MongoDB benefits from a filesystem and file-level access through a mounted block device. Reports are retrieved as complete objects, and S3 can retain their versions and give authorized clients temporary access.

The selected design uses both stores according to their access patterns. It adds bucket and role administration, and keeping old versions increases storage consumption. If the project needed only temporary local downloads, keeping the reports on the host could be simpler. Evidence is the local recreation test and attached EBS inventory. The EBS-backed order survived container recreation and EC2 stop/start, and two independently retrieved S3 versions reflected a real order-status update. [EBS volume setup](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-using-volumes.html) · [S3 Versioning](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)

### Builder image as runtime versus multi-stage deployment

Serving the frontend from a Node builder image would reduce the number of Dockerfile stages, and it would retain tools useful for development. Building under Node and copying only static assets into Nginx gives the runtime a narrower purpose. It also establishes the same-origin API proxy through Nginx.

The project chose multi-stage build for the production frontend, along with non-root execution for the backend. There is a maintenance cost because the team tracks two base images and the Nginx configuration. Evidence consists of the Dockerfile contents and a repeat local build that measured an 85.6% size reduction. The builder-stage measurement is a proxy for running the builder image and does not estimate bandwidth or health-check duration. [Docker multi-stage builds](https://docs.docker.com/build/building/multi-stage/)

## 5. Verification and recovery

The repository’s 30 November 2026 verification log records successful local image builds, healthy services, order creation and retrieval, staff status updates, an authorization denial, and persistence after container recreation. A repeat run on 13 December 2026 produced the same results and confirmed the merged Compose configuration uses one EBS-backed bind mount and publishes no backend or database port. See [verification log](VERIFICATION.md) for cloud outcomes and individually reproducible tests.

Recovery uses a quiesced data volume. The team records the checksum of a synthetic marker stored on that volume, stops the database cleanly, initiates a snapshot, and restarts the application after the request is accepted. A new restore volume in the same Availability Zone is mounted separately in read-only mode. The marker’s SHA-256 matched on the independently restored volume, confirming sample-file recovery from snapshot `snap-0f84aac3a7a569cb2`. The temporary restore disk was detached and removed after the check. The restore workflow does not replace the live database. [AWS EBS snapshot recovery](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-restoring-volume.html)

## 6. Cost and operations

Planning estimate for a sample month in `us-east-1`, in USD, using 72 running hours and retaining the root and data volumes for one month. Rates below are planning assumptions, not a current calculator quote. Access to the Pricing Calculator page was not granted during the final recheck; a fresh calculator export was not produced. This is an estimate of infrastructure consumption before Learner Lab credits.

| Item | Assumption | Estimated cost |
|---|---|---:|
| Linux t3.small | 72 hours × $0.0209 | $1.50 |
| Public IPv4 | 72 hours × $0.005 | $0.36 |
| Root and data gp3 | 26 GB-month × $0.08 | $2.08 |
| Standard snapshot storage | 2 GB-month of stored blocks × $0.05 | $0.10 |
| S3 Standard storage | 0.10 GB-month × $0.023 | < $0.01 |
| Requests and brief gp3 restore | $0.01 allowance for low use | $0.01 |
| **Approximate total** | Excludes outlier usage and taxes | **$4.06** |

Monitor lab credits, retained snapshot blocks, archived S3 versions, data transfer, public IPv4 hours, and retained restore volumes. This instance uses Standard CPU credits. Stop compute between demonstrations and follow the teardown in the runbook once the team has retained evidence and agreed on resource disposition. Re-run the cost estimate using actual retention and demo runtime. [EC2 T3 pricing](https://aws.amazon.com/ec2/instance-types/t3/) · [EBS pricing](https://aws.amazon.com/ebs/pricing/) · [S3 pricing](https://aws.amazon.com/s3/pricing/) · [VPC and IPv4 pricing](https://aws.amazon.com/vpc/pricing/)

### 19 December live follow-up

Read-only console and Session Manager checks confirmed the same EC2 host running with all three status checks passed, three healthy Compose services, the EBS mount and the same synthetic order in `completed` state. Both S3 versions were retrieved independently using the instance role, with AES256 encryption; anonymous access and the Organizations read were denied. The retained snapshot remained completed. The direct public HTTP request was blocked by the browser client; only host-local HTTP and the order API were rechecked. The earlier external, restart, independent restore and failure-injection test records remain dated 13 December. The new [sanitized live recheck](evidence/AWS-LIVE-RECHECK-2026-12-19.txt) and [evidence index](evidence/README.md) separate these observations. No new resources were created and the running service was left intact.

## 7. Conclusion

The implementation preserves the earlier application workflows and connects the deployment design to EC2, internal Compose networking, EBS, instance-profile permissions, and versioned exports. The live deployment passed the order workflow, external network checks, S3 version retrieval, EBS backup recovery, and persistence after EC2 restart. The team can reproduce the results using the deployment and verification files.

## Appendix A. Team contributions

Lead assignments follow [the Milestone A proposal](../Milestone-A/Burger_House_CSE363_Proposal.pdf). The evidence column identifies individually attributable GitHub changes and links to team results where individual work remains unverified. Dates refer to individually attributable commits.

| Member | Lead area | Assigned work | Verified individual contribution | Date | Evidence |
|---|---|---|---|---|---|
| Adel Sobhy | Solution architecture and research | Architecture, alternatives and trade-off analysis | Imported the Milestone A package, added the initial Compose deployment, recorded local validation, and merged the Milestone C deployment PR. | 30 Nov and 13 Dec 2026 | [Proposal import](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/commit/61e5d9a), [Compose deployment](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/commit/8f54700), [Local verification](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/commit/da10e3c), [PR #1](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/pull/1) |
| Marwan Tamer | AWS compute and networking | EC2, VPC, subnets, routing and security groups | Individual contribution pending confirmation. | Pending | [AWS deployment evidence](AWS-EVIDENCE.md) |
| Rodina Bakr | Identity and storage | IAM, EBS, S3, permissions, backup and recovery | Updated the project README and documented contributions, reproducible verification and observed IAM permissions. Individual IAM and storage implementation remains pending confirmation. | 13 Dec 2026 | [README update](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/commit/634e84a), [contribution documentation](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/commit/56b0194), [verification documentation](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/commit/680cc91), [IAM documentation](https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363/commit/b1237a2), [AWS deployment evidence](AWS-EVIDENCE.md) |
| Nourhan Mostafa | Docker and deployment | Dockerfiles, Compose, container networking and deployment | Individual contribution pending confirmation. | Pending | [Deployment guide](DEPLOYMENT.md), [Verification matrix](VERIFICATION.md) |
| Basma Ashraf | Automation and cost | AWS CLI scripts, monitoring, cost estimate and cleanup | Individual contribution pending confirmation. | Pending | [Deployment guide](DEPLOYMENT.md), [Verification matrix](VERIFICATION.md) |
| Mostafa Kassab | Testing and documentation | Test cases, README, report, contribution log and final deliverables | Individual contribution pending confirmation. | Pending | [Verification matrix](VERIFICATION.md) |

## Appendix B. AI assistance

ChatGPT assisted with draft cloud documentation, the architecture diagram, deployment tooling, the export script, the verification plan, final report formatting and documentation, and the 19 December read-only AWS verification. The team must independently review the AI-assisted materials. The repository includes earlier project work that should be credited separately. Before submission, each member should review the relevant changes, reproduce the evidence, and confirm the contribution entries and scope of AI assistance.
