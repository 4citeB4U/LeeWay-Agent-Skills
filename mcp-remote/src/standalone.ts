#!/usr/bin/env node
import { createRemoteJWKSet, jwtVerify } from 'jose';

/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.MCP.REMOTE
TAG: SERVER.AGENT_SKILLS.REMOTE.MANDATORY_BOOTSTRAP.V1
5WH:
WHAT = Provide authenticated remote HTTP access to LeeWay Agent Skills with mandatory inherited skill bootstrap.
WHY = Ensure remote clients receive the same non-removable Standards, engineering, header and dialect core as stdio MCP clients.
WHO = Creator/Human Authority; LeeWay Agent Skills maintainers.
WHERE = mcp-remote/src/index.ts
WHEN = 2026-12-18
HOW = Session-bound HTTP bootstrap, hash-identified skill sources, and fail-closed tool handlers.
AUTHORITY: LeeWay Standards; bootstrap does not grant execution authority.
LICENSE: MIT
*/
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import * as z from 'zod/v4';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { Readable } from 'node:stream';

async function readCanonical(file: string): Promise<string> {
  return (await fs.readFile(file, 'utf8')).replace(/\r\n/g, '\n');
}
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');
const skillsRoot = path.join(repoRoot, 'skills');
const mandatorySkillIds = [
  'moe-skill-master',
  'leeway-engineering-master',
  'leeway-standards-enforcer',
  'leeway-engineering-header',
  'leeway-dialect-and-executive-presence',
  'leeway-agent-operating-loop',
  'leeway-human-conversation',
  'leeway-og-expressive-identity',
  'leeway-skill-orchestrator',
];
const bootstrapContext = new AsyncLocalStorage<{ key: string }>();
const bootstrapSessions = new Map<string, { complete: boolean; expiresAt: number }>();
const bootstrapTtlMs = 4 * 60 * 60 * 1000;
function currentBootstrapState() {
  const key = bootstrapContext.getStore()?.key;
  if (!key) return null;
  const now = Date.now();
  let state = bootstrapSessions.get(key);
  if (!state || state.expiresAt <= now) state = { complete: false, expiresAt: now + bootstrapTtlMs };
  state.expiresAt = now + bootstrapTtlMs;
  bootstrapSessions.delete(key);
  bootstrapSessions.set(key, state);
  while (bootstrapSessions.size > 4096) {
    const oldest = bootstrapSessions.keys().next().value;
    if (oldest) bootstrapSessions.delete(oldest);
  }
  return state;
}
async function loadMandatorySkillBundle() {
  const policyText = await readCanonical(path.join(repoRoot, 'config/mandatory-skill-bootstrap.v1.json'));
  const policy = JSON.parse(policyText) as { policy_id?: string; mandatory_skill_ids?: unknown };
  if (policy.policy_id !== 'LEEWAY.MANDATORY.SKILL.BOOTSTRAP.V1' ||
      !Array.isArray(policy.mandatory_skill_ids) ||
      JSON.stringify(policy.mandatory_skill_ids) !== JSON.stringify(mandatorySkillIds)) {
    throw new Error('MANDATORY_SKILL_POLICY_MISMATCH');
  }
  const policySha256 = createHash('sha256').update(policyText, 'utf8').digest('hex');
  const rootInstructions = [];
  for (const file of ['AGENTS.md', 'MEMORY.md']) {
    const content = await readCanonical(path.join(repoRoot, file));
    rootInstructions.push({
      path: file,
      sha256: createHash('sha256').update(content, 'utf8').digest('hex'),
      content,
    });
  }
  const skills = [];
  for (const skillId of mandatorySkillIds) {
    const skill = await findSkill(skillId);
    if (!skill) throw new Error('MANDATORY_SKILL_MISSING');
    skills.push({
      skillId,
      sha256: createHash('sha256').update(skill.content, 'utf8').digest('hex'),
      content: skill.content,
    });
  }
  return {
    policyId: 'LEEWAY.MANDATORY.SKILL.BOOTSTRAP.V1',
    policySha256,
    rootInstructions,
    skills,
    requiredStandardsRead: [
      'https://github.com/4citeB4U/LeeWay-Standards/blob/main/Docs/governance/LEEWAY-CANONICAL-ENGINEERING-LAWS.md',
      'https://github.com/4citeB4U/LeeWay-Standards/blob/main/standards/PERMANENT-ENGINEERING-RULES.md',
      'https://github.com/4citeB4U/LeeWay-Engineering/blob/main/contracts/EDUCATIONAL-ADOPTION-CONTRACT.md',
      'https://github.com/4citeB4U/Receipt-Authority/blob/main/README.md',
    ],
    canonicalStandardsReadByThisTool: false,
    execution: 'NOT_RUN',
    workflowExecuted: false,
  };
}
function bootstrapRequiredResult() {
  return textResult(JSON.stringify({
    ok: false,
    error: 'LEEWAY_SKILL_BOOTSTRAP_REQUIRED',
    requiredFirstTool: 'leeway_skill_bootstrap',
    requiredSkillIds: mandatorySkillIds,
    operationMayHaveExecuted: false,
  }));
}

