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

**Proposal only:** this text is not active law. It takes effect only after Creator approval, original source-owner review, and completion of applicable protected change controls.

### Sequence and identity

With no current-session receipt, only an authenticated bootstrap principal supplied by the existing host/session binding may perform the following bootstrap operations. Verify it against existing Runtime and Receipt Authority registrations. Do not create credentials, issuers, keys, or trust roots.

1. Resolve the active root from actual authenticated host/session configuration and an implemented host adapter. Record the adapter identity; do not assume or silently fall back to a fixed local path.
2. Read exact active-root MEMORY.md and AGENTS.md bytes. Compute SHA-256 over raw bytes without newline/encoding normalization. Record the canonical repository revision and Git blob identity separately; do not call a Git blob ID a SHA-256 digest. Mismatch or unreadability blocks admission.
3. Verify issuer, subject, client ID, tenant/authorization, current host session, requested operation, and `agent.skills.read` scope against existing authorities.
4. Use a fresh one-time authority-issued challenge/correlation value bound to the same session, principal, tenant, operation, canonical hashes, and expiry. The existing authority must atomically consume it, reject replay/conflict, and define exact retry behavior. The current Runtime PR #240 draft does not define this mechanism; it must be owner-qualified before admission can be considered operational.
5. Call the deployed, owner-qualified Runtime admission provider. PR #240 proposes `leeway_skill_session_admit` only behind an injected trusted host binding; that draft seam is not a live provider.
6. Require original tenant-scoped Receipt Authority admission and authenticated durable readback of the same record. Receipt Authority PR #15 is a learning-delivery ACK/read draft, not this session-receipt transport. Do not infer otherwise from a callback name or health response.

### Development qualification and authorization

Runtime admission-interface development qualification may occur only with explicit Creator approval and original Runtime source-owner authorization, on an isolated branch and authorized test harness. This is source/test scope only: no protected merge, deployment, production access, credential creation, or live admission through an unqualified provider. Runtime and Receipt Authority owners must approve their respective bindings and custody/readback contracts. If there is no existing authenticated engineering principal or owner-approved harness, do not proceed.

### Expiry and fail-closed behavior

Bound bootstrap lifetime to the shortest existing host grant, Runtime authorization expiry, and requested receipt validity. Check current authorization before admission and before accepting readback. Expire immediately on successful original receipt verification, denial, timeout, or revocation; the caller cannot extend it. If revocation state or in-flight status is unavailable, deny. If a receipt was durably written but not read back before denial, timeout, or revocation, do not activate the session or return it as valid; preserve the original record and a sanitized failure reference with Receipt Authority.

A missing or unqualified host binding, identity, canonical hash, challenge, Runtime provider, original Receipt Authority transport, durable custody, revocation state, or readback leaves MEMORY_AUTHORITY = BLOCKED. Do not execute the governed workload, retry a failed operation unchanged, or substitute a receipt.

### Evidence, tests, threat controls, and rollback

Tests must cover positive authenticated host/session and scope binding, raw-byte digest verification, canonical mismatch, tenant/scope denial, stale/reused/cross-session/conflicting challenge rejection, expiry, revocation before and during admission/readback, provider failure, exact original readback equality, and immediate privilege expiry. Fixtures are source contract tests only; they are not production or receipt evidence.

Keep private receipt payloads in original tenant-scoped Receipt Authority custody. GitHub may contain only sanitized status, non-sensitive hashes, and opaque references. Preserve evidence for successful and denied attempts without tokens or private payloads.

Controls address host/session spoofing, confused-deputy use, root tampering, replay, cross-session substitution, excessive privilege, missing or compromised providers, and custody loss. Before adoption, rollback is to close this draft and restore the base revision through normal controls, preserving review history. Any future activation requires original-owner protected rollback, revocation of the existing grant, and preservation of original receipts. This proposal authorizes no deployment or production change.
