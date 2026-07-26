#!/usr/bin/env python3
"""Fetch and self-host Google Fonts (variable woff2, latin + latin-ext only).
Writes woff2 files + fonts.css into public_html/assets/fonts/."""
import re, os, urllib.request, sys

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public_html", "assets", "fonts"))
os.makedirs(OUT, exist_ok=True)

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36")

# family key -> css2 query (variable axes)
FAMILIES = {
    "inter":    "Inter:wght@400..700",
    "oswald":   "Oswald:wght@400..700",
    "fraunces": "Fraunces:ital,opsz,wght@1,9..144,300..600",
}
KEEP_SUBSETS = {"latin", "latin-ext"}

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return urllib.request.urlopen(req, timeout=60).read()

block_re = re.compile(
    r"/\*\s*(?P<subset>[\w-]+)\s*\*/\s*@font-face\s*\{(?P<body>[^}]*)\}",
    re.DOTALL)

css_out = ["/* Self-hosted variable fonts — Prominence Football Academy */\n"]

for key, q in FAMILIES.items():
    url = f"https://fonts.googleapis.com/css2?family={q}&display=swap"
    css = fetch(url).decode("utf-8")
    found = 0
    for m in block_re.finditer(css):
        subset = m.group("subset")
        if subset not in KEEP_SUBSETS:
            continue
        body = m.group("body")
        fam   = re.search(r"font-family:\s*'([^']+)'", body).group(1)
        style = re.search(r"font-style:\s*([^;]+);", body).group(1).strip()
        weight= re.search(r"font-weight:\s*([^;]+);", body).group(1).strip()
        urange= re.search(r"unicode-range:\s*([^;]+);", body).group(1).strip()
        src   = re.search(r"url\((https://[^)]+\.woff2)\)", body).group(1)
        fname = f"{key}-{subset}.woff2"
        data = fetch(src)
        with open(os.path.join(OUT, fname), "wb") as f:
            f.write(data)
        print(f"  {fname:24} {len(data)//1024:4}KB  ({fam} {style} {weight} / {subset})")
        css_out.append(
            "@font-face{\n"
            f"  font-family:'{fam}';\n"
            f"  font-style:{style};\n"
            f"  font-weight:{weight};\n"
            f"  font-display:swap;\n"
            f"  src:url('{fname}') format('woff2-variations');\n"
            f"  unicode-range:{urange};\n"
            "}\n")
        found += 1
    print(f"{key}: {found} subset file(s)")

with open(os.path.join(OUT, "fonts.css"), "w", encoding="utf-8") as f:
    f.write("\n".join(css_out))
print("Wrote fonts.css ->", OUT)
