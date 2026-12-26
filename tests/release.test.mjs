import { test } from 'node:test';
import assert from 'node:assert/strict';
import { releasePlan } from '../scripts/release-plan.mjs';

const lock = version => ({ version, packages: { '': { version } } });

test('milestones include only the latest consolidated notes', () => {
  for (const v of ['2.0.0', '2.5.0', '3.0.0', '3.5.0', '4.0.0', '10.5.0']) {
    const log = '# Log\r\n## Unreleased\r\nLater\r\n## ' + v + '\r\n### Website updates\r\n- Ready\r\n## 1.0.0\r\nOld';
    assert.equal(releasePlan(v, lock(v), log, 'v' + v), '### Website updates\n- Ready\n');
  }
});

test('intermediate, malformed and prerelease versions cannot publish', () => {
  for (const v of ['2.1.0', '2.0.1', '2.5.1', '2.10.0', '3.1.0', '3.0.0-beta', '02.5.0']) {
    for (const tag of [undefined, 'v' + v])
      assert.throws(() => releasePlan(v, lock(v), '## ' + v + '\nReady', tag), /milestone/);
  }
});

test('release rejects mismatched tags, lockfile versions and missing, stale or duplicate notes', () => {
  const v = '2.5.0';
  const notes = '## 2.5.0\nReady';
  assert.equal(releasePlan(v, lock(v), notes), 'Ready\n');
  for (const tag of ['v2.0.0', '--single', '2.5.0'])
    assert.throws(() => releasePlan(v, lock(v), notes, tag), /tag/);
  for (const bad of [{ ...lock(v), version: '2.4.0' }, { ...lock('2.4.0'), version: v }])
    assert.throws(() => releasePlan(v, bad, notes), /lock/);
  for (const log of ['', '## 2.5.0\n\n## 2.0.0\nOld', '## 3.0.0\nLater\n' + notes, notes + '\n' + notes])
    assert.throws(() => releasePlan(v, lock(v), log), /notes/);
});
