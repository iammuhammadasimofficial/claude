# Tax Dost

**Tax Dost** ("tax friend") is a free Claude plugin that helps people in Pakistan understand and prepare their income tax return with the Federal Board of Revenue (FBR), and walk through filing on IRIS.

## On a phone

The slash commands need Claude Code. On a phone, use the Tax Dost skill in the Claude app instead: it gives the same answers in chat. The Tax Dost page in the publisher's GitHub repository explains how to add the skill.

## Who it is for

- Salaried people
- Freelancers and IT exporters
- Remote workers and people receiving money from abroad

## Not official

Tax Dost is an independent community project. It is not a government project and is not affiliated with, endorsed by, or an official product of FBR or the Government of Pakistan.

## Built on public sources

Its knowledge comes from official documents that FBR publishes publicly on the FBR website, such as the Finance Act, the Income Tax Ordinance, FBR circulars and the withholding tax rate card. The full title of every source is listed in `skills/tax-dost/references/official-sources.md`.

## Tax year covered

The bundled references cover **tax year 2026**: income from 1 July 2025 to 30 June 2026, under the Finance Act 2025. Tax rules change every year. For any other year, Tax Dost tells you the bundled rules may be out of date and checks the FBR website before quoting a rate.

## Commands

| Command | What it does |
|---|---|
| `/tax-dost:start` | Finds out what kind of taxpayer you are and asks the right questions. |
| `/tax-dost:calculate` | Estimates your tax step by step from your figures. |
| `/tax-dost:reliefs` | Checks every legal relief, credit and lower rate you may be able to claim, and the proof each needs. |
| `/tax-dost:wealth-statement` | Prepares or checks a wealth statement that reconciles with last year. |
| `/tax-dost:checklist` | Lists the documents and figures to gather before you file. |
| `/tax-dost:file-iris` | Walks through IRIS field by field. You log in and you submit. |

The `tax-dost` skill also loads by itself when you ask Claude about Pakistani income tax.

## What it does with your data

- **Stores nothing and sends nothing anywhere.** The plugin is only text: instructions and reference summaries. It has no scripts, no servers and nothing that runs on its own.
- Tax details you share stay in your own Claude conversation.
- Claude may search the web, mainly the FBR website, to check the current year's rules.
- Tax Dost asks you not to paste CNIC numbers, passwords or full bank account numbers into the chat.

## Browser use

Browser help in `/tax-dost:file-iris` happens only if you say yes in the conversation and a browser is connected to Claude.

- You log in to IRIS yourself. Claude never asks for, reads aloud, stores or types a password, PIN or OTP.
- Before each screen, Claude lists every field and value it will enter and waits for your OK.
- Claude never clicks Submit or any final filing button. You review and submit the return yourself.
- Claude uploads a document only if you name the exact file.
- Without a browser, Tax Dost uses guide mode: it explains each field and the value, and you type it.

## Limits

Tax Dost refuses to help hide or misclassify income, create or backdate documents, or avoid registering or filing.

## Privacy

The publisher collects no data. The full privacy policy is in `PRIVACY.md` in this plugin.

## Not professional advice

Tax Dost gives guidance only. It is not a substitute for a licensed tax practitioner, and you are responsible for what you file.

## Why it exists

I built Tax Dost to help people. I used it myself to prepare and file my own return, and I am sharing it so others can file correctly and on time and claim every legal relief they are entitled to.

Muhammad Asim

## License

MIT

## About the author

I am Muhammad Asim, a software architect who works AI-native. I have been building software since 2012, and today I build with Claude Code, the Claude Agent SDK, MCP servers, plugins, skills and multi-agent teams. I share these plugins for free so others can use them too.
