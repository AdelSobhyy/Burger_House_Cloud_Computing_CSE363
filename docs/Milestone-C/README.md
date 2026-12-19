# Burger House Milestone C — Final submission

## Deliverable index

- [Final technical report (PDF)](Burger_House_Milestone_C_Technical_Report.pdf) — eight main report pages, cover, references and evidence appendices.
- [Editable report](REPORT.md) — architecture, implementation, IAM, trade-offs, verification, costs, contributions and AI declaration.
- [Architecture diagram](Architecture.png) and [diagram source](architecture.dot).
- [AWS deployment, troubleshooting and recovery runbook](DEPLOYMENT.md).
- [AWS resource and original test evidence](AWS-EVIDENCE.md), [evidence index](evidence/README.md), [19 December live recheck](evidence/AWS-LIVE-RECHECK-2026-12-19.txt).
- [Verification matrix and reproduction steps](VERIFICATION.md), [source checks](SOURCE-CHECKS.txt).
- [Final readiness and pending confirmations](FINAL-READINESS.md).
- [Repository root README](../../README.md), [AWS scripts](../../scripts/aws/), [Docker Compose](../../compose.yaml), [AWS override](../../compose.aws.yaml).

The 13 December cloud run records passing T1–T8, including the independent snapshot restore and prior S3 version. The 19 December live read-only verification confirmed the same existing deployment, healthy application, persistent order and retained snapshot and version history. The external browser request was blocked by the client during the follow-up; the earlier external network evidence remains authoritative for that date. The appendix retains honestly unconfirmed individual contributions and marks the planning cost estimate as distinct from a fresh AWS Pricing Calculator quote.

The final team submission can be the repository link, provided the teaching team has access. The Azure and MCP bonus directories are independent from these core AWS deliverables.
