/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.SKILLS.MATRIX.WAVE.PLANNER.TEST
TAG: LEEWAY.SKILLS.MATRIX.DAG.QUALIFICATION
5WH:
WHAT = Qualify every configured skill-matrix dependency graph and deterministic execution-wave candidate.
WHY = Prove complete skill coverage, acyclic dependencies, bounded parallel waves and final independent verification ordering.
WHO = Leeway Industries; Creator authority; authorized engineering contributors.
WHERE = tests/skill-matrix-wave-planner.test.mjs
WHEN = 2026-12-18
HOW = Node native tests, canonical skill inventory readback, deterministic plan and adversarial graph fixtures.
AUTHORITY: PLAN_ONLY. No skill dispatch, Runtime admission, Formula authorization, Veritas attestation or production mutation.
LICENSE: MIT
*/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildSkillWavePlan} from '../sdk/skill-matrix-wave-planner.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillsRoot = path.join(root, 'skills');

async function discoverCanonicalSkillPaths(directory) {
  const result = new Map();

  async function walk(current) {
    for (const entry of await fs.readdir(current, {withFileTypes: true})) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile() && entry.name === 'SKILL.md') {
        const source = await fs.readFile(fullPath, 'utf8');
        const frontmatter = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
        const match = frontmatter?.[1].match(/^name:\s*(?:"([^"]+)"|'([^']+)'|([^#\r\n]+?))\s*(?:#.*)?$/m);
        const id = (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim();
        if (id) {
          const paths = result.get(id) ?? [];
          paths.push(path.relative(skillsRoot, fullPath).split(path.sep).join('/'));
          result.set(id, paths);
        }
      }
    }
  }

  await walk(directory);
  return result;
}

test('all configured skill scenarios produce complete, deterministic, bounded DAG waves', async () => {
  const [scenarioManifest, planManifest, skillPaths] = await Promise.all([
    fs.readFile(path.join(root, 'config', 'multi-skill-scenarios.json'), 'utf8').then(JSON.parse),
    fs.readFile(path.join(root, 'config', 'skill-matrix-wave-plans.json'), 'utf8').then(JSON.parse),
    discoverCanonicalSkillPaths(skillsRoot),
  ]);

  assert.equal(planManifest.schemaVersion, '1.0.0');
  assert.equal(planManifest.authority, 'PLAN_ONLY');
  assert.deepEqual(planManifest.execution, {
    authorized: false,
    workflowExecuted: false,
    veritasPreVerified: false,
    veritasPostVerified: false,
    receiptId: null,
    learningLedgerId: null,
  });
  assert.equal(planManifest.plans.length, scenarioManifest.scenarios.length);

  for (const scenario of scenarioManifest.scenarios) {
    const plan = planManifest.plans.find(item => item.scenarioId === scenario.id);
    assert.ok(plan, `${scenario.id}: dependency plan missing`);

    for (const id of [...scenario.requiredSkills, scenario.verifier, scenario.recovery]) {
      assert.ok(skillPaths.has(id), `${scenario.id}: canonical skill missing: ${id}`);
      assert.equal(skillPaths.get(id).length, 1, `${scenario.id}: ambiguous canonical skill: ${id}`);
    }

    const candidate = buildSkillWavePlan({
      scenario,
      plan,
      maxSkillsPerWave: planManifest.maxSkillsPerWave,
    });
    const repeat = buildSkillWavePlan({
      scenario,
      plan,
      maxSkillsPerWave: planManifest.maxSkillsPerWave,
    });

    assert.equal(candidate.planSha256, repeat.planSha256, `${scenario.id}: non-deterministic hash`);
    assert.match(candidate.planSha256, /^[a-f0-9]{64}$/);
    assert.equal(candidate.executionAuthorized, false);
    assert.equal(candidate.workflowExecuted, false);
    assert.equal(candidate.veritasPreVerified, false);
    assert.equal(candidate.veritasPostVerified, false);
    assert.equal(candidate.receiptId, null);
    assert.equal(candidate.learningLedgerId, null);

    const scheduled = candidate.waves.flatMap(wave => wave.skillIds);
    assert.deepEqual([...scheduled].sort(), [...scenario.requiredSkills].sort());
    assert.equal(new Set(scheduled).size, scenario.requiredSkills.length);

    const stageBySkill = new Map(candidate.nodes.map(node => [node.skillId, candidate.waves.find(w => w.id === node.waveId).stage]));
    for (const node of candidate.nodes) {
      for (const dependency of node.dependsOn) {
        assert.ok(stageBySkill.get(dependency) < stageBySkill.get(node.skillId),
          `${scenario.id}: ${node.skillId} scheduled before prerequisite ${dependency}`);
      }
    }

    assert.ok(candidate.waves.every(wave => wave.skillIds.length <= planManifest.maxSkillsPerWave));
    const verifierNode = candidate.nodes.find(node => node.skillId === scenario.verifier);
    assert.equal(verifierNode.role, 'FINAL_VERIFIER');
    assert.equal(stageBySkill.get(scenario.verifier), Math.max(...candidate.waves.map(w => w.stage)));
    assert.equal(candidate.recovery, scenario.recovery);

    console.log(JSON.stringify({
      scenario: scenario.id,
      requiredSkills: scenario.requiredSkills.length,
      stages: Math.max(...candidate.waves.map(w => w.stage)),
      waves: candidate.waves.map(w => ({id:w.id, skills:w.skillIds, dependsOn:w.dependsOnWaves})),
      planSha256: candidate.planSha256,
      executionAuthorized: candidate.executionAuthorized,
    }));
  }
});

