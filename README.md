# Muhammad Asim's Claude plugins

Free, open source plugins for Claude. Each plugin lives in its own folder under `packages/`, has its own npm package and its own version, and can be installed from this repo as a Claude Code marketplace.

| Plugin | Claude plugin name | npm | What it does |
|---|---|---|---|
| [claude-manager-kit](packages/claude-manager-kit) | `manager-kit` | [`claude-manager-kit`](https://www.npmjs.com/package/claude-manager-kit) | Turns your Claude Code subscription into a manager that triages and routes work across accounts and machines. |
| [Tax Dost](packages/tax-dost) | `tax-dost` | [`tax-dost`](https://www.npmjs.com/package/tax-dost) | Helps people in Pakistan understand, prepare and file their income tax return. Unofficial, not affiliated with FBR. |

## Install

### In Claude Code (all plugins)

On Claude Code 2.1.275 or later, install a plugin in one step:

```
/plugin install manager-kit --marketplace iammuhammadasimofficial/claude
/plugin install tax-dost --marketplace iammuhammadasimofficial/claude
```

On older versions, add this repo as a marketplace once, then install the plugins you want:

```
/plugin marketplace add iammuhammadasimofficial/claude
/plugin install manager-kit@asim-plugins
/plugin install tax-dost@asim-plugins
```

### From the Claude plugin directory

Once a plugin is listed in the Claude plugin directory, you can also install it from there.

### From npm

Each package also ships on npm. See the package README for what its command line tool does.

```
npm install -g claude-manager-kit
npx tax-dost help
```

## Repo layout

```
.claude-plugin/marketplace.json   Claude Code marketplace "asim-plugins"
packages/<name>/                  one npm package per plugin
packages/<name>/plugin/           the Claude plugin folder (what Claude loads)
scripts/check-plugins.mjs         checks every plugin against the Claude directory rules
scripts/validate-plugins.mjs      runs `claude plugin validate` on every plugin
.changeset/                       independent versions per package
.github/workflows/                validate on every pull request, release on main
```

## Working on this repo

```
npm install
npm run check       # Claude directory rules
npm run validate    # claude plugin validate (needs the Claude Code CLI)
npm test
npm run changeset   # describe a change before you open a pull request
```

Releases are automatic. Merging the "version packages" pull request publishes only the packages that changed, and raises the version in each changed `plugin.json` too.

To add a plugin: create `packages/<name>/` with a `plugin/` folder, add one entry to `.claude-plugin/marketplace.json`, add a changeset, and make sure `npm run check` passes.

## License

MIT. See [LICENSE](LICENSE).

Built by [Muhammad Asim](https://muhammad-asim.com).
