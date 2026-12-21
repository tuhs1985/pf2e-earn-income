# Repository map

| Path | Responsibility |
| --- | --- |
| src/App.tsx | Form orchestration, character/downtime state and output generation |
| src/Instructions.tsx | Expandable help sections in the shared workspace header |
| src/Downtime.tsx | Controlled calendar, description, task level and DC fields |
| src/CharacterSkills.tsx, src/CharacterSaves.tsx | Skills, profiles and backup controls |
| src/CheckList.tsx | Check methods, allocations and live results |
| src/ManualCounts.tsx | Controlled outcome counts and one-result allocation |
| src/utils/earnIncome.ts | Income rules, calendar math, modifier parsing and Assurance defaults |
| src/utils/characterProfiles.ts | Strict save/backup validation and compatibility |
| src/utils/characterStorage.ts | Browser profile reads, validated writes and stale-template checks |
| src/useInteractionNotice.ts | Delayed dismissal for character and sheet notices |
| src/SheetOutput.tsx, src/utils/sheetTemplates.ts | Sheet editor, preview and per-character templates |
| src/utils/sheetColumns.ts | Stable column IDs, semantic keys, default display order, labels, visibility and numeric flags |
| src/utils/sheetLayout.ts, src/utils/sheetOutput.ts | Layout compatibility, named income values, formula protection and TSV formatting |
| src/App.css, src/SheetOutput.css, src/PopoverHelp* | Mobile layout and help |
| tests/*.test.mjs, tests/loadUtility.mjs | Node tests and TypeScript utility loader |
| tests/browser/*.test.mjs, tests/browser/fixtures.mjs | Isolated Playwright tests and shared Vite setup via npm run test:browser |
| public, index.html, vite.config.ts | Domain/PWA/static assets and production build |
| package.json | Existing check, preview and gh-pages deployment commands |
| openspec, AGENTS.md, docs, HANDOFF.md | Developer process only; never public assets |

Lead owns integration across shared calculation, profile and UI contracts. Assign exclusive file ownership before concurrent edits. See [workflow](workflow.md) for evidence and [README](../README.md) for user behavior.

When adding a sheet column, assign the next unused numeric ID in `sheetColumns.ts` and place the definition in the desired display order. Supply its named value in `sheetOutput.ts`. Keep all previously shipped column counts in `sheetLayout.ts` so older layouts can add the new column hidden. Verify ID order, legacy layouts and copied text in `tests/sheetColumns.test.mjs` and the browser suite.
