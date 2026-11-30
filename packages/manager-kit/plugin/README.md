# Manager Kit

Manager Kit is the Claude Code plugin for [claude-manager-kit](https://www.npmjs.com/package/claude-manager-kit). claude-manager-kit turns the Claude plan you already pay for into a personal manager. It triages your chat, mail and tickets, replies in your tone, sends hands-on work to parallel Claude accounts and machines, watches your plan limits, and learns from your good and bad ratings. It needs no API keys.

This plugin lets you run that manager from inside Claude Code with slash commands, and teaches Claude how an assistant home works.

## In use

<img src="https://raw.githubusercontent.com/iammuhammadasimofficial/claude/main/packages/manager-kit/docs/illustrations/usage-and-leads.png" alt="Illustration: /manager-kit:usage and /manager-kit:lead status showing plan limits and lead jobs in the Claude desktop app" width="100%">

_These are illustrations of the plugin in the Claude desktop app's Code tab, not screenshots. Real output varies._

## Install

```
/plugin install manager-kit --marketplace iammuhammadasimofficial/claude
```

On Claude Code older than 2.1.275, run `/plugin marketplace add iammuhammadasimofficial/claude` first, then `/plugin install manager-kit@muhammadasim-plugins`.

You need Node 18 or later. The first time a command runs, `npx` downloads the claude-manager-kit package from the npm registry.

## Commands

| Command | What it does |
|---|---|
| `/manager-kit:setup` | Explains the setup wizard and gives you the command to run in your own terminal. It can run a dry-run preview into a temporary folder. |
| `/manager-kit:doctor` | Checks your environment, accounts, machines, tools and recent ratings. |
| `/manager-kit:usage` | Shows plan usage for every account and machine, and saves `board/limits.json`. |
| `/manager-kit:rate` | Logs a good or bad rating, with a rule for every bad one, to `memory/ratings.jsonl`. |
| `/manager-kit:lead` | Starts, continues, checks, reads or stops a lead job on an extra account or machine. |

The `manager-kit` skill loads when you work in an assistant home or ask about your manager, leads, limits or ratings.

## What this plugin runs, reads and sends

- **Runs:** only `npx claude-manager-kit@1.1.1` with the subcommands above. The version is pinned. Claude asks for your permission before each command, as usual.
- **Downloads:** the claude-manager-kit package from the public npm registry, the first time `npx` needs it.
- **Reads and writes:** files in your assistant home (the folder with `manager-kit.json`) and in `~/.claude-manager-kit/` (account settings and job files).
- **Sends:** nothing itself. claude-manager-kit makes no network calls of its own. Lead jobs run `claude` on your other accounts, or on your other machines over SSH with your own keys, so your Claude conversations go to Anthropic as they always do.
- **Never:** asks for, stores or prints passwords, tokens or API keys. It never runs the interactive setup or login for you.
- **No hooks, no MCP servers, no browser use.**

## Privacy

The publisher collects no data. Read the full [privacy policy](https://github.com/iammuhammadasimofficial/claude/blob/main/packages/manager-kit/plugin/PRIVACY.md).

## More

Full documentation, the setup wizard, safety model and platform notes are in the [claude-manager-kit README](https://github.com/iammuhammadasimofficial/claude/tree/main/packages/manager-kit#readme).

## License

MIT. Built by [Muhammad Asim](https://muhammadasim.com).

## About the author

I am Muhammad Asim, a software architect who works AI-native. I have been building software since 2012, and today I build with Claude Code, the Claude Agent SDK, MCP servers, plugins, skills and multi-agent teams. I share these plugins for free so others can use them too.

- Website: [muhammadasim.com](https://muhammadasim.com)
- GitHub: [iammuhammadasimofficial](https://github.com/iammuhammadasimofficial)
- LinkedIn: [iammuhammadasim](https://www.linkedin.com/in/iammuhammadasim/)
