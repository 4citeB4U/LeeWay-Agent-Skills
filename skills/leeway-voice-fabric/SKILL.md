---
name: leeway-voice-fabric
description: Unified Agent Skills contract for LeeWay Voice Fabric, covering voice identity, speech synthesis, streaming, interruption, provider preparation, diagnostics, and governed Voice-to-Agent-Lee integration without duplicating the Voice Fabric runtime.
version: 1.0.0
tags: [leeway, voice, audio, speech, tts, stt, realtime, multimodal]
license: MIT
metadata:
  authority: Creator/Human Authority > LeeWay Standards > Runtime/Voice Fabric admission
  implementation_repository: 4citeB4U/LeeWay-Voice-Fabric
  rtc_repository: 4citeB4U/LeeWay-Edge-RTC
  runtime_repository: 4citeB4U/Leeway-Runtime-Fabric
---

# LeeWay Voice Fabric — Agent Skills capability

## Purpose and ownership

This skill makes LeeWay Voice Fabric a first-class capability discovered through the canonical LeeWay Agent Skills registry. Voice Fabric owns the canonical voice contract; this skill teaches Agent Lee and other authorized callers how to consume it.

- Voice identity, voice catalog, browser SDK, provider routing, synthesis, streaming, and interruption: `4citeB4U/LeeWay-Voice-Fabric`.
- Real-time session transport and multimodal session composition: existing LeeWay Edge RTC and Runtime Fabric contracts.
- Agent Skills discovery and composition: this repository.

Do not embed a second voice engine, copy voice identity logic into Agent Skills, create a competing voice registry, or let an LLM/provider define a divergent Agent Lee voice identity.

## Canonical Voice SDK surface

The published Voice Fabric browser SDK exposes the existing `LeeWayVoiceClient` contract:

- Connection and lifecycle: `connect()`, `destroy()`.
- Catalog and identity: `listVoices()`, `getVoice(voicePackageId)`, `selectVoice(voicePackageId)`.
- Provider lifecycle: `prepare(provider)`, `configure(options)`, `status()`, `metrics()`, `probeDevice()`, `diagnostics(options)`, `selfTest(options)`.
- Speech: `speak(text, options)`, `streamStart(streamId)`, `streamChunk(streamId, text)`, `streamEnd(streamId)`, `stop()`.

The SDK connects to the existing same-origin Voice Fabric bridge using an origin-checked, per-client token and correlated request IDs. Use the canonical SDK and bridge; do not create an alternate iframe/message protocol.

## Identity, routing, and interruption

- Voice identity is independent of the reasoning model. Follow the current Creator-approved Voice Fabric registry and selection; do not hardcode a default speaker in this skill.
- Provider selection and fallback must be explicit and observable. Never silently claim that a requested cloned voice was used when another provider actually spoke.
- Preserve the one-mouth rule: only the active engine speaks at a time.
- Stop/mute/interruption must cancel pending speech and invalidate stale queued segments without falsely claiming that the caller's reasoning task was cancelled.
- Preserve clause order and discard stale queued speech after interruption.
- Do not substitute operating-system or browser/system speech for a governed LeeWay voice route unless the existing authority explicitly admits that provider for the requested mode.

## Online-first operating boundary

The Voice Fabric repository documents a public browser surface and a hosted bridge origin. Online development may inspect and test the published SDK and CI without connecting a physical device. A browser provider may still require model assets, browser capabilities, or an explicitly prepared engine; the presence of the SDK or a GitHub Pages site does not prove synthesis, audible output, live dictation, or full-duplex conversation.

Do not initiate device pairing, native-host installation, or physical-device tests during online-only development. Do not claim 24/7 speech or always-on listening merely from a static page, SDK method, route registry, or configuration flag.

## MCP and browser boundary

The current Agent Skills MCP server publishes visual, communications, game-development, and Device Bridge tool groups. Its inspected source does **not** establish a dedicated Voice Fabric MCP tool group. Therefore:

- Use the existing Voice Fabric browser SDK where the authorized web application provides its supported browser integration.
- Do not invent MCP tool names or REST routes for voice operations.
- Do not pass Voice Fabric secrets, bearer credentials, or private session tokens to page scripts or skill text.
- If an Agent Skills MCP voice adapter is added later, it must wrap the canonical Voice Fabric API and receive a reviewed schema, explicit credential-provider contract, interruption semantics, and negative authorization tests before publication.

## Required reporting

For each voice operation distinguish:
- SDK/bridge discovered;
- bridge connected;
- provider prepared;
- requested voice selected;
- speech request accepted;
- audio output actually observed;
- interruption/stop observed;
- independent verification and canonical receipt.

A successful `connect()` is not proof of speech. A successful `prepare()` is not proof of audible output. A route marked active is not proof of a live model or a human-audible Agent Lee conversation. Report missing gates honestly and fail closed.
