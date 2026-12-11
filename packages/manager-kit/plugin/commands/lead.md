---
description: Start, continue, check, read or stop a lead job running on an extra Claude account or machine.
argument-hint: "status [job] | result <job> | stop <job> | start <lead> <job> <brief-file> | reply <job> <brief-file>"
---

Drive a claude-manager-kit lead job. The user's input: $ARGUMENTS

Map the request to one of these commands and run it:

```
claude-manager-kit lead status [job]
claude-manager-kit lead result <job>
claude-manager-kit lead stop <job>
claude-manager-kit lead start <lead> <job> <brief-file>
claude-manager-kit lead reply <job> <brief-file>
```

Rules:

- If the `claude-manager-kit` command is not found, stop and tell the user that this plugin needs the claude-manager-kit tool on their computer, as its README in the publisher's GitHub repository explains.
- If the user asks for a particular model or working folder, run `claude-manager-kit help` and use the option it lists.
- With no input, run `lead status` and summarise every job (lead, status, last update).
- Before `start` or `reply`, run `claude-manager-kit usage` and do not start new work on an account at or above 85 percent of its 5-hour window.
- A brief is a file. If the user describes the work in words, write the brief to a markdown file in the assistant home under `leads/<lead>/`, show it to the user, and start the job only after they confirm.
- Jobs run in the background. Read their progress with `lead status` and `lead result`. A result that ends with a `QUESTION:` line is a question from the lead, so show it to the user.
- Ask before `stop`, because it ends a running job.
