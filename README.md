# PF2e Earn Income Generator — v2.6.0

A mobile-friendly Pathfinder Second Edition downtime calculator that turns work dates and check results into a Discord-ready earnings summary.

[Open the website](https://earnincome.tuhsrpg.com/) · [Report an issue](https://github.com/tuhs1985/pf2e-earn-income/issues)

## Offline downloads and releases

See the [release history](CHANGELOG.md) and [GitHub Releases](https://github.com/tuhs1985/pf2e-earn-income/releases). Downloads follow half-version milestones such as 2.5.0, 3.0.0 and 3.5.0. The live website gets intermediate updates. Choose the latest GitHub release for the standalone HTML file. Download it and open it directly in a browser. No server or network connection is required for calculations.

Export a character backup and use Designer → Files to export any global layouts you want to keep before switching files, browsers or devices. Local file storage may vary by browser and is separate from the website. Import your backup in the new file. If clipboard permissions prevent automatic copying, select and copy the summary manually.

## What's new in v2.0

- Linked **Start Date, Days, and End Date**: enter any two to calculate the third.
- **Check List** with d20 + modifier, known roll total, and Assurance methods.
- Multiple checks, each covering a chosen number of downtime days.
- Automatic degrees of success, including natural 1 and natural 20 adjustments.
- Live per-check results, daily earnings, and earnings for assigned days.
- **Manual Counts** retained for directly entering outcomes.
- Character profiles with multiple skills and browser-local JSON backups.
- PF2e difficulty adjustments plus an additive manual DC adjustment.
- Summary and spreadsheet templates shared in this browser or saved per character.
- Collapsible instruction sections, information popovers, and responsive phone layouts.

## Using the calculator

### 1. Character, skills, and saves

Enter **Character Level** (1–20) to prefill Assurance. Older profiles leave level blank until you enter and save it. Under Character, choose **Skill Used** for the current job. Edit its name, modifier, proficiency, and Experienced Professional setting. **Add Skill** and **Remove Skill** manage the character's skill list. One selected skill applies to all checks in a summary.

Skill modifiers and per-check overrides accept addition/subtraction with optional bracketed notes, such as `9+1[item]` or `12-2[penalty]`. The total appears beside Skill modifier; saves preserve the expression. Notes do not enforce bonus stacking rules. Use whole-number terms and a total from −1000 to 1000. Existing numeric saves still load. Assurance is unchanged.

**Save, Load, Delete, Export, Import** appear directly below the character name:

- Save stores the character name, level, skill list, selected skill, Summary and Sheet templates, and their active selections in this browser. New characters inherit independent copies of the global templates and selections. Updating a matching name (ignoring case and surrounding spaces) requires confirmation and preserves that character’s stored templates, even if you haven’t loaded them.
- Load restores character settings while keeping the current downtime and work entries.
- Delete asks for confirmation and removes the stored profile, keeping the current form values.
- Export downloads all saved Earn Income profiles as JSON.
- Import validates the entire backup before saving anything and asks before replacing matching names. Extra fields are discarded. Crafting backups have a different schema and cannot be imported directly.

Edits are not saved automatically: click Save after changing a skill. Backups are limited to 1 MB, 1,000 profiles, and 50 uniquely named skills per character.

Saves use browser localStorage, so they are specific to this site, browser, and device. Export a backup before clearing browser data or moving devices. Local preview saves and live-site saves are separate.

### 2. Downtime period

Fill any two downtime fields:

| Inputs | Calculated field |
| --- | --- |
| Start Date + End Date | Days |
| Start Date + Days | End Date |
| Days + End Date | Start Date |

Both dates count: September 1 through September 7 is **7 days**. All three fields start blank. Once all are filled, the two fields you edited most recently determine the third.

Dates use calendar-day arithmetic, including across daylight-saving changes. **Clear Dates** empties the period and resets its edit history without clearing other form fields.

### 3. Work and difficulty

Select the skill and proficiency under Character, then enter a description of the work and the task level (0–20) under Downtime. A blank task level is treated as level 0.

**Difficulty** offers the PF2e adjustments: incredibly easy (−10), very easy (−5), easy (−2), hard (+2), very hard (+5), and incredibly hard (+10). The blank selection means no adjustment. **Manual Adj.** adds a positive or negative whole number on top of it. These change the DC for all checks, including Assurance; payout rates remain based on task level.

Select **Experienced Professional (Lore only)** when applicable. The calculator upgrades critical failures to failure payouts and doubles original failure payouts for expert or higher proficiency. Upgraded critical failures do not receive the doubled payout. The checkbox relies on you to confirm that the feat applies to the skill.

### 4. Results and rolls

Choose **Check List** or **Manual Counts**. Only the selected mode contributes to the summary.

#### Check List

Each row represents one check and the days it covers.

| Method | What to enter |
| --- | --- |
| d20 + modifier | Actual d20 face (1–20); uses the selected character skill modifier unless overridden |
| Known roll total | Final total and die status: Normal (2–19), Natural 1, or Natural 20 |
| Assurance | Prefilled as 10 + character level + rank bonus (trained 2, expert 4, master 6, legendary 8); editable |

Task level plus the difficulty and manual adjustments supplies the DC. Meeting the DC succeeds; reaching DC + 10 critically succeeds; reaching DC − 10 or lower critically fails. Natural 20 improves the result by one degree and natural 1 worsens it by one degree. Neither is an automatic critical outcome. Assurance has no natural-die adjustment. Generated Summary and Sheet Status include the method and total, such as `Success (Assurance 18)` or `Success (Roll 23)`. Mixed periods list days separately when their outcome, method or total differs.

Rolled checks inherit the selected character's skill modifier. **Modifier override** applies a temporary full modifier to that check; clear it to inherit again. Overrides remain when switching characters or skills, so review them before generating. Known roll totals are entered independently. Assurance updates with character level and selected skill proficiency unless its total is manually overridden. Clear an override to restore automatic calculation. Without a character level, enter Assurance manually. Item bonuses and modifier expressions do not affect Assurance.

The first row follows the whole downtime period until you edit its **Days covered** or add another check. **Add Check** preserves existing day allocations and creates a new row with blank days. Adjust the rows until the counter matches the downtime period. **Remove** deletes a row without reallocating its days.

Completed checks show their total against the DC, degree of success, daily payout, and payout for their assigned days. Experienced Professional affects those payouts when selected.

For example, at task level 1 and trained proficiency:

- Three days of critical success pay 9 sp.
- Four days of success pay 8 sp.
- Together, the seven-day period pays 1 gp, 7 sp.

The current preview is per entered check. It does not provide a pre-roll table of all possible outcomes or a probability-weighted expected value.

#### Manual Counts

Enter counts of critical successes, successes, failures, and critical failures.

- Normally, counts represent days and must add up to the downtime period.
- With **Apply one result to all downtime days** checked, enter 1 in exactly one outcome field. Leave the others blank or zero. That outcome supplies the payout for every day.

### 5. Generate the summary

Optionally include a Discord rolls link, then select **Generate Summary**. The app shows the selected summary and attempts to copy it. Discord Markdown is the default.

The default summary includes the character, date range, skill, work description, task level, proficiency, adjusted DC, outcomes, and total earnings. A supplied Discord rolls link makes the Results text clickable. In Check List mode, outcome counts represent **days covered**, not the number of individual checks.

Clipboard access depends on browser permissions and a secure context such as HTTPS or localhost. Only explicitly saved character profiles persist. Downtime dates, work descriptions, rolls, results, links, and temporary modifier overrides are not saved across a reload.

### 6. Spreadsheet output

After generating a result, select **Sheet row**. Copy one tab-separated data row, or include headers. The mobile preview lists each column beside its value.

Default columns are Activity, Date, Character, Description, Status, Task Level, DC Mod, DC, Assured?, and Roll Result. Date uses the downtime end date; DC comes from task level plus the selected PF2e difficulty and additive Manual Adj. These adjustments apply to rolled checks and Assurance; payout rates still use task level. DC Mod is blank at the default difficulty. Otherwise it shows the difficulty name, or the combined numeric adjustment when Manual Adj. is entered. Optional DC Adjustment always gives the combined number. Other optional columns include total Income (numeric gp), the Discord roll link, Skill, Proficiency, Days, and Start date. Roll Result is populated for a single check; multiple checks and manual counts have no single roll total.

### 7. Designer

Individual fields include character level, the selected skill modifier expression and total, base DC and separate difficulty/manual adjustments, outcome-only text and days per outcome. For one check, choose its method, d20 face, natural-die status or effective modifier independently. Check-specific values stay blank for multiple checks or Manual Counts; known totals and Assurance do not invent a d20 face or modifier. Outcome only stays blank when outcomes differ. Existing Status and Results with counts remain available.


Open **Designer** from the header before entering a roll, or use **Edit summary** or **Edit columns** after generating. The editor uses fictional sample data. Switch between manual, rolled, Assurance and mixed examples without affecting your downtime. In **Edit**, native dropdown groups organize fields under Character, Activity, Downtime, Difficulty, Checks and Earnings, with Literal text under Text. The hint under each field explains its output and when it may be blank. On phones, **Preview ↓** and **↑ Editor** jump between panes.

- **Global** saves templates without a character. Anyone using this browser profile on the same site can access them. Use **Files → Export layout** to back up each global design separately.
- **Character** opens when the entered name matches the character you loaded or saved. Switch the Library selector to Global to manage shared templates. Switching libraries keeps your drafts separate. Changing the character name to a different name returns to Global until you load or save that character.
- **Copy to character** starts a uniquely named private draft from a global design. Save it to keep an independent copy. **Save and use** in Global remembers the global selection and applies a snapshot for this session. Reloading a character restores their private selection. **Use once** works even when all ten slots are full.
- **New** starts an empty draft. **Duplicate** starts with the current layout. Name the new template before saving. Neither action changes the template in use.
- Choose **Add line**, **Add column** or **Edit**. The first field suggests a line label or column header. Edited or cleared labels stay as entered. Populated columns need a header. Use **+ Field** and **+ Text** for more parts. Select a part to edit it.
- Under **Formatting**, put punctuation in **Before** and **After** to hide it with a missing field. The separator goes on the following part and appears only between values. Literal text always appears. Try **Missing values** in the dialog sample. **Undo** inside the dialog reverses local edits. **Apply** makes one undoable draft edit. **Remove** deletes the row from the draft. **Cancel** or Escape discards that edit.
- **Summary** offers a formatted preview, Discord Markdown and plain text. Select a name or **Edit** to change content and labels. **Line formatting** offers Normal, Bold, Italic, Heading, Quote and a blank line before the line. Try joining Character and Skill with a pipe, then place Results and Money earned on separate lines.
- **Sheet** supports renamed headers, hidden and blank columns, repeated values and composite cells. For “Lore — Repairing armor”, edit Description, add Skill, move it above Description and set the separator on Description to “ — ”. Missing values drop their punctuation. Single numeric fields support Negative. Composite cells are text and receive spreadsheet formula protection.
- Drag the six-dot grip to reorder a line, column or value. Release within its own list to move it. Near the edge, the editor pane or phone page scrolls. Escape or dropping outside cancels. Up/down arrows remain available for keyboard and touch.
- **Use once** returns to the calculator with a temporary layout without changing saved templates. **Save template** stores the design and stays in Designer with the existing selection. **Save and use** stores, selects and returns. Each library supports ten templates per format including an undeletable Default. The editor identifies the design currently in use.
- **Reset** restores the original layout in the editor. Undo reverses recent changes. Reset sample affects only example values.
- **Files → Export layout** shares one design, including literal text and labels. Check those for private information. **Files → Import layout** stages a design for review. Use a character backup to transfer both collections and active selections. After importing a replacement character, reload it before editing.

Older sheet files, single layouts and character backups remain readable. The first successful write stores profiles separately under the v2 browser key, leaving the v1 data available for rollback. Export a backup before changing versions. Older builds cannot read composite layouts. For recovery, open the prior build with its original data or matching backup, and preserve newer exports for use in Designer.

## Responsive workspace

Below 830 CSS pixels, the form and results stack with normal page scrolling. At 830px and wider, the title and Show Instructions span both panes above the scrolling area, character and downtime inputs occupy the left pane and Results & Rolls, Generate Summary, output, sheet controls and footer occupy the right. The usable width is split 53/47 with a 12px gap, up to a 1080px container. Both panes scroll independently. Resizing preserves entered values and the selected output view; no device or fold-state detection is used.

## Scope

All check rows use the same task level, DC adjustments, proficiency, skill, and feat setting. Use separate summaries for different jobs or proficiency settings. The tool calculates payouts; the GM determines job availability, permitted duration, and any custom DC or other special rules. Use Manual Adj. for additional GM adjustments.

The site runs entirely in the browser. It includes a PWA manifest and service worker for installation and cached offline use after an initial load in a supported browser.

## Local development

Use Node.js 22 or newer with npm.

    npm ci
    npm run dev

Open the local address printed by Vite.

### Checks

    npm run lint
    npm test
    npm run test:browser
    npx tsc -p tsconfig.app.json --noEmit --incremental false
    npx tsc -p tsconfig.node.json --noEmit --incremental false

Tests cover sheet formatting, formula protection, layout and template validation, character backups, adjusted DCs, payout modes, day allocations, natural-die adjustments, Assurance, invalid input, and date calculations across time zones, daylight-saving transitions, leap days, and year boundaries.

The browser suite uses Playwright Core with installed Microsoft Edge. Set `BROWSER_CHANNEL=chrome` for installed Chrome. Tests run serially against local Vite servers with disposable profiles, an Eastern time zone and a simulated clipboard. They cover character overwrites and backup transfers, calendar dates across daylight saving, keyboard access to instructions, adjusted DCs, manual counts, stale output, sheet edits and responsive pane scrolling.

### Build and preview

For the offline edition, run `npm run build:standalone` followed by `npm run test:standalone`. This works at any version. The HTML goes into the ignored `releases/` directory. At milestones, `npm run release:prepare` builds the file and extracts release notes. See the [release procedure](docs/workflow.md#versioned-releases). Pages deployments use the [deployment workflow](docs/workflow.md#pages-workflow) after activation.

For the website, run the following commands.

    npm run build
    npm run preview

The production build is written to the dist directory. Preview serves that build; rebuild after source changes. The build script does not run lint, tests, or TypeScript checks automatically.

## Deployment

The website uses GitHub Pages with the custom domain in public/CNAME.

After running the checks and committing the intended source changes:

    git push origin main
    npm run deploy

The deploy command automatically runs the production build through predeploy, then publishes dist to the gh-pages branch using the configured Git remote. GitHub Pages may take a short time to serve the new build. Publishing the site and pushing source are separate operations.

Keep public/CNAME, the PWA icons, and the manifest configuration when changing deployment assets. The dist directory is generated output and is ignored by Git. The repository is also an active distribution workspace, so generated files and installed dependencies can be present locally.

## Contributor workflow

Read [AGENTS.md](AGENTS.md), the [development workflow](docs/workflow.md), and the latest [handoff](HANDOFF.md) before changes. OpenSpec owns requirements and planning; Superpowers supplies implementation, debugging, review and verification practices. Installed OpenSpec is a developer CLI, not an application dependency. Use `openspec context --json` and `openspec list --json` to inspect local planning state. Do not install or upgrade tooling without authorization.

The [repository map](docs/repository-map.md) identifies source, test and deployment entry points. Workflow records stay outside the shipped website. Commit, push and publish require explicit authorization.

## License

MIT License. See [LICENSE](LICENSE) for the software license.

## Legal / Attribution

This project uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's Community Use Policy (paizo.com/licenses/communityuse). We are expressly prohibited from charging you to use or access this content. This project is not published, endorsed, or specifically approved by Paizo. For more information about Paizo Inc. and Paizo products, visit paizo.com.
