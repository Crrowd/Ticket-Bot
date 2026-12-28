"""Dunkelmodus: erzeugt css/dunkel.css automatisch aus css/style.css.

Jede Regel mit Farben wird als Kopie unter `html.dunkel` angelegt, mit getauschten Farben:
helle Flächen werden Petrol, dunkle Schrift wird hell. Rosé und Salbei bleiben Akzente.
Weil alles aus style.css abgeleitet wird, bleibt der Dunkelmodus nach Änderungen automatisch aktuell.
Feinkorrekturen stehen unten in HANDARBEIT.
"""
import re

# Dunkle Töne, aus der Palette abgeleitet
SEITE = "#2B4A52"   # Seitengrund: „Abend-Petrol“ – mittleres Petrol, nicht nachtschwarz
KARTE = "#34565E"   # Karten, Papierflächen
KARTE2 = "#3E605B"  # statt Tint #E2EDEB: gedämpftes Salbei
ROSE_D = "#6B5258"  # statt Rosé-hell: gedämpftes Rosé (Flächen bleiben farbig)
# Die Handarbeit und einige feste Verläufe sind in den alten Tönen geschrieben; erzeuge() setzt sie auf die neuen um
UMSETZEN = [("#24474F", KARTE2), ("#3A4049", ROSE_D), ("#17313A", SEITE)]
TEXT = "#E6EEEC"   # Fließtext: weiches Papierweiß
TEXT2 = "#D2DEDB"  # Nebentext
KOPF = "#F3F8F7"   # Überschriften: Papier
TEXT3 = "#D2DEDB"

FARB = re.compile(r"^(color|fill|stroke|caret-color|text-decoration-color|accent-color|--fg|--fg-soft|--rule|border(-[a-z-]+)?|outline(-color)?|column-rule)$")
GRUND = re.compile(r"^(-webkit-)?background(-[a-z-]+)?$")


def _farbe(v):
    for a, b in [("var(--ink-soft)", TEXT2), ("var(--ink)", TEXT), ("#1E3B44", TEXT), ("#1e3b44", TEXT),
                 ("#2C4A52", TEXT2), ("#4F656B", TEXT3), ("#4f656b", TEXT3), ("#2D6A6A", TEXT3), ("#2d6a6a", TEXT3),
                 ("var(--surface)", TEXT3), ("var(--cloud-a)", TEXT3),
                 ("var(--ink-rgb)", "var(--white-rgb)"), ("var(--print-soft)", TEXT2),
                 ("#5A6E74", TEXT3), ("#5a6e74", TEXT3), ("rgba(30,59,68,", "rgba(243,248,247,"), ("rgba(30, 59, 68,", "rgba(243, 248, 247,")]:
        v = v.replace(a, b)
    return v


def _grund(v):
    for a, b in [("var(--paper)", KARTE), ("#F3F8F7", KARTE), ("#f3f8f7", KARTE), ("#fff", KARTE), ("#FFF", KARTE),
                 ("#ffffff", KARTE), (" white", " " + KARTE), ("#FBF6F5", ROSE_D), ("#E2EDEB", KARTE2), ("#e2edeb", KARTE2),
                 ("var(--rose-soft)", ROSE_D), ("#F1E5E3", ROSE_D), ("#f1e5e3", ROSE_D),
                 ("var(--bg-alt)", KARTE2), ("var(--bg)", SEITE), ("var(--next-tint)", KARTE2),
                 ("#D3E4E0", "#24474F"), ("#EEDDD9", "#3A4049"),
                 ("rgb(211 228 224", "rgb(36 71 79"), ("rgb(238 221 217", "rgb(58 64 73"),
                 ("rgb(243 248 247", "rgb(30 59 68"), ("var(--paper-rgb)", "30 59 68")]:
        v = v.replace(a, b)
    v = re.sub(r"rgb\(var\(--ink-rgb\) / (0?\.[5-9]\d*|1)\)", r"rgb(13 27 32 / \1)", v)
    v = v.replace("var(--ink-rgb)", "var(--white-rgb)")
    v = v.replace("korn.webp", "korn-hell.webp").replace("korn-zart.webp", "korn-hell.webp")
    return v


