/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.DISTRIBUTION
TAG: LEEWAY.AGENT_SKILLS.EXTERNAL_REVIEW_GATE.TEST.V1
5WH:
WHAT = Verify external Agent Skills remain pinned review candidates until a human-reviewed repository change distributes them.
WHY = A mutable upstream branch or workflow run must not write community content directly into canonical main.
WHO = LeeWay Agent Skills maintainers and Creator-authorized outside contributors.
WHERE = tests/external-agent-skills-distribution.test.mjs.
WHEN = 2026-12-04.
HOW = Static negative assertions over the existing manifest, synchronizer and GitHub workflow.
LICENSE = MIT.
*/
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = relative => readFileSync(new URL(relative, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const manifest = JSON.parse(read('../scripts/external-agent-skills.json'));
const sync = read('../scripts/sync-external-agent-skills.ps1');
const workflow = read('../.github/workflows/sync-external-agent-skills.yml');

test('every declared external Agent Skill source is pinned to an immutable commit', () => {
  assert.ok(manifest.sources.length > 0);
  for (const source of manifest.sources) {
    assert.match(source.ref, /^[a-f0-9]{40}$/, source.id);
  }
  assert.match(sync, /immutable 40-character commit SHA/);
  assert.match(sync, /resolved source commit did not match pinned ref/);
  assert.match(sync, /config core\.longpaths true/);
  assert.match(sync, /sparse-checkout set --no-cone/);
});

test('synchronization produces a review artifact and cannot write canonical main', () => {
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /contents: read/);
  assert.match(workflow, /actions\/upload-artifact@v4/);
  assert.match(workflow, /external-agent-skills-review-candidate/);
  assert.doesNotMatch(workflow, /git push/);
  assert.doesNotMatch(workflow, /git commit/);
  assert.doesNotMatch(workflow, /contents: write/);
});
