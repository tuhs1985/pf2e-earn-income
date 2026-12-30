# Design

## Context
outputDesign currently offers 21 fields plus Literal text. sheetColumns owns permanent legacy IDs. App holds character level, selected modifier and individual difficulty values but buildInput drops them. Check metadata is available only before snapshot formatting.

## Decisions
Add 16 named fields to the Designer catalogue without adding legacy sheet columns. Use a shared numeric-field predicate for the new catalogue and existing sheet columns. Extend DiscordSummaryInput with optional numeric character level, selected modifier expression and named/manual adjustments. Missing metadata stays blank, with explicit zero retained.

Outcome only reports one distinct effective outcome or blank when outcomes differ. Four day counts use the same expanded, Experienced Professional-adjusted counts as displayed output. Single-check fields are blank for multiple checks or manual entry. d20 face is available only for rolled mode. Natural status derives from the actual face or known-total die status and is blank for Assurance. Effective modifier parses the resolved rolled-check expression. Character skill expression and parsed total describe the selected skill independently of any check override.

Use six app-specific groups and a Text group, preserving current duplicate-reference support. Every added field gets short help with a blank condition. Existing starters, combined Status/Results and date/money formatting remain unchanged. Do not infer separated DC components from legacy combined labels.

## Verification and recovery
Capture existing default-output fixtures and retain legacy layout imports and profile roundtrips. Test new typed values, method-specific blanks, zero, counts, negative formatting and protection. Exercise both dropdowns, copying and real calculator-to-snapshot transfer in disposable browser profiles, with phone/desktop width checks. No data migration writes are required. Revert the application change without modifying the user's profiles if implementation fails; exported templates using new keys require the updated app.
