---
description: Create or refresh your claude-manager-kit assistant home with the interactive wizard.
argument-hint: "[--home <path>]"
---

Help the user create their claude-manager-kit assistant home. Extra details from the user: $ARGUMENTS

The setup wizard is interactive. It asks questions, and some steps need the user at the keyboard. Do not run the real wizard from here, because a tool call cannot answer its questions.

1. Explain in two or three short sentences what the wizard does: it asks about the user, their setup type (solo, multi-account or multi-machine), their tools and how much autonomy the manager gets, then writes an assistant home folder.
2. If the `claude-manager-kit` command is not found, stop. Tell the user that this plugin needs the claude-manager-kit tool on their computer, and that its README in the publisher's GitHub repository explains how to get it. Do not get it for them.
3. Give the user this command to run in their own terminal (add `--home <path>` if they gave one):

   ```
   claude-manager-kit setup
   ```

4. If they want a preview first, you may run `claude-manager-kit setup --dry-run --yes` yourself. It writes into a temporary folder, uses every default, and touches nothing else. Show where it wrote the files.
5. If an assistant home already exists, suggest `/manager-kit:doctor` instead, or `claude-manager-kit update` to refresh the playbook while keeping what the manager has learned.

Never ask the user for private details such as account secrets.
