# Developer Docs

## Release

1. Run the `release` workflow on `main` with the version to release (e.g. `v1.17.0`)
2. The workflow builds, then in parallel runs e2e against the built artifact and creates a
   **draft** release with generated notes. No tag exists yet.
3. Check the e2e result and review/edit the draft notes. **Do not publish the draft yourself.**
4. Approve the `publish` job (`release` environment) in the workflow run. It creates `vX.Y.Z` /
   `vX.Y.Z-src`, moves `vX.Y` / `vX` atomically, then publishes the draft
5. To abort, reject the `publish` job and delete the draft

## Update dependencies

```
$ npm run deps
```
