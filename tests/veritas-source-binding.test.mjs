import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = fs.readFileSync(path.join(root, 'skills', 'leeway-veritas', 'SKILL.md'), 'utf8');
const binding = JSON.parse(fs.readFileSync(
  path.join(root, 'skills', 'leeway-veritas', 'references', 'canonical-source-binding-v1.json'),
  'utf8'
));

test('Veritas source retrieval uses the exact canonical private repository', () => {
  assert.equal(binding.schema, 'leeway.veritas.canonical-source-binding.v1');
  assert.deepEqual(binding.repository, {
    owner: '4citeB4U',
    name: 'LEEWAY-VERITAS',
    fullName: '4citeB4U/LEEWAY-VERITAS',
    url: 'https://github.com/4citeB4U/LEEWAY-VERITAS',
    defaultBranch: 'main',
    visibility: 'private'
  });
  assert.equal(binding.retrieval.requireAuthenticatedExactLookup, true);
  assert.equal(binding.retrieval.requireDefaultBranchCommitReadback, true);
  assert.equal(binding.retrieval.requireRequestedBlobReadback, true);
  assert.match(skill, /4citeB4U\/LEEWAY-VERITAS/);
  assert.match(skill, /references\/canonical-source-binding-v1\.json/);
});

test('wrong-name 404 cannot become a source-absence or global block claim', () => {
  assert.deepEqual(binding.invalidAliases, ['LeeWay-Independent-Veritas']);
  assert.equal(binding.retrieval.wrongAlias404MeansSourceAbsent, false);
  assert.match(skill, /LeeWay-Independent-Veritas/);
  assert.match(skill, /must never be[\s\S]*SOURCE_ABSENT/);
  assert.match(binding.claimBoundary, /source access only/);
  assert.doesNotMatch(binding.repository.fullName, /Independent-Veritas/);
});
