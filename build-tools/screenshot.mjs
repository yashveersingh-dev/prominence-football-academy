// Headless visual QA: serve public_html, screenshot each page at desktop + mobile.
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer-core";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public_html");
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "shots");
fs.mkdirSync(OUT, { recursive: true });

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 5174;
const MIME = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".webp": "image/webp",
  ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".ico": "image/x-icon", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain"
};

const server = http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/") url = "/index.html";
  let file = path.join(ROOT, url);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(ROOT, "404.html"); res.statusCode = 404;
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.statusCode = 500; res.end("err"); return; }
    res.setHeader("Content-Type", MIME[path.extname(file).toLowerCase()] || "application/octet-stream");
    res.end(data);
  });
});

const pages = ["index", "about", "programs", "contact"];
const views = [
  { name: "desktop", width: 1440, height: 900, dsf: 1 },
  { name: "mobile", width: 390, height: 844, dsf: 2 }
];

await new Promise((r) => server.listen(PORT, r));
console.log("Serving on", PORT);

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: "new",
  args: ["--no-sandbox", "--hide-scrollbars", "--force-color-profile=srgb"]
});

const reduce = process.argv.includes("--reduce");
for (const v of views) {
  for (const p of pages) {
    const page = await browser.newPage();
    await page.setViewport({ width: v.width, height: v.height, deviceScaleFactor: v.dsf });
    if (reduce) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    const errs = [];
    page.on("pageerror", (e) => errs.push("JS: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") errs.push("CONSOLE: " + m.text()); });
    page.on("requestfailed", (r) => errs.push("REQ FAIL: " + r.url() + " " + (r.failure()?.errorText || "")));
    await page.goto(`http://localhost:${PORT}/${p}.html`, { waitUntil: "networkidle2", timeout: 30000 });
    // trigger scroll reveals, then return to top
    await page.evaluate(async () => {
      await new Promise((res) => {
        let y = 0; const step = () => {
          y += window.innerHeight * 0.8; window.scrollTo(0, y);
          if (y < document.body.scrollHeight) setTimeout(step, 60); else { window.scrollTo(0, 0); res(); }
        }; step();
      });
    });
    await new Promise((r) => setTimeout(r, 700));
    const out = path.join(OUT, `${p}-${v.name}.png`);
    await page.screenshot({ path: out, fullPage: true });
    const size = (fs.statSync(out).size / 1024).toFixed(0);
    console.log(`  ${p}-${v.name}.png  ${size}KB${errs.length ? "  ⚠ " + errs.length + " issue(s)" : ""}`);
    errs.slice(0, 8).forEach((e) => console.log("      " + e));
    await page.close();
  }
}

await browser.close();
server.close();
console.log("Done.");
