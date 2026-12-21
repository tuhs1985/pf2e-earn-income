# Spec Delta
## Purpose
Make Earn Income releases traceable and usable offline as a single file.
## ADDED Requirements
### Requirement: Versioned releases
Stable release tags SHALL match the package version and include changelog notes.
#### Scenario: Mismatched tag
- **WHEN** a tag differs from the package version
- **THEN** publishing stops
### Requirement: Standalone calculator
Each major and minor release SHALL provide a versioned standalone HTML asset.
#### Scenario: Offline use
- **WHEN** a player opens the downloaded file without a network
- **THEN** the calculator generates summaries and sheet previews without adjacent files
