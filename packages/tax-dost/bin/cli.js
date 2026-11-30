#!/usr/bin/env node
// tax-dost: install the Tax Dost skill for Claude Code, or zip it for claude.ai.
// Node built-ins only. Makes no network calls.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SKILL_DIR, writeZip } from '../scripts/build-skill-zip.js';

export const HELP = `tax-dost: unofficial Claude helper for Pakistan income tax returns. Not affiliated with FBR.

Usage:
  npx tax-dost install [--dir <skills folder>] [--force]
      Copy the Tax Dost skill into ~/.claude/skills/tax-dost for Claude Code.
  npx tax-dost zip [--out <file>]
      Build tax-dost-skill.zip in the current folder, to upload as a skill in claude.ai.
  npx tax-dost help

For the full plugin with slash commands, run this inside Claude Code:
  /plugin install tax-dost --marketplace iammuhammadasimofficial/claude

Guidance only, not a substitute for a licensed tax practitioner.
`;

function parseArgs(argv) {
  const [cmd = 'help', ...rest] = argv;
  const flags = {};
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--force') flags.force = true;
    else if (arg === '--dir' || arg === '--out') {
      if (!rest[i + 1]) throw new Error(`${arg} needs a value`);
      flags[arg.slice(2)] = rest[++i];
    } else throw new Error(`Unknown option: ${arg}`);
  }
  return { cmd, flags };
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dest);
    else if (entry.isFile()) fs.copyFileSync(src, dest);
  }
}

export function install({ dir, force } = {}, log = console.log) {
  const skillsDir = path.resolve(dir || path.join(os.homedir(), '.claude', 'skills'));
  const target = path.join(skillsDir, 'tax-dost');
  if (fs.existsSync(target) && !force) {
    throw new Error(`${target} already exists. Run again with --force to replace it.`);
  }
  if (fs.existsSync(target)) fs.rmSync(target, { recursive: true });
  copyDir(SKILL_DIR, target);
  log(`Installed the Tax Dost skill in ${target}`);
  log('Start a new Claude Code session and ask about your Pakistan income tax return.');
  return target;
}

export function main(argv = process.argv.slice(2), log = console.log) {
  let parsed;
  try {
    parsed = parseArgs(argv);
  } catch (err) {
    log(err.message);
    log(HELP);
    return 1;
  }
  const { cmd, flags } = parsed;
  try {
    switch (cmd) {
      case 'install':
        install(flags, log);
        return 0;
      case 'zip': {
        const out = writeZip(flags.out || 'tax-dost-skill.zip');
        log(`Wrote ${out}`);
        log('Upload it in claude.ai where your settings list skills.');
        return 0;
      }
      case 'help':
      case '--help':
      case '-h':
        log(HELP);
        return 0;
      default:
        log(`Unknown command: ${cmd}`);
        log(HELP);
        return 1;
    }
  } catch (err) {
    log(err.message);
    return 1;
  }
}

if (process.argv[1] && pathToFileURL(fs.realpathSync(process.argv[1])).href === import.meta.url) {
  process.exitCode = main();
}
