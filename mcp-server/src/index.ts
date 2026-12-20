#!/usr/bin/env node

/*
LEEWAY HEADER — DO NOT REMOVE

REGION: LEEWAY.SKILLS.MCP
TAG: LEEWAY.SKILLS.MCP.SERVER

COLOR_ONION_HEX:
NEON=#39FF14
FLUO=#0DFF94
PASTEL=#C7FFD8

ICON_ASCII:
family=lucide
glyph=server

5WH:
WHAT = LeeWay Skills MCP Server; delivers the mandatory inherited skill bundle before specialist skill and tool access
WHY = Enforce non-removable LeeWay Standards, engineering, 5WH header, dialect and specialist skill inheritance
WHO = Leeway Industries (By Leonard Jerome Lee)
WHERE = mcp-server/src/index.ts
WHEN = 2026-12-18
HOW = Node.js MCP server that discovers portable skills, loads the mandatory core, and denies other tool calls until bootstrap succeeds

AGENTS:
SERVE
EXECUTE
INTROSPECT
DISCOVER

LICENSE:
MIT
*/

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import fs from "fs/promises";
import { createHash } from "node:crypto";
import type { SessionClient, SkillManifest } from "./skill-session-client.js";
import { composeSkillCandidate } from "../../sdk/skill-composition.js";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import {
  executeGameDevelopmentTool,
  gameDevelopmentToolDefinitions,
  isGameDevelopmentTool,
} from "./game-development-tools.js";
import {
  executeVisualCapabilityTool,
  isVisualCapabilityTool,
  visualCapabilityToolDefinitions,
} from "./visual-capability-tools.js";
import {
  communicationsToolDefinitions,
  executeCommunicationsTool,
  isCommunicationsTool,
} from "./communications-tools.js";
import {
  deviceCapabilityToolDefinitions,
  executeDeviceCapabilityTool,
  isDeviceCapabilityTool,
} from "./device-capability-tools.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface SkillsTool {
  name: string;
  category: string;
  description: string;
  capabilities: string[];
  tags: string[];
  skillPath: string;
  version: string;
}

export interface SkillRegistryEntry {
  name: string;
  category: string;
  path: string;
  version?: string;
  tags?: string[];
  description: string;
  capabilities?: string[];
  enabled?: boolean;
}

export interface SkillRegistry {
  skills?: SkillRegistryEntry[];
}

export interface ToolCallArguments {
  instruction: string;
  context?: Record<string, unknown>;
  options?: Record<string, unknown>;
}

interface PortableSkillMetadata {
  name: string;
  description: string;
  version: string;
  tags: string[];
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "skill";
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parsePortableSkill(content: string, fallbackName: string): PortableSkillMetadata {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  let name = fallbackName;
  let description = "Portable Agent Skill discovered from SKILL.md.";
  let version = "1.0.0";
  let tags: string[] = [];

  if (lines[0]?.trim() === "---") {
    const end = lines.slice(1).findIndex((line) => line.trim() === "---");
    if (end >= 0) {
      const frontmatter = lines.slice(1, end + 1);
      for (const line of frontmatter) {
        const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (!match) continue;
        const key = match[1].toLowerCase();
        const raw = match[2].trim();
        if (key === "name" && raw) name = unquote(raw);
        if (key === "description" && raw && raw !== ">" && raw !== "|") {
          description = unquote(raw);
        }
        if (key === "version" && raw) version = unquote(raw);
        if (key === "tags" && raw) {
          tags = unquote(raw)
            .replace(/^\[|\]$/g, "")
            .split(",")
            .map((tag) => tag.trim().replace(/^['\"]|['\"]$/g, ""))
            .filter(Boolean);
        }
      }
    }
  }

  if (description === "Portable Agent Skill discovered from SKILL.md.") {
    const bodyLine = lines.find((line) => {
      const value = line.trim();
      return value && !value.startsWith("#") && value !== "---" && !value.includes(":");
    });
    if (bodyLine) description = bodyLine.trim();
  }

  return { name, description, version, tags };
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
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile() && entry.name === "SKILL.md") {
        found.push(fullPath);
      }
    }
  }

  await walk(root);
  return found.sort();
}

export class LeewaySkillsMCPServer {
  private server: Server;
  private skills: Map<string, SkillsTool> = new Map();
  private registryPath: string;
  private skillsRoot: string;
  private bootstrapComplete = false;
  private bootstrapBundle = "";
  private bootstrapValidUntil = 0;
  private readonly sessionClient?: SessionClient;

