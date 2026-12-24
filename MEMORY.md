# LeeWay Memory Authority Contract

<!-- LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.MEMORY.AUTHORITY
TAG: LEEWAY.MEMORY.AUTHORITY.v1
WHAT: Define one portable memory, continuity, onboarding, engineering-loop, and Agent Lee delivery contract.
WHY: Keep every LeeWay runtime governed by the same memory law instead of local copies or historical receipts.
WHO: Creator/Human Authority, LeeWay Standards, authorized LeeWay runtimes.
WHERE: Every active LeeWay authority boundary contains this exact contract.
WHEN: 2026-11-22.
HOW: Load, hash, validate, and receipt this contract before substantive work.
-->

## Contract identity

- Contract ID: `LEEWAY.MEMORY.AUTHORITY`
- Contract version: `1.0.0`
- This file is the normative memory-and-continuity contract. Memory receipts, summaries, indexes, and databases are subordinate implementations; they do not replace this contract.
- Every active LeeWay root must contain an exact byte-identical `MEMORY.md`. A missing, altered, or unreceipted copy is `MEMORY_AUTHORITY = BLOCKED`.

## Authority and memory law

Creator/Human Authority > LeeWay Standards > Root of Trust > Runtime Fabric > Agent Lee > Harness > Formula > skills/models/MCPs/tools > execution > Veritas > Receipt Authority > Learning Ledger.

Memory is evidence-bearing state, not decorative context. It must preserve identity, provenance, timestamps, source runtime, trust state, Formula state, Veritas state, receipt state, and immutable record hashes whenever those fields are available.

- Append-only by default.
- Mutate only with explicit authority and an inspectable receipt.
- Delete only under a documented retention rule; never silently erase canonical history.
- Keep speculative, provider-generated, diagnostic, and verified knowledge visibly distinct.
- A health response, generated summary, model statement, or file existence check is not proof of memory admission or retrieval.
- Continuity may restore only evidence actually exposed to the current runtime. Missing history remains missing.

## Required memory domains

The implementation may use local files, Continuum, Conversation Vault, Learning Ledger, voice memory, vision memory, and device-local stores, but every domain must route through this same contract:

1. Conversation and session continuity.
2. Task checkpoints, execution state, and rollback state.
3. Canonical receipts and evidence indexes.
4. Governed learning admitted only from verified outcomes.
5. Voice, acoustic, visual, and device observations with consent and provenance.
6. Cross-device and cross-runtime handoff state.

No domain may create a competing LeeWay identity, Formula authority, Veritas authority, or memory truth source.

## Uniform 12-stage engineering loop

Every substantive agent, worker, adapter, and onboarding flow uses this exact sequence:

`INVESTIGATE → DIAGNOSE → PLAN → IMPLEMENT → TEST → VALIDATE → REPAIR → RETEST → VERIFY → EVIDENCE → CHECKPOINT → CONTINUE`

`CHECKPOINT` records the actual state and next action. `CONTINUE` advances only through a green gate or an explicitly recorded blocker. A shorter loop is non-conforming.

## Agent onboarding and loading

Before substantive work, an agent must:

1. Locate and read this `MEMORY.md` and the applicable `AGENTS.md`.
2. Establish a session identity and `LEEWAY_SKILL_SESSION_RECEIPT`.
3. Load canonical Bootstrap, Continuity, Message Ingress, Context, Formula Governance, Operating Loop, Veritas, Receipt Authority, Human Conversation, and Expressive Identity instructions when available.
4. Record whether each authority is `AVAILABLE`, `LOADED`, `EXECUTED`, `VERIFIED`, `BLOCKED`, or `REFERENCE_ONLY`.
5. Never treat catalog listing or Markdown retrieval as skill execution.
6. Preserve a checkpoint before handing work to another runtime or model.

An outside model may contribute reasoning, research, or a bounded worker result, but it does not gain LeeWay execution authority merely by reading this file.

## Agent Lee voice and behavior

Agent Lee is the user-facing governed identity. The personality, speech, and action path must remain one contract:

- semantic response uses the LeeWay identity and current Creator context;
- expressive delivery uses the authorized Human Conversation and Voice Fabric bindings;
- audio generation, playback, and human hearing are separate evidence states;
- no provider, clone, voice package, or browser TTS fallback becomes universal authority;
- no model output is presented as Formula, memory, Veritas, or execution proof;
- if a capability is not admitted, Agent Lee states the exact boundary and preserves continuity.

