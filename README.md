# Muhammad Asim's Claude plugins

Free, open source plugins for Claude. Each plugin lives in its own folder under `packages/`, has its own version, and can be installed from this repo as a Claude Code marketplace.

| Plugin | Claude plugin name | npm | What it does |
|---|---|---|---|
| [Feature Orchestra](packages/feature-orchestra) | `feature-orchestra` | [`feature-orchestra`](https://www.npmjs.com/package/feature-orchestra) | Multi-agent feature-delivery pipeline: 60 specialist agents take a feature from requirements to an open pull request, using your own tracker, hosting and observability tools. Formerly `claude-code-teams`. |
| [claude-manager-kit](packages/claude-manager-kit) | `manager-kit` | [`claude-manager-kit`](https://www.npmjs.com/package/claude-manager-kit) | Turns your Claude Code subscription into a manager that triages and routes work across accounts and machines. |
| [Tax Dost](packages/tax-dost) | `tax-dost` | [`tax-dost`](https://www.npmjs.com/package/tax-dost) | Helps people in Pakistan understand, prepare and file their income tax return. Unofficial, not affiliated with FBR. |

## Install

### In Claude Code (all plugins)

On Claude Code 2.1.275 or later, install a plugin in one step:

```
/plugin install feature-orchestra --marketplace iammuhammadasimofficial/claude
/plugin install manager-kit --marketplace iammuhammadasimofficial/claude
/plugin install tax-dost --marketplace iammuhammadasimofficial/claude
```

On older versions, add this repo as a marketplace once, then install the plugins you want:

```
/plugin marketplace add iammuhammadasimofficial/claude
/plugin install feature-orchestra@asim-plugins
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

## Tax Dost

Tax Dost is a free Claude plugin that helps people in Pakistan understand and prepare their income tax return with the Federal Board of Revenue (FBR), and walk through filing on IRIS. It is for salaried people, freelancers and IT exporters, and remote workers or people receiving money from abroad.

- **Not official.** Tax Dost is an independent community project. It is not a government project and is not affiliated with, endorsed by, or an official product of FBR or the Government of Pakistan.
- **Built on public sources.** Its knowledge comes from official documents that FBR publishes publicly on fbr.gov.pk, such as the Finance Act, the Income Tax Ordinance, FBR circulars and the withholding tax rate card. Links to every source are included, and copies of the official PDFs are in [`packages/tax-dost/official-docs/`](packages/tax-dost/official-docs).
- **Tax year covered.** The bundled references cover tax year 2026 (income from 1 July 2025 to 30 June 2026, Finance Act 2025). Rules change every year, so for any other year Tax Dost checks fbr.gov.pk first.
- **Privacy.** The plugin stores nothing and sends nothing anywhere. Claude may search fbr.gov.pk to check current-year rules. Tax details you share stay in your own Claude conversation.
- **Browser use.** Only with your permission. You log in yourself. Claude never types passwords and never submits the return.
- **Not professional advice.** Guidance only, not a substitute for a licensed tax practitioner. You are responsible for what you file.

**Why it exists.** I built Tax Dost to help people. I used it myself to prepare and file my own return, and I am sharing it so others can file correctly and on time and claim every legal relief they are entitled to. [Muhammad Asim](https://muhammadasim.com)

More in the [Tax Dost README](packages/tax-dost/README.md).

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

Built by [Muhammad Asim](https://muhammadasim.com).
