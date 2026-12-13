# Milestone B local deployment
Status: implementation in progress; AWS not provisioned.

## Start locally
1. Copy .env.example to .env and replace every REPLACE placeholder with unique credentials, or run scripts/setup-local.ps1. MongoDB password must be URI-safe alphanumeric; never commit .env.
2. Ensure Docker Engine and Compose are running.
3. Run docker compose config --quiet, docker compose up -d --build --wait, docker compose ps.
4. Browse http://127.0.0.1:8080. API health: http://127.0.0.1:8080/api/healthz.
5. On Windows PowerShell run scripts/test-local.ps1 from the repository root to exercise synthetic customer/admin order workflows and container recreation. This script writes test records to the local database; do not run against production data.
6. Stop with docker compose down. The data bind mount is retained.

Frontend uses a multi-stage React/Nginx image with same-origin /api proxy. The backend runs as node (non-root). Only the frontend publishes a port; MongoDB is on an internal network and uses authentication. The local bind mount will be replaced with a mounted EBS path on EC2. MongoDB now uses a dedicated readWrite account scoped to burgerhouse; mongo-init configures it with administrative credentials that are not passed to Express. See TEAM-SETUP.md. No real customer data should be used. HTTP is for local/demo only; TLS and exposure require review before public deployment.

The first startup exposed a transient MongoDB readiness race; the health check now targets the service hostname instead of the temporary localhost listener. Verification results must be recorded separately, not assumed.
