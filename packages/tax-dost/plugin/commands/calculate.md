---
description: Estimate your Pakistan income tax for the year, step by step, from the figures you give.
argument-hint: "[your income figures]"
---

First load the `tax-dost:tax-dost` skill with the Skill tool and follow it. It holds the rules, the tax year check and the reference files.

Estimate the user's income tax. Figures from the user: $ARGUMENTS

1. If you do not yet know the user's type and tax year, ask first, as in `/tax-dost:start`.
2. Confirm for every amount whether it is gross or net of tax already withheld.
3. Put each amount under the correct head of income, and keep final tax income (for example Section 154A export receipts) separate from slab income.
4. Calculate with the bundled references, showing every step: taxable income, slab tax, any surcharge, tax credits, tax already withheld, and the final amount payable or refundable.
5. Point out any relief that could lower the tax, and suggest `/tax-dost:reliefs` for the full list.
6. Say clearly that this is an estimate based on the figures given.

End with: Guidance only, not a substitute for a licensed tax practitioner. You are responsible for what you file.
