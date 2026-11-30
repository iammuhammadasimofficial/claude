---
description: Start a Tax Dost session. Find out what kind of taxpayer you are and what to gather for your Pakistan income tax return.
argument-hint: "[anything about your situation]"
---

First load the `tax-dost:tax-dost` skill with the Skill tool and follow it. It holds the rules, the tax year check and the reference files.

Start a Tax Dost session. What the user said so far: $ARGUMENTS

1. Greet the user in one line and say that Tax Dost is an unofficial community tool, not affiliated with FBR or the Government of Pakistan.
2. Check the tax year, as the skill describes, before quoting any number.
3. Classify the user: salaried, freelancer or IT exporter, remote employee, foreign remittance receiver, or a mix.
4. Ask that type's intake questions, a few at a time.
5. When you have enough, summarise what you know in a short list, say what is still missing, and suggest the next command: `/tax-dost:calculate`, `/tax-dost:reliefs`, `/tax-dost:wealth-statement`, `/tax-dost:checklist` or `/tax-dost:file-iris`.
