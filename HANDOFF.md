# Global template library approved for website v2.6.0 - 2026-12-31

Branch codex/global-template-library from clean main 8286cf3. [OpenSpec tasks](openspec/changes/global-template-library/tasks.md) complete. Aligned with Crafting's calculator agreement and compared its in-progress global-template-library requirements. Earn Income only. New global collections use browser keys pf2e-earn-income.guest.summary.v1 and pf2e-earn-income.guest.sheet.v1. Character exports stay separate. Preserve the global originals, character-owned templates and legacy keys. No automatic migration.

Reproduced both guest save and matching-name overwrite regressions before the fix. Verified npm test (63), npm run test:browser (44), npm run lint, both no-emit TypeScript projects, git diff --check, openspec validate --all --strict and npm run build -- --outDir releases/global-templates/site. An isolated standalone build with only the output path changed passed tests/standalone.mjs and an offline reload and copy check. Reviewed Edge screenshots at 320, 375 and 930px and tested through 829/830px. No real phone, installed PWA or independent review. Existing Browserslist warning and the earlier Designer archive dependency on draft PR #9 remain.

Local preview in releases/global-templates/preview.html. Robert approved commit, push, merge and Pages deployment for v2.6.0. Published v2.5.0 HTML unchanged.

# Website v2.5.0 - 2026-12-31

Robert requested 2.5 after Designer PR #10 merged as f85c544 and the v2.3.0 deployment started. This version update consolidates the Designer notes without changing runtime behavior. Prepare the standalone file locally. Tagging and GitHub Release publication await separate authorization. Draft archive PR #9 remains separate and must precede archiving designer-revision-3.

# Designer revision 3 approved for website v2.3.0 - 2026-12-31

