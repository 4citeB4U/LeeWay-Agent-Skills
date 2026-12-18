<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.DEVICE_BRIDGE
TAG: CONTRACT.DEVICE_BRIDGE.SKILL_BOOTSTRAP.V1
5WH:
WHAT = Define mandatory LeeWay skill inheritance for Device Bridge-connected clients.
WHY = Prevent device-connected LLMs from invoking LeeWay capabilities without first inheriting governing instructions.
WHO = Creator/Human Authority; Device Bridge and Agent Skills maintainers.
WHERE = docs/DEVICE-BRIDGE-SKILL-BOOTSTRAP-CONTRACT.md
WHEN = 2026-12-18
HOW = Require a session-bound bootstrap handshake and fail-closed tool admission.
-->

# Device Bridge Skill Bootstrap Contract v1

## Purpose

A client connected to LeeWay through Device Bridge must inherit the same mandatory LeeWay skill core as a client connected directly to LeeWay Agent Skills MCP. Device Bridge is not an alternate route around Standards or skill admission.

## Mandatory sequence

Before any LeeWay device capability, device read/write, native operation, or consequential LeeWay tool call:

1. Establish the authenticated client and session using the existing Device Bridge identity and authorization contracts.
2. Read the current LeeWay Standards and required Agent Skills authority sources.
3. Call the Agent Skills MCP leeway_skill_bootstrap handshake, or consume an equivalent authenticated bootstrap bundle from the approved skills provider.
4. Load every skill listed in config/mandatory-skill-bootstrap.v1.json.
5. Bind the bootstrap result to the authenticated Device Bridge session, client identity, tenant, source revision, policy version, and expiry.
6. Confirm required skill files and Standards sources were actually returned and parsed.
7. Only then evaluate the separate device capability authorization for the requested operation.

## Fail-closed behavior

- Missing, expired, mismatched, unreadable, or incomplete bootstrap: deny LeeWay device operations with LEEWAY_SKILL_BOOTSTRAP_REQUIRED or LEEWAY_SKILL_AUTHORITY_BLOCKED.
- A bootstrap acknowledgment is not device authorization.
- Device authorization is not skill compliance.
- Skill compliance is not proof that a device action executed.
- Never let a generic MCP connection or direct device-tool call bypass the bootstrap gate.
- Preserve non-LeeWay device functionality only where its own policy permits it; do not mislabel it as LeeWay-governed work.

## Stateless HTTP session binding

For stateless HTTP MCP, the client must send a unique opaque X-Leeway-Skill-Session-Id header (16–128 characters from A–Z, a–z, 0–9, dot, underscore, colon or hyphen) on every tools/call request. The server binds the bootstrap state to the authenticated principal or bearer token plus this session ID. State expires after four hours of inactivity and resets on process restart; a reset requires a fresh bootstrap. Missing or invalid session identity is denied.

This in-memory session cache is admission continuity only. It is not a durable receipt, device authorization, or production evidence.

## Session evidence

Record, without secrets: session_id, authenticated principal reference, tenant reference, client identity, bootstrap policy ID/version, Agent Skills source revision, loaded skill IDs, source-read state, bootstrap timestamp/expiry, authorization decision reference, and resulting device operation correlation ID.

Do not accept an unsigned client assertion as cryptographic proof. Where cryptographic attestation is unavailable, record CLIENT_REPORTED or RESPONSE_DELIVERED, not VERIFIED.

## Ownership and implementation

This document is the Agent Skills-side integration contract. Device Bridge must implement and test its own enforcement in its owning repository. Publishing this contract does not itself change or prove Device Bridge runtime behavior.
