## Context
Use the approved Crafting preview and shared guide. Reuse existing draft libraries and renderers.
## Goals / Non-Goals
One accessible dialog per row with isolated edits. No new conditional language or data conversion.
## Decisions
Keep temporary part identity, expansion and separator editing state outside the persisted objects. Reuse the existing ordered parts and quote flag. Extend validated emphasis for heading only. Keep combined legacy quote and emphasis until the author changes display. Keep invalid drafts local. Save only after validation, retaining edits on failure. Use sample snapshots independent of live character data.
## Risks / Trade-offs
Sticky controls can obscure drag targets. Scroll only the dialog body and test focus, clipping and edge movement. Older app builds cannot import newly authored headings.
