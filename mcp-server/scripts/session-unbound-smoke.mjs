/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT.SKILLS.MCP.TEST
TAG: D061.SKILL.SESSION.UNBOUND.PROTOCOL
5WH:
WHAT = Verify the unbound primary MCP rejects session admission.
WHY = A bootstrap bundle must not bypass the receipt gate.
WHO = Agent Skills test runners.
WHERE = mcp-server/scripts/session-unbound-smoke.mjs
WHEN = D061 draft-only repair.
HOW = Exercise the default stdio server with a real MCP client.
LICENSE: MIT
*/
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const client = new Client({ name: 'leeway-unbound-test', version: '1.0.0' });
try {
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))]
  }));
  const bootstrap = await client.callTool({ name: 'leeway_skill_bootstrap', arguments: {} });
  assert.equal(bootstrap.isError, true);
  assert.match(bootstrap.content[0].text, /SKILL_SESSION_RECEIPT_PROVIDER_UNBOUND/);
  const call = await client.callTool({ name: 'leeway-agent-operating-loop', arguments: {} });
  assert.equal(call.isError, true);
  assert.match(call.content[0].text, /LEEWAY_SKILL_BOOTSTRAP_REQUIRED/);
  console.log('UNBOUND_SESSION_FAIL_CLOSED=PASS');
} finally {
  await client.close();
}
