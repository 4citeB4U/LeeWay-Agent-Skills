---
name: recursive-self-improvement
description: Mandatory LeeWay recursive self-improvement capability. Converts verified task trajectories and recurring failures into bounded skill candidates, evaluates transfer and regressions, and routes approved learning through Receipt Authority, Independent Veritas, and Learning Ledger. Use for adaptive skill-matrix routing, curriculum generation, capability transfer, and governed self-improvement.
version: 1.0.0
license: MIT
metadata:
  authority: Creator/Human Authority > LeeWay Standards
  activation: CORE_ALWAYS_ON
  mandatory: true
  pairs-with: moe-skill-master, leeway-skill-orchestrator, recursive-learning-ledger, learning-skill-engine
---

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.RECURSIVE_SELF_IMPROVEMENT
TAG: SKILL.RECURSIVE_SELF_IMPROVEMENT.V1
5WH:
WHAT = Govern recursive learning and bounded self-improvement across LeeWay skills and agents.
WHY = Convert verified experience into transferable capabilities without ungoverned self-modification.
WHO = Creator/Human Authority; Agent Lee; Machine Consciousness; authorized external LLMs.
WHERE = skills/recursive-self-improvement/SKILL.md
WHEN = 2026-12-18
HOW = Capture evidence, diagnose recurring gaps, create archived candidates, evaluate transfer, verify independently, obtain approval, and append canonical learning records.
AUTHORITY = Creator/Human Authority > LeeWay Standards > owning governance authorities.
-->

# Recursive Self-Improvement

## Mission

Continuously improve the LeeWay capability matrix by learning from verified work. This skill coordinates learning; it does not replace the Learning Ledger, Receipt Authority, Independent Veritas, Root of Trust, Runtime Fabric, Formula, or human authority.

## Operating model

1. **Capture:** Preserve task intent, source revisions, skill weave, tool calls, outcome, failures, latency/cost where available, and evidence references. Classify claims as FACT, CANDIDATE, OPEN_GAP, or CONFLICT.
2. **Diagnose:** Cluster recurring failures into capability gaps. Distinguish missing knowledge, missing skill, poor routing, unavailable tool, authorization failure, and execution defect.
3. **Propose:** Create a new immutable candidate with a unique candidate ID, parent candidate(s), parent content hash, exact diff, invariants, and rollback target. Never overwrite the active skill in place.
4. **Evaluate:** Run the original failure slice and held-out transfer tasks, plus safety, invariant, regression, latency, and cost checks. Record sample sizes and confidence bounds; a single successful example is not proof of mastery.
5. **Verify:** Require independent Veritas evidence and canonical Receipt Authority acceptance. A self-reported score, locally fabricated receipt, or model-generated attestation is not independent proof.
6. **Approve:** Side-effecting harness, routing-policy, authority, or active-skill changes require explicit Creator/operator approval under the owning governance contract.
7. **Promote:** Only the authorized Learning Ledger promotion path may change the active pointer. Promotion must reference its verified receipt, approval, parent hash, and evaluation evidence.
8. **Monitor and recover:** Observe post-promotion behavior. On regression, preserve the failed candidate and evidence, quarantine it through the authorized ledger, and restore the last verified parent through the approved rollback path.
9. **Transfer:** Reuse a learned capability across Agent Lee, Machine Consciousness, and external LLMs only after provenance-preserving held-out transfer qualification. Do not infer transfer from similar task wording.
10. **Continue:** Feed verified results back into the skill matrix and choose the next unresolved capability gap.

## Constitutional invariants — never self-modifiable

- LeeWay Standards, Creator authority, Root of Trust, authentication and authorization policy.
- Formula invariants and protected execution admission.
- Receipt Authority schemas, signing custody, and canonical receipt verification.
- Independent Veritas policies, verifier identities, and acceptance thresholds.
- Tenant isolation, privacy boundaries, revocation, and security controls.
- Immutable historical evidence and source provenance.

Candidates touching these boundaries are rejected or quarantined; they cannot self-approve an exception.

## Skill-matrix behavior

- Compose with MoE Skill Master and LeeWay Skill Orchestrator.
- Keep all eligible skills discoverable; activate only the relevant focal skill set.
- Use Recursive Learning Ledger for evidence and lineage.
- Use Learning Skill Engine for candidate lifecycle and evaluation.
- Use domain-specific specialists for implementation and held-out tests.
- Use Veritas and Receipt Authority as independent gates.
- Write accepted learning to LeeWay-Learning-Ledger; never treat chat memory or a Git commit as the canonical learning receipt.

## Fail-closed states

Use explicit states: CAPTURED, CANDIDATE, EVALUATED, PROMOTED, QUARANTINED, ROLLED_BACK, BLOCKED, and NOT_EXECUTED. Missing authority, evidence, signatures, parent hashes, independent verification, or operator approval prevents promotion.

## Required output

Return: mission ID; evidence references; capability gap; candidate ID and parent hash; exact diff; failure-slice and held-out results; invariant mutation rate; regression/cost/latency measurements; Veritas reference; Receipt Authority reference; operator approval; lifecycle state; rollback target; and unresolved gaps.

## Prohibited claims

Do not claim the agent rewrote itself, learned permanently, promoted a skill, wrote a canonical receipt, passed Veritas, or achieved autonomous operation unless the owning systems returned independently verifiable evidence.
