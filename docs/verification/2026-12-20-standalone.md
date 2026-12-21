# Standalone release verification

Base main 41ad243. No tags or GitHub releases existed when checked. The package and lockfile identify version 2.0.0.

The standalone test failed with a missing file before implementation. The builder rejected v2.0.1 against 2.0.0. After building, an isolated offline Edge session opened the versioned file at 375px and verified a rolled success for 5 cp, the sheet preview, page width and absence of additional requests or page errors.

The workflow parsed as YAML. All 42 unit tests, lint, strict OpenSpec validation and the Git whitespace check passed. No hosted workflow or publication was attempted. File storage and clipboard behavior across browsers remain environment dependent.

## Release follow-up

[Run 50707912744](https://github.com/tuhs1985/pf2e-earn-income/actions/runs/50707912744) published v2.0.0. Its downloaded asset passed the offline Edge test. The run flagged Node 20 action runtimes. The follow-up updates checkout and setup-node to v6 while retaining Node 22 for the app build. The next release tag will exercise the updated actions.
