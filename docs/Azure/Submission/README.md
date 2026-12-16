# Burger House Microsoft Azure bonus submission

1. `Burger_House_Azure_Bonus_Report.pdf` — the five-page AIU-formatted report, AWS–Azure comparison, and numbered evidence figures.
2. `Burger_House_Azure_Architecture.pdf` — the deployed Belgium Central topology. The editable Graphviz source is in `configuration/architecture.dot`.
3. `evidence/` — individually accessible HTTPS application, order persistence, snapshot/restore, private Blob Storage, and Azure Monitor screenshots.
4. `source/burger-house-app.zip` — the exact code archive uploaded to Azure. It includes the frontend and backend Dockerfiles, Compose files, and verification scripts. The separate `configuration/` directory adds the Compose HTTPS override and Caddyfile applied after the initial build. Use `Azure_CLI_Commands.md` for the verified deployment's commands. The earlier provisioning scripts inside the original source archive represent the initial plan and should be read alongside the final configuration.
5. `Demo Azure.mp4` — a six-minute narrated walkthrough using screenshots from the live application and Azure checks.

The live demo hostname is `burger-house-cse363-be.belgiumcentral.cloudapp.azure.com`. The site was verified over HTTPS before the VM was deallocated to stop compute charges.
