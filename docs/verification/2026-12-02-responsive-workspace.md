# Responsive workspace verification - 2026-12-02

## Baseline and scope
Main at ad042b8. Pre-existing dirty README and untracked AGENTS, HANDOFF, docs and OpenSpec adoption records preserved. Read Crafting current responsive-workspace spec, App.css container and intermediate control rules, and App.tsx pane wrappers/footer directly. No Crafting files modified. Source implementation changes confined to Earn Income App.tsx wrappers and App.css responsive rules. No calculation, storage or dependency changes. Work inline; no helpers.

## Observed evidence
- npm run lint: passed.
- TypeScript app project, --noEmit --incremental false: passed.
- npm run build: passed; generated local ignored dist only. Existing stale Browserslist warning; no upgrade performed.
- openspec validate responsive-workspace --strict --no-interactive: passed.
- Local production preview in headless Edge, fresh disposable browser context, service workers blocked and clipboard mocked: 360, 375, 390, 410, 829, 830, 860 and 1280 CSS pixel widths passed geometry checks. Below 830 stacked with hidden placeholder; at/above 830 grid measured 53/47 with 12px gap. No horizontal page overflow.
- Generated real output, selected Sheet row, opened column editor, renamed Activity header and saved a disposable character. Repeated 360/860/410/830/829/1280/375/860 resizing retained the same input and output DOM elements, saved localStorage bytes and template edit; output controls remained inside results pane.
- At 860x500 with all instructions open and a long sheet editor, scrolling inputs left results scrollTop unchanged and scrolling results left input scrollTop unchanged; both could scroll.
- Focused diff review confirms title/instructions/error remain left; SheetOutput/footer right; CSS-only switching with one mounted tree. No batch/history components exist in Earn Income to move.

## Limits and cleanup
Browser emulation only, not actual Samsung/folding phone, touch scroll chaining or installed PWA. No live site or deployment check. Calculation suite not rerun because no calculation behavior changed; browser interactions cover affected UI boundary. No independent agent review requested or used. Temporary browser test script removed after run; owned browser and preview stopped. No commit, push, sync/archive or deployment performed. Next: owner review locally, then actual phone/PWA check when available; release only on request.

## Follow-up: Results & Rolls on right

Owner requested Results & Rolls entry on the right too. Moved that section, Generate Summary and errors into the results pane. A single outer form owns both panes, retaining native validation and submission. Narrow visual cards join in the original field order. Updated existing OpenSpec design/spec and README.

Fresh lint, app TypeScript, build passed. Local headless Edge verified one form, right-pane ownership, missing required die preventing generation, valid generation, Sheet row selection and retained roll values across 360/410/829/830/860/1280/375/860 widths without horizontal overflow. Temporary script removed and owned preview/browser stopped. Phone/PWA limitation remains.

## Follow-up: Shared title

Owner requested title across both panes. Header now occupies a full-width auto-sized grid row; the remaining minmax(0,1fr) row holds both scrolling panes within the same viewport-height workspace. Instructions remain left. Fresh TypeScript and build passed. Local headless Edge at 375/829/830/860/1280px confirmed no page overflow; wide header spans workspace and remains stationary above both aligned panes when scrolled. Narrow layout stays in document flow. Strict OpenSpec validation and diff hygiene checked. No physical phone/PWA claim.

## Follow-up: Shared instructions

Moved Show Instructions and its collapsible content into the same shared header as the title. On wide screens expanded help is capped at 45dvh and scrolls within the header so panes retain space; narrow screens retain normal document flow. Fresh TypeScript, production build and strict OpenSpec validation passed. JSX structure inspected; no additional browser run for this wrapper-only follow-up.
