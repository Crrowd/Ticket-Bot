# Erzeugt Ferienplan, Medikamentenvereinbarung und KinderhortABC im Salbei-Stil (Gestaltung A).
# Die Texte stehen wörtlich in inhalte.json (aus den Original-PDFs übernommen, nichts weggelassen, nichts hinzugefügt).
# Aufruf im Ordner kinderhort-website:
#   python3 entwurf/pdf_neu/pdfs_salbei.py      → baut die HTML-Vorlagen
#   node entwurf/pdf_neu/pdfs_salbei.js         → druckt sie als PDF nach downloads/
import json, os, html as H, base64
from PIL import Image
HIER = os.path.dirname(os.path.abspath(__file__))
W = os.path.dirname(os.path.dirname(HIER))
e = H.escape
D = json.load(open(os.path.join(HIER, "inhalte.json"), encoding="utf-8"))

# Logo mit dunkler Schrift für weißes Papier (Wimpel bleiben farbig)
lg = Image.open(os.path.join(W, "img/logo.png")).convert("RGBA"); px = lg.load()
for y in range(lg.height):
    for x in range(lg.width):
        r, g, b, a = px[x, y]
        if a and max(r, g, b) - min(r, g, b) < 14 and r > 150: px[x, y] = (30, 59, 68, a)
lg.resize((515, 304), Image.LANCZOS).save(os.path.join(HIER, "logo-dunkel.png"))
SCHRIFT = "data:font/woff2;base64," + base64.b64encode(open(os.path.join(W, "fonts/plus-jakarta-sans-latin-wght-normal.woff2"), "rb").read()).decode()
LOGO = "data:image/png;base64," + base64.b64encode(open(os.path.join(HIER, "logo-dunkel.png"), "rb").read()).decode()

GRUND = f'''@font-face {{ font-family: "Plus Jakarta Sans"; src: url("{SCHRIFT}") format("woff2"); font-weight: 200 800; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ font-family: "Plus Jakarta Sans", sans-serif; color: #1E3B44; }}
p, h1, h2, h3, h4, ul {{ margin: 0; }}
.logo {{ width: 42mm; height: auto; display: block; }}
'''
EINSEITE = '''@page { size: A4; margin: 0; }
.a4 { width: 210mm; height: 297mm; background: #A8C5C0; padding: 8mm; display: flex; overflow: hidden; }
.innen { flex: 1; display: flex; flex-direction: column; min-height: 0; background: #fff; border-radius: 6mm; padding: 9mm 10mm; overflow: hidden; }
'''

def seite(titel, css, body):
    return f'<!doctype html><html lang="de"><head><meta charset="utf-8"><title>{e(titel)}</title><style>{GRUND}{css}</style></head><body>{body}</body></html>'

# ---------- Ferienplan ----------
F = D["ferienplan"]
def zelle(t):
    t = t.split("|"); return e(t[0]) + (f"<small>{e(t[1])}</small>" if len(t) > 1 else "")
