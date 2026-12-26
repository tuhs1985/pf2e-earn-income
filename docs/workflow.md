# Earn Income development workflow

## Authority and provenance

This adapts the owner's [Reusable Codex Workflow - OpenSpec and Superpowers](<file:///C:/Users/rober/OneDrive/Documents/Obsidian%20Vault/02%20-%20Projects/Coding%20Projects/SFC%20Modernization%20Project/Reusable%20Codex%20Workflow%20-%20OpenSpec%20and%20Superpowers.md>). That local reference is provenance, not a runtime prerequisite. No SFC product requirements or unfinished tasks are imported.

| Record | Responsibility |
| --- | --- |
| README | Product overview, user help and getting started |
| AGENTS.md | Standing agent policy |
| openspec/specs | Accepted behavior captured by future scoped changes |
| openspec/changes/<change> | Proposal, non-goals, design, acceptance and task status |
| docs/repository-map.md | File ownership and entry points |
| docs/verification/<date>-<topic>.md | Commands, actual evidence and limitations |
| HANDOFF.md | Current checkpoint and next executable action |

There was no requirements brief, tracker or handoff at adoption. Do not invent a product baseline from old chat or migrate old tasks as current work. Existing application docs and tests describe current implementation until scoped specs are approved. If a tracker is later introduced, link it rather than copying task status.

## Start and plan

1. Read AGENTS, HANDOFF, status, branch and HEAD; reconcile stale notes with Git.
2. Inspect affected source, tests and docs using the repository map. Check actual installed CLI help and skills; do not silently install/upgrade tools or generate duplicate skills.
3. Run `openspec context --json`, `openspec list --json`, and `openspec list --specs --json`. Read relevant specs and changes in full.
4. For substantial changes create a scoped change with `openspec new change <name>` and follow `openspec instructions <artifact> --change <name> --json`. Include purpose, non-goals, interfaces, failure/recovery, assumptions, acceptance, verification and docs tasks. Process-only work sets `skip_specs: true` in `.openspec.yaml`; create no synthetic product spec.
5. Superpowers brainstorming/planning refines those same artifacts. A routine fix or docs edit can use a brief outline. Existing authorization covers execution within that scope. No second approval cycle or parallel plan is required merely by a generic skill.

## Execute, debug and review

Read the next incomplete OpenSpec task and its evidence before changing files. Implement coupled work inline. Debug using an actual reproduction and the last known good state. For meaningful behavior regressions, observe the focused test fail before fixing; do not write tests merely mirroring trivial CSS/docs edits. Self-review inline by default. If an independent review would materially help a substantial increment, request user permission before assigning a reviewer who did not author it. Record any missing independent review rather than relabeling self-review as independent.

Use a worktree only for useful isolation; preserve existing work and reuse dependencies where safe. Do not duplicate installs per helper. Do not edit framework-generated skill files to establish project policy.

## Proportional verification

| Change | Appropriate evidence |
| --- | --- |
| Docs/process only | Readback, local-link checks, focused diff, OpenSpec strict validation; no app suite solely for prose |
| Calculations, dates, saves, imports, sheet values | Focused regression tests, then `npm test`; lint and both TypeScript projects for changed TS |
| UI | Build plus real browser checks at 320/375 px and desktop, changed interactions and overflow; calculation tests only if affected |
| Release | Relevant valid evidence plus production build; explicit authorization to publish |

Available commands: `npm run lint`, `npm test`, `node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit --incremental false`, the same for `tsconfig.node.json`, and `npm run build`. Build alone does not run the others. `npm run preview` serves the latest dist; rebuild before checking it. Browser tooling is environment-dependent; discover it and state if unavailable. Check save/import/export with disposable profiles rather than modifying user data.

Record commands, results, date, base HEAD, relevant dirty inputs and unrun checks in a verification record. Reuse valid evidence unless subsequent changes invalidate it. Never equate OpenSpec validation, unit tests, browser execution or deployed-site verification. A successful gh-pages publish is not proof of live-site propagation.

## Lean assignments

