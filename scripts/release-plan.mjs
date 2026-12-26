export function releasePlan(version, lock, changelog, tag = 'v' + version) {
  if (!/^(0|[1-9]\d*)\.[05]\.0$/.test(version))
    throw new Error('Expected a release milestone (X.0.0 or X.5.0)');
  if (tag !== 'v' + version) throw new Error('Expected release tag v' + version);
  if (lock.version !== version || lock.packages?.['']?.version !== version)
    throw new Error('Synchronize package-lock.json with package.json');

  const entries = changelog.replaceAll('\r\n', '\n').split(/^## /m).slice(1);
  if (entries[0]?.startsWith('Unreleased\n')) entries.shift();
  const matching = entries.filter(entry => entry.split('\n', 1)[0] === version);
  const notes = matching[0]?.slice(version.length).trim();
  if (matching.length !== 1 || matching[0] !== entries[0] || !notes)
    throw new Error('Add unique, nonempty notes for ' + version + ' first below Unreleased');
  return notes + '\n';
}
