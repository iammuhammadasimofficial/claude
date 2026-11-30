#!/usr/bin/env node
// Checks every plugin folder against the Claude plugin directory rules
// (https://claude.com/docs/plugins/pre-submission-checklist).
// Node built-ins only. Usage:
//   node scripts/check-plugins.mjs              check every plugin in the repo
//   node scripts/check-plugins.mjs <dir> [...]  check only these plugin folders
// Exit code 1 if any Blocking check fails. HELD (a reviewer reads it first)
// and WARN results are reported but never change the exit code.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const KiB = 1024;
const MiB = 1024 * KiB;
const MAX_TEXT_BYTES = 256 * KiB;
const MAX_ANY_BYTES = 5 * MiB;
const MAX_FILES = 512;
const MIN_README_WORDS = 40;

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"]);
const FONT_EXT = new Set([".woff", ".woff2", ".ttf", ".otf"]);
const BANNED_EXT = new Set([
  ".pdf", ".zip", ".gz", ".tgz", ".tar", ".7z", ".rar", ".ico", ".exe", ".dll",
  ".so", ".dylib", ".bin", ".jar", ".class", ".wasm", ".mcpb", ".dxt", ".docx",
  ".xlsx", ".pptx", ".doc", ".xls", ".msi", ".dmg", ".pkg", ".deb", ".rpm",
]);
const JUNK_NAMES = new Set([".ds_store", "thumbs.db", "desktop.ini", "__macosx"]);
const LOCKFILES = ["package-lock.json", "npm-shrinkwrap.json", "bun.lock", "bun.lockb", "yarn.lock", "pnpm-lock.yaml"];
const REGISTRY_CONFIGS = [".npmrc", "bunfig.toml", "uv.toml", ".yarnrc", ".yarnrc.yml", "pip.conf"];
const WINDOWS_DEVICE = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
const SAFE_SEGMENT = /^[A-Za-z0-9._-]+$/;
const NAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;

const RESERVED_WHOLE = new Set([
  "claude", "anthropic", "anthropics", "official", "plugin", "mcp", "test",
  "claude-code", "claude-mods",
]);
const RESERVED_PREFIX = ["claude-", "anthropic-", "anthropics-", "cc-plugin-"];

const SECRET_PATTERNS = [
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/],
  ["GitHub fine-grained token", /\bgithub_pat_[A-Za-z0-9_]{40,}\b/],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI style key", /\bsk-(?:proj-)?[A-Za-z0-9]{32,}\b/],
  ["npm token", /\bnpm_[A-Za-z0-9]{36}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["Private key", /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
  ["JSON Web Token", /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/],
  ["email with a literal password", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}[^\n]{0,80}?pass(?:word)?\W{1,8}['"][^<'"\s]{6,}['"]/i],
];

