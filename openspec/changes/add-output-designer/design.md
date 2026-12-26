# Design

## Context

Game Summary at e4fe543 is the interaction reference. Consult its [Designer](https://github.com/tuhs1985/pf2e-game-summary/blob/e4fe543/src/ui/Designer.tsx), [Message layout](https://github.com/tuhs1985/pf2e-game-summary/blob/e4fe543/src/ui/Layout.tsx), [renderer](https://github.com/tuhs1985/pf2e-game-summary/blob/e4fe543/src/core/message.ts) and tests/browser/designer.test.mjs and preview.test.mjs. Its editor stages changes and renders a sample independently of the session. Earn Income already has a fixed calculator, per-character sheet settings and a generated TSV string. That string loses numeric types and has already been escaped.

## Goals / Non-Goals

Reuse the editing experience and keep the normal calculator compact. Preserve the output-integrity, assurance-output and responsive-workspace contracts. Layouts describe presentation only. All calculations remain in Earn Income. Do not import Game Summary templates, its field designer, rule language or private session data.

## Decisions

### Workspace and draft ownership

Place Earn Income / Designer beside the common navigation below the title and instructions. Keep the shared title, portal, instructions and mode tabs above both panes. Keep the template chooser and Files beside the workspace mode tabs above both panes, following Game Summary. Keep Summary / Sheet within the editor, and make the shared chooser follow that tab. Follow docs/TUHSRPG-UI.md for controls. Keep a shortcut from each generated output to its editor. Retain Generate and separate copy actions on the calculator.

Keep calculator state in App. Mount the editor outside its form so Enter cannot generate or copy. Use one responsive workspace with the existing 53/47 split and 12px gap at 830px. Stack below it with Preview ↓ and ↑ Editor jumps. Support keyboard and touch reordering with explicit up/down controls. Names and Edit open the same dialog. Restore focus to the initiating control on close. Use the shared six-dot grip before visibility controls and preserve accessible arrows. Capture the pointer only from the grip after a small movement threshold, highlight source and insertion position, and change the controlled list only on valid release. Escape, pointer loss, leaving the original list or a no-op cancel without history. Scroll the editor or page near its edge and keep the preview still. A committed list move contributes one history step.

Maintain a working copy per tab, separate from applied and stored layouts. Save template persists a named design while keeping the active selection and Designer open. Save and use persists and activates before returning to Earn Income. Use once applies temporarily without writing any profile. A guest can use an in-memory layout or export it. Remember the selected saved template on successful use for its owner. Keep dirty work between tabs, warn before destructive navigation, replacement or reload. Confirmed edits, import and reset are undoable, with up to 50 snapshots per tab as in Game Summary. Cancel discards only the open dialog. Reset sample affects neither layout nor undo history.

### One calculation, two renderers

Extract a typed snapshot from the validated input and resolved checks in src/App.tsx, src/utils/earnIncome.ts and src/utils/sheetOutput.ts before formatting. Stable keys from src/utils/sheetColumns.ts identify activity, character, skill, proficiency, description, start/end dates, days, task level, DC, named and numeric adjustment, results, Assurance indicator, single total, roll link and total income. Include conditional notices for one result across days and Experienced Professional. Retain money in copper, local calendar dates and structured result groups. Keep absent values distinct from zero. Use the same resolver with editable fictional sample inputs, including manual, mixed and single-check examples.

Generate validates the real input once and records a snapshot. Any input change clears it. Layout selection renders from a current snapshot only. A stored snapshot avoids rerunning calculations against partially edited inputs. Keep sample state outside data passed to storage, copy and export.

### Composition

Use ordered blocks with stable instance IDs independent of reusable field keys. Each contains ordered typed field references or literal text. A part owns its leading separator and optional affixes. Resolve fields first, omit absent parts with their affixes, then join surviving parts without a leading separator. Preserve intentional literal-only content. Suppress empty summary lines but keep empty spreadsheet positions.

- Summary blocks carry line breaks, spacing, labels and emphasis. Use a controlled subset of formatting rendered as safe text and React elements. Only validated roll links produce links. Render Markdown and plain text directly from the same parts. Preserve the legacy default as a tested starter, including grouped outcomes and conditional notices.
- A Sheet block represents one column with an independent header and visibility. A dedicated blank has no parts. Only an undecorated, single numeric field supports Negative. Clear incompatible formatting when changing type. Render income as numeric gp. Apply negative absolute value to finite numbers before serialization. Pass final text and headers through safeSheetCell exactly once after assembly, then join with tabs. Row and header copy share one ordered preview model. Never infer numeric status from user text.

### Storage and migration

Keep the two collections independent so changing a campaign summary cannot overwrite a ledger. Use immutable built-in starters outside the ten saved slots per format. Keep the existing undeletable Default slot editable and recoverable from its starter. Duplicate creates a uniquely named copy. Preserve case-insensitive naming, confirmation before replacement and safe fallback to Default on deletion. Cross-character reuse uses exported copies, avoiding shared mutable edits.

Extend src/utils/characterProfiles.ts, characterStorage.ts and sheetTemplates.ts with versioned layout readers. Validate legacy single layouts and supported 9, 10, 15, 16 and current column sets through the existing reader before mapping IDs to stable keys. Preserve hidden, renamed, blank and negative columns, active selections and customized Default. Initialize missing Summary data from the starter. Load without writing. Persist both collections atomically on explicit save, checking current ownership and stored revisions before writes.

Use separate tagged layout payloads by app, kind and version. Accept version 1 sheet files and emit a new version for composed sheets. Validate file size before parsing, bound collection and text lengths, enforce unique instance IDs, allowed keys and types, and reject incompatible flags and empty designs. Export only the layout. Explain that authored literals are included. Never evaluate content or render raw HTML.

## Risks / Trade-offs

- Formatting drift or double escaping → capture existing output fixtures before extracting shared values. Compare both copy modes and the Discord default byte for byte.
- Stale saves or quota failures → keep the draft exportable, leave persisted data intact and offer reload when ownership changes.
- Longer layouts on phones → wrap controls and preview text, preserve blank positions visibly and test navigation at narrow widths.
- Copied campaign designs can diverge → use explicit file exchange and retain independent selections per character.

## Migration Plan

Use disposable copies of old backups for round-trip checks. Keep the original storage readable until a successful save. Before adopting a new storage schema, retain a recoverable legacy backup and document that older builds may not understand composite layouts. On rollback restore the prior build and matching backup, preserving new exports for recovery. No deployment or version change belongs to this proposal.
