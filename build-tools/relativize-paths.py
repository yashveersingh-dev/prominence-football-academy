#!/usr/bin/env python3
"""Convert absolute root-relative refs (/assets, /page.html, /favicon.ico, etc.)
to relative paths so the site works at a domain root (cPanel) AND under a
subpath (GitHub Pages project site). Leaves https:// absolute URLs untouched."""
import glob, os

HTML = {
    '"/assets/': '"assets/',
    ', /assets/': ', assets/',
    '"/favicon.ico"': '"favicon.ico"',
    '"/site.webmanifest"': '"site.webmanifest"',
    '"/index.html"': '"index.html"',
    '"/about.html"': '"about.html"',
    '"/programs.html"': '"programs.html"',
    '"/contact.html"': '"contact.html"',
    '"/404.html"': '"404.html"',
}

for f in glob.glob("public_html/*.html"):
    t = open(f, encoding="utf-8").read()
    n = 0
    for a, b in HTML.items():
        c = t.count(a); n += c; t = t.replace(a, b)
    open(f, "w", encoding="utf-8").write(t)
    print(f"{os.path.basename(f)}: {n} refs relativized")

# Manifest
mf = "public_html/site.webmanifest"
t = open(mf, encoding="utf-8").read()
t = t.replace('"/"', '"./"').replace('"/assets/icons/', '"assets/icons/')
open(mf, "w", encoding="utf-8").write(t)
print("site.webmanifest: start_url/scope/icons relativized")

# Verify no stray absolute asset/page refs remain
import re
left = 0
for f in glob.glob("public_html/*.html"):
    for m in re.findall(r'(?:href|src|imagesrcset)="/[^"]*"', open(f, encoding="utf-8").read()):
        print("  REMAINING:", os.path.basename(f), m); left += 1
print("Remaining absolute asset/page refs:", left)
