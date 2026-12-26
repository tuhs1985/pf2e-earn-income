import { readFile, writeFile } from 'node:fs/promises';
import { releasePlan } from './release-plan.mjs';

const { version } = JSON.parse(await readFile('package.json', 'utf8'));
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
const notes = releasePlan(version, lock, await readFile('CHANGELOG.md', 'utf8'), process.argv[2]);

await import('./standalone.mjs');
const path = `releases/v${version}.md`;
await writeFile(path, notes);
console.log(path);
