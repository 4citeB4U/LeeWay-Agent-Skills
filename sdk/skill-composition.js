/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.SKILLS.CAPABILITY.COMPOSITION
TAG: LEEWAY.SKILLS.CANONICAL_COMPOSITION_CANDIDATE
5WH:
WHAT = Deterministic, system-agnostic composition of approved skill identities into one candidate execution plan.
WHY = Make multi-skill capability routing consistent across SDK, CLI and MCP without inventing execution.
WHO = Leeway Industries; Leonard Jerome Lee
WHERE = sdk/skill-composition.js
WHEN = 2026-12-18
HOW = Resolve exact canonical frontmatter IDs recursively, hash source documents, and emit a bounded non-executable proposal.
AUTHORITY: PLAN_ONLY. Formula/Veritas PRE/POST, dispatch and receipts MUST be separate trusted services.
LICENSE: MIT
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const valid = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{1,99}$/.test(id);

function canonicalName(source) {
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) return null;
  const match = frontmatter[1].match(/^name:\s*(?:"([^"]+)"|'([^']+)'|([^#\r\n]+?))\s*(?:#.*)?$/m);
  return (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim() || null;
}

async function resolveCanonicalSkillFile(root, id) {
  const matches = [];

  async function walk(directory) {
    const entries = await fs.readdir(directory, {withFileTypes: true});
    for (const entry of entries) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const candidate = path.join(directory, entry.name);

      // Do not follow symbolic links. A skill must be physically contained
      // in the selected source root, not redirected outside it.
      if (entry.isDirectory()) {
        await walk(candidate);
      } else if (entry.isFile() && entry.name === 'SKILL.md') {
        const source = await fs.readFile(candidate, 'utf8');
        if (canonicalName(source) === id) matches.push(candidate);
      }
    }
  }

  await walk(root);
  if (matches.length === 0) throw Error('SKILL_NOT_FOUND');
  if (matches.length > 1) throw Error('SKILL_ID_AMBIGUOUS');
  return matches[0];
}

export async function composeSkillCandidate({skillsRoot, skillIds, requestId} = {}) {
  if (typeof skillsRoot !== 'string' || !path.isAbsolute(skillsRoot) ||
      !Array.isArray(skillIds) || skillIds.length < 2 || skillIds.length > 8 ||
      !skillIds.every(valid) || new Set(skillIds).size !== skillIds.length ||
      typeof requestId !== 'string' || !/^[A-Za-z0-9._-]{8,128}$/.test(requestId)) {
    throw Error('SKILL_COMPOSITION_ARGUMENTS_INVALID');
  }

  const root = await fs.realpath(skillsRoot);
  const nodes = [];

  for (const id of skillIds) {
    const file = await resolveCanonicalSkillFile(root, id);
    const directory = path.dirname(file);
    const realDirectory = await fs.realpath(directory);
    const relativeDirectory = path.relative(root, realDirectory);

    if (realDirectory !== directory || relativeDirectory.startsWith('..') ||
        path.isAbsolute(relativeDirectory)) {
      throw Error('SKILL_DIRECTORY_UNSAFE');
    }

    const realFile = await fs.realpath(file);
    if (realFile !== file || !(await fs.lstat(file)).isFile()) {
      throw Error('SKILL_FILE_UNSAFE');
    }

    const data = await fs.readFile(file);
    if (data.length > 256 * 1024) throw Error('SKILL_SIZE_EXCEEDED');

    nodes.push(Object.freeze({
      id,
      sourcePath: path.relative(root, file).split(path.sep).join('/'),
      sha256: hash(data),
      bytes: data.length,
      capabilityState: 'REFERENCE_DISCOVERED',
    }));
  }

  const digest = hash(Buffer.from(JSON.stringify({requestId, nodes})));
  return Object.freeze({
    schema: 'leeway.skills.composition.candidate.v1',
    requestId,
    skillIds: Object.freeze([...skillIds]),
    nodes: Object.freeze(nodes),
    planSha256: digest,
    state: 'COMPOSITION_CANDIDATE',
    executionAuthorized: false,
    workflowExecuted: false,
    veritasPreVerified: false,
    veritasPostVerified: false,
    receiptId: null,
    learningLedgerId: null,
    nextGate: 'AUTHENTICATED_FORMULA_VERITAS_DISPATCH',
  });
}
