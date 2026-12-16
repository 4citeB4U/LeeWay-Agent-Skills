---
name: leeway-device-state-workflow
description: Plan governed device workflows using LeeWay Device Bridge state observations and scoped admission. Use for device telemetry, automation planning, and capability routing.
---

# LeeWay device state and workflow

1. Load the active LeeWay memory contract and applicable project instructions. Recover the current checkpoint and authority evidence.
2. Discover the Device Bridge contract and the actual paired runtime. Treat capability discovery as reference only.
3. Validate observation source, device identity, sequence and timestamp. Reject stale or out-of-order observations.
4. Build bounded declarative proposals against the observed snapshot. Preserve the source sequence.
5. Route each proposal through the existing Device Operator and trusted host admission. Resolve principal, lease, tenant, target, capability tier and consent independently of request data.
6. Use existing Formula, Veritas, receipt and platform authority providers. Stop execution when a required provider is missing. Never label a proposal or local test as verified execution.
7. Apply INVESTIGATE → DIAGNOSE → PLAN → IMPLEMENT → TEST → VALIDATE → REPAIR → RETEST → VERIFY → EVIDENCE → CHECKPOINT → CONTINUE.
8. Record actual outcomes and the next gate in the canonical project record. Keep physical safety controls and emergency stops independent of model planning.

The reference implementation is the Device Bridge operator modules state-workflow.mjs and scoped-admission.mjs. These modules do not grant authority or provide physical transport. Discover their deployment binding before use.

## Deterministic execution

The Device Bridge operator/read-workflow.mjs runner accepts a trusted host Bridge instance, authenticated context provider and receipt readback provider. It executes only the allowlisted read capabilities through Bridge.call. No model is required. A missing receipt readback stops subsequent steps. The host must supply the existing C3 and platform authority bindings. This runner does not establish independent Veritas or physical safety qualification.

The operator-controlled CLI is scripts/run-device-read-workflow.mjs. It requires a trusted host module exporting createWorkflowHost(). Never substitute request-supplied credentials, admission decisions or receipt records. Local adapter observations remain distinct from governed runtime acceptance.
