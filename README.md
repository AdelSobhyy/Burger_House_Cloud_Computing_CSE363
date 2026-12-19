# Burger House | CSE363 Cloud Computing Project

Alamein International University · Faculty of Computer Science and Engineering · Fall 2026

Burger House is a React / Express / MongoDB restaurant ordering application. Customers create and retrieve their orders; authorized staff update order status. The project extends the original NoSQL application with Docker Compose, AWS compute/networking, identity and access control, EBS-backed database persistence, private versioned S3 reports, repeatable CLI operations, and documented recovery tests.

## Milestone C submission (Week 14)

Start with the [final technical report (PDF)](docs/Milestone-C/Burger_House_Milestone_C_Technical_Report.pdf) and the [Milestone C deliverable index](docs/Milestone-C/README.md).

| Deliverable | Location |
|---|---|
| Source and dependencies | [`src/`](src/), [`backend/`](backend/), [`package.json`](package.json), [`backend/package.json`](backend/package.json) and lock files |
| Container configuration | [`Dockerfile`](Dockerfile), [`backend/Dockerfile`](backend/Dockerfile), [`compose.yaml`](compose.yaml), [`compose.aws.yaml`](compose.aws.yaml), [`.dockerignore`](.dockerignore), [`.env.example`](.env.example) |
| AWS architecture | [Architecture.png](docs/Milestone-C/Architecture.png) |
| AWS deployment and teardown | [Deployment runbook](docs/Milestone-C/DEPLOYMENT.md) |
| Cloud evidence | [Evidence index](docs/Milestone-C/evidence/README.md), [recorded AWS evidence](docs/Milestone-C/AWS-EVIDENCE.md), [19 December live recheck](docs/Milestone-C/evidence/AWS-LIVE-RECHECK-2026-12-19.txt) |
| Test results, cost and contributions | [Verification matrix](docs/Milestone-C/VERIFICATION.md), [editable report](docs/Milestone-C/REPORT.md), [final readiness checklist](docs/Milestone-C/FINAL-READINESS.md) |
| AWS automation | [`scripts/aws/`](scripts/aws/) |

The original 13 December 2026 cloud tests record passes for T1–T8. On 19 December the same EC2 was confirmed running with 3/3 status checks, healthy containers, mounted EBS, the prior persisted synthetic order, a completed retained snapshot and two protected S3 versions. The initial external-browser request on 19 December timed out because the current client IPv4 was not permitted by the security group. Following an approved, narrow TCP 80 rule for that client, the login and registration pages rendered and the public API returned `{"status":"ok"}`. See the [external-access follow-up](docs/Milestone-C/evidence/AWS-EXTERNAL-RECHECK-2026-12-19.txt). The technical report labels the cost as a planning estimate and unconfirmed individual contributions as pending.

## Architecture

Browser → Internet Gateway → EC2 security group → Nginx / React → Express → MongoDB.

The public-subnet EC2 hosts three cooperating long-running containers and a one-time database provisioning service. Only Nginx publishes a host port. A separate encrypted EBS data volume backs MongoDB; the private subnet has no Internet Gateway route. An instance profile supplies temporary credentials for encrypted, versioned aggregate S3 exports. See the [actual architecture diagram](docs/Milestone-C/Architecture.png) and [AWS evidence](docs/Milestone-C/AWS-EVIDENCE.md).

## Prerequisites

- Git and a working Docker Engine or Docker Desktop running Linux containers, with Docker Compose v2+ supporting `--wait`. Windows uses PowerShell for the included local setup/test scripts.
- For AWS: the authorized AWS Academy Learner Lab, approved region, existing or approved Linux EC2 instance, AWS CLI v2, authorized connection method and sufficient lab credits. Do not use unapproved services.
- Use synthetic users and data only. Generate independent secrets in a local `.env`; never commit it. Mongo credentials must be URI-safe alphanumeric.

## Local startup

```sh
git clone https://github.com/AdelSobhyy/Burger_House_Cloud_Computing_CSE363.git
cd Burger_House_Cloud_Computing_CSE363
```

Windows PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-local.ps1
```

Linux/macOS: copy `.env.example` to `.env`, replace every `REPLACE` placeholder with independent random values, and protect the file. Existing developers must preserve their established Mongo root credentials and data directory.

On any supported Docker host:

```sh
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 180
docker compose ps --all
```

Open `http://127.0.0.1:8080` and register a synthetic customer. Admin credentials are in your own untracked `.env`; never share them. The API readiness endpoint is `http://127.0.0.1:8080/api/healthz`. Expected: frontend, backend and MongoDB healthy; `mongo-init` exited 0.

