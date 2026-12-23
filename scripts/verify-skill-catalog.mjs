/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.AGENT_SKILLS.CATALOG
TAG: TOOL.AGENT_SKILLS.CATALOG.VERIFICATION.V1
5WH:
WHAT = Compare the tracked skill documents with the checked-out Git revision.
WHY = Detect missing or changed catalog documents before release.
WHO = LeeWay Agent Skills maintainers.
WHERE = scripts/verify-skill-catalog.mjs
WHEN = 2026-12-23
HOW = Compare normalized Git blob hashes and report an ordered SHA-256 digest.
LICENSE: MIT
*/
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
const hash = (algorithm, bytes) => createHash(algorithm).update(bytes).digest('hex');
const records = git(['ls-tree', '-rz', 'HEAD', '--', 'skills'])
  .split('\0').filter(Boolean).flatMap(record => {
    const match = /^\d+ blob ([a-f0-9]+)\t(.+)$/.exec(record);
    return match && match[2].endsWith('/SKILL.md') ? [{ blob: match[1], path: match[2] }] : [];
  }).sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

if (!records.length) throw new Error('No tracked skill documents found');
const manifest = createHash('sha256');
let failures = 0;
for (const { path, blob } of records) {
  try {
    const bytes = Buffer.from(readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n'));
    const actual = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
    if (actual !== blob) throw new Error('Git blob mismatch');
    manifest.update(path + '\0' + hash('sha256', bytes) + '\n');
  } catch (error) {
    failures++;
    console.error(path + ': ' + error.message);
  }
}
console.log(JSON.stringify({
  revision: git(['rev-parse', 'HEAD']).trim(),
  trackedDocuments: records.length,
  matchedDocuments: records.length - failures,
  manifestSha256: failures ? null : manifest.digest('hex'),
}, null, 2));
if (failures) process.exitCode = 1;
