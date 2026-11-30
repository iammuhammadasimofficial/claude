import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { main } from '../bin/cli.js';

function run(args) {
  const out = [];
  const code = main(args, (line) => out.push(line));
  return { code, text: out.join('\n') };
}

test('help says it is unofficial', () => {
  const { code, text } = run(['help']);
  assert.equal(code, 0);
  assert.match(text, /Not affiliated with FBR/);
});

test('unknown command and unknown option fail', () => {
  assert.equal(run(['nope']).code, 1);
  assert.equal(run(['install', '--dirr', 'x']).code, 1);
});

test('install copies the skill and refuses to overwrite without --force', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tax-dost-'));
  try {
    assert.equal(run(['install', '--dir', dir]).code, 0);
    assert.ok(fs.existsSync(path.join(dir, 'tax-dost', 'SKILL.md')));
    assert.equal(run(['install', '--dir', dir]).code, 1);
    assert.equal(run(['install', '--dir', dir, '--force']).code, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('zip writes a file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tax-dost-'));
  try {
    const out = path.join(dir, 'skill.zip');
    assert.equal(run(['zip', '--out', out]).code, 0);
    assert.ok(fs.statSync(out).size > 100);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
