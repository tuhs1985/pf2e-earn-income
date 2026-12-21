# output-integrity Specification

## Purpose
Keep generated summaries and spreadsheet rows consistent with current inputs and saved templates.

## Requirements
### Requirement: Protect saved templates
Template actions SHALL preserve newer imported templates.
#### Scenario: Replacement import
- **WHEN** a loaded character is replaced and the stale editor switches templates
- **THEN** the app prevents overwriting imported templates and directs the user to reload
### Requirement: Keep output current
Changing a summary input SHALL invalidate both output formats.
#### Scenario: Manual change
- **WHEN** the user edits a result count, character name, description or roll link
- **THEN** previous results are unavailable until regeneration
### Requirement: Separate sheet editing
Sheet text fields SHALL prevent implicit calculator submission.
#### Scenario: Enter in editor
- **WHEN** Enter is pressed in a header or template name
- **THEN** no summary is generated or copied
### Requirement: Negative values
Negative formatting SHALL produce the negative absolute value of numeric cells.
#### Scenario: Existing negative
- **WHEN** Negative is selected for a negative DC adjustment
- **THEN** preview and copy retain the negative sign and zero and blank cells stay unchanged
