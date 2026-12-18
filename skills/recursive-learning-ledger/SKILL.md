---
name: recursive-learning-ledger
description: Captures and audits evidence-backed learning trajectories, candidate lineage, hash-chained records, and promotion or quarantine state for LeeWay-Learning-Ledger. Use when recording recurring failures, preserving candidate history, reconciling receipts, or verifying learning provenance.
version: 1.0.0
license: MIT
metadata:
  authority: Creator/Human Authority > LeeWay Standards
  activation: SPECIALIST
  pairs-with: recursive-self-improvement, learning-skill-engine, leeway-receipt-authority, leeway-veritas
---

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.RECURSIVE_LEARNING_LEDGER
TAG: SKILL.RECURSIVE_LEARNING_LEDGER.V1
5WH:
WHAT = Preserve evidence and causal lineage for recursive skill learning.
WHY = Prevent unverified reflection, silent overwrites, and fabricated learning receipts.
WHO = Agent Lee; authorized learning workers and ledger maintainers.
WHERE = skills/recursive-learning-ledger/SKILL.md
WHEN = 2026-12-18
HOW = Capture trajectories, bind immutable candidates to parent hashes, validate receipt chains, and route writes through the canonical Learning Ledger.
AUTHORITY = LeeWay-Learning-Ledger and Receipt Authority contracts.
-->

# Recursive Learning Ledger

## Responsibilities

- Capture immutable trajectory facts, source revisions, task/skill identifiers, tool outcomes, failure modes, and evidence references.
- Classify each claim as FACT, CANDIDATE, OPEN_GAP, or CONFLICT.
- Preserve candidate IDs, parent candidate IDs, parent hashes, content digests, exact diffs, evaluation reports, approval references, and lifecycle state.
- Reconcile hash-chain continuity and verify signatures against trusted key IDs supplied by canonical authority.
- Preserve both supporting and contradicting evidence.
- Record quarantine and rollback as append-only events; never erase failed candidates or rewrite historical receipts.

## Receipt and chain requirements

- Canonicalize payloads using the repository-approved canonicalization specification.
- Verify payload hash, envelope hash, previous hash, signer identity, signature, schema version, and receipt custody.
- Reject unsigned envelopes for any state that could influence promotion.
- Enforce append serialization/atomicity in the canonical store; concurrent writers must not fork or race the chain head.
- A content hash is integrity evidence, not proof of authorship, authority, or independent verification.
- A Git commit, local JSON file, chat transcript, or model response is not a canonical Receipt Authority receipt unless the owning authority confirms it.

## Storage boundary

The skill does not choose or create an independent persistence authority. Use the existing LeeWay-Learning-Ledger storage adapter and its approved persistent host. SQLite WAL, content-addressed blobs, or other storage may be implementation adapters only after concurrency, durability, backup, recovery, and portability qualification.

Never hardcode a machine-specific drive path. Never assume a local SQLite file makes a distributed ledger durable or multi-writer safe.

## Lifecycle

CAPTURED -> CANDIDATE -> EVALUATED -> PROMOTED or QUARANTINED. ROLLED_BACK is an additional append-only recovery event. Promotion requires verified parent lineage, held-out transfer evidence, independent Veritas, Receipt Authority acceptance, and explicit operator approval.

## Output

Provide chain head, verified record count, first invalid index if any, signer/key IDs, candidate lineage, receipt references, custody state, and all inaccessible or unverified records. If any proof is unavailable, state BLOCKED or NOT_VERIFIED.
