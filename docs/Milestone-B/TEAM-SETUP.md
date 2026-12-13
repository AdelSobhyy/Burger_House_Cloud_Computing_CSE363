# Local team setup (Milestone B)
Run from the repository root, on the milestone-b branch. Docker Desktop must use Linux containers.

## Windows PowerShell
1. Run: powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-local.ps1
2. Run: docker compose config --quiet
3. Run: docker compose up -d --build --wait --wait-timeout 180
4. Open http://localhost:8080 and sign up with a synthetic customer. The admin credentials are in your own .env. Never share or commit passwords.
5. Verify: docker compose ps -a and GET http://localhost:8080/api/healthz.

On Linux/macOS, copy .env.example to .env and replace each placeholder with an independent random secret (Mongo usernames and passwords must be URI-safe alphanumeric). Use the same Compose commands. Existing developers must add MONGO_APP_USER=burgerapp and a new random MONGO_APP_PASSWORD to their existing .env, keeping old root credentials and data directory unchanged.

## Optional demo data
Run only on an isolated local development database. In PowerShell set $env:DEMO_SEED_PASSWORD to a unique synthetic password (at least 12 characters including upper/lowercase and digit), then execute:
    docker compose exec -T -e DEMO_SEED_PASSWORD backend node scripts/seed-demo.js
    Remove-Item Env:DEMO_SEED_PASSWORD
Login as demo.customer@example.invalid with your selected password. Two deterministic sample orders are inserted; running the seed twice does not duplicate or overwrite them. Existing sample order status changes are retained. The seeded account is not an admin. Do not seed a production database.

## Database permissions
MongoDB is internal and authenticated. A one-shot mongo-init service uses the MongoDB root credentials to create/update a dedicated readWrite user scoped to burgerhouse; the backend receives only the scoped application credentials. Three long-running services are expected; mongo-init should exit 0. Existing data is preserved. Root credentials are only for initialization and administrative recovery.

## Stop and test
Use docker compose down to stop containers; the bind-mounted data stays. To test persistence and workflows use scripts/test-local.ps1. Do not use production credentials or real customer records. The EC2 configuration will be separately reviewed for TLS, security groups, and EBS.
