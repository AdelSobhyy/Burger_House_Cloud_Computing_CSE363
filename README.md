# Burger House | CSE363 Cloud Computing Project

Alamein International University â€” six-member team.

## Project scope
Continue the existing React / Express / MongoDB restaurant application by implementing the CSE363 cloud requirements. Proposed target: one Linux EC2 host in a custom VPC public subnet, three Docker Compose services, internal MongoDB, separate EBS data volume and snapshots, private versioned S3 exports, LabInstanceProfile and repeatable AWS CLI operations.

## Status
- Milestone A (Week 11): proposal completed as reported by the team; instructor approval not independently verified. See [proposal](docs/Milestone-A/Burger_House_CSE363_Proposal.pdf).
- Milestone B (Week 13): pending â€” local Compose, functional workflow and EC2/VPC evidence.
- Milestone C (Week 14): pending â€” complete deployment, tests, report, research and contribution evidence.

## Repository layout
- `src/`, `public/`: existing React application.
- `backend/`: existing Express and MongoDB application.
- `docs/Original-Application/`: prior academic project documentation and attribution.
- `docs/Milestone-A/`, `docs/Milestone-B/`, `docs/Milestone-C/`: milestone deliverables.
- `docs/Course-Brief/`: official project requirements (private team use).
- `docs/Evidence/`, `scripts/`: reserved for future evidence and automation.

## Original application
Source: https://github.com/AdelSobhyy/Burger_House_Project

The original NoSQL academic application is imported as a baseline snapshot, not claimed as new CSE363 implementation. Original Git history remains with the upstream project; this repository starts fresh to avoid importing unreviewed historical secrets. Existing app instructions are in [the original README](docs/Original-Application/README.md). Baseline import was not tested; the initial local API workflows and persistence subsequently passed on the milestone-b branch.

## Security and collaboration
Keep this repository private. Never commit actual environment files, keys, AWS credentials, or real customer data. Use the `.env.example` files as templates. Review changes through branches and pull requests; maintain individual contribution records. Disclose and verify AI assistance in the final submission. The proposal includes student IDs, so do not make the repository public without reviewing personal information and course materials.

## Local Docker setup
See [team setup](docs/Milestone-B/TEAM-SETUP.md) for reproducible startup, demo data, and testing. AWS configuration and recovery are documented in the [deployment guide](docs/Milestone-C/DEPLOYMENT.md).
