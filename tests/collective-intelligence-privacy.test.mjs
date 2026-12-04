/* LEEWAY.LAYER15.COLLECTIVE_INTELLIGENCE.PRIVACY_GATE.V1
WHAT = Keep community skill review separate from customer-private knowledge, activation and durable learning. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = relative => readFileSync(new URL(relative, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const manifest = JSON.parse(read('../scripts/external-agent-skills.json'));
const sync = read('../scripts/sync-external-agent-skills.ps1');
const workflow = read('../.github/workflows/sync-external-agent-skills.yml');

test('collective candidate admits public source only and cannot activate or teach itself', () => {
  assert.deepEqual(manifest.collectiveIntelligenceAdmission, {
    candidateClass: 'PUBLIC_COMMUNITY_SKILL_SOURCE_ONLY',
    customerPrivateKnowledgeAllowed: false,
    creatorApprovalRequired: true,
    runtimeActivationAllowed: false,
    learningLedgerAdmissionAllowed: false
  });
  for (const source of manifest.sources) assert.equal(source.dataClassification, 'PUBLIC_SOURCE_ONLY', source.id);
});

test('synchronizer denies private classification and namespace escape before copying', () => {
  assert.match(sync, /community source is not classified PUBLIC_SOURCE_ONLY/);
  assert.match(sync, /destination escaped its isolated external skill namespace/);
  assert.match(sync, /source path must remain repository-relative/);
  assert.match(sync, /collective intelligence admission must remain public-source-only/);
});

test('review workflow has no runtime, Continuum or Learning Ledger promotion step', () => {
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /contents: read/);
  assert.doesNotMatch(workflow, /git push|git commit|continuum|learning.ledger|runtime.activation/i);
});