// Strings that registry malware scanners treat as live attacks, even inside docs.
// npm suspended the publishing account over these once; they must never ship.
const PAYLOAD_PATTERNS = [
  ["reverse shell over /dev/tcp", /\/dev\/tcp\/[^\s"'\]]+/],
  ["netcat reverse shell", /\b(?:nc|ncat|netcat)\s+-e\s+\S+/],
  ["download piped to a shell", /\b(?:curl|wget)\s+[^\n|]*https?:\/\/[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/],
  ["base64 decoded into a shell", /base64\s+(?:-d|--decode)[^\n|]*\|\s*(?:ba)?sh\b/],
  ["PowerShell download and run", /\b(?:IEX|Invoke-Expression)\s*\(.*DownloadString/i],
  ["crypto miner", /\b(?:xmrig|stratum\+tcp:\/\/)/i],
];
const LAUNCHER = /(?:^|[\s"'`])(npx|bunx|uvx|pnpm\s+dlx|yarn\s+dlx|pipx\s+run|uv\s+run)\s+([^\s"'`]+)/g;

// ---------------------------------------------------------------- helpers

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    out.push(full);
    if (entry.isDirectory() && !entry.isSymbolicLink()) walk(full, out);
  }
  return out;
}

function rel(p) {
  return path.relative(ROOT, p).split(path.sep).join("/");
}

function isBinaryBuffer(buf) {
  const len = Math.min(buf.length, 8000);
  for (let i = 0; i < len; i++) if (buf[i] === 0) return true;
  return false;
}

function stripCodeBlocks(md) {
  return md.replace(/```[\s\S]*?```/g, " ").replace(/~~~[\s\S]*?~~~/g, " ");
}

function countWords(text) {
  return (text.match(/[A-Za-z0-9À-ɏ؀-ۿ]+(?:['-][A-Za-z0-9]+)*/g) || []).length;
}

// Small front matter reader: enough to confirm the block parses as simple
// YAML and that `description` is non-empty text.
function readFrontMatter(text) {
  const normalized = text.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return { ok: false, reason: "no front matter" };
  const end = normalized.indexOf("\n---", 4);
  if (end === -1) return { ok: false, reason: "front matter is not closed with ---" };
  const block = normalized.slice(4, end);
  const lines = block.split("\n");
  const data = {};
  let currentKey = null;
  let blockScalar = false;
  let openQuote = null; // a quoted scalar that continues on the next lines
  for (const line of lines) {
    if (/^\t/.test(line)) return { ok: false, reason: "tab indentation is not valid YAML" };
    if (openQuote) {
      const t = line.trim();
      data[currentKey] = `${data[currentKey]} ${t}`.trim();
      if (t.endsWith(openQuote) && !(openQuote === "'" && t.endsWith("''") && !t.endsWith("'''"))) {
        data[currentKey] = data[currentKey].slice(0, -1);
        openQuote = null;
      }
      continue;
    }
    if (line.trim() === "" || line.trim().startsWith("#")) continue;
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m && !line.startsWith(" ")) {
      currentKey = m[1];
      let value = m[2].trim();
      blockScalar = /^[|>][+-]?$/.test(value);
      if (blockScalar) value = "";
      const quoted = /^".*"$/.test(value) || /^'.*'$/.test(value);
      if (quoted) value = value.slice(1, -1);
      else if (/^["']/.test(value)) {
        // Multi-line quoted scalar: valid YAML, closed on a later line.
        openQuote = value[0];
        data[currentKey] = value.slice(1);
        continue;
      }
      if (!quoted && !blockScalar && /:\s/.test(value) && !/^[[{]/.test(value)) {
        return { ok: false, reason: `"${currentKey}" has an unquoted ": " which YAML cannot parse` };
      }
      data[currentKey] = value;
    } else if (line.startsWith(" ") && currentKey) {
      data[currentKey] = `${data[currentKey]} ${line.trim()}`.trim();
    } else {
      return { ok: false, reason: `cannot parse line: ${line.slice(0, 60)}` };
    }
  }
  if (openQuote) return { ok: false, reason: `unclosed quote in "${currentKey}"` };
  return { ok: true, data };
}

// ---------------------------------------------------------------- plugin discovery

function discoverPlugins() {
  const found = new Set();
  const marketplace = path.join(ROOT, ".claude-plugin", "marketplace.json");
  if (fs.existsSync(marketplace)) {
    const mp = JSON.parse(fs.readFileSync(marketplace, "utf8"));
    for (const p of mp.plugins || []) {
      if (typeof p.source === "string" && p.source.startsWith("./")) {
        found.add(path.resolve(ROOT, p.source));
      }
    }
  }
  const packages = path.join(ROOT, "packages");
  if (fs.existsSync(packages)) {
    for (const name of fs.readdirSync(packages)) {
      const candidate = path.join(packages, name, "plugin");
      if (fs.existsSync(path.join(candidate, ".claude-plugin", "plugin.json"))) found.add(candidate);
    }
  }
  return [...found];
}

// ---------------------------------------------------------------- checks

function checkPlugin(pluginDir) {
  const results = [];
  const fail = (check, detail) => results.push({ level: "FAIL", check, detail });
  const warn = (check, detail) => results.push({ level: "WARN", check, detail });
  // HELD: the directory lets you submit, but a reviewer reads the version first.
  // Reported, but it does not fail the check.
  const held = (check, detail) => results.push({ level: "HELD", check, detail });
  const pass = (check) => results.push({ level: "PASS", check });

  if (!fs.existsSync(pluginDir)) {
    fail("plugin folder exists", `${rel(pluginDir)} not found`);
    return results;
  }

  // Manifest
  const manifestPath = path.join(pluginDir, ".claude-plugin", "plugin.json");
  let manifest = null;
  if (!fs.existsSync(manifestPath)) {
    fail("plugin.json present", ".claude-plugin/plugin.json missing");
  } else {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
      pass("plugin.json present and valid JSON");
    } catch (e) {
      fail("plugin.json valid JSON", e.message);
    }
  }

  if (manifest) {
    const name = manifest.name || "";
    if (!NAME_PATTERN.test(name)) fail("name format", `"${name}" must be lowercase letters, digits, hyphens, max 64`);
    else pass("name format");

    const lower = name.toLowerCase();
    const words = lower.split("-");
    const reservedHit =
      RESERVED_WHOLE.has(lower) ||
      RESERVED_PREFIX.some((p) => lower.startsWith(p)) ||
      (words.includes("official") && (words.includes("claude") || words.includes("anthropic")));
    if (reservedHit) fail("name not reserved", `"${name}" is reserved or passes as official`);
    else if (words.some((w) => ["claude", "anthropic", "anthropics", "official"].includes(w))) {
      warn("name not reserved", `"${name}" contains a reserved word`);
    } else pass("name not reserved");

    const display = `${manifest.displayName || ""} ${manifest.description || ""}`;
    if (/\bofficial\b/i.test(display) && !/\bunofficial\b|\bnot (an )?official\b/i.test(display)) {
      warn("not presented as official", 'displayName or description says "official"');
    } else pass("not presented as official");

    for (const field of ["description", "version", "author", "license"]) {
      if (!manifest[field]) {
        if (field === "license" && fs.existsSync(path.join(pluginDir, "LICENSE"))) continue;
        fail(`manifest ${field}`, `"${field}" is not set in plugin.json`);
      }
    }
    if (manifest.author && typeof manifest.author === "object" && !manifest.author.name) {
      fail("manifest author", "author.name is not set");
    }
    for (const urlField of ["homepage", "documentationUrl", "supportUrl", "privacyPolicyUrl", "termsOfServiceUrl"]) {
      if (manifest[urlField] && !/^https:\/\//.test(manifest[urlField])) {
        fail(`manifest ${urlField}`, "must be an https:// URL");
      }
    }
    const json = JSON.stringify(manifest);
    if (json.includes("..")) {
      const paths = json.match(/"\.\.?\/[^"]*"/g) || [];
      if (paths.some((p) => p.includes(".."))) fail("manifest paths stay inside plugin", "a path climbs out with ..");
    }
  }

  // README and LICENSE
  const readme = ["README.md", "README", "readme.md"].map((f) => path.join(pluginDir, f)).find((f) => fs.existsSync(f));
  if (!readme) fail("README", "README.md missing");
  else {
    const words = countWords(stripCodeBlocks(fs.readFileSync(readme, "utf8")));
    if (words < MIN_README_WORDS) fail("README", `${words} words outside code blocks, need ${MIN_README_WORDS}+`);
    else pass(`README (${words} words)`);
  }
  if (!fs.existsSync(path.join(pluginDir, "LICENSE")) && !(manifest && manifest.license)) fail("LICENSE", "missing");
  else pass("LICENSE");

  // Files
  const entries = walk(pluginDir);
  const files = entries.filter((p) => fs.lstatSync(p).isFile());
  if (files.length > MAX_FILES) held("file count", `${files.length} files, over ${MAX_FILES}, so a reviewer reads it first`);
  else pass(`file count (${files.length})`);

  const seenLower = new Map();
  let fileProblems = 0;
  const flag = (check, detail) => { fail(check, detail); fileProblems++; };

  for (const full of entries) {
    const st = fs.lstatSync(full);
    const base = path.basename(full);
    const r = rel(full);
    const ext = path.extname(base).toLowerCase();

    if (st.isSymbolicLink()) { flag("no symlinks", r); continue; }
    if (JUNK_NAMES.has(base.toLowerCase())) flag("no OS junk files", r);
    if (base === ".gitmodules") flag("no submodules", r);

    if (WINDOWS_DEVICE.test(base) || /[<>:"|?*\\]/.test(base) || /[. ]$/.test(base)) {
      flag("names valid on Windows and macOS", r);
    }
    if (st.isDirectory() && !SAFE_SEGMENT.test(base)) flag("folder names use safe characters", r);

    const key = full.toLowerCase();
    if (seenLower.has(key) && seenLower.get(key) !== full) flag("no case-only duplicate names", r);
    seenLower.set(key, full);

    if (!st.isFile()) continue;

    if (BANNED_EXT.has(ext)) held("allowed file types only", `${r} (${ext})`);
    if (st.size > MAX_ANY_BYTES) flag("every file under 5 MiB", `${r} is ${(st.size / MiB).toFixed(2)} MiB`);
    const isMedia = IMAGE_EXT.has(ext) || FONT_EXT.has(ext);
    if (!isMedia && st.size > MAX_TEXT_BYTES) {
      held("non-image files under 256 KiB", `${r} is ${(st.size / KiB).toFixed(0)} KiB`);
    }

    const buf = fs.readFileSync(full);
    if (!isMedia && ext !== ".svg" && isBinaryBuffer(buf)) held("text files only (no binaries)", r);
    if (isMedia) continue;

    const text = buf.toString("utf8");
    if (text.startsWith("version https://git-lfs.github.com/spec/v1")) flag("no Git LFS pointers", r);

    for (const [label, re] of PAYLOAD_PATTERNS) {
      if (re.test(text)) flag("no live attack payloads", `${r}: ${label}`);
    }
    for (const [label, re] of SECRET_PATTERNS) {
      if (re.test(text)) flag("no secrets", `${r}: looks like a ${label}`);
    }

    // Unpinned launchers. Configs and scripts are blocking, docs are a warning.
    const isRunnable = [".json", ".sh", ".js", ".mjs", ".cjs", ".ps1", ".py", ".ts", ".toml", ".yaml", ".yml"].includes(ext);
    for (const m of text.matchAll(LAUNCHER)) {
      const [, tool, pkg] = m;
      if (pkg.startsWith("-")) continue;
      const pinned = /^uvx|pipx/.test(tool) ? /==\d/.test(pkg) : /@\d+\.\d+\.\d+/.test(pkg.replace(/^@/, ""));
      const ok = tool.startsWith("uv run") ? /--locked|--frozen/.test(text) : pinned;
      if (!ok) {
        if (isRunnable) flag("launchers pinned to exact versions", `${r}: ${tool} ${pkg}`);
        else warn("launchers pinned to exact versions", `${r}: mentions ${tool} ${pkg}`);
      }
    }

    // Minified or packed code.
    if ([".js", ".mjs", ".cjs", ".css"].includes(ext)) {
      const lines = text.split("\n");
      const longest = Math.max(...lines.map((l) => l.length));
      if (longest > 1000 || /\.min\.(js|css)$/.test(base)) flag("readable source (not minified)", r);
    }
  }

  // Root-level package config
  for (const lock of LOCKFILES) {
    if (fs.existsSync(path.join(pluginDir, lock))) held("no lockfile in plugin root", lock);
  }
  for (const cfg of REGISTRY_CONFIGS) {
    for (const full of files) {
      if (path.basename(full) === cfg) { fail("no registry config", rel(full)); fileProblems++; }
    }
  }

  // .gitattributes at the repo root, above the plugin, and inside it
  const attrFiles = [];
  for (let d = pluginDir; d.startsWith(ROOT); d = path.dirname(d)) {
    const f = path.join(d, ".gitattributes");
    if (fs.existsSync(f)) attrFiles.push(f);
    if (d === ROOT) break;
  }
  attrFiles.push(...files.filter((f) => path.basename(f) === ".gitattributes"));
  for (const f of new Set(attrFiles)) {
    const content = fs.readFileSync(f, "utf8");
    if (/\b(filter|export-ignore|export-subst)\b/.test(content)) {
      fail("no .gitattributes filter/export-ignore/export-subst", rel(f));
      fileProblems++;
    }
  }

  // Hooks and MCP command paths
  const commandSources = [];
  const hooksJson = path.join(pluginDir, "hooks", "hooks.json");
  if (fs.existsSync(hooksJson)) commandSources.push(hooksJson);
  const mcpJson = path.join(pluginDir, ".mcp.json");
  if (fs.existsSync(mcpJson)) commandSources.push(mcpJson);
  for (const src of commandSources) {
    let data;
    try { data = JSON.parse(fs.readFileSync(src, "utf8")); } catch (e) {
      fail("hooks and MCP config valid JSON", `${rel(src)}: ${e.message}`); fileProblems++; continue;
    }
    const commands = [];
    JSON.stringify(data, (k, v) => {
      if ((k === "command" || k === "args") && v) commands.push(Array.isArray(v) ? v.join(" ") : String(v));
      return v;
    });
    for (const cmd of commands) {
      const vars = cmd.match(/\$\{?[A-Za-z_][A-Za-z0-9_.]*\}?/g) || [];
      const badVar = vars.find((v) => !/^\$\{(CLAUDE_PLUGIN_ROOT|CLAUDE_PLUGIN_DATA|user_config\.[A-Za-z0-9_]+)\}$/.test(v));
      if (badVar || /\$\(|`|\s-c\s|\s-e\s|\.\.\//.test(cmd)) {
        fail("hook and MCP paths from ${CLAUDE_PLUGIN_ROOT}", `${rel(src)}: ${cmd.slice(0, 80)}`);
        fileProblems++;
      }
    }
  }
  if (manifest && Array.isArray(manifest.hooks) && manifest.hooks.some((h) => /hooks\/hooks\.json$/.test(h))) {
    warn("hooks field", "do not list hooks/hooks.json in plugin.json, it loads by default");
  }

  // Front matter in skills, commands, agents
  let fmProblems = 0;
  for (const full of files) {
    const r = path.relative(pluginDir, full).split(path.sep).join("/");
    const isComponent =
      /^skills\/[^/]+\/SKILL\.md$/.test(r) || /^commands\/.+\.md$/.test(r) || /^agents\/.+\.md$/.test(r);
    if (!isComponent) continue;
    const fm = readFrontMatter(fs.readFileSync(full, "utf8"));
    if (!fm.ok) { fail("front matter parses", `${rel(full)}: ${fm.reason}`); fmProblems++; continue; }
    if (!fm.data.description || !fm.data.description.trim()) {
      fail("front matter has description", rel(full)); fmProblems++;
    }
  }
  if (fmProblems === 0) pass("front matter in skills, commands, agents");

  if (fileProblems === 0) pass("files: types, sizes, names, symlinks, secrets, launchers, readability");
  warn("README discloses everything the plugin does", "manual check, the script cannot judge this");
  return results;
}

// ---------------------------------------------------------------- main

const args = process.argv.slice(2);
const targets = args.length ? args.map((a) => path.resolve(a)) : discoverPlugins();

// Repo-wide checks that apply even before any plugin exists.
let failed = false;
const repoIssues = [];
if (fs.existsSync(path.join(ROOT, ".gitmodules"))) repoIssues.push("repo has .gitmodules (submodules are not allowed)");
const rootAttr = path.join(ROOT, ".gitattributes");
if (fs.existsSync(rootAttr) && /\b(filter|export-ignore|export-subst)\b/.test(fs.readFileSync(rootAttr, "utf8"))) {
  repoIssues.push("root .gitattributes uses filter, export-ignore or export-subst");
}
console.log("Repository");
if (repoIssues.length) { failed = true; repoIssues.forEach((i) => console.log(`  FAIL  ${i}`)); }
else console.log("  PASS  no submodules, no blocked .gitattributes rules");

if (targets.length === 0) console.log("\nNo plugin folders found yet.");

for (const dir of targets) {
  console.log(`\n${rel(dir) || "."}`);
  for (const r of checkPlugin(dir)) {
    if (r.level === "FAIL") failed = true;
    console.log(`  ${r.level}  ${r.check}${r.detail ? `: ${r.detail}` : ""}`);
  }
}

console.log(failed ? "\nResult: FAILED" : "\nResult: passed");
process.exit(failed ? 1 : 0);
