# Design
## Context
The loaded draft can outlive a backup import. The sheet editor shares the calculator form.
## Goals / Non-Goals
Protect data and copy actions without changing character loading semantics or adding runtime dependencies.
## Decisions
Compare stored templates to the last loaded template list before each implicit write. Block conflicts with reload guidance to preserve drafts. Centralize output invalidation. Disassociate sheet text fields from calculator submission. Format numeric cells with negative absolute value. Run Node tests against a local Vite server with disposable Edge contexts.
## Risks / Trade-offs
Storage checks detect sequential changes but cannot make localStorage transactional across tabs. Reloading discards edits after the existing confirmation. Browser tests require installed Edge or Chrome.
