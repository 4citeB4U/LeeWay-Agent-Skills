---
name: spatial-gpu-math-master
description: Solves advanced linear algebra, quaternions, geodesy, projections, and numerical stability for GPU compute, WebGPU shaders, CesiumJS, and Three.js.
---

<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.SPATIAL_GPU_MATH
TAG: SKILL.SPATIAL.GPU.MATH.MASTER
5WH:
WHAT = Provide specialist mathematical guidance for spatial transforms, geometry, numerical stability, and GPU-oriented kernels.
WHY = Make precision-sensitive spatial computation reusable without promoting it to the always-on mandatory skill core.
WHO = LeeWay Agent Skills contributors under Creator/Human Authority and LeeWay Standards.
WHERE = skills/spatial-gpu-math-master/SKILL.md
WHEN = 2026-12-18 integration reconciliation.
HOW = Apply explicit coordinate conventions, precision checks, edge-case validation, and evidence-based performance claims.
AUTHORITY = LeeWay Standards; Golden Formula remains the canonical mathematical authority.
LICENSE = MIT; inherited from the repository LICENSE.
-->

# spatial-gpu-math-master

Execute precision-safe spatial, geometric and GPU mathematics. Foundational availability is mandatory; focal execution is conditional on relevance and authorization.

## When to Use

CesiumJS WGS84/ECEF/ENU, Three.js transforms, WebGPU/WGSL, Metal or C-ABI kernels, reductions, tiled matrix multiplication, quantization, subgroup math, jitter and numerical stability.

## Steps

1. Lock units, handedness, axes, matrix storage and precision.
2. State transform chain (Geodetic -> ECEF -> ENU -> Camera -> Clip).
3. Derive rotations, normalized Hamilton quaternions, tangent frames and projections.
4. Use relative-to-center offsets at planetary scale, check determinant, orthogonality and conditioning, flag f32 precision cliffs.
5. Verify round trips, unit norms, poles, antimeridian, zero vectors and NaN/Inf guards.
6. Deliver implementation-ready equations or kernels with complexity and FACT versus CANDIDATE assumptions.

## Gotchas

Never put planetary ECEF directly into f32 buffers without appropriate origin subtraction or precision encoding. Verify quaternion inverse/conjugation and Euler conventions. Unmeasured speedups remain CANDIDATE. This skill does not authorize physical GPU use or replace Golden Formula.