### Local testing

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-local.ps1
```

The script creates synthetic records, tests customer and administrator workflows, checks access boundaries, recreates the containers, then retrieves the original test order. Use only an isolated local database. See [team setup](docs/Milestone-B/TEAM-SETUP.md) for optional demo seeding and the [initial verification record](docs/Milestone-B/INITIAL-VERIFICATION.md) for earlier results; those files describe the milestone-b checkpoint, while the startup commands above apply to `main`.

## AWS deployment, testing and recovery

Use the [complete deployment runbook](docs/Milestone-C/DEPLOYMENT.md), not ad hoc provisioning. Verify the instance, mounted data volume and current public address in the authorized Learner Lab. The public IP changes after stop/start; do not use a historical screenshot's address.

On the approved EC2 host, from the deployed source directory:

```bash
sudo bash scripts/aws/compose.sh config --quiet
sudo bash scripts/aws/compose.sh up -d --build --wait --wait-timeout 300
sudo bash scripts/aws/compose.sh ps --all
curl -fsS http://127.0.0.1/api/healthz
findmnt --mountpoint /srv/burger-house-data
```

The wrapper refuses to run the AWS Compose configuration without the dedicated EBS mount. Preserve existing `.env` credentials and data before changing a deployed stack. The [verification matrix](docs/Milestone-C/VERIFICATION.md) specifies expected results for the eight required tests. The [AWS scripts](scripts/aws/) support inventory, reports, snapshot recovery verification and measured image size; use their documented arguments and the approved existing resources. The deployed 13 December application archive does not contain every later repository helper; transfer a reviewed source-only update before using a newer helper there, without overwriting `.env` or EBS data.

## Troubleshooting

| Symptom | Check |
|---|---|
| Compose fails to start | `docker compose config --quiet`; verify `.env` and database credentials; inspect `docker compose ps --all` and logs. |
| `mongo-init` fails | Inspect MongoDB health and the scoped-user provisioning log. Do not replace an existing root password. |
| Frontend returns 502 / API fails | Inspect backend health and Nginx logs. Restart only the frontend after the backend is healthy if its cached address is stale. |
| EBS mount missing | Check `lsblk` and `findmnt`; verify volume identity and filesystem before mounting. Never format an existing disk. |
| AWS AccessDenied | Use the permitted account/region and documented `LabInstanceProfile`; capture the error. Do not broaden IAM or public network access. |
| Public URL unavailable | Verify EC2 state/current public IPv4, approved-source rules, frontend health and the client network. Do not open database or administrative ports to the internet. |

## Stop / teardown

Local: `docker compose down` stops/removes the Compose containers and networks; local bind-mounted data persists. Do not remove the data directory unless intentionally discarding synthetic data.

AWS: stop compute between demonstrations. After team approval, follow the [teardown sequence](docs/Milestone-C/DEPLOYMENT.md#teardown) and record disposition of retained snapshots, volumes, S3 versions, networking and any chargeable resources. The December 13 temporary restore disk was removed; the live host and verified snapshot were retained. The December 19 recheck made no infrastructure changes.

## Milestones and bonus work

- [Milestone A proposal](docs/Milestone-A/Burger_House_CSE363_Proposal.pdf) (instructor approval not independently verified).
- [Milestone B checkpoint](docs/Milestone-B/README.md).
- [Milestone C final report and evidence](docs/Milestone-C/README.md).
- [Microsoft Azure bonus](docs/Azure/Submission/README.md) (separate submission).
- [AI Agent & MCP bonus](bonus/README.md) (separate implementation).

## Attribution, security and collaboration

Original application: <https://github.com/AdelSobhyy/Burger_House_Project>. The earlier academic NoSQL source is imported as a baseline, not claimed as new cloud implementation. See [original application documentation](docs/Original-Application/README.md).

Use branches and identifiable contributions. Review the individual contribution table and AI-assistance declaration before submission. Keep secrets, credentials, private keys, tokens and real customer information out of Git. The repository is currently public; review the proposal for student identifiers and the course brief for sharing permission. The teaching team requires access, not necessarily public visibility.
