# Milestone C final-readiness review — 19 December 2026

| Course deliverable | Status | Evidence |
|---|---|---|
| Complete code and dependencies, Dockerfiles, Compose, ignore and env templates | Present | Repository root and backend, including both lock files. |
| Organized README: prerequisites, startup, AWS deployment, testing, troubleshooting, teardown | Present | [Root README](../../README.md), [runbook](DEPLOYMENT.md). |
| AWS architecture showing users, EC2, VPC/subnets, SG, IAM, EBS, S3 and data flow | Present | [Architecture.png](Architecture.png). |
| Configuration evidence, scripts, logs, backup/restore | Present | [Evidence index](evidence/README.md), [AWS evidence](AWS-EVIDENCE.md), [AWS scripts](../../scripts/aws/). |
| 5–10-page technical report excluding cover/references/appendices | Present | [Final report](Burger_House_Milestone_C_Technical_Report.pdf): eight main pages. |
| Test case evidence | Present | [T1–T8](VERIFICATION.md) from 13 Dec, [19 Dec follow-up](evidence/AWS-LIVE-RECHECK-2026-12-19.txt). |
| Cost analysis and sources | Present as planning estimate | $4.06/illustrative month; exact assumptions and references in report. Fresh Pricing Calculator export not available: page access was not granted. |
| Individual contribution table | Present, confirmation pending | Roles and attributable GitHub commits documented; individual work remains pending where no confirmation/evidence exists. |
| AI-assistance declaration | Present | Report Appendix A/B (PDF/Markdown). |

## Live recheck

On 19 December, the same instance was running, all three AWS status checks passed, both encrypted volumes remained attached, existing services were healthy, the EBS mount and previous synthetic order were available, the snapshot remained completed, both S3 report versions were independently retrieved with AES256 and anonymous access was denied. The direct public HTTP browser attempt was blocked by the client; do not report this as a fresh exterior test. The 13 December evidence establishes the exterior paths and full T1–T8 run.

## Before Canvas submission

1. Team members should confirm and supply evidence for outstanding individual contributions. The table deliberately does not invent work or commits.
2. If permitted, export a current AWS Pricing Calculator estimate using the report assumptions and track the lab credit. The manual cost estimate is explicitly labeled, not a calculator receipt.
3. Verify the current demonstration URL from the approved client once browser access is available. EC2 public IP is dynamic; do not rely on the historical screenshot address.
4. Review student identifiers and course-material sharing permission. The repository is currently public; ensure the teaching team can access the final submission without exposing personal details unnecessarily.
5. Submit one accessible GitHub repository link on Canvas; no separate ZIP or slide deck is included here.

No new AWS resources were created during final documentation or the read-only live recheck. The running host, retained verified snapshot and existing reports were left intact.

The IAM helper now uses the observed Organizations denial rather than the allowed IAM read. This changed helper was reviewed but not rerun on EC2; local Git Bash could not initialize in the restricted execution environment.