rows = "".join("<tr>" + "".join(f"<td>{zelle(c)}</td>" for c in z) + "</tr>" for z in F["F_ZEILEN"])
rows += f'<tr class="summe"><td colspan="5">{e(F["F_SUMME"][0])}</td><td>{e(F["F_SUMME"][1])}</td></tr>'
ferien = seite("Ferienplan 2026/2027", EINSEITE + '''
.f-kopf { display: grid; grid-template-columns: auto 1fr; gap: 7mm; align-items: center; margin-bottom: 6mm; }
.haus { font-size: 9.5pt; font-weight: 600; color: #2D6A6A; }
.unter { font-size: 10.5pt; font-weight: 600; margin: 1mm 0 1.5mm; }
h1 { font-size: 17pt; line-height: 1.15; letter-spacing: -.02em; font-weight: 700; }
table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 9.2pt; font-variant-numeric: tabular-nums; }
th { text-align: left; font-size: 8.2pt; line-height: 1.25; font-weight: 700; padding: 2.2mm; vertical-align: bottom; background: #F1E5E3; }
th:first-child { border-radius: 2.5mm 0 0 2.5mm; } th:last-child { border-radius: 0 2.5mm 2.5mm 0; }
td { padding: 1.8mm 2.2mm; vertical-align: top; }
tbody tr:not(.summe) td { border-bottom: .3mm solid #E6EEEC; }
td small { display: block; font-size: 7.2pt; color: rgb(30 59 68 / .7); }
td:first-child { font-weight: 600; } th:last-child, td:last-child { text-align: right; }
tr.summe td { font-weight: 700; background: #D4B5B0; }
tr.summe td:first-child { border-radius: 2.5mm 0 0 2.5mm; } tr.summe td:last-child { border-radius: 0 2.5mm 2.5mm 0; }
.zwei { display: grid; gap: 5mm; margin-top: 6mm; font-size: 8.8pt; line-height: 1.45; }
h2 { font-size: 10pt; margin-bottom: 2mm; }
.vormerk { background: #F3F8F7; border-radius: 4mm; padding: 4mm 5mm; }
.vormerk ul { padding-left: 4.5mm; display: grid; gap: 1mm; } .vormerk li::marker { color: #C9A49E; }
.brief p { margin-bottom: 2mm; } .brief .gruss { margin-top: 3mm; }
''', f'''<div class="a4"><div class="innen">
<div class="f-kopf"><img class="logo" src="{LOGO}" alt=""><div><p class="haus">{e(F["F_KOPF1"])}</p><p class="unter">{e(F["F_KOPF2"])}</p><h1>{e(F["F_KOPF3"])}</h1></div></div>
<table><thead><tr>{"".join(f"<th>{e(s)}</th>" for s in F["F_SPALTEN"])}</tr></thead><tbody>{rows}</tbody></table>
<div class="zwei"><section class="vormerk"><h2>{e(F["F_VORMERK"])}</h2><ul>{"".join(f"<li>{e(p)}</li>" for p in F["F_PUNKTE"])}</ul></section>
<section class="brief"><h2>{e(F["F_ANREDE"])}</h2>{"".join(f"<p>{e(a)}</p>" for a in F["F_ABS"])}<p class="gruss">{e(F["F_GRUSS"][0])}</p><p><b>{e(F["F_GRUSS"][1])}</b><br>{e(F["F_GRUSS"][2])}</p></section></div>
</div></div>''')

# ---------- Medikamentenvereinbarung ----------
M = D["medikamente"]
medi = seite("Medikamentenvereinbarung", EINSEITE + '''
.m-kopf { display: flex; justify-content: space-between; align-items: flex-start; gap: 6mm; margin-bottom: 8mm; }
.m-kontakt { text-align: right; font-size: 8.8pt; line-height: 1.5; }
.m-titel { text-align: center; margin-bottom: 5mm; } .m-titel h1 { font-size: 15pt; letter-spacing: -.01em; } .m-titel p { font-size: 10pt; margin-top: 1mm; }
h2 { text-align: center; font-size: 11pt; margin-bottom: 6mm; }
.m-satz { font-size: 10.5pt; line-height: 2.1; margin-bottom: 5mm; }
.linie { display: inline-block; border-bottom: .3mm solid #1E3B44; vertical-align: baseline; } .l1 { width: 62mm; } .l2 { width: 42mm; }
table { width: 100%; border-collapse: collapse; font-size: 9.5pt; table-layout: fixed; }
th { text-align: left; font-weight: 600; padding: 2.5mm; vertical-align: top; line-height: 1.3; background: #F1E5E3; border: .3mm solid #9fb3b0; }
td { height: 22mm; border: .3mm solid #9fb3b0; }
.m-unter { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 6mm; margin-top: auto; margin-bottom: 7mm; }
.m-unter .linie { display: block; width: 100%; height: 12mm; } .m-unter small { display: block; font-size: 8.5pt; margin-top: 1.2mm; }
.m-fuss { font-size: 8pt; line-height: 1.5; color: rgb(30 59 68 / .85); padding-top: 3mm; border-top: .3mm solid #F1E5E3; }
''', f'''<div class="a4"><div class="innen">
<div class="m-kopf"><img class="logo" src="{LOGO}" alt=""><p class="m-kontakt">{"<br>".join(e(k) for k in M["M_KONTAKT"])}</p></div>
<div class="m-titel"><h1>{e(M["M_TITEL"][0])}</h1><p>{e(M["M_TITEL"][1])}</p></div>
<h2>{e(M["M_ARZT"])}</h2>
<p class="m-satz">{e(M["M_SATZ"][0])} <span class="linie l1"></span> {e(M["M_SATZ"][1])} <span class="linie l2"></span> {e(M["M_SATZ"][2])}</p>
<table><thead><tr>{"".join(f"<th>{e(s)}</th>" for s in M["M_SPALTEN"])}</tr></thead><tbody>{"<tr><td></td><td></td><td></td></tr>" * 4}</tbody></table>
<div class="m-unter">{"".join(f'<div><span class="linie"></span><small>{e(u)}</small></div>' for u in M["M_UNTER"])}</div>
<p class="m-fuss">{"<br>".join(e(f) for f in M["M_FUSS"])}</p>
</div></div>''')

