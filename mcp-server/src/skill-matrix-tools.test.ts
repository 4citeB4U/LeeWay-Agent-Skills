/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.SKILLS.MCP.MATRIX.TEST
TAG: LEEWAY.SKILLS.MCP.MATRIX.PLAN_ONLY.QUALIFICATION
5WH:
WHAT = Test the actual MCP skill-matrix tool adapter against canonical scenario manifests.
WHY = Ensure clients can request dependency waves while execution and authority remain fail-closed.
WHO = LeeWay Agent Skills contributors under Creator/Human and LeeWay Standards.
WHERE = mcp-server/src/skill-matrix-tools.test.ts
WHEN = 2026-12-18
HOW = Invoke the exported MCP adapter against valid and invalid scenario requests.
AUTHORITY: SOURCE_TEST_ONLY. No production dispatch, Veritas, receipt, or learning mutation.
LICENSE: MIT
*/
import test from "node:test";
import assert from "node:assert/strict";
import { executeSkillMatrixTool } from "./skill-matrix-tools.js";

test("MCP adapter returns complete plan-only wave candidate for production scenario", async () => {
  const result = await executeSkillMatrixTool("leeway_plan_skill_matrix", {
    scenarioId: "production-web-application",
    maxSkillsPerWave: 8,
  });
  assert.equal(result.isError, false);
  const response = JSON.parse(result.text);
  assert.equal(response.state, "SKILL_MATRIX_PLAN_CANDIDATE");
  assert.equal(response.authority, "PLAN_ONLY");
  assert.equal(response.candidate.nodes.length, 9);
  assert.ok(response.candidate.waves.every((wave: {skillIds: string[]}) => wave.skillIds.length <= 8));
  assert.equal(response.candidate.verifier, "leeway-veritas");
  assert.equal(response.candidate.executionAuthorized, false);
  assert.equal(response.candidate.workflowExecuted, false);
  assert.equal(response.execution.receiptId, null);
  assert.equal(response.execution.learningLedgerId, null);
  assert.match(response.candidate.planSha256, /^[a-f0-9]{64}$/);
});

test("MCP adapter rejects unknown scenarios and invalid wave bounds", async () => {
  const unknown = await executeSkillMatrixTool("leeway_plan_skill_matrix", {
    scenarioId: "not-a-canonical-scenario",
  });
  assert.equal(unknown.isError, true);
  assert.equal(JSON.parse(unknown.text).reason, "SKILL_MATRIX_SCENARIO_NOT_FOUND");

  const invalid = await executeSkillMatrixTool("leeway_plan_skill_matrix", {
    scenarioId: "production-web-application",
    maxSkillsPerWave: 9,
  });
  assert.equal(invalid.isError, true);
  assert.equal(JSON.parse(invalid.text).reason, "SKILL_MATRIX_ARGUMENTS_INVALID");
});

test("MCP adapter fails closed for unknown tool names", async () => {
  const result = await executeSkillMatrixTool("unregistered-tool", {});
  assert.equal(result.isError, true);
  assert.equal(JSON.parse(result.text).reason, "UNKNOWN_SKILL_MATRIX_TOOL");
});
