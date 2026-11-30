---
description: Check the health of your claude-manager-kit assistant, its accounts, machines, tools and recent ratings.
argument-hint: "[--home <path>]"
---

Run this command and summarise the result for the user:

```
npx claude-manager-kit@1.1.1 doctor $ARGUMENTS
```

- List anything marked as failing first, with the fix hint the tool printed.
- Point out bad ratings that have no rule yet, because the manager only learns from a bad rating once it writes a rule.
- If it says no assistant home was found, suggest `/manager-kit:setup`, or ask the user for the home folder and pass `--home <path>`.

Do not change any file yourself based on this report. Suggest the fix and let the user decide.
