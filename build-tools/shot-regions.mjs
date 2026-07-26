// Focused element screenshots for detail QA.
import http from "http"; import fs from "fs"; import path from "path";
import { fileURLToPath } from "url"; import puppeteer from "puppeteer-core";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public_html");
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "shots");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 5176;
const MIME = { ".html":"text/html",".css":"text/css",".js":"text/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".woff2":"font/woff2",".webp":"image/webp",".avif":"image/avif",".jpg":"image/jpeg",".png":"image/png",".ico":"image/x-icon",".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain" };
const server = http.createServer((req,res)=>{ let u=decodeURIComponent(req.url.split("?")[0]); if(u==="/")u="/index.html"; let f=path.join(ROOT,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){f=path.join(ROOT,"404.html");res.statusCode=404;} fs.readFile(f,(e,d)=>{ if(e){res.statusCode=500;res.end();return;} res.setHeader("Content-Type",MIME[path.extname(f).toLowerCase()]||"application/octet-stream"); res.end(d); }); });
await new Promise(r=>server.listen(PORT,r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless:"new", args:["--no-sandbox","--hide-scrollbars","--force-color-profile=srgb"] });

// page, selector, outname
const jobs = [
  ["index", ".hero", "r-hero"],
  ["index", "#why", "r-why"],
  ["index", "#programs", "r-programs"],
  ["index", ".tw", "r-testimonials"],
  ["about", ".page-hero", "r-about-hero"],
  ["about", ".mv", "r-mv"],
  ["about", ".way__row:first-child", "r-way"],
  ["about", ".team", "r-team"],
  ["programs", ".compare-wrap", "r-compare"],
  ["programs", ".programs", "r-prog-cards"],
  ["contact", ".contact-grid", "r-contact"],
];
for (const [pg, sel, name] of jobs) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name:"prefers-reduced-motion", value:"reduce" }]);
  await page.goto(`http://localhost:${PORT}/${pg}.html`, { waitUntil:"networkidle2", timeout:30000 });
  await new Promise(r=>setTimeout(r,400));
  const el = await page.$(sel);
  if (el) { await el.screenshot({ path: path.join(OUT, name+".png") }); console.log("  "+name+".png"); }
  else console.log("  MISSING SELECTOR:", sel, "on", pg);
  await page.close();
}
await browser.close(); server.close(); console.log("done");
