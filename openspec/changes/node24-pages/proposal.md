# Proposal

## Why
GitHub's generated branch Pages workflow uses a Node 20 action and emits a deprecation warning.

## What Changes
Keep publishing built assets with gh-pages -d dist. Add a manually dispatched repository workflow to upload the gh-pages branch and deploy it with current Node 24-compatible Pages actions. Trigger dispatch through npm postdeploy. Activating this requires the Pages source to use Actions and the github-pages environment to allow main.

## Capabilities
No application requirements change. This process-only change uses skip_specs.

## Impact
Pages automation, package scripts and deployment documentation. No app version bump or release tag. Preserve the domain, HTTPS, distribution branch and release workflow.
