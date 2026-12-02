# Design

## Context and goals

Clean main checkout at ad042b8; React/Vite browser-only app, Node tests, GitHub Pages from dist. Installed OpenSpec 1.16.1 and globally discoverable OpenSpec/Superpowers skills; no local planning root, AGENTS, handoff or tracker.

## Decisions

Use local OpenSpec spec-driven schema with supported skip_specs for this process-only change. Keep global skills, initialize with --tools none, and put project policy in AGENTS and supported config. No second design/task system. README links process and map rather than owning standing policy. Verification and HANDOFF own changing evidence/status.

## Alternatives

Docs-only adoption would leave the requested planning system uninitialized. Generating another tool skill set would duplicate installed skills. Neither is needed. This implementation follows the user's supplied strategy and explicit implementation authorization.

## Interfaces and recovery

Only contributor files change. No runtime interfaces or migration. Existing user data and save formats remain untouched. If OpenSpec is missing on another machine, report it and request authorization before installing; routine docs can still use a short outline. Unknown/unapproved lead model selection must be disclosed, not silently substituted. Remove/revert adoption files only with ownership-aware authorization; never reset unrelated work.

## Verification

Strict OpenSpec validation and CLI status, document/link readback, source/dependency diff boundaries and unchanged tracked app files. App tests/build are unnecessary for documentation-only edits. No live-site verification or publication is claimed.