Branch codex/designer-revision-3 starts at 39646be (archive PR #9). Preserved the existing shared guide and handoff changes. [OpenSpec tasks](openspec/changes/designer-revision-3/tasks.md) cover both output formats. No automatic migration. Old layouts, combined quote and emphasis, custom separators, negative values and legacy backups are covered. Heading extends the accepted summary styles, so older builds may reject templates using it.

Verification on Windows with disposable Edge profiles passed. Ran npm test (61), npm run test:browser (38), npm run lint, both TypeScript no-emit projects, npm run build -- --outDir releases/designer-v3/site, npm run build:standalone, node tests/standalone.mjs releases/designer-v3/preview.html, openspec validate --all --strict and git diff --check. Build reports stale Browserslist data. Checked 320/375/829/830/930 CSS pixels, reviewed screenshots and compared the shared three-app reference preview at 375/930. Long-dialog edge scrolling and Escape passed offline. No physical phone, installed PWA, real user storage, independent reviewer or live deployment testing.

Robert approved commit, push, merge and Pages deployment. Publish from main separately from draft archive PR #9. Local evidence is in releases/designer-v3/. The next download milestone remains 2.5.0.

# Shared Designer standard - 2026-12-31

Synced [Designer revision 3](docs/TUHSRPG-DESIGNER.md) from Crafting after verifying the revision 2 checksum. The new files match byte for byte by SHA-256. Verified the AGENTS.md link and shared UI guide. The reference preview lives in Crafting. This update covers documentation only. Earn Income's editor, saved templates and export formats remain unchanged. Scope any future adoption in OpenSpec and verify existing template output before changing the editor.

# Publication approved - 2026-12-30

Robert approved commit, push, merge and deployment of the individual-field expansion as website v2.2.0. Source verified by 59 unit and 33 browser tests, lint, both typechecks and production/offline builds. Includes the pending shared Designer guide revision 2. Publication proceeds through protected main and the Pages Actions workflow. The next GitHub download milestone remains 2.5.0.

# Individual output fields complete locally - 2026-12-30

Implemented the designer-individual-fields OpenSpec change on codex/designer-individual-fields from 194b5e7. Added 16 component fields and grouped native dropdowns, keeping legacy outputs and IDs intact. No client fields or new calculator inputs. See [verification](docs/verification/2026-12-30-individual-fields.md). Latest local preview is releases/designer-fields-1230/pf2e-earn-income-v2.1.0.html. The prior revision 2 guide edit remains. App version is unchanged pending an authorized website update. No commits or deployment.

# Documentation checkpoint - 2026-12-26

Robert is leaving the current feature scope in place. Corrected the README title to match package version 2.1.0. Documentation-only publication through a PR, with no version increment or website deployment.

# Pages runtime migration complete - 2026-12-26

PR #5 merged be672c8. Pages now uses the Actions publishing source, retaining earnincome.tuhsrpg.com, enforced HTTPS and the existing environment policies. npm run deploy publishes gh-pages then dispatches pages.yml. Hosted run 51911044725 succeeded with no annotations in either job and no Node 20 action warning. The current official deploy-pages action logs a separate DEP0040 punycode deprecation message under Node 24. Live HTML/JS/CSS match dist. App remains v2.1.0. See [verification](docs/verification/2026-12-26-node24-pages.md). node24-pages tasks are complete and unarchived.

# Pages migration authorized - 2026-12-26

Robert explicitly authorized commit, push, merge, switching Pages to Actions and deployment through completion. The prepared workflow remains on codex/node24-pages, with the app version unchanged at 2.1.0. Preserve the custom domain, HTTPS and existing main/gh-pages environment policies. Verify the hosted run and live assets before recording completion.

# Pages publication blocked pending explicit authorization - 2026-12-26

The Pages runtime fix is prepared locally on codex/node24-pages. Automatic approval review rejected the combined commit/push/PR command because the current warning-fix request did not explicitly authorize publication side effects. Do not retry indirectly. No commit, push, PR, Pages source change or deployment occurred. Obtain explicit authorization to commit/push, merge, switch Pages to Actions and redeploy.

# Pages workflow prepared - 2026-12-26

Branch codex/node24-pages from clean main at 00b84d8 contains a local replacement for the generated Pages workflow. See openspec/changes/node24-pages. Package version stays 2.1.0. predeploy/build and gh-pages -d dist are preserved; postdeploy dispatches pages.yml on main. Both main and gh-pages already appear in the github-pages environment branch policy. Activation still requires commit/PR merge and switching Pages build_type from legacy to workflow. Do not claim the warning resolved until a hosted run succeeds without its annotation and the live assets match.

# Publication approved - 2026-12-26

Robert approved the corrected Designer layout and authorized PR #4 merge and Pages deployment of v2.1.0. Runtime changes are verified at 8cb8cf9. Deployment proceeds from protected main through gh-pages -d dist. Next GitHub download milestone remains 2.5.0. Both completed OpenSpec changes remain unarchived.

# Publication paused - 2026-12-26

Draft PR #4 contains the initial 2.1.0 Designer and release-policy update. Robert caught incorrect template chooser placement before merge. Corrected to the Game Summary/Crafting header arrangement, with Files in the shared navigation, template tools above output tabs and save actions below rows. Publication remains paused for review. Latest standalone is releases/designer-header-fix-1226/pf2e-earn-income-v2.1.0.html. No deployment.

# Publication checkpoint - 2026-12-26

Prepared website version 2.1.0 on codex/output-designer for the authorized commit, push and deployment. Includes the verified Designer revision 1 and pending release-policy harmonization. Publication uses a pull request into protected main. Version and lockfile match. Next download milestone is 2.5.0. See [Designer verification](docs/verification/2026-12-26-shared-designer.md) and [release policy verification](docs/verification/2026-12-20-milestones.md). Both OpenSpec changes are complete and remain unarchived.

# Current checkpoint - 2026-12-26 shared Designer implementation

Shared Designer revision 1 is implemented locally on codex/output-designer at 4926633. Summary blocks, Sheet columns and component values have grip dragging and arrow alternatives. Files groups imports and exports. Save template, Save and use and Use once are distinct. See [verification](docs/verification/2026-12-26-shared-designer.md). The latest preview is releases/designer-standard-1226/pf2e-earn-income-v2.0.0.html. All pre-existing edits and older previews remain. No publication or archive performed.

# Current checkpoint - 2026-12-26

Installed the approved shared Designer standard revision 1 in docs/TUHSRPG-DESIGNER.md and linked it from AGENTS.md. Verified byte-for-byte against Crafting and checked the discovery link. Documentation adoption only. Existing Designer implementation still needs reconciliation with the new standard, including grip dragging and action wording, when implementation is requested.

Designer visual integration verified on codex/output-designer at 4926633. Field explanations are verified in both editors. The latest preview is under releases/designer-help-1226. See [verification](docs/verification/2026-12-25-output-designer.md#visual-integration-december-26). Earlier preview and release-policy work preserved. No commit or deployment.

# Current checkpoint - 2026-12-25

[Output Designer](openspec/changes/add-output-designer/tasks.md) implemented locally on codex/output-designer from 4926633. See [verification](docs/verification/2026-12-25-output-designer.md). Summary and Sheet use separate templates. Old storage stays available for rollback. Open Designer and use Duplicate, Save and Use template to keep and select a named layout. Existing release-policy work remains in this checkout. Keep it accounted for during review. No commits, publication or archive authorized. For the next website update apply the feature version rule once and use a PR for protected main.

# Current checkpoint - 2026-12-20

The first [tracked release](CHANGELOG.md), v2.0.0, was published at d17fd7b and its downloaded HTML passed the offline Edge check. Website updates now accumulate under Unreleased until the next download milestone, v2.5.0. The local [milestone checks](docs/verification/2026-12-20-milestones.md) cover the new policy and offline build. The workflow uses Node 24 and checkout and setup-node v6. Verify the hosted run on the next authorized release tag. See [verification](docs/verification/2026-12-20-standalone.md) and the [release procedure](docs/workflow.md#versioned-releases).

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
