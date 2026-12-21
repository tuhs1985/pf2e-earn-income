# responsive-workspace Specification

## Purpose
Keep Earn Income inputs and results usable on narrow phones, unfolded phones and desktop displays through viewport-based layout.

## Requirements
### Requirement: Adaptive Earn Income workspace
The app SHALL stack below 830 CSS pixels and use independently scrolling input/results panes at 830 pixels or wider, divided 53/47 excluding a 12px gap. Wide width SHALL be min(calc(100vw - 1rem), 1080px) and height SHALL use 100vh followed by 100dvh. Panes SHALL have zero minimum sizes, auto overflow, contained vertical overscroll and stable scrollbar gutters.
#### Scenario: Narrow viewport
- **WHEN** width is less than 830px
- **THEN** inputs and output stack with normal page scrolling and no empty-results placeholder
#### Scenario: Wide viewport
- **WHEN** width is at least 830px
- **THEN** the title and Show Instructions span both panes above their scrolling area, character and downtime inputs occupy the left pane, and Results & Rolls entry, Generate Summary, results, sheet output and footer occupy the right pane
- **AND** each pane scrolls independently, controls wrap without page overflow, and empty results show modest guidance
### Requirement: Preserve mounted state across resizing
The app SHALL use one mounted set of inputs/results and preserve drafts, generated output, selected output tabs, template edits and saved state across breakpoint changes without device-specific detection.
#### Scenario: Repeated resizing
- **WHEN** a populated workspace repeatedly crosses the breakpoint
- **THEN** its values, output view and saved data remain intact without remounting the controls
