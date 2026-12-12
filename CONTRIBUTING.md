# Developer Docs

## Release

1. Run the `release` workflow on `main` with the version to release (e.g. `v1.17.0`)
2. The workflow builds, then in parallel runs e2e against the built artifact and creates a
   **draft** release with generated notes. No tag exists yet.
3. Check the e2e result, review/edit the notes and publish the draft. GitHub creates `vX.Y.Z` on publish, then the
   `release tags` workflow creates `vX.Y.Z-src` and moves `vX.Y` / `vX`
4. To abort, just delete the draft

## Update dependencies

```
$ npm run deps
```
