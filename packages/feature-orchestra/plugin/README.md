# Feature Orchestra

Feature Orchestra is a multi-agent feature-delivery pipeline for Claude Code, built on **Agent Teams**. A lead agent conducts a team of 60 specialist agents: one prompt goes through requirements and legacy analysis, a plan, a parallel frontend and backend build, parallel QA, security and performance reviews, and ends with an open pull request. It only pauses for genuine business decisions and the final merge.

It works with your own tools. Tickets come from whatever tracker you use (Jira, ClickUp, Linear, Asana, Trello, Notion, GitHub Issues, Azure DevOps, or local markdown files). Hosting, observability, payments, marketing automation and supplier APIs are handled generically, with popular tools as examples. No MCP servers are bundled: connect the ones you already use.

Feature Orchestra was previously called **claude-code-teams**. See [Moving from claude-code-teams](#moving-from-claude-code-teams).

---

## In use

<img src="https://raw.githubusercontent.com/iammuhammadasimofficial/claude/main/packages/feature-orchestra/docs/illustrations/orchestrate-feature.png" alt="Illustration: /feature-orchestra:orchestrate-feature running a team through requirements, plan, build and review in the Claude desktop app" width="100%">

_These are illustrations of the plugin in the Claude desktop app's Code tab, not screenshots. Real output varies._

## Requirements

- **Claude Code**, recent enough for Agent Teams and `/plugin install ... --marketplace`.
- **git** on your PATH. The **GitHub CLI** (`gh`) is used for pull requests if it is installed.
- **Node.js 18+**, only if you run the helper scripts in `scripts/`.
- **bash**, for the three hooks (Git Bash on Windows, which Claude Code on Windows already needs).
- **Agent Teams enabled** (see step 1).

---

## Install

### 1. Enable agent teams

Add the experimental flag to your **user** settings file (`~/.claude/settings.json`, or `C:\Users\<you>\.claude\settings.json` on Windows):

```json
{
  "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" }
}
```

If the file already has an `"env"` block, add the key inside it.

### 2. Install the plugin

Inside Claude Code:

```
/plugin install feature-orchestra --marketplace iammuhammadasimofficial/claude
/reload-plugins
```

On older Claude Code versions, add the marketplace first, then install:

```
/plugin marketplace add iammuhammadasimofficial/claude
/plugin install feature-orchestra@muhammadasim-plugins
/reload-plugins
```

Check it loaded with `/feature-orchestra:help`.

Feature Orchestra is installed from this GitHub marketplace, not from the Claude plugin directory. It ships hooks and helper scripts, which the directory accepts only from verified organizations.

### 3. Connect your own tools (optional)

Feature Orchestra uses whatever MCP servers or CLIs are connected in your session, and degrades gracefully when one is missing:

| Need | Examples | Used by |
|---|---|---|
| Tracker | Jira, ClickUp, Linear, Asana, Trello, Notion, GitHub Issues (`gh`), Azure DevOps | tracker-workflows, tracker-ops, ticket commands, ba-analyst |
| Design | Figma MCP server or Figma's official plugin | figma-to-ui, prototype-builder, frontend-dev |
| Observability | Axiom, Datadog, Grafana, Sentry, New Relic, Honeycomb, CloudWatch, Elastic | observability-triage, incident and debugging agents |
| Hosting | Vercel, Netlify, AWS, Google Cloud, Azure, Render, Fly.io, Cloudflare | devops-platform |

With no tracker connected, tickets are kept as local markdown files in the project.

---

## What this plugin runs, reads and sends

- **Agents and skills** are instructions for Claude. They read and edit files in the project you open, and run the commands a feature needs (git, your package manager, tests, linters, Playwright), with your usual Claude Code permissions.
- **Three hooks run locally** (bash scripts in `scripts/`, called through `${CLAUDE_PLUGIN_ROOT}`):
  - `worktree-guard.sh` before Edit and Write: blocks code edits on main or develop in the primary checkout.
  - `kb-sync.sh` after Edit and Write: refreshes the `/kb` navigation file when a knowledge base page changes.
  - `task-gate.sh` when a task completes: runs the project's lint and type checks and blocks completion if they fail.
  The hooks make no network calls.
- **Helper scripts** in `scripts/` run only when you or an agent call them (see [Scripts](#scripts-scripts-run-with-nodebash)).
- **Network:** the plugin itself sends nothing anywhere. Agents reach outside services only through the tools you connect (tracker, design, observability, hosting) and through commands such as `git push` and `gh pr create`, which follow the push-once policy of the `git-ops` agent.
- **No bundled MCP servers, no telemetry, no credentials.** Never paste tokens into a prompt; connect tools through their own sign-in.
- **Pull requests carry no AI attribution lines.**

---

## Privacy

The publisher collects no data. Read the full [privacy policy](https://github.com/iammuhammadasimofficial/claude/blob/main/packages/feature-orchestra/plugin/PRIVACY.md).

## Moving from claude-code-teams

The plugin used to be called `claude-code-teams` and lived in its own repository. Names starting with `claude-` are reserved for Anthropic, so it was renamed to fit the Claude plugin directory. To switch:

```
/plugin uninstall claude-code-teams@claude-code-teams
/plugin install feature-orchestra --marketplace iammuhammadasimofficial/claude
/reload-plugins
```

Commands change from `/claude-code-teams:<command>` to `/feature-orchestra:<command>`. A few components were renamed to be tool-agnostic: `clickup-ops` is now `tracker-ops`, `devops-vercel` is `devops-platform`, `axiom-triage` is `observability-triage`, and the Paymob, WebEngage and LiteAPI skills are now `payments-integration`, `marketing-automation-integration` and `supplier-api-integration`. Saved teams in `.claude/team.json` keep working; re-run `/feature-orchestra:agent-team-orc` if a team lists a renamed agent.

## Updating

```
/plugin marketplace update muhammadasim-plugins
/reload-plugins
```

## Permissions on macOS and Linux

The hook scripts are committed with the executable bit set. If a hook ever reports `permission denied`, run `chmod +x` on the plugin's `scripts/*.sh` files.

---

## Running a feature

> [!IMPORTANT]
> **Launch it right, or it won't be autonomous.** Open your Claude Code terminal **in the root folder of the target project** (not a subfolder, not this plugin repo), and start it in **bypass-permissions mode** — e.g. `claude --dangerously-skip-permissions`, or set `"permissions": { "defaultMode": "bypassPermissions" }` in the *project's* `.claude/settings.json`. Bypass mode lets the team run its own commands (git, npm, playwright, worktrees, scripts) unattended instead of pausing on per-tool permission prompts. Only use bypass mode in repos you trust.

With the terminal opened at the project root in bypass-permissions mode:

```
/feature-orchestra:orchestrate-feature Order history page, legacy source ../legacy-app, requirements in ticket PROJ-123
```

Or just describe the feature in natural language; the lead follows the same pipeline and runs it hands-off to an open PR. The **final PR merge stays with you**; everything up to the open PR is automatic. Quality gates (≥90%/100% coverage, zero blockers, tests green) are enforced by looping, not by asking you.

**Models are pre-configured per agent** and deliberately tiered to keep weekly Opus usage low without dropping quality: Opus for the 5 judgment-critical agents only, Sonnet for all implementation and analysis, Haiku for mechanical plumbing. See [Agent roster](#agent-roster) for the full table. Override in an agent's frontmatter if you want.

**First time in a repo:** run `/feature-orchestra:agent-team-orc` once to pick a roster and save the team (`.claude/team.json`, commit it). After that every `orchestrate-feature`/`review-pr` uses it.

---

## Commands

Type these in Claude Code. Run any command **bare** (no args) for a guided wizard; natural language ("list my teams", "review PR 142") works too.

| Command | What it does |
|---|---|
| `/feature-orchestra:agent-team-orc` | Team wizard — create / list / show / rename / delete a team for this project |
| `/feature-orchestra:orchestrate-feature team <name>: <feature + docs>` | Full **autonomous** pipeline: BA/legacy → plan → parallel build → test wave (90%/100% coverage + Playwright) → QA/security/perf reviews → PR → cleanup. Only stops for genuine business decisions and the final merge |
| `/feature-orchestra:review-pr team <name>: <pr#> [module]` | Multi-agent PR review with KB parity; consolidated BLOCKER/MAJOR/MINOR verdict |
| `/feature-orchestra:pr-review-fix team <name>: <pr#> [module]` | Review a PR AND fix it until it's ready to merge: collects bot comments, unresolved human comments, failing checks and conflicts, fixes only inside the PR's own files, asks about anything business-related or ambiguous, shows fixes before pushing, re-checks, approves (or comments "ready to merge" on your own PR) and asks you to merge. Never merges |
| `/feature-orchestra:figma-to-ui <figma-url>` | Figma design → implemented UI. Pulls design context/tokens via the Figma MCP, maps them onto the project's **existing** design system, implements per framework, then verifies with Playwright screenshots against the design and reports deliberate deviations |
| `/feature-orchestra:observability-triage [service or dataset] [window]` | Pulls real production errors from whatever observability tool is connected (Axiom, Datadog, Grafana, Sentry and others), groups them by signature, ranks by user impact and regression since the last deploy, and root-causes each with the queries used as evidence |
| `/feature-orchestra:kb [module]` | Build the full product knowledge base and its browsable `/kb` viewer, in the project's **own stack** (not a separate docs site). Bare = full build; with a module name = add or refresh just that module. Sources from `knowledge-base/`, FRDs and the code; writes Markdown to `.claude/knowledgebase/`; new pages appear with no code change. `/kb` is **absent in production**, open elsewhere |
| `/feature-orchestra:status` | Running teams/agents + task progress (read-only, terminal) |
| `/feature-orchestra:help` | Full command/skill/script/hook reference |

### Skills (247 — model-invoked; force one with `/feature-orchestra:<skill>`)
The lead auto-loads whichever skills fit the task. Most skills are vendored from upstream sources (see [Skill provenance](#skill-provenance)); the pipeline, ticket, integration and triage skills are this plugin's own.

| Area | Skills |
|---|---|
| Next.js / React | nextjs-app-router-patterns, nextjs-typescript, next-dev-loop, next-cache-components-optimizer, react-best-practices, react-state-management, tailwind-design-system, composition-patterns |
| Angular | 12 skills — angular-developer, angular-signals, angular-forms, angular-routing, angular-http, angular-di, angular-directives, angular-ssr, angular-testing, angular-tooling, angular-component, angular-new-app |
| Vue / Nuxt | 13 — vue-best-practices, vue-debug-guides, vue-pinia/router/testing/options-api/jsx-best-practices, vue-adaptable-composable, vueuse-functions, pinia, nuxt, nuxt-ui, nitro |
| Svelte / Astro | svelte-core-bestpractices, svelte-code-writer, astro-framework, astro-learning |
| React Native / Expo | react-native-best-practices (+tv, +brownfield), expo-* (11), eas-* (4), react-navigation, upgrading-react-native, assess-react-native-migration, create-react-native-library |
| Flutter / Dart | 22 — flutter-* (10) and dart-* (12) |
| Databases | mongodb-* (3), redis-* (3), postgresql-optimization, postgresql-code-review, postgres-operations, mysql-operations, vitess-scaling, mariadb-* (6), mysql-to-mariadb, oracle-to-mariadb, sql-optimization, sql-code-review, database-migration |
| Cloud | AWS (launch-with-aws, aws-* ×6, amazon-* ×3, rds-oss, querying-aws-cloudwatch), Azure (azure-* ×10), GCP (cloud-run-basics, cloud-sql-basics, alloydb-basics, gke-cluster-creation, google-cloud-* ×4, cloud-logging-configuration-basics) |
| IaC / CI / shell | terraform-* (5), multi-stage-dockerfile, github-actions-hardening, github-actions-efficiency, bash-pro, linux-shell-scripting, powershell-windows |
| Observability | axiom-sre, axiom-alerting, axiom-dashboards, axiom-query-metrics, axiom-metrics-chart, axiom-cost-control, axiom-spl-to-apl, axiom-writing-evals, sentry-security-review |
| SEO / web quality | seo-audit, seo-technical, seo-schema-markup, seo-content-strategy, ai-seo, programmatic-seo, core-web-vitals, web-performance, web-accessibility, web-quality-audit, web-quality-best-practices, web-design-guidelines, responsive-design, design-system-patterns, frontend-design |
| Build tooling | vite, vitest, unocss, vitepress, tsdown, pnpm, turborepo |
| Legacy / backend | laravel-* (5), php-best-practices, nestjs-best-practices, better-auth-* (4), architecture-patterns, api-design-principles, codebase-design, domain-modeling |
| Integrations | payments-integration, marketing-automation-integration, supplier-api-integration |
| Security | security-audit, sast-configuration, gha-security-review, pci-compliance, threat-mitigation-mapping |
| Delivery | release-readiness, user-stories |
| Tickets (any tracker) | tracker-workflows (Jira, ClickUp, Linear, Notion, GitHub Issues, local files), pickup-ticket, raise-ticket, verify-ticket, signoff-ticket, autopilot |
| Process | kb-builder, product-kb, plan-lifecycle, writing-plans, executing-plans, to-spec, to-tickets, frd-builder, commit, pr-writer, tracker-workflows, git-worktree-discipline |

Full list: `/feature-orchestra:help`, or `ls skills/`.

### MCP servers

None are bundled. Connect your own tracker, design, observability and hosting servers or CLIs; see [Connect your own tools](#3-connect-your-own-tools-optional). For Figma, Figma publishes its own Claude Code plugin with first-party skills at [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide); install it from there if you do design-to-code work.

### Scripts (`scripts/`, run with node/bash)
| Script | Purpose |
|---|---|
| `node scripts/teams-monitor.mjs [--watch\|--json]` | Terminal view of running teams |
| `bash scripts/worktree.sh new <feature> [base] \| list \| remove <feature>` | Worktree + unique dev port |
| `bash scripts/coverage-gate.sh [base-branch]` | Blocks PR below 90% coverage |
| `node scripts/kb-index.mjs [--check]` | Rebuild the `/kb` nav manifest; `--check` fails on drift (CI gate) |
| `node scripts/kb-screenshots.mjs [baseURL]` | Playwright screenshots for the product KB |

### Hooks (always on)
- **worktree-guard** — blocks code edits on main/develop in the primary checkout (config/docs exempt).
- **task-gate** — blocks task completion if lint/typecheck fail.
- **kb-sync** — refreshes the `/kb` nav manifest whenever a file under `.claude/knowledgebase/` is written, so the KB can never drift behind its content. Silent unless it changed; never blocks a tool call.

---

## Monitoring

- Default (all OS): in-process panel — ↑/↓ selects a teammate, Enter opens its transcript, Esc interrupts, Ctrl+T toggles the task list.
- macOS/Linux optional split panes: install tmux, then `claude --teammate-mode auto` (or set `"teammateMode": "auto"`). Not supported in Windows Terminal — Windows devs use in-process mode or WSL+tmux.

## Layout expected in each project repo

```
knowledge-base/<module>/   # parity contract (kb-builder skill format)
plans/upcoming|in-progress|done/
CLAUDE.md                  # project conventions — teammates load it automatically
```

## Notes

- Agent Teams is experimental: if the terminal dies, in-process teammates are lost. All state (KB, plans, tasks) lives on disk, so re-run the skill and continue.
- Token cost scales per teammate. The pipeline runs phases sequentially and only parallelizes where it pays (FE+BE, the three reviewers).
- One feature = one worktree = one team. Multiple features → multiple lead sessions.

## Agent roster (60)

The lead spawns only what the feature needs — **3–5 active teammates max**. A specialist *replaces* a generalist in the wave; it doesn't stack on top. Adding agents to the plugin costs nothing until one is spawned.

**Core pipeline (13)** — ba-analyst, legacy-analyst, planner, prototype-builder, frontend-dev, backend-dev, integrations-dev, unit-test-engineer, e2e-playwright, qa-reviewer, security-reviewer, performance-reviewer, devops-platform.

**Specialists (47)**, spawned on demand:

| Area | Agents |
|---|---|
| Database | database-architect, database-optimizer, sql-pro |
| Mobile | mobile-developer, flutter-expert, ios-developer |
| Cloud / infra | cloud-architect, kubernetes-architect, terraform-specialist, deployment-engineer, devops-troubleshooter, observability-engineer, incident-responder |
| Data / AI | data-engineer, data-scientist, ai-engineer, ml-engineer |
| Quality | code-reviewer, architect-review, debugger, error-detective, test-automator, tdd-orchestrator, accessibility-expert |
| Docs / design | api-documenter, docs-architect, ui-ux-designer |
| Languages | typescript-pro, javascript-pro, python-pro, php-pro, golang-pro, java-pro, csharp-pro, rust-pro, shell-pro |
| Frameworks | django-pro, fastapi-pro, graphql-architect |
| SEO / growth | seo-structure-architect, seo-keyword-strategist, seo-meta-optimizer, seo-content-writer, seo-content-auditor, content-marketer |
| Ops (mechanical) | git-ops, tracker-ops |

`database-architect`/`database-optimizer`/`sql-pro` and `backend-dev` have a documented handoff in both directions: backend-dev sends access patterns and slow-query plans; the database agents return the schema, index plan and migration steps, and never edit application code themselves.

### Model and effort tiering

Tiered to hold weekly Opus usage down without dropping quality. **Opus is 5 of 60 agents** — reserved for work where a wrong judgement is expensive and the volume is low. Everything that scales with feature size runs Sonnet. Plumbing runs Haiku. Agent frontmatter uses the `opus` / `sonnet` / `haiku` aliases, which Claude Code resolves to the latest model in each family (currently **Opus 5.5**, **Sonnet 5.5** and **Haiku 4.5**), so new releases are picked up without editing agents. **Opus 5.5 is the ceiling: no agent runs on Fable**, and `inherit` is not allowed (it would pick up the session model, which may be Fable).

| Tier | Count | Agents |
|---|---|---|
| **Opus / high** | 5 | planner, qa-reviewer, security-reviewer, architect-review, incident-responder |
| **Sonnet / high** | 43 | all implementation, analysis, database, cloud, mobile, data/AI, quality and language agents |
| **Sonnet / medium** | 8 | seo-keyword-strategist, seo-meta-optimizer, seo-content-writer, seo-content-auditor, content-marketer, api-documenter, docs-architect, shell-pro |
| **Sonnet / low** | 1 | prototype-builder (throwaway output) |
| **Haiku / low** | 3 | git-ops, tracker-ops, devops-platform |

**Send mechanical work to Haiku.** `git-ops` handles staging, commit messages, branch creation, pushes, PR opening and worktree setup/teardown. `tracker-ops` handles task reads/updates, status transitions, comments and screenshot/attachment uploads. Neither has design authority — both have explicit escalation limits (merge conflicts, history rewrites, failing gates, ambiguous requirements, destructive operations) and hand back rather than guessing. Keeping this traffic off Sonnet/Opus is where most of the token saving comes from, because it is the highest-volume work in a run.

## Skill provenance

Most skills are vendored from an upstream source, with a `<!-- Vendored from ... -->` comment and a `license:` field in their front matter, so upstream fixes can be re-synced. The pipeline, ticket, integration and triage skills (for example `orchestrate-feature`, `tracker-workflows`, `payments-integration`, `observability-triage`) are written for this plugin. A few vendored files carry small local changes so the plugin passes the Claude plugin directory checks: example credentials in the security skills were replaced with placeholders, upstream build scripts were removed from `nestjs-best-practices`, unpinned `uv run` and `uvx` examples were pinned or replaced with `python3`, attack examples in the security skills (reverse shells, download-and-run commands, credential file reads) were rewritten as plain descriptions so package registries do not mistake them for live payloads, and the agents were made tool-agnostic. Sources include the official first-party repos for Angular, Vue, Nuxt, Svelte, Expo, Flutter, Dart, MariaDB, PlanetScale, AWS, Microsoft/Azure, Google Cloud, HashiCorp, GitHub and Axiom, plus `wshobson/agents` for the agent definitions.

Licenses are **mixed** and attributed per file — check the frontmatter before reusing a skill outside this repo:

| License | Applies to |
|---|---|
| MIT | most skills; all agents (`wshobson/agents`) |
| Apache-2.0 | AWS (`aws/agent-toolkit-for-aws`), GCP (`google/skills`) |
| BSD-3-Clause | Flutter (`flutter/agent-plugins`), Dart (`dart-lang/skills`) — clause 3 forbids implying Flutter/Google endorsement |
| MPL-2.0 | Terraform (`hashicorp/agent-skills`) — weak file-level copyleft; keep modifications to those files MPL and retain notices |

One caveat worth knowing: **`vercel-labs/agent-skills` ships no `LICENSE` file** — MIT is asserted only in its README and in some of its skills' own frontmatter. We record those as MIT on that basis (`vercel-optimize`, `web-design-guidelines`, `react-best-practices`, `composition-patterns`, `nextjs-typescript`). Every other source has a real LICENSE file, verified at vendoring time.

Re-syncing a skill means re-copying from upstream and updating the synced date — review the upstream diff first. The test suite enforces that every vendored skill keeps a `license:` field and a `Vendored from … — synced <date>` comment, so attribution can't silently rot.

## Works well with

These are separate projects you can install next to this plugin. They are linked, not bundled:

- [anthropics/skills](https://github.com/anthropics/skills): Anthropic's skill collection (documents, skill authoring, MCP building and more).
- [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official): official plugins for plugin development, code review and security guidance.
- [google-chat-mcp-local](https://www.npmjs.com/package/google-chat-mcp-local): a local Google Chat MCP server by the same author.

Run `claude plugin validate` on any plugin you edit, and `claude plugin eval` to test skills.

## About the author

I am Muhammad Asim, a software architect who works AI-native. I have been building software since 2012, and today I build with Claude Code, the Claude Agent SDK, MCP servers, plugins, skills and multi-agent teams. I share these plugins for free so others can use them too.

- Website: [muhammadasim.com](https://muhammadasim.com)
- GitHub: [iammuhammadasimofficial](https://github.com/iammuhammadasimofficial)
- LinkedIn: [iammuhammadasim](https://www.linkedin.com/in/iammuhammadasim/)
