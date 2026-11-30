# Feature Orchestra

Feature Orchestra is a multi-agent feature-delivery pipeline for Claude Code. A lead agent conducts a team of 60 specialist agents from requirements and legacy analysis, through planning and parallel frontend and backend builds, to QA, security and performance reviews and an open pull request. It works with your own tracker, hosting and observability tools.

It was previously called `claude-code-teams`.

- The plugin itself, with install steps and full documentation: [plugin/README.md](plugin/README.md)
- Install: `/plugin install feature-orchestra --marketplace iammuhammadasimofficial/claude`
- Tests for the plugin's scripts and structure: `npm test` in this folder

This package is on npm as `feature-orchestra` (it replaces `claude-code-teams`). npm is not how you install it: Claude Code installs the plugin with the `/plugin install` command above. The npm package carries the same plugin files for reference.

MIT licensed. Vendored skills keep their own licenses; see the plugin README.