HELL = re.compile(r"background(-color)?:\s*(var\(--rose\)|var\(--rose-deep\)|#D4B5B0|#C9A49E|#d4b5b0|var\(--ok\)|#A8C5C0)")
DUNKEL = re.compile(r"background(-color)?:\s*(var\(--ink\)|#1E3B44|var\(--surface\)|#2D6A6A|var\(--deep\)|#17313A|#24474F|#3A4049|#2B4A52|#34565E|#3E605B|#6B5258)")


def _decls(body):
    """Zerlegt einen Regelrumpf in (Eigenschaft, Wert)-Paare."""
    out = []
    for teil in re.split(r";(?![^(]*\))", body):
        if ":" not in teil: continue
        p, v = teil.split(":", 1)
        p = p.strip()
        if p and re.match(r"^-?-?[a-z][a-z0-9-]*$", p): out.append((p, v.strip()))
    return out


def _regel(sel, body):
    """Gibt die dunklen Deklarationen einer Regel zurück (oder None)."""
    neu, geaendert = [], False
    for p, v in _decls(body):
        if FARB.match(p): w = _farbe(v)
        elif GRUND.match(p): w = _grund(v)
        elif p == "box-shadow":
            w = v.replace("var(--ink-rgb)", "var(--night-rgb)")
            if w == v: continue
        else: continue
        geaendert |= w != v
        neu.append((p, w))
    if not neu: return None
    text = "; ".join(p + ": " + v for p, v in neu)
    pseudo = re.search(r"::?(before|after)|:hover|mark", sel)
    imp = " !important" if any(p == "color" and "!important" in v for p, v in neu) else ""
    if HELL.search(text) and not re.search(r"lp-leit|lp-stimmen", sel) and not pseudo:
        neu = [(p, v) for p, v in neu if p != "color"] + [("color", "#1E3B44" + imp), ("--fg", "#1E3B44"), ("--fg-soft", "#2C4A52")]
        geaendert = True
    elif DUNKEL.search(text) and not re.search(r"(^|; )color:\s*(#F|var\(--on|var\(--paper|#fff|var\(--fg)", text) and not re.search(r"::?(before|after)", sel):
        t = KOPF if re.search(r"background(-color)?:\s*(var\(--surface\)|#2D6A6A)", text) else TEXT
        t2 = KOPF if t == KOPF else TEXT2
        neu = [(p, v) for p, v in neu if p != "color"] + [("color", t + imp), ("--fg", t), ("--fg-soft", t2)]
        geaendert = True
    return neu


def _praefix(sel):
    teile, tiefe, start = [], 0, 0
    for i, ch in enumerate(sel):
        if ch == "(": tiefe += 1
        elif ch == ")": tiefe -= 1
        elif ch == "," and tiefe == 0: teile.append(sel[start:i]); start = i + 1
    teile.append(sel[start:])
    out = []
    for s in teile:
        s = s.strip()
        if not s: continue
        if s.startswith(":root"): s = "html.dunkel" + s[5:]
        elif re.match(r"html(?![\w-])", s): s = "html.dunkel" + s[4:]
        else: s = "html.dunkel " + s
        out.append(s)
    return ", ".join(out)


def _block(css, i):
    """Findet das Ende des Blocks, der bei css[i] == '{' beginnt."""
    tiefe = 0
    for j in range(i, len(css)):
        if css[j] == "{": tiefe += 1
        elif css[j] == "}":
            tiefe -= 1
            if tiefe == 0: return j
    return len(css)


def _wandle(css):
    out, i = [], 0
    while True:
        k = css.find("{", i)
        if k < 0: break
        kopf = css[i:k].strip()
        ende = _block(css, k)
        innen = css[k + 1:ende]
        if kopf.startswith("@"):
            if re.match(r"@(media|supports|container|layer)\b", kopf):
                if "print" in kopf and "screen" not in kopf: pass
                else:
                    sub = _wandle(innen)
                    if sub: out.append(kopf + " {\n" + sub + "}\n")
        elif kopf and "{" not in innen:
            neu = _regel(kopf, innen)
            if neu: out.append(_praefix(kopf) + " { " + "; ".join(p + ": " + v for p, v in neu) + "; }\n")
        i = ende + 1
    return "".join(out)


