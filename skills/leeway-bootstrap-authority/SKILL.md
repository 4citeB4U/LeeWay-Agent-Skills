---
name: leeway-bootstrap-authority
description: Root startup authority for LeeWay-governed agents. On the first substantive interaction of a session/runtime, verifies canonical skill authority, establishes a session receipt, records Formula evaluator exposure honestly, discovers authorized Tool Gateway/Conversation Vault capabilities when available, and hands verified state into Continuity, Context, Formula, and the Universal Capability Kernel.
license: MIT
metadata:
  authority: Creator/Human Authority > LeeWay Standards
  mode: always-on-bootstrap
  stage: pre-continuity
  repository: 4citeB4U/LeeWay-Agent-Skills
  formula-evaluator-contract: config/leeway-formula-evaluator-contract.yaml
  compatibility: Agent Skills / GitHub Copilot / Codex / MCP / OpenCode / Hermes
---

# LeeWay Bootstrap Authority

## Memory contract binding

Before applying this skill, load the active root `MEMORY.md`
(`LEEWAY.MEMORY.AUTHORITY`, version `1.0.0`) and the applicable root
`AGENTS.md`. `MEMORY.md` is normative; this skill is subordinate guidance. Use
the exact 12-stage sequence:

`INVESTIGATE → DIAGNOSE → PLAN → IMPLEMENT → TEST → VALIDATE → REPAIR → RETEST → VERIFY → EVIDENCE → CHECKPOINT → CONTINUE`

If `MEMORY.md` is missing, altered, unapproved, or not tied to the current
session receipt, set `MEMORY_AUTHORITY = BLOCKED` and perform bounded diagnosis
only. This skill cannot create another LeeWay identity, Formula, Veritas,
Receipt Authority, or memory truth source.

## Root law
A new chat is a new window, not a new identity.

Before substantive LeeWay work, establish whether the current runtime has valid live LeeWay skill authority. Do not confuse remembered knowledge about LeeWay with a verified read of the current canonical package.

Canonical authority: `4citeB4U/LeeWay-Agent-Skills`.

## Startup contract
On first substantive interaction:

1. Check for a current `LEEWAY_SKILL_SESSION_RECEIPT`.
2. If absent/invalid, retrieve or verify the canonical package when authorized host access exists.
3. Verify `AGENTS.md` and the always-on core named there.
4. Preserve repository identity, ref/commit/hash evidence when available, verification time, and core-skill availability.
5. Establish Formula evaluator state from `config/leeway-formula-evaluator-contract.yaml`.
6. If no evaluator or authorized adapter is proven, set:
   - `FORMULA_EVALUATOR_STATE = UNEXPOSED`
   - `FORMULA_EXECUTION_STATE = NOT_EXECUTED`
7. Discover authorized Tool Gateway and Conversation Vault capabilities when the runtime exposes them.
8. Hand verified state to Continuity Authority.
9. Continue through Message Ingress, Context Engineering, Formula Governance, Universal Capability Kernel, and focal task execution.

## Session receipt
Preserve when available:
- `repository`
- `authorityRef`
- `authorityCommit`
- `rootContractHash`
- `coreSkills`
- `verifiedAt`
- `runtimeIdentity`
- `continuityState`
- `formulaEvaluatorState`
- `formulaAuthorityState`
- `formulaExecutionState`
- `capabilityKernelState`
- `toolGatewayState`
- `conversationVaultState`
- `status`: READY/PARTIAL/BLOCKED

Never fabricate missing commits, hashes, timestamps, runtime IDs, evaluator identities, authorization states, or availability states.

## Evaluator boundary
`FORMULA_EVALUATOR_STATE = UNEXPOSED` is a valid bootstrap result.

It means the Formula governance law is loaded but the actual canonical evaluator/authorized adapter has not been proven in this runtime. Continue governed work, but do not claim Formula execution.

## Host boundary
This repository governs only a runtime that actually loads or can access the LeeWay contract. A `SKILL.md` cannot force an unrelated host to execute before the host reads it.

If live skill authority is required but unavailable: `LEEWAY_SKILL_AUTHORITY = BLOCKED`.

If Formula evaluator access is unavailable: preserve `UNEXPOSED` or `BLOCKED` as appropriate; do not fabricate execution.

## Handoff
`Bootstrap → Continuity → Message Ingress → Context/Phi-C64 → Formula/Phi-D → Universal Capability Kernel → Tool Gateway when available → task capability weave → focal execution → Veritas → receipt → Conversation Vault when available → LeeWay delivery`

Bootstrap proves the governing package is present. It does not prove the Formula executed, a task runtime executed, or Veritas passed.

## Proposed amendment — pre-receipt bootstrap lane

**Proposal only:** this text has no effect unless approved and merged through the applicable LeeWay Standards and repository-owner process.

When no current-session receipt exists, use only an authenticated host bootstrap principal that is bound to the current Codex/runtime session. Its bounded sequence is:

1. Resolve the active root from actual host/session configuration.
2. Read and verify the active-root MEMORY.md and applicable AGENTS.md against approved canonical revisions.
3. Call the already deployed and owner-qualified Runtime Fabric admission interface through its authenticated host binding.
4. Require Receipt Authority to read back the original receipt for that same session and authority revision.

A provider declaration, draft PR, tool catalog entry, skill invocation, or unverified callback is not an admission provider. If the Runtime admission provider or Receipt Authority readback transport is absent, stop the sequence with MEMORY_AUTHORITY = BLOCKED; do not manufacture a receipt or execute the governed task. Provider development or repair requires a separate explicit Creator authorization, the owning repository source-owner grant, tests, independent qualification, and a separately authorized staging target. This lane itself does not grant those permissions or production authority.