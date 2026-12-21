# Earn Income maintainability verification

Local branch `refactor/maintainability-pass` based on 209fa2a, December 19, 2026. The starting tree contained only the untracked [OpenSpec plan](../../openspec/changes/archive/2026-12-20-improve-maintainability/tasks.md). Checks were performed inline.

## Baseline

Before source edits, `npm test` passed 35/35 and `npm run test:browser` passed 4/4. Headless Edge 159.0.4402.55 ran the existing app with isolated profiles. Recorded full-page image hashes and control geometry for a filled check, expanded instructions, manual counts and the sheet editor at each width. The viewport height was 800 CSS pixels. The following measurements are from the filled check.

| Width | Page height | Input width | Results width | Arrangement |
| ---: | ---: | ---: | ---: | --- |
| 320 | 1938 | 304 | 304 | Stacked |
| 375 | 1772 | 359 | 359 | Stacked |
| 829 | 1523 | 500 | 500 | Stacked |
| 830 | 800 | 425 | 377 | Two panes |
| 860 | 800 | 441 | 391 | Two panes |
| 1280 | 800 | 566 | 502 | Two panes |

The comparison uses an Example character with Crafting modifier `9+1[item]`, three days starting March 7, 2026, description “Local work” and a d20 face of 10. Other states open the first help section, fill three manual successes, then generate and rename the first sheet column to Job. Each capture starts at the top with focus cleared and clipboard notices disabled.

## Results

- The expanded pre-extraction browser run passed 10/10. It covered a multi-skill character, cancelled and confirmed overwrites, a real exported backup loaded in a second browser context, all three calendar input pairs, both Eastern daylight-saving boundaries, resize state and independent scrolling. It also exercised the instruction toggle and section keyboard controls, adjusted DC and payout, and manual mode drafts and validation.
- The same 24 baseline views had identical PNG hashes, page dimensions, pane rectangles and measured control geometry after the CSS pass, after final integration and in the temporary production preview. The resize test also checked scroll isolation at 560px high. The editor test checked for button clipping at every target width.
- `npm test` passed 42/42. Storage cases cover legacy reads, rejected writes, stale templates, missing owners and the preservation of unrelated saved fields. Sheet tests cover stable IDs, unique keys, exact copied values, blank cells, formula protection and legacy layouts with 9, 10, 15 or 16 columns.
- `npm run test:browser` passed 12/12. The additional cases verify a failed write leaves the draft and existing save intact and compare preview values and copied TSV against literal expectations for default and custom columns.
- `npm run lint` and `node node_modules/typescript/bin/tsc -p <project> --noEmit --incremental false` passed for both tsconfig.app.json and tsconfig.node.json.
- `npm run build -- --outDir <unique temporary directory>` succeeded with service worker generation. Vite left the external output directory in place. Browserslist warned that caniuse-lite was 19 months old. The temporary Vite production preview contained the service worker and excluded the developer directories. No dependency updates were needed.
- `openspec validate --all --strict` passed all five changes and `git diff --check` passed. Git reported automatic line-ending normalization warnings on Windows.

## Direct comparisons with 209fa2a

A one-off local Node check used the test utility loader for the working tree and transpiled the corresponding Git versions of the utilities in memory. All 4,704 cases matched for Discord summary, raw TSV, default headers and row, and a reversed layout with all numeric columns marked Negative. Inputs covered 21 levels, four proficiency ranks, seven difficulty adjustments, both Experienced Professional settings, and four entry patterns (manual, known total, Assurance and two checks with natural die adjustments).

All 881 layout cases matched for serialized results or validation errors. For each of five supported column counts, the comparison reversed the layout, tested 20 additional blank columns, then applied 13 single-field variants at each position. These included invalid IDs, labels, flags and signed formatting.

## Limits

The browser checks used emulated CSS viewports, disposable local profiles and a simulated clipboard. No physical folding device, installed PWA, real clipboard permissions or simultaneous cross-tab writes were tested. This was an inline review. No deployment, commit or archive was performed.
