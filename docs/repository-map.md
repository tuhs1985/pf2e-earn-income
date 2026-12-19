# Repository map

| Path | Responsibility |
| --- | --- |
| src/App.tsx | Form orchestration, character/downtime state and output generation |
| src/CharacterSkills.tsx, src/CharacterSaves.tsx | Skills, profiles and backup controls |
| src/CheckList.tsx | Check methods, allocations and live results |
| src/utils/earnIncome.ts | Income rules, calendar math, modifier parsing and Assurance defaults |
| src/utils/characterProfiles.ts | Strict save/backup validation and compatibility |
| src/SheetOutput.tsx, src/utils/sheet*.ts | Sheet UI, templates, column layout and safe TSV |
| src/App.css, src/SheetOutput.css, src/PopoverHelp* | Mobile layout and help |
| tests/*.test.mjs, tests/loadUtility.mjs | Node tests and TypeScript utility loader |
| tests/browser/*.test.mjs | Isolated Playwright browser regressions via npm run test:browser |
| public, index.html, vite.config.ts | Domain/PWA/static assets and production build |
| package.json | Existing check, preview and gh-pages deployment commands |
| openspec, AGENTS.md, docs, HANDOFF.md | Developer process only; never public assets |

Lead owns integration across shared calculation, profile and UI contracts. Assign exclusive file ownership before concurrent edits. See [workflow](workflow.md) for evidence and [README](../README.md) for user behavior.
