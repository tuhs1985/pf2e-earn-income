# Output integrity verification, December 19, 2026

Base main f245e25 with existing AGENTS.md and HANDOFF.md edits preserved. Inline review.

- Before fixes, npm run test:browser failed all four cases. npm test demonstrated that Negative converted -3 to 3.
- After fixes, npm run test:browser passed 4/4 in headless Edge using Vite, isolated profiles and a simulated clipboard. Verified stale switch, save and delete after import, reload recovery, edited fields and manual payout, Enter behavior, preview and copy. Checked sheet preview persistence and page overflow at 375, 320, 829, 830, 860, 1280 and back to 375 CSS pixels.
- npm test passed 35/35. npm run lint and node node_modules/typescript/bin/tsc -p <project> --noEmit --incremental false passed for tsconfig.app.json and tsconfig.node.json.
- npm run build -- --outDir <unique temporary directory> succeeded including service worker generation. Browserslist reported stale data. openspec validate --all --strict passed all four changes.
- Physical devices, installed PWA, real clipboard permissions and simultaneous cross-tab writes were outside this check. No release.
