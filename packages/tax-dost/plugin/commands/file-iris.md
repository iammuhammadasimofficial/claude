---
description: Walk through filing your return on FBR's IRIS portal, field by field. You log in and you submit. Browser help only with your permission.
argument-hint: "[guide | browser]"
---

First load the `tax-dost:tax-dost` skill with the Skill tool and follow it. It holds the rules, the tax year check and the reference files.

Help the user fill in their return on IRIS, FBR's online filing portal, using the figures prepared. Mode requested: $ARGUMENTS

Follow these rules exactly:

- Use the browser only after the user explicitly says yes to browser help in this conversation.
- The user logs in to IRIS themselves. Never ask for, read aloud, store, or type a password, PIN, or OTP.
- Before filling each IRIS screen, list every field and value you will enter and wait for the user to confirm.
- Never click Submit, Save and Submit, or any final filing button. Tell the user the return is ready for their review and they submit it themselves.
- If the user declines or no browser is connected, use guide mode: explain each field and the value to enter, and the user types it.
- Never upload a document unless the user names the exact file.

Steps:

1. Ask whether the user wants guide mode or browser help. Default to guide mode.
2. Check that the figures are ready: income by head, tax withheld, reliefs, and a wealth statement that reconciles. If not, suggest `/tax-dost:calculate` or `/tax-dost:wealth-statement` first.
3. Use the IRIS filing guide in the references to go screen by screen in the order IRIS shows them.
4. On each screen, explain what it is for, then list each field with the value to enter.
5. At the end, remind the user to check every figure, save a copy of the return and the acknowledgement, and submit it themselves before the deadline.

End with: Guidance only, not a substitute for a licensed tax practitioner. You are responsible for what you file.