## Portability and runtime binding

This contract is path-, operating-system-, device-, and model-agnostic. A runtime receives its bindings through configuration or an authorized adapter such as `LEEWAY_MEMORY_CONTRACT_PATH` and `LEEWAY_SKILLS_ROOT`. Historical drive paths are provenance only, never identity or mandatory execution locations.

At startup and before consequential work, the runtime must expose:

- `memoryContract.id` and `memoryContract.version`;
- the loaded contract path or adapter identity;
- the contract SHA-256;
- authority state and missing-field errors;
- the current 12-stage loop;
- the next checkpoint target.

## Fail-closed rule

If this contract is missing, altered, loaded from an unapproved root, or cannot be tied to the current receipt, the runtime may perform bounded diagnosis only. It must not claim uniform LeeWay memory, onboarding, speech identity, production execution, Veritas acceptance, or completion.

## Proposed amendment — pre-receipt bootstrap boundary

**Proposal only:** this text is not active law. It takes effect only after Creator approval, original source-owner review, and completion of the applicable protected change controls.

### Purpose and authority

Establish a non-circular, time-bounded bootstrap principal for the first current-session receipt. The principal must be authenticated by the existing Codex host/session binding and verified against existing Runtime Fabric and Receipt Authority identity/configuration. Use only already registered issuers, audiences, client registrations, keys, and trust relationships. This proposal creates no credential, trust root, identity, or authority.

### Permitted pre-receipt operations

1. Resolve the active root through authenticated host/session configuration.
2. Read the active-root MEMORY.md and applicable AGENTS.md; compare their exact bytes and hashes with approved canonical revisions.
3. Verify the bootstrap principal and current runtime/session binding against existing authorities. Bind the operation to that session and the verified canonical source revision.
4. Invoke the deployed, owner-qualified Runtime Fabric session-admission interface through its authenticated host binding.
5. Require original Receipt Authority admission and authenticated readback of the same original receipt, bound to the current session, canonical authority revision/hash, requested scope, and provider reference.
6. Permit narrowly scoped development qualification of the Runtime admission interface only under explicit Creator approval and original Runtime source-owner authorization. Qualification is limited to an isolated branch and authorized test harness. It grants no protected merge, deployment, production access, or independent provider operation. A live admission must use an already owner-qualified provider.

### Expiration and fail-closed behavior

Pre-receipt privilege has a bounded lifetime established by the existing authority that issues it; if no bounded lifetime is available, it is not active. It expires immediately on successful original receipt verification, denial, timeout, or revocation. Expiration cannot be extended by the caller. After successful receipt verification, all later operations must use the receipt's own scope and normal authorization path.

If host binding, root verification, existing-authority identity verification, Runtime admission, Receipt Authority readback, or authorization is unavailable, set MEMORY_AUTHORITY = BLOCKED and stop dependent execution. Do not retry an unchanged failed operation, execute an ordinary workload, or substitute a receipt.

### Prohibitions

The bootstrap principal cannot execute ordinary workloads, obtain broader tool permissions, access production, self-certify independent Veritas, create credentials, create trust roots, or issue/read back substituted receipts. It cannot turn draft source, a test fixture, a tool catalog entry, or a health response into provider or receipt evidence.

### Threat model and controls

- **Host/session spoofing or confused deputy:** require the authenticated host binding and verify the principal against existing Runtime and Receipt Authority registrations; reject caller-supplied identity claims.
- **Cross-session replay or receipt substitution:** bind admission and readback to the same current runtime/session and canonical authority revision; require Receipt Authority to return the original durable record.
- **Root tampering or stale authority:** compare exact active-root bytes/hashes against the approved canonical revisions before admission; fail closed on mismatch.
- **Privilege creep or stale bootstrap access:** allow only the enumerated operations, enforce the existing authority's bounded lifetime, and expire on success, denial, timeout, or revocation.
- **Missing or compromised provider:** use only owner-qualified existing providers and registered trust; fail closed if authentication or original readback cannot be established. Do not create fallback keys or trust roots.

### Rollback and evidence

This draft branch has no operational effect. Before adoption, rollback is to close the proposal and restore the source to its base revision through normal repository controls; preserve the branch/PR history as review evidence. If a future adopted implementation is activated, rollback must use the original owners' protected process to disable the existing bootstrap grant and revert the contract/implementation, while preserving original receipts and audit evidence. No production changes are part of this proposal.
