---
description: Set up or update your claude-manager-kit assistant home with the interactive wizard.
argument-hint: "[--home <path>]"
---

Help the user set up their claude-manager-kit assistant. Extra details from the user: $ARGUMENTS

The setup wizard is interactive. It asks questions, and for extra Claude accounts it opens Claude so the user can sign in themselves. Do not run the real setup from here, because a tool call cannot answer its questions or complete a sign-in.

1. Explain in two or three short sentences what setup does: it asks about the user, their setup type (solo, multi-account or multi-machine), their tools and how much autonomy the manager gets, then writes an assistant home folder.
2. This plugin drives the claude-manager-kit tool, which the user sets up themselves. If the `claude-manager-kit` command is not found, point them to the claude-manager-kit README in the publisher's GitHub repository, which explains how to get it. Do not set it up for them.
3. Give the user this command to run in their own terminal (add `--home <path>` if they gave one):

   ```
   claude-manager-kit setup
   ```

4. If they want a preview first, you may run `claude-manager-kit setup --dry-run --yes` yourself. It writes into a temporary folder, uses every default, and runs no sign-ins, ssh or clipboard. Show where it wrote the files.
5. If an assistant home already exists, suggest `/manager-kit:doctor` instead, or `claude-manager-kit update` to refresh the playbook while keeping what the manager has learned.

Never ask the user for sign-in details of any kind. Accounts sign in through Claude's own login.
