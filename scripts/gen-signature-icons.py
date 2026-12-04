#!/usr/bin/env python3
# Genera los PNG de iconos de firma (contacto gris + redes en color oficial) en apps/web/public/signature/.
# Gmail descarta SVG inline, por eso la firma usa PNG remotos. Rasteriza con Chrome headless (transparente)
# desde scripts/signature-icons.json (fuente única de paths/colores). Uso: python3 scripts/gen-signature-icons.py
import json, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "apps/web/public/signature"
TMP = ROOT / "node_modules/.cache/sig-svg"
OUT.mkdir(parents=True, exist_ok=True); TMP.mkdir(parents=True, exist_ok=True)
data = json.loads((ROOT / "scripts/signature-icons.json").read_text())

def render(name, svg, px):
    sp = TMP / f"{name}.svg"; sp.write_text(svg)
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu",
        f"--screenshot={OUT / (name + '.png')}", f"--window-size={px},{px}",
        "--default-background-color=00000000", "--hide-scrollbars", f"file://{sp}"],
        check=True, capture_output=True)

for name, v in data["social"].items():
    render(name, f'<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"><path fill="{v["color"]}" d="{v["path"]}"/></svg>', 40)
for name, path in data["contact"].items():
    render(name, f'<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgb(90,90,90)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"/></svg>', 28)
print("ok:", list(data["social"]) + list(data["contact"]))
