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

**Proposal only:** this text is not active law. It takes effect only after Creator approval, original source-owner review, and completion of the applicable protected change controls.

### Bounded sequence

When there is no current-session receipt, allow only an authenticated host bootstrap principal whose identity is bound to the actual Codex/runtime session and verified against existing Runtime Fabric and Receipt Authority authorities. Do not create credentials, issuers, audiences, keys, trust roots, or substituted identities.

1. Resolve the active root from authenticated host/session configuration.
2. Read and hash the active-root MEMORY.md and applicable AGENTS.md; verify exact content against approved canonical revisions.
3. Verify the bootstrap identity and current-session binding against existing authorities.
4. Invoke the deployed, owner-qualified Runtime Fabric session-admission interface through its authenticated host binding.
5. Require original Receipt Authority admission and authenticated readback of the same receipt, bound to this runtime/session, the verified canonical source revision/hash, and the requested scope.
6. Permit narrowly scoped Runtime admission-interface development qualification only with explicit Creator approval and original Runtime source-owner authorization, on an isolated branch and authorized test harness. This does not authorize protected merges, deployment, production access, or using unqualified source as a live provider.

### Expiration, threat controls, and prohibitions

The pre-receipt privilege must have a bounded lifetime supplied by the existing issuing authority; without that bound it is inactive. It expires immediately upon successful original receipt verification, denial, timeout, or revocation. No caller extension is permitted. Subsequent work must rely on the verified receipt and its ordinary scope.

Reject host/session spoofing, cross-session replay, stale or modified active-root files, receipt substitution, overbroad tool requests, missing providers, and unauthenticated readback. Use existing registered authorities only. If any binding or provider is missing or fails, keep MEMORY_AUTHORITY = BLOCKED and stop dependent execution.

Do not use this principal for ordinary workload execution, broader tool permissions, production access, independent Veritas self-certification, credential creation, new trust roots, or substituted receipts. A draft PR, test fixture, tool listing, or health response is not provider or receipt evidence.

### Rollback

Until adoption, this proposal changes no runtime behavior; close the draft and restore the base revision using normal repository controls if rejected, preserving review history. Any future activation must be rolled back through the original owners' protected process, including disabling the existing bootstrap grant and reverting the implementation while preserving original receipts and audit evidence. This proposal authorizes no deployment or production change.
