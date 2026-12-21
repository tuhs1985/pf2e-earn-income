# Current checkpoint - 2026-12-20

The first [tracked release](CHANGELOG.md), v2.0.0, was published at d17fd7b and its downloaded HTML passed the offline Edge check. The release workflow now uses checkout and setup-node v6. Verify the hosted run on the next authorized release tag. See [verification](docs/verification/2026-12-20-standalone.md) and the [release procedure](docs/workflow.md#versioned-releases).

Checked Earn Income against the [shared UI guide](docs/TUHSRPG-UI.md) and linked it from AGENTS.md. See the [source review](docs/verification/2026-12-20-ui-schema.md).

The maintainability pass shipped and merged into main at 2e20489. See the [archived plan](openspec/changes/archive/2026-12-20-improve-maintainability/tasks.md) and [verification](docs/verification/2026-12-19-maintainability.md). All five completed changes are [archived](openspec/changes/archive). The [active specifications](openspec/specs) cover Assurance output, output integrity and the responsive workspace. No implementation tasks remain open.

## Earlier checkpoint - 2026-12-19

Output fixes and browser regressions complete on main based on f245e25. See [tasks](openspec/changes/archive/2026-12-20-protect-output-state/tasks.md) and [verification](docs/verification/2026-12-19-output-integrity.md). Stale template writes require reloading the imported character. Playwright Core uses installed Edge by default. Owner authorized commit, push and deployment for this release.

## Earlier checkpoint

# Current checkpoint - 2026-12-13

The Assurance and roll labels were committed and pushed to main as f245e25 and published on December 6. All three OpenSpec changes report complete. No application work is pending.

The global daemonless plugin supersedes the former attach instructions. Follow the shared ledger procedure in the global instructions. The local guidance refresh is uncommitted.

## Earlier checkpoint

# Current checkpoint - 2026-12-06

Check outcomes now include (Assurance N) or (Roll N) in Summary and Sheet Status; days with distinct method/total/outcome are shown separately. See [change](openspec/changes/archive/2026-12-20-label-assurance-results/tasks.md) and [verification](docs/verification/2026-12-06-assurance-output.md). Work is uncommitted on main based on ee0727b. Owner review is next; no publishing authorization. Sol Light preference and permission-before-helper policy remain.

## Previous checkpoint (historical; responsive layout was published as ee0727b)

# Current checkpoint - 2026-12-02

Responsive Earn Income workspace implemented locally on main at base ad042b8. See [change tasks](openspec/changes/archive/2026-12-20-responsive-workspace/tasks.md) and [verification](docs/verification/2026-12-02-responsive-workspace.md). Prior uncommitted workflow adoption records and README edits were preserved. App.tsx and App.css now add CSS-only 830px 53/47 panes, with Results & Rolls and Generate Summary on the right in a shared outer form and a full-width title and Show Instructions above the scrolling panes; calculations/saves are unchanged.

Next action: owner reviews the local adaptation; actual folding-phone/PWA verification is still outstanding and distinct from successful headless Edge emulation. Do not commit, push, deploy, sync or archive without authorization. Sol Light remains the preference; helpers require permission. No owned browser/preview from this test remains.

## Earlier checkpoint (preserved)

# Current checkpoint â€” 2026-11-30

Workflow adoption is implemented locally on main, based on ad042b8. Initial checkout was clean. Current edits are README plus new AGENTS, docs and openspec records only; application code, tests, dependencies and distribution assets remain untouched. The authoritative scope/tasks are [adopt-repository-workflow](openspec/changes/archive/2026-12-20-adopt-repository-workflow/tasks.md); standing rules are in [AGENTS](AGENTS.md).

Read the [verification record](docs/verification/2026-11-30-workflow-adoption.md), inspect actual Git state, and follow the owner’s confirmed Sol Light preference. At that checkpoint, no product work was queued. Await the owner's review or next request; do not commit, push, publish, sync or archive without authorization. User confirmed Sol Light and requires permission before any helper is used. Installed local CLI/skills are available but need provisioning on other machines.

## Session summary

- OpenSpec 1.16.1 initialized locally with --tools none; no installs or global edits.
- One planning authority; supported process-only spec skipping, no imported product backlog.
- Lean delegation/model policy, proportional evidence and production boundaries documented.
- Strict OpenSpec validation and documentation/diff checks passed; app checks deliberately unrun.
- No helpers or new background processes owned by this adoption task; no vault changes.
