## ADDED Requirements

### Requirement: Browser libraries
The app SHALL persist independent global Summary and Sheet collections with up to ten templates each, including undeletable Default. It SHALL identify the save destination.

#### Scenario: No loaded character
- **WHEN** the user saves a named template then reopens Earn Income
- **THEN** it is available without a character and Save template preserves the current selection
- **AND** Save and use or a calculator choice persists selection, while Use once never writes

#### Scenario: Storage conflict
- **WHEN** a format is unreadable, stale or cannot be written
- **THEN** its save preserves the draft and existing data, reports the failure and allows temporary use

### Requirement: Isolated character templates
The app SHALL keep global collections separate from character backups and preserve templates on character updates.

#### Scenario: Create or replace
- **WHEN** a new character is saved
- **THEN** it inherits independent copies of global templates and selections
- **WHEN** a matching saved name is overwritten even without loading it first
- **THEN** existing layouts and selections including legacy data survive

#### Scenario: Use a global design with a saved character
- **WHEN** a loaded character chooses a global design in Designer
- **THEN** it can be used temporarily or saved as a private copy without modifying the global original or replacing a same-named private template

#### Scenario: Manage globals with a loaded character
- **WHEN** switching between Global and Character in Designer
- **THEN** both drafts are protected and the destination and active source are clear even for matching names
- **WHEN** Save and use is chosen in Global
- **THEN** the global selection persists, the character uses a session snapshot and reloading the character restores the private selection
- **AND** at the ten-template limit the app explains why copying is unavailable and allows Use once

#### Scenario: Rename a loaded character
- **WHEN** the typed name no longer matches the loaded character
- **THEN** private layouts cannot silently be written to Global or another character
