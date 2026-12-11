import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const DISCLAIMER = 'Guidance only, not a substitute for a licensed tax practitioner.';

function files(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '_incoming', 'official-docs'].includes(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files(full, out);
    else if (/\.(md|js|json)$/.test(e.name)) out.push(full);
  }
  return out;
}

test('no em dashes or curly quotes', () => {
  // Built from char codes so this file does not trip its own scan.
  const bad = new RegExp(`[${[0x2014, 0x2013, 0x201c, 0x201d, 0x2018, 0x2019].map((c) => String.fromCharCode(c)).join("")}]`);
  for (const f of files(ROOT)) assert.ok(!bad.test(fs.readFileSync(f, 'utf8')), `fancy punctuation in ${f}`);
});

test('the skill states its tax year and the disclaimers', () => {
  const skill = read('plugin/skills/tax-dost/SKILL.md');
  assert.match(skill, /^REFERENCES_TAX_YEAR: 2026 \(income July 2025 to June 2026, Finance Act 2025\)$/m);
  assert.ok(skill.includes('not affiliated with FBR'));
  assert.ok(skill.includes(DISCLAIMER));
});

test('file-iris keeps the browser rules word for word', () => {
  const cmd = read('plugin/commands/file-iris.md');
  for (const rule of [
    'Use the browser only after the user explicitly says yes to browser help in this conversation.',
    'The user logs in to IRIS themselves. Never ask for, read aloud, store, or type a password, PIN, or OTP.',
    'Before filling each IRIS screen, list every field and value you will enter and wait for the user to confirm.',
    'Never click Submit, Save and Submit, or any final filing button. Tell the user the return is ready for their review and they submit it themselves.',
    'If the user declines or no browser is connected, use guide mode: explain each field and the value to enter, and the user types it.',
    'Never upload a document unless the user names the exact file.',
  ]) assert.ok(cmd.includes(rule), `missing rule: ${rule}`);
});

test('both READMEs carry the positioning statements', () => {
  for (const f of ['README.md', 'plugin/README.md']) {
    const text = read(f);
    assert.ok(text.includes('It is not a government project and is not affiliated with, endorsed by, or an official product of FBR or the Government of Pakistan.'), `${f}: not official`);
    // The plugin README names no web addresses (Claude directory policy), so it says "the FBR website".
    assert.ok(/Its knowledge comes from official documents that FBR publishes publicly on (fbr\.gov\.pk|the FBR website)/.test(text), `${f}: sources`);
    assert.ok(text.includes('I built Tax Dost to help people.'), `${f}: why`);
    assert.ok(text.includes('tax year 2026'), `${f}: tax year`);
  }
});

test('plugin folder holds only plugin files', () => {
  for (const f of ['package.json', 'package-lock.json', 'hooks', '.mcp.json', 'scripts']) {
    assert.ok(!fs.existsSync(path.join(ROOT, 'plugin', f)), `plugin/${f} must not exist`);
  }
});

test('npm package never ships official-docs or _incoming', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(!pkg.files.some((f) => /official-docs|_incoming/.test(f)));
});

test('every reference file named in the skill and index exists, and each is under 256 KiB', () => {
  const refDir = path.join(ROOT, 'plugin/skills/tax-dost/references');
  const named = new Set();
  for (const f of ['plugin/skills/tax-dost/SKILL.md', 'plugin/skills/tax-dost/references/INDEX.md']) {
    for (const m of read(f).matchAll(/`([a-z0-9-]+\.md)`/g)) named.add(m[1]);
  }
  named.delete('SKILL.md');
  assert.ok(named.size >= 8, 'the skill and index name the reference files');
  for (const name of named) assert.ok(fs.existsSync(path.join(refDir, name)), `missing reference ${name}`);
  for (const f of fs.readdirSync(refDir)) {
    assert.ok(fs.statSync(path.join(refDir, f)).size < 256 * 1024, `${f} is 256 KiB or more`);
  }
});