test('nine-skill production scenario is preserved across bounded waves', async () => {
  const scenarioManifest = JSON.parse(await fs.readFile(path.join(root, 'config', 'multi-skill-scenarios.json'), 'utf8'));
  const planManifest = JSON.parse(await fs.readFile(path.join(root, 'config', 'skill-matrix-wave-plans.json'), 'utf8'));
  const scenario = scenarioManifest.scenarios.find(item => item.id === 'production-web-application');
  const plan = planManifest.plans.find(item => item.scenarioId === scenario.id);
  const candidate = buildSkillWavePlan({scenario, plan, maxSkillsPerWave: 8});

  assert.equal(scenario.requiredSkills.length, 9);
  assert.equal(candidate.nodes.length, 9);
  assert.ok(candidate.waves.every(wave => wave.skillIds.length <= 8));
  assert.ok(candidate.waves.length > 1);
  assert.ok(candidate.nodes.some(node => node.skillId === 'leeway-shiproom'));
});

test('rejects dependency cycles, incomplete graphs and verifier shortcuts', async () => {
  const scenario = {
    id: 'fixture-dag',
    requiredSkills: ['leeway-alpha-skill', 'leeway-beta-skill', 'leeway-veritas'],
    verifier: 'leeway-veritas',
    recovery: 'leeway-capability-resilience',
  };
  const base = {
    scenarioId: scenario.id,
    dependencies: [
      {skillId:'leeway-alpha-skill',dependsOn:[],rationale:'Alpha is an independent starting capability.'},
      {skillId:'leeway-beta-skill',dependsOn:['leeway-alpha-skill'],rationale:'Beta consumes the completed alpha result.'},
      {skillId:'leeway-veritas',dependsOn:['leeway-alpha-skill','leeway-beta-skill'],rationale:'Verifier consumes all prior candidate outputs.'},
    ],
  };

  const cyclic = structuredClone(base);
  cyclic.dependencies[0].dependsOn = ['leeway-beta-skill'];
  assert.throws(() => buildSkillWavePlan({scenario, plan:cyclic}), /DEPENDENCY_CYCLE/);

  const incomplete = structuredClone(base);
  incomplete.dependencies.pop();
  assert.throws(() => buildSkillWavePlan({scenario, plan:incomplete}), /GRAPH_INCOMPLETE/);

  const verifierShortcut = structuredClone(base);
  verifierShortcut.dependencies[2].dependsOn = ['leeway-alpha-skill'];
  assert.throws(() => buildSkillWavePlan({scenario, plan:verifierShortcut}), /VERIFIER_NOT_FINAL/);
});
