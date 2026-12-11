---
description: Show plan usage for every Claude account and machine in your claude-manager-kit setup.
argument-hint: "[--json]"
---

Run this command and summarise it as a short table (account, where it runs, window, percent used, when it resets):

```
claude-manager-kit usage $ARGUMENTS
```

If the `claude-manager-kit` command is not found, stop. Tell the user that this plugin needs the claude-manager-kit tool on their computer, and that its README in the publisher's GitHub repository explains how to get it. Do not get it for them.

The command also saves the limits in the `board/` folder of the assistant home.

If any account is at or above 85 percent of its 5-hour window, say so clearly and suggest pausing new lead work on that account until the window resets.
