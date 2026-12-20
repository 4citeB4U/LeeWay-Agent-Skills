<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT.SKILLS.MCP.SESSION
TAG: D061.SKILL.SESSION.CLIENT.BINDING
5WH:
WHAT = Describe the primary Skills MCP session receipt integration.
WHY = Require an authenticated Runtime receipt before specialist calls.
WHO = Agent Skills and Runtime host maintainers.
WHERE = mcp-server/SESSION-RECEIPT-BINDING.md
WHEN = D061 draft-only repair.
HOW = Bind the loaded source bytes to Runtime admission and readback.
LICENSE: MIT
-->

# Primary MCP session receipt binding

The primary stdio server requires a host-supplied SessionClient before
bootstrap can complete. The default command has no binding and fails closed.
The remote read-only MCP is unchanged. This draft does not configure a live
provider or issue a receipt.

A trusted host constructs createSkillSessionClient with getBinding and
callRuntimeTool, and passes it to startLeewaySkillsMCPServer({sessionClient}).
createRuntimeSkillSessionTransport accepts an explicitly trusted HTTPS /mcp
endpoint and an existing access-token provider. It uses the Runtime MCP
leeway_skill_session_admit tool. The host must bind the token to the expected
issuer, subject and client ID, and provide the tenant, a fresh opaque session
ID, a verified source commit, and a bounded validity deadline. Rotate the
session ID on restart and enforce revocation and inactivity at the host.
The token must satisfy Runtime's existing OIDC requirements and the
agent.skills.read scope. Never put tokens in source, logs or receipts.

The server hashes the exact MEMORY.md and bootstrap policy bytes used to load
the bundle. Runtime must independently match the pinned canonical source and
perform original receipt admission and authenticated readback. The client
checks the returned principal, tenant, session, source, policy and validity
before marking bootstrap complete. Calls after expiry are denied.

The host must qualify the original provider and its durable idempotency and
readback contract before binding it. The test host in scripts is synthetic
and has no production registration. Source tests and protocol smoke tests
cannot establish live receipt custody or production admission.

Run npm run build, npm test and npm run test:protocol in mcp-server. The
protocol smoke fixtures exercise the real stdio server with a synthetic host.
Rollback is to remove the host binding and revert the draft source changes.
