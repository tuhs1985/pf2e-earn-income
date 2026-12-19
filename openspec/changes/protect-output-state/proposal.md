# Proposal
## Why
A stale editor can overwrite imported templates or copy obsolete results.
## What Changes
Protect template writes, clear stale output, isolate sheet editing and enforce negative signs. Exercise these paths in Edge.
## Capabilities
### New Capabilities
- `output-integrity` covers saved templates and generated output.
### Modified Capabilities
None.
## Impact
React form and sheet editor, numeric formatter and development-only browser tests. Assume users explicitly load imported characters. No changes to backup formats, payout rules or deployment.
