# Tasks

## 1. Preserve existing output and expose shared values

- [x] 1.1 Capture baseline Discord, sheet row and header fixtures for manual counts, mixed Assurance and rolls, one check over several days, linked results, adjusted DC, local dates and Experienced Professional. Run the focused tests against current output.
- [x] 1.2 Extract the typed calculation snapshot and field catalogue. Verify both default renderers against the fixtures and test absent versus zero values, dates and total income.
- [x] 1.3 Implement ordered parts, literals, affixes and separators. Test missing first, middle and last values, repeated references, literal-only content and empty lines versus empty cells.

## 2. Render Summary and Sheet layouts

- [x] 2.1 Add Summary blocks, controlled formatting, safe links, Markdown and plain text. Test compact and detailed templates, grouping, conditional notices, escaping and invalid URLs.
- [x] 2.2 Implement Sheet column composition, ordering, blank positions, visibility and numeric flags. Verify both copy modes with negative, zero and blank values, total gp and repeated fields.
- [x] 2.3 Test final text and header protection after concatenation with hidden prefixes, formula markers, tabs and newlines. Confirm copied column counts include leading and trailing blanks.

## 3. Persist and exchange designs

- [x] 3.1 Define bounded layout schemas and legacy readers. Test every supported legacy column count, version 1 files, malformed and oversized data, invalid references and incompatible flags.
- [x] 3.2 Extend profile saves and backups. Round-trip legacy single layouts, customized Default, full ten-template collections and independent active selections. Verify loading alone never rewrites data.
- [x] 3.3 Implement named lifecycle, import preview and layout-only export. Test name collisions, deletion safeguards, stale ownership, storage failure and exclusion of character, sample and roll data.

## 4. Build the Designer experience

- [x] 4.1 Add workspace and format navigation, editor drafts, undo, reset and sample inputs. Verify preview before generation, keyboard navigation, cancel, dirty-state prompts and guest use.
- [x] 4.2 Build Summary block controls and formatted, Markdown and plain previews. Check real copied content against the selected format and test literal preview safety in a browser.
- [x] 4.3 Move Sheet editing into Designer with column and part controls. Verify a composite cell, numeric flag changes, blank columns, duplication, reorder and header/value preview against clipboard data.
- [x] 4.4 Connect Save, Use template and calculator shortcuts. Browser-test independent selection, character switching, import confirmation, output invalidation and absence of accidental submission or clipboard writes.

## 5. Verify and document

- [x] 5.1 Run browser regressions at 320, 375, 829, 830, 860px and desktop. Check long content, independent scrolling, phone jumps, repeated resizing, draft retention and horizontal overflow. Record emulation separately from device testing.
- [x] 5.2 Run npm test, npm run test:browser, lint, both TypeScript checks, production build and offline standalone smoke test. Record results and limitations in docs/verification.
- [x] 5.3 Update Instructions, README, Unreleased and HANDOFF with examples, layout transfer, backup compatibility and recovery. Check links, review the diff and run openspec validate --all --strict.

## 6. Visual integration
- [x] 6.1 Compare both workspaces with Game Summary and align navigation, cards, row actions and preview styling. Check matching header geometry, narrow and wide screenshots, control overflow and browser regressions.
- [x] 6.2 Explain every selected value in Summary and Sheet with examples or conditions. Verify all options, independent accessible descriptions and responsive dialogs.
## 7. Shared standard revision 1
- [x] 7.1 Implement Files grouping, in-use state, dialog focus and Save template / Save and use / Use once. Test successful, failed and guest actions and cross-tab draft protection.
- [x] 7.2 Add pointer grip dragging to blocks, columns and component values with arrow fallback. Test both directions, first/last positions, touch/pen, cancellation, edge scroll, focus and Undo across 829/830px.
- [x] 7.3 Compare layouts at 375 and 930px, run affected tests, lint, both typechecks, production and offline builds, and update instructions, verification and handoff.
- [x] 7.4 Correct the template chooser and Files placement to the shared navigation in both modes. Verify desktop alignment, phone wrapping, imported previews and selection across output tabs.
