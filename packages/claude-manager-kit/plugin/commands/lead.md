---
description: Start, continue, check, read or stop a lead job running on an extra Claude account or machine.
argument-hint: "status [job] | result <job> | stop <job> | start <lead> <job> <brief-file> | reply <job> <brief-file>"
---

Drive a claude-manager-kit lead job. The user's input: $ARGUMENTS

Map the request to one of these commands and run it:

```
npx claude-manager-kit@1.1.0 lead status [job]
npx claude-manager-kit@1.1.0 lead result <job>
npx claude-manager-kit@1.1.0 lead stop <job>
npx claude-manager-kit@1.1.0 lead start <lead> <job> <brief-file> [--model sonnet|opus|haiku] [--cwd <dir>]
npx claude-manager-kit@1.1.0 lead reply <job> <brief-file> [--model sonnet|opus|haiku]
```

Rules:

- With no input, run `lead status` and summarise every job (lead, status, last update).
- Before `start` or `reply`, run `npx claude-manager-kit@1.1.0 usage` and do not start new work on an account at or above 85 percent of its 5-hour window.
- A brief is a file. If the user describes the work in words, write the brief to a markdown file in the assistant home under `leads/<lead>/`, show it to the user, and start the job only after they confirm.
- Jobs run in the background. Their files are in `~/.claude-manager-kit/jobs/<job>/`. A result that ends with a `QUESTION:` line is a question from the lead, so show it to the user.
- Ask before `stop`, because it ends a running job.
