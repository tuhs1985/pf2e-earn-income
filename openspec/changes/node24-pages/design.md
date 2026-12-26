# Design

## Context
The live site is v2.1.0. Pages source is legacy gh-pages at /. The generated workflow's upload-artifact@v4 is the warning source. It cannot be edited in this checkout.

## Decisions
Keep npm predeploy and deploy unchanged and add postdeploy to dispatch pages.yml from main. The workflow checks out gh-pages using checkout@v6, verifies index.html and the existing CNAME, then uploads via upload-pages-artifact@v5.0.1. Its nested upload-artifact@v7 is Node 24. A separate deploy job uses deploy-pages@v5.0.1, which declares Node 24.

Only dispatch from main is eligible. Restrict permissions to contents read for upload, pages write and id-token write for deployment. Keep the github-pages environment and serialize Pages deployments. GitHub release eligibility and website deployment remain independent.

## Activation and recovery
After explicit publication authorization, merge the workflow through a PR. Inspect the environment's branch policies, retain the existing main and gh-pages permissions, and switch Pages build_type to workflow while retaining the custom domain and HTTPS. Run npm run deploy, then verify the hosted run, annotations and exact live asset bytes. If activation fails, retain the assets, restore build_type legacy with gh-pages at / and inspect the failure before retrying.

## Verification
Parse YAML, inspect official action runtime/dependency declarations and inspect the npm lifecycle commands without executing publication. The hosted workflow is the final evidence for absence of the warning.
