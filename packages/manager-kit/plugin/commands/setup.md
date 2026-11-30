---
description: Set up or update your claude-manager-kit assistant home with the interactive wizard.
argument-hint: "[--home <path>]"
---

Help the user set up their claude-manager-kit assistant. Extra details from the user: $ARGUMENTS

The setup wizard is interactive. It asks questions, and for extra Claude accounts it hands the terminal to `claude` so the user can log in themselves. Do not run the real setup from here, because a tool call cannot answer its questions or complete a login.

1. Explain in two or three short sentences what setup does: it asks about the user, their setup type (solo, multi-account or multi-machine), their tools and how much autonomy the manager gets, then writes an assistant home folder.
2. Give the user this command to run in their own terminal (add `--home <path>` if they gave one):

   ```
   npx claude-manager-kit@1.1.0 setup
   ```

3. If they want a preview first, you may run `npx claude-manager-kit@1.1.0 setup --dry-run --yes` yourself. It writes into a temporary folder, uses every default, and runs no logins, ssh or clipboard. Show where it wrote the files.
4. If an assistant home already exists, suggest `/manager-kit:doctor` instead, or `npx claude-manager-kit@1.1.0 update` to refresh the playbook while keeping what the manager has learned.

Never ask for, read or type a password, token or API key. Accounts sign in with Claude's own login.
