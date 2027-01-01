/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.MCP.STANDALONE
TAG: TEST.AGENT_SKILLS.STANDALONE.HTTP.V1
5WH:
WHAT = Exercise the compiled standalone MCP service over loopback HTTP.
WHY = Check authorization, session admission and byte-for-byte skill delivery before hosting.
WHO = LeeWay Agent Skills maintainers under Creator authority.
WHERE = mcp-remote/test/standalone.test.mjs
WHEN = 2026-12-23
HOW = Ephemeral TLS discovery and JWKS fixture, signed test tokens, JSON-RPC and local source comparisons.
LICENSE: MIT
*/
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash, generateKeyPairSync, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer as httpsServer } from 'node:https';
import { createServer as netServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { SignJWT } from 'jose';

const base = resolve(import.meta.dirname, '../..');
const executable = join(base, 'mcp-remote/dist/standalone.js');
const source = path => readFileSync(join(base, path), 'utf8').replace(/\r\n/g, '\n');
const digest = text => createHash('sha256').update(text).digest('hex');
const host = '127.0.0.1';
const protocolVersion = '2025-11-25';
const project = '123456789012345678';
const clientId = '123456789012345679';
const clientB = '123456789012345680';
const org = '123456789012345681';
const roles = 'urn:zitadel:iam:org:project:' + project + ':roles';
const role = 'agent.skills.read';
const scope = 'openid urn:zitadel:iam:org:project:id:' + project + ':aud ' +
  'urn:zitadel:iam:org:projects:roles urn:zitadel:iam:org:project:role:' + role;
const defaultClaims = { scope, [roles]: { [role]: { [org]: 'example.test' } } };
const env = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot };
const bootstrap = 'leeway_skill_bootstrap';
const list = 'list_leeway_skills';
const read = 'read_leeway_skill';
const search = 'search_leeway_skills';
const authority = 'get_leeway_authority';
const handoff = 'prepare_leeway_handoff';

async function listen(server) {
  server.listen(0, host);
  await once(server, 'listening');
  return server.address().port;
}

// A private issuer for this process only. No provider credentials or certificate validation bypass.
async function localIssuer(t, dir) {
  const cert = join(dir, 'tls.crt');
  const key = join(dir, 'tls.key');
  execFileSync(process.env.OPENSSL_BIN || 'openssl', [
    'req', '-newkey', 'rsa:2048', '-nodes', '-x509', '-days', '1',
    '-keyout', key, '-out', cert, '-subj', '/CN=' + host, '-addext', 'subjectAltName=IP:' + host,
  ], { cwd: dir, stdio: 'pipe', timeout: 15000 });
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: 'jwk' }), alg: 'RS256', kid: 'fixture', use: 'sig' };
  const server = httpsServer({ key: readFileSync(key), cert: readFileSync(cert) }, (req, res) => {
    res.setHeader('content-type', 'application/json');
    if (req.url === '/.well-known/openid-configuration') {
      res.end(JSON.stringify({
        issuer, jwks_uri: issuer + '/keys', authorization_endpoint: issuer + '/authorize',
        token_endpoint: issuer + '/token', code_challenge_methods_supported: ['S256'],
      }));
    } else if (req.url === '/keys') {
      res.end(JSON.stringify({ keys: [jwk] }));
    } else {
      res.writeHead(404).end();
    }
  });
  const issuer = 'https://' + host + ':' + await listen(server);
  t.after(() => { server.close(); server.closeAllConnections(); });
  function token(claims = {}) {
    const now = Math.floor(Date.now() / 1000);
    return new SignJWT({
      iss: issuer, aud: project, sub: 'fixture-reader', azp: clientId, iat: now, exp: now + 300, jti: randomUUID(),
      ...defaultClaims, ...claims,
    }).setProtectedHeader({ alg: 'RS256', kid: 'fixture', typ: 'JWT' }).sign(privateKey);
  }
  return { issuer, cert, token };
}

