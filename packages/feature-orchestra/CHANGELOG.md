# feature-orchestra

## 1.0.0

### Major Changes

- a2c7979: Feature Orchestra 1.0.0: first stable release under the new name (formerly claude-code-teams). README now shows the pipeline in use (illustration).

## 0.22.0

### Minor Changes

- d243cbd: claude-code-teams is now Feature Orchestra and lives in this monorepo. Tool-specific parts are now tool-agnostic: tracker-ops (was clickup-ops), devops-platform (was devops-vercel), observability-triage (was axiom-triage), and payments-integration, marketing-automation-integration and supplier-api-integration (were the Paymob, WebEngage and LiteAPI skills). No MCP servers are bundled any more. Example credentials in vendored security skills were replaced with placeholders and unpinned launchers were removed, to meet the Claude plugin directory rules.
