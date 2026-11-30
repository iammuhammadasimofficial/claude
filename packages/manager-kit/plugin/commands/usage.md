---
description: Show plan usage for every Claude account and machine in your claude-manager-kit setup.
argument-hint: "[--json]"
---

Run this command and summarise it as a short table (account, where it runs, window, percent used, when it resets):

```
npx claude-manager-kit@1.1.1 usage $ARGUMENTS
```

The command also writes `board/limits.json` in the assistant home.

If any account is at or above 85 percent of its 5-hour window, say so clearly and suggest pausing new lead work on that account until the window resets.
