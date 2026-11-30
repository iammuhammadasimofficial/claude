# Feature Orchestra privacy policy

Last updated: 30 November 2026.

Feature Orchestra is a free, independent plugin for Claude Code that runs a team of specialist agents to deliver a feature.

## What the publisher collects

Nothing. The publisher, Muhammad Asim, runs no server for Feature Orchestra, has no accounts, and receives no data from you. The plugin has no analytics, no telemetry, no cookies and no tracking, and bundles no MCP servers.

## What the plugin does on your computer

Feature Orchestra is instructions for Claude plus three local hooks (bash scripts with no network access). The agents read and edit files in the project you open, and run the commands a feature needs, such as git, your package manager, tests and linters, under your usual Claude Code permissions. It stores working files in your project, for example plans, a knowledge base and team settings under `.claude/`. These stay in your repository.

## Other services

- **Claude:** your prompts and your code, as shared with Claude during a session, are processed under Anthropic's own terms and privacy policy: https://www.anthropic.com/legal/privacy
- **Tools you connect:** a ticket tracker, a design tool, an observability tool or a hosting platform, through MCP servers or command line tools you set up yourself. Those services are governed by their own policies.
- **Git and GitHub:** commands such as `git push` and `gh pr create` send your changes to the remote you already use.

## Children

Feature Orchestra is not intended for people under 18.

## Your choices

Uninstall the plugin with `/plugin uninstall feature-orchestra`. Delete the working files it created in your project to remove what it stored.

## Contact

Questions or concerns: https://github.com/iammuhammadasimofficial/claude/issues

## Changes

If this policy changes, the new version is published in this file with a new date.
