# Individual Designer fields, December 30, 2026

Base HEAD 194b5e7 on main was clean except the previously authorized revision 2 guide edit. Created codex/designer-individual-fields, preserving that edit. OpenSpec change designer-individual-fields owns the scope. Five-point task authorization began at 68%, task floor 63%. Inline implementation and self-review.

## Scope and semantics

Added 16 Designer-only keys, giving 37 selectable values plus Literal text. Legacy sheet IDs remain 0–16 with the same default order, visibility and rendering. No client inputs or other optional features were added.

Snapshot metadata now captures selected character level/modifier and individual difficulty adjustments. Outcome day counts use resolved check groups or expanded manual days and Experienced Professional conversion. Single-check components stay blank for multiple checks/manual counts. Known totals and Assurance do not invent dice or modifiers. Outcome only gives one distinct outcome or blank for differing outcomes.

The native dropdown uses Character, Activity, Downtime, Difficulty, Checks, Earnings and Text groups consistently in both editors. Existing duplicate-reference support, selected names, per-field help, numeric signs and formula protection are retained.

## Evidence

- Five focused tests failed before implementation on absent component keys and grouping. Six focused unit tests now cover components, method-specific blanks, zero, independent modifiers, counts, numeric sign/protection, exact group coverage, fixed legacy IDs and template/character-backup roundtrip.
- npm test passed 59 tests, including existing default-output fixtures, profile compatibility, dates and legacy layouts.
- npm run test:browser passed all 33 tests. Two new scenarios exercise both grouped dropdowns, keyboard, mouse and CDP touch opening, repeated references, 320/375/930px dialogs, actual calculator metadata, typed negative copy and persisted template keys. Existing import, save failure, clipboard, drag, scrolling and resize tests still pass.
- npm run lint and both app/node TypeScript projects with --noEmit --incremental false passed.
- npm run build -- --outDir releases/designer-fields-1230/site passed. Built isolated standalone HTML by redirecting scripts/standalone.mjs output in memory. npm run test:standalone -- releases/designer-fields-1230/pf2e-earn-income-v2.1.0.html passed offline.
- Inspected native dropdown screenshots at 375 and 930px. This is Edge emulation, including CDP touch, with no physical mobile/PWA testing.
- Existing Browserslist data age warning remains. No dependency change was needed.

Removed the temporary site output and kept the ignored offline preview. No version increment, commit, push, archive or deployment was performed.
