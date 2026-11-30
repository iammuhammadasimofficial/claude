#!/usr/bin/env node
// Copies each package's npm version into its plugin/.claude-plugin/plugin.json,
// so the Claude directory sees a new version whenever npm does.
// Runs after `changeset version`. Node built-ins only.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packagesDir = path.join(ROOT, "packages");

for (const name of fs.existsSync(packagesDir) ? fs.readdirSync(packagesDir) : []) {
  const pkgPath = path.join(packagesDir, name, "package.json");
  const pluginPath = path.join(packagesDir, name, "plugin", ".claude-plugin", "plugin.json");
  if (!fs.existsSync(pkgPath) || !fs.existsSync(pluginPath)) continue;

  const { version } = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const plugin = JSON.parse(fs.readFileSync(pluginPath, "utf8"));
  if (plugin.version === version) continue;

  plugin.version = version;
  fs.writeFileSync(pluginPath, `${JSON.stringify(plugin, null, 2)}\n`);
  console.log(`${name}: plugin.json version set to ${version}`);
}