  constructor({ sessionClient }: { sessionClient?: SessionClient } = {}) {
    this.sessionClient = sessionClient;
    this.registryPath = path.resolve(__dirname, "../../scripts/skills-registry.json");
    this.skillsRoot = path.resolve(__dirname, "../../skills");

    this.server = new Server(
      {
        name: "leeway-skills-mcp",
        version: "1.1.0",
      },
      {
        capabilities: {
          tools: {},
        },
      },
    );

    this.setupHandlers();
  }

  private addSkill(preferredId: string, skill: SkillsTool): void {
    let skillId = slug(preferredId);
    if (this.skills.has(skillId)) {
      const pathPrefix = slug(skill.skillPath.split(/[\\/]/).slice(0, 4).join("-"));
      skillId = slug(`${pathPrefix}-${preferredId}`);
      let suffix = 2;
      const base = skillId;
      while (this.skills.has(skillId)) {
        skillId = `${base}-${suffix++}`;
      }
    }
    this.skills.set(skillId, skill);
  }

  private async loadLegacyRegistry(): Promise<void> {
    try {
      const registryContent = await fs.readFile(this.registryPath, "utf-8");
      const registry = JSON.parse(registryContent) as SkillRegistry;

      if (registry.skills && Array.isArray(registry.skills)) {
        registry.skills.forEach((skill) => {
          if (!skill.enabled) return;
          this.addSkill(skill.name, {
            name: skill.name,
            category: skill.category,
            description: skill.description,
            capabilities: skill.capabilities || [],
            tags: skill.tags || [],
            skillPath: skill.path,
            version: skill.version || "1.0.0",
          });
        });
      }
    } catch (error) {
      console.error("[Leeway Skills MCP] Error loading legacy skills registry:", error);
    }
  }

  private async loadPortableSkills(): Promise<number> {
    const files = await findSkillFiles(this.skillsRoot);
    let added = 0;

    for (const skillFile of files) {
      try {
        const content = await fs.readFile(skillFile, "utf-8");
        const folder = path.basename(path.dirname(skillFile));
        const meta = parsePortableSkill(content, folder);
        const relativeFolder = path.relative(
          path.resolve(__dirname, "../.."),
          path.dirname(skillFile),
        );
        const relativeFromSkills = path.relative(this.skillsRoot, path.dirname(skillFile));
        const segments = relativeFromSkills.split(path.sep).filter(Boolean);
        const category = segments.slice(0, Math.min(2, segments.length)).join("/") || "portable";
        const preferredId = meta.name;
        const before = this.skills.size;

        this.addSkill(preferredId, {
          name: meta.name,
          category,
          description: meta.description,
          capabilities: [
            "Execute canonical SKILL.md workflow",
            "Resolve sibling references, scripts, and assets relative to the skill directory",
          ],
          tags: [...meta.tags, "portable-agent-skill"],
          skillPath: relativeFolder.replace(/\\/g, "/"),
          version: meta.version,
        });

        if (this.skills.size > before) added += 1;
      } catch (error) {
        console.error(`[Leeway Skills MCP] Skipping unreadable skill ${skillFile}:`, error);
      }
    }

    return added;
  }

  async loadSkills(): Promise<void> {
    this.skills.clear();
    await this.loadLegacyRegistry();
    const legacyCount = this.skills.size;
    const discoveredCount = await this.loadPortableSkills();

    console.error(
      `[Leeway Skills MCP] Loaded ${this.skills.size} tools (${legacyCount} registry + ${discoveredCount} portable SKILL.md discoveries)`,
    );
  }

