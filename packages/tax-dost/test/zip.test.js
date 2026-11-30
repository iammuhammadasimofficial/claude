import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { buildZip, SKILL_DIR } from '../scripts/build-skill-zip.js';

// Read a zip back through its central directory.
function readZip(buf) {
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const files = {};
  for (let i = 0; i < count; i++) {
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOffset = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString('utf8');
    const localNameLen = buf.readUInt16LE(localOffset + 26);
    const localExtraLen = buf.readUInt16LE(localOffset + 28);
    const start = localOffset + 30 + localNameLen + localExtraLen;
    files[name] = zlib.inflateRawSync(buf.subarray(start, start + size));
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

test('zip holds the skill under one tax-dost/ folder, byte for byte', () => {
  const files = readZip(buildZip());
  assert.ok(files['tax-dost/SKILL.md'], 'SKILL.md is at tax-dost/SKILL.md');
  for (const [name, data] of Object.entries(files)) {
    assert.ok(name.startsWith('tax-dost/'), `${name} is inside tax-dost/`);
    const original = fs.readFileSync(path.join(SKILL_DIR, name.slice('tax-dost/'.length)));
    assert.ok(original.equals(data), `${name} matches the source file`);
  }
});

test('zip build is reproducible', () => {
  assert.ok(buildZip().equals(buildZip()));
});