const port = Number(process.env.PORT || process.env.LEEWAY_MCP_PORT || '8788');
const host = process.env.LEEWAY_MCP_HOST || '0.0.0.0';
const issuer = process.env.LEEWAY_SKILLS_ZITADEL_ISSUER || '';
const audience = process.env.LEEWAY_SKILLS_ZITADEL_AUDIENCE || '';
const resource = process.env.LEEWAY_SKILLS_RESOURCE_URL || '';
const requiredScope = 'agent.skills.read';
const roleScope = 'urn:zitadel:iam:org:project:role:' + requiredScope;
const audienceScope = 'urn:zitadel:iam:org:project:id:' + audience + ':aud';
const projectsRoleScope = 'urn:zitadel:iam:org:projects:roles';
const roleClaim = 'urn:zitadel:iam:org:project:' + audience + ':roles';
const organization = process.env.LEEWAY_SKILLS_ZITADEL_ORG_ID || '';
const approvedClients = (process.env.LEEWAY_SKILLS_CLIENT_IDS || '')
  .split(',').map(value => value.trim()).filter(Boolean);

if (!issuer || !audience || !resource || !organization || !approvedClients.length) {
  throw new Error('OAUTH_CONFIGURATION_REQUIRED');
}

const resourceUrl = new URL(resource);

if (
  resourceUrl.protocol !== 'https:' ||
  resourceUrl.pathname !== '/mcp' ||
  resourceUrl.search ||
  resourceUrl.hash
) {
  throw new Error('INVALID_RESOURCE_URL');
}

const discoveryResponse = await fetch(
  `${issuer}/.well-known/openid-configuration`,
  { signal: AbortSignal.timeout(15000) }
);

if (!discoveryResponse.ok) {
  throw new Error('OIDC_DISCOVERY_FAILED');
}

const discovery = await discoveryResponse.json();

if (
  discovery.issuer !== issuer ||
  typeof discovery.jwks_uri !== 'string' ||
  new URL(discovery.jwks_uri).protocol !== 'https:'
) {
  throw new Error('INVALID_OIDC_DISCOVERY');
}

const jwks = createRemoteJWKSet(
  new URL(discovery.jwks_uri)
);

const sessions = new Map<
  string,
  { principal: string; expiresAt: number; initialized: boolean }
>();

const metadataUrl =
  `${resourceUrl.origin}/.well-known/oauth-protected-resource/mcp`;
const allowedHosts = (process.env.LEEWAY_MCP_ALLOWED_HOSTS || '')
  .split(',')
  .map(v => v.trim().toLowerCase())
  .filter(Boolean);

interface SkillEntry {
  name: string;
  description: string;
  path: string;
  content: string;
}

function textResult(text: string) {
  return { content: [{ type: 'text' as const, text }] };
}

