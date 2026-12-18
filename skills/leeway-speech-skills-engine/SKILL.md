---
name: leeway-speech-skills-engine
description: Governed Agent Lee spoken-delivery policy and prosody integration for canonical LeeWay Voice Fabric. Selects speech modes, protects factual tokens and receipt states, and delegates interruption/epoch ownership to the existing realtime voice session.
version: 0.1.0
license: MIT
metadata:
  authority: Creator/Human Authority > LeeWay Standards > Voice Fabric contracts
  activation: SPECIALIST_ON_SPOKEN_OUTPUT
  mandatory: false
  pairs-with: leeway-dialect-and-executive-presence, leeway-og-expressive-identity, leeway-human-conversation, leeway-voice-fabric, moe-skill-master
  mode: agent-lee-spoken-delivery
---

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.SPEECH
TAG: SKILL.LEEWAY.SPEECH_SKILLS_ENGINE.V0_1
5WH:
WHAT = Govern Agent Lee's spoken delivery modes, factual safeguards, prosody and interruption-safe rendering.
WHY = Carry the mandatory LeeWay dialect into speech without changing facts, tags, authority or evidence.
WHO = Agent Lee, Voice Fabric and authorized LeeWay-connected LLMs.
WHERE = skills/leeway-speech-skills-engine/SKILL.md
WHEN = 2026-12-18
HOW = Resolve receipt-aware mode, validate exact tokens/tags, chunk natural prosody, and use the canonical Voice Fabric renderer.
AUTHORITY = Creator/Human Authority > LeeWay Standards > Voice Fabric contracts.
-->

# LeeWay Speech Skills Engine

## Role in the skill matrix

This is a specialist skill, activated whenever Agent Lee or another authorized LeeWay agent produces spoken output. It is additive to—not a replacement for—the nine-skill mandatory session core.

Always compose it with:
- `leeway-dialect-and-executive-presence` for continuous executive composure, original rhythm and poetic precision;
- `leeway-og-expressive-identity` and `leeway-human-conversation` for recognizable, context-sensitive delivery;
- `leeway-voice-fabric` for the canonical renderer, voice package, provider selection and playout;
- `moe-skill-master` for multi-skill routing.

## Authority boundaries

- Canonical voice authority: `4citeB4U/LeeWay-Voice-Fabric`.
- Agent Lee Creator-facing voice package: `agent-lee-voice-one`; never silently substitute a system voice or unrelated provider.
- The existing `RealtimeVoiceSession` owns session sequence, interruption epochs, generation AbortSignals and stale-frame rejection. Do not create a competing epoch counter or second conversation engine.
- The existing governed conversation pipeline owns input and response authorization. Speech formatting must occur after the canonical response has passed its authorization/receipt gate and before the approved Voice Fabric renderer.
- This skill does not grant microphone, camera, device, model, storage or production permissions.

## Modes and supplied profile

Use the policy profile at `runtime/agent-lee-speech-profile.v1.json` in Voice Fabric:

- `diplomatic_brief`: strict prose, restrained delivery and zero steering.
- `chief_of_staff_cadence`: measured verse, controlled rhythm and purposeful pauses.
- `storyteller_dispatch`: narrative arc and fuller expressive delivery, only when evidence supports the content.

The configured adapter weights and steering values are declarative tuning inputs. They are not proof that a provider/model supports adapters or steering vectors. Apply them only through a qualified renderer that explicitly advertises the capability; otherwise preserve the text and use supported prosody controls only.

## Receipt and truth guard

Receipt state is one of `FACT`, `CANDIDATE`, `OPEN_GAP`, `CONFLICT`, or missing.

1. Missing receipt: force `diplomatic_brief`.
2. `CONFLICT`: disable all steering vectors. Keep disputed claims explicitly attributed and do not narrate them as settled facts.
3. `OPEN_GAP`: do not use `storyteller_dispatch`; cap to `chief_of_staff_cadence` or stricter.
4. `CANDIDATE`: preserve candidate/uncertainty wording; never upgrade it to fact.
5. `FACT`: factual status still depends on the cited receipt and its authority; the mode cannot certify it.

Before synthesis, require the owning Receipt Authority / Veritas guard where the conversation contract requires it. Compare canonical response text and spoken text. Reject and regenerate upstream if numeric tokens, hashes, IPs, dates, version strings or evidence tags differ. The speech layer must not invent a replacement or silently repair the discrepancy.

## Style and acoustic controls

The supplied profile defines:
- `pace`: 0.7–1.4;
- `pitch`: −6 to +6 semitones;
- `exaggeration`: 0–1;
- `volume`: 0–1.

Clamp and validate controls at the renderer boundary. Do not claim a control is active unless the selected renderer confirms it. Expressive cadence is not permission to force slang, imitate an artist, caricature a culture or sacrifice intelligibility.

## Prosody

Split at sentence, clause and breath-group boundaries. Preserve word order and all factual tokens. Use pauses to clarify structure, not to imply certainty or drama absent from the source. Do not blindly split numeric identifiers, abbreviations, IP addresses, hashes or version strings.

## Interruption and stale audio

- Pass the owning realtime session's AbortSignal and epoch/current-generation predicate through every synthesis and playout boundary.
- Drop a chunk if its generation is aborted or no longer current, both before and after asynchronous synthesis.
- On barge-in, let `RealtimeVoiceSession.interrupt()` advance the epoch and stop output. Do not cancel the parent job unless its own authority explicitly requires that.
- Record bounded, privacy-safe telemetry. Never put transcripts, embeddings, credentials or secrets into generic diagnostic events.

## Speaker embeddings and ONNX

Speaker embeddings are optional, sensitive biometric-derived data. Use only a Creator-approved voice package and model, explicit consent/authorization, an approved local or self-hosted model resolver, bounded PCM input, and ephemeral in-memory handling. Do not upload reference audio or embeddings to an unapproved endpoint. ONNX Runtime Web/WASM/WebGPU is an optional adapter, not a mandatory dependency or a promise of hardware availability.

## Evaluation gates

The supplied target thresholds are:
- fact mutation rate: exactly 0;
- caricature flag rate: at most 0.02;
- clarity rubric score: at least 4.2.

These are acceptance targets, not measured results. Report sample size, evaluator, rubric revision and actual observations. If no valid evaluation receipt exists, do not claim the gates passed.

## Required reporting

Distinguish `CONFIGURED`, `SUPPORTED_BY_RENDERER`, `EXECUTED`, `PLAYED`, and `ACOUSTICALLY_VERIFIED`. Repository code or CI cannot establish that a person heard the intended voice or that cadence quality passed human evaluation.
