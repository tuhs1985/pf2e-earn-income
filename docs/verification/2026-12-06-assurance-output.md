# Assurance output verification - 2026-12-06

Clean initial checkout at ee0727b. Missing Assurance labels reproduced with a failing formatter regression before implementation. Summary receives the same effective checks as sheet formatting. Assurance groups are split by outcome/method and covered days; Experienced Professional display conversion retained. Manual/rolled-only output uses previous formatting; earnings calculation untouched.

npm test: 34 passed. npm run lint and app TypeScript check passed. Production build and strict change validation checked at close. Fixed one old mixed-method fixture whose two checks each implicitly covered the whole period; it now assigns 2+1 days correctly. New assertions cover pure Assurance, matching mixed outcomes, manual output and feat-adjusted failures. No layout edits, browser/phone/PWA testing, independent helper, commit, push or deployment. Focused diff inspected; generation wiring passes effective checks to both formatters.

## Follow-up: Include totals

Owner requested Assurance value and roll totals. Groups now key on degree/method/total; Summary and Sheet Status display (Assurance N) or (Roll N). Matching groups combine days; distinct totals remain visible. Manual-count formatting remains unchanged. Fresh npm test: 35 passed, including different rolled totals and single-roll labelling. Lint, app TypeScript, build and strict OpenSpec validation rerun for this update. No browser checks needed for formatter-only changes.
