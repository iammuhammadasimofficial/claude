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

  const { name: pkgName, version } = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const plugin = JSON.parse(fs.readFileSync(pluginPath, "utf8"));
  if (plugin.version !== version) {
    plugin.version = version;
    fs.writeFileSync(pluginPath, `${JSON.stringify(plugin, null, 2)}\n`);
    console.log(`${name}: plugin.json version set to ${version}`);
  }

  // Commands and skills pin the npm package, for example `npx claude-manager-kit@1.1.0`.
  // Move every pin to the new version so the plugin always runs the matching package.
  const pin = new RegExp(`${pkgName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}@\\d+\\.\\d+\\.\\d+`, "g");
  for (const file of listFiles(path.join(packagesDir, name, "plugin"))) {
    if (!/\.(md|json)$/.test(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    const next = text.replace(pin, `${pkgName}@${version}`);
    if (next !== text) {
      fs.writeFileSync(file, next);
      console.log(`${name}: pinned ${pkgName}@${version} in ${path.relative(ROOT, file)}`);
    }
  }
}

function listFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listFiles(full, out);
    else out.push(full);
  }
  return out;
}
