## Context
Crafting 29645eb separates guest collections by format, copies them on first save, and retains existing character templates. Follow those semantics with Earn Income's existing collections, active choices and validation.
## Goals / Non-Goals
Use existing Save actions, Files and selectors. Keep globals separate from private layouts and temporary use. No new backup format.
## Decisions
Read validated versioned keys per output, starting from Default if absent. Compare against the stored collection before writes. A matching loaded identity uses private templates. Unloaded names use globals. Character overwrites preserve the target's storage, including legacy fields. Designer defaults to Character when loaded. Explicit library switching keeps separate drafts for each scope and format. Global Save and use persists the global selection and applies a session snapshot to a loaded character. Show its source. Copy to character stages a unique named draft. At ten templates explain the limit and allow Use once. Only explicit edits to the global library can update it.
## Risks / Trade-offs
Browser storage is shared within a profile. Explain that scope and separate file export. On corrupt or inaccessible data, keep the calculator available and block destructive saves. Stale edits fail with a reload instruction. Leave current templates and drafts intact on errors.
