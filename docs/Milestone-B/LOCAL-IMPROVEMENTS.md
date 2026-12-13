# Milestone B — local improvements verification (2026-11-30)

## Database permissions
- Rebuild and Compose startup succeeded. MongoDB, Express and frontend healthy; one-shot mongo-init exited 0.
- The backend's authenticated user roles reported exactly readWrite on burgerhouse.
- Backend attempt to run the administrative usersInfo command returned authorization error code 13 (expected).
- Original synthetic order 6b0d9b27b9b6824cd6cbc1db was still present after the permission change.

## Seed data
The seed script ran twice successfully. The database contained exactly two records with the synthetic fixture marker. Existing order IDs were preserved. The demo customer is a normal user, not an administrator; passwords are local, untracked values.

## Measured image size comparison
Command: docker build --target build -t burger-house-cse363:frontend-build-stage .
Command: docker image inspect burger-house-cse363:frontend-build-stage burger-house-cse363-frontend --format '{{index .RepoTags 0}} {{.Size}}'

| Image | Docker image inspect Size (bytes) |
|---|---:|
| Node.js build stage (build tools and dependencies) | 213987087 |
| Final Nginx runtime stage | 32625606 |

Reduction: (1 - 32625606/213987087)*100 = 84.75%. Same local Docker Engine and build context. Docker's inspect Size metric is used consistently; these are not network transfer times or Docker Desktop total disk usage. Build stage is a proxy for a non-pruned builder-containing deployment, not a separately optimized single-stage production server. The non-root Express user is another engineering improvement.

Full browser workflow testing remains pending: the automated browser interaction could not be executed. The prior API-level test suite and its persistence results are in INITIAL-VERIFICATION.md; no AWS deployment is claimed.

Windows environment setup script: verified in a temporary directory; all secret placeholders replaced and a second execution preserved the existing file. Git ignore checks passed for .env, backend/.env, and local MongoDB data.
