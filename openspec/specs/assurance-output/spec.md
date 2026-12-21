# assurance-output Specification

## Purpose
Identify Assurance-derived outcomes in generated Earn Income summaries and spreadsheet status cells.

## Requirements
### Requirement: Identify Assurance outcomes
Generated Summary and Sheet Status SHALL append method and total to check-derived outcomes, for example (Assurance 18) or (Roll 23), and distinguish covered-day counts when degree, method or total differs. Manual-count output SHALL retain existing formatting.
#### Scenario: Mixed methods with matching outcomes
- **WHEN** two days succeed using Assurance and one day succeeds using a roll
- **THEN** output lists the two Assurance success days separately from the rolled success day
#### Scenario: One Assurance outcome
- **WHEN** a single Assurance check succeeds for the whole period
- **THEN** Sheet Status includes Success (Assurance total), using the actual numeric total
