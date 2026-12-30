# standalone-releases Specification

## Purpose
Make Earn Income releases traceable and usable offline as a single file.

## Requirements

### Requirement: Versioned releases
Each website update SHALL use one highest applicable increment across package and lockfile. Features reset patch with a minor bump, fixes and changed data or content use patch, and documentation, housekeeping and unchanged data require no bump. Major changes require explicit approval.
#### Scenario: Mixed update
- **WHEN** a feature ships with a fix
- **THEN** record one minor version with its changes under Unreleased until consolidated at a milestone

### Requirement: Milestone publication
The workflow and preparation script SHALL restrict releases to X.0.0 and X.5.0 with a matching stable tag, package and lockfile versions and unique nonempty newest changelog notes.
#### Scenario: Mismatched tag
- **WHEN** a tag differs from the package version
- **THEN** publishing stops

### Requirement: Standalone calculator
Each milestone SHALL include a tested standalone HTML asset. Local builds SHALL work at any version.
#### Scenario: Intermediate website update
- **WHEN** a maintainer builds a local preview at 2.1.0
- **THEN** HTML builds without milestone notes and publication remains blocked
#### Scenario: Offline use
- **WHEN** a player opens the downloaded file without a network
- **THEN** the calculator generates summaries and sheet previews without adjacent files
