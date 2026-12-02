# Erzeugt KrippenABC und KindergartenABC im gleichen Aussehen wie das KinderhortABC.
# Texte: entwurf/abc_krippe_kiga_entwurf.json (Entwurf 02.12.2026, von der Leitung noch zu prüfen).
# Aufruf im Ordner kinderhort-website:
#   python3 entwurf/pdf_neu/abc_krippe_kiga.py   → baut die HTML-Vorlagen
#   node entwurf/pdf_neu/abc_krippe_kiga.js      → druckt sie als PDF nach downloads/
import json, os, html as H, base64
HIER = os.path.dirname(os.path.abspath(__file__))
W = os.path.dirname(os.path.dirname(HIER))
e = H.escape
D = json.load(open(os.path.join(W, "entwurf/abc_krippe_kiga_entwurf.json"), encoding="utf-8"))
KOPF = json.load(open(os.path.join(HIER, "inhalte.json"), encoding="utf-8"))["hortabc"]["kopf"]
SCHRIFT = "data:font/woff2;base64," + base64.b64encode(open(os.path.join(W, "fonts/plus-jakarta-sans-latin-wght-normal.woff2"), "rb").read()).decode()
LOGO = "data:image/png;base64," + base64.b64encode(open(os.path.join(HIER, "logo-dunkel.png"), "rb").read()).decode()

def heft(key, fuss, datei_titel):
    a = D[key]
    teile = [f"<h1>{e(a['titel'])}</h1>", "<p>" + "<br>".join(e(z) for z in a["intro"].split("\n")) + "</p>"]
    for name, _quelle, text in a["eintraege"]:
        teile.append(f"<h2>{e(name)}</h2><p>" + "<br>".join(e(z) for z in text.split("\n")) + "</p>")
    return f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><title>{e(datei_titel)}</title><style>
@font-face {{ font-family: "Plus Jakarta Sans"; src: url("{SCHRIFT}") format("woff2"); font-weight: 200 800; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font-family: "Plus Jakarta Sans", sans-serif; color: #1E3B44; }}
p, h1, h2, h3, h4, ul {{ margin: 0; }}
.logo {{ width: 42mm; height: auto; display: block; }}
@page {{ size: A4; margin: 12mm 10mm 16mm; background: #A8C5C0;
  @bottom-center {{ content: "{fuss}"; font-family: "Plus Jakarta Sans", sans-serif; font-size: 8pt; color: #1E3B44; }} }}
.blatt {{ background: #fff; border-radius: 6mm; padding: 10mm 12mm; -webkit-box-decoration-break: clone; box-decoration-break: clone; font-size: 9.6pt; line-height: 1.5; }}
.kopf {{ display: grid; grid-template-columns: auto 1fr; gap: 7mm; align-items: center; padding-bottom: 5mm; margin-bottom: 6mm; border-bottom: .4mm solid #F1E5E3; }}
.kopf .name {{ font-size: 11pt; font-weight: 700; }} .kopf .adr {{ font-size: 8.4pt; margin-top: 1mm; color: rgb(30 59 68 / .85); }}
h1 {{ font-size: 22pt; letter-spacing: -.02em; margin: 0 0 4mm; }}
h2 {{ font-size: 12pt; margin: 6mm 0 2mm; break-after: avoid; display: flex; align-items: center; gap: 2.5mm; }}
h2::before {{ content: ""; width: 2.6mm; height: 2.6mm; border-radius: 50%; background: #D4B5B0; flex: none; }}
p {{ margin: 0 0 2.4mm; orphans: 3; widows: 3; }}
</style></head><body><div class="blatt">
<div class="kopf"><img class="logo" src="{LOGO}" alt=""><div><p class="name">{e(KOPF[0])}</p><p class="adr">{e(KOPF[1])}</p></div></div>
{"".join(teile)}
</div></body></html>'''

for datei, key, fuss in [("KrippenABC", "krippe", "Krippen-ABC · Stand Dezember 2026"), ("KindergartenABC", "kiga", "Kindergarten-ABC · Stand Dezember 2026")]:
    open(os.path.join(HIER, datei + ".html"), "w", encoding="utf-8").write(heft(key, fuss, datei))
print("Vorlagen gebaut")
