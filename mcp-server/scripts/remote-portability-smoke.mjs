/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.MCP.REMOTE_TEST
TAG: TEST.MCP.REMOTE_MANDATORY_BOOTSTRAP.V1
5WH:
WHAT = Qualify remote Agent Skills MCP bootstrap and specialist access.
WHY = Prevent HTTP MCP clients from bypassing the mandatory inherited LeeWay skill core.
WHO = LeeWay Agent Skills maintainers and CI.
WHERE = mcp-server/scripts/remote-portability-smoke.mjs
WHEN = 2026-12-18
HOW = Authenticated local HTTP MCP client with a session-bound bootstrap header; verifies remote plan-only matrix access after bootstrap.
*/
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:net';
import { createServer as createHttpServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
const socket = createServer();
socket.listen(0, '127.0.0.1');
await once(socket, 'listening');
const port = socket.address().port;
await new Promise(resolve => socket.close(resolve));
const token = randomUUID();
const introspectionServer = createHttpServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/oauth/principal-verification' ||
      req.headers.authorization !== `Bearer ${token}`) {
    res.writeHead(401, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ active: false }));
    return;
  }
  res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify({
    verified: true,
    verification: 'CANONICAL_RUNTIME_JWT_VERIFIER',
    revocationStatus: 'NOT_CHECKED',
    issuer: 'https://zitadel.ci.leeway.invalid',
    subject: 'ci-subject-12345678',
    clientId: 'ci-agent-skills-client',
    scopes: ['agent.skills.read'],
    expiresAt: Math.floor(Date.now() / 1000) + 300
  }));
});
introspectionServer.listen(0, '127.0.0.1');
await once(introspectionServer, 'listening');
const introspectionPort = introspectionServer.address().port;
const server = spawn(process.execPath, [fileURLToPath(new URL('../../mcp-remote/dist/index.js', import.meta.url))], { env: { ...process.env, NODE_ENV: 'test', PORT: String(port), LEEWAY_MCP_HOST: '127.0.0.1', LEEWAY_RUNTIME_PRINCIPAL_VERIFICATION_URL: `http://127.0.0.1:${introspectionPort}/oauth/principal-verification` }, stdio: ['ignore', 'pipe', 'pipe'] });
const client = new Client({ name: 'leeway-remote-portability-verifier', version: '1.0.0' }, { capabilities: {} });
try {
  await new Promise((resolve, reject) => {
    let text = '';
    const timer = setTimeout(() => reject(new Error(`Remote startup timed out: ${text}`)), 10000);
    server.once('error', error => { clearTimeout(timer); reject(error); });
    server.once('exit', code => { clearTimeout(timer); reject(new Error(`Remote exit ${code}: ${text}`)); });
    server.stderr.on('data', data => { text += data; if (text.includes('auth=RUNTIME_OIDC_PRINCIPAL_REQUIRED')) { clearTimeout(timer); resolve(); } });
  });
  const url = new URL(`http://127.0.0.1:${port}/mcp`);
  const sessionId = randomUUID();
  const denied = await fetch(url);
  assert.equal(denied.status, 401);
  await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: { authorization: `Bearer ${token}`, 'x-leeway-skill-session-id': sessionId } } }));
  const preBootstrapSearch = await client.callTool({ name: 'search_leeway_skills', arguments: { query: 'security', limit: 3 } });
  assert.match(preBootstrapSearch.content?.[0]?.text || '', /LEEWAY_SKILL_BOOTSTRAP_REQUIRED/, 'Remote search must not bypass mandatory bootstrap');
  const preBootstrapMatrix = await client.callTool({ name: 'leeway_plan_skill_matrix', arguments: { scenarioId: 'production-web-application', maxSkillsPerWave: 8 } });
  assert.match(preBootstrapMatrix.content?.[0]?.text || '', /LEEWAY_SKILL_BOOTSTRAP_REQUIRED/, 'Remote skill-matrix planning must not bypass mandatory bootstrap');
  const bootstrap = await client.callTool({ name: 'leeway_skill_bootstrap', arguments: {} });
  assert.ok(!bootstrap.isError, 'Remote MCP must deliver mandatory bootstrap before specialist tools');
  const bootstrapData = JSON.parse(bootstrap.content[0].text);
  assert.equal(bootstrapData.state, 'BOOTSTRAP_LOADED');
  assert.equal(bootstrapData.loadedSkillIds.length, 10);
  assert.ok(bootstrapData.loadedSkillIds.includes('recursive-self-improvement'));
  const toolList = await client.listTools();
  assert.ok(toolList.tools.some(tool => tool.name === 'leeway_plan_skill_matrix'), 'Remote MCP must expose the plan-only skill-matrix tool');
  const matrix = await client.callTool({ name: 'leeway_plan_skill_matrix', arguments: { scenarioId: 'production-web-application', maxSkillsPerWave: 8 } });
  assert.ok(!matrix.isError, 'Remote skill-matrix planning must succeed after mandatory bootstrap');
  const matrixData = JSON.parse(matrix.content[0].text);
  assert.equal(matrixData.state, 'SKILL_MATRIX_PLAN_CANDIDATE');
  assert.equal(matrixData.authority, 'PLAN_ONLY');
  assert.equal(matrixData.candidate.nodes.length, 9);
  assert.ok(matrixData.candidate.waves.every(wave => wave.skillIds.length <= 8));
  assert.equal(matrixData.candidate.executionAuthorized, false);
  assert.equal(matrixData.candidate.workflowExecuted, false);
  assert.equal(matrixData.execution.receiptId, null);
  assert.equal(matrixData.execution.learningLedgerId, null);
  const verifierNode = matrixData.candidate.nodes.find(node => node.skillId === matrixData.candidate.verifier);
  assert.equal(verifierNode.role, 'FINAL_VERIFIER');
  assert.equal(matrixData.candidate.waves.find(wave => wave.id === verifierNode.waveId).stage, Math.max(...matrixData.candidate.waves.map(wave => wave.stage)));
  const result = await client.callTool({ name: 'read_leeway_skill', arguments: { name: 'leeway-human-conversation' } });
  assert.ok(!result.isError);
  assert.ok(result.content?.some(item => item.type === 'text' && item.text.includes('LeeWay ecosystem portability law') && item.text.includes('SKILL DOCUMENTATION:')));
  console.log(JSON.stringify({ status: 'PASS', transport: 'authenticated-local-HTTP-MCP', sharedPortabilityApplied: true }));
} finally {
  await client.close();
  if (server.exitCode === null) { const ended = once(server, 'exit'); server.kill(); await ended; }
  introspectionServer.closeAllConnections();
  await new Promise(resolve => introspectionServer.close(resolve));
}
