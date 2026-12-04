"""Regenerate docs/palettes.svg from css/tokens.css + css/themes.css (dark values). Run from repo root: python3 scripts/palettes-svg.py"""
import re, sys
tok, thm, out = (sys.argv[1:4] + ["css/tokens.css", "css/themes.css", "docs/palettes.svg"][len(sys.argv[1:4]):])
def parse(block):
    return {k: d for k, l, d in re.findall(r'--([\w-]+):\s*light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)', block)}
root = re.search(r':root\s*\{(.*?)\}', open(tok).read(), re.S).group(1)
pals = [("laneforge (default)", parse(root))]
names = {"catppuccin-mocha":"catppuccin mocha","catppuccin-macchiato":"catppuccin macchiato","catppuccin-frappe":"catppuccin frappé","rose-pine":"rosé pine","tokyo-night":"tokyo night"}
for n, b in re.findall(r':root\[data-palette="([\w-]+)"\]\s*\{(.*?)\}', open(thm).read(), re.S):
    pals.append((names.get(n, n), parse(b)))
keys = ["surface","surface-raised","text","muted","accent","good","warn","info"]
W, RH, PAD, SW = 760, 56, 16, 40
H = PAD + len(pals) * (RH + 8) + PAD - 8
o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="-apple-system, Segoe UI, Helvetica, Arial, sans-serif">',
     '<title>Laneforge palettes (dark values)</title>', f'<rect width="{W}" height="{H}" rx="12" fill="#0b0b0a"/>']
for i, (name, v) in enumerate(pals):
    y = PAD + i * (RH + 8)
    o.append(f'<rect x="{PAD}" y="{y}" width="{W-2*PAD}" height="{RH}" rx="8" fill="{v["bg"]}" stroke="{v["line"]}"/>')
    o.append(f'<text x="{PAD+16}" y="{y+RH/2+5}" font-size="15" font-weight="600" fill="{v["text"]}">{name}</text>')
    x0 = W - PAD - 16 - len(keys) * (SW + 6) + 6
    for j, k in enumerate(keys):
        o.append(f'<rect x="{x0 + j*(SW+6)}" y="{y+(RH-SW)/2}" width="{SW}" height="{SW}" rx="6" fill="{v[k]}" stroke="{v["line-strong"]}"/>')
o.append('</svg>')
open(out, "w").write("\n".join(o) + "\n")
print(len(pals), "palettes")
