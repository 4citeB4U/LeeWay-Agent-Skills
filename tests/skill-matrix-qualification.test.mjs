/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.SKILLS.MATRIX.QUALIFICATION.TEST
TAG: LEEWAY.DB02.SKILL_MATRIX.SCENARIO_QUALIFICATION
5WH:
WHAT = Qualify configured multi-skill scenarios against canonical skill sources and the bounded composition-candidate contract.
WHY = Prevent a skill matrix scenario from being called composed when required skills are missing or exceed the current candidate limit.
WHO = Leeway Industries; Creator authority; authorized engineering contributors.
WHERE = tests/skill-matrix-qualification.test.mjs
WHEN = 2026-12-18
HOW = Node native tests; source-only reads; deterministic candidate composition; no dispatch or production side effects.
AUTHORITY: CANDIDATE_ONLY. Formula, Runtime admission, Veritas, Receipt Authority and Learning Ledger remain separate owning authorities.
LICENSE: MIT
*/

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { composeSkillCandidate } from "../sdk/skill-composition.js";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillsRoot = path.join(repositoryRoot, "skills");
const scenariosPath = path.join(repositoryRoot, "config", "multi-skill-scenarios.json");

async function discoverCanonicalSkillPaths(root) {
  const paths = new Map();

  async function walk(directory) {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile() && entry.name === "SKILL.md") {
        const source = await fs.readFile(fullPath, "utf8");
        const frontmatter = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
        const name = frontmatter?.[1].match(/^name:\s*(?:"([^"]+)"|'([^']+)'|([^#\r\n]+?))\s*(?:#.*)?$/m);
        const canonicalId = (name?.[1] ?? name?.[2] ?? name?.[3] ?? "").trim();
        if (canonicalId) {
          const relativePath = path.relative(root, fullPath).split(path.sep).join("/");
          const existing = paths.get(canonicalId) ?? [];
          existing.push(relativePath);
          paths.set(canonicalId, existing);
        }
      }
    }
  }

  await walk(root);
  return paths;
}

test("configured multi-skill scenarios resolve canonical skills, verifier and recovery", async () => {
  const [scenarioSource, skillPaths] = await Promise.all([
    fs.readFile(scenariosPath, "utf8"),
    discoverCanonicalSkillPaths(skillsRoot),
  ]);
  const manifest = JSON.parse(scenarioSource);

  assert.equal(manifest.schemaVersion, "1.0.0");
  assert.ok(Array.isArray(manifest.scenarios) && manifest.scenarios.length > 0);

  const report = [];

  for (const scenario of manifest.scenarios) {
    assert.ok(Array.isArray(scenario.requiredSkills), `${scenario.id}: requiredSkills missing`);
    assert.ok(scenario.requiredSkills.length >= 5, `${scenario.id}: not a multi-skill scenario`);
    assert.equal(new Set(scenario.requiredSkills).size, scenario.requiredSkills.length,
      `${scenario.id}: duplicate skill IDs`);
    assert.ok(Array.isArray(scenario.lanes) && scenario.lanes.length >= 2,
      `${scenario.id}: independent lanes missing`);

    for (const skillId of [...scenario.requiredSkills, scenario.verifier, scenario.recovery]) {
      assert.ok(skillPaths.has(skillId), `${scenario.id}: canonical skill missing: ${skillId}`);
      assert.equal(skillPaths.get(skillId).length, 1, `${scenario.id}: canonical skill ID is ambiguous: ${skillId}`);
    }

    if (scenario.requiredSkills.length <= 8) {
      const candidate = await composeSkillCandidate({
        skillsRoot,
        requestId: `db02.${scenario.id}.01`,
        skillIds: scenario.requiredSkills,
      });

      assert.equal(candidate.state, "COMPOSITION_CANDIDATE");
      assert.equal(candidate.nodes.length, scenario.requiredSkills.length);
      assert.ok(candidate.nodes.every(node => typeof node.sourcePath === "string" && node.sourcePath.endsWith("/SKILL.md")));
      assert.equal(candidate.executionAuthorized, false);
      assert.equal(candidate.workflowExecuted, false);
      assert.equal(candidate.veritasPreVerified, false);
      assert.equal(candidate.veritasPostVerified, false);
      assert.equal(candidate.receiptId, null);
      assert.equal(candidate.learningLedgerId, null);
      assert.match(candidate.planSha256, /^[a-f0-9]{64}$/);

      report.push({
        scenario: scenario.id,
        skills: scenario.requiredSkills.length,
        candidate: "COMPOSED_NON_EXECUTING",
        resolvedSources: candidate.nodes.map(node => node.sourcePath),
        verifier: scenario.verifier,
        recovery: scenario.recovery,
      });
    } else {
      await assert.rejects(
        composeSkillCandidate({
          skillsRoot,
          requestId: `db02.${scenario.id}.01`,
          skillIds: scenario.requiredSkills,
        }),
        /SKILL_COMPOSITION_ARGUMENTS_INVALID/,
        `${scenario.id}: over-limit composition must fail closed`,
      );

      report.push({
        scenario: scenario.id,
        skills: scenario.requiredSkills.length,
        candidate: "BLOCKED_REQUIRES_EXPLICIT_WAVE_PLAN",
        verifier: scenario.verifier,
        recovery: scenario.recovery,
      });
    }
  }

  console.log(JSON.stringify({
    state: "SKILL_MATRIX_SCENARIOS_QUALIFIED",
    scenarios: report,
    executionAuthorized: false,
    workflowExecuted: false,
  }, null, 2));
});
