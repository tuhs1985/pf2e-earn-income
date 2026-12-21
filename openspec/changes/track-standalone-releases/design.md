# Design
## Context
Package version 2.0.0 has no prior GitHub release or tag.
## Goals / Non-Goals
Reuse the app entry without a server or a second UI. Keep published assets outside dist.
## Decisions
Use package version, matching changelog heading and explicitly pushed stable vX.Y.Z tags. Use Vite in memory without PWA hooks. Verify the version and test the file before creating a GitHub release. Attach HTML for X.Y.0.
## Risks / Trade-offs
File storage and clipboard permissions vary. Document JSON transfers. Failed checks block release creation. Preserve prior releases and correct failures before retrying.
