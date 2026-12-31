## Why
Templates need to survive closing the browser without requiring a character. Saving a matching character name must never reset that character's layouts.

## What Changes
Persist global Summary and Sheet libraries separately, copy them for new profiles and offer their layouts to loaded characters. Preserve saved character libraries and legacy selections.

## Capabilities
### New Capabilities
- global-template-library: browser-local designs and character ownership

## Impact
Designer, character save, selection, local storage, tests and help. Assume global means the same site and browser profile. No cloud sync, cross-app storage, automatic migration, or change to character backup format.
