---
name: learning-skill-engine
description: Builds and evaluates versioned LeeWay skill candidates from verified trajectories. Governs candidate synthesis, invariant checks, held-out transfer, statistical regression gates, human approval, promotion, quarantine, and rollback.
version: 1.0.0
license: MIT
metadata:
  authority: Creator/Human Authority > LeeWay Standards
  activation: SPECIALIST
  pairs-with: recursive-self-improvement, recursive-learning-ledger, leeway-skill-lifecycle-governance
---

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.LEARNING_SKILL_ENGINE
TAG: SKILL.LEARNING_SKILL_ENGINE.V1
5WH:
WHAT = Evaluate and govern candidate skill creation and lifecycle transitions.
WHY = Ensure learned capabilities transfer safely and do not regress protected behavior.
WHO = Agent Lee; authorized learning workers; skill maintainers.
WHERE = skills/learning-skill-engine/SKILL.md
WHEN = 2026-12-18
HOW = Version candidates, compare parent hashes, run deterministic and held-out tests, and submit evidence to canonical promotion authorities.
AUTHORITY = LeeWay Skill Lifecycle Governance, Learning Ledger, Receipt Authority, and Veritas.
-->

# Learning Skill Engine

## Candidate construction

1. Start from a verified parent skill and record its immutable content hash.
2. Create a new candidate ID and archive branch/object; never edit the active candidate in place.
3. Record the exact diff, rationale, invariants, affected skills/tools, and rollback target.
4. Reject candidates with missing parent provenance or changes to frozen governance components.

## Evaluation gates

- Run targeted regression tests against the failure class that motivated the change.
- Run held-out transfer tasks that were not used to synthesize the candidate.
- Verify all protected facts, dates, numbers, hashes, authority identifiers, and safety boundaries remain unchanged.
- Measure pass rates with sample counts and a predeclared statistical method; report confidence bounds, not just point estimates.
- Measure latency and cost regressions against a versioned baseline.
- Run static policy and dependency checks; regex-only checks are not a substitute for AST or semantic review.
- Require an independent verifier to evaluate the candidate without relying solely on the synthesizing model's report.

Default thresholds are policy inputs owned by the canonical evaluator. This skill must not silently invent or relax them.

## Promotion

Promotion requires all of the following:
- Valid parent hash and intact candidate lineage.
- Passing target and held-out transfer suites.
- Zero unauthorized invariant mutation.
- No prohibited safety or governance change.
- Independent Veritas PRE/POST evidence.
- Canonical Receipt Authority receipt and readback.
- Explicit Creator/operator approval for side-effecting changes.
- Atomic active-pointer transition and a verified rollback target.

If any requirement fails or is unavailable, retain the candidate as CANDIDATE, OPEN_GAP, or QUARANTINED. Never mark it PROMOTED.

## Scheduler and workers

Adaptive scheduling (UCB1, Thompson sampling, or another approved strategy) may prioritize weak skill vectors only when observations, scheduler state, leases, and deterministic tie-breaking are persisted by an approved service. An in-memory scheduler is not session-independent. Multi-worker execution requires expiring leases, fencing tokens, idempotency, conflict detection, and serialized ledger appends.

A daemon is not autonomous merely because a loop exists in source. Persistent hosting, restart recovery, authorization, telemetry, and independent operational evidence are required.

## Implementation guardrails

Reference architecture proposals are not production implementations. Before adopting an engine implementation, verify:
- mandatory Ed25519 signatures; no unsigned fallback for promotable records;
- canonical JSON per the approved standard;
- transactional append and active-pointer changes;
- chain verification before append and promotion;
- multi-parent lineage semantics if DAGs are used;
- secure key custody outside agent-controlled mutable storage;
- crash recovery, backup/restore, and multi-process concurrency tests;
- deterministic sandboxing and bounded resource consumption;
- no machine-specific paths or reliance on a personal device;
- canonical Veritas and Receipt Authority integration.

## Output

Return candidate ID, parent ID/hash, exact diff, tests and sample sizes, statistical results, invariant checks, latency/cost deltas, Veritas and receipt references, approval state, lifecycle decision, and rollback evidence.
