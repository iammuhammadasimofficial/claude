---
description: Log a good or bad rating that your claude-manager-kit manager learns from.
argument-hint: "good|bad \"<what>\" [\"<why>\"] [--rule \"<rule>\"]"
---

Log a rating for the manager. The user's input: $ARGUMENTS

1. Work out three things from the input: `good` or `bad`, what was rated, and why. Ask one short question only if `good` or `bad` is missing.
2. For a bad rating, write one concrete rule that would stop the mistake from happening again, and confirm it with the user in one line.
3. Run the command, quoting each value:

   ```
   npx claude-manager-kit@1.1.0 rate <good|bad> "<what>" "<why>" --rule "<rule>"
   ```

   Leave out `--rule` for a good rating unless the user gave one.

4. Confirm what was logged. The rating goes to `memory/ratings.jsonl` in the assistant home, and the manager reviews it at every session start.