function parseFrontmatter(content: string, fallbackName: string) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let name = fallbackName;
  let description = 'LeeWay Agent Skill';

  if (lines[0]?.trim() === '---') {
    const end = lines.slice(1).findIndex(line => line.trim() === '---');
    if (end >= 0) {
      for (const line of lines.slice(1, end + 1)) {
        const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (!match) continue;
        const key = match[1].toLowerCase();
        const value = match[2].trim().replace(/^['"]|['"]$/g, '');
        if (key === 'name' && value) name = value;
        if (key === 'description' && value && value !== '>' && value !== '|') description = value;
      }
    }
  }

  return { name, description };
}

async function findSkillFiles(root: string): Promise<string[]> {
  const found: string[] = [];

  async function walk(current: string): Promise<void> {
    let entries;
    try {
      entries = await fs.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'dist') continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile() && entry.name === 'SKILL.md') found.push(full);
    }
  }

  await walk(root);
  return found.sort();
}

let skillCache: SkillEntry[] | null = null;
let skillCacheAt = 0;
const CACHE_MS = 30_000;

async function loadSkills(): Promise<SkillEntry[]> {
  if (skillCache && Date.now() - skillCacheAt < CACHE_MS) return skillCache;

  const files = await findSkillFiles(skillsRoot);
  const skills: SkillEntry[] = [];

  for (const file of files) {
    try {
      const content = await readCanonical(file);
      const folder = path.basename(path.dirname(file));
      const meta = parseFrontmatter(content, folder);
      skills.push({
        name: meta.name,
        description: meta.description,
        path: path.relative(repoRoot, file).replace(/\\/g, '/'),
        content,
      });
    } catch {
      // Ignore unreadable skill files; callers can still see all valid skills.
    }
  }

  skillCache = skills;
  skillCacheAt = Date.now();
  return skills;
}

