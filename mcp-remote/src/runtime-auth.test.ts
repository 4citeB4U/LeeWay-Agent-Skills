/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.MCP.RUNTIME_AUTH_TESTS
TAG: TEST.REMOTE_MCP.RUNTIME_PRINCIPAL_AUTH.V1
5WH:
WHAT = Verify Runtime-backed principal authentication for the standalone Agent Skills MCP.
WHY = Ensure only verified principals with agent.skills.read access reach skill tools.
WHO = LeeWay Agent Skills maintainers and CI.
WHERE = mcp-remote/src/runtime-auth.test.ts
WHEN = 2026-12-18
HOW = Exercise fail-closed endpoint validation, token forwarding, principal minimization, expiry, scope, and test-only loopback behavior.
*/

import test from "node:test";
import assert from "node:assert/strict";
import { resolveRuntimePrincipal } from "./runtime-auth.js";

const env = { LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL: "https://runtime.example.test/oauth/principal-verification" };
const principal = {
  verified: true,
  verification: "CANONICAL_RUNTIME_JWT_VERIFIER",
  revocationStatus: "NOT_CHECKED",
  issuer: "https://zitadel.example.test",
  subject: "subject-12345678",
  clientId: "client-123",
  scopes: ["agent.skills.read", "read:runtime"],
  expiresAt: 1890000000
};

test("missing bearer or missing endpoint fails closed without network access", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return new Response(JSON.stringify(principal)); };
  assert.equal(await resolveRuntimePrincipal({ authorization: undefined, env, fetchImpl }), null);
  assert.equal(await resolveRuntimePrincipal({ authorization: "Bearer token", env: {}, fetchImpl }), null);
  assert.equal(calls, 0);
});

test("principal-verification endpoint must be exact HTTPS resource path", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return new Response(JSON.stringify(principal)); };
  for (const value of [
    "http://runtime.example.test/oauth/principal-verification",
    "https://runtime.example.test/other",
    "https://user:pass@runtime.example.test/oauth/principal-verification",
    "https://runtime.example.test/oauth/principal-verification?redirect=https://evil.test"
  ]) {
    assert.equal(await resolveRuntimePrincipal({
      authorization: "Bearer token",
      env: { LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL: value },
      fetchImpl
    }), null);
  }
  assert.equal(calls, 0);
});

test("valid caller token is forwarded only to Runtime and minimized principal is returned", async () => {
  let observed;
  const fetchImpl: typeof fetch = async (input, init) => {
    observed = {
      url: String(input),
      method: init?.method,
      authorization: new Headers(init?.headers).get("authorization"),
      redirect: init?.redirect
    };
    return new Response(JSON.stringify({ ...principal, internalToken: "must-not-escape", scopes: principal.scopes }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };
  const result = await resolveRuntimePrincipal({
    authorization: "Bearer caller-token",
    env,
    fetchImpl,
    now: () => 1800000000000
  });
  assert.deepEqual(observed, {
    url: env.LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL,
    method: "POST",
    authorization: "Bearer caller-token",
    redirect: "error"
  });
  assert.deepEqual(result, {
    issuer: "https://zitadel.example.test",
    subject: "subject-12345678",
    clientId: "client-123",
    scopes: ["agent.skills.read"],
    expiresAt: 1890000000,
    revocationStatus: "NOT_CHECKED"
  });
  assert.equal(JSON.stringify(result).includes("caller-token"), false);
});

test("inactive, missing-scope, expired, malformed, and oversized assertions fail closed", async () => {
  const cases = [
    { ...principal, verified: false },
    { ...principal, scopes: ["read:runtime"] },
    { ...principal, expiresAt: 1700000000 },
    { ...principal, issuer: "http://zitadel.example.test" },
    { ...principal, revocationStatus: "UNKNOWN" },
    { ...principal, subject: "x" }
  ];
  for (const candidate of cases) {
    const result = await resolveRuntimePrincipal({
      authorization: "Bearer token",
      env,
      fetchImpl: async () => new Response(JSON.stringify(candidate), {
        status: 200, headers: { "content-type": "application/json" }
      }),
      now: () => 1800000000000
    });
    assert.equal(result, null);
  }
  const oversized = await resolveRuntimePrincipal({
    authorization: "Bearer token",
    env,
    fetchImpl: async () => new Response("x".repeat(17000), {
      status: 200, headers: { "content-type": "application/json" }
    }),
    now: () => 1800000000000
  });
  assert.equal(oversized, null);
});

test("HTTP failures and invalid content types fail closed", async () => {
  for (const response of [
    new Response("{}", { status: 401, headers: { "content-type": "application/json" } }),
    new Response("{}", { status: 200, headers: { "content-type": "text/plain" } })
  ]) {
    assert.equal(await resolveRuntimePrincipal({
      authorization: "Bearer token", env, fetchImpl: async () => response
    }), null);
  }
});

test("plain HTTP loopback is accepted only for explicit test mode", async () => {
  const loopbackEnv = {
    NODE_ENV: "test",
    LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL: "http://127.0.0.1:8788/oauth/principal-verification"
  };
  const fetchImpl: typeof fetch = async () => new Response(JSON.stringify(principal), {
    status: 200, headers: { "content-type": "application/json" }
  });
  const testResult = await resolveRuntimePrincipal({
    authorization: "Bearer test-token", env: loopbackEnv, fetchImpl, now: () => 1800000000000
  });
  assert.equal(testResult?.subject, principal.subject);
  const productionResult = await resolveRuntimePrincipal({
    authorization: "Bearer test-token",
    env: { ...loopbackEnv, NODE_ENV: "production" },
    fetchImpl,
    now: () => 1800000000000
  });
  assert.equal(productionResult, null);
});
