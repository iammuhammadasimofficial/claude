# Changesets

Each package in `packages/` is versioned on its own with [changesets](https://github.com/changesets/changesets).

When you change a package, run `npm run changeset`, pick the package, pick patch, minor or major, and write one line about the change. Commit the file it creates.

On every push to `main`, the release workflow opens a "Version packages" pull request. Merging it bumps the versions, updates each CHANGELOG.md and publishes only the packages that changed.

`npm run version-packages` also copies the new version into each `plugin/.claude-plugin/plugin.json`, so the Claude directory sees a new version too.
