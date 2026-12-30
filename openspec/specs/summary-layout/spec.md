# summary-layout Specification

## Purpose
Let players adapt a downtime report to different campaign conventions while preserving calculated outcomes.

## Requirements

### Requirement: Summary composition
A player SHALL be able to add, hide, duplicate, edit, reorder and remove blocks, group values on one line and configure labels, emphasis, literal text, separators, optional prefixes and suffixes and line spacing.

#### Scenario: Compact heading
- **WHEN** Character, Skill and Description share a line separated by pipes and Skill is absent
- **THEN** the heading contains Character and Description separated by one pipe with no orphan labels or punctuation
- **AND** an entirely absent optional line leaves no unintended gap

### Requirement: Faithful summary rendering
Designer SHALL show formatted Discord, exact Markdown and plain text using the same rendering rules as the selected real output. The built-in default SHALL preserve existing Markdown, links, dates, manual counts, conditional notices and earnings.

#### Scenario: Mixed checks
- **WHEN** successful checks include Assurance 18 and Roll 23 with different covered days and a valid roll link
- **THEN** a Results block preserves each group, method, total and day count, with the result text linked in Discord
- **AND** plain text preserves the readable results and URL without Discord markup

#### Scenario: Format and copy
- **WHEN** a player selects plain text or Discord Markdown and copies the generated summary
- **THEN** copied text matches the corresponding real output and contains no sample values
- **AND** user literals cannot introduce executable preview content or unsafe link destinations
