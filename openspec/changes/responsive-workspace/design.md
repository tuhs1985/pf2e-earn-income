# Design
## Context
Reference current Crafting responsive-workspace spec and CSS, read directly. Its older equal-width design is superseded. Earn Income has one 500px stacked container and SheetOutput local tab/editor state.
## Decisions
Keep one mounted tree. Place the full-width title and instructions in a shared grid header row (capped at 45dvh with overflow for expanded help); place Character/Downtime in the input section; put Results & Rolls, Generate Summary, validation alert, SheetOutput, placeholder and footer in results. One outer form owns both panes so native validation and Enter submission cover all inputs. Two visual cards join on narrow screens. CSS alone switches layout. Use minmax(0,53fr)/minmax(0,47fr), 12px gap, min(calc(100vw - 1rem),1080px) width, 100vh then 100dvh total workspace height; auto header row and minmax(0,1fr) scrolling content row. Each pane gets zero min sizes, overflow auto, contained vertical overscroll and stable scrollbar gutter. Preserve narrow document scrolling. Wrap compact output controls; use two sheet action columns at intermediate wide widths if needed.
## Compatibility and recovery
No hooks, conditional breakpoint trees or storage changes. Output tabs remain mounted across resizes. Errors stay near submit. No new batch/history component exists to move. Revert only this change's wrappers/styles to recover; preserve unrelated workflow files.
## Verification
Local browser widths 360/375/390/410/829/830/860/1280; inspect proportions, overflow and empty state. Generate output, select Sheet row, edit template, resize repeatedly, check saved data and element identity. Long instructions and sheet editor exercise independent scrolling. Build, lint, TS and OpenSpec strict validation; no actual phone/PWA or deployed checks claimed.
