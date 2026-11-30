# Tax Dost

**Tax Dost** ("tax friend") is a free Claude plugin that helps people in Pakistan understand and prepare their income tax return with the Federal Board of Revenue (FBR), and walk through filing on IRIS.

## In use

<img src="https://raw.githubusercontent.com/iammuhammadasimofficial/claude/main/packages/tax-dost/docs/illustrations/calculate-desktop.png" alt="Illustration: /tax-dost:calculate working out tax on a Rs. 3,000,000 salary in the Claude desktop app" width="100%">

<img src="https://raw.githubusercontent.com/iammuhammadasimofficial/claude/main/packages/tax-dost/docs/illustrations/file-iris-desktop.png" alt="Illustration: /tax-dost:file-iris in browser mode listing the IRIS fields it will fill and waiting for confirmation" width="100%">

<p align="center"><img src="https://raw.githubusercontent.com/iammuhammadasimofficial/claude/main/packages/tax-dost/docs/illustrations/freelancer-mobile.png" alt="Illustration: Tax Dost answering a freelancer in Roman Urdu on a phone" width="320"></p>

_These are illustrations of the plugin in the Claude desktop app's Code tab, not screenshots. Real output varies._ On a phone, use the Tax Dost skill in the Claude app: run `npx tax-dost zip` on a computer and upload the zip where your claude.ai settings list skills. The slash commands need Claude Code; the skill alone gives the same answers in chat.

## Who it is for

- Salaried people
- Freelancers and IT exporters
- Remote workers and people receiving money from abroad

## Not official

Tax Dost is an independent community project. It is not a government project and is not affiliated with, endorsed by, or an official product of FBR or the Government of Pakistan.

## Built on public sources

Its knowledge comes from official documents that FBR publishes publicly on fbr.gov.pk, such as the Finance Act, the Income Tax Ordinance, FBR circulars and the withholding tax rate card. Links to every source are included in `plugin/skills/tax-dost/references/official-sources.md`, and copies of the official PDFs are in the GitHub repository under `packages/tax-dost/official-docs/`.

## Tax year covered

The bundled references cover **tax year 2026**: income from 1 July 2025 to 30 June 2026, under the Finance Act 2025. Tax rules change every year. For any other year, Tax Dost tells you the bundled rules may be out of date and checks fbr.gov.pk before quoting a rate.

## Install

### As a Claude Code plugin (recommended)

```
/plugin install tax-dost --marketplace iammuhammadasimofficial/claude
```

On Claude Code older than 2.1.275, run `/plugin marketplace add iammuhammadasimofficial/claude` first, then `/plugin install tax-dost@muhammadasim-plugins`.

### With this npm package

This package carries the same plugin files and a small helper with no dependencies.

```
npx tax-dost install   # copy the Tax Dost skill into ~/.claude/skills for Claude Code
npx tax-dost zip       # build tax-dost-skill.zip to upload as a skill in claude.ai
npx tax-dost help
```

`install` copies only the skill, not the slash commands. Use the plugin install above for the commands. `zip` writes the file into the current folder. Upload it in claude.ai where your settings list skills.

The helper only copies and zips files on your computer. It makes no network calls.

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

- **Stores nothing and sends nothing anywhere.** The plugin is only text: instructions and reference summaries. It has no scripts, hooks or servers inside Claude.
- Tax details you share stay in your own Claude conversation.
- Claude may search the web, mainly fbr.gov.pk, to check the current year's rules.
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

The publisher collects no data. Read the full [privacy policy](https://github.com/iammuhammadasimofficial/claude/blob/main/packages/tax-dost/plugin/PRIVACY.md).

## Not professional advice

Tax Dost gives guidance only. It is not a substitute for a licensed tax practitioner, and you are responsible for what you file.

## Why it exists

I built Tax Dost to help people. I used it myself to prepare and file my own return, and I am sharing it so others can file correctly and on time and claim every legal relief they are entitled to.

Muhammad Asim, https://muhammadasim.com

## License

MIT

## About the author

I am Muhammad Asim, a software architect who works AI-native. I have been building software since 2012, and today I build with Claude Code, the Claude Agent SDK, MCP servers, plugins, skills and multi-agent teams. I share these plugins for free so others can use them too.

- Website: [muhammadasim.com](https://muhammadasim.com)
- GitHub: [iammuhammadasimofficial](https://github.com/iammuhammadasimofficial)
- LinkedIn: [iammuhammadasim](https://www.linkedin.com/in/iammuhammadasim/)
