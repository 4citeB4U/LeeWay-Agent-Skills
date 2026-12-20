/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.MCP.PORTABILITY_TEST
TAG: TEST.MCP.MANDATORY_BOOTSTRAP_PORTABILITY.V1
5WH:
WHAT = Qualify portable MCP skill loading after mandatory bootstrap.
WHY = Ensure the inherited LeeWay core is delivered before specialist skills on arbitrary working directories.
WHO = LeeWay Agent Skills maintainers and CI.
WHERE = mcp-server/scripts/portability-smoke.mjs
WHEN = 2026-12-18
HOW = Run the built MCP server from an unrelated temporary working directory and verify bootstrap and specialist skill prompts.
*/
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const cwd = await fs.mkdtemp(path.join(os.tmpdir(), 'leeway-portability-'));
const client = new Client({ name: 'leeway-portability-verifier', version: '1.0.0' }, { capabilities: {} });
try {
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('./fixture-session-host.mjs', import.meta.url))], cwd }));
  const bootstrap = await client.callTool({ name: 'leeway_skill_bootstrap', arguments: {} });
  assert.ok(!bootstrap.isError, 'Mandatory LeeWay skill bootstrap must load before specialist calls');
  const { tools } = await client.listTools();
  for (const name of ['leeway-formula-governance', 'leeway-human-conversation', 'leeway-triposr']) {
    assert.ok(tools.some(tool => tool.name === name));
    const response = await client.callTool({ name, arguments: { instruction: 'Retrieve instructions for portability verification only.' } });
    assert.ok(!response.isError);
    const text = response.content?.find(item => item.type === 'text')?.text;
    assert.ok(text?.includes('LeeWay ecosystem portability law'));
    assert.ok(text?.includes('PLATFORM_TESTED'));
    assert.ok(text?.includes('SKILL DOCUMENTATION:'));
  }
  console.log(JSON.stringify({ status: 'PASS', platform: process.platform, unrelatedWorkingDirectory: true, sharedPortabilityApplied: true, toolCount: tools.length }));
} finally {
  await client.close();
  await fs.rmdir(cwd); // Only the empty temporary directory created by this test.
}
