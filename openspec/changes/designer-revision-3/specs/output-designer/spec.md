## MODIFIED Requirements

### Requirement: Shared Designer interactions
The Designer SHALL follow shared standard revision 3. File actions SHALL be grouped under Files. Named rows SHALL open a cancellable editor from the name or Edit and restore focus on close. The template currently in use SHALL be identified separately from the template being edited.

#### Scenario: Save and apply
- **WHEN** Save template is chosen
- **THEN** edits are saved while the active choice and Designer remain unchanged
- **WHEN** Save and use is chosen
- **THEN** saving succeeds before activation and return, or failure preserves the draft
- **WHEN** Use once is chosen
- **THEN** the layout applies temporarily without writing saved templates

#### Scenario: Start a template
- **WHEN** New or Duplicate is chosen
- **THEN** the named draft starts empty or copied respectively without replacing the active choice

## ADDED Requirements

### Requirement: Transactional composition
A line or column SHALL use one dialog with compact reorderable parts, field help, optional formatting and a live sample with a missing-data option.

#### Scenario: Add values
- **WHEN** adding a row
- **THEN** Choose field starts unselected, the first field suggests an editable caption until manually changed, and + Text can replace the empty choice
- **AND** + Field and + Text focus one expanded part at a time with stable typing focus

#### Scenario: Format and apply
- **WHEN** formatting parts and a summary line
- **THEN** Before and After follow their value, preset or custom separators precede surviving subsequent parts, and display supports Normal, Bold, Italic, Heading and Quote with optional gap
- **AND** Apply records one undoable edit, Cancel or Escape discards it and focus returns on close

#### Scenario: Dialog history
- **WHEN** an author edits a part or removes an existing row
- **THEN** dialog Undo restores local edits without changing the layout, and removing a row returns focus to a nearby row or Add and is reversible using layout Undo

#### Scenario: Existing templates
- **WHEN** opening old saves, layouts or backups
- **THEN** existing labels, combined styling, spacing, signs, zeros, blank cells and escaped text render unchanged without automatic rewrites
