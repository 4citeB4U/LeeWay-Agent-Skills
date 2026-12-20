/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT.SKILLS.MCP.SESSION.TEST
TAG: D061.SKILL.SESSION.CLIENT.REGRESSION
5WH:
WHAT = Test the draft Skills session receipt client with isolated doubles.
WHY = Reject responses bound to a different principal, source or session.
WHO = Agent Skills source reviewers.
WHERE = mcp-server/src/skill-session-client.test.ts
WHEN = D061 draft-only repair.
HOW = Node test runner with synthetic Runtime responses.
LICENSE: MIT
*/
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createSkillSessionClient, createRuntimeSkillSessionTransport } from "./skill-session-client.js";

const now = 1800000000000;
const manifest = { memorySha256: "a".repeat(64), policyId: "LEEWAY.MANDATORY.SKILL.BOOTSTRAP.V1",
  policyVersion: "1.0.0", policySha256: "c".repeat(64) };
const principal = { issuer: "https://issuer.example", subject: "principal-001", clientId: "client-001" };
const binding = { sessionId: "session-000000001", sourceRevision: "b".repeat(40),
  validUntil: now + 60000, tenantId: "tenant-001", principal };
const sha = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
function client(change: (value: Record<string, unknown>) => unknown = value => value) {
  return createSkillSessionClient({
    getBinding: async () => binding, now: () => now,
    callRuntimeTool: async input => {
      const evidence = { schema: "leeway.skills.session-receipt.v1", tenantId: binding.tenantId,
        principal, requestId: "skills-session-" + sha([binding.tenantId, principal, binding.sessionId]), ...input };
      return change({ ok: true, receiptId: "test-receipt", receiptHash: "d".repeat(64), evidence });
    }
  });
}
test("matching Runtime readback binds the client session", async () => {
  assert.deepEqual(await client()(manifest), {
    receiptId: "test-receipt", receiptHash: "d".repeat(64), validUntil: binding.validUntil
  });
});
test("reject a different principal, session, digest, source, policy or validity", async () => {
  for (const change of [{ principal: { ...principal, subject: "other" } },
    { sessionId: "other-session-001" }, { memorySha256: "e".repeat(64) },
    { sourceRevision: "e".repeat(40) }, { policyVersion: "other" },
    { validUntil: now + 1 }, { tenantId: "other" }]) {
    await assert.rejects(client(value => ({ ...value, evidence: {
      ...(value.evidence as object), ...change
    } }))(manifest));
  }
});
test("reject unavailable provider and malformed receipt", async () => {
  await assert.rejects(client(() => ({ ok: false }))(manifest));
  await assert.rejects(client(value => ({ ...value, receiptHash: "bad" }))(manifest));
  await assert.rejects(createSkillSessionClient({
    getBinding: async () => binding, now: () => now,
    callRuntimeTool: async () => { throw Error("offline"); }
  })(manifest));
});
test("reject expired bindings before calling Runtime", async () => {
  let called = false;
  const admit = createSkillSessionClient({
    getBinding: async () => ({ ...binding, validUntil: now }), now: () => now,
    callRuntimeTool: async () => { called = true; return {}; }
  });
  await assert.rejects(admit(manifest));
  assert.equal(called, false);
});
test("transport rejects non-HTTPS and non-MCP endpoints", () => {
  for (const endpoint of ["http://runtime.example/mcp", "https://runtime.example/healthz",
    "https://user:pass@runtime.example/mcp", "https://runtime.example/mcp?token=x"]) {
    assert.throws(() => createRuntimeSkillSessionTransport({ endpoint, getAccessToken: async () => "" }));
  }
});
