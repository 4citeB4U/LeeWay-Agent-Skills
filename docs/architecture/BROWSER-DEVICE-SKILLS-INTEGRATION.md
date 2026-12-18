<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.BROWSER_DEVICE_INTEGRATION
TAG: LEEWAY.AGENT_SKILLS.UNIFIED.BROWSER_DEVICE.CAPABILITY.MAP
5WH:
WHAT = Bind Agent Skills, Browser Extension and Device Bridge through their existing ownership contracts.
WHY = Prevent missing skills, duplicate authorities, incompatible endpoints and false capability claims.
WHO = Creator/Human Authority and authorized LeeWay contributors.
WHERE = docs/architecture/BROWSER-DEVICE-SKILLS-INTEGRATION.md
WHEN = 2026-12-18
HOW = Canonical source map, capability matrix, protocol boundaries and evidence-gated acceptance.
AUTHORITY = LeeWay Standards; existing owning repositories remain authoritative.
LICENSE = No new license asserted.
-->

# Unified Agent Skills + Browser Extension + Device Bridge integration

## Executive contract

This is one integrated capability system with three different roles:

1. Agent Skills discovers and composes instructions.
2. Browser Extension provides consented browser capabilities and a client handoff.
3. Device Bridge owns device identity, admission, grants, native providers and operation evidence.

No repository may copy another repository's authority. MCP tool discovery is not authorization. A successful browser/native-host handshake is not a device operation. A provider response is not independent Veritas acceptance.

## Canonical repositories

| Repository | Owns | Must not own |
|---|---|---|
| `4citeB4U/LeeWay-Agent-Skills` | SKILL.md inventory, MCP discovery, portable routing guidance, composition | Device identity, grants, browser secrets, native runtime |
| `4citeB4U/LeeWay-Device-Bridge-Extension` | Browser UI/client, browser lease, tab-scoped APIs, update/recovery package | OIDC issuer, device authority, Formula, Veritas, receipts |
| `4citeB4U/LEEWAY-DEVICE-BRIDGE` | Device passport, pairing, grants, native adapters, relay, revocation, operation evidence | Skill inventory or browser UI authority |
| `4citeB4U/Leeway-Runtime-Fabric` | Governed admission and execution | Browser-specific identity or replacement Device Bridge |
| `4citeB4U/Receipt-Authority`, `4citeB4U/LEEWAY-VERITAS`, Continuum and Learning Ledger | Existing evidence custody, independent verification, persistence and learning | Adapter-local success claims |

## Skill coverage

The unified inventory must retain every canonical `skills/**/SKILL.md`. Do not reduce the inventory to the historical 44-entry registry. At the verified 2026-12-18 integration baseline, the original main tree contains 509 portable skill entrypoints; this branch contains 512, adding exactly three new entrypoints: Browser Extension, Vision, and spatial GPU mathematics. Inventory count is source discovery only; it does not mean every skill is approved or executable. Inventory count is source discovery only; it does not mean every skill is approved or executable.

Relevant focal skills and routing:

- `leeway-browser-extension`: browser consent, lease, tab-scoped operations, native handoff, extension lifecycle.
- `leeway-device-bridge`: device identity, enrollment, passport, pairing, grants, native actions, receipts and revocation.
- `leeway-device-state-workflow`: observation-driven device workflow planning.
- `leeway-automation-fabric`: automation orchestration across existing providers.
- `leeway-vision`: image/live sensory interpretation; camera vision is not browser screen observation.
- `leeway-voice-fabric`: voice catalog, synthesis and streaming; browser speech is not a substitute for Voice Fabric.
- `leeway-universal-capability-kernel`, `leeway-skill-orchestrator`, `leeway-skill-factory`: canonical skill composition/routing and controlled extension.
- `leeway-veritas`, `leeway-receipt-authority`, `leeway-learning-ledger`: independent acceptance, evidence custody and governed learning.

The new browser skill is additive. Existing device, automation, vision, voice and governance skills remain intact.

## Protocol boundaries — do not conflate endpoints

### A. Agent Skills device tool adapter

The Agent Skills MCP source defines seven logical tools and maps them to these routes:

