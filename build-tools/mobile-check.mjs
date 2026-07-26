import http from "http"; import fs from "fs"; import path from "path";
import { fileURLToPath } from "url"; import puppeteer from "puppeteer-core";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public_html");
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "shots");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 5177;
const MIME = { ".html":"text/html",".css":"text/css",".js":"text/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".woff2":"font/woff2",".webp":"image/webp",".avif":"image/avif",".jpg":"image/jpeg",".png":"image/png",".ico":"image/x-icon",".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain" };
const server = http.createServer((req,res)=>{ let u=decodeURIComponent(req.url.split("?")[0]); if(u==="/")u="/index.html"; let f=path.join(ROOT,u); if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){f=path.join(ROOT,"404.html");res.statusCode=404;} fs.readFile(f,(e,d)=>{ if(e){res.statusCode=500;res.end();return;} res.setHeader("Content-Type",MIME[path.extname(f).toLowerCase()]||"application/octet-stream"); res.end(d); }); });
await new Promise(r=>server.listen(PORT,r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless:"new", args:["--no-sandbox","--hide-scrollbars","--force-color-profile=srgb"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

// Mobile hero (real experience — wait out preloader)
await page.goto(`http://localhost:${PORT}/index.html`, { waitUntil:"networkidle2" });
await new Promise(r=>setTimeout(r,1600));
await page.screenshot({ path: path.join(OUT,"m-hero.png") });
console.log("  m-hero.png");

// Open mobile menu
await page.click("#navToggle");
await new Promise(r=>setTimeout(r,900));
await page.screenshot({ path: path.join(OUT,"m-menu.png") });
console.log("  m-menu.png");

// Programs mobile (reduced, full content) — viewport top
await page.emulateMediaFeatures([{ name:"prefers-reduced-motion", value:"reduce" }]);
await page.goto(`http://localhost:${PORT}/programs.html`, { waitUntil:"networkidle2" });
await new Promise(r=>setTimeout(r,500));
await page.screenshot({ path: path.join(OUT,"m-programs-top.png") });
console.log("  m-programs-top.png");

await browser.close(); server.close(); console.log("done");