async function launch(t, dir, { issuer, cert }) {
  const spare = netServer();
  const port = await listen(spare);
  await new Promise(resolve => spare.close(resolve));
  const origin = 'http://' + host + ':' + port;
  const resource = 'https://' + host + ':' + port + '/mcp';
  const child = spawn(process.execPath, [executable], {
    cwd: dir, stdio: ['ignore', 'ignore', 'pipe'],
    env: {
      ...env, PORT: String(port), LEEWAY_MCP_HOST: host, NODE_EXTRA_CA_CERTS: cert,
      LEEWAY_SKILLS_ZITADEL_ISSUER: issuer, LEEWAY_SKILLS_ZITADEL_AUDIENCE: project,
      LEEWAY_SKILLS_RESOURCE_URL: resource, LEEWAY_SKILLS_ZITADEL_ORG_ID: org,
      LEEWAY_SKILLS_CLIENT_IDS: [clientId, clientB].join(','),
    },
  });
  let logs = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { logs += chunk; });
  const stopped = once(child, 'exit');
  async function stop() {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await stopped;
  }
  t.after(stop);
  for (let i = 0; i < 200 && child.exitCode === null; i++) {
    try {
      const response = await fetch(origin + '/health', { signal: AbortSignal.timeout(2000) });
      assert.equal(response.status, 200);
      const health = await response.json();
      assert.equal(health.skillCount, 509);
      return { origin, resource, stop };
    } catch (error) {
      if (error.cause?.code !== 'ECONNREFUSED') throw error;
      await delay(50);
    }
  }
  assert.fail('No healthy standalone listener. ' + logs);
}

const initialize = {
  jsonrpc: '2.0', id: 1, method: 'initialize',
  params: { protocolVersion, capabilities: {}, clientInfo: { name: 'loopback-qualification', version: '1' } },
};
const initialized = { jsonrpc: '2.0', method: 'notifications/initialized' };
const tools = { jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} };
let id = 2;
function call(name, args = {}) {
  return { jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name, arguments: args } };
}

function client(origin, token) {
  async function send(message, session, expected = 200, extra = {}) {
    const response = await fetch(origin + '/mcp', {
      method: message ? 'POST' : 'DELETE',
      headers: {
        accept: 'application/json, text/event-stream', 'content-type': 'application/json',
        ...(token && { authorization: 'Bearer ' + token }),
        ...(session && { 'mcp-session-id': session, 'mcp-protocol-version': protocolVersion }),
        ...extra,
      },
      body: JSON.stringify(message), signal: AbortSignal.timeout(10000),
    });
    const text = await response.text();
    const name = message?.params?.name ?? message?.method ?? 'DELETE';
    assert.equal(response.status, expected, name + ' returned HTTP ' + response.status + ', expected ' + expected);
    if (expected >= 400) assert.equal(response.headers.get('mcp-session-id'), null);
    let body = null;

    if (text.trim()) {
      const contentType =
        response.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream')) {
        const events = text.replace(/\r\n/g, '\n')
          .split('\n\n');

        const messages = [];

        for (const event of events) {
          const data = event.split('\n')
            .filter(line => line.startsWith('data:'))
            .map(line => line.slice(5).replace(/^ /, ''))
            .join('\n');

          if (data) messages.push(JSON.parse(data));
        }

        if (message?.id !== undefined) {
          body = messages.find(item => item.id === message.id);
          assert.ok(body, 'Matching JSON-RPC SSE response missing');
        } else {
          body = messages[0] ?? null;
        }
      } else {
        body = JSON.parse(text);
      }
    }
    if (expected === 200) {
      assert.equal(body.id, message.id, name);
      assert.equal(body.jsonrpc, '2.0');
      assert.equal(body.error, undefined, name + ' JSON-RPC error');
    }
    return { headers: response.headers, result: body?.result };
  }
  async function begin(checkOrder = false) {
    const { headers, result } = await send(initialize);
    const session = headers.get('mcp-session-id');
    assert.match(session, /^[A-Za-z0-9._:-]{16,128}$/);
    assert.equal(result.protocolVersion, protocolVersion);
    assert.ok(result.capabilities.tools);
    if (checkOrder) {
      await send(call(bootstrap), session, 400);
      await send(initialize, session, 400);
    }
    await send(initialized, session, 202);
    return session;
  }
  async function tool(session, name, args, blocked = false) {
    const { result } = await send(call(name, args), session);
    assert.equal(result.content[0].type, 'text');
    const text = result.content[0].text;
    if (blocked) {
      assert.equal(JSON.parse(text).error, 'LEEWAY_SKILL_BOOTSTRAP_REQUIRED', name);
    } else {
      assert.notEqual(result.isError, true, name + ' tool failed');
    }
    return text;
  }
  return { send, begin, tool };
}

test('standalone startup fails closed without OAuth configuration', () => {
  const result = spawnSync(process.execPath, [executable], { env, encoding: 'utf8', timeout: 10000 });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /OAUTH_CONFIGURATION_REQUIRED/);
});

