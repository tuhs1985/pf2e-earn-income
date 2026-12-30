# individual-output-fields Specification

## Purpose
Expose independently selectable components of existing Earn Income data without replacing combined output.

## Requirements

### Requirement: Independent components
Both designers SHALL offer Character level, Skill modifier expression and total, Outcome only, days for each of the four outcomes, Check method, d20 face, Natural die status, Effective modifier, Base DC, Difficulty name and adjustment, and Manual adjustment.

#### Scenario: Single and mixed checks
- **WHEN** exactly one rolled check covers a period
- **THEN** method, actual face, natural status and effective modifier are individually available
- **WHEN** multiple checks or Manual Counts supply the period
- **THEN** check-specific scalar values are blank instead of selecting an arbitrary check
- **AND** outcome counts reflect covered days, including one-result allocation and Experienced Professional adjustments

#### Scenario: Known total and Assurance
- **WHEN** a known total is supplied
- **THEN** its die status is available, but an unknown d20 face or modifier remains blank
- **WHEN** Assurance is used
- **THEN** the method identifies it without inventing a die or modifier

#### Scenario: Difficulty and character components
- **WHEN** named difficulty and a manual adjustment are supplied
- **THEN** their individual amounts and the base DC are available separately from the existing combined adjustment
- **AND** selected-skill expression and total stay separate from check-specific modifier overrides
- **WHEN** metadata is unavailable
- **THEN** optional component values remain blank while explicit numeric zero remains zero

### Requirement: Grouped selection
Field selectors SHALL use native optgroups in Character, Activity, Downtime, Difficulty, Checks and Earnings order, followed by a Text group for Literal text. Each choice SHALL appear once with contextual help in both editors.

#### Scenario: Select by keyboard or pointer
- **WHEN** a field is selected in either designer
- **THEN** the closed selector shows only its field name and updates the associated help without adding a category prefix
- **AND** existing support for repeated field references remains

### Requirement: Backward-compatible rendering
Existing keys, combined values, default layouts, saved templates and legacy column IDs SHALL remain unchanged. Numeric new fields SHALL support Negative, zero and blanks. Headers and text SHALL retain formula protection after composition.

#### Scenario: Old layout and new components
- **WHEN** an old template or backup loads
- **THEN** it renders the same default output
- **WHEN** a new numeric component is selected
- **THEN** preview and both copy modes preserve its numeric type and expected sign
