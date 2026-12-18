/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.SKILLS.MCP.MATRIX
TAG: LEEWAY.SKILLS.MCP.MATRIX.PLAN_ONLY
5WH:
WHAT = Expose canonical skill-matrix dependency-wave planning through the existing MCP server.
WHY = Let clients request deterministic multi-skill wave candidates without inventing execution authority.
WHO = LeeWay Agent Skills contributors under Creator/Human and LeeWay Standards.
WHERE = mcp-server/src/skill-matrix-tools.ts
WHEN = 2026-12-18
HOW = Read canonical scenario and wave manifests, invoke the existing SDK planner, and return a plan-only result.
AUTHORITY: PLAN_ONLY. No dispatch, Formula decision, Runtime admission, Veritas attestation, receipt, or learning write.
LICENSE: MIT
*/
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { buildSkillWavePlan } from "../../sdk/skill-matrix-wave-planner.js";

type Scenario = {
  id: string;
  requiredSkills: string[];
  verifier: string;
  recovery: string;
};

type WavePlan = {
  scenarioId: string;
  dependencies: Array<{
    skillId: string;
    dependsOn: string[];
    rationale: string;
  }>;
};

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(moduleDirectory, "../../");
const scenarioPath = path.join(repositoryRoot, "config", "multi-skill-scenarios.json");
const wavePath = path.join(repositoryRoot, "config", "skill-matrix-wave-plans.json");

export const skillMatrixToolDefinitions: Tool[] = [
  {
    name: "leeway_plan_skill_matrix",
    description:
      "Build a deterministic, SHA-256-bound, dependency-aware skill-matrix wave candidate from canonical LeeWay manifests. PLAN ONLY: never dispatches skills or authorizes execution.",
    inputSchema: {
      type: "object",
      properties: {
        scenarioId: {
          type: "string",
          minLength: 1,
          maxLength: 128,
          description: "Exact scenario ID from config/multi-skill-scenarios.json.",
        },
        maxSkillsPerWave: {
          type: "integer",
          minimum: 1,
          maximum: 8,
          default: 8,
        },
      },
      required: ["scenarioId"],
      additionalProperties: false,
    },
  },
];

export function isSkillMatrixTool(name: string): boolean {
  return name === "leeway_plan_skill_matrix";
}

export async function executeSkillMatrixTool(
  name: string,
  args: Record<string, unknown> | undefined,
): Promise<{ text: string; isError: boolean }> {
  if (!isSkillMatrixTool(name)) {
    return { text: JSON.stringify({ state: "BLOCKED", reason: "UNKNOWN_SKILL_MATRIX_TOOL" }), isError: true };
  }

  try {
    const scenarioId = typeof args?.scenarioId === "string" ? args.scenarioId : "";
    const maxSkillsPerWave = args?.maxSkillsPerWave === undefined ? 8 : args.maxSkillsPerWave;
    if (!scenarioId || !Number.isInteger(maxSkillsPerWave) ||
        (maxSkillsPerWave as number) < 1 || (maxSkillsPerWave as number) > 8) {
      throw new Error("SKILL_MATRIX_ARGUMENTS_INVALID");
    }

    const [scenarioSource, waveSource] = await Promise.all([
      fs.readFile(scenarioPath, "utf8"),
      fs.readFile(wavePath, "utf8"),
    ]);
    const scenarios = JSON.parse(scenarioSource) as { scenarios: Scenario[] };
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
      plans: WavePlan[];
    };

    if (manifest.schemaVersion !== "1.0.0" || manifest.authority !== "PLAN_ONLY" ||
        !Number.isInteger(manifest.maxSkillsPerWave) ||
        manifest.maxSkillsPerWave < 1 || manifest.maxSkillsPerWave > 8 ||
        (maxSkillsPerWave as number) > manifest.maxSkillsPerWave ||
        manifest.execution.authorized !== false ||
        manifest.execution.workflowExecuted !== false ||
        manifest.execution.veritasPreVerified !== false ||
        manifest.execution.veritasPostVerified !== false ||
        manifest.execution.receiptId !== null ||
        manifest.execution.learningLedgerId !== null) {
      throw new Error("SKILL_MATRIX_MANIFEST_AUTHORITY_INVALID");
    }

    const scenario = scenarios.scenarios.find((item) => item.id === scenarioId);
    if (!scenario) throw new Error("SKILL_MATRIX_SCENARIO_NOT_FOUND");
    const plan = manifest.plans.find((item) => item.scenarioId === scenarioId);
    if (!plan) throw new Error("SKILL_MATRIX_WAVE_PLAN_NOT_FOUND");

    const candidate = buildSkillWavePlan({
      scenario,
      plan,
      maxSkillsPerWave: maxSkillsPerWave as number,
    });

    return {
      text: JSON.stringify({
        state: "SKILL_MATRIX_PLAN_CANDIDATE",
        authority: "PLAN_ONLY",
        candidate,
        execution: {
          authorized: false,
          workflowExecuted: false,
          veritasPreVerified: false,
          veritasPostVerified: false,
          receiptId: null,
          learningLedgerId: null,
        },
        nextGate: "AUTHENTICATED_FORMULA_VERITAS_DISPATCH",
      }),
      isError: false,
    };
  } catch (error) {
    return {
      text: JSON.stringify({
        state: "BLOCKED",
        reason: error instanceof Error ? error.message : "SKILL_MATRIX_PLAN_FAILED",
        executionAuthorized: false,
        workflowExecuted: false,
      }),
      isError: true,
    };
  }
}
