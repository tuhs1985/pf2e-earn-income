# Proposal

## Why

A campaign may want a short Discord recap and a spreadsheet that combines skill and description in one cell. Today Summary has a fixed layout and Sheet editing requires a generated result. Let players design both before a roll without changing how Earn Income calculates pay.

## What Changes

- Add an Earn Income / Designer switch. Designer has Summary and Sheet tabs, undo, editable sample data and a live preview following Game Summary at e4fe543.
- Arrange summary lines with labels, emphasis, literal text and optional values. Preview formatted Discord, exact Markdown and plain text.
- Move column editing into Designer. Compose cells from repeated fields, text and separators while retaining numeric, negative, hidden and blank columns.
- Share one catalogue of calculated values. Keep the existing default outputs and explicit generation and copy actions.
- Keep independent named templates per character with portable layout files, protected starters and backward-compatible backups.

Assumptions and non-goals
- Reuse a campaign layout across characters by importing a copy. Changes stay local to that copy. A synchronized campaign library is outside this pass.
- Leave the calculator form, game rules, roll resolution, clipboard defaults and deployment unchanged. Exclude custom input fields, executable expressions and general-purpose form design.

## Capabilities

### New Capabilities
- `output-designer` covers editing, sample isolation, output selection and template persistence.
- `summary-layout` covers arranging and rendering summary content.
- `sheet-composition` covers configurable spreadsheet cells and safe tab-separated output.

### Modified Capabilities

None. Existing output integrity, Assurance and responsive workspace requirements continue to apply.

## Impact

Affects App navigation, SheetOutput, summary and sheet formatters, character profiles and layout import/export. Add browser and unit coverage, instructions and backup documentation. No server, new service or production dependency is anticipated.