  private async loadMandatoryBootstrap(): Promise<{ bundle: string; manifest: SkillManifest }> {
    const root = path.resolve(__dirname, "../..");
    const policyBytes = await fs.readFile(path.join(root, "config/mandatory-skill-bootstrap.v1.json"));
    const policyText = policyBytes.toString("utf-8");
    const policy = JSON.parse(policyText) as { policy_id?: string; schema_version?: string; mandatory_skill_ids?: unknown };
    if (policy.policy_id !== "LEEWAY.MANDATORY.SKILL.BOOTSTRAP.V1" ||
        !Array.isArray(policy.mandatory_skill_ids) ||
        !policy.mandatory_skill_ids.every((id: unknown) => typeof id === "string" && /^[a-z0-9-]+$/.test(id))) {
      throw new Error("LEEWAY_SKILL_POLICY_MANIFEST_INVALID");
    }
    const requiredSkills = policy.mandatory_skill_ids as string[];
    if (typeof policy.schema_version !== "string" || !policy.schema_version) throw new Error("LEEWAY_SKILL_POLICY_VERSION_MISSING");
    const policySha256 = createHash("sha256").update(policyBytes).digest("hex");
    let memorySha256 = "";
    const sections: string[] = [
      `## MANDATORY SKILL POLICY MANIFEST SHA-256\n\n${policySha256}`,
    ];
    for (const file of ["AGENTS.md", "MEMORY.md"]) {
      const fullPath = path.join(root, file);
      const bytes = await fs.readFile(fullPath);
      if (file === "MEMORY.md") memorySha256 = createHash("sha256").update(bytes).digest("hex");
      sections.push(`## ROOT ${file}\n\n${bytes.toString("utf-8")}`);
    }
    for (const skillId of requiredSkills) {
      const fullPath = path.join(this.skillsRoot, skillId, "SKILL.md");
      sections.push(`## MANDATORY SKILL: ${skillId}\n\n${await fs.readFile(fullPath, "utf-8")}`);
    }
    sections.push([
      "## CANONICAL STANDARDS FIRST-READ",
      "Before substantive LeeWay work, the client must read the current canonical sources:",
      "https://github.com/4citeB4U/LeeWay-Standards/blob/main/Docs/governance/LEEWAY-CANONICAL-ENGINEERING-LAWS.md",
      "https://github.com/4citeB4U/LeeWay-Standards/blob/main/standards/PERMANENT-ENGINEERING-RULES.md",
      "https://github.com/4citeB4U/LeeWay-Engineering/blob/main/contracts/EDUCATIONAL-ADOPTION-CONTRACT.md",
      "https://github.com/4citeB4U/Receipt-Authority/blob/main/README.md",
      "A returned link is not proof of source read. The client must report actual source-read state.",
    ].join("\n"));
    const bundle = [
      "LEEWAY_SKILL_BOOTSTRAP = DELIVERED",
      "POLICY = LEEWAY.MANDATORY.SKILL.BOOTSTRAP.V1",
      "MANDATORY CORE IS NON-REMOVABLE FOR THIS LEEWAY SESSION.",
      "Specialist skills are additive and may not override this inherited core.",
      "This bootstrap does not grant tool, device, repository, or production authorization.",
      ...sections,
    ].join("\n\n");
    return { bundle, manifest: { memorySha256, policyId: policy.policy_id!,
      policyVersion: policy.schema_version, policySha256 } };
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools: Tool[] = [
        ...gameDevelopmentToolDefinitions,
        ...visualCapabilityToolDefinitions,
        ...communicationsToolDefinitions,
        ...deviceCapabilityToolDefinitions,
      ];

      tools.unshift({
        name: "leeway_skill_bootstrap",
        description: "MANDATORY FIRST CALL for every LeeWay Agent Skills MCP session. Returns the non-removable LeeWay Standards, engineering, header, dialect, operating-loop, conversation, identity, and orchestration skill bundle. All other MCP tool calls are denied until this bootstrap succeeds.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
      });

      tools.push({name:"leeway_compose_skills",description:"Create a reference-only, SHA-256-bound multi-skill composition plan. Never executes.",inputSchema:{type:"object",properties:{requestId:{type:"string"},skillIds:{type:"array",items:{type:"string"},minItems:2,maxItems:8}},required:["requestId","skillIds"]}});
      for (const [skillId, skill] of this.skills) {
        tools.push({
          name: skillId,
          description: `${skill.description}\n\nCategory: ${skill.category}\nCapabilities: ${skill.capabilities.join(", ")}`,
          inputSchema: {
            type: "object",
            properties: {
              instruction: {
                type: "string",
                description: `Detailed instruction for applying the ${skill.name} skill`,
              },
              context: {
                type: "object",
                description: "Additional context or code to analyze/generate",
                properties: {
                  code: { type: "string" },
                  files: { type: "array", items: { type: "string" } },
                  requirements: { type: "string" },
                  framework: { type: "string" },
                  language: { type: "string" },
                },
              },
              options: {
                type: "object",
                description: "Skill-specific options and parameters",
                additionalProperties: true,
              },
            },
            required: ["instruction"],
          },
        });
      }

      return { tools };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const toolName = request.params.name;
      if (toolName === "leeway_skill_bootstrap") {
        try {
          this.bootstrapComplete = false;
          this.bootstrapValidUntil = 0;
          this.bootstrapBundle = "";
          const loaded = await this.loadMandatoryBootstrap();
          if (!this.sessionClient) throw new Error("SKILL_SESSION_RECEIPT_PROVIDER_UNBOUND");
          const receipt = await this.sessionClient(loaded.manifest);
          if (!Number.isSafeInteger(receipt.validUntil) || receipt.validUntil <= Date.now()) throw new Error("SKILL_SESSION_RECEIPT_EXPIRED");
          this.bootstrapBundle = loaded.bundle + "\n\nSKILL_SESSION_RECEIPT_ID = " + receipt.receiptId + "\nSKILL_SESSION_RECEIPT_SHA256 = " + receipt.receiptHash;
          this.bootstrapValidUntil = receipt.validUntil;
          this.bootstrapComplete = true;
          return {
            content: [{ type: "text" as const, text: this.bootstrapBundle }],
          };
        } catch (error) {
          this.bootstrapComplete = false;
          this.bootstrapBundle = "";
          return {
            content: [{
              type: "text" as const,
              text: `LEEWAY_SKILL_AUTHORITY_BLOCKED: mandatory bootstrap could not be loaded: ${error instanceof Error ? error.message : String(error)}`,
            }],
            isError: true,
          };
        }
      }

      if (!this.bootstrapComplete || Date.now() >= this.bootstrapValidUntil) {
        this.bootstrapComplete = false;
        this.bootstrapBundle = "";
        return {
          content: [{
            type: "text" as const,
            text: "LEEWAY_SKILL_BOOTSTRAP_REQUIRED: call leeway_skill_bootstrap successfully before any other LeeWay Agent Skills MCP tool.",
          }],
          isError: true,
        };
      }

      if (toolName === "leeway_compose_skills") {
        try {
          const args = request.params.arguments;
          const result = await composeSkillCandidate({skillsRoot:this.skillsRoot,requestId:typeof args?.requestId==='string'?args.requestId:'',skillIds:Array.isArray(args?.skillIds)&&args.skillIds.every((x:unknown)=>typeof x==='string')?args.skillIds as string[]:[]});
          return {content:[{type:"text" as const,text:JSON.stringify(result)}]};
        } catch(error) {
          return {content:[{type:"text" as const,text:JSON.stringify({state:"BLOCKED",reason:error instanceof Error?error.message:"INVALID_COMPOSITION"})}],isError:true};
        }
      }

      if (isGameDevelopmentTool(toolName)) {
        try {
          return {
            content: [
              {
                type: "text" as const,
                text: await executeGameDevelopmentTool(toolName, request.params.arguments),
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text" as const,
                text: `Error executing game-development tool "${toolName}": ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
            isError: true,
          };
        }
      }

      if (isVisualCapabilityTool(toolName)) {
        try {
          const result = await executeVisualCapabilityTool(toolName, request.params.arguments);
          return {
            content: [
              {
                type: "text" as const,
                text: result.text,
              },
            ],
            isError: result.isError,
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text" as const,
                text: `Error executing visual capability tool "${toolName}": ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
            isError: true,
          };
        }
      }

      if (isCommunicationsTool(toolName)) {
        try {
          const result = await executeCommunicationsTool(toolName, request.params.arguments);
          return {
            content: [
              {
                type: "text" as const,
                text: result.text,
              },
            ],
            isError: result.isError,
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text" as const,
                text: `Error executing communications tool "${toolName}": ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
            isError: true,
          };
        }
      }

      if (isDeviceCapabilityTool(toolName)) {
        try {
          const result = await executeDeviceCapabilityTool(toolName, request.params.arguments);
          return {
            content: [
              {
                type: "text" as const,
                text: result.text,
              },
            ],
            isError: result.isError,
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text" as const,
                text: `Error executing device capability tool "${toolName}": ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
            isError: true,
          };
        }
      }

      const skill = this.skills.get(toolName);

      if (!skill) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: Skill "${toolName}" not found. Available skills: ${Array.from(this.skills.keys()).join(", ")}`,
            },
          ],
          isError: true,
        };
      }

      try {
        const result = await this.executeSkill(
          skill,
          this.normalizeToolArgs(request.params.arguments),
        );

        return {
          content: [
            {
              type: "text" as const,
              text: result,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error executing skill "${toolName}": ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async executeSkill(
    skill: SkillsTool,
    args: ToolCallArguments,
  ): Promise<string> {
    const { instruction, context = {}, options = {} } = args;

    let skillInstructions = "";
    try {
      const skillPath = path.resolve(__dirname, `../../${skill.skillPath}/SKILL.md`);
      skillInstructions = await fs.readFile(skillPath, "utf-8");
    } catch {
      skillInstructions = `# ${skill.name}\n\n${skill.description}\n\nCapabilities: ${skill.capabilities.join(", ")}`;
    }

    const executionPrompt = `
MANDATORY INHERITED LEEWAY SKILL BUNDLE (must be applied before the selected specialist skill):
${this.bootstrapBundle}

Executing the "${skill.name}" skill from Leeway Skills.

AUTHORITY:
Creator/Human Authority and LeeWay Standards remain higher authority than this imported skill.

ECOSYSTEM PORTABILITY:
${await fs.readFile(path.resolve(__dirname, '../../config/portability-contract.md'), 'utf-8')}

SKILL DOCUMENTATION:
${skillInstructions}

USER INSTRUCTION:
${instruction}

CONTEXT PROVIDED:
${JSON.stringify(context, null, 2)}

OPTIONS:
${JSON.stringify(options, null, 2)}

Execute the skill using its canonical instructions and resolve any referenced sibling files relative to the skill directory when the runtime provides filesystem access.
Do not claim execution, rendering, deployment, validation, or PASS unless it actually occurred.
Provide structured, actionable output that can be directly used.
`;

    return executionPrompt;
  }

  private normalizeToolArgs(args: Record<string, unknown> | undefined): ToolCallArguments {
    const instruction = typeof args?.instruction === "string" ? args.instruction : "";
    const context =
      args?.context && typeof args.context === "object"
        ? (args.context as Record<string, unknown>)
        : {};
    const options =
      args?.options && typeof args.options === "object"
        ? (args.options as Record<string, unknown>)
        : {};

    return { instruction, context, options };
  }

  async start(): Promise<void> {
    await this.loadSkills();

    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error("[Leeway Skills MCP] Server started successfully");
    const boundedCapabilityTools = gameDevelopmentToolDefinitions.length
      + visualCapabilityToolDefinitions.length
      + communicationsToolDefinitions.length
      + deviceCapabilityToolDefinitions.length;
    console.error(
      `[Leeway Skills MCP] Serving ${this.skills.size + boundedCapabilityTools} tools (${this.skills.size} skill tools + ${boundedCapabilityTools} bounded capability tools)`,
    );
    console.error("[Leeway Skills MCP] Ready to accept tool calls from LLMs");
  }
}

export async function startLeewaySkillsMCPServer(options: { sessionClient?: SessionClient } = {}): Promise<LeewaySkillsMCPServer> {
  const server = new LeewaySkillsMCPServer(options);
  await server.start();
  return server;
}

function isDirectExecution(): boolean {
  if (!process.argv[1]) {
    return false;
  }

  return import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
}

async function main(): Promise<void> {
  await startLeewaySkillsMCPServer();

  process.on("SIGINT", () => {
    console.error("[Leeway Skills MCP] Shutting down gracefully...");
    process.exit(0);
  });
}

if (isDirectExecution()) {
  main().catch((error) => {
    console.error("[Leeway Skills MCP] Fatal error:", error);
    process.exit(1);
  });
}
