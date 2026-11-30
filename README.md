# Muhammad Asim's Claude plugins

Free, open source plugins for Claude. Each plugin lives in its own folder under `packages/`, has its own version, and can be installed from this repo as a Claude Code marketplace.

| Plugin | Claude plugin name | npm | What it does |
|---|---|---|---|
| [Feature Orchestra](packages/feature-orchestra) | `feature-orchestra` | not on npm | Multi-agent feature-delivery pipeline: 60 specialist agents take a feature from requirements to an open pull request, using your own tracker, hosting and observability tools. Formerly `claude-code-teams`. |
| [Manager Kit](packages/manager-kit) | `manager-kit` | [`claude-manager-kit`](https://www.npmjs.com/package/claude-manager-kit) | Turns your Claude Code subscription into a manager that triages and routes work across accounts and machines. |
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
/plugin install feature-orchestra@muhammadasim-plugins
/plugin install manager-kit@muhammadasim-plugins
/plugin install tax-dost@muhammadasim-plugins
```

### From the Claude plugin directory

Manager Kit and Tax Dost are being submitted to the Claude plugin directory; once listed, you can also install them from there. Feature Orchestra is installed from this GitHub marketplace only: it ships hooks and helper scripts, which the directory accepts only from verified organizations.

### From npm

Each package also ships on npm. npm is not how you install the Claude plugins; it carries each plugin's files and, for Manager Kit and Tax Dost, a small command line helper.

```
npx claude-manager-kit        # Manager Kit setup wizard
npx tax-dost help             # Tax Dost helper: install the skill or zip it for claude.ai
```

## Feature Orchestra

Feature Orchestra is a multi-agent feature-delivery pipeline for Claude Code, built on Agent Teams. A lead agent conducts 60 specialist agents: one prompt goes through requirements and legacy analysis, a plan, a parallel frontend and backend build, parallel QA, security and performance reviews, and ends with an open pull request. It pauses only for real business decisions and the final merge, which always stays with you.

- **Works with your tools.** Tickets come from whatever tracker you use (Jira, ClickUp, Linear, Asana, Trello, Notion, GitHub Issues, Azure DevOps, or local markdown files). Hosting, observability, payments, marketing automation and supplier APIs are handled generically, with popular tools as examples.
- **Broad stack coverage.** 247 skills for Next.js and React, Angular, Vue and Nuxt, Svelte, Astro, React Native and Expo, Flutter, PostgreSQL, MySQL, MariaDB, MongoDB and Redis, AWS, Azure and Google Cloud, Terraform and Kubernetes, SEO and more. Most are vendored from official upstream sources with their licenses kept.
- **Quality gates.** Coverage gates, Playwright end-to-end tests, and QA, security and performance reviews loop until they pass, instead of asking you.
- **What it runs.** Three local hooks: a guard that blocks code edits on main in your primary checkout, a lint and type check before a task completes, and a knowledge base index refresh. No bundled MCP servers, no telemetry, no AI attribution in commits or pull requests.
- **Needs** Claude Code with Agent Teams enabled. Install with `/plugin install feature-orchestra --marketplace iammuhammadasimofficial/claude`, then run `/feature-orchestra:help`.

Formerly `claude-code-teams`. More in the [Feature Orchestra README](packages/feature-orchestra/plugin/README.md).

## Manager Kit

Manager Kit turns the Claude plan you already pay for into a personal manager. It triages your chat, mail and tickets, replies in your tone, sends hands-on work to parallel Claude accounts and machines, watches your plan limits, and learns from your good and bad ratings. It needs no API keys and makes no network calls of its own.

- **Two parts.** The npm package `claude-manager-kit` sets up the manager's home folder with a short wizard (`npx claude-manager-kit`). The Claude plugin `manager-kit` lets you drive it from Claude Code.
- **Commands.** `/manager-kit:setup`, `/manager-kit:doctor` (health check), `/manager-kit:usage` (plan limits for every account and machine), `/manager-kit:rate` (log a good or bad rating it learns from) and `/manager-kit:lead` (start, check or stop work on another account or machine).
- **Safe by default.** It starts in propose-only mode, keeps an always-ask list (production, money, access, deleting data), never asks for passwords or tokens, and puts no AI attribution in commits.
- **Works on** Windows, macOS and Linux, best in the Claude desktop app's Code tab.

More in the [Manager Kit plugin README](packages/manager-kit/plugin/README.md) and the [claude-manager-kit README](packages/manager-kit/README.md).

## Tax Dost

Tax Dost is a free Claude plugin that helps people in Pakistan understand and prepare their income tax return with the Federal Board of Revenue (FBR), and walk through filing on IRIS. It is for salaried people, freelancers and IT exporters, and remote workers or people receiving money from abroad.

- **Not official.** Tax Dost is an independent community project. It is not a government project and is not affiliated with, endorsed by, or an official product of FBR or the Government of Pakistan.
- **Built on public sources.** Its knowledge comes from official documents that FBR publishes publicly on fbr.gov.pk, such as the Finance Act, the Income Tax Ordinance, FBR circulars and the withholding tax rate card. Links to every source are included, and copies of the official PDFs are in [`packages/tax-dost/official-docs/`](packages/tax-dost/official-docs).
- **Tax year covered.** The bundled references cover tax year 2026 (income from 1 July 2025 to 30 June 2026, Finance Act 2025). Rules change every year, so for any other year Tax Dost checks fbr.gov.pk first.
- **Privacy.** The plugin stores nothing and sends nothing anywhere. Claude may search fbr.gov.pk to check current-year rules. Tax details you share stay in your own Claude conversation.
- **Browser use.** Only with your permission. You log in yourself. Claude never types passwords and never submits the return.
- **Not professional advice.** Guidance only, not a substitute for a licensed tax practitioner. You are responsible for what you file.

**Why it exists.** I built Tax Dost to help people. I used it myself to prepare and file my own return, and I am sharing it so others can file correctly and on time and claim every legal relief they are entitled to. [Muhammad Asim](https://muhammadasim.com)

To file with browser help, run `/tax-dost:file-iris browser` once your figures are ready (`/tax-dost:start`, then `/tax-dost:calculate`). Claude fills IRIS screen by screen after you confirm each one; you log in and you submit. Without a connected browser it falls back to guide mode.

More in the [Tax Dost README](packages/tax-dost/README.md).

## Repo layout

```
.claude-plugin/marketplace.json   Claude Code marketplace "muhammadasim-plugins"
packages/<name>/                  one package per plugin (feature-orchestra, manager-kit, tax-dost)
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

## About the author

I am Muhammad Asim, a software architect who works AI-native. I have been building software since 2012, and today I build with Claude Code, the Claude Agent SDK, MCP servers, plugins, skills and multi-agent teams. I share these plugins for free so others can use them too.

- Website: [muhammadasim.com](https://muhammadasim.com)
- GitHub: [iammuhammadasimofficial](https://github.com/iammuhammadasimofficial)
- LinkedIn: [iammuhammadasim](https://www.linkedin.com/in/iammuhammadasim/)
