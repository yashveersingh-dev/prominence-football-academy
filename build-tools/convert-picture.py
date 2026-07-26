#!/usr/bin/env python3
"""Wrap every content <img class="blurup" ...webp...> in a <picture> with an
AVIF source (smaller) + WebP source, keeping the original <img> as fallback.
Heroes (no .blurup class, preloaded) are left as plain <img>."""
import re, glob, os

pat = re.compile(r'<img class="blurup"[^>]*>')
sizes_re = re.compile(r'sizes="([^"]+)"')
srcset_re = re.compile(r'srcset="([^"]+)"')

total = 0
for f in glob.glob("public_html/*.html"):
    txt = open(f, encoding="utf-8").read()
    cnt = [0]
    def repl(m):
        tag = m.group(0)
        ss = srcset_re.search(tag)
        if not ss:
            return tag
        webp = ss.group(1)
        avif = webp.replace(".webp", ".avif")
        sz = sizes_re.search(tag)
        sizes = sz.group(1) if sz else "100vw"
        cnt[0] += 1
        return (
            '<picture>'
            f'<source type="image/avif" srcset="{avif}" sizes="{sizes}">'
            f'<source type="image/webp" srcset="{webp}" sizes="{sizes}">'
            f'{tag}'
            '</picture>'
        )
    new = pat.sub(repl, txt)
    if new != txt:
        open(f, "w", encoding="utf-8").write(new)
    print(f"{os.path.basename(f)}: wrapped {cnt[0]} image(s)")
    total += cnt[0]
print("Total wrapped:", total)