HANDARBEIT = """
/* ---------- Handarbeit: Feinkorrekturen ---------- */
html.dunkel { --fg: @@T@@; --fg-soft: @@T2@@; --rule: rgb(255 255 255 / .14); color-scheme: dark; }
html.dunkel, html.dunkel body { background-color: #17313A; color: @@T@@; }
html.dunkel main .lp-h1 { color: @@KOPF@@; }
html.dunkel .brand-mark .wm-s { stroke: #A8C5C0; } html.dunkel .brand-mark circle.wm-s { fill: #A8C5C0; }
html.dunkel .brand-mark .wm-2 { fill: #A8C5C0; stroke: #A8C5C0; } html.dunkel .brand-mark .wm-2h { fill: #C2D6D2; stroke: #C2D6D2; }
html.dunkel .brand-mark .wm-3 { fill: #F3F8F7; stroke: #F3F8F7; } html.dunkel .brand-mark .wm-3h { fill: #fff; stroke: #fff; }
html.dunkel .lp-licht { background: radial-gradient(circle at var(--lx, 50%) var(--ly, 50%), rgb(255 255 255 / .12), transparent 55%); }
html.dunkel :is(.btn-primary, .btn-accent), html.dunkel :is(.btn-primary, .btn-accent) * { color: #1E3B44 !important; }
html.dunkel .btn-primary, html.dunkel .lp-btn:not(.lp-btn-tel) { background-color: #D4B5B0 !important; color: #1E3B44 !important; }
@media (min-width: 761px) { html.dunkel .main-nav [aria-current="page"], html.dunkel .main-nav [aria-current="page"] * { color: #1E3B44 !important; } }
@media (max-width: 760px) { html.dunkel .main-nav > ul > li > a.nav-cta { border-color: transparent !important; } html.dunkel .main-nav::before { background: radial-gradient(circle at 100% 12%, #3A4049 0 120px, transparent 121px), radial-gradient(circle at 0% 88%, rgb(168 197 192 / .12) 0 140px, transparent 141px); } html.dunkel .nav-open :is(.nav-zu, .nav-dunkel) { background: #24474F; color: @@T@@; } }
html.dunkel .lsp .vl-satz:not(.btn), html.dunkel .lsp .vl-satz:not(.btn) * { color: #1E3B44 !important; }
html.dunkel .anm-weg li::before { background: #A8C5C0; color: #1E3B44; }
html.dunkel .k-wimpel .w[fill="#1E3B44"] { fill: #A8C5C0; }
html.dunkel .msg.bot a.ask-mit { background: #A8C5C0 !important; color: #1E3B44 !important; }
html.dunkel .kz-status::before { background: #A8C5C0 !important; }
html.dunkel .start .lp-hero::after { background: rgb(168 197 192 / .08) !important; }
html.dunkel :is(.lp-leit, .lp-stimmen) { background-color: #3A4049 !important; }
html.dunkel .lp-leit :is(.ls-zitat, .ls-text, p, p span) { color: @@T@@ !important; }
html.dunkel .lp-leit .ls-karte { background: #1E3B44 !important; }
html.dunkel .lp-stimmen .wisch-punkte i { background: #C5D6D3 !important; }
html.dunkel .lp-stimmen .wisch-punkte i.an { background: #D4B5B0 !important; }
html.dunkel :is(.zk-karte.zk-gross, .zk-einzeln .zk-karte) { background: #3A4049 !important; color: @@T@@ !important; }
html.dunkel .zk-karte.zk-gross :is(p, .zk-zitat, .ls-w) { color: @@T@@ !important; }
html.dunkel .karte img { filter: brightness(.82) contrast(1.05); }
@media (prefers-reduced-motion: no-preference) {
  html.dunkel:not(.calm) body { transition: background-color .3s var(--ease-out, ease-out); }
}
/* Maus darüber: lesbar bleiben */
html.dunkel .search-btn:hover { background: rgb(255 255 255 / .14); }
html.dunkel .start .lp-eltern-links a:hover { background-color: rgb(255 255 255 / .08); }
html.dunkel .start .lp-eltern-links a:hover svg { color: #1E3B44; }
@media (min-width: 761px) { html.dunkel :is(.main-nav [aria-current="page"], .main-nav .drop-toggle.current):hover { background: #C9A49E; } }
html.dunkel :is(.btn-primary, .btn-accent, .lp-btn:not(.lp-btn-tel)):hover { background-color: #C9A49E !important; }
html.dunkel .cta-band .btn-primary, html.dunkel .cta-band .btn-primary * { background-color: #1E3B44 !important; color: #E2EDEB !important; }
html.dunkel .cta-band .btn-primary:hover { background-color: #17313A !important; }
html.dunkel .cta-band .btn-accent:hover { background-color: rgb(30 59 68 / .12) !important; }
/* Rosé-Textmarker: dunkle Schrift, wie bei den rosé Knöpfen */
html.dunkel :is(.lp-stimmen .zk-karte .ls-mark, .zk-stat b) { color: #1E3B44 !important; }
/* Auf Rosé bleibt die Schrift dunkel: Unterseiten-Leiste, Suchtreffer, Fragen-Marker */
html.dunkel .subnav a[aria-current="true"] { color: #1E3B44; }
html.dunkel .search-list a[aria-selected="true"], html.dunkel .search-list a[aria-selected="true"] :is(span, small) { color: #1E3B44; }
html.dunkel .faq summary mark { color: #1E3B44; }
/* „Kontakt“ als aktueller Menüpunkt: Rosé wie die anderen Menüpunkte */
@media (min-width: 761px) { html.dunkel .main-nav .nav-cta[aria-current="page"] { background: #D4B5B0; } html.dunkel .main-nav .nav-cta[aria-current="page"]:hover { background: #C9A49E; } }
/* Kopfkarte der schlichten Unterseiten (Kontakt): dunkles Rosé-Petrol statt heller Rosé-Fläche */
@media (min-width: 761px) { html.dunkel .page-hero.simple .page-hero-card { background: #3A4049 radial-gradient(circle, rgb(212 181 176 / .2) 1.4px, transparent 1.6px) 0 0 / 14px 14px; color: @@T@@; } html.dunkel .page-hero.simple .page-hero-content p { color: @@T@@; } }
html.dunkel { --on-surface: @@KOPF@@; --on-surface-soft: @@KOPF@@; }
html.dunkel main :is(h1, h2, h3, h4):not(.lp-h1) { color: @@KOPF@@; }
html.dunkel :is(.announce, .amp-tag, .dg-gruppe > summary) { --fg: @@KOPF@@; --fg-soft: @@KOPF@@; color: @@KOPF@@; }
html.dunkel :is(.announce, .dg-gruppe > summary) * { color: inherit; }
html.dunkel .ab-job li::before { background: #A8C5C0; }
/* Fotos minimal gedämpft, weiße Wimpel in weichem Salbei-Hell, damit abends nichts blendet */
html.dunkel main img:not(.karte img) { filter: brightness(.92); }
html.dunkel :is(.w, .flag, .kf)[fill="#F3F8F7"] { fill: #C5D6D3; }
/* „neu“-Schildchen abends in Rosé, Türkis ginge auf den Karten unter (08.12.2026) */
html.dunkel :is(.dl-link .new, .new-tag) { background: #D4B5B0; color: #1E3B44; }
/* Abend-Petrol: Karten auf den gedämpften Rosé-Flächen in Petrol, Punktmuster leiser */
html.dunkel .lp-leit .ls-karte, html.dunkel .lp-stimmen .zk-karte:not(.zk-gross) { background: #2B4A52 !important; }
html.dunkel :is(.lp-rosehell, .lp-stimmen) { background-image: radial-gradient(circle, rgb(212 181 176 / .22) 1.4px, transparent 1.6px); }
/* Dämmerung (13.12.2026): große Bänder in tiefem Petrol ohne Punktmuster, kleine Akzente in sanftem Altrosa */
html.dunkel :is(.lp-leit, .lp-stimmen, .lp-rosehell) { background-color: #1E3B44 !important; background-image: none !important; }
html.dunkel .lp-rosehell .lp-btn-tel { background: #485C61 !important; }
html.dunkel .site-footer { background-color: #34464B !important; }
html.dunkel .announce { background: #725B5E !important; }
html.dunkel :is(.zk-karte.zk-gross, .zk-einzeln .zk-karte) { background: #1E3B44 !important; }
html.dunkel .page-hero.simple .page-hero-card { background: #1E3B44 !important; }
/* Band „Tag der offenen Tür“ (13.12.2026): wie die anderen großen Bänder in Petrol, sonst weiße Schrift auf Rosé */
html.dunkel .open-day { background: #1E3B44 !important; color: #F3F8F7; --fg: #F3F8F7; --fg-soft: #C5D6D3; }
html.dunkel .open-day .btn-primary { background: #D4B5B0 !important; color: #1E3B44 !important; }
html.dunkel .open-day .btn-ghost { border-color: rgb(243 248 247 / .55); color: #F3F8F7; }
/* Stärkerer Glas-Look im Dunkeln: dunkles Glas mit feiner heller Kante */
html.dunkel .header-inner::before { background: linear-gradient(180deg, rgb(255 255 255 / .09), rgb(30 59 68 / .5)); border-color: rgb(255 255 255 / .16); box-shadow: inset 0 1px 0 rgb(255 255 255 / .16), 0 12px 32px -18px rgb(0 0 0 / .6); }
@media (min-width: 761px) { html.dunkel .subnav ul { background: linear-gradient(180deg, rgb(255 255 255 / .09), rgb(30 59 68 / .5)); border-color: rgb(255 255 255 / .16); box-shadow: inset 0 1px 0 rgb(255 255 255 / .16), 0 12px 32px -18px rgb(0 0 0 / .6); } }
@media (max-width: 760px) { html.dunkel .page-hero:not(.simple) .page-hero-content .eyebrow { background: linear-gradient(180deg, rgb(52 86 94 / .78), rgb(30 59 68 / .62)); color: @@T@@; box-shadow: inset 0 1px 0 rgb(255 255 255 / .2), 0 0 0 1px rgb(255 255 255 / .12), 0 10px 22px -12px rgb(0 0 0 / .6); } }
html.dunkel .sticky-title span { background: linear-gradient(180deg, rgb(255 255 255 / .09), rgb(30 59 68 / .55)); box-shadow: inset 0 1px 0 rgb(255 255 255 / .16), 0 0 0 1px rgb(255 255 255 / .12), 0 10px 26px -16px rgb(0 0 0 / .6); }
html.dunkel .to-top, html.dunkel .to-top.ueber { background: linear-gradient(180deg, rgb(168 197 192 / .3), rgb(52 86 94 / .7)); box-shadow: inset 0 1px 0 rgb(255 255 255 / .22), inset 0 0 0 1px rgb(255 255 255 / .12), 0 12px 28px -14px rgb(0 0 0 / .6); }
@media (max-width: 760px) { html.dunkel :is(.kl-knopf, .tl-wahl, .wisch-punkte) { background: linear-gradient(180deg, rgb(255 255 255 / .07), rgb(255 255 255 / .02)); box-shadow: inset 0 1px 0 rgb(255 255 255 / .12), 0 0 0 1px rgb(255 255 255 / .1); } }
html.dunkel .wisch-punkte i.an { background: #F3F8F7; }
html.dunkel .wisch-punkte i:not(.an) { background: rgb(168 197 192 / .55); }
html.dunkel .sf-haken { --sf-leer: #4F6368; }
html.dunkel .zk-einzeln .zk-kreis { box-shadow: 0 0 0 8px #3E5057; }
/* Zweite Runde (24.12.2026): alles, was abends kaum zu lesen war */
html.dunkel .cta-band h2 { color: #1E3B44 !important; }
html.dunkel .cta-band .btn-accent, html.dunkel .cta-band .btn-accent * { color: #F3F8F7 !important; }
html.dunkel .cta-band .btn-accent, html.dunkel .cta-band .btn-accent:hover { background-color: #1E3B44 !important; box-shadow: none; }
html.dunkel .sf-sw-weiter.sf-leer, html.dunkel .sf-sw-weiter.sf-leer * { color: #E6EEEC !important; }
html.dunkel .nav-toggle span, html.dunkel .nav-toggle span::before, html.dunkel .nav-toggle span::after { background: #F3F8F7; }
html.dunkel .nav-open .nav-toggle span { background: transparent; }
html.dunkel .lp-schritte li::before { color: #1E3B44; }
html.dunkel .zk-stat .zk-ic { color: #1E3B44 !important; }
html.dunkel .stand-chip i { background: #A8C5C0; }
html.dunkel .sf-seg::before { background: rgb(243 248 247 / .3) !important; }
html.dunkel .sf-seg::after { background: #F3F8F7 !important; }
html.dunkel .sf-btn.sf-hell, html.dunkel .sf-btn.sf-hell * { color: #E6EEEC !important; }
@media (hover: hover) and (pointer: fine) { html.dunkel .sf-btn.sf-hell:hover { background: #725B5E; } }
html.dunkel .sf-fehl::before { color: #1E3B44; }
html.dunkel .sf-kasten, html.dunkel .sf-form > .sf-zus { background: #485C61 !important; }
html.dunkel .start .lp-schritte li::before { color: #1E3B44; }
html.dunkel .sl-btn.sl-hell { color: #F3F8F7 !important; }
@media (max-width: 760px) {
  html.dunkel .main-nav > ul > li > a[aria-current="page"], html.dunkel .main-nav > ul > li > a.nav-cta[aria-current="page"], html.dunkel .main-nav .drop-toggle.current { background-image: linear-gradient(#725B5E, #725B5E); }
  html.dunkel .main-nav > ul > li > a.nav-cta { box-shadow: none !important; }
}
"""

