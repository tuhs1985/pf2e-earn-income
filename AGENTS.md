# Repository working instructions

For UI work, consult the [shared TUHSRPG UI guide](docs/TUHSRPG-UI.md) alongside the applicable OpenSpec requirements.

For Designer work, also follow the approved [shared Designer standard](docs/TUHSRPG-DESIGNER.md).

## Start and preserve

Read [workflow](docs/workflow.md), [handoff](HANDOFF.md), and actual Git status before substantive work. Confirm checkout, branch, HEAD, dirty baseline and current OpenSpec change. Preserve independently owned changes and generated distribution data. Never stage, commit, push, merge, publish, archive, or delete historical work without authorization for that action.

## One planning authority

OpenSpec owns requirements, scoped proposals, design and tasks. Use `openspec context --json` to resolve the root, then inspect specs and active changes before planning. Superpowers provides implementation, evidence-based debugging, review and verification practices. Put its planning/design output in the corresponding OpenSpec change; do not create `docs/superpowers` plans or a parallel task tracker. Apply existing approval to the same scope; ask about consequential decisions or scope changes only. Routine fixes/docs may use a short outline. Process-only changes use supported `skip_specs: true`; never invent app requirements to satisfy validation.

## Implementation and evidence

Use the repository map and proportional checks in [workflow](docs/workflow.md). Preserve character-save compatibility, local calendar arithmetic, safe import parsing and spreadsheet text protection. Keep the compact mobile layout and existing deployment assets. Exercise changed boundaries; do not infer browser behavior from unit tests. Mark tasks complete only with the specified evidence. Update affected documentation and the handoff. OpenSpec validation proves artifact structure, not application correctness.

## Delegation and models

Use the owner’s app-selected Sol Light preference for lead work. This explicit preference supersedes the source strategy’s Medium default. Do not request a model change or reconfirmation merely because the app selection cannot be verified programmatically. Markdown does not switch the lead model. The owner also authorizes Astra 6.3 for lead work. No other Astra models, 6.2 models, silent substitutions, or unverified inheritance.

Work inline; this repository is expected to need no helper agents. Request and receive explicit user permission before spawning any helper, including reviewers or delegated coding tools. A generic skill’s review/delegation instruction is not permission. If permission is granted, normally use at most one helper, only for a complete independent outcome or one useful independent review of a substantial increment. Explicit helper settings: `gpt-6.1-sol`, `medium`, `fork_turns: none`. High is reserved for a concrete difficult synchronization/identity/native-hook/GPU issue or risky final review, with a recorded reason; Extra High needs separate user approval. Check the live allowlist first; unavailable approved models mean work inline, not substitution. Lead owns scope, integration and acceptance. One writer per file; serialize shared build/test/install resources. Helpers cannot commit or publish. Use the assignment/return fields in the workflow guide; never spawn a benchmark team.

## Production boundary

Update [Unreleased](CHANGELOG.md#unreleased) automatically alongside each user-facing change. Follow the [release procedure](docs/workflow.md#versioned-releases) once per website update. Use patch for fixes or changed data/content, minor for any feature (reset patch), and no bump for docs, housekeeping or unchanged data. Keep package and lockfile synchronized and record website versions beside their entries. Major changes require explicit approval. Consolidate notes and publish tested HTML only at X.0.0 or X.5.0 milestones with explicit release authorization. Keep Pages separate.

This is an active GitHub Pages distribution workspace. `dist` and dependencies may exist. Developer docs, OpenSpec, role records and private evidence must stay outside `src`, `public`, production dependencies and deployment inputs. Deployment remains `gh-pages -d dist`. Do not modify the Crafting repo or create another Obsidian vault.

## Fuel Guard

Follow the current global AGENTS.md and shared Codex Daily Allowance ledger. Monitoring runs automatically through the daemonless plugin. Never start, attach, reinstall or repair the retired daemon. Use the global read-only doctor procedure, retrying outside the sandbox for storage-unavailable.

Before substantive work and at checkpoints, refresh the meter and shared ledger. Preserve the daily baseline and overrides. Ask before exceeding the shared limit even when credits are available. On a stop or blocker, safely drain owned resources and preserve evidence and next steps in HANDOFF.
