#!/usr/bin/env node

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
HOW = Session-bound HTTP bootstrap, hash-identified skill sources, deterministic plan-only matrix tooling, and fail-closed handlers.
AUTHORITY: LeeWay Standards; bootstrap does not grant execution authority.
LICENSE: MIT
*/
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import * as z from 'zod/v4';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSkillWavePlan } from '../../sdk/skill-matrix-wave-planner.js';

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
  const policyText = await fs.readFile(path.join(repoRoot, 'config/mandatory-skill-bootstrap.v1.json'), 'utf8');
  const policy = JSON.parse(policyText) as { policy_id?: string; mandatory_skill_ids?: unknown };
  if (policy.policy_id !== 'LEEWAY.MANDATORY.SKILL.BOOTSTRAP.V1' ||
      !Array.isArray(policy.mandatory_skill_ids) ||
      JSON.stringify(policy.mandatory_skill_ids) !== JSON.stringify(mandatorySkillIds)) {
    throw new Error('MANDATORY_SKILL_POLICY_MISMATCH');
  }
  const policySha256 = createHash('sha256').update(policyText, 'utf8').digest('hex');
  const rootInstructions = [];
  for (const file of ['AGENTS.md', 'MEMORY.md']) {
    const content = await fs.readFile(path.join(repoRoot, file), 'utf8');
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
const bearer = process.env.LEEWAY_MCP_BEARER_TOKEN || '';
const publicReadonly = (process.env.LEEWAY_MCP_PUBLIC_READONLY || '').toLowerCase() === 'true';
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
      const content = await fs.readFile(file, 'utf8');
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
  return skills.find(skill =>
    skill.name.toLowerCase() === needle ||
    skill.path.toLowerCase().includes(`/${needle}/`) ||
    path.basename(path.dirname(skill.path)).toLowerCase() === needle,
  );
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
      }),
    },
    async ({ query, limit }) => {
      if (!getBootstrapState()?.complete) return bootstrapRequiredResult();
      const skills = await loadSkills();
      const q = (query || '').trim().toLowerCase();
      const filtered = q
        ? skills.filter(s => `${s.name} ${s.description} ${s.path}`.toLowerCase().includes(q))
        : skills;

      return textResult(JSON.stringify(filtered.slice(0, limit).map(s => ({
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
      const portability = await fs.readFile(path.join(repoRoot, 'config/portability-contract.md'), 'utf8');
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
    'leeway_plan_skill_matrix',
    {
      description: 'Build a deterministic SHA-256-bound skill-matrix wave candidate from canonical LeeWay manifests. PLAN ONLY: read-only, requires successful mandatory bootstrap, never dispatches or authorizes execution.',
      inputSchema: z.object({
        scenarioId: z.string().min(1).max(128),
        maxSkillsPerWave: z.number().int().min(1).max(8).default(8),
      }),
    },
    async ({ scenarioId, maxSkillsPerWave }) => {
      if (!getBootstrapState()?.complete) return bootstrapRequiredResult();
      try {
        const [scenarioSource, waveSource] = await Promise.all([
          fs.readFile(path.join(repoRoot, 'config/multi-skill-scenarios.json'), 'utf8'),
          fs.readFile(path.join(repoRoot, 'config/skill-matrix-wave-plans.json'), 'utf8'),
        ]);
        const scenarios = JSON.parse(scenarioSource) as {
          scenarios: Array<{id: string; requiredSkills: string[]; verifier: string; recovery: string}>;
        };
        const manifest = JSON.parse(waveSource) as {
          schemaVersion: string;
          authority: string;
          maxSkillsPerWave: number;
          execution: {
            authorized: boolean;
            workflowExecuted: boolean;
            veritasPreVerified: boolean;
            veritasPostVerified: boolean;
            receiptId: string | null;
            learningLedgerId: string | null;
          };
          plans: Array<{scenarioId: string; dependencies: Array<{skillId: string; dependsOn: string[]; rationale: string}>}>;
        };
        if (manifest.schemaVersion !== '1.0.0' || manifest.authority !== 'PLAN_ONLY' ||
            !Number.isInteger(manifest.maxSkillsPerWave) ||
            manifest.maxSkillsPerWave < 1 || manifest.maxSkillsPerWave > 8 ||
            maxSkillsPerWave > manifest.maxSkillsPerWave ||
            manifest.execution.authorized !== false ||
            manifest.execution.workflowExecuted !== false ||
            manifest.execution.veritasPreVerified !== false ||
            manifest.execution.veritasPostVerified !== false ||
            manifest.execution.receiptId !== null ||
            manifest.execution.learningLedgerId !== null) {
          throw new Error('SKILL_MATRIX_MANIFEST_AUTHORITY_INVALID');
        }
        const scenario = scenarios.scenarios.find(item => item.id === scenarioId);
        if (!scenario) throw new Error('SKILL_MATRIX_SCENARIO_NOT_FOUND');
        const plan = manifest.plans.find(item => item.scenarioId === scenarioId);
        if (!plan) throw new Error('SKILL_MATRIX_WAVE_PLAN_NOT_FOUND');
        const candidate = buildSkillWavePlan({scenario, plan, maxSkillsPerWave});
        return textResult(JSON.stringify({
          state: 'SKILL_MATRIX_PLAN_CANDIDATE',
          authority: 'PLAN_ONLY',
          candidate,
          execution: {
            authorized: false,
            workflowExecuted: false,
            veritasPreVerified: false,
            veritasPostVerified: false,
            receiptId: null,
            learningLedgerId: null,
          },
          nextGate: 'AUTHENTICATED_FORMULA_VERITAS_DISPATCH',
        }, null, 2));
      } catch (error) {
        return textResult(JSON.stringify({
          state: 'BLOCKED',
          reason: error instanceof Error ? error.message : 'SKILL_MATRIX_PLAN_FAILED',
          executionAuthorized: false,
          workflowExecuted: false,
        }, null, 2));
      }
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
      const content = await fs.readFile(path.join(repoRoot, 'AGENTS.md'), 'utf8');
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

function isAuthorized(req: IncomingMessage): boolean {
  if (publicReadonly) return true;
  if (!bearer) return false;
  const auth = req.headers.authorization || '';
  return auth === `Bearer ${bearer}`;
}

function hostAllowed(req: IncomingMessage): boolean {
  if (allowedHosts.length === 0) return true;
  const raw = (req.headers.host || '').toLowerCase();
  const hostname = raw.replace(/:\d+$/, '');
  return allowedHosts.includes(hostname) || allowedHosts.includes(raw);
}

const handler = createMcpHandler(buildServer, { responseMode: 'json' });
const nodeHandler = toNodeHandler(handler);

const httpServer = createServer((req: IncomingMessage, res: ServerResponse) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      service: 'leeway-agent-skills-remote',
      mode: publicReadonly ? 'PUBLIC_READONLY' : 'BEARER_REQUIRED',
    }));
    return;
  }

  if (url.pathname !== '/mcp') {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found' }));
    return;
  }

  if (!hostAllowed(req)) {
    res.writeHead(403, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'host_not_allowed' }));
    return;
  }

  if (!isAuthorized(req)) {
    res.writeHead(401, {
      'content-type': 'application/json',
      'www-authenticate': 'Bearer realm="leeway-mcp"',
    });
    res.end(JSON.stringify({ error: 'unauthorized' }));
    return;
  }

  const sessionId = req.headers['x-leeway-skill-session-id'];
  if (typeof sessionId !== 'string' || !/^[A-Za-z0-9._:-]{16,128}$/.test(sessionId)) {
    res.writeHead(400, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'LEEWAY_SKILL_SESSION_ID_REQUIRED' }));
    return;
  }
  const authBinding = publicReadonly ? 'PUBLIC_READONLY' : (req.headers.authorization || '');
  const key = createHash('sha256').update(`${authBinding}|${sessionId}`).digest('hex');
  void bootstrapContext.run({ key }, () => nodeHandler(req, res));
});

httpServer.listen(port, host, () => {
  console.error(`[LeeWay Remote MCP] http://${host}:${port}/mcp`);
  console.error(`[LeeWay Remote MCP] auth=${publicReadonly ? 'PUBLIC_READONLY' : bearer ? 'BEARER_REQUIRED' : 'BLOCKED_NO_TOKEN'}`);
});
