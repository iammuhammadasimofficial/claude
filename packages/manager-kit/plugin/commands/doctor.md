---
description: Check the health of your claude-manager-kit assistant, its accounts, machines, tools and recent ratings.
argument-hint: "[--home <path>]"
---

Run this command and summarise the result for the user:

```
claude-manager-kit doctor $ARGUMENTS
```

- If the `claude-manager-kit` command is not found, stop. Tell the user that this plugin drives the claude-manager-kit tool, which they set up themselves by following the claude-manager-kit README in the publisher's GitHub repository. Do not set it up for them.
- List anything marked as failing first, with the hint the tool printed.
- Point out bad ratings that have no rule yet, because the manager only learns from a bad rating once it writes a rule.
- If it says no assistant home was found, suggest `/manager-kit:setup`, or ask the user for the home folder and pass `--home <path>`.

Do not change any file yourself based on this report. Suggest the change and let the user decide.
