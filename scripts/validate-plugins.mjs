#!/usr/bin/env node
// Runs `claude plugin validate` on the marketplace and on every plugin folder
// it lists. Needs the Claude Code CLI on PATH. Node built-ins only.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const marketplace = JSON.parse(fs.readFileSync(path.join(ROOT, ".claude-plugin", "marketplace.json"), "utf8"));

const targets = [ROOT];
for (const p of marketplace.plugins || []) {
  if (typeof p.source === "string" && p.source.startsWith("./")) targets.push(path.resolve(ROOT, p.source));
}

let failed = false;
for (const dir of targets) {
  const label = path.relative(ROOT, dir).split(path.sep).join("/") || "marketplace";
  console.log(`\n== claude plugin validate ${label}`);
  // On Windows the CLI may be a .cmd shim, which needs a shell, so quote the path.
  const useShell = process.platform === "win32";
  const run = spawnSync("claude", ["plugin", "validate", useShell ? `"${dir}"` : dir], {
    stdio: "inherit",
    shell: useShell,
  });
  if (run.error) {
    console.error(`Could not run the claude CLI: ${run.error.message}`);
    process.exit(2);
  }
  if (run.status !== 0) failed = true;
}

process.exit(failed ? 1 : 0);
