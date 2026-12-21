# Earn Income maintainability pass

## Why
The latest output fixes showed how easily related behavior can drift across components. Storage access is duplicated, spreadsheet columns depend on several parallel lists, and App.tsx mixes workflow state with lengthy markup.

## What Changes
- Extract the existing instructions into Instructions.tsx.
- Extract Downtime and ManualCounts while keeping shared state in App.
- Centralize validated character storage operations for character and template actions.
- Consolidate repeated CSS values while preserving the current visual layout.
- Expand browser coverage for character saves, calendar dates and responsive state.
- Define sheet columns in one place while preserving every persisted column ID and copied value.

## Capabilities
### New Capabilities
None.

### Modified Capabilities
None. This refactor assumes the behavior shipped at 209fa2a is the baseline. No new requirements or spec deltas.

## Impact
React components, styles, storage and sheet utilities, tests and developer documentation. Keep the current save formats, UI, payout rules and deployment inputs. No runtime dependencies, redesign, data migration, archival or release work.
