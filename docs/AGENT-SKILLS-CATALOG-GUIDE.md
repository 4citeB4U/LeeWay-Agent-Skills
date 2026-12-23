<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.CATALOG
TAG: DOC.AGENT_SKILLS.CATALOG.GUIDE.V1
5WH:
WHAT = Explain how to browse and verify the versioned Agent Skills catalog.
WHY = Help developers identify the exact document and source revision they use.
WHO = LeeWay Agent Skills maintainers.
WHERE = docs/AGENT-SKILLS-CATALOG-GUIDE.md
WHEN = 2026-12-23
HOW = Use repository-relative paths and the catalog verification command.
LICENSE: MIT
-->

# Agent Skills catalog guide

The catalog lives in `skills/`. Each `SKILL.md` is one document. Some documents are nested within a category, so retain the full repository-relative path when referring to a skill.

## Browse the source

Open the repository at the desired revision and search under `skills/` for `SKILL.md`. The front matter supplies the skill name and description where available. Use the full path to distinguish documents with similar names.

The root `AGENTS.md` and `MEMORY.md` describe the repository's operating guidance. The bootstrap policy is in `config/mandatory-skill-bootstrap.v1.json`.

## Verify a checkout

From the repository root, run the following command with Node.js and Git available.

```sh
node scripts/verify-skill-catalog.mjs
```

The command compares the tracked skill documents with the current Git revision and reports their count and a SHA-256 digest of the ordered path and document hashes. It exits with a failure if a tracked document is missing or differs. Windows line endings are normalized to match the repository's LF text.

## Read through MCP

The standalone server exposes `list_leeway_skills` with `offset` and `limit` arguments. Advance the offset by the number of entries returned until a page is empty. Use a skill name or folder slug with `read_leeway_skill`. Retain the returned path when checking which document was selected. The list limit is at most 200 entries.

The `search_leeway_skills` tool accepts a query and an optional limit. Search results are a selection, so use pagination when checking the complete catalog.

## Updates and recovery

Record the source commit and catalog digest before changing a document. After an update, run the catalog check against the intended commit and review the diff. To investigate a mismatch, inspect the reported path and compare it with the file at that commit. Preserve local edits before switching revisions.

For a reproducible source recovery, check out the recorded commit in a separate worktree and rerun the command there. Hosted deployment and independent review have separate acceptance gates recorded in mission issue 75.