# ---------- KinderhortABC (mehrseitig) ----------
A = D["hortabc"]
teile, liste = [], []
def liste_zu():
    global liste
    if liste: teile.append("<ul>" + "".join(f"<li>{e(x)}</li>" for x in liste) + "</ul>"); liste = []
for art, text in A["bloecke"]:
    if art == "li": liste.append(text); continue
    liste_zu()
    t = "<br>".join(e(z) for z in text.split("\n"))
    if art == "titel": teile.append(f"<h1>{t}</h1>")
    elif art == "h3": teile.append(f'<h2>{t}</h2>')
    elif art == "h4": teile.append(f'<h3>{t}</h3>')
    else: teile.append(f"<p>{t}</p>")
liste_zu()
abc = seite("KinderhortABC", '''
@page { size: A4; margin: 12mm 10mm 16mm; background: #A8C5C0;
  @bottom-center { content: "Hort ABC Stand 2021"; font-family: "Plus Jakarta Sans", sans-serif; font-size: 8pt; color: #1E3B44; } }
.blatt { background: #fff; border-radius: 6mm; padding: 10mm 12mm; -webkit-box-decoration-break: clone; box-decoration-break: clone; font-size: 9.6pt; line-height: 1.5; }
.kopf { display: grid; grid-template-columns: auto 1fr; gap: 7mm; align-items: center; padding-bottom: 5mm; margin-bottom: 6mm; border-bottom: .4mm solid #F1E5E3; }
.kopf .name { font-size: 11pt; font-weight: 700; } .kopf .adr { font-size: 8.4pt; margin-top: 1mm; color: rgb(30 59 68 / .85); }
h1 { font-size: 22pt; letter-spacing: -.02em; margin: 0 0 4mm; }
h2 { font-size: 12pt; margin: 6mm 0 2mm; break-after: avoid; display: flex; align-items: center; gap: 2.5mm; }
h2::before { content: ""; width: 2.6mm; height: 2.6mm; border-radius: 50%; background: #D4B5B0; flex: none; }
h3 { font-size: 10.4pt; margin: 4mm 0 1.5mm; color: #2D6A6A; break-after: avoid; }
p { margin: 0 0 2.4mm; } ul { margin: 0 0 2.4mm; padding-left: 5mm; } li::marker { color: #C9A49E; }
p, li { orphans: 3; widows: 3; }
.alt { margin-top: 8mm; font-size: 7.6pt; color: rgb(30 59 68 / .7); }
''', f'''<div class="blatt">
<div class="kopf"><img class="logo" src="{LOGO}" alt=""><div><p class="name">{e(A["kopf"][0])}</p><p class="adr">{e(A["kopf"][1])}</p></div></div>
{"".join(teile)}
<p class="alt">{e(A["schluss"][0])}<br>{e(A["schluss"][1])}</p>
</div>''')

for name, inhalt in [("Ferienplan_2026_27", ferien), ("Medikamentenvereinbarung", medi), ("HortABC", abc)]:
    open(os.path.join(HIER, name + ".html"), "w", encoding="utf-8").write(inhalt)
print("Vorlagen gebaut")