# Dämmerung (13.12.2026, freigegeben): helles Blaugrau statt Abend-Petrol, Altrosa statt Burgunderrot.
# Wird ganz am Ende auf alle festen Töne angewendet (auch in der Handarbeit).
DAEMMERUNG = [("#34565E", "#3E5156"), ("#2B4A52", "#485C61"), ("#3E605B", "#4F6368"), ("#6B5258", "#725B5E")]

def _daemmerung(out):
    rgb = lambda h: " ".join(str(int(h[i:i + 2], 16)) for i in (1, 3, 5))
    for alt, neu in DAEMMERUNG:
        out = re.sub(re.escape(alt), neu, out, flags=re.I).replace("rgb(" + rgb(alt), "rgb(" + rgb(neu))
    return out



def _umsetzen(out):
    rgb = lambda h: " ".join(str(int(h[i:i + 2], 16)) for i in (1, 3, 5))
    for alt, neu in UMSETZEN:
        if alt != neu:
            out = out.replace(alt, neu).replace("rgb(" + rgb(alt), "rgb(" + rgb(neu))
    return out

def erzeuge(style_css):
    kopf = "/* Automatisch erzeugt von dunkel.py aus style.css – nicht von Hand ändern. Gilt nur, wenn <html> die Klasse „dunkel“ hat. */\n"
    # nur am Bildschirm: Ausdrucke sind immer hell (sonst helle Schrift auf weißem Papier)
    return "@media screen {\n" + _daemmerung(_umsetzen(kopf + _wandle(re.sub(r"/\*.*?\*/", "", style_css, flags=re.S)) + HANDARBEIT.replace("@@KOPF@@", KOPF).replace("@@T2@@", TEXT2).replace("@@T@@", TEXT))) + "\n}\n"


if __name__ == "__main__":
    import os
    W = os.path.dirname(os.path.abspath(__file__))
    css = open(os.path.join(W, "css/style.css"), encoding="utf-8").read()
    open(os.path.join(W, "css/dunkel.css"), "w", encoding="utf-8").write(erzeuge(css))
    print("ok")
