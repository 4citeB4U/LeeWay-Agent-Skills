/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.SKILLS.MATRIX.WAVE.PLANNER
TAG: LEEWAY.SKILLS.MATRIX.DAG.PLAN_ONLY
5WH:
WHAT = Build deterministic topological execution-wave candidates for a declared multi-skill scenario.
WHY = Preserve every required capability while exposing explicit dependencies, safe parallel groups and verifier ordering.
WHO = Leeway Industries; Creator authority; authorized engineering contributors.
WHERE = sdk/skill-matrix-wave-planner.js
WHEN = 2026-12-18
HOW = Validate a complete directed acyclic graph, group ready skills into bounded deterministic waves, hash the plan.
AUTHORITY: PLAN_ONLY. This module never dispatches skills, authorizes execution, verifies results, or creates receipts.
LICENSE: MIT
*/
import {createHash} from 'node:crypto';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const validId = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{1,99}$/.test(value);

export function buildSkillWavePlan({scenario, plan, maxSkillsPerWave = 8} = {}) {
  if (!scenario || typeof scenario.id !== 'string' ||
      !Array.isArray(scenario.requiredSkills) ||
      scenario.requiredSkills.length < 2 || scenario.requiredSkills.length > 64 ||
      !scenario.requiredSkills.every(validId) ||
      new Set(scenario.requiredSkills).size !== scenario.requiredSkills.length ||
      !Array.isArray(plan?.dependencies) ||
      !Number.isInteger(maxSkillsPerWave) || maxSkillsPerWave < 1 || maxSkillsPerWave > 8) {
    throw Error('SKILL_WAVE_ARGUMENTS_INVALID');
  }

  if (plan.scenarioId !== scenario.id) throw Error('SKILL_WAVE_SCENARIO_MISMATCH');

  const required = scenario.requiredSkills;
  const requiredSet = new Set(required);
  const byId = new Map();

  for (const item of plan.dependencies) {
    if (!item || !validId(item.skillId) || !requiredSet.has(item.skillId) ||
        byId.has(item.skillId) || !Array.isArray(item.dependsOn) ||
        typeof item.rationale !== 'string' || item.rationale.trim().length < 20) {
      throw Error('SKILL_WAVE_NODE_INVALID');
    }
    if (!item.dependsOn.every(validId) ||
        new Set(item.dependsOn).size !== item.dependsOn.length ||
        item.dependsOn.some(dep => !requiredSet.has(dep) || dep === item.skillId)) {
      throw Error('SKILL_WAVE_EDGE_INVALID');
    }
    byId.set(item.skillId, {
      skillId: item.skillId,
      dependsOn: [...item.dependsOn],
      rationale: item.rationale.trim(),
    });
  }

  if (byId.size !== required.length || required.some(id => !byId.has(id))) {
    throw Error('SKILL_WAVE_GRAPH_INCOMPLETE');
  }

  const verifier = scenario.verifier;
  const recovery = scenario.recovery;
  if (!requiredSet.has(verifier) || !validId(recovery) || requiredSet.has(recovery)) {
    throw Error('SKILL_WAVE_GOVERNANCE_SKILLS_INVALID');
  }

  // Kahn topological layering. A layer contains only nodes whose declared
  // prerequisites are already in earlier layers; nodes within a layer are
  // independent and may be scheduled concurrently by a future authority.
  const remaining = new Set(required);
  const completed = new Set();
  const stageGroups = [];

  while (remaining.size) {
    const ready = required.filter(id =>
      remaining.has(id) && byId.get(id).dependsOn.every(dep => completed.has(dep))
    );

    if (!ready.length) throw Error('SKILL_WAVE_DEPENDENCY_CYCLE');

    stageGroups.push(ready);
    for (const id of ready) {
      remaining.delete(id);
      completed.add(id);
    }
  }

  // Veritas must transitively depend on every other required skill.
  const closure = new Set();
  const visitDependencies = id => {
    for (const dependency of byId.get(id).dependsOn) {
      if (!closure.has(dependency)) {
        closure.add(dependency);
        visitDependencies(dependency);
      }
    }
  };
  visitDependencies(verifier);
  if (required.some(id => id !== verifier && !closure.has(id))) {
    throw Error('SKILL_WAVE_VERIFIER_NOT_FINAL');
  }

  const skillToWave = new Map();
  const waves = [];

  stageGroups.forEach((stageSkills, stageIndex) => {
    for (let offset = 0, batch = 0; offset < stageSkills.length; offset += maxSkillsPerWave, batch++) {
      const skillIds = stageSkills.slice(offset, offset + maxSkillsPerWave);
      const waveId = `stage-${String(stageIndex + 1).padStart(2, '0')}-batch-${String(batch + 1).padStart(2, '0')}`;
      for (const skillId of skillIds) skillToWave.set(skillId, waveId);
      waves.push({
        id: waveId,
        stage: stageIndex + 1,
        batch: batch + 1,
        skillIds,
        dependsOnSkills: [...new Set(skillIds.flatMap(id => byId.get(id).dependsOn))],
      });
    }
  });

  const finalizedWaves = waves.map(wave => ({
    ...wave,
    dependsOnWaves: [...new Set(wave.dependsOnSkills.map(id => skillToWave.get(id)))],
  }));

  const nodes = required.map(skillId => ({
    skillId,
    dependsOn: [...byId.get(skillId).dependsOn],
    rationale: byId.get(skillId).rationale,
    waveId: skillToWave.get(skillId),
    role: skillId === verifier ? 'FINAL_VERIFIER' : 'REQUIRED_CAPABILITY',
  }));

  const unsigned = {
    schema: 'leeway.skills.matrix.wave-plan.v1',
    scenarioId: scenario.id,
    skillIds: [...required],
    nodes,
    waves: finalizedWaves,
    verifier,
    recovery,
    maxSkillsPerWave,
    executionAuthorized: false,
    workflowExecuted: false,
    veritasPreVerified: false,
    veritasPostVerified: false,
    receiptId: null,
    learningLedgerId: null,
    nextGate: 'AUTHENTICATED_FORMULA_VERITAS_DISPATCH',
  };

  return Object.freeze({
    ...unsigned,
    skillIds: Object.freeze(unsigned.skillIds),
    nodes: Object.freeze(unsigned.nodes.map(node => Object.freeze({
      ...node,
      dependsOn: Object.freeze(node.dependsOn),
    }))),
    waves: Object.freeze(unsigned.waves.map(wave => Object.freeze({
      ...wave,
      skillIds: Object.freeze(wave.skillIds),
      dependsOnSkills: Object.freeze(wave.dependsOnSkills),
      dependsOnWaves: Object.freeze(wave.dependsOnWaves),
    }))),
    planSha256: hash(unsigned),
  });
}