Use the owner’s app-selected Sol Light preference and work inline. Helpers are expected to be unnecessary; explicit user permission is required before any helper or delegated coding tool is used, including for review. If authorized, normally use one helper at most, per AGENTS model limits. Record an assignment in the current run record: ID, role, explicit model/effort, complete outcome and OpenSpec task, why delegation beats inline, checkout/branch/HEAD/dirty baseline, focused context, exclusive write paths or read-only scope, dependencies, acceptance checks, reserved resources, budget, stop conditions and prohibited side effects.

Return: ID and verified/partial/blocked outcome, files/reasons, commands/results and unrun checks, findings with severity/location/evidence/implication/recommendation, elapsed time, available usage or unavailable, integration/rework, gaps and owned-resource cleanup. Do not claim savings from unmeasured comparisons or infer per-agent cost from aggregate quota changes.

## Versioned releases

Maintain [Unreleased](../CHANGELOG.md#unreleased) as part of each user-facing change without waiting for a reminder. When preparing a website update, apply the highest applicable increment once across all pending work. Check both `package.json` and the root versions in `package-lock.json`.

| Website changes | Increment | Command |
| --- | --- | --- |
| Fixes or changed database, rules data or content | Patch, e.g. 2.0.0 → 2.0.1 | `npm version patch --no-git-tag-version` |
| Any new feature, including bundles with fixes or data | Minor, e.g. 2.0.1 → 2.1.0 | `npm version minor --no-git-tag-version` |
| Documentation, housekeeping or unchanged data alone | None | Skip versioning |

Major changes require explicit approval. Use the approved number, e.g. `npm version 3.0.0 --no-git-tag-version`. Skip the bump if already applied. Label shipped entries under Unreleased with their website version (e.g. `- **2.0.1** Fixed …`). Intermediate updates ship through Pages only. Local HTML previews work at any version with `npm run build:standalone` followed by `npm run test:standalone`.

Preserve the original 2.0.0 download. Reserve new GitHub releases for X.5.0 and X.0.0 milestones such as 2.5.0, 3.0.0 and 3.5.0.

1. Consolidate the accumulated notes under one exact `## X.Y.Z` heading immediately below Unreleased. Retain intermediate version labels and all earlier releases. Keep pending future changes under Unreleased.
2. Run the relevant checks above, `npm test`, `npm run release:prepare -- vX.Y.Z` and `npm run test:standalone`. Review `releases/vX.Y.Z.md` and `releases/pf2e-earn-income-vX.Y.Z.html`. These ignored files stay outside Pages. Rebuild after any failure before trusting existing files.
3. Commit and push reviewed sources only when authorized. With explicit release authorization, verify the commit, create its annotated `vX.Y.Z` tag and push only that tag. Never move a tag or replace an existing release.
4. The [tag workflow](../.github/workflows/release.yml) runs tests, checks milestone, tag, package, lockfile and notes, then tests the HTML offline in Chrome before publishing both notes and download. Verify the published notes and download offline. Inspect failures before retrying. Website deployment requires separate authorization.

## Pages workflow

After activation, npm run deploy still builds dist and publishes it with gh-pages -d dist. The postdeploy script dispatches pages.yml from main. This workflow uploads the distribution branch and deploys with Node 24-compatible Pages actions. It is manual so ordinary source pushes do not deploy the website.

Activation requires Pages to use GitHub Actions as its publishing source, and the github-pages environment to allow main. Preserve the custom domain, HTTPS and existing environment branch policies. Merge the workflow first. Verify a hosted deployment before calling the warning resolved. To roll back, restore branch publishing from gh-pages at / and remove the lifecycle dispatch.

## Close and resume

Inspect the focused diff and evidence; reconcile OpenSpec tasks, affected docs and HANDOFF, then read them back and check links. Archive/sync only verified completed scope when authorized; an archive does not authorize release. Keep unfinished scope open. Do not automatically commit or publish. On resume use Git plus latest HANDOFF, not remembered state.

A user-requested parked-session note in the existing vault has exactly two substantive restart paragraphs followed by a compact session summary. This workflow does not authorize writing to the vault or creating another one. User-directed stops and actual provider/runtime denial require a safe checkpoint; current Fuel Guard advice alone does not.
