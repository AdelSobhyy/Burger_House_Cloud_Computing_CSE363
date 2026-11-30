# Initial local verification — 2026-11-30

Environment: Windows Docker Engine 29.6.2 and Compose 5.3.1. Tests ran against the synthetic local database through http://127.0.0.1:8080/api.

- docker compose config --quiet: passed.
- Frontend and backend image builds: passed.
- docker compose up -d --wait --wait-timeout 180: passed after fixing the MongoDB health check readiness race.
- docker compose ps: all three services healthy; frontend bound to 127.0.0.1:8080, no backend or MongoDB host port mapping displayed.
- GET /: HTTP 200. GET /api/healthz: status ok.
- Customer registration/login and admin login: passed.
- Order creation, same order customer retrieval, same order admin retrieval, admin status update, customer retrieval of updated status: passed.
- Customer access to admin endpoint: denied, as expected.
- Container recreation persistence test: started; result not yet verified at time of this record.

Reproduce with scripts/test-local.ps1. These are API-level tests, not a full browser UI test. AWS VPC, EC2, EBS, S3, IAM, and AWS CLI testing have not been performed. Measured image-size comparison remains outstanding. The team must review AI-assisted changes and add actual individual contribution records.
