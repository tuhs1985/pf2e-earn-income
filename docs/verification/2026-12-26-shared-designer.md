# Shared Designer revision 1 verification

Implemented inline on codex/output-designer from HEAD 4926633. Prior Designer, field-help and release-policy edits remained in the checkout. Applied the approved docs/TUHSRPG-DESIGNER.md to the existing add-output-designer change. No helper or independent reviewer.

## Changes checked

- Files disclosure, named editor dialogs with focus restoration, separate Save template, Save and use and Use once. Persisted selection remains independent of the editor selection. The in-use indicator tracks the actual choice even when two templates have identical layouts. Storage errors retain drafts.
- Pointer capture starts on six-dot grips for Summary blocks, Sheet columns and component values. Visual feedback leaves the controlled list unchanged until release. Invalid drops, taps, in-place drops, Escape, pointer cancel and lost capture avoid a history update. Arrow alternatives remain available.
- Edge scrolling moves the wide editor or narrow page. The preview stays still. Save actions remain visible while scrolling. Successful reordering focuses the moved row and one Undo restores the list.

## Evidence

- Initial focused tests failed on missing grips and action names. Implemented the missing behavior. A subsequent test found ambiguous in-use naming for identical layouts, corrected with explicit applied-name tracking.
- npm run test:browser passed all 29 tests in installed Edge. Reran the 10 focused shared-designer tests after adding assertions for source/insertion markers, sticky actions and reverse edge scrolling. All passed. Mouse, CDP touch and CDP pen events covered both directions, Undo, cancel, real capture loss, same-position drops, row content isolation, component dialog cancellation, storage failures and guest layouts.
- Covered 829 and 830px scroll transitions. Existing tests cover overflow and resizing at 320, 375, 410, 829, 830, 860 and 1280px. Visually inspected the editor and preview at 375 and 930px. This is browser emulation, with no actual folding-phone, installed PWA or physical pen test.
- npm run lint and both app/node TypeScript checks with --noEmit --incremental false passed. npm test passed 53 tests.
- npm run build -- --outDir releases/designer-standard-1226/site passed. Generated an isolated HTML with scripts/standalone.mjs by redirecting its output path in memory. npm run test:standalone -- releases/designer-standard-1226/pf2e-earn-income-v2.0.0.html passed offline in Edge.
- Build warns that Browserslist data is old. No dependency refresh was part of this work.
- Removed the temporary website build. Kept the ignored standalone preview alongside earlier previews. No current version bump, published artifact overwrite, commit, push, archive or deployment.
## Header placement correction before publication

Robert identified the template chooser inside the editor rather than beside the workspace mode tabs. Compared the current Crafting WorkspaceHeader/Designer and Game Summary header directly and corrected Earn Income to use that arrangement. Files opens the layout dialog from the shared navigation in either workspace. Importing from the calculator stages a preview without storage or calculation side effects. Template status and Duplicate/Delete precede Summary/Sheet, with the save pair below the rows.

The new navigation test failed before the change and passed afterward at 375/930px. All 30 existing browser regressions passed, followed by a passing focused test for imports through the calculator header. All 53 unit tests, app typecheck, lint, production and offline build checks passed. Inspected screenshots at 375 and 930px. The new isolated HTML is releases/designer-header-fix-1226/pf2e-earn-income-v2.1.0.html. The temporary website build was removed. Draft PR #4 remains unmerged and production is unchanged.
