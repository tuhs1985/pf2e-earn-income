# output-designer Specification

## Purpose
Give players a reusable output editor without disrupting the calculator or exposing private character data.

## Requirements

### Requirement: Dedicated workspace
Players SHALL be able to open Designer before generation, switch between Summary and Sheet and return to Earn Income without losing calculator inputs. Each editor SHALL support undo, reset and an isolated live sample.

#### Scenario: Try a design
- **WHEN** a player edits and resets sample values or undoes a layout change
- **THEN** the preview reflects the current design without changing real checks, saved profiles, generated results or clipboard
- **AND** a pending edit is retained or discard is confirmed before switching away

#### Scenario: Resize while editing
- **WHEN** a player crosses 830 CSS pixels repeatedly
- **THEN** editing and sample state persist with independently scrolling editor and preview at or above 830px and a stacked page with preview and return controls below it
- **AND** controls, values and long links remain accessible without horizontal page scrolling

### Requirement: Explicit application
Designer SHALL distinguish saving from using a layout and support using a layout without a saved character. Both formats SHALL offer the same available Earn Income values from the same calculation.

#### Scenario: Apply one layout
- **WHEN** the user applies a Sheet layout after generation
- **THEN** only the Sheet presentation changes using the current result, with no calculation, submission or clipboard side effect
- **AND** editing any calculation input still clears both outputs until Generate Summary

#### Scenario: No calculation yet
- **WHEN** a player uses a Summary layout before entering checks
- **THEN** only explicit generation produces real output and the existing automatic summary copy uses the chosen layout

### Requirement: Independent template storage
The app SHALL support up to ten named templates per format per character, independently selected, with duplicate, save, delete and restoration of built-in defaults. Default SHALL remain undeletable. Character backups SHALL round-trip both collections and selections.

#### Scenario: Upgrade a full character
- **WHEN** a legacy character with ten sheet templates including a customized Default is loaded
- **THEN** every layout, name and the active sheet selection survive, with the original Summary available by default
- **AND** a legacy single layout loads as Sheet Default without requiring a rewrite

#### Scenario: Recover from conflicting writes
- **WHEN** an imported profile supersedes an open editor or local storage rejects a write
- **THEN** saving reports the problem, preserves the draft and avoids overwriting the replacement or reporting false success

### Requirement: Portable layouts
The app SHALL export one layout at a time without character, session or sample values. It SHALL strictly validate bounded, versioned data and treat imported literals as text.

#### Scenario: Import a layout
- **WHEN** a valid layout is imported
- **THEN** it opens for preview and requires explicit action to use or save, with confirmation before replacing a named template
- **AND** the user can cancel without changing the stored layout

#### Scenario: Invalid layout
- **WHEN** a file has the wrong format, unknown field references, unsupported version, excessive size or invalid structure
- **THEN** the app explains the rejection and leaves active, working and saved layouts intact

### Requirement: Shared Designer interactions
The Designer SHALL follow shared standard revision 1. File actions SHALL be grouped under Files. Named rows SHALL open a cancellable editor from the name or Edit and restore focus on close. The template currently in use SHALL be identified separately from the template being edited.

#### Scenario: Save and apply
- **WHEN** Save template is chosen
- **THEN** edits are saved while the active choice and Designer remain unchanged
- **WHEN** Save and use is chosen
- **THEN** saving succeeds before activation and return, or failure preserves the draft
- **WHEN** Use once is chosen
- **THEN** the layout applies temporarily without writing saved templates

### Requirement: Grip reordering
Every reorderable block, column and component value SHALL have a six-dot grip before its other controls, plus accessible up/down arrows. Mouse, pen and touch moves SHALL begin from the grip, show a source highlight and insertion line, and commit only within the original list on release.

#### Scenario: Commit or cancel a drag
- **WHEN** a row is moved to a different position and released in its original list
- **THEN** one Undo reverses the move and focus stays with the moved row
- **WHEN** the grip is tapped, the drop is in place or outside the list, Escape is pressed or pointer capture is lost
- **THEN** the draft and Undo history remain unchanged

#### Scenario: Drag to the scrolling edge
- **WHEN** an active grip drag approaches the visible editor edge
- **THEN** the editor pane scrolls at wide widths or the page scrolls at narrow widths, leaving the preview pane unchanged
