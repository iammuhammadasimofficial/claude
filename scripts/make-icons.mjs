#!/usr/bin/env node
// Draws the listing icon for each plugin as a 1024 x 1024 PNG.
// Plain geometry, original artwork, Node built-ins only (zlib for PNG).
// Usage: node scripts/make-icons.mjs
// Writes packages/<name>/plugin/.claude-plugin/icon.png for each icon below.

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIZE = 1024;
const SS = 4; // supersampling per axis, for smooth edges

// ---------------------------------------------------------------- shapes
// Every shape is a signed distance function in pixel units: negative inside.

const circle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;

const capsule = (ax, ay, bx, by, r) => (x, y) => {
  const px = x - ax, py = y - ay, dx = bx - ax, dy = by - ay;
  const h = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - dx * h, py - dy * h) - r;
};

const roundRect = (x0, y0, x1, y1, r) => (x, y) => {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const qx = Math.abs(x - cx) - ((x1 - x0) / 2 - r);
  const qy = Math.abs(y - cy) - ((y1 - y0) / 2 - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};

// Convex polygon, points in clockwise order on screen.
const polygon = (pts) => (x, y) => {
  let d = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
    const nx = by - ay, ny = -(bx - ax);
    const len = Math.hypot(nx, ny);
    d = Math.max(d, ((x - ax) * nx + (y - ay) * ny) / len);
  }
  return d;
};

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---------------------------------------------------------------- icons

const ICONS = {
  // Manager Kit: one manager node handing work to three lead nodes.
  "claude-manager-kit": {
    background: hex("#23264F"),
    layers: [
      { color: hex("#8A90D9"), shape: capsule(512, 380, 262, 690, 22) },
      { color: hex("#8A90D9"), shape: capsule(512, 380, 512, 690, 22) },
      { color: hex("#8A90D9"), shape: capsule(512, 380, 762, 690, 22) },
      { color: hex("#F5B841"), shape: circle(512, 350, 128) },
      { color: hex("#23264F"), shape: circle(512, 350, 62) },
      { color: hex("#FFFFFF"), shape: circle(262, 712, 88) },
      { color: hex("#FFFFFF"), shape: circle(512, 712, 88) },
      { color: hex("#FFFFFF"), shape: circle(762, 712, 88) },
    ],
  },
  // Feature Orchestra: a lead point conducting five rising stage bars.
  "feature-orchestra": {
    background: hex("#1B1F3B"),
    layers: [
      { color: hex("#3D4480"), shape: capsule(232, 330, 512, 250, 14) },
      { color: hex("#3D4480"), shape: capsule(792, 330, 512, 250, 14) },
      { color: hex("#FF8A5B"), shape: circle(512, 250, 64) },
      { color: hex("#5EC8F2"), shape: capsule(232, 760, 232, 600, 46) },
      { color: hex("#7BE0B5"), shape: capsule(372, 760, 372, 520, 46) },
      { color: hex("#FFD166"), shape: capsule(512, 760, 512, 440, 46) },
      { color: hex("#7BE0B5"), shape: capsule(652, 760, 652, 520, 46) },
      { color: hex("#5EC8F2"), shape: capsule(792, 760, 792, 600, 46) },
    ],
  },
  // Tax Dost: a return form with a tick, on a teal ground.
  "tax-dost": {
    background: hex("#0E5C55"),
    layers: [
      { color: hex("#FFFFFF"), shape: roundRect(282, 190, 742, 834, 44) },
      { color: hex("#BFD9D5"), shape: polygon([[742, 190], [742, 330], [602, 190]]) },
      { color: hex("#0E5C55"), shape: capsule(360, 330, 540, 330, 18) },
      { color: hex("#9CC3BE"), shape: capsule(360, 430, 664, 430, 16) },
      { color: hex("#9CC3BE"), shape: capsule(360, 510, 664, 510, 16) },
      { color: hex("#9CC3BE"), shape: capsule(360, 590, 560, 590, 16) },
      { color: hex("#F2A93B"), shape: circle(690, 742, 150) },
      { color: hex("#FFFFFF"), shape: capsule(628, 748, 674, 794, 22) },
      { color: hex("#FFFFFF"), shape: capsule(674, 794, 760, 694, 22) },
    ],
  },
};

// ---------------------------------------------------------------- render

function render({ background, layers }) {
  const rgb = Buffer.alloc(SIZE * SIZE * 3);
  const step = 1 / SS;
  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = px + (sx + 0.5) * step, y = py + (sy + 0.5) * step;
          let c = background;
          for (const layer of layers) if (layer.shape(x, y) <= 0) c = layer.color;
          r += c[0]; g += c[1]; b += c[2];
        }
      }
      const i = (py * SIZE + px) * 3, n = SS * SS;
      rgb[i] = Math.round(r / n); rgb[i + 1] = Math.round(g / n); rgb[i + 2] = Math.round(b / n);
    }
  }
  return rgb;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(rgb) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(SIZE, 0);
  header.writeUInt32BE(SIZE, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // colour type: truecolour RGB
  const raw = Buffer.alloc((SIZE * 3 + 1) * SIZE);
  for (let y = 0; y < SIZE; y++) {
    raw[y * (SIZE * 3 + 1)] = 0; // filter: none
    rgb.copy(raw, y * (SIZE * 3 + 1) + 1, y * SIZE * 3, (y + 1) * SIZE * 3);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

for (const [pkg, icon] of Object.entries(ICONS)) {
  const dir = path.join(ROOT, "packages", pkg, "plugin", ".claude-plugin");
  if (!fs.existsSync(dir)) {
    console.log(`${pkg}: skipped, ${path.relative(ROOT, dir)} does not exist yet`);
    continue;
  }
  const png = encodePng(render(icon));
  fs.writeFileSync(path.join(dir, "icon.png"), png);
  console.log(`${pkg}: wrote icon.png (${(png.length / 1024).toFixed(0)} KiB)`);
}
