---
description: Log a good or bad rating that your claude-manager-kit manager learns from.
argument-hint: "good|bad \"<what>\" [\"<why>\"] [--rule \"<rule>\"]"
---

Log a rating for the manager. The user's input: $ARGUMENTS

1. Work out three things from the input: `good` or `bad`, what was rated, and why. Ask one short question only if `good` or `bad` is missing.
2. For a bad rating, write one concrete rule that would stop the mistake from happening again, and confirm it with the user in one line.
3. Run the command, quoting each value:

   ```
   claude-manager-kit rate <good|bad> "<what>" "<why>" --rule "<rule>"
   ```

   Leave out `--rule` for a good rating unless the user gave one. If the `claude-manager-kit` command is not found, stop and tell the user that this plugin needs the claude-manager-kit tool on their computer, as its README in the publisher's GitHub repository explains.

4. Confirm what was logged. The rating goes to the ratings log in the `memory/` folder of the assistant home, and the manager reviews it at the start of every manager session.