async function findSkill(name: string): Promise<SkillEntry | undefined> {
  const needle = name.trim().toLowerCase();
  const skills = await loadSkills();

  const exact = skills.find(skill => skill.path.toLowerCase() === needle);
  if (exact) return exact;

  const matches = skills.filter(skill =>
    skill.name.toLowerCase() === needle ||
    path.basename(path.dirname(skill.path)).toLowerCase() === needle
  );

  return matches.length === 1 ? matches[0] : undefined;
}
function buildServer(): McpServer {
  const getBootstrapState = () => currentBootstrapState();
  const server = new McpServer({
    name: 'leeway-agent-skills-remote',
    version: '1.0.0',
  });

  server.registerTool(
    'leeway_skill_bootstrap',
    {
      description: 'MANDATORY FIRST MCP TOOL CALL for every LeeWay remote skills session. Returns the complete non-removable Standards, engineering, 5WH header, dialect, operating-loop, conversation, identity and orchestration skill bundle. All other tools remain blocked until this succeeds.',
      inputSchema: z.object({}),
    },
    async () => {
      const bootstrapState = getBootstrapState();
      if (!bootstrapState) return textResult(JSON.stringify({ ok: false, error: 'LEEWAY_SKILL_SESSION_ID_REQUIRED' }));
      try {
        const bundle = await loadMandatorySkillBundle();
        bootstrapState.complete = true;
        return textResult(JSON.stringify({
          ok: true,
          state: 'BOOTSTRAP_LOADED',
          policyId: bundle.policyId,
          policySha256: bundle.policySha256,
          loadedSkillIds: bundle.skills.map(skill => skill.skillId),
          rootInstructions: bundle.rootInstructions,
          skills: bundle.skills,
          requiredStandardsRead: bundle.requiredStandardsRead,
          canonicalStandardsReadByThisTool: bundle.canonicalStandardsReadByThisTool,
          execution: bundle.execution,
          workflowExecuted: bundle.workflowExecuted,
          bootstrapDoesNotGrantExecutionAuthority: true,
        }, null, 2));
      } catch (error) {
        bootstrapState.complete = false;
        return textResult(JSON.stringify({
          ok: false,
          state: 'LEEWAY_SKILL_AUTHORITY_BLOCKED',
          error: error instanceof Error ? error.message : 'MANDATORY_SKILL_BOOTSTRAP_FAILED',
          operationMayHaveExecuted: false,
        }));
      }
    },
  );

  server.registerTool(
    'list_leeway_skills',
    {
      description: 'List LeeWay Agent Skills, optionally filtered by text. Read-only.',
      inputSchema: z.object({
        query: z.string().optional(),
        limit: z.number().int().min(1).max(200).default(50),
        offset: z.number().int().min(0).default(0),
      }),
    },
    async ({ query, limit, offset }) => {
      if (!getBootstrapState()?.complete) return bootstrapRequiredResult();
      const skills = await loadSkills();
      const q = (query || '').trim().toLowerCase();
      const filtered = q
        ? skills.filter(s => `${s.name} ${s.description} ${s.path}`.toLowerCase().includes(q))
        : skills;

      return textResult(JSON.stringify(filtered.slice(offset, offset + limit).map(s => ({
        name: s.name,
        description: s.description,
        path: s.path,
      })), null, 2));
    },
  );

  server.registerTool(
    'read_leeway_skill',
    {
      description: 'Read one canonical LeeWay SKILL.md by skill name or folder slug. Read-only.',
      inputSchema: z.object({ name: z.string().min(1) }),
    },
    async ({ name }) => {
      if (!getBootstrapState()?.complete) return bootstrapRequiredResult();
      const skill = await findSkill(name);
      if (!skill) return textResult(`SKILL_NOT_FOUND: ${name}`);
      const portability = await readCanonical(path.join(repoRoot, 'config/portability-contract.md'));
      return textResult(`${portability}\n\nSKILL DOCUMENTATION:\n${skill.content}`);
    },
  );

  server.registerTool(
    'search_leeway_skills',
    {
      description: 'Search LeeWay skill names, descriptions, paths and SKILL.md content. Read-only.',
      inputSchema: z.object({
        query: z.string().min(1),
        limit: z.number().int().min(1).max(50).default(10),
      }),
    },
    async ({ query, limit }) => {
      if (!getBootstrapState()?.complete) return bootstrapRequiredResult();
      const q = query.toLowerCase();
      const skills = await loadSkills();
      const matches = skills
        .filter(s => `${s.name}\n${s.description}\n${s.path}\n${s.content}`.toLowerCase().includes(q))
        .slice(0, limit)
        .map(s => ({ name: s.name, description: s.description, path: s.path }));
      return textResult(JSON.stringify(matches, null, 2));
    },
  );

  server.registerTool(
    'get_leeway_authority',
    {
      description: 'Read the canonical LeeWay AGENTS.md runtime authority map. Read-only.',
      inputSchema: z.object({}),
    },
    async () => {
      if (!getBootstrapState()?.complete) return bootstrapRequiredResult();
      const content = await readCanonical(path.join(repoRoot, 'AGENTS.md'));
      return textResult(content);
    },
  );

  server.registerTool(
    'prepare_leeway_handoff',
    {
      description: 'Create a LeeWay Intermodel Envelope for a model-to-model handoff. Does not execute Formula or mutate data.',
      inputSchema: z.object({
        task_id: z.string().min(1),
        creator_instruction: z.string().min(1),
        goal: z.string().min(1),
        audience: z.string().default('unspecified'),
        requested_capability: z.string().min(1),
        hard_constraints: z.array(z.string()).default([]),
        source_manifest: z.array(z.object({
          id: z.string(),
          type: z.string(),
          location: z.string(),
          purpose: z.string().optional(),
        })).default([]),
        verification_requirements: z.array(z.string()).default([]),
        return_channel: z.string().default('conversation'),
      }),
    },
    async (args) => {
      if (!getBootstrapState()?.complete) return bootstrapRequiredResult();
      const envelope = {
        protocol_version: 'LEEWAY-INTERMODEL-v1',
        task_id: args.task_id,
        creator_instruction: args.creator_instruction,
        authority_chain: 'Creator > LeeWay Standards > Root of Trust > Runtime Fabric > Agent Lee/Harness > Formula > models/skills/MCPs/tools > execution > Veritas > receipt',
        goal: args.goal,
        audience: args.audience,
        source_manifest: args.source_manifest,
        hard_constraints: args.hard_constraints,
        claim_classes: ['CANONICAL', 'PROVEN', 'CANDIDATE', 'EXTERNAL', 'HISTORICAL', 'OPEN_GAP'],
        requested_capability: args.requested_capability,
        requested_output_schema: 'LEEWAY-INTERMODEL-v1 response envelope',
        formula_evaluator_state: 'UNEXPOSED',
        formula_execution_state: 'NOT_EXECUTED',
        verification_requirements: args.verification_requirements,
        return_channel: args.return_channel,
        timestamp: new Date().toISOString(),
      };
      return textResult(JSON.stringify(envelope, null, 2));
    },
  );

  return server;
}

