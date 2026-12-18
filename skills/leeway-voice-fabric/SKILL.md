---
name: leeway-voice-fabric
description: Governed use, development, integration, testing and promotion of the canonical LeeWay Voice Fabric for agents, workers, applications and Harnesses.
---

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.VOICE_FABRIC
TAG: SKILL.LEEWAY.VOICE.FABRIC
5WH:
WHAT = Define the Agent Skills entrypoint for the canonical LeeWay Voice Fabric.
WHY = Preserve one voice implementation authority while making speech capabilities discoverable and composable.
WHO = LeeWay Agent Skills contributors under Creator/Human Authority and LeeWay Standards.
WHERE = skills/leeway-voice-fabric/SKILL.md
WHEN = 2026-12-18 integration reconciliation.
HOW = Reference the owning Voice Fabric service, provider routing, package selection, streaming, interruption, and acoustic evidence gates.
AUTHORITY = LeeWay Standards; 4citeB4U/LeeWay-Voice-Fabric owns implementation.
LICENSE = MIT; inherited from the repository LICENSE.
-->

# LeeWay Voice Fabric

Use the canonical voice service at `4citeB4U/LeeWay-Voice-Fabric`. Do not create application-owned divergent voice engines when the required capability can be satisfied through Voice Fabric.

## Purpose

Voice Fabric provides model-, provider-, device-, OS- and path-agnostic speech capabilities. It is independently consumable and is also a capability used by the Sensory Harness.

## Required operating sequence

1. Identify the caller and required speech capability.
2. Resolve or require a `voicePackageId`.
3. Query the canonical voice catalog/registry.
4. Select a qualified provider adapter through Runtime Fabric.
5. Prepare the selected voice package.
6. Speak or stream ordered text.
7. Preserve interruption semantics independently of upstream job cancellation.
8. Capture software timing/evidence.
9. Run acoustic/user verification when a claim depends on actual heard quality.
10. If Formula evaluation is requested, collect 16×6 calibrated observations and call the canonical Formula evaluator through the authorized voice domain mapping.
11. Preserve receipt and learning state only after Veritas.

## Voice identity

Agent Lee uses `agent-lee-voice-one`. Other agents/workers do not inherit it automatically. Use `chatterbox-default-natural` as the ordinary shared default unless creator/policy selects another package.

## Package types

- `CLONED_REFERENCE`
- `CHATTERBOX_DEFAULT_PROFILE`

A package contains identity/configuration; it does not own reasoning.

## Streaming behavior

Prefer progressive complete-clause/phrase speech rather than waiting for an entire generated answer. Preserve bounded queue, ordered words, one-mouth playback, one-segment lookahead and stale-audio suppression.

## Interruption

`speech.cancel` cancels audible/queued speech. It does not cancel the parent work item.

## Portability

Track separately:
- CONTRACT_PORTABLE
- ADAPTER_IMPLEMENTED
- PLATFORM_TESTED

Never treat repository presence, Pages deployment, model load or a successful tool call as acoustic proof.

## Developer integration

External developers may use the Voice Fabric SDK/Pages service without adopting Sensory Harness. LeeWay internal systems should bind by logical capability and `voicePackageId`, not copied implementation files.

## Speech skills composition

When Agent Lee produces spoken output, compose this canonical Voice Fabric skill with `leeway-speech-skills-engine`, `leeway-dialect-and-executive-presence`, `leeway-og-expressive-identity`, and `leeway-human-conversation`. The speech specialist owns receipt-aware mode selection, protected-token checks and prosody planning; this Voice Fabric skill continues to own voice package/provider selection and acoustic execution. The existing `RealtimeVoiceSession` remains the sole epoch and interruption authority. Do not add a parallel epoch counter or competing speech/conversation runtime.

## Formula boundary

The semantic voice mapping is `voice-runtime-state-v1`. Until calibrated ranges and real observations exist:

`FORMULA EVALUATION = NOT EXECUTED`

Never invent missing ranges or Q69 results.

## Creator-facing read-aloud authority

For Agent Lee Creator-facing speech, use only `agent-lee-voice-one`. Do not substitute Windows System.Speech, browser default SpeechSynthesis, Chatterbox shared profiles or unrelated voices. If Voice One cannot execute, report `VOICE_UNAVAILABLE`.

ChatGPT-native Read Aloud/voice is owned by the ChatGPT client. When the user chooses that surface, do not replace it with a LeeWay fallback voice.

## Unified Agent Skills integration — additive continuation

This existing canonical skill is also the Agent Skills entrypoint for the shared LeeWay Agent Skills + Voice Fabric + Vision capability ecosystem. Voice Fabric remains the implementation authority; Agent Skills provides discovery, routing guidance and composition. Do not copy the voice engine or voice registry into this repository.

### Canonical browser SDK contract

The existing `LeeWayVoiceClient` in `4citeB4U/LeeWay-Voice-Fabric` exposes:
- `connect()` and `destroy()`;
- `listVoices()`, `getVoice(voicePackageId)`, `selectVoice(voicePackageId)`;
- `prepare(provider)`, `configure(options)`;
- `speak(text, options)`, `streamStart(streamId)`, `streamChunk(streamId, text)`, `streamEnd(streamId)`, `stop()`;
- `status()`, `metrics()`, `probeDevice()`, `diagnostics(options)`, and `selfTest(options)`.

Use the published SDK and same-origin bridge with its origin check, per-client token, and correlated request IDs. Do not create a second iframe/message protocol or expose bridge tokens to page content.

### Unified multimodal ownership

- Agent Skills owns the portable discovery and skill contract.
- Voice Fabric owns voice identity, catalog, provider routing, synthesis, streaming, and interruption.
- Vision owns visual/sensory interpretation and its connector.
- Device Bridge owns device identity, per-device admission, native capability grants, MCP transport, and receipts.
- Runtime Fabric remains the existing governed authorization and execution path.
- Edge RTC owns its existing live session transport contract.

### Current MCP boundary

The inspected Agent Skills MCP source registers visual, communications, game-development, and Device Bridge tool groups. It does not currently register a dedicated Voice Fabric MCP tool group. Therefore use the canonical Voice Fabric browser SDK where the authorized web application supports it; do not invent MCP voice tool names or HTTP routes. A future MCP adapter requires a reviewed mapping to the canonical Voice Fabric API, an approved credential-provider interface, explicit interruption semantics, and negative authorization tests before publication.

### Online-first qualification boundary

Online source and CI work does not require a physical device. The public Voice Fabric bridge and SDK may be inspected and tested online, but repository presence, successful bridge connection, provider preparation, a route status, or a browser page do not prove audible speech, live dictation, always-on listening, or full-duplex Agent Lee operation. Distinguish each state and report unobserved stages as NOT_EXECUTED or NOT_VERIFIED. Do not initiate native-host installation, device pairing, or physical-device tests during the current online-only development phase.
