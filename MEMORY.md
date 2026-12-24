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

**Proposal only:** this text is not active law. It takes effect only after Creator approval, original source-owner review, and completion of applicable protected change controls.

### Purpose and non-circular identity

Establish a time-bounded path for verifying the active root and requesting the first current-session receipt without requiring that receipt in order to perform those bootstrap checks. The bootstrap principal must be furnished and authenticated by the existing host/session binding and checked against existing authority registrations. A caller-supplied session ID, environment variable, model statement, GitHub account, or tool listing alone is not identity proof.

The Runtime Fabric PR #240 draft proposes the source seam `leeway_skill_session_admit`, registered only when trusted host startup injects `skillSessionReceiptBinding`. Its draft input includes `sessionId`, `memorySha256`, `sourceRevision`, policy identity/version/hash, and `validUntil`; it derives OIDC principal fields `issuer`, `subject`, and `clientId`, requires `agent.skills.read`, and proposes a host authorization call for operation `skills.session.admit`. These are draft interfaces, not a deployed provider or verified bootstrap identity. The `authorizeSession` callback and canonical-authority resolver remain unbound.

Receipt Authority `main` does not expose a qualified skill-session admission/readback transport. Receipt Authority PR #15 is a draft for learning-delivery acknowledgement and read query, not a skill-session receipt provider. Runtime PR #240's `receiptAuthority.admit/readback` callback is a proposed injection seam, not an existing deployed API. No remote transport, trusted action signer, or production service binding has been verified. If the existing host identity or owner-qualified provider binding cannot be authenticated, bootstrap and provider operation stop; no new credential, issuer, key, or trust root may be created.

### Permitted pre-receipt operations

1. Resolve the active root only through authenticated host/session configuration and an implemented host adapter. Record adapter identity and observed binding; do not use a fixed machine path or silent fallback.
2. Read the active-root MEMORY.md and applicable AGENTS.md as exact byte sequences. Compute SHA-256 over each file's raw bytes without newline or encoding normalization. Record the approved canonical repository revision and Git blob identity separately from the SHA-256 digest. Any mismatch, unreadable file, or unapproved revision fails closed.
3. Verify the bootstrap principal against existing host/Runtime authority using the authenticated session binding. Bind the operation to OIDC-derived issuer, subject, client ID, tenant/authorization result, current session, the `agent.skills.read` scope, canonical source revision and hashes, and the exact requested operation. Require an existing source from which revocation and expiry can be checked.
4. Invoke an owner-qualified Runtime session-admission provider through the authenticated host binding. Runtime PR #240's draft `leeway_skill_session_admit` is not callable evidence until its original owners qualify and bind it.
5. Require original tenant-scoped Receipt Authority admission and authenticated durable readback of that same receipt. Bind the readback to the original request, principal, session, canonical source, scope, and provider result. Receipt Authority must retain original payload custody. GitHub and public review records may contain only sanitized, non-sensitive references and approved hashes.
6. Permit narrowly scoped Runtime admission-interface development qualification only under explicit Creator approval and original Runtime source-owner authorization, in an isolated branch and authorized test harness. This permits source work and tests only; no protected merge, deployment, production access, new credentials, or live use of an unqualified provider. Positive live-provider qualification requires the existing owner-qualified Runtime and Receipt Authority bindings.

### Freshness, replay, expiry, and revocation

A current authority must issue a fresh one-time challenge or equivalent non-reusable admission correlation value bound to the host session, principal, tenant, canonical hashes, operation, and bounded expiry. The authority must atomically consume it and reject stale, repeated, cross-session, or conflicting requests. An identical retry may return only the same original receipt under the original authority's documented idempotency contract. Runtime PR #240 does not currently define this one-time challenge or consumed-state interface; the admission path is not qualified until its owners specify and test it.

The pre-receipt privilege lifetime is the minimum of the authenticated host grant, existing Runtime authorization expiry, and requested receipt validity. The current authority must be consulted before admission and before accepting readback. On revocation, denial, timeout, or successful original receipt verification, the bootstrap privilege expires immediately and cannot be extended by the caller. If revocation status or the in-flight decision cannot be established from existing authority, deny bootstrap. If admission was durably written but revocation/timeout occurs before verified readback, do not activate the session or return the receipt as valid; preserve the original record and sanitized failure reference in Receipt Authority custody.

### Threat model and fail-closed behavior

- **Host/session spoofing or confused deputy:** require the existing authenticated host binding and authority-verifiable issuer, subject, client ID, tenant, session, scope, and operation; reject caller-supplied identity claims.
- **Root tampering or stale authority:** compare raw-byte SHA-256 values and canonical revision/blob identity; reject mismatch, normalization, missing source, or stale authority.
- **Replay or cross-session substitution:** require the existing authority's fresh, one-time challenge/correlation, atomic consumption, and documented idempotent retry semantics; reject stale, reused, conflicting, or cross-session requests.
- **Privilege creep or stale authorization:** allow only the operations above, cap lifetime at existing authorization expiries, check revocation at the required boundaries, and expire on success, denial, timeout, or revocation.
- **Receipt forgery or custody loss:** accept only the original tenant-scoped Receipt Authority result and authenticated readback of the same record. Do not copy payloads into GitHub or substitute a test receipt.
- **Missing, compromised, or unqualified provider:** use only existing registered authorities and owner-qualified bindings. Fail closed if identity, signer, transport, revocation state, durable custody, or readback cannot be proven.

### Qualification acceptance and evidence custody

Source-level qualification must cover authenticated host/session binding; exact raw-byte SHA-256 and canonical revision mismatch; scope and tenant denial; stale, reused, cross-session, and conflicting challenge rejection; token/grant expiry; revocation before admission and during the provider round trip; provider timeout/denial; durable admission; exact original readback equality; and privilege expiry after success, denial, timeout, and revocation. Test fixtures are contract tests only and cannot establish live provider admission, Receipt Authority custody, Veritas, or a current session receipt.

Live positive qualification requires original Runtime and Receipt Authority owner-approved bindings and a genuine readback from the original provider. Preserve raw private receipt content only in the original tenant-scoped Receipt Authority. Keep public source/PR records to sanitized operation/status, approved non-sensitive hashes, and opaque custody references. Preserve evidence for both accepted and denied paths without exposing bearer tokens or private receipt payloads.

### Rollback

This draft branch has no operational effect. If rejected, close the proposal and restore the base revision through normal repository controls, preserving review history. If a future adopted implementation is activated, rollback must use original-owner protected controls to disable the existing bootstrap grant and revert the implementation while retaining original Receipt Authority records and audit evidence. No deployment or production change is authorized by this proposal.
