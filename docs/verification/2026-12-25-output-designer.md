# Output Designer verification, December 25, 2026 ET

Branch codex/output-designer at 4926633. Existing release tooling, documentation edits and the untracked OpenSpec proposal were present before implementation. Inline review. No deployment, external review or physical device testing.

- Captured four legacy output fixtures before refactoring. Focused tests initially failed on missing Designer modules and navigation. Later browser runs found stale tab selection on regeneration and a visible native file picker. Both were corrected. Import checks wait for file reading to finish.
- `npm test` passed 53 tests. Coverage includes exact default output, dates, mixed checks, omitted values, Markdown literals, numeric output, formula protection, layout limits, migrations and backup recovery.
- `npm run test:browser` passed 17 tests in installed headless Edge with disposable profiles, Eastern time and a simulated clipboard. Checked 320, 375, 410, 829, 830, 860 and 1280 CSS pixels, long data, pane scrolling, breakpoint crossings, standalone layout download contents, stale imports, quota errors, keyboard actions, saved selections, composite cells and sample isolation. Inspected screenshots at 375 and 860 during development.
- `npm run lint` and `node node_modules/typescript/bin/tsc -p <project> --noEmit --incremental false` passed for tsconfig.app.json and tsconfig.node.json.
- `npm run build -- --outDir releases/designer-check-1225/site` passed with a stale Browserslist data warning. Removed that temporary site after verification. Ran scripts/standalone.mjs with the output path redirected in memory to the ignored verification folder to preserve the published artifact. `npm run test:standalone -- releases/designer-check-1225/pf2e-earn-income-v2.0.0.html` passed offline at 375px, including adding and using a blank column.
- This local preview uses the current package version. No version increment, publication, installed-PWA test, live Discord post or real spreadsheet paste was performed.
## Visual integration, December 26

Compared local Game Summary e4fe543 and Earn Income in headless Edge at 375px and 860px, with an additional Earn Income check at 320px. Inspected navigation, labels, wrapping, controls and sample cards. Rendered in memory. Game Summary stayed clean. The added browser regression checks consistent navigation geometry and access to instructions across modes at 320, 375, 860 and 1280px.

Passed npm run lint, app TypeScript no-emit, npm test (53), npm run test:browser (18), production build under releases/designer-polish-1226/site and offline test:standalone against the redirected HTML in releases/designer-polish-1226. Stale Browserslist warning remains. Browser emulation only.

Field explanations follow-up, December 26. The focused test initially failed on missing accessible descriptions. All 19 browser tests now pass, including cycling every option in both designers, checking independent help and 320, 375 and 860px dialog widths. Inspected the 320px Sheet dialog. All 53 unit tests, lint, app typecheck, isolated production build and standalone offline test passed with the same Browserslist warning. Latest local HTML is in releases/designer-help-1226.
