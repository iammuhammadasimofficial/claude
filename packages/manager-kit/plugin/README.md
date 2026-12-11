# Manager Kit

Manager Kit is the Claude Code plugin for claude-manager-kit. claude-manager-kit turns the Claude plan you already pay for into a personal manager. It triages your chat, mail and tickets, replies in your tone, sends hands-on work to parallel Claude accounts and machines, watches your plan limits, and learns from your good and bad ratings. It works with the Claude plan you already have.

This plugin lets you run that manager from inside Claude Code with slash commands, and teaches Claude how an assistant home works.

## Before you start

The plugin drives the claude-manager-kit command line tool on your computer. Set up that tool first by following the claude-manager-kit README in the publisher's GitHub repository. The plugin is written for claude-manager-kit 1.1 and does not set the tool up for you.

## Commands

| Command | What it does |
|---|---|
| `/manager-kit:setup` | Explains the setup wizard and gives you the command to run in your own terminal. It can run a dry-run preview into a temporary folder. |
| `/manager-kit:doctor` | Checks your accounts, machines, tools and recent ratings. |
| `/manager-kit:usage` | Shows plan usage for every account and machine, and saves `board/limits.json`. |
| `/manager-kit:rate` | Logs a good or bad rating, with a rule for every bad one, to `memory/ratings.jsonl`. |
| `/manager-kit:lead` | Starts, continues, checks, reads or stops a lead job on an extra account or machine. |

The `manager-kit` skill loads when you work in an assistant home or ask about your manager, leads, limits or ratings.

## What this plugin runs, reads and sends

- **Runs:** only the claude-manager-kit tool with the subcommands above. Claude asks for your permission before each command, as usual.
- **Reads and writes:** files in your assistant home (the folder with `manager-kit.json`) and in the claude-manager-kit folder in your home directory, where lead jobs keep their files.
- **Sends:** nothing itself. claude-manager-kit makes no network calls of its own. Lead jobs run Claude on your other accounts, or on your other machines over SSH with the access you already have, so your Claude conversations go to Anthropic as they always do.
- **Never:** asks you for sign-in details, and never runs the interactive setup for you.
- **Nothing runs on its own.** The plugin only acts when you use one of its commands or ask Claude about your manager.

## Privacy

The publisher collects no data. The full privacy policy is in `PRIVACY.md` in this plugin.

## More

Full documentation, the setup wizard, safety model and platform notes are in the claude-manager-kit README in the publisher's GitHub repository.

## License

MIT. Built by Muhammad Asim.

## About the author

I am Muhammad Asim, a software architect who works AI-native. I have been building software since 2012, and today I build with Claude Code, the Claude Agent SDK, MCP servers, plugins, skills and multi-agent teams. I share these plugins for free so others can use them too.