test('compiled standalone MCP with a local HTTPS issuer', { timeout: 90000 }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'leeway-skills-'));
  try {
    const auth = await localIssuer(t, dir);
    const app = await launch(t, dir, auth);
    const { origin, resource } = app;
    const token = await auth.token();
    const { send, begin, tool } = client(origin, token);

    await t.test('health, unauthenticated challenge and protected-resource discovery', async () => {
      const path = '/.well-known/oauth-protected-resource/mcp';
      const denied = await client(origin).send(initialize, undefined, 401);
      assert.ok(denied.headers.get('www-authenticate').includes('resource_metadata="' + new URL(resource).origin + path + '"'));
      for (const url of [path, '/.well-known/oauth-protected-resource']) {
        const response = await fetch(origin + url);
        assert.equal(response.status, 200);
        const metadata = await response.json();
        assert.equal(metadata.resource, resource);
        assert.deepEqual(metadata.authorization_servers, [auth.issuer]);
        assert.deepEqual(metadata.bearer_methods_supported, ['header']);
        assert.ok(metadata.scopes_supported.includes('urn:zitadel:iam:org:project:role:' + role));
      }
    });

    await t.test('untrusted origin, malformed token and incorrect signature', async () => {
      await send(initialize, undefined, 403, { origin: 'https://untrusted.example' });
      await client(origin, 'invalid').send(initialize, undefined, 401);
      const [header, payload, signature] = token.split('.');
      const badSignature = (signature[0] === 'A' ? 'B' : 'A') + signature.slice(1);
      await client(origin, [header, payload, badSignature].join('.')).send(initialize, undefined, 401);
    });

    for (const [name, status, claims] of [
      ['wrong audience', 401, { aud: 'different-project' }],
      ['wrong issuer', 401, { iss: 'https://wrong.example' }],
      ['expired token', 401, { exp: 1 }],
      ['missing token identifier', 401, { jti: undefined }],
      ['unapproved client', 403, { azp: 'other-client' }],
      ['insufficient scopes', 403, { scope: 'openid' }],
      ['missing role scope', 403, { scope: scope.slice(0, scope.lastIndexOf(' ')) }],
      ['null scope claim', 403, { scope: null }],
      ['non-string scope claim', 403, { scope: ['openid'] }],
      ['missing role claim', 403, { [roles]: undefined }],
      ['wrong role', 403, { [roles]: { 'different-role': { [org]: 'example.test' } } }],
      ['wrong organization', 403, { [roles]: { [role]: { other: 'different.example' } } }],
      ['scope-less token missing project role claim', 403, {
        scope: undefined, [roles]: undefined,
        'urn:zitadel:iam:org:project:roles': { [role]: { [org]: 'example.test' } },
      }],
      ['scope-less token with wrong role', 403, {
        scope: undefined, [roles]: { 'different-role': { [org]: 'example.test' } },
      }],
      ['scope-less token with wrong organization', 403, {
        scope: undefined, [roles]: { [role]: { other: 'different.example' } },
      }],
      ['scope-less token with unapproved client', 403, {
        scope: undefined, azp: undefined, client_id: 'unapproved-client',
      }],
      ['scope-less token with wrong audience', 401, { scope: undefined, aud: 'different-project' }],
    ]) {
      await t.test('rejects signed token with ' + name + ' (HTTP ' + status + ')', async () => {
        await client(origin, await auth.token(claims)).send(initialize, undefined, status);
      });
    }

    await t.test('accepts Zitadel-shaped JWT access token without scope claim when role binding is authorized', async () => {
      const tokenWithoutScope = await auth.token({
        scope: undefined,
        azp: undefined,
        client_id: clientId,
        aud: [project, clientId, '397622361785898800'],
      });
      const zitadel = client(origin, tokenWithoutScope);
      const session = await zitadel.begin();
      const catalog = await zitadel.send(tools, session);
      assert.equal(catalog.result.tools.length, 6);
      const bundle = JSON.parse(await zitadel.tool(session, bootstrap));
      assert.equal(bundle.ok, true);
      assert.equal(bundle.loadedSkillIds.length, 9);
      await zitadel.send(undefined, session, 204);
    });

    await t.test('session lifecycle, mandatory bootstrap, six tools and complete catalog', async t => {
      await send(call(bootstrap), undefined, 400);
      await send(initialized, undefined, 400);
      await send(tools, 'unknown-session-identifier', 404);
      const first = await begin(true);
      const second = await begin();
      assert.notEqual(first, second);
      const examples = {
        [list]: {}, [read]: { name: 'leeway-engineering-master' }, [search]: { query: 'leeway-engineering-master' },
        [authority]: {}, [handoff]: {
          task_id: 'local-test', creator_instruction: 'Prepare handoff', goal: 'Inspect metadata',
          requested_capability: 'qualification',
        },
      };
      const catalog = await send(tools, first);
      assert.deepEqual(catalog.result.tools.map(item => item.name).sort(), [bootstrap, ...Object.keys(examples)].sort());
      for (const [name, args] of Object.entries(examples)) await tool(first, name, args, true);

      const bundle = JSON.parse(await tool(first, bootstrap));
      const policy = source('config/mandatory-skill-bootstrap.v1.json');
      const mandatory = JSON.parse(policy).mandatory_skill_ids;
      assert.equal(bundle.ok, true);
      assert.equal(bundle.bootstrapDoesNotGrantExecutionAuthority, true);
      assert.equal(bundle.policySha256, digest(policy));
      assert.equal(mandatory.length, 9);
      assert.deepEqual(bundle.loadedSkillIds, mandatory);
      assert.deepEqual(bundle.skills.map(item => item.skillId), mandatory);
      assert.deepEqual(bundle.rootInstructions.map(item => item.path).sort(), ['AGENTS.md', 'MEMORY.md']);
      for (const item of [...bundle.rootInstructions, ...bundle.skills]) {
        const file = item.path ?? 'skills/' + item.skillId + '/SKILL.md';
        assert.equal(digest(item.content), digest(source(file)), file);
        assert.equal(item.sha256, digest(item.content), file);
      }

      await tool(second, list, {}, true);
      await send(initialize, first, 400);
      for (const claims of [{ sub: 'another-subject' }, { azp: clientB }]) {
        const other = client(origin, await auth.token(claims));
        await other.send(call(list), first, 404);
        await other.send(undefined, first, 404);
      }
      await client(origin).send(call(list), first, 401);
      assert.equal(digest(await tool(first, authority)), digest(source('AGENTS.md')));
      const hits = JSON.parse(await tool(first, search, examples[search]));
      assert.ok(hits.some(item => item.path === 'skills/leeway-engineering-master/SKILL.md'));
      const envelope = JSON.parse(await tool(first, handoff, examples[handoff]));
      assert.equal(envelope.task_id, examples[handoff].task_id);
      assert.equal(envelope.formula_execution_state, 'NOT_EXECUTED');

      const paths = readdirSync(join(base, 'skills'), { recursive: true })
        .filter(file => file.endsWith(sep + 'SKILL.md')).map(file => 'skills/' + file.split(sep).join('/')).sort();
      assert.equal(paths.length, 509);
      const entries = [];
      const sizes = [];
      for (const offset of [0, 200, 400, 509]) {
        const page = JSON.parse(await tool(first, list, { offset, limit: 200 }));
        sizes.push(page.length);
        entries.push(...page);
      }
      assert.deepEqual(sizes, [200, 200, 109, 0]);
      assert.deepEqual(entries.map(item => item.path).sort(), paths);
      const prefix = source('config/portability-contract.md') + '\n\nSKILL DOCUMENTATION:\n';
      const manifest = createHash('sha256');
      for (const path of paths) {
        const output = await tool(first, read, { name: path });
        assert.ok(output.startsWith(prefix), path);
        const sha256 = digest(output.slice(prefix.length));
        assert.equal(sha256, digest(source(path)), path);
        manifest.update(path + '\0' + sha256 + '\n');
      }
      // Independently computed from the 509 Git blobs in 28d5a68e456123c4d9bca9d8c9eefbc6e3dd4bda.
      const manifestSha256 = manifest.digest('hex');
      assert.equal(manifestSha256, '7fa0663c909819a4b74d0c654103b9d872599c350e019afae89ac44734c7b4f4');
      t.diagnostic('Retrieved 509 path + SHA-256 pairs, pages ' + sizes.join('/') + ', digest ' + manifestSha256);
      await send(undefined, first, 204);
      await send(call(list), first, 404);
      await tool(second, list, {}, true);
      await app.stop();
      const restarted = await launch(t, dir, auth);
      await client(restarted.origin, token).send(call(list), second, 404);
      await restarted.stop();
    });
  } finally {
    t.after(() => rmSync(dir, { recursive: true, force: true }));
  }
});
