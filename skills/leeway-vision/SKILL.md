---
name: leeway-vision
description: Unified Agent Skills contract for LeeWay Vision, covering visual artifact inspection, live sensory sources, frame provenance, spatial perception, and governed Vision-to-Agent-Lee routing without duplicating the Vision or Device Bridge runtimes.
version: 1.0.0
tags: [leeway, vision, multimodal, visual-intelligence, device-bridge, image-analysis]
license: MIT
metadata:
  authority: Creator/Human Authority > LeeWay Standards > Device Bridge admission > Vision provider
  implementation_repository: 4citeB4U/Leeway-Agent-Lee-Vision
  bridge_repository: 4citeB4U/LEEWAY-DEVICE-BRIDGE
  runtime_repository: 4citeB4U/Leeway-Runtime-Fabric
  skills_mcp_surface: visual-capability-tools
---

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.VISION
TAG: SKILL.LEEWAY.VISION
5WH:
WHAT = Define the Agent Skills entrypoint for the canonical LeeWay Vision capability.
WHY = Make visual artifact and live sensory capabilities discoverable without duplicating Vision, Device Bridge, or Runtime authorities.
WHO = LeeWay Agent Skills contributors under Creator/Human Authority and LeeWay Standards.
WHERE = skills/leeway-vision/SKILL.md
WHEN = 2026-12-18 integration reconciliation.
HOW = Route authorized image and sensory operations through existing Vision providers, Device Bridge admission, Runtime execution, and evidence gates.
AUTHORITY = LeeWay Standards; 4citeB4U/Leeway-Agent-Lee-Vision owns Vision implementation; Device Bridge and Runtime retain their existing authorities.
LICENSE = MIT; declared by the skill and inherited from the repository LICENSE.
-->

# LeeWay Vision — Agent Skills capability

## Purpose and ownership

This skill makes LeeWay Vision a first-class capability discovered through the canonical LeeWay Agent Skills registry. It is an orchestration and usage contract, not a replacement implementation.

- Vision implementation and sensory connector: `4citeB4U/Leeway-Agent-Lee-Vision`.
- Device identity, capability admission, MCP transport, receipts and device grants: `4citeB4U/LEEWAY-DEVICE-BRIDGE`.
- Runtime authorization and governed execution: `4citeB4U/Leeway-Runtime-Fabric`.
- Portable Agent Skills discovery and MCP tool surface: this repository.

Do not fork, copy, or recreate the VisionBridgeConnector, a camera producer, a device authority, a runtime gateway, or a second permission registry here.

## Capability families

1. **Visual artifact analysis** — inspect an authorized image artifact through the existing Agent Skills MCP tool `visual_inspect_image`, with a concrete rubric and optional focused question.
2. **Visual generation and conversion** — use `visual_generate_image` and `visual_convert_image_to_3d` only when the existing visual provider contract is configured and returns artifact evidence.
3. **Provider health** — use `visual_provider_status` for the provider family actually being evaluated.
4. **Live sensory sources** — the canonical Vision bridge routes are `vision.sources.list`, `vision.session.start`, `vision.frames.observe`, `vision.scene.describe`, `vision.objects.detect`, and `vision.session.stop`. These are not granted merely because this skill is discovered.

## Authorization and evidence

- Live camera/sensory operations require an authenticated Device Bridge session, verified owner identity, tenant binding, exact per-source Vision grant, and the existing Runtime admission and receipt chain.
- A live Vision connector requires its verified bridge session and owner identity at construction. Never synthesize either value.
- A source is not VERIFIED because it is configured, enumerated, or authorized. The Vision connector requires an unrevoked live producer and an actually observed advancing frame; image bytes must pass media, size, dimensions, magic-byte, and SHA-256 validation.
- A session STOP must reach the real producer. A state flag alone is not proof of physical producer shutdown.
- A provider response, image hash, successful build, or skill discovery is not independent Veritas acceptance.
- Do not claim camera, microphone, screen, spatial, or device availability when it has not been observed.

## Online-first operating boundary

During online-only development, work against GitHub source, CI, and already-published web interfaces. Do not attempt device enrollment, camera pairing, native-host installation, or physical-device tests. An image artifact already supplied through an authorized online workflow may be inspected using the existing visual MCP provider if its configured provider gate is satisfied.

**Camera vision is not browser screen observation.** Never substitute a camera feed for browser-tab or screen observation. Browser observation must use its own explicit browser capability and permission contract.

## Tool use

- `visual_inspect_image`: requires `image_ref` and a non-empty `rubric`; optional `question`.
- `visual_generate_image`: requires `prompt`; provider-specific optional dimensions and generation parameters follow the published schema.
- `visual_convert_image_to_3d`: requires `image_ref`.
- `visual_provider_status`: requires `provider` in the existing visual provider enum.

The existing MCP adapter uses the configured `LEEWAY_VISION_GATEWAY_URL` and `LEEWAY_VISION_GATEWAY_BEARER_TOKEN` for Vision. Remote providers require HTTPS and the appropriate bearer credential. Never print, copy into skill text, or expose credentials to browser content.

## Required reporting

For every operation distinguish:
- capability defined;
- provider configured;
- request admitted;
- adapter executed;
- artifact/frame evidence returned;
- independently verified;
- canonical receipt and learning admission.

If a required gate is missing, report the exact blocked state and `executed: false`. Do not convert a source-level capability into a production claim.
