# Tasks

## 1. Establish browser coverage before refactoring
- [x] 1.1 Run npm test and npm run test:browser at the baseline. Record results and representative layouts at 320, 375, 829, 830, 860 and 1280 CSS pixels.
- [x] 1.2 Add browser tests for multi-skill save, overwrite cancellation and confirmation, reload and backup round-trip. Verify active template, selected skill, level and modifier expressions survive.
- [x] 1.3 Exercise all three date input pairs, reset and a local daylight-saving boundary in an Eastern timezone browser. Verify inclusive dates and days against fixed expectations.
- [x] 1.4 Test repeated breakpoint crossings with filled inputs, selected Sheet row, unsaved columns and long content. Verify independent scrolling, preserved state and no horizontal overflow. Run the expanded suite on the original app and update README coverage notes.

## 2. Extract form components
- [x] 2.1 Extract Instructions.tsx. Check toggle behavior, section expansion, keyboard access and header placement in both layouts.
- [x] 2.2 Extract Downtime.tsx and update the repository map. Verify date tests and the adjusted DC and payout for a fixed check.
- [x] 2.3 Extract ManualCounts.tsx and document both new form components in the map. Verify mode switches preserve drafts, one-result allocation, invalid totals and output clearing.

## 3. Centralize character storage
- [x] 3.1 Add characterStorage.ts with focused tests for missing, malformed and legacy data, failed writes and stale template conflicts. Verify a rejected write leaves existing data intact.
- [x] 3.2 Route CharacterSaves and SheetOutput through the shared module. Verify direct profile storage access is confined to it, document ownership and rerun save/import/reload browser cases.

## 4. Consolidate shared styles
- [x] 4.1 Reuse shared CSS properties for repeated control sizes, gaps, borders and colors. Compare against baseline views, including tab styling, wrapping, compact spacing and usable editor controls. Rerun resize tests.

## 5. Consolidate sheet definitions
- [x] 5.1 Capture literal expected headers and rows for default and custom layouts. Check legacy 9, 10, 15 and 16 column layouts, all 17 current IDs, blanks, protected text and signed values before refactoring.
- [x] 5.2 Implement the typed registry and keyed row values. Update the repository map and verify identical TSV, preview, header order and layout round-trips with unit and browser tests.

## 6. Integration
- [x] 6.1 Run unit and browser suites, lint, both no-emit TypeScript checks, a temporary production build, strict OpenSpec validation and git diff --check. Record results, limitations and the next action in verification notes and HANDOFF.
