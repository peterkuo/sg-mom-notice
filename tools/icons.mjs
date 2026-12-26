// Custom geometric calendar + proration ledger icon for sg-mom-notice.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.max(0, Math.abs(x - cx) - (hw - r));
  const dy = Math.max(0, Math.abs(y - cy) - (hh - r));
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;

      // Deep emerald-teal background (#1f5c4d), warm cream foreground (#f5f3ec)
      let ink = false;

      // Outer calendar card frame
      const inOuter = inRoundedRect(nx, ny, 0.5, 0.52, 0.28, 0.26, 0.05);
      const inInner = inRoundedRect(nx, ny, 0.5, 0.54, 0.23, 0.20, 0.025);
      const inTopTabs =
        (Math.abs(nx - 0.36) < 0.025 || Math.abs(nx - 0.64) < 0.025) &&
        ny >= 0.20 && ny <= 0.29;
      if ((inOuter && !inInner) || inTopTabs) ink = true;

      // Three clean ledger / proration bars inside the card
      const bar1 = ny >= 0.42 && ny <= 0.465 && nx >= 0.34 && nx <= 0.66;
      const bar2 = ny >= 0.51 && ny <= 0.555 && nx >= 0.34 && nx <= 0.58;
      const bar3 = ny >= 0.60 && ny <= 0.645 && nx >= 0.34 && nx <= 0.50;
      if (bar1 || bar2 || bar3) ink = true;

      data.writeUIntBE(ink ? 0xf5f3ec : 0x1f5c4d, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
