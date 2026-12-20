/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT.SKILLS.MCP.SESSION
TAG: D061.SKILL.SESSION.RECEIPT.CLIENT
5WH:
WHAT = Bind the primary Skills bootstrap to Runtime session receipt admission.
WHY = A loaded bundle alone cannot establish authenticated session authority.
WHO = Authorized Skills host and Runtime Fabric maintainers.
WHERE = mcp-server/src/skill-session-client.ts
WHEN = D061 draft-only repair.
HOW = Use the host's authenticated Runtime MCP transport and verify returned bindings.
LICENSE: MIT
*/
import { createHash } from "node:crypto";

export interface SkillManifest {
  memorySha256: string;
  policyId: string;
  policyVersion: string;
  policySha256: string;
}
export interface Principal {
  issuer: string;
  subject: string;
  clientId: string;
}
export interface SessionBinding {
  sessionId: string;
  sourceRevision: string;
  validUntil: number;
  tenantId: string;
  principal: Principal;
}
export type SessionClient = (manifest: SkillManifest) => Promise<{
  receiptId: string; receiptHash: string; validUntil: number;
}>;
type RuntimeCall = (input: SkillManifest & {
  sessionId: string; sourceRevision: string; validUntil: number;
}) => Promise<unknown>;

const sha = (value: unknown): string =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const fail = (): never => { throw new Error("SKILL_SESSION_RECEIPT_NOT_VERIFIED"); };

/** The host supplies a verified source revision and the expected token principal.
 * This client cannot issue receipts or authorize a session locally. */
export function createSkillSessionClient({ getBinding, callRuntimeTool, now = Date.now }: {
  getBinding: () => Promise<SessionBinding>;
  callRuntimeTool: RuntimeCall;
  now?: () => number;
}): SessionClient {
  return async manifest => {
    const binding = await getBinding();
    if (!binding || !/^[A-Za-z0-9._:-]{16,128}$/.test(binding.sessionId) ||
        !/^[a-f0-9]{40}$/.test(binding.sourceRevision) ||
        !Number.isSafeInteger(binding.validUntil) || binding.validUntil <= now() ||
        binding.validUntil > now() + 14400000 || !binding.tenantId ||
        !binding.principal?.issuer || !binding.principal.subject || !binding.principal.clientId) fail();
    const input = { ...manifest, sessionId: binding.sessionId,
      sourceRevision: binding.sourceRevision, validUntil: binding.validUntil };
    const result = await callRuntimeTool(input);
    if (!record(result) || result.ok !== true || typeof result.receiptId !== "string" ||
        !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,159}$/.test(result.receiptId) || typeof result.receiptHash !== "string" ||
        !/^[a-f0-9]{64}$/.test(result.receiptHash) || !record(result.evidence)) return fail();
    const e = result.evidence;
    const p = e.principal;
    const principal = { issuer: binding.principal.issuer, subject: binding.principal.subject,
      clientId: binding.principal.clientId };
    if (!record(p) || p.issuer !== principal.issuer || p.subject !== principal.subject ||
        p.clientId !== principal.clientId || e.tenantId !== binding.tenantId ||
        e.schema !== "leeway.skills.session-receipt.v1" ||
        e.requestId !== "skills-session-" + sha([binding.tenantId, principal, binding.sessionId]) ||
        Object.entries(input).some(([key, value]) => e[key] !== value) ||
        binding.validUntil <= now()) return fail();
    return { receiptId: result.receiptId, receiptHash: result.receiptHash, validUntil: binding.validUntil };
  };
}

/** Authenticate using the host's existing token provider. The endpoint is an
 * explicit trusted HTTPS Runtime MCP resource; tokens are never persisted. */
export function createRuntimeSkillSessionTransport({ endpoint, getAccessToken }: {
  endpoint: string; getAccessToken: () => Promise<string>;
}): RuntimeCall {
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || url.pathname !== "/mcp" || url.username ||
      url.password || url.search || url.hash) throw new Error("RUNTIME_MCP_ENDPOINT_INVALID");
  return async input => {
    const token = await getAccessToken();
    if (typeof token !== "string" || !token || /\s/.test(token)) throw new Error("RUNTIME_ACCESS_TOKEN_UNAVAILABLE");
    const [{ Client }, { StreamableHTTPClientTransport }] = await Promise.all([
      import("@modelcontextprotocol/sdk/client/index.js"),
      import("@modelcontextprotocol/sdk/client/streamableHttp.js")
    ]);
    const client = new Client({ name: "leeway-skills-session", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(url, {
      requestInit: { headers: { Authorization: "Bearer " + token }, redirect: "error" }
    });
    try {
      await client.connect(transport);
      const response = await client.callTool({ name: "leeway_skill_session_admit", arguments: { ...input } });
      const item = Array.isArray(response.content) ? response.content.find(x => x.type === "text") : undefined;
      if (response.isError || !item || item.type !== "text") return fail();
      return JSON.parse(item.text) as unknown;
    } finally {
      await client.close();
    }
  };
}
