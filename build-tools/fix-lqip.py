#!/usr/bin/env python3
"""Rewrite every inline LQIP background data-URI in the HTML using the exact,
correctly-padded base64 from img-data.json, matched to the image in the next <img>."""
import re, json, os, glob, base64

root = "public_html"
man = json.load(open(os.path.join(root, "assets/img/img-data.json"), encoding="utf-8"))
lqip = {k: v["lqip"].split(",", 1)[1] for k, v in man.items() if "lqip" in v}

pat = re.compile(
    r"(background-image:url\('data:image/webp;base64,)([^']*)('\)[\s\S]{0,600}?src=\"/assets/img/)([a-z-]+)(-\d+\.webp\")"
)

fixed_total = 0
for f in glob.glob(os.path.join(root, "*.html")):
    txt = open(f, encoding="utf-8").read()
    cnt = [0]
    def repl(m):
        name = m.group(4)
        if name not in lqip:
            return m.group(0)
        cnt[0] += 1
        return m.group(1) + lqip[name] + m.group(3) + name + m.group(5)
    new = pat.sub(repl, txt)
    if new != txt:
        open(f, "w", encoding="utf-8").write(new)
    print(f"{os.path.basename(f)}: rewrote {cnt[0]} LQIP background(s)")
    fixed_total += cnt[0]

# validate everything now
bad = 0
for f in glob.glob(os.path.join(root, "*.html")):
    for u in set(re.findall(r"data:image/webp;base64,([A-Za-z0-9+/=]+)", open(f, encoding="utf-8").read())):
        try:
            raw = base64.b64decode(u, validate=True)
            assert raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
        except Exception as e:
            bad += 1; print("  STILL BAD:", os.path.basename(f), str(e), u[:30])
print(f"Total rewritten: {fixed_total}. Validation: {'ALL VALID' if bad == 0 else str(bad)+' bad'}")
