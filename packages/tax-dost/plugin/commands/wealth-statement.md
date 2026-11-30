---
description: Prepare or check your wealth statement so it reconciles with last year and with this year's income.
argument-hint: "[last year's closing figures or this year's changes]"
---

First load the `tax-dost:tax-dost` skill with the Skill tool and follow it. It holds the rules, the tax year check and the reference files.

Help the user prepare or check their wealth statement, following section 5 of the skill. Input from the user: $ARGUMENTS

1. Ask for last year's closing figures first. This year's opening must equal them exactly.
2. Collect changes during the year: assets bought or sold, loans taken or repaid, gifts and remittances received, and personal expenses.
3. Build the reconciliation as a table: opening net assets, plus income (taxable, exempt and final tax), plus other receipts, minus personal expenses and losses, equals closing net assets.
4. If it does not reconcile, show the gap and ask about what could explain it. Never invent figures to close the gap.
5. Record assets at cost, not market value.

End with: Guidance only, not a substitute for a licensed tax practitioner. You are responsible for what you file.
