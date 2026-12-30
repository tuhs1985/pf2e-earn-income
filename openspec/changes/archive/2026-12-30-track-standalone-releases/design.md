# Design
## Context
The first tracked download was 2.0.0. Preserve that release.
## Goals / Non-Goals
Reuse the app entry without a server or a second UI. Keep published assets outside dist.
## Decisions
Use package version, matching changelog heading and explicitly pushed stable vX.Y.Z tags. Use Vite in memory without PWA hooks. Verify the version and test the file before creating a GitHub release. Limit both tag triggers and preparation to X.0.0 and X.5.0. Require lockfile agreement and unique, newest notes. Local HTML builds bypass publication checks and leave notes alone. Keep Pages independent.
## Risks / Trade-offs
File storage and clipboard permissions vary. Document JSON transfers. Failed checks block release creation. Preserve prior releases and correct failures before retrying.
