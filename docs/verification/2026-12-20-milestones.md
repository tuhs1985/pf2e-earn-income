# Milestone workflow checks, 2026-12-20 ET

Started clean on main at 4926633. Compared Crafting db8d207 read-only. Inline review, Node 24.17.0.

- The focused release test initially failed on the missing planner. After implementation, `npm test` passed 45 tests including three release cases. `npm run lint` passed.
- Rehearsed in an isolated copy. At 2.1.0 without matching notes, `npm run build:standalone` succeeded and `node scripts/release.mjs v2.1.0` rejected the intermediate version. At simulated 2.5.0, `npm run release:prepare -- v2.5.0` produced HTML and only the expected milestone notes.
- Sandbox Edge startup failed. Retried `npm run test:standalone` outside the sandbox against that same file. Offline Edge at 375 px verified the calculation, summary, sheet row, width and absence of external requests or page errors.
- `npm run build -- --outDir <temporary-directory>` passed outside the live distribution. Reviewed the tag filters and required attachment. No app code changed. Full hosted UI suite, GitHub Actions and publication were outside this local rehearsal.
- Check the hosted Chrome run and published asset on the next authorized milestone.
