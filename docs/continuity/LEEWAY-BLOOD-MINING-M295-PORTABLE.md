# LeeWay Blood mining — portable M295 checkpoint

Recorded 2027-01-02 UTC. This is a sanitized cross-client continuity note. Private source, raw evidence, host bindings, credentials, payout details, and machine-local paths remain outside this public repository.

## Mission and accepted history

The ongoing mission is LeeWay's Blood computational architecture and Bitcoin solo-mining qualification. Preserve prior checkpoints and their evidence boundaries.

- **V274** remains a completed operator-qualification checkpoint in the preserved project record. It reports 69/69 native operator assertions and 18/18 Formula regression comparisons. Its production authorization was false, and its authenticated Governor binding was not established.
- **M294** remains the latest mining checkpoint. Its preserved report records successful Blood worker qualification and Core proposal validation. The admission phase stopped at `APPROVED_GOVERNOR_ADAPTER_NOT_CONFIGURED`, and live work stopped at `AUTHENTICATED_ADMISSION_REQUIRED`. The recorded live hash count is zero, and no accepted block or BTC was recorded.
- **M295** confirms that the locally pinned host-read and desktop-command bindings do not implement LCE mining admission or governed dispatch. Their presence and matching hashes do not establish an execution grant.

These are preserved project-record claims. This public note does not re-run the worker, query Bitcoin Core, or independently verify runtime execution.

## Portability contract

LeeWay source, skills, mission state, and continuation procedures must remain path-, operating-system-, device-, and model-agnostic.

Use repository identities, immutable revisions, artifact hashes, logical capability IDs, and explicit deployment bindings. A drive letter, home directory, computer name, or model provider is never LeeWay identity. Deployment-specific paths and endpoints may exist only inside an authorized host adapter. Credentials stay in that host's approved secret store.

GitHub can carry versioned source and sanitized continuity. An online checkpoint does not prove that a runtime is reachable or running. A client must observe the real persistent work item and its runtime state before claiming continuing execution. Do not put credentials, host-binding files, wallet details, or raw private logs in this public repository.

## Current gate

The source-level candidate in Runtime Fabric PR #218 remains open and unmerged. Its HTTP provider factory has an unresolved dependency-injection review finding. It does not receive the actual protected `runtimeAuthority` that implements `admitBatch` and `dispatch`.

The exact owner-controlled LCE authority and host composition remain unavailable to this execution context. No local read-only binding supplies those methods. Payout ownership is also unverified in the preserved M294 record.

## Next executable action

The Runtime owner must expose the real host composition through its approved authenticated integration. Read back the host identity, source revision, authority identity, and grant scope without exposing credentials. The grant must bind the preserved work item, resource limits, expiry, and cancellation path.

Then make the smallest source change on an isolated clean branch, run the owning integration tests, and verify the actual authorized host response. Keep live mining blocked until authenticated admission and payout ownership are both established.

## Online continuation boundary

This file is public and can be read by ChatGPT or Gemini clients with web access. Runtime Fabric source and engineering evidence remain in the private repository and require the reader's separately authorized GitHub connection. This note grants no private-repository access, host access, credentials, or mining authority.

Status vocabulary remains separate:

- `CONTRACT_PORTABLE` — the source and operating contract use portable identities and logical capabilities.
- `ADAPTER_IMPLEMENTED` — a real host can reach and authenticate to the intended runtime API.
- `PLATFORM_TESTED` — that host has completed a real bounded work item and preserved inspectable evidence.
- `PERSISTENT_EXECUTION_VERIFIED` — a real work item advanced in runtime state and met its separate verification and receipt gates.

Current evidence supports the portable contract direction. Adapter implementation and platform testing for authenticated LCE mining remain unestablished.
