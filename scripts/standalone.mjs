import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const { version } = JSON.parse(await readFile('package.json', 'utf8'));
const tag = `v${version}`;
if (!/^v\d+\.\d+\.\d+$/.test(tag) || (process.argv[2] && process.argv[2] !== tag)) {
  throw new Error(`Expected stable release tag ${tag}`);
}
const changelog = await readFile('CHANGELOG.md', 'utf8');
const entries = changelog.split(/^## /m).filter(section => section.split(/\r?\n/, 1)[0] === version);
const notes = entries[0]?.slice(version.length).trim();
if (entries.length !== 1 || !notes) throw new Error(`Add one nonempty CHANGELOG.md entry for ${version}`);

// Build the normal React entry as a classic script, without Pages or PWA resources.
const [{ output }] = await build({
  configFile: false,
  define: { 'process.env.NODE_ENV': '"production"' },
  publicDir: false,
  plugins: [react()],
  build: {
    write: false,
    lib: { entry: 'src/main.tsx', formats: ['iife'], name: 'EarnIncome' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const script = output.find(item => item.type === 'chunk' && item.isEntry);
const style = output.find(item => item.type === 'asset' && item.fileName.endsWith('.css'));
if (!script || !style || output.length !== 2) throw new Error('Expected one script and one stylesheet');
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PF2e Earn Income Generator ${tag}</title>
<style>${String(style.source).replace(/<\/style/gi, '<\\/style')}</style>
</head>
<body>
<div id="root"></div>
<script>${script.code.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>
`;
const path = `releases/pf2e-earn-income-${tag}.html`;
await mkdir('releases', { recursive: true });
await writeFile(path, html);
await writeFile(`releases/${tag}.md`, notes + '\n');
console.log(path);
