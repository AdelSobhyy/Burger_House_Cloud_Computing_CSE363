# Burger House CSE363 MCP bonus

The optional Compose project adds an authenticated Streamable HTTP MCP endpoint and a browser-based ordering assistant. The core Compose stack can run independently.

```mermaid
flowchart LR
  subgraph Edge["EC2 security group · HTTPS 443"]
    P["Caddy"]
    S["MCP service · bearer authentication"]
    A["Order assistant"]
    W["Burger House frontend"]
    B["Burger House API"]
    D["MongoDB · private Compose network"]
  end
  U["Browser"] --> P
  C["Claude"] --> P
  X["Codex"] --> P
  P --> S
  P --> A
  P --> W
  A --> S
  A --> M["Configured LLM provider"]
  W --> B
  S --> B
  B --> D
```

## Configure and run

1. Start the normal Burger House stack. Its existing external network for this bonus is `burger-house-cse363_web`. Create a separate Burger House **customer** account for each demo identity using synthetic data. Use unique account passwords. The service maps each bearer token to that account and uses the existing API's ownership checks.
2. From the repository root copy `bonus/.env.example` to `bonus/.env` and protect the resulting file. Generate a separate 32-byte random token per user and store its SHA-256 digest in the account map. Keep the raw token in the client only. Example generator, with output intended for a private terminal:

   ```bash
   node -e 'const c=require("node:crypto"); const token=c.randomBytes(32).toString("base64url"); console.log("token:",token); console.log("sha256:",c.createHash("sha256").update(token).digest("hex"));'
   ```

   Set `BURGER_MCP_ACCOUNTS` to JSON in this shape. Use real generated digests and dedicated synthetic customer credentials in the local environment file.

   ```text
   BURGER_MCP_ACCOUNTS='{"<64-character digest>":{"email":"mcp-demo@example.org","password":"<unique demo account password>","canWrite":true}}'
   ```

3. Set `BURGER_MCP_MENU` to the restaurant's approved ordering items and numeric prices. The example has a synthetic demo item. Set `AGENT_API_KEY` and optionally `AGENT_MODEL` for the OpenAI-compatible Chat Completions backend. The model receives the prompt and the tool results, so use synthetic data for the course demo.
4. For a local build without a public certificate, start just the bonus application with a temporary loopback port and leave the container running during the test.

   ```bash
   docker compose --env-file bonus/.env -f bonus/compose.yaml run --build --rm -p 127.0.0.1:3100:3100 bonus
   ```

   Open `http://127.0.0.1:3100/agent`. Local MCP clients use `http://127.0.0.1:3100/mcp`.
5. For remote delivery, point the approved DNS name at the current EC2 address, set `BURGER_MCP_DOMAIN` to that domain and `BURGER_HTTPS_BIND=0.0.0.0`. Allow inbound TCP 443 in the approved demo environment. Caddy uses ACME TLS-ALPN on 443 and forwards `/agent`, `/agent.js`, and `/mcp` to the bonus container. It forwards other requests to the existing frontend. Keep the backend, MongoDB and bonus container ports internal. Keep administrative access restricted and coordinate the core application's existing HTTP rule with the team.

   ```bash
   docker compose --env-file bonus/.env -f bonus/compose.yaml up -d --build --wait
   docker compose --env-file bonus/.env -f bonus/compose.yaml ps
   ```

## MCP tools

| Tool | Inputs | Access |
|---|---|---|
| `list_menu` | Empty object | Read the configured Burger House menu |
| `list_my_orders` | Optional integer `limit`, 1–20, default 5 | Read recent orders owned by the mapped customer |
| `place_order` | `items` array of names and integer quantities, plus optional `notes` | Create an order for the mapped customer with a write-enabled token |

The server validates quantities, checks each item against the configured catalog, sets prices itself and logs tool name, caller and outcome. The assistant discovers tool schemas at runtime, only enables a write when the user checks its confirmation box, and permits one write attempt per request.

## Connect the clients

Use `https://YOUR_DOMAIN/mcp` and a per-user bearer token.

- **Codex**. Export `BURGER_MCP_TOKEN` in the process environment, then add this to your Codex configuration. Open Codex and use `/mcp` to inspect the connection.

  ```toml
  [mcp_servers.burger_house]
  url = "https://YOUR_DOMAIN/mcp"
  bearer_token_env_var = "BURGER_MCP_TOKEN"
  ```

- **Claude**. Where the custom connector exposes request headers, add the endpoint and set `Authorization` to `Bearer <token>`. When Claude Web offers only OAuth, the bearer-only endpoint requires a compatible client. Claude Code supports remote HTTP and a bearer header. Confirm with the instructor if using Claude Code for the required Claude demonstration. Configure it privately and keep any token-bearing client config out of source control.

  ```bash
  claude mcp add --transport http burger-house https://YOUR_DOMAIN/mcp --header "Authorization: Bearer $BURGER_MCP_TOKEN"
  ```

## Record the demo

1. Open `https://YOUR_DOMAIN/agent`, enter the demo token, enable the one-order checkbox, and ask it to list available items, order one demo item, and verify the new order. Show the tool-call trace and the new order in Burger House.
2. Ask Claude and Codex to list the menu and the connected customer's recent orders. Show that each discovers the same endpoint and tool names.
3. Run `curl -i -X POST https://YOUR_DOMAIN/mcp` without a header and record HTTP 401. If possible, additionally show that a read-only token cannot place an order and a second account sees only its own orders.
4. Hide tokens and credentials in the recording. Keep the recording link with the submission after completing the live checks.

If HTTPS fails, verify DNS and port 443 before checking Caddy logs. If the assistant returns a provider error, confirm the configured model and key. If an order tool fails, confirm the mapped customer can log into the core application and that the two Compose projects share the web network.
