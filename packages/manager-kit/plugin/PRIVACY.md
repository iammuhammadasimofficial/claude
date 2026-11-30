# Manager Kit privacy policy

Last updated: 30 November 2026.

Manager Kit is a free, independent plugin for Claude that drives the claude-manager-kit command line tool.

## What the publisher collects

Nothing. The publisher, Muhammad Asim, runs no server for Manager Kit, has no accounts, and receives no data from you. Neither the plugin nor the claude-manager-kit tool has analytics, cookies or tracking, and the tool makes no network calls of its own.

## What is stored, and where

Everything is stored on your own computer, never on a server of the publisher:

- **Your assistant home folder** (the one you choose in the setup wizard): your profile (name, role, time zone, working hours), settings, a tone model with examples taken from your own sent messages, your ratings, and the manager's notes.
- **`~/.claude-manager-kit/`**: separate sign-in settings for any extra Claude accounts, and job files for lead jobs.

Account sign-ins use Claude's own login. Manager Kit never asks for, stores or prints passwords, tokens or API keys.

## What the plugin runs

The plugin's commands run `npx claude-manager-kit`, pinned to an exact version, on your computer. The first run downloads that package from the public npm registry.

## Other services

- **Claude:** your conversations and the work you hand to leads are processed by Claude under Anthropic's own terms and privacy policy: https://www.anthropic.com/legal/privacy
- **Your other computers:** lead jobs can run `claude` on machines you list, over SSH with your own keys. The brief for the job is sent to that machine and nowhere else.
- **Your connectors:** a manager you set up may use connectors you enable yourself, such as chat, mail or a ticket tracker. Those services are governed by their own policies.

## Children

Manager Kit is not intended for people under 18.

## Your choices

Delete your assistant home folder and `~/.claude-manager-kit/` to remove everything Manager Kit stored. Uninstall the plugin with `/plugin uninstall manager-kit`.

## Contact

Questions or concerns: https://github.com/iammuhammadasimofficial/claude/issues

## Changes

If this policy changes, the new version is published in this file with a new date.
