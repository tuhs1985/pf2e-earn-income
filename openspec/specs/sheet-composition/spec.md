# sheet-composition Specification

## Purpose
Let users match campaign spreadsheets with reusable composite cells and reliable numeric columns.

## Requirements

### Requirement: Composable columns
Players SHALL be able to add, duplicate, move, hide, rename and remove columns, including blanks. Each nonblank column SHALL accept ordered fields and literal text, repeated values, separators and optional affixes. Missing values SHALL omit attached decoration while keeping the cell.

#### Scenario: Composite description
- **WHEN** Skill and Description are joined by “ — ” with Proficiency in parentheses
- **THEN** the sample can read “Lore — Repairing armor (Expert)” and a missing Description gives “Lore (Expert)”
- **AND** Skill remains available in another column

### Requirement: Typed and safe copy
The Sheet preview SHALL show each visible header beside its value. Row copy SHALL emit one tab-separated data row. Copy with headers SHALL prepend one header row with matching positions. Text headers and cells SHALL receive formula protection and control-character normalization after composition.

#### Scenario: Numeric output and blanks
- **WHEN** Income is a single numeric value and Negative is selected
- **THEN** 1.7 becomes -1.7 without units, negative values remain negative, zero stays zero and missing values stay empty
- **AND** composite text cannot use Negative and explicit blank columns preserve empty headers and cells including at either end

#### Scenario: Unsafe assembled text
- **WHEN** omitted fields expose a leading formula marker or pasted text contains tabs or newlines
- **THEN** both copy modes keep content literal and preserve column and row boundaries

### Requirement: Existing layout compatibility
The app SHALL preserve built-in column order and visibility, end date, total period income in gp, DC adjustment behavior and existing version 1 layouts.

#### Scenario: Import old columns
- **WHEN** a valid version 1 layout with renamed headers, hidden values, negative numbers and blanks is imported
- **THEN** preview and both copy operations reproduce the legacy layout for identical inputs
