/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.MCP.REMOTE.AUTH
TAG: LEEWAY.AGENT_SKILLS.REMOTE.RUNTIME_PRINCIPAL.V1
5WH:
WHAT = Resolve remote MCP callers through the canonical Runtime Fabric principal-verification endpoint.
WHY = Eliminate anonymous public-readonly and static-bearer identity shortcuts without duplicating Zitadel verification.
WHO = LeeWay Agent Skills remote MCP; Runtime Fabric remains the identity verifier.
WHERE = mcp-remote/src/runtime-auth.ts
WHEN = 2026-12-18
HOW = Require HTTPS endpoint binding, forward the caller's bearer token only to that endpoint, validate the minimal verified-principal response, and fail closed.
AUTHORITY: Authentication only; no Formula, device, Veritas, receipt, or execution authority.
LICENSE: MIT
*/
export const AGENT_SKILLS_READ_SCOPE = "agent.skills.read";

export interface VerifiedRuntimePrincipal {
  issuer: string;
  subject: string;
  clientId: string;
  scopes: string[];
  expiresAt?: number;
  revocationStatus: "NOT_CHECKED";
}

export interface RuntimePrincipalOptions {
  authorization: string | undefined;
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  now?: () => number;
}

function configuredPrincipalVerificationUrl(env: NodeJS.ProcessEnv): string | null {
  const raw = String(env.LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL || "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const loopbackTest = env.NODE_ENV === "test" &&
      ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    const secureTransport = url.protocol === "https:" ||
      (url.protocol === "http:" && loopbackTest);
    if (!secureTransport || !url.hostname || url.username || url.password ||
        url.search || url.hash || url.pathname !== "/oauth/principal-verification") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function validPrincipal(value: unknown, nowSeconds: number): VerifiedRuntimePrincipal | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Record<string, unknown>;
  if (candidate.verified !== true ||
      candidate.verification !== "CANONICAL_RUNTIME_JWT_VERIFIER" ||
      candidate.revocationStatus !== "NOT_CHECKED" ||
      typeof candidate.issuer !== "string" ||
      typeof candidate.subject !== "string" ||
      !/^[A-Za-z0-9_-][A-Za-z0-9_.:-]{7,127}$/.test(candidate.subject) ||
      typeof candidate.clientId !== "string" ||
      !/^[A-Za-z0-9_-][A-Za-z0-9_.:@-]{0,127}$/.test(candidate.clientId) ||
      !Array.isArray(candidate.scopes) ||
      !candidate.scopes.every(scope => typeof scope === "string") ||
      !candidate.scopes.includes(AGENT_SKILLS_READ_SCOPE)) return null;

  let issuer: URL;
  try {
    issuer = new URL(candidate.issuer);
  } catch {
    return null;
  }
  if (issuer.protocol !== "https:" || !issuer.hostname || issuer.username || issuer.password) return null;

  if (candidate.expiresAt !== undefined &&
      (typeof candidate.expiresAt !== "number" || !Number.isFinite(candidate.expiresAt) ||
       candidate.expiresAt <= nowSeconds)) return null;

  return {
    issuer: issuer.toString().replace(/\/$/, ""),
    subject: candidate.subject,
    clientId: candidate.clientId,
    scopes: [AGENT_SKILLS_READ_SCOPE],
    ...(typeof candidate.expiresAt === "number" ? { expiresAt: candidate.expiresAt } : {}),
    revocationStatus: "NOT_CHECKED"
  };
}

export async function resolveRuntimePrincipal({
  authorization,
  env = process.env,
  fetchImpl = globalThis.fetch,
  now = Date.now
}: RuntimePrincipalOptions): Promise<VerifiedRuntimePrincipal | null> {
  const match = /^Bearer ([^\s]+)$/.exec(authorization || "");
  const endpoint = configuredPrincipalVerificationUrl(env);
  if (!match || !endpoint || typeof fetchImpl !== "function") return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        authorization: `Bearer ${match[1]}`,
        accept: "application/json"
      },
      redirect: "error",
      signal: controller.signal
    });
    if (!response.ok) return null;
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) return null;
    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (declaredLength > 16 * 1024) return null;
    const raw = await response.text();
    if (new TextEncoder().encode(raw).byteLength > 16 * 1024) return null;
    return validPrincipal(JSON.parse(raw), Math.floor(now() / 1000));
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
