/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT.SKILLS.MCP.TEST
TAG: D061.SKILL.SESSION.SYNTHETIC.TEST.HOST
5WH:
WHAT = Run existing MCP protocol tests with a synthetic session binding.
WHY = Exercise transport behavior without claiming a live receipt.
WHO = Agent Skills test runners only.
WHERE = mcp-server/scripts/fixture-session-host.mjs
WHEN = D061 draft-only repair.
HOW = Inject a test-only Runtime response into the normal server.
LICENSE: MIT
*/
import { createHash } from 'node:crypto';
import { startLeewaySkillsMCPServer } from '../dist/index.js';
import { createSkillSessionClient } from '../dist/skill-session-client.js';

const principal = { issuer: 'https://test.invalid', subject: 'test-subject', clientId: 'test-client' };
const binding = { principal, tenantId: 'test-tenant', sessionId: 'test-session-00001',
  sourceRevision: 'b'.repeat(40), validUntil: Date.now() + 60000 };
const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
// This fixture has no authority, network or production registration.
const sessionClient = createSkillSessionClient({
  getBinding: async () => binding,
  callRuntimeTool: async input => ({
    ok: true, receiptId: 'synthetic-test-only', receiptHash: 'd'.repeat(64),
    evidence: { schema: 'leeway.skills.session-receipt.v1', tenantId: binding.tenantId,
      principal, requestId: 'skills-session-' + sha([binding.tenantId, principal, binding.sessionId]), ...input }
  })
});
await startLeewaySkillsMCPServer({ sessionClient });
