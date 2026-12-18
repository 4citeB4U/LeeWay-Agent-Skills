/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.SKILLS.MATRIX.WAVE.PLANNER.TYPES
TAG: LEEWAY.SKILLS.MATRIX.DAG.PLAN_TYPES
5WH:
WHAT = TypeScript declarations for deterministic skill-matrix wave planning.
WHY = Keep SDK consumers aligned with the plan-only DAG contract.
WHO = Leeway Industries; Creator authority.
WHERE = sdk/skill-matrix-wave-planner.d.ts
WHEN = 2026-12-18
HOW = Explicit immutable candidate types; no execution authority.
AUTHORITY: PLAN_ONLY. LICENSE: MIT.
*/
export type SkillWaveDependency = {
  skillId: string;
  dependsOn: string[];
  rationale: string;
};
export type SkillWavePlanInput = {
  scenarioId: string;
  dependencies: SkillWaveDependency[];
};
export type SkillWaveScenario = {
  id: string;
  requiredSkills: string[];
  verifier: string;
  recovery: string;
};
export type SkillWave = {
  id: string;
  stage: number;
  batch: number;
  skillIds: readonly string[];
  dependsOnSkills: readonly string[];
  dependsOnWaves: readonly string[];
};
export type SkillWavePlanCandidate = {
  schema: 'leeway.skills.matrix.wave-plan.v1';
  scenarioId: string;
  skillIds: readonly string[];
  nodes: readonly {
    skillId: string;
    dependsOn: readonly string[];
    rationale: string;
    waveId: string;
    role: 'FINAL_VERIFIER' | 'REQUIRED_CAPABILITY';
  }[];
  waves: readonly SkillWave[];
  verifier: string;
  recovery: string;
  maxSkillsPerWave: number;
  executionAuthorized: false;
  workflowExecuted: false;
  veritasPreVerified: false;
  veritasPostVerified: false;
  receiptId: null;
  learningLedgerId: null;
  nextGate: 'AUTHENTICATED_FORMULA_VERITAS_DISPATCH';
  planSha256: string;
};
export declare function buildSkillWavePlan(args: {
  scenario: SkillWaveScenario;
  plan: SkillWavePlanInput;
  maxSkillsPerWave?: number;
}): SkillWavePlanCandidate;
