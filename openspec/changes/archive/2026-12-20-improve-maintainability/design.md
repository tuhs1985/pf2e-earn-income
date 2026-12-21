# Design

## Context
See [proposal](proposal.md). The four completed changes remain unarchived. Use their applicable scenarios, README, tests and a running baseline at 209fa2a to check parity. The existing Node suite and Playwright Core setup cover calculation utilities and four recent output regressions.

## Goals / Non-Goals
Make each storage operation and sheet column definition easy to find. Keep the mounted form, current user text, focus order, calendar logic and clipboard behavior. Avoid a new state manager, CSS framework, persistence schema or general component library.

## Decisions
1. **Capture behavior first.** Add named scenarios to tests/browser using disposable contexts, simulated clipboard and the existing Vite lifecycle. Exercise actual controls and compare visible values and copied TSV against fixed expectations. Assertions derived from the new column definitions could conceal accidental reordering.
2. **Use controlled components.** Keep the spanning header and visibility control in App. Move instruction content, the Downtime fieldset and the manual entry controls into three typed components. Preserve DOM order, labels and classes. Pass focused values and handlers so mode switching retains drafts and App still clears stale results. Local copies of form state would need synchronization.
3. **Share storage access.** Introduce src/utils/characterStorage.ts for fresh reads, validated writes and guarded template updates. Keep parsing and merging pure in characterProfiles, and prompts, notices and draft selection in React. Read after async file parsing. Check ownership and compare the saved template list with the loaded baseline before updates. Update UI only after successful writes. A cached profile array could undo newer imports.
4. **Reuse existing CSS custom properties.** Extend the current action-height, action-gap and field-row-gap conventions only where repeated values serve the same purpose. Keep the tab controls, breakpoints and cascade intact. Avoid global replacements of unrelated equal lengths.
5. **Use one typed sheet column registry.** Give each supported value a stable numeric ID, semantic key, default label, visibility, display position and numeric eligibility. Construct a keyed record of formatted values in sheetOutput and serialize by ID. Derive default layout in display order separately. DC Mod (15) appears before DC (6). Keep blank IDs, historical column counts, formula protection and negative formatting in the layout layer. Deriving IDs from display order would silently corrupt saved layouts.

## Risks / Trade-offs
- Storage errors or stale drafts → surface existing recovery messages, preserve saved data and test failed writes. Independent simultaneous tab writes remain outside the guarantees of localStorage.
- Layout drift → compare representative before and after views, including the 829/830 transition and scrolling with expanded content. Distinguish emulation from physical phone checks.
- Compatibility drift → use fixed legacy profiles and layouts plus literal expected header and data rows. Stop and isolate any unrelated baseline failure before continuing.

## Migration Plan
Make each extraction independently verifiable. No stored data rewrite is needed. Revert the relevant code change if a parity check fails. Publication requires separate authorization.