async function authenticate(req: IncomingMessage) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;

  try {
    const { payload } = await jwtVerify(header.slice(7), jwks, {
      issuer,
      audience,
      algorithms: ['RS256'],
      requiredClaims: ['sub', 'exp', 'iat', 'jti']
    });

    if (typeof payload.jti !== 'string' || !payload.jti.trim()) {
      return null;
    }

    const client = payload.azp || payload.client_id;
    const scopeClaimPresent = Object.hasOwn(payload, 'scope');
    const scopes = typeof payload.scope === 'string'
      ? payload.scope.split(/\s+/)
      : [];

    const roles = payload[roleClaim];

    const roleOrganizations =
      roles && typeof roles === 'object' && !Array.isArray(roles)
        ? (roles as Record<string, unknown>)[requiredScope]
        : null;

    const roleAuthorized =
      roleOrganizations &&
      typeof roleOrganizations === 'object' &&
      !Array.isArray(roleOrganizations) &&
      Object.hasOwn(roleOrganizations, organization);

    // Zitadel JWT access tokens may omit the scope claim. When the claim is
    // present (in any form), retain the strict scope-string requirements. When
    // it is absent, authorization rests on the verified RS256 issuer/audience
    // signature, approved client, and target-project role bound to the
    // configured organization. A present but malformed/insufficient scope
    // claim is never treated as absent.
    const scopeAuthorized = typeof payload.scope === 'string'
      ? scopes.includes('openid') &&
        scopes.includes(audienceScope) &&
        scopes.includes(projectsRoleScope) &&
        scopes.includes(roleScope)
      : !scopeClaimPresent;

    if (
      typeof client !== 'string' ||
      !approvedClients.includes(client) ||
      !scopeAuthorized ||
      !roleAuthorized
    ) {
      return { forbidden: true, principal: '' };
    }

    return {
      forbidden: false,
      principal: createHash('sha256')
        .update(JSON.stringify([payload.iss, payload.sub, client]))
        .digest('hex')
    };
  } catch {
    return null;
  }
}
function hostAllowed(req: IncomingMessage): boolean {
  if (allowedHosts.length === 0) return true;
  const raw = (req.headers.host || '').toLowerCase();
  const hostname = raw.replace(/:\d+$/, '');
  return allowedHosts.includes(hostname) || allowedHosts.includes(raw);
}

const handler = createMcpHandler(buildServer, { responseMode: 'json' });
const nodeHandler = toNodeHandler(handler);

