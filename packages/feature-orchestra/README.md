# Feature Orchestra

Feature Orchestra is a multi-agent feature-delivery pipeline for Claude Code. A lead agent conducts a team of 60 specialist agents from requirements and legacy analysis, through planning and parallel frontend and backend builds, to QA, security and performance reviews and an open pull request. It works with your own tracker, hosting and observability tools.

It was previously called `claude-code-teams`.

## In use

<img src="https://raw.githubusercontent.com/iammuhammadasimofficial/claude/main/packages/feature-orchestra/docs/illustrations/orchestrate-feature.png" alt="Illustration: /feature-orchestra:orchestrate-feature running a team through requirements, plan, build and review in the Claude desktop app" width="100%">

_These are illustrations of the plugin in the Claude desktop app's Code tab, not screenshots. Real output varies._

- The plugin itself, with install steps and full documentation: [plugin/README.md](plugin/README.md)
- Install: `/plugin install feature-orchestra --marketplace iammuhammadasimofficial/claude`
- Tests for the plugin's scripts and structure: `npm test` in this folder

This folder is not published to npm. Claude Code installs the plugin with the `/plugin install` command above, straight from this repository.

MIT licensed. Vendored skills keep their own licenses; see the plugin README.

## About the author

I am Muhammad Asim, a software architect who works AI-native. I have been building software since 2012, and today I build with Claude Code, the Claude Agent SDK, MCP servers, plugins, skills and multi-agent teams. I share these plugins for free so others can use them too.

- Website: [muhammadasim.com](https://muhammadasim.com)
- GitHub: [iammuhammadasimofficial](https://github.com/iammuhammadasimofficial)
- LinkedIn: [iammuhammadasim](https://www.linkedin.com/in/iammuhammadasim/)