| MCP tool | HTTP route |
|---|---|
| `device_list` | `device.list` |
| `device_capabilities` | `device.capabilities` |
| `device_observe_screen` | `device.screen.observe` |
| `device_open_app` | `device.app.open` |
| `device_ui_action` | `device.ui.control` |
| `device_files_read` | `device.files.read` |
| `device_files_write` | `device.files.write` |

The client uses `LEEWAY_DEVICE_MCP_GATEWAY_URL` and `LEEWAY_DEVICE_MCP_BEARER_TOKEN`, POSTing `{ tool, arguments }` to `/tools/{route}`.

### B. Existing Device Bridge gateway

The inspected `clients/remote-controller/device-mcp-gateway.mjs` revision implements only `device.list` and `device.capabilities`. The other five Skills routes are not implemented by that revision. They are not to be marked operational until the owner gateway has real adapters, admission and evidence for each route.

### C. Browser Extension native messaging

The extension connects to native host `org.leeway.device_bridge`. The inspected native-host adapter uses `LEEWAY_DEVICE_BRIDGE_GATEWAY_URL` and `LEEWAY_DEVICE_BRIDGE_OWNER_TOKEN` to call the existing Runtime/Device Bridge MCP JSON-RPC endpoint (default `http://127.0.0.1:8008/mcp`). This is a separate adapter path from the Agent Skills HTTP `/tools/{route}` gateway.

Do not silently rewrite one endpoint to imitate the other. Align them through a documented, tested adapter boundary owned by Device Bridge/Runtime.

## Concrete integration defects to resolve

1. Five of seven Agent Skills device routes have no implementation in the inspected Device Bridge MCP gateway.
2. The native-host adapter has a local loopback default and default device identity `pc-primary`; this is a development adapter default, not a portable customer/tenant identity or proof of self-hosted independence.
3. The Skills gateway and native-host Runtime MCP endpoint use different URLs, request envelopes and authentication environment variables. Keep them separate and explicitly bridge through the canonical Device Bridge API.
4. The native-host adapter currently queues selected excerpts in an in-memory array and shifts the oldest item immediately; an accepted acknowledgement is not durable custody.
5. The existing native-host code must not treat `ownerSubject`, `tenantId` or a browser-provided device ID as authenticated merely because environment variables are present. They must be bound by the authoritative Runtime/Device Bridge response.
6. Browser Extension documentation describes a bounded 12-hour browser lease, but this does not confer native device grants. Each capability requires its own authoritative scope.
7. The Agent Skills device skill must accurately describe currently implemented routes rather than imply all seven are operational.

## Execution sequence

1. Preserve and verify all canonical skills and current owner PRs.
2. Keep `leeway-browser-extension` and `leeway-device-bridge` as distinct entrypoints with explicit cross-links.
3. Make the Device Bridge gateway expose a versioned capability manifest from its actual registered adapters.
4. Bind the seven Agent Skills tools only to routes actually present in that manifest. Unsupported routes must fail closed with `executed:false`.
5. Define one canonical authenticated handoff contract between native host, Runtime and Device Bridge; use server-issued owner/tenant/device/session claims, not extension-generated identity.
6. Add negative tests for missing/revoked/expired grants, tenant mismatch, replay, malformed payloads, wrong protocol, unavailable adapters, and stale browser leases.
7. Add positive contract tests for each route only when a real owning adapter is present; test observable postconditions and receipts.
8. Qualify browser-specific packaging separately for Chromium, Firefox and Safari/iOS. Do not claim platform support based on a shared source tree.
9. Run the Agent Skills MCP discovery/portability workflows and the owning Extension and Device Bridge CI at exact candidate commits.
10. Obtain independent Veritas PRE/POST and canonical Receipt Authority/Continuum readback before production acceptance.

## Release truth

- Source inventory: 504 portable skill files at the stated integration baseline.
- Browser Extension: documented source/package exists; native install and authenticated live handshake remain separate gates.
- Device Bridge: current inspected MCP gateway exposes two read-only routes only.
- Five additional Agent Skills device routes: NOT_QUALIFIED against the inspected gateway revision.
- Durable excerpt custody: NOT_ESTABLISHED by the in-memory native-host queue.
- Cross-tenant and customer authorization: must be qualified through Zitadel and canonical Runtime/Device Bridge.
- Production deployment, independent Veritas acceptance and canonical receipts: NOT_CLAIMED.

This document is the integration map, not a substitute implementation. All operational changes must be made in their owning repositories and must preserve their original authorities.