const httpServer = createServer(async (req, res) => {
  const url = new URL(req.url || '/', resourceUrl.origin);

  const json = (status: number, body: unknown) => {
    res.writeHead(status, {
      'content-type': 'application/json',
      'cache-control': 'no-store'
    });
    res.end(JSON.stringify(body));
  };

  try {
    if (url.pathname === '/health') {
      return json(200, {
        status: 'ok',
        service: 'leeway-agent-skills-standalone',
        mode: 'ZITADEL_OAUTH',
        skillCount: (await loadSkills()).length
      });
    }

    if (
      url.pathname === '/.well-known/oauth-protected-resource' ||
      url.pathname === '/.well-known/oauth-protected-resource/mcp'
    ) {
      return json(200, {
        resource,
        authorization_servers: [issuer],
        scopes_supported: ['openid', audienceScope, projectsRoleScope, roleScope],
        bearer_methods_supported: ['header']
      });
    }

    if (url.pathname !== '/mcp') {
      return json(404, { error: 'not_found' });
    }

    if (!hostAllowed(req)) {
      return json(403, { error: 'host_not_allowed' });
    }

    if (
      req.headers.origin &&
      req.headers.origin !== resourceUrl.origin
    ) {
      return json(403, { error: 'origin_not_allowed' });
    }

    const auth = await authenticate(req);

    if (!auth) {
      res.setHeader(
        'WWW-Authenticate',
        `Bearer resource_metadata="${metadataUrl}"`
      );
      return json(401, { error: 'unauthorized' });
    }

    if (auth.forbidden) {
      res.setHeader(
        'WWW-Authenticate',
        `Bearer error="insufficient_scope", scope="${requiredScope}"`
      );
      return json(403, { error: 'insufficient_scope' });
    }

    const now = Date.now();

    for (const [id, session] of sessions) {
      if (session.expiresAt <= now) sessions.delete(id);
    }

    let id = req.headers['mcp-session-id'];

    if (Array.isArray(id)) {
      return json(400, { error: 'invalid_session' });
    }

    if (req.method === 'DELETE') {
      if (!id) return json(400, { error: 'session_required' });

      const existing = sessions.get(id);
      if (!existing || existing.principal !== auth.principal) {
        return json(404, { error: 'session_not_found' });
      }

      const key = createHash('sha256')
        .update(auth.principal + '|' + id).digest('hex');

      sessions.delete(id);
      bootstrapSessions.delete(key);
      res.writeHead(204);
      return res.end();
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST, DELETE');
      return json(405, { error: 'method_not_allowed' });
    }

    const chunks: Buffer[] = [];
    let length = 0;

    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      length += buffer.length;

      if (length > 1024 * 1024) {
        return json(413, { error: 'request_too_large' });
      }

      chunks.push(buffer);
    }

    const body = Buffer.concat(chunks);
    let message: Record<string, unknown>;

    try {
      const parsed = JSON.parse(body.toString('utf8'));

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return json(400, { error: 'invalid_request' });
      }

      message = parsed;
    } catch {
      return json(400, { error: 'invalid_json' });
    }

    if (message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
      return json(400, { error: 'invalid_rpc_request' });
    }

    if (!id) {
      if (message.method !== 'initialize' || message.id === undefined) {
        return json(400, { error: 'initialization_required' });
      }

      if (sessions.size >= 4096) {
        return json(503, { error: 'session_capacity' });
      }

      id = randomUUID();
      sessions.set(id, {
        principal: auth.principal,
        expiresAt: now + bootstrapTtlMs,
        initialized: false
      });
    } else {
      const existing = sessions.get(id);

      if (!existing || existing.principal !== auth.principal) {
        return json(404, { error: 'session_not_found' });
      }

      if (message.method === 'initialize') {
        return json(400, { error: 'duplicate_initialization' });
      }

      if (!existing.initialized) {
        if (
          message.method !== 'notifications/initialized' ||
          message.id !== undefined
        ) {
          return json(400, { error: 'initialization_incomplete' });
        }

        existing.initialized = true;
        existing.expiresAt = now + bootstrapTtlMs;
        res.writeHead(202);
        return res.end();
      }
    }

    const session = sessions.get(id)!;
    session.expiresAt = now + bootstrapTtlMs;

    const key = createHash('sha256')
      .update(auth.principal + '|' + id)
      .digest('hex');

    const replay = Readable.from([body]) as unknown as IncomingMessage;

    Object.assign(replay, {
      headers: req.headers,
      method: req.method,
      url: req.url,
      socket: req.socket,
      httpVersion: req.httpVersion
    });

    res.setHeader('Mcp-Session-Id', id);

    await bootstrapContext.run(
      { key },
      () => nodeHandler(replay, res)
    );
  } catch {
    if (!res.headersSent) {
      return json(500, { error: 'internal_error' });
    }

    res.end();
  }
});

httpServer.listen(port, host, () => {
  console.error(
    `[LeeWay Agent Skills MCP] listening on ${port}`
  );
});