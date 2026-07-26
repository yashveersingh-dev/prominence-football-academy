// Image optimization pipeline for Prominence Football Academy
// Generates responsive AVIF + WebP sets, JPG fallbacks, LQIP blur placeholders,
// a branded OG image, and an img-data.json manifest (dimensions + LQIP).
import sharp from "sharp";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = ROOT;
const OUT = path.join(ROOT, "public_html", "assets", "img");
fs.mkdirSync(OUT, { recursive: true });

sharp.cache(false);
sharp.concurrency(4);

const AVIF = { quality: 52, effort: 6 };
const WEBP = { quality: 80, effort: 6 };
const JPG  = { quality: 80, mozjpeg: true, progressive: true };

// source -> output basename + responsive widths
const JOBS = [
  { src: "hero-bg.png",    name: "hero",       widths: [480, 768, 1024, 1366, 1717] },
  { src: "tile-home.png",  name: "team-huddle",widths: [512, 768, 1024, 1536] },
  { src: "tile-about.png", name: "player-dribble", widths: [512, 768, 1024, 1536] },
  { src: "tile-blogs.png", name: "player-strike",  widths: [512, 768, 1024, 1536] },
  { src: "tile-join.png",  name: "keeper-save",    widths: [512, 768, 1024, 1536] },
];

const manifest = {};

async function lqip(input) {
  const buf = await sharp(input).resize(24).blur(1.4).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

for (const job of JOBS) {
  const input = path.join(SRC, job.src);
  const meta = await sharp(input).metadata();
  const maxW = Math.min(meta.width, Math.max(...job.widths));
  const widths = job.widths.filter((w) => w <= meta.width);

  for (const w of widths) {
    await sharp(input).resize(w).avif(AVIF).toFile(path.join(OUT, `${job.name}-${w}.avif`));
    await sharp(input).resize(w).webp(WEBP).toFile(path.join(OUT, `${job.name}-${w}.webp`));
  }
  // single JPG fallback at the largest sensible width
  await sharp(input).resize(Math.min(maxW, 1366)).jpeg(JPG).toFile(path.join(OUT, `${job.name}.jpg`));

  manifest[job.name] = {
    width: meta.width,
    height: meta.height,
    ratio: +(meta.width / meta.height).toFixed(4),
    widths,
    lqip: await lqip(input),
  };
  console.log(`✓ ${job.name}  ${meta.width}x${meta.height}  [${widths.join(", ")}]`);
}

// Logo -> webp + a clean square png copy
await sharp(path.join(SRC, "logo.jpg")).resize(256).webp({ quality: 90 }).toFile(path.join(OUT, "logo.webp"));
await sharp(path.join(SRC, "logo.jpg")).resize(256).png().toFile(path.join(OUT, "logo.png"));
manifest.logo = { lqip: await lqip(path.join(SRC, "logo.jpg")) };
console.log("✓ logo");

// Branded Open Graph image (1200x630) from the hero, dark gradient + wordmark
const ogW = 1200, ogH = 630;
const overlay = Buffer.from(`
<svg width="${ogW}" height="${ogH}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0D1B4C" stop-opacity="0.10"/>
      <stop offset="55%" stop-color="#0D1B4C" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#091038" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect width="${ogW}" height="${ogH}" fill="url(#g)"/>
  <text x="70" y="470" font-family="Oswald, Arial, sans-serif" font-size="34" letter-spacing="6"
        fill="#4AA8FF" font-weight="600">PROMINENCE FOOTBALL ACADEMY</text>
  <text x="68" y="552" font-family="Oswald, Arial, sans-serif" font-size="76" letter-spacing="2"
        fill="#F8F6F0" font-weight="700">Develop. Discipline. Dominate.</text>
  <rect x="70" y="500" width="60" height="4" fill="#D4B06A"/>
</svg>`);
await sharp(path.join(SRC, "hero-bg.png"))
  .resize(ogW, ogH, { fit: "cover", position: "centre" })
  .composite([{ input: overlay }])
  .jpeg({ quality: 84 })
  .toFile(path.join(OUT, "og-image.jpg"));
console.log("✓ og-image.jpg");

fs.writeFileSync(path.join(OUT, "img-data.json"), JSON.stringify(manifest, null, 2));
console.log("✓ img-data.json");

// Print byte totals
const files = fs.readdirSync(OUT);
const total = files.reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
console.log(`\n${files.length} files, ${(total / 1024 / 1024).toFixed(2)} MB total in assets/img`);
