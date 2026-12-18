# LeeWay Remote Skills MCP — Gemini Bridge

This server exposes the LeeWay Agent Skills repository as a **read-only Streamable HTTP MCP** so Gemini/Google AI Studio and other remote MCP clients can discover LeeWay authority and skill instructions without copy/paste.

It intentionally does **not** execute the LeeWay Formula, mutate the repository, send email, modify Drive, or perform host operations. It is the knowledge/skill bridge. Operational tools remain behind separate authorized adapters.

## What it exposes

MCP tools:

- `list_leeway_skills`
- `read_leeway_skill`
- `search_leeway_skills`
- `get_leeway_authority`
- `prepare_leeway_handoff`

The server discovers `skills/**/SKILL.md` directly from the repository, so newly added portable skills become available without manually registering each one.

## Build

```powershell
cd .\mcp-remote
npm install
npm run build
```

## Run locally

Configure the canonical Runtime Fabric principal-verification URL. The caller must present a Zitadel access token accepted by Runtime Fabric and explicitly scoped with `agent.skills.read`.

```powershell
$env:LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL = 'https://YOUR-LEEWAY-RUNTIME-HOST/oauth/principal-verification'
$env:LEEWAY_MCP_HOST = '127.0.0.1'
$env:LEEWAY_MCP_PORT = '8788'
npm start
```

Health:

```powershell
Invoke-RestMethod http://127.0.0.1:8788/health
```

MCP endpoint:

```text
http://127.0.0.1:8788/mcp
```

Gemini requires a remotely reachable Streamable HTTP endpoint, so localhost is only for verification. Deploy behind HTTPS before connecting Gemini remotely.

## Production security

Recommended environment variables:

```text
LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL=https://YOUR-LEEWAY-RUNTIME-HOST/oauth/principal-verification
LEEWAY_MCP_ALLOWED_HOSTS=mcp.example.com
LEEWAY_MCP_HOST=0.0.0.0
LEEWAY_MCP_PORT=8788
```

The remote MCP does not accept static bearer secrets or anonymous public-readonly mode. Every `/mcp` request is checked by the existing Runtime Fabric Zitadel verifier through the configured HTTPS principal-verification endpoint. Runtime Fabric returns only the verified issuer, subject, client ID, and `agent.skills.read` scope; it explicitly reports `revocationStatus=NOT_CHECKED` because the existing verifier validates JWT signature/issuer/audience/expiry/type but does not query an online revocation service. The raw token is never returned. The remote MCP binds bootstrap state to the verified principal plus the caller's session ID. Missing, invalid, expired, unscoped, oversized, or unreachable principal-verification responses fail closed.

The Runtime Fabric deployment must expose `POST /oauth/principal-verification` and use the same canonical `LEEWAY_MCP_AUTH_ISSUER` and `LEEWAY_MCP_AUDIENCE` bindings as its existing MCP verifier. The access token must be issued for the Runtime Fabric MCP resource and carry `agent.skills.read`. Do not use a device-local Runtime endpoint or a public unauthenticated fallback.

## Gemini Interactions API

The Gemini Interactions API supports remote MCP over Streamable HTTP.

Example conceptual tool declaration:

```json
{
  "type": "mcp_server",
  "name": "leeway_skills",
  "url": "https://YOUR-HOST/mcp",
  "headers": {
    "Authorization": "Bearer YOUR_SECRET"
  }
}
```

Do not place access tokens in GitHub, source files, or long-lived connector configuration. Use the client's supported OAuth token acquisition/refresh mechanism.

## Google AI Studio agent

In AI Studio Agents:

1. Create or open the Gemini agent.
2. Add the LeeWay remote MCP endpoint as an external MCP server.
3. Configure dynamic OAuth token acquisition and refresh for the Runtime Fabric resource with `agent.skills.read`; if the client cannot refresh short-lived tokens, do not use a static bearer secret as a substitute.
4. Load `skills/leeway-google-ecosystem-bridge/GEMINI-BOOTSTRAP.md` as the agent bootstrap instruction.
5. Ask Gemini to call `get_leeway_authority` first, then load only the skills relevant to the task.
6. Keep Formula state truthful. Access to the skill server does not mean the Formula evaluator executed.

## Gemini bootstrap instruction

Use:

```text
Connect to the LeeWay Skills MCP. Call get_leeway_authority first. Then read leeway-google-ecosystem-bridge, leeway-continuity-authority, leeway-context-engineering, and leeway-formula-governance as required. Treat the Creator as supreme authority. Use LeeWay skills as governed instructions, not as permission to fabricate runtime execution. Exchange results with ChatGPT/Agent Lee using LEEWAY-INTERMODEL-v1 envelopes and return sources, conclusions, uncertainty, blocked items and runtime evidence; never hidden chain-of-thought.
```

## ChatGPT ↔ Gemini collaboration

The bridge does not create a secret model-to-model channel. It creates a common governed vocabulary and skill authority.

For actual collaboration use one or both:

- `DIRECT_API`: Agent Lee/Runtime Fabric calls Gemini through `scripts/Invoke-LeeWayGeminiBridge.ps1` or an equivalent Gemini SDK worker.
- `SHARED_ARTIFACT`: both sides read/write approved task/result artifacts through Google Drive/GitHub under the LeeWay Intermodel Protocol.

This preserves inspectable evidence instead of making cross-model communication invisible.

## Opal and Stitch

The remote MCP is the common LeeWay instruction source. Opal remains the quick mini-app surface; Stitch remains the UI/design worker. See:

- `skills/leeway-google-ecosystem-bridge/GOOGLE-SURFACE-ROUTING.md`
- `skills/leeway-google-ecosystem-bridge/INTERMODEL-PROTOCOL.md`

## Verification state

A successful `/health` response proves only that the HTTP service is alive.

A successful Gemini tool call proves MCP connectivity.

Neither proves canonical Formula execution, Veritas acceptance, or a production deployment until those layers produce their own evidence.
