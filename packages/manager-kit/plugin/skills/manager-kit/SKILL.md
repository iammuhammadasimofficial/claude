---
name: manager-kit
description: Use when the user works with a claude-manager-kit assistant home, asks how their manager, leads, plan limits or ratings work, or wants to hand work to a lead on another Claude account or computer.
---

# Working with a claude-manager-kit assistant

claude-manager-kit turns the user's own Claude plan into a personal manager. The manager triages chat, mail and tickets, and hands hands-on work to "leads": background jobs on the user's other Claude accounts or computers. It learns from the user's good and bad ratings. Everything lives in plain files.

All commands run through the claude-manager-kit tool on the user's computer:

```
claude-manager-kit <command>
```

If the `claude-manager-kit` command is not found, tell the user that this plugin needs the claude-manager-kit tool, and that its README in the publisher's GitHub repository explains how to get it. Do not get it for them. This plugin is written for claude-manager-kit 1.1. If `claude-manager-kit --version` reports an older version, say that some commands may be missing.

## Recognise an assistant home

An assistant home is the folder the claude-manager-kit wizard created. `claude-manager-kit doctor` confirms it. Key parts:

- The manager playbook at the top of the home. The tool rewrites it on every refresh, so do not put lasting rules there.
- `rules.md`: triage rules and guardrails. The user owns it, and the tool never overwrites it.
- `memory/`: the manager's notebook and the ratings log, with the rule learned from each rating.
- `board/`: open work, done work, jobs and the latest plan limits.
- `leads/`: rules for every lead, plus a brief and a task list per lead.
- `tone/`: the user's tone model and examples.

The tool keeps lead job files outside the home. Read them through `lead status` and `lead result`.

## Commands

| Goal | Command | Plugin shortcut |
|---|---|---|
| Health check | `doctor` | `/manager-kit:doctor` |
| Plan limits | `usage` | `/manager-kit:usage` |
| Log a rating | `rate good\|bad "<what>" "<why>" --rule "<rule>"` | `/manager-kit:rate` |
| Lead jobs | `lead status\|result\|stop\|start\|reply ...` | `/manager-kit:lead` |
| Refresh playbook | `update` | none, run it directly |
| First run of the wizard | the user runs it in their own terminal | `/manager-kit:setup` |

Pass `--home <path>` when the current folder is not inside the assistant home and the tool cannot find it.

## How the manager should behave

- **Check limits before work.** Run `usage` before starting a lead. Do not start new work on an account at or above 85 percent of its 5-hour window.
- **Ratings are the learning loop.** Log every rating in the same turn. A good rating records what to repeat. A bad rating is unfinished until a concrete rule is written to `rules.md`, the playbook or the tone model. A good rating never widens autonomy. Only the user changes autonomy.
- **Respect autonomy modes.** Each area is "propose only", "reply when the context is known" or "act within guardrails". When unsure, propose.
- **Always ask first** for production deploys, payments and money, permissions and access, deleting data, messages to the senior people the user listed, and anything the user marked as sensitive.
- **Briefs are files.** Write the brief for a lead to `leads/<lead>/`, show it, and start the job after the user confirms.
- **Questions from leads.** A lead result that ends with a `QUESTION:` line needs an answer. Show it to the user, or answer it with `lead reply` when the answer is already known.

## Never

- Ask the user for private details such as account secrets.
- Add AI attribution lines to commits or pull requests.
- Run the interactive wizard through a tool call. Give the user the command to run in their own terminal instead.
