// Favicon + app-icon generator for Prominence Football Academy.
// Builds PNG icons from the crest logo, a maskable icon on a navy safe-zone,
// and packs a real multi-resolution favicon.ico (PNG-in-ICO).
import sharp from "sharp";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOGO = path.join(ROOT, "logo.jpg");
const OUT = path.join(ROOT, "public_html", "assets", "icons");
fs.mkdirSync(OUT, { recursive: true });

const NAVY = { r: 13, g: 27, b: 76, alpha: 1 }; // #0D1B4C

async function png(size, file) {
  const buf = await sharp(LOGO).resize(size, size, { fit: "cover" }).png().toBuffer();
  fs.writeFileSync(path.join(OUT, file), buf);
  return buf;
}

// Standard icons
const b16 = await png(16, "favicon-16.png");
const b32 = await png(32, "favicon-32.png");
const b48 = await png(48, "favicon-48.png");
await png(180, "apple-touch-icon.png");
await png(192, "icon-192.png");
await png(512, "icon-512.png");

// Maskable: crest on navy with ~16% padding so it survives platform masking
const inner = Math.round(512 * 0.72);
const crest = await sharp(LOGO).resize(inner, inner, { fit: "cover" }).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: NAVY } })
  .composite([{ input: crest, gravity: "centre" }])
  .png()
  .toFile(path.join(OUT, "maskable-512.png"));

// Pack favicon.ico from 16/32/48 PNG buffers
function buildIco(images) {
  const count = images.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  const entries = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;
  const bodies = [];
  images.forEach((img, i) => {
    const e = entries.subarray(i * 16, i * 16 + 16);
    e.writeUInt8(img.size >= 256 ? 0 : img.size, 0);
    e.writeUInt8(img.size >= 256 ? 0 : img.size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(img.buf.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += img.buf.length;
    bodies.push(img.buf);
  });
  return Buffer.concat([header, entries, ...bodies]);
}

const ico = buildIco([
  { size: 16, buf: b16 },
  { size: 32, buf: b32 },
  { size: 48, buf: b48 },
]);
fs.writeFileSync(path.join(ROOT, "public_html", "favicon.ico"), ico);

console.log("✓ favicons + maskable + favicon.ico generated");
console.log(fs.readdirSync(OUT).join(", "));
