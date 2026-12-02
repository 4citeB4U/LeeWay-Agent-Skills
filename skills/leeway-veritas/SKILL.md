---

name: leeway-veritas

description: Independent LeeWay verification authority that defines pre-gate, post-gate, acceptance-test, negative-test, recovery-test, and evidence-state requirements without treating model output or execution claims as proof.

license: MIT

metadata:

  authority: Creator/Human Authority > LeeWay Standards > Root of Trust

  mode: verification-authority

  stage: pre-execution-and-post-execution

---

## Memory contract binding

Before applying this skill, load the active root `MEMORY.md`
(`LEEWAY.MEMORY.AUTHORITY`, version `1.0.0`) and the applicable root
`AGENTS.md`. `MEMORY.md` is normative; this skill is subordinate guidance. Use
the exact 12-stage sequence:

`INVESTIGATE → DIAGNOSE → PLAN → IMPLEMENT → TEST → VALIDATE → REPAIR → RETEST → VERIFY → EVIDENCE → CHECKPOINT → CONTINUE`

If `MEMORY.md` is missing, altered, unapproved, or not tied to the current
session receipt, set `MEMORY_AUTHORITY = BLOCKED` and perform bounded diagnosis
only. This skill cannot create another LeeWay identity, Formula, Veritas,
Receipt Authority, or memory truth source.

# LeeWay Veritas

## Canonical source identity and retrieval

The canonical source repository is the private GitHub repository
`4citeB4U/LEEWAY-VERITAS`, defined in
`references/canonical-source-binding-v1.json`. Resolve Veritas source through
that exact owner/name binding and an authenticated GitHub adapter. Retrieve the
current default-branch commit and requested blob from GitHub; do not invent,
slugify, translate, or infer a repository name from the phrase "Independent
Veritas."

`LeeWay-Independent-Veritas` is an explicitly invalid alias. Its HTTP 404 means
only that the guessed alias is not the canonical repository. It must never be
promoted into `SOURCE_ABSENT`, `VERITAS_UNAVAILABLE`, or a global development
block. If authenticated retrieval of the exact canonical repository fails,
report the observed authentication, authorization, network, ref, or GitHub
error for that source-read boundary and continue independent authorized work.

Repository retrieval proves source access only. It does not prove that an
independent Veritas service is deployed, reachable, executed, root-enrolled,
or authorized to issue PRE/POST decisions.

## Law

Execution is not verification. A PASS requires inspectable evidence against an explicit acceptance criterion.

## Pre-gate

Verify authority, target identity, expected state, dependencies, mutation scope, rollback/recovery, and acceptance test before consequential execution.

## Post-gate

Measure actual post-state, compare to expected state, run required negative/sibling/recovery checks, classify VERIFIED / OBSERVED / INFERRED / PROPOSED / UNVERIFIED / FAILED / BLOCKED, and reject unsupported promotion.

## Composition

Consumes desired result/acceptance gate from Agent Operating Loop; receives focal execution evidence from Skill Orchestrator/Tool Gateway; hands verified evidence to Receipt Authority and Learning Ledger. Veritas must remain independent enough to fail an execution path.
