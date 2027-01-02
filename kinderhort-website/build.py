# Erzeugt die statischen HTML-Seiten der Kinderhort-Webseite.
import base64
import glob
import os, re, html, csv, json, datetime as dt
from urllib.parse import quote
from PIL import Image

W = os.path.dirname(os.path.abspath(__file__))
ORG = "Kath. Kinder- und Jugendhort Grombühl e. V."
SITE = "https://kinderhort-grombuehl.de/"   # Adresse, unter der die Seite veröffentlicht wird
MAIL = "kinderhort.grombuehl@t-online.de"
e = html.escape

# ---------- Daten aus daten/*.csv ----------
def read_csv(name):
    pfad = os.path.join(W, "daten", name)
    roh = open(pfad, "rb").read()
    try:
        roh.decode("utf-8-sig")
    except UnicodeDecodeError:
        # Excel speichert „CSV (Trennzeichen-getrennt)“ im alten Windows-Zeichensatz: still umwandeln statt abbrechen (07.12.2026)
        with open(pfad, "w", encoding="utf-8-sig", newline="") as f: f.write(roh.decode("cp1252", errors="replace"))
        (_melde if "_melde" in globals() else lambda *x: CSV_HINWEISE.append(x))("i", name, 0, "War im alten Excel-Zeichensatz gespeichert – automatisch umgewandelt, Umlaute bleiben erhalten. Nichts zu tun.")
    with open(pfad, encoding="utf-8-sig", newline="") as f:
        rd = csv.DictReader(f, delimiter=";")
        rows = []
        for n, r in enumerate(rd, start=2):
            rest = r.pop(None, None)
            if rest and any((x or "").strip() for x in rest):
                # ein Semikolon im Text teilt die Zeile: den Rest wieder an die letzte Spalte hängen und melden
                letzte = rd.fieldnames[-1]
                r[letzte] = ";".join([r.get(letzte) or ""] + rest)
                (_melde if "_melde" in globals() else lambda *x: CSV_HINWEISE.append(x))("!", name, n, f"Semikolon im Text der Spalte „{letzte}“ – die Zeile wurde zusammengefügt. Bitte Semikolon im Text durch Komma oder Punkt ersetzen.")
            if any((v or "").strip() for v in r.values() if isinstance(v, str)):
                rows.append(r)
        return rows
CSV_HINWEISE = []

def d(s):
    return dt.datetime.strptime(s.strip(), "%d.%m.%Y").date()

# ---------- Daten-Wächter: prüft die Tabellen und meldet Fehler in Klartext ----------
PRUEFUNG = []
def _melde(art, datei, zeile, text): PRUEFUNG.append((art, datei, zeile, text))
PRUEFUNG.extend(CSV_HINWEISE)
def gueltig(datei, rows, felder, pflicht=()):
    """Behält nur Zeilen, deren Datumsfelder lesbar sind; alles andere wird gemeldet."""
    ok = []
    for n, r in enumerate(rows, start=2):
        fehl = [f for f in pflicht if not (r.get(f) or "").strip()]
        if fehl:
            _melde("✗", datei, n, "fehlt: " + ", ".join(fehl)); continue
        try:
            for f in felder:
                if (r.get(f) or "").strip(): d(r[f])
        except ValueError:
            _melde("✗", datei, n, f"Datum „{r.get(f)}“ in Spalte „{f}“ ist nicht lesbar (Format TT.MM.JJJJ)"); continue
        ok.append(r)
    return ok
SCHLIESSTAGE = sorted(gueltig("schliesstage.csv", read_csv("schliesstage.csv"), ["geöffnet bis", "erster Schließtag", "letzter Schließtag", "wieder geöffnet"],
                              ["Anlass", "erster Schließtag", "letzter Schließtag", "wieder geöffnet", "Schließtage"]), key=lambda r: d(r["erster Schließtag"]))
TERMINE = gueltig("termine.csv", read_csv("termine.csv"), ["von", "bis"], ["von", "Titel"])
# Reihenfolge in der Tabelle egal: auf der Webseite immer nach Datum (Belastungstest Runde 3)
_TZ = {id(_r): _i + 2 for _i, _r in enumerate(TERMINE)}
TERMINE = sorted(TERMINE, key=lambda r: (d(r["von"]), d(r["bis"] or r["von"])))
BEREICH_NAMEN = {"krippe": "krippe", "kinderkrippe": "krippe", "kindergarten": "kiga", "kiga": "kiga", "hort": "hort", "kinderhort": "hort"}
BEREICH_LABEL = {"krippe": "Krippe", "kiga": "Kindergarten", "hort": "Hort"}
def bereiche(r, n=None):
    """Spalte „Bereich“: leer = ganzes Haus, sonst Krippe / Kindergarten / Hort (mehrere mit Komma, „und“, / oder +)."""
    out = []
    for teil in re.split(r"[,/+&;]|\bund\b", r.get("Bereich") or "", flags=re.I):
        t = teil.strip().lower()
        if not t: continue
        if t in BEREICH_NAMEN: out.append(BEREICH_NAMEN[t])
        else: _melde("!", "termine.csv", n, f"Bereich „{teil.strip()}“ unbekannt – bitte Krippe, Kindergarten oder Hort (oder leer für alle)")
    return out
for _r in TERMINE: _r["_b"] = bereiche(_r, _TZ[id(_r)])
FEIERTAGE = gueltig("feiertage.csv", read_csv("feiertage.csv"), ["Datum"], ["Datum", "Feiertag"])
HINWEISE = gueltig("hinweise.csv", read_csv("hinweise.csv"), ["Datum"], ["Datum", "Titel"])
# Offene Stellen für „Arbeiten bei uns“ (Spalten: Stelle; Bereich; Umfang; ab; Text). Leer = „folgen in Kürze“.
STELLEN = gueltig("stellen.csv", read_csv("stellen.csv"), [], ["Stelle"]) if os.path.exists(os.path.join(W, "daten/stellen.csv")) else []
def stellen_html():
    if not STELLEN:
        return "<p>Aktuelle Stellenangebote folgen in Kürze.</p>"
    out = []
    for r in STELLEN:
        info = " · ".join(e(x.strip()) for x in (r.get("Bereich") or "", r.get("Umfang") or "", ("ab " + r["ab"].strip()) if (r.get("ab") or "").strip() else "") if x.strip())
        txt = (r.get("Text") or "").strip()
        out.append(f'<li><b>{e(r["Stelle"].strip())}</b>' + (f"<span>{info}</span>" if info else "") + (f"<small>{e(txt)}</small>" if txt else "") + "</li>")
    return '<ul class="ab-stellen">' + "".join(out) + "</ul>"
def jobs_hinweis():
    """Startseite: kleiner Hinweis, sobald in stellen.csv etwas steht – sonst nichts."""
    if not STELLEN: return ""
    n = len(STELLEN)
    return f'<p class="lp-jobs"><a href="kontakt.html#arbeiten">Wir suchen Verstärkung: {"1 offene Stelle" if n == 1 else f"{n} offene Stellen"}</a></p>'
# Speiseplan der Woche (Spalten: Datum; Gericht). Mehrere Gänge mit || trennen.
SPEISEPLAN = sorted(gueltig("speiseplan.csv", read_csv("speiseplan.csv"), ["Datum"], ["Datum", "Gericht"]), key=lambda r: d(r["Datum"])) if os.path.exists(os.path.join(W, "daten/speiseplan.csv")) else []
# Wichtiger Hinweis (kurzfristige Schließung, Streik …): erscheint von–bis oben auf allen Seiten und in der Status-Anzeige
DRINGEND = gueltig("dringend.csv", read_csv("dringend.csv"), ["von", "bis"], ["von", "Text"]) if os.path.exists(os.path.join(W, "daten/dringend.csv")) else []
for _n, _r in enumerate(DRINGEND, start=2):
    if len(_r["Text"]) > 220:
        _melde("!", "dringend.csv", _n, f"Hinweis ist {len(_r['Text'])} Zeichen lang – auf dem Handy erscheinen nur die ersten drei Zeilen, der Rest hinter „Weiterlesen“. Kürzer ist besser (bis etwa 200 Zeichen).")
_heute = dt.date.today()
def _dat(x): return x.strftime("%d.%m.%Y")
for n, r in enumerate(TERMINE, start=2):
    a, b = d(r["von"]), d(r["bis"] or r["von"])
    if b < a: _melde("✗", "termine.csv", n, f"„{r['Titel']}“: Ende ({r['bis']}) liegt vor dem Anfang ({r['von']})")
    elif b < _heute: _melde("·", "termine.csv", n, f"„{r['Titel']}“ ist vorbei und wird nicht mehr angezeigt")
_seen = {}
for r in TERMINE:
    k = (r["von"], r["Titel"].strip().lower())
    if k in _seen: _melde("!", "termine.csv", 0, f"„{r['Titel']}“ am {r['von']} steht doppelt")
    _seen[k] = 1
# Datum im Text gegen die Datumsspalte prüfen (08.12.2026): steht im Text ein anderes Datum oder ein falscher Wochentag?
_WT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
def _text_datum(datei, n, titel, text, a, b):
    for m in re.finditer(r"(?:\b(Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag),?\s*(?:den\s+)?)?\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b", text or ""):
        try: t = dt.date(int(m.group(4)), int(m.group(3)), int(m.group(2)))
        except ValueError: _melde("!", datei, n, f"„{titel}“: im Text steht „{m.group(0).strip()}“ – dieses Datum gibt es nicht"); continue
        if not (a <= t <= b):
            _melde("!", datei, n, f"„{titel}“: im Text steht {_dat(t)}, in der Datumsspalte aber {_dat(a)}" + (f" bis {_dat(b)}" if b != a else "") + " – bitte angleichen")
        elif m.group(1) and m.group(1) != _WT[t.weekday()]:
            _melde("!", datei, n, f"„{titel}“: im Text steht „{m.group(1)}, {_dat(t)}“, der {_dat(t)} ist aber ein {_WT[t.weekday()]}")
for n, r in enumerate(TERMINE, start=2):
    _text_datum("termine.csv", n, r["Titel"], (r.get("Titel") or "") + " " + (r.get("Beschreibung") or ""), d(r["von"]), d(r["bis"] or r["von"]))
for n, r in enumerate(HINWEISE, start=2):
    _text_datum("hinweise.csv", n, r["Titel"], (r.get("Titel") or "") + " " + (r.get("Text") or ""), d(r["Datum"]), d(r["Datum"]))
# Termin an einem Schließtag? Nur als Erinnerung, manches findet bewusst in der Schließzeit statt (08.12.2026)
for n, r in enumerate(TERMINE, start=2):
    a, b = d(r["von"]), d(r["bis"] or r["von"])
    if b < _heute: continue
    for z in SCHLIESSTAGE:
        z1, z2 = d(z["erster Schließtag"]), d(z["letzter Schließtag"])
        if a <= z2 and b >= z1:
            _melde("!", "termine.csv", n, f"„{r['Titel']}“ fällt in die Schließzeit „{z['Anlass']}“ ({_dat(z1)} bis {_dat(z2)}) – bitte prüfen, ob das so stimmt")
            break
    else:
        # eintägiger Termin an einem Feiertag? Oft ein Tippfehler im Datum (08.12.2026)
        for f in FEIERTAGE:
            if a == b == d(f["Datum"]):
                _melde("!", "termine.csv", n, f"„{r['Titel']}“ liegt am {_dat(a)} – das ist ein Feiertag ({f['Feiertag']}). Bitte das Datum prüfen")
_summe = 0
for n, r in enumerate(SCHLIESSTAGE, start=2):
    a, b, w = d(r["erster Schließtag"]), d(r["letzter Schließtag"]), d(r["wieder geöffnet"])
    if b < a: _melde("✗", "schliesstage.csv", n, f"„{r['Anlass']}“: letzter Schließtag vor dem ersten")
    if w <= b: _melde("✗", "schliesstage.csv", n, f"„{r['Anlass']}“: „wieder geöffnet“ muss nach dem letzten Schließtag liegen")
    try:
        _summe += int(r["Schließtage"])
    except ValueError:
        _melde("✗", "schliesstage.csv", n, f"„{r['Anlass']}“: Schließtage „{r['Schließtage']}“ ist keine Zahl")
if _summe > 30: _melde("!", "schliesstage.csv", 0, f"zusammen {_summe} Schließtage – erlaubt sind höchstens 30")
# Erinnerungen: Tabellen, die bald auslaufen (nur Hinweise, die Webseite wird trotzdem gebaut)
if SCHLIESSTAGE:
    _ende = max(d(r["letzter Schließtag"]) for r in SCHLIESSTAGE)
    if _ende < _heute + dt.timedelta(days=90):
        _melde("!", "schliesstage.csv", 0, f"Der Ferienplan reicht nur bis {_dat(_ende)} – bitte die Schließtage für das nächste Kita-Jahr eintragen")
else:
    _melde("!", "schliesstage.csv", 0, "Kein Ferienplan eingetragen")
if not any(d(r["bis"] or r["von"]) >= _heute for r in TERMINE):
    _melde("!", "termine.csv", 0, "Keine kommenden Termine – auf „Aktuelles“ steht dann nur ein Hinweis")
if FEIERTAGE and max(d(r["Datum"]) for r in FEIERTAGE) < _heute + dt.timedelta(days=60):
    _melde("!", "feiertage.csv", 0, f"Die Feiertage reichen nur bis {_dat(max(d(r['Datum']) for r in FEIERTAGE))} – bitte die Feiertage des nächsten Jahres ergänzen")
# Feiertagsliste gegen die gesetzlichen Feiertage in Bayern (Würzburg, mit Mariä Himmelfahrt) nachrechnen (08.12.2026)
def _ostern(j):
    a, b, c = j % 19, j // 100, j % 100
    f = (b + 8) // 25; g = (b - f + 1) // 3
    h = (19 * a + b - b // 4 - g + 15) % 30
    l = (32 + 2 * (b % 4) + 2 * (c // 4) - h - c % 4) % 7
    m = (a + 11 * h + 22 * l) // 451
    return dt.date(j, (h + l - 7 * m + 114) // 31, (h + l - 7 * m + 114) % 31 + 1)
def _feiertage_by(j):
    o = _ostern(j); t = dt.timedelta
    return {dt.date(j, 1, 1): "Neujahr", dt.date(j, 1, 6): "Heilige Drei Könige", o - t(2): "Karfreitag", o + t(1): "Ostermontag",
            dt.date(j, 5, 1): "Tag der Arbeit", o + t(39): "Christi Himmelfahrt", o + t(50): "Pfingstmontag", o + t(60): "Fronleichnam",
            dt.date(j, 8, 15): "Mariä Himmelfahrt", dt.date(j, 10, 3): "Tag der Deutschen Einheit", dt.date(j, 11, 1): "Allerheiligen",
            dt.date(j, 12, 25): "1. Weihnachtsfeiertag", dt.date(j, 12, 26): "2. Weihnachtsfeiertag"}
if FEIERTAGE:
    _fd = {d(r["Datum"]): (n, r["Feiertag"]) for n, r in enumerate(FEIERTAGE, start=2)}
    _f1, _f2 = min(_fd), max(_fd)
    _soll = {}
    for _j in range(_f1.year, _f2.year + 1): _soll.update(_feiertage_by(_j))
    for _t, (_n, _name) in sorted(_fd.items()):
        if _t not in _soll: _melde("!", "feiertage.csv", _n, f"„{_name}“ am {_dat(_t)} ist kein gesetzlicher Feiertag in Bayern – bitte das Datum prüfen")
    for _t, _name in sorted(_soll.items()):
        if _f1 <= _t <= _f2 and _t not in _fd: _melde("!", "feiertage.csv", 0, f"„{_name}“ am {_dat(_t)} fehlt in der Liste")
if SPEISEPLAN and max(d(r["Datum"]) for r in SPEISEPLAN) + dt.timedelta(days=3) <= _heute:   # wie im Skript: ab dem Montag danach ausgeblendet
    _melde("!", "speiseplan.csv", 0, f"Der Speiseplan ist von der Woche bis {_dat(max(d(r['Datum']) for r in SPEISEPLAN))} – der Abschnitt ist ausgeblendet, bis der neue Plan eingetragen ist")
def kita_jahr(t):
    """Kita-Jahr (September bis August), in dem ein Datum liegt."""
    return t.year if t.month >= 9 else t.year - 1
_KJ = kita_jahr(d(SCHLIESSTAGE[0]["erster Schließtag"]) if SCHLIESSTAGE else dt.date.today())
PLAN_JAHR = f"{_KJ}/{_KJ + 1}"

def mailto(subject, body):
    return f"mailto:{MAIL}?subject={quote(subject)}&body={quote(body)}"

KRANK_MAIL = mailto("Krankmeldung / Abwesenheit", "Liebes Team,\n\nunser Kind kann leider nicht in die Einrichtung kommen.\n\nName des Kindes: \nGruppe / Bereich: \nAbwesend von – bis: \nGrund (optional): \n\nViele Grüße\n")
ABHOL_MAIL = mailto("Abholung durch eine andere Person", "Liebes Team,\n\nunser Kind wird an folgendem Tag von einer anderen Person abgeholt.\n\nName des Kindes: \nGruppe / Bereich: \nAbholung am: \nUhrzeit (optional): \nAbholende Person (Name): \nBeziehung zum Kind (z. B. Oma, Nachbarin): \nDie Person bringt einen Ausweis mit.\n\nViele Grüße\n")
URLAUB_MAIL = mailto("Abwesenheit / Urlaub", "Liebes Team,\n\nunser Kind ist in folgendem Zeitraum nicht in der Einrichtung.\n\nName des Kindes: \nGruppe / Bereich: \nAbwesend von – bis: \nGrund (optional, z. B. Urlaub): \n\nViele Grüße\n")
KENNEN_MAIL = mailto("Kennenlernen", "Liebes Team,\n\nwir würden gern Ihre Einrichtung kennenlernen.\n\nBereich (Krippe / Kindergarten / Hort): \nPassende Tage / Uhrzeiten: \nName: \nTelefon: \n\nViele Grüße\n")
PLATZ_MAIL = mailto("Platzanfrage", "Liebes Team,\n\nwir interessieren uns für einen Platz in Ihrer Einrichtung.\n\nName des Kindes: \nGeburtsdatum: \nGewünschter Bereich (Krippe / Kindergarten / Hort): \nGewünschter Beginn: \nGewünschte Betreuungszeiten: \nName der Eltern: \nTelefon: \n\nViele Grüße\n")

_dims = {}
def dims(src):
    if src not in _dims:
        with Image.open(os.path.join(W, src)) as im:
            _dims[src] = im.size
    return _dims[src]

def webp(src):
    """Erzeugt WebP-Fassungen (volle Größe + 800 px) und liefert das srcset."""
    if not src.endswith(".jpg"):
        return ""
    base = src[:-4]
    full, small, mid = (os.path.join(W, base + x) for x in (".webp", "-800.webp", "-1200.webp"))
    mini = os.path.join(W, base + "-480.webp")      # kleine Fassung für Vorschaubilder (UX-Prüfung 12.12.2026)
    w, h = dims(src)
    gross = max(w, h) > 1200          # mittlere Größe für Handys mit hoher Pixeldichte (spart ca. 40 %)
    if not os.path.exists(full) or not os.path.exists(small) or not os.path.exists(mini) or (gross and not os.path.exists(mid)):
        with Image.open(os.path.join(W, src)) as im:
            im = im.convert("RGB")
            if not os.path.exists(full): im.save(full, "WEBP", quality=74, method=6)
            if not os.path.exists(small): sm = im.copy(); sm.thumbnail((800, 800)); sm.save(small, "WEBP", quality=74, method=6)
            if not os.path.exists(mini): mi = im.copy(); mi.thumbnail((480, 480)); mi.save(mini, "WEBP", quality=72, method=6)
            if gross: md = im.copy(); md.thumbnail((1200, 1200)); md.save(mid, "WEBP", quality=74, method=6)
    nw = min(480, w) if w >= h else int(480 * w / h)
    sw = min(800, w) if w >= h else int(800 * w / h)
    mw = min(1200, w) if w >= h else int(1200 * w / h)
    return f"{base}-480.webp {nw}w, {base}-800.webp {sw}w, " + (f"{base}-1200.webp {mw}w, " if gross else "") + f"{base}.webp {w}w"

_lqip = {}
def lqip(src):
    """Winzige, unscharfe Vorschau als Hintergrund, bis das Bild geladen ist."""
    if not src.endswith(".jpg"):
        return ""
    if src not in _lqip:
        import io, base64
        with Image.open(os.path.join(W, src)) as im:
            im = im.convert("RGB"); im.thumbnail((16, 16))
            buf = io.BytesIO(); im.save(buf, "WEBP", quality=35)
        _lqip[src] = base64.b64encode(buf.getvalue()).decode()
    return _lqip[src]

def img(src, alt="", cls="", lazy=True, extra="", sizes="(max-width: 900px) 100vw, 50vw"):
    w, h = dims(src)
    cls = (cls + " ph").strip() if src.endswith(".jpg") else cls
    if src.endswith(".jpg"):
        lqip(src); cls = (cls + " lq-" + re.sub(r"[^a-z0-9]", "-", os.path.basename(src)[:-4].lower())).strip()
    c = f' class="{cls}"' if cls else ""
    l = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    ss = webp(src)
    sset = f' srcset="{ss}" sizes="{sizes}"' if ss else ""
    return f'<img src="{src}"{sset} alt="{e(alt)}" width="{w}" height="{h}"{c}{l}{extra}>'

# ---------- Icons ----------
def icon(name, size=24):
    p = {
        "ton": '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
        "stopp": '<rect x="5" y="5" width="14" height="14" rx="3"/>',
        "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.6"/><path d="M16.5 14.6c2.6.2 4.4 1.9 5 4.9"/>',
        "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
        "pot": '<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2 10h20M9 6c0-1.5 1-1.5 1-3M14 6c0-1.5 1-1.5 1-3"/>',
        "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
        "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
        "pin": '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
        "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
        "left": '<path d="M15 5l-7 7 7 7"/>',
        "right": '<path d="M9 5l7 7-7 7"/>',
        "plus": '<path d="M12 5v14M5 12h14"/>',
        "minus": '<path d="M5 12h14"/>',
        "down": '<path d="M6 9l6 6 6-6"/>',
        "file": '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
        "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
        "mond": '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
        "sonne": '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
        "pause": '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
        "play": '<path d="M8 5.5v13l10.5-6.5z"/>',
        "search": '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/>',
        "copy": '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
        "calendar": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        "share": '<path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
        "list": '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
        "grid": '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M9 9v12M15 9v12M3 15h18"/>',
        "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9M12 3c-2.5 2.7-3.8 5.7-3.8 9s1.3 6.3 3.8 9"/>',
        "heart": '<path d="M12 20s-7-4.4-9.3-9A5 5 0 0 1 12 5.6 5 5 0 0 1 21.3 11C19 15.6 12 20 12 20z"/>',
        "chat": '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
        "hand": '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 9.5V4a1.5 1.5 0 0 1 3 0v6M13 9.5V5.5a1.5 1.5 0 0 1 3 0V12M16 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.7L4 14.5a1.6 1.6 0 0 1 2.6-1.8L7 13.2"/>',
        "home": '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
        "star": '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
        "book": '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
        "route": '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/>',
        "print": '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
        "poster": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h2M12 8h4M8 12h2M12 12h4M8 16h2M12 16h4"/>',
    }[name]
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>')

def bunting(colors=("#D4B5B0", "#A8C5C0", "#D4B5B0", "#F3F8F7"), n=18, bg=None):
    # Wimpelkette angelehnt an das Logo
    w = 1200
    step = w / n
    parts = []
    if bg:
        parts.append(f'<rect width="{w}" height="46" fill="{bg}"/>')
    parts.append(f'<path class="seil" pathLength="1" d="M0 6 Q {w/2} 22 {w} 6" fill="none" stroke="#D4B5B0" stroke-width="1.5" opacity=".7"/>')
    for i in range(n):
        x0 = i * step + 4
        x1 = x0 + step - 8
        t0 = (x0 / w); t1 = (x1 / w)
        y0 = 6 + 16 * 4 * t0 * (1 - t0) * 0.5 * 2
        y1 = 6 + 16 * 4 * t1 * (1 - t1) * 0.5 * 2
        xm = (x0 + x1) / 2
        ym = (y0 + y1) / 2 + 26
        c = colors[i % len(colors)]
        parts.append(f'<path class="flag" d="M{x0:.1f} {y0:.1f} L{x1:.1f} {y1:.1f} L{xm:.1f} {ym:.1f} Z" fill="{c}"/>')
    return f'<svg class="bunting" viewBox="0 0 {w} 46" preserveAspectRatio="none" aria-hidden="true">{"".join(parts)}</svg>'

BRAND_MARK = '<svg class="brand-mark" viewBox="-14 -14 304 268" aria-hidden="true"><g transform="translate(0.00 0.00) scale(2.22222) translate(0 -12)"><path class="wm-s" d="M6 20 Q58 56 118 26" fill="none" stroke="#C9A49E" stroke-width="2.4" stroke-linecap="round"></path><path class="wm-1" d="M17.5 27.1 L36.8 35.3 L25.3 65.7Z" fill="#D4B5B0" stroke="#D4B5B0" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-1h" d="M17.5 27.1 L36.8 35.3 L35.0 40.2 L18.8 33.3Z" fill="#E4CBC6" stroke="#E4CBC6" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-2" d="M47.2 37.9 L70.7 39.5 L58.9 86.4Z" fill="#2D6A6A" stroke="#2D6A6A" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-2h" d="M47.2 37.9 L70.7 39.5 L68.8 47.0 L49.1 45.7Z" fill="#4A8483" stroke="#4A8483" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-3" d="M80.4 38.4 L108.5 30.4 L97.5 95.3Z" fill="#1E3B44" stroke="#1E3B44" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-3h" d="M80.4 38.4 L108.5 30.4 L106.7 40.8 L83.1 47.5Z" fill="#36545C" stroke="#36545C" stroke-width="4.5" stroke-linejoin="round"></path><circle class="wm-s" cx="6" cy="20" r="3" fill="#C9A49E"></circle><circle class="wm-s" cx="118" cy="26" r="3" fill="#C9A49E"></circle></g></svg>'
FAVICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 304 268"><style>@media (prefers-color-scheme: dark){.wm-s{stroke:#A8C5C0}circle.wm-s{fill:#A8C5C0}.wm-2{fill:#A8C5C0;stroke:#A8C5C0}.wm-2h{fill:#C2D6D2;stroke:#C2D6D2}.wm-3{fill:#F3F8F7;stroke:#F3F8F7}.wm-3h{fill:#fff;stroke:#fff}}</style><g transform="translate(0.00 0.00) scale(2.22222) translate(0 -12)"><path class="wm-s" d="M6 20 Q58 56 118 26" fill="none" stroke="#C9A49E" stroke-width="2.4" stroke-linecap="round"></path><path class="wm-1" d="M17.5 27.1 L36.8 35.3 L25.3 65.7Z" fill="#D4B5B0" stroke="#D4B5B0" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-1h" d="M17.5 27.1 L36.8 35.3 L35.0 40.2 L18.8 33.3Z" fill="#E4CBC6" stroke="#E4CBC6" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-2" d="M47.2 37.9 L70.7 39.5 L58.9 86.4Z" fill="#2D6A6A" stroke="#2D6A6A" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-2h" d="M47.2 37.9 L70.7 39.5 L68.8 47.0 L49.1 45.7Z" fill="#4A8483" stroke="#4A8483" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-3" d="M80.4 38.4 L108.5 30.4 L97.5 95.3Z" fill="#1E3B44" stroke="#1E3B44" stroke-width="4.5" stroke-linejoin="round"></path><path class="wm-3h" d="M80.4 38.4 L108.5 30.4 L106.7 40.8 L83.1 47.5Z" fill="#36545C" stroke="#36545C" stroke-width="4.5" stroke-linejoin="round"></path><circle class="wm-s" cx="6" cy="20" r="3" fill="#C9A49E"></circle><circle class="wm-s" cx="118" cy="26" r="3" fill="#C9A49E"></circle></g></svg>'

NAV = [
    ("index.html", "Startseite"),
    ("BEREICHE", "Bereiche"),
    ("aktuelles.html", "Aktuelles"),
    ("downloads.html", "Downloads"),
    ("kontakt.html", "Kontakt"),
]
BEREICHE = [
    ("krippe", "kinderkrippe.html", "Kinderkrippe", "ab 11 Monaten · Sonnen- &amp; Sternengruppe", "img/p2160110.jpg"),
    ("kiga", "kindergarten.html", "Kindergarten", "3 Jahre bis Einschulung · Bären, Bienen, Spatzen", "img/blick-vom-fenster-in-den-raum.jpg"),
    ("hort", "kinderhort.html", "Kinderhort", "ab der Einschulung · alle Schulformen", "img/kreatviraum-5-1.jpg"),
]
MEGA_FOTOS = {"krippe": ["img/puppenecke3.jpg", "img/p2160131.jpg"],
              "kiga": ["img/blick-vom-nebenraum-in-den-gruppenraum.jpg", "img/p2170270.jpg"],
              "hort": ["img/kreatviraum-4.jpg", "img/img_4956.jpg"]}
MEGA_LINKS = [("ueberblick", "Zielgruppe &amp; Öffnungszeiten"), ("raeume", "Räumlichkeiten"), ("rundgang", "Virtueller Rundgang"),
              ("tagesablauf", "Tagesablauf"), ("fragen", "Häufige Fragen")]

def mega(active):
    pages = [x[1] for x in BEREICHE]
    default = BEREICHE[pages.index(active)][0] if active in pages else "krippe"
    cols = "".join(
        f'<div class="mega-col c-{k}"><a class="mm-bild" href="{h}" tabindex="-1" aria-hidden="true">{img(im, "", sizes="(max-width: 760px) 90vw, 320px")}</a><a class="mega-title" href="{h}"{' aria-current="page"' if h == active else ""}>{t}<small>{sub}</small></a>'
        + "<ul>" + "".join(f'<li><a href="{h}#{a}"><span class="ml">{l}</span></a></li>' for a, l in MEGA_LINKS) + "</ul></div>"
        for k, h, t, sub, im in BEREICHE)
    visual = "".join(
        f'<figure class="v-{k}{" def" if k == default else ""}">{img(im, "", sizes="320px")}' + "".join(img(x, "", cls="mv-x", sizes="320px") for x in MEGA_FOTOS[k]) + f'<figcaption>{t}<small>{sub}</small></figcaption></figure>'
        for k, h, t, sub, im in BEREICHE)
    return f'<div class="mega"><div class="mega-cols">{cols}</div><div class="mega-visual" aria-hidden="true">{visual}</div></div>'

GRUPPEN_SVG = {'Sonnengruppe': '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>', 'Sternengruppe': '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', 'Bärengruppe': '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="6.5" r="2.5"/><circle cx="12" cy="13.5" r="7"/><path d="M10.2 15.8c1 .8 2.6.8 3.6 0M9.5 12h.01M14.5 12h.01"/>', 'Bienengruppe': '<ellipse cx="12" cy="14.5" rx="5" ry="6"/><path d="M7.4 12.5h9.2M7.4 16.5h9.2M10.5 8.8 9 6M13.5 8.8 15 6"/><path d="M7.6 11.2C5 10.3 3.6 8 4.6 6.6S8 6.8 9 9M16.4 11.2c2.6-.9 4-3.2 3-4.6S16 6.8 15 9"/>', 'Spatzengruppe': '<path d="M16 7h.01M3.5 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.3-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.8V21M7 18a6 6 0 0 0 3.8-10.6"/>'}
def gruppen_zeichen(text):
    """Symbole der Gruppen, die im Text vorkommen (Sonne, Stern, Bär, Biene, Spatz)."""
    out = ""
    for name, p in GRUPPEN_SVG.items():
        if name.lower() in (text or "").lower() or name.lower().replace("gruppe", "") + " " in (text or "").lower():
            out += f'<span class="grp-mark" title="{name}" aria-label="{name}" role="img"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg></span>'
    return out

# Kind krankmelden: Gruppe direkt anrufen oder E-Mail mit Vorlage (funktioniert auch ohne Skript)
GRUPPEN_TEL = [("Kinderkrippe", [("Sternengruppe", "15"), ("Sonnengruppe", "14")]),
               ("Kindergarten", [("Bienengruppe", "13"), ("Spatzengruppe", "12"), ("Bärengruppe", "11")]),
               ("Kinderhort", [("Hort über die Zentrale", "0")])]
def krank_block(cls=""):
    groups = "".join(
        f'<div class="krank-area"><p>{area}</p>' + "".join(
            f'<a href="tel:+499312789892{n}">{gruppen_zeichen(name)}{name}<small>…&nbsp;{n}</small></a>'
            for name, n in rows) + '</div>'
        for area, rows in GRUPPEN_TEL)
    idattr = ' id="krankmelden"' if cls == "in-hero" else ""
    return (f'<details class="krank {cls}"{idattr}><summary><span class="krank-ic">{icon("phone", 20)}</span>'
            '<span class="krank-t"><b>Kind krankmelden</b><small>Gruppe anrufen oder kurz schreiben</small></span></summary>'
            '<div class="krank-body"><p class="krank-hint">Bitte geben Sie möglichst früh am Morgen Bescheid.</p>'
            f'<div class="krank-groups">{groups}</div>'
            f'<a class="btn btn-primary" href="kontakt.html#krank">{icon("mail", 20)} Krankmeldung schreiben</a></div></details>')

import sys
sys.path.insert(0, W)
import leichte_sprache
NAV_EXTRA = ('<li class="nav-extra">'
    f'<figure class="nav-photo">{img("img/p2160110.jpg", "", sizes="360px")}</figure>'
    '<p class="nav-extra-title">Wir sind für Sie da</p>'
    + f'<a class="nav-quick" href="tel:+4993127898920"><span class="krank-ic">{icon("phone", 20)}</span><span class="krank-t"><b>0931&nbsp;2789892&nbsp;0</b><small>Anrufen, Mo–Fr ab 6:45 Uhr</small></span></a>'
    f'<a class="nav-quick" href="mailto:kinderhort.grombuehl@t-online.de"><span class="krank-ic">{icon("mail", 20)}</span><span class="krank-t"><b>E-Mail schreiben</b><small>kinderhort.grombuehl@t-online.de</small></span></a>'
    f'<p class="nav-addr">{icon("pin", 18)}<span>Lindleinstraße 20, 97080 Würzburg</span></p>'
    '</li>')

def header(active):
    items = []
    for href, label in NAV:
        if href == "BEREICHE":
            inside = active in [x[1] for x in BEREICHE]
            items.append(
                f'<li class="has-drop"><button class="drop-toggle{" current" if inside else ""}" type="button" aria-expanded="false" aria-haspopup="true">'
                f'Bereiche {icon("down", 16)}</button>{mega(active)}</li>')
            continue
        cur = ' aria-current="page"' if href == active else ""
        cls = ' class="nav-cta"' if href == "kontakt.html" else ""
        badge = '<span class="nav-badge" aria-hidden="true"></span>' if href == "aktuelles.html" else ""
        items.append(f'<li><a href="{href}"{cls}{cur}>{label}{badge}</a></li>')
    return f'''<a class="skip-link" href="#inhalt">Zum Inhalt springen</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="index.html">
      {BRAND_MARK}
      <span class="brand-text"><span class="b-pre">Kath. Kinder- und Jugendhort</span> <span class="b-name" translate="no">Grombühl e. V.</span></span>
    </a>
    <nav class="main-nav" id="hauptmenue" aria-label="Hauptnavigation">
      {k_wimpel("k-wimpel-menu")}
      <ul>
        {"".join(items)}
      </ul>
      <div class="nav-unten"><button class="nav-dunkel js-dunkel" type="button" aria-pressed="false" aria-label="Dunkelmodus"><span class="dm-mond">{icon("mond", 24)}</span><span class="dm-sonne">{icon("sonne", 24)}</span></button>
      <button type="button" class="nav-zu" aria-label="Menü schließen"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    </nav>
    <button class="dunkel-btn js-dunkel" type="button" aria-pressed="false" aria-label="Dunkelmodus" title="Dunkelmodus ein- oder ausschalten"><span class="dm-mond">{icon("mond", 20)}</span><span class="dm-sonne">{icon("sonne", 20)}</span></button>
    <button class="search-btn js-search" type="button" aria-keyshortcuts="Control+K">{icon("search", 18)}<span>Suche</span></button>
    <button class="nav-toggle" type="button" aria-label="Menü öffnen" aria-expanded="false" aria-controls="hauptmenue"><span></span><span class="nav-badge toggle-badge" aria-hidden="true"></span></button>
  </div>
</header>'''



FOOTER = f'''<footer class="site-footer">
  <svg class="foot-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path class="w2" d="M0 34 C240 8 480 8 720 30 S1200 54 1440 26 V60 H0Z"/><path class="w1" d="M0 40 C240 20 480 54 720 40 S1200 18 1440 38 V60 H0Z"/></svg>
  {bunting(bg=None)}
  <div class="container">
    <div class="footer-grid">
      <div>
        <img class="footer-logo" src="img/logo-gestapelt-invers.svg" alt="Logo {ORG}" width="530" height="422" loading="lazy">
        <p><span class="footer-claim" data-fu="claim">Weil Qualität zählt!</span></p>
      </div>
      <div>
        <h2 class="foot-title" data-fu="anschrift">Anschrift</h2>
        <p lang="de" dir="ltr">{ORG.replace("Grombühl e. V.", "Grombühl&nbsp;e.&nbsp;V.")}<br>Lindleinstraße 20<br>97080 Würzburg</p>
        <p><a class="foot-route js-route" href="https://www.google.com/maps/dir/?api=1&amp;destination=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg" target="_blank" rel="noopener noreferrer">{icon("route", 18)} <span data-fu="route">Route öffnen</span></a></p>
      </div>
      <div>
        <h2 class="foot-title" data-fu="kontakt">Kontakt</h2>
        <ul>
          <li><a href="tel:+4993127898920" dir="ltr">0931&nbsp;2789892&nbsp;0</a></li>
          <li><a href="mailto:kinderhort.grombuehl@t-online.de" dir="ltr"><span>kinderhort.grombuehl<wbr>@<span class="nw">t-online.de</span></span></a></li>
          <li><a href="kontakt.html" data-fu="durchwahlen">Alle Durchwahlen</a></li>
          <li><a href="kontakt.html#krank" data-fu="krank">Kind krankmelden</a><span class="foot-kurz"><span data-fu="kurz">kurz:</span> <bdi dir="ltr">kinderhort-grombuehl.de/krank</bdi></span></li>
        </ul>
      </div>
      <div>
        <h2 class="foot-title" data-fu="seiten">Seiten</h2>
        <ul class="fs-links">
          <li><a href="kinderkrippe.html" lang="de">Kinderkrippe</a></li>
          <li><a href="kindergarten.html" lang="de">Kindergarten</a></li>
          <li><a href="kinderhort.html" lang="de">Kinderhort</a></li>
          <li><a href="aktuelles.html" data-fu="aktuelles">Aktuelles</a></li>
          <li><a href="downloads.html" data-fu="downloads">Downloads</a></li>
          <li><a href="neu-bei-uns.html" data-fu="neu">Neu bei uns</a></li>
          <li><a href="kontakt.html#arbeiten" data-fu="arbeiten">Arbeiten bei uns</a></li>
        </ul>
      </div>
      <div class="foot-hilfen">
        <h2 class="foot-title" data-fu="hilfen">Hilfen</h2>
        <ul class="fs-hilfen">
          <li><a class="fs-z" href="leichte-sprache.html">{icon("book", 20)}<span class="fs-t" data-fu="leicht">Leichte Sprache</span></a></li>
          <li class="ue-li">{leichte_sprache.sprach_menue(icon, "ue-fuss", "fs-ue")}</li>
          <li><button type="button" class="fs-z js-app">{icon("grid", 20)}<span class="fs-t" data-fu="app">Als App aufs Handy</span></button></li>
          <li><button class="fs-z js-calm" type="button" role="switch" aria-checked="false">{icon("pause", 20)}<span class="fs-t" data-fu="bew_aus">Bewegung aus</span><span class="schalter" aria-hidden="true"><span></span></span></button></li>
          <li><button class="fs-z js-dunkel" type="button" aria-pressed="false">{icon("mond", 20).replace("<svg ", "<svg class=\"fs-mond\" ", 1)}{icon("sonne", 20).replace("<svg ", "<svg class=\"fs-sonne\" ", 1)}<span class="fs-t" data-fu="dunkel">Dunkelmodus</span><span class="schalter" aria-hidden="true"><span></span></span></button></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span lang="de" dir="ltr">© <span id="year">2026</span> {ORG}</span>
      <span><a href="impressum.html" data-fu="impressum">Impressum</a> · <a href="datenschutz.html" data-fu="datenschutz">Datenschutz</a></span>
    </div>
  </div>
</footer>'''


# ---------- Fachbegriffe (Erklärungen bitte vom Hort prüfen lassen) ----------
GLOSSAR = {
    "BayKiBiG": "Bayerisches Kinderbildungs- und ‑betreuungsgesetz. Es regelt unter anderem die Förderung der Kitas und erlaubt bis zu 30 Schließtage im Jahr.",
    "Inhouse-Schulungen": "Fortbildungen, die im eigenen Haus für das ganze Team gemeinsam stattfinden.",
    "Portfolio": "Eine Mappe, in der die Entwicklung Ihres Kindes mit Fotos, Bildern und Beobachtungen festgehalten wird.",
    "Vorkurs Deutsch": "Zusätzliche, schulvorbereitende Förderung für Vorschulkinder in Grammatik, Sprachverständnis und Wortschatz.",
    "Fachkraftquote": "Anteil der Mitarbeitenden mit pädagogischer Fachausbildung. 100 Prozent heißt: nur staatlich anerkannte Erzieherinnen und Erzieher.",
    "Partizipationsmöglichkeiten": "Wege, auf denen die Kinder ihren Alltag mitbestimmen, zum Beispiel in der Kinderkonferenz.",
    "Kinderkonferenz": "Wöchentliche Runde, in der die Hortkinder Themen besprechen und zum Beispiel Ausflüge und Ferienpläne abstimmen.",
    "Mindestbuchungszeit": "Die kürzeste Betreuungszeit pro Tag, die Sie buchen können.",
    "Projektarbeit": "Die Kinder wählen ein Thema nach ihren Interessen und erarbeiten es über längere Zeit gemeinsam.",
}

def glossar(body):
    """Markiert pro Seite das erste Vorkommen jedes Fachbegriffs in Fließtext (nicht in Überschriften, Links, Knöpfen)."""
    for term in GLOSSAR:
        for m in re.finditer(r"(?<![\w-])" + re.escape(term) + r"(?![\w-])", body):
            pos = m.start()
            if body.rfind("<", 0, pos) > body.rfind(">", 0, pos):
                continue   # steht in einem Tag
            tags = re.findall(r"<(/?)([a-z0-9]+)", body[:pos])
            stack = []
            for close, name in tags:
                if name in ("br", "img", "input", "meta", "link", "source", "hr"):
                    continue
                if close:
                    while stack and stack.pop() != name:
                        pass
                else:
                    stack.append(name)
            if not stack or stack[-1] not in ("p", "li", "span", "div", "blockquote"):
                continue
            if set(stack) & {"h1", "h2", "h3", "h4", "a", "button", "summary", "strong", "label", "small", "script", "title", "figcaption", "time"}:
                continue
            btn = f'<button type="button" class="term" data-term="{term}" aria-haspopup="dialog">{term}</button>'
            body = body[:pos] + btn + body[m.end():]
            break
    return body

# Inhalts-Sicherheitsregel: nur eigene Skripte, Bilder, Schriften; keine fremden Server.
# Die Prüfsummen gehören zu den zwei eingebetteten Skripten in page() – ändert sich eines, rechnet build.py neu.
import hashlib as _hl
def _sha(t): return "'sha256-" + base64.b64encode(_hl.sha256(t.encode("utf-8")).digest()).decode() + "'"
INLINE_JS = '(function (c) { try { if (localStorage.getItem("hinweis-aus")) c += " no-hint"; if (localStorage.getItem("ruhig") === "1") c += " calm"; var d = localStorage.getItem("dunkel"); if (d === "1" || (d === null && matchMedia("(prefers-color-scheme: dark)").matches)) c += " dunkel"; if (localStorage.getItem("besuch")) c += " revisit"; } catch (e) {} try { if (sessionStorage.getItem("wimpel")) c += " wimpel-da"; else sessionStorage.setItem("wimpel", "1"); } catch (e) {} document.documentElement.className = c; })("js");'
# Selbst dunkel gewählt bei heller Handy-Einstellung: dunkel.css gleich voll einschalten, bevor etwas zu sehen ist (09.12.2026)
DUNKEL_JS = 'if (document.documentElement.classList.contains("dunkel")) document.getElementById("dunkel-css").media = "all";'
SPEC_RULES = """{"prerender":[{"where":{"selector_matches":"a[href$='.html'], a[href*='.html#']"},"eagerness":"moderate"}]}"""
CSP = ("default-src 'self'; script-src 'self' " + _sha(INLINE_JS) + " " + _sha(DUNKEL_JS) + " " + _sha(SPEC_RULES) + "; "
       "style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; "
       "manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'")

def page(fname, title, desc, active, body, theme="", head="", og="og-bild.jpg"):
    if title and fname not in ("404.html",):
        head += '\n<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Startseite", "item": SITE},
            {"@type": "ListItem", "position": 2, "name": title, "item": SITE + fname}]}, ensure_ascii=False) + '</script>'
    body = glossar(body)
    body = re.sub(r"z\. B\.(?=[^<>]*<)", "z.&nbsp;B.", body)   # „z. B.“ nie am Zeilenende trennen
    # Einfache Sprachen: Link zum Essen dieser Woche kennt das Ende des Plans (js/main.js blendet ihn danach aus)
    body = body.replace('<a class="lsp-link" href="aktuelles.html#speiseplan"', f'<a class="lsp-link" data-sp-bis="{d(SPEISEPLAN[-1]["Datum"]).isoformat() if SPEISEPLAN else "2000-01-01"}" href="aktuelles.html#speiseplan"')
    body = body.replace("Grombühl e. V.<br>", "Grombühl&nbsp;e.&nbsp;V.<br>")  # „e. V.“ nie allein in einer Zeile
    full_title = f"{title} – {ORG}" if title else f"{ORG} – Weil Qualität zählt!"
    bcls = f' class="{theme}"' if theme else ""
    doc = f'''<!DOCTYPE html>
<html lang="de" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<script>{INLINE_JS}</script>
<title>{e(full_title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#A8C5C0">
<meta name="color-scheme" content="light">
<meta property="og:title" content="{e(full_title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:url" content="{SITE}{'' if fname == 'index.html' else fname}">
<meta property="og:image" content="{SITE}img/{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{SITE}{'' if fname == 'index.html' else fname}">{head}
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Kinderhort">
<link rel="preload" href="fonts/plus-jakarta-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/erzeugt.css">
<link rel="stylesheet" href="css/dunkel.css" id="dunkel-css" media="(prefers-color-scheme: dark)">
<script>{DUNKEL_JS}</script>
</head>
<body{bcls}>
{header(active)}
<main id="inhalt">
{body}
</main>
{FOOTER}
<script type="speculationrules">{SPEC_RULES}</script>
<script src="js/daten.js" defer></script>
<script src="js/main.js" defer></script>
</body>
</html>
'''
    doc = "\n".join(line.rstrip() for line in doc.split("\n"))
    with open(os.path.join(W, fname), "w", encoding="utf-8") as f:
        f.write(doc)
    PAGES_WRITTEN.append(fname)

PAGES_WRITTEN = []

# ---------- Bausteine ----------
def page_hero(title, sub, image, kicker, links=None, alt="", kreis=None, rahmen=False):
    sn = ""
    if links:
        sn = '\n<nav class="subnav no-print" aria-label="Auf dieser Seite"><div class="container"><ul>' + "".join(
            f'<li><a href="#{a}">{l}</a></li>' for a, l in links) + "</ul></div></nav>"
    kr = (f'<a class="ph-kreis" href="#ueberblick" title="Zum Überblick"><span>{kreis[0]}</span><b>{kreis[1]}</b><span>{kreis[2]}</span></a>') if kreis else ""
    return f'''<section class="page-hero{" mit-kreis" if kreis else ""}{" mit-rahmen" if rahmen else ""}">
  <div class="container">{k_wimpel("k-wimpel-ph")}{kr}
    <div class="page-hero-card">
      {img(image, alt or title, lazy=False, sizes="(max-width: 600px) 100vw, (max-width: 900px) 48vw, 600px")}
      <div class="page-hero-content">
        <span class="eyebrow">{kicker}</span>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
    </div>
  </div>
</section>{sn}'''

def simple_hero(title, sub, kicker):
    return f'''<section class="page-hero simple">
  <div class="container">{k_wimpel("k-wimpel-ph")}
    <div class="page-hero-card">
      <div class="page-hero-content">
        <span class="eyebrow">{kicker}</span>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
    </div>
  </div>
</section>'''

def info_cards(cards, wisch=""):
    out = []
    for ic, title, big, text in cards:
        b = f'<span class="big">{big}</span>' if big else ""
        out.append(f'<div class="info-card reveal"><div class="icon">{icon(ic, 28)}</div><p class="ic-t">{title}</p>{b}{text}</div>')
    w = f' wisch" data-wisch="{wisch}' if wisch else ""
    return f'<div class="info-grid{w}">' + "".join(out) + "</div>"

def rooms(items):
    """Räume mit Foto im Zweierraster; bei ungerader Zahl wird der letzte breit.
    Räume ohne Foto folgen gesammelt in einer eigenen Zeile – so steht nichts allein."""
    ROOM_GROESSE = "(max-width: 600px) 72vw, 210px"
    ROOM_GROESSE_BREIT = "(max-width: 600px) 72vw, (max-width: 1000px) 94vw, 620px"
    pics = [r for r in items if r[2]]
    texts = [r for r in items if not r[2]]
    out = []
    for n, r in enumerate(pics):
        name, text, image = r[:3]; alt = r[3] if len(r) > 3 else name
        wide = " wide" if len(pics) % 2 and n == len(pics) - 1 else ""
        out.append(f'<article class="room{wide} reveal">{img(image, alt, sizes=ROOM_GROESSE_BREIT if wide else ROOM_GROESSE)}<div class="txt"><h3>{name}</h3><p>{text}</p></div></article>')
    html = '<div class="rooms wisch" data-wisch="Räume">' + "".join(out) + "</div>"
    if texts:
        html += f'<div class="rooms rooms-text n{len(texts)}">' + "".join(
            f'<article class="room no-img reveal"><span class="room-ic" aria-hidden="true">{icon("home", 22)}</span><div class="txt"><h3>{name}</h3><p>{text}</p></div></article>' for name, text, *_ in texts) + "</div>"
    return html

TOUR_ORT = {"Unser Gruppenraum": "im Gruppenraum", "Unser Kreativraum": "im Kreativraum", "Unser Spielflur": "im Spielflur", "Unser Flur": "im Flur"}
def tour_titel(title, text):
    """„Unser Gruppenraum – die Puppenecke“ → „Puppenecke – im Gruppenraum“ (nur bei kurzen Bildtexten, die ein Ding benennen)."""
    if title not in TOUR_ORT or len(text) > 40:
        return title, text
    k = re.sub(r"^(die|der|das|ein|eine)\s+", "", text, flags=re.I)
    if k == text and not text.startswith(("Frühstücks", "Blick ")):
        return title, text
    return k[0].upper() + k[1:], TOUR_ORT[title]

def tour(group, items):
    figs = []
    for i, (image, title, text) in enumerate(items):
        title, text = tour_titel(title, text)
        bild = img(image, title + " – " + text, sizes="(max-width: 760px) 84vw, 540px")
        b, h = (int(re.search(rf' {k}="(\d+)"', bild)[1]) for k in ("width", "height"))
        hoch = " hoch" if h > b else ""   # Hochformate bleiben im Rundgang hochkant
        figs.append(
            f'<figure class="tour-item{hoch}"><button type="button" data-full="{image}" data-group="{group}" '
            f'data-title="{e(title)}" data-text="{e(text)}" aria-label="{e(title)} – {e(text)} (Bild vergrößern)">'
            f'{bild}</button>'
            f'<figcaption><strong>{title}</strong><span>{text}</span></figcaption></figure>')
    return f'''<div class="tour">
  <div class="tour-controls">
    <span class="count" aria-live="polite"></span>
    <button class="btn btn-ghost story-open" type="button" data-group="{group}">{icon("play", 18)} Als Geschichte ansehen</button>
    <button class="round-btn tour-prev" type="button" aria-label="Zurück">{icon("left")}</button>
    <button class="round-btn tour-next" type="button" aria-label="Weiter">{icon("right")}</button>
  </div>
  <div class="tour-track" tabindex="0" aria-label="Bilder des virtuellen Rundgangs">
    {"".join(figs)}
  </div>
</div>'''

def timeline(rows):
    out = []
    for r in rows:
        if isinstance(r, str):
            out.append(f'</ol><h3 class="timeline-sub">{r}</h3><ol class="timeline">')
        else:
            t, txt = r
            out.append(f'<li><time>{t}</time><div class="tl-body">{txt}</div></li>')
    return '<ol class="timeline">' + "".join(out) + "</ol>"

def tag_kurz(html):
    """Am Handy: Tagesablauf erst bis zum Vormittag, Knopf zeigt den ganzen Tag."""
    return f'<div class="kurz-lesen tl-kurz" data-kl="Ganzen Tag anzeigen">{html}</div>'

def features(items, groups=None):
    if not groups:
        return '<ul class="features">' + "".join(f'<li class="reveal">{x}</li>' for x in items) + "</ul>"
    assert sorted(n for _, idx in groups for n in idx) == list(range(len(items))), "Jeder Punkt muss genau einer Gruppe zugeordnet sein"
    more = sum(max(0, len(idx) - 2) for _, idx in groups)
    return ('<div class="feature-groups">' + "".join(
        f'<div class="feature-group reveal"><h3>{t}</h3><ul class="features">' + "".join(
            f'<li{" class=\"fx\"" if k >= 2 else ""}>{items[n]}</li>' for k, n in enumerate(idx)) + "</ul></div>"
        for t, idx in groups) + "</div>"
        + (f'<button class="btn btn-ghost fx-more" type="button" hidden>Alle {len(items)} Punkte anzeigen</button>' if more else ""))

def faq(items):
    out = []
    for q, a in items:
        out.append(f'<details class="reveal"><summary>{q}</summary><div><p>{a}</p></div></details>')
    search = ('<label class="feld-label reveal" for="faq-suche">Fragen durchsuchen</label><div class="faq-search reveal">'
              f'{icon("search", 20)}<input type="search" id="faq-suche" name="frage" placeholder="Frage suchen, z. B. Brotzeit" autocomplete="off" enterkeyhint="search">'
              '<span class="faq-count" aria-live="polite"></span></div>'
              '<p class="faq-empty muted" hidden>Keine passende Frage gefunden. Rufen Sie uns gern an: <a href="tel:+4993127898920">0931&nbsp;2789892&nbsp;0</a></p>')
    return '<div class="faq">' + search + "".join(out) + "</div>"

def zk_karte(text, wort, wer, gross=False, kreis="“", k=0):
    """Zitat-Karte im Stil des Leitsatzes: helle Karte, rosé Kreis, ein Wort mit Textmarker."""
    worte = " ".join(f'<span class="ls-w">{w}</span>' for w in text.split(" "))
    if wort: worte = worte.replace(f'>{wort}<', f'><mark class="ls-mark">{wort}</mark><', 1)
    kr = f'<span class="ls-kreis zk-kreis" aria-hidden="true">{kreis}</span>'
    return (f'<figure class="zk-karte zk-k{k}{" zk-gross" if gross else ""}">{kr}'
            f'<blockquote class="zk-zitat"><p>{worte}</p></blockquote>' + (f'<figcaption class="ls-schild">{wer}</figcaption>' if wer else "") + '</figure>')

def leitgedanke(text, wort):
    return ('<section class="section tight zk-sec"><div class="container"><div class="zk-gruppe zk-einzeln">'
            + zk_karte(text, wort, "Unser Leitgedanke", gross=True) + '</div></div></section>')

def kurz(items):
    """Kasten „Das Wichtigste in Kürze“ oben auf den Bereichsseiten (Symbole statt Emojis)."""
    li = "".join(f'<li><span class="kurz-ic">{icon(ic, 20)}</span><span><b>{b}</b> {t}</span></li>' for i, (ic, b, t) in enumerate(items))
    return f'''<section class="section kurz-sec">
  <div class="container"><div class="kurz reveal"><p class="kurz-t">Das Wichtigste in Kürze</p><ul>{li}</ul></div></div>
</section>'''

def section(id_, kicker, title, intro, content, cls="", center=False):
    i = f"<p>{intro}</p>" if intro else ""
    c = " center" if center else ""
    idattr = f' id="{id_}"' if id_ else ""
    return f'''<section class="section {cls}"{idattr}>
  <div class="container">
    <div class="section-head{c}">{f'<span class="kicker">{kicker}</span>' if kicker else ""}<h2>{title}</h2>{i}</div>
    {content}
  </div>
</section>'''

# ---------- Ferienplan ----------
PLAN = [(r["Anlass"], r["geöffnet bis"], r["erster Schließtag"], r.get("Hinweis erster Tag", ""),
         r["letzter Schließtag"], r.get("Hinweis letzter Tag", ""), r["wieder geöffnet"], int(r["Schließtage"]) if r["Schließtage"].strip().isdigit() else 0)
        for r in SCHLIESSTAGE]

def plan_rows():
    rows = []
    for name, open_until, first, fn, last, ln, reopen, n in PLAN:
        f = first + (f"<small>({fn})</small>" if fn else "")
        l = last + (f"<small>({ln})</small>" if ln else "")
        rows.append(f"<tr data-von=\"{d(first).isoformat()}\" data-bis=\"{d(last).isoformat()}\"{' class="eintag"' if d(first) == d(last) else ""}><th scope=\"row\">{name}</th><td class=\"offen\" data-l=\"Geöffnet bis\">{open_until}</td><td class=\"erster\" data-l=\"Erster Schließtag\">{f}</td><td class=\"letzter\" data-l=\"Letzter Schließtag\">{l}</td><td class=\"wieder\" data-l=\"Wieder offen\">{reopen}</td><td class=\"num\" data-l=\"Schließtage\" data-e=\"{'Tag' if n == 1 else 'Tage'}\">{n}</td></tr>")
    return rows

def plan_table():
    rows = plan_rows()
    total = sum(p[-1] for p in PLAN)
    return f'''<div class="table-wrap reveal" tabindex="0" role="region" aria-label="Ferienplan – Tabelle, seitlich scrollbar">
<table class="plan">
  <caption>Die Ferienzeiten Ihres Kindes für Krippe, Kindergarten und Kinderhort im Jahr {PLAN_JAHR}</caption>
  <thead><tr><th scope="col">Wann?</th><th scope="col">Wir haben geöffnet bis&nbsp;…</th><th scope="col">Erster Schließtag</th><th scope="col">Letzter Schließtag</th><th scope="col">Wir öffnen wieder am&nbsp;…</th><th scope="col" class="num">Schließtage</th></tr></thead>
  <tbody>{"".join(rows)}</tbody>
  <tfoot><tr><td colspan="5">Schließtage gesamt</td><td class="num">{total}</td></tr></tfoot>
</table>
</div>
<p class="plan-note reveal">Damit Sie rechtzeitig Ihre Urlaubspläne schmieden können: Kinderkrippe, Kindergarten und Kinderhort haben die gleichen Schließtage.
<a href="downloads/Ferienplan_2026_27.pdf">Schließtage als PDF herunterladen</a></p>
<a class="aushang no-print reveal" href="img/schliesstage-2026-2027.jpg" data-full="img/schliesstage-2026-2027.jpg" data-group="plan" data-title="Ferienplan 2026/2027" data-text="Original-Aushang mit Schließtagen und Vormerkterminen"><img src="img/schliesstage-2026-2027-klein.webp" alt="" width="593" height="714" loading="lazy" decoding="async"><span>Original-Aushang<small>Zum Vergrößern antippen</small></span></a>
<p class="abo-hinweis no-print reveal"><b>Kostenlos und ohne Anmeldung:</b> Mit dem Abo stehen alle Schließtage in Ihrem Handy-Kalender. Kommt ein Tag dazu oder ändert sich einer, passt sich Ihr Kalender von selbst an. Sie können das Abo jederzeit wieder löschen.</p>
<div class="btn-row no-print reveal">
  <a class="btn btn-primary" href="downloads.html#abo">{icon("calendar", 20)} Schließtage abonnieren</a>
  <button class="btn btn-ghost js-print-plan" type="button">{icon("file", 20)} Ferienplan drucken</button>
  <button class="btn btn-ghost js-poster" type="button">{icon("poster", 20)} Jahresposter drucken</button>
</div>'''

# „Stand: …“ – Datum der letzten inhaltlichen Änderung einer Datentabelle (in daten/stand.json gemerkt)
def stand(name):
    import hashlib, json, datetime
    pfad = os.path.join(W, "daten", "stand.json")
    try: st = json.load(open(pfad, encoding="utf-8"))
    except Exception: st = {}
    inhalt = open(os.path.join(W, "daten", name), "rb").read().replace(b"\r\n", b"\n").strip()
    h = hashlib.sha1(inhalt).hexdigest()[:12]
    if st.get(name, {}).get("hash") != h:
        st[name] = {"hash": h, "datum": datetime.date.today().isoformat()}
        with open(pfad, "w", encoding="utf-8") as f: json.dump(st, f, ensure_ascii=False, indent=1)
    j, m, t = st[name]["datum"].split("-")
    MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]
    return f'<span class="stand-chip"><i aria-hidden="true"></i>Stand: <time datetime="{st[name]["datum"]}">{int(t)}. {MON[int(m) - 1]} {j}</time></span>'

def ferienplan_section(cls="alt", kurz=False, kicker="Schließtage"):
    if not PLAN:
        return section("ferienplan", "Schließtage", "Schließtage", "Der Ferienplan für das nächste Kita-Jahr folgt in Kürze.", "", cls=cls)
    if kurz:
        return section("ferienplan", kicker, f"Schließtage {PLAN_JAHR}",
                       "In allen Abteilungen des Hauses haben wir an maximal 30 gleichen Tagen im Jahr geschlossen. " + stand("schliesstage.csv"),
                       '<div class="yearline reveal" data-yearline data-liste></div>'
                       f'<div class="btn-row no-print plan-knoepfe reveal"><a class="btn btn-primary" href="aktuelles.html#ferienplan">{icon("calendar", 20)} Ganzen Ferienplan ansehen</a>'
                       f'<a class="btn btn-ghost" href="downloads.html#abo">{icon("calendar", 20)} Schließtage abonnieren</a>'
                       f'<button class="btn btn-ghost js-print-plan" type="button">{icon("file", 20)} Ferienplan drucken</button></div>'
                       f'<table class="plan plan-druck" hidden><thead><tr><th scope="col">Wann?</th><th scope="col">Wir haben geöffnet bis&nbsp;…</th><th scope="col">Erster Schließtag</th><th scope="col">Letzter Schließtag</th><th scope="col">Wir öffnen wieder am&nbsp;…</th><th scope="col" class="num">Schließtage</th></tr></thead><tbody>{"".join(plan_rows())}</tbody></table>', cls=cls)
    return section("ferienplan", kicker, f"Schließtage {PLAN_JAHR}",
                   "In allen Abteilungen des Hauses haben wir an maximal 30 gleichen Tagen im Jahr geschlossen. " + stand("schliesstage.csv"),
                   '<div class="yearline reveal" data-yearline></div>' + plan_table(), cls=cls)

def anmeldung_section(bereich):
    """Nächster Schritt für neue Eltern: Platz anfragen oder Kennenlernen vereinbaren."""
    platz = mailto(f"Platzanfrage {bereich}", "Liebes Team,\n\nwir interessieren uns für einen Platz in Ihrer Einrichtung.\n\n"
                   f"Gewünschter Bereich: {bereich}\nName des Kindes: \nGeburtsdatum: \nGewünschter Beginn: \nGewünschte Betreuungszeiten: \n"
                   "Name der Eltern: \nTelefon: \n\nViele Grüße\n")
    kennen = mailto(f"Kennenlernen {bereich}", "Liebes Team,\n\nwir würden gern Ihre Einrichtung kennenlernen.\n\n"
                    f"Bereich: {bereich}\nPassende Tage / Uhrzeiten: \nName: \nTelefon: \n\nViele Grüße\n")
    cards = (f'<div class="anm-card reveal"><h3>Platz anfragen</h3>'
             f'<p>Schreiben Sie uns, ab wann Sie einen Platz {"in der" if bereich == "Kinderkrippe" else "im"} {bereich} suchen. Das Formular fragt alle Angaben ab, die wir dafür brauchen.</p>'
             f'<a class="btn btn-primary" href="kontakt.html#platz-{bereich.lower()}">{icon("mail", 20)} Platz anfragen</a></div>'
             f'<div class="anm-card reveal"><h3>Kennenlernen vereinbaren</h3>'
             '<p>Gern zeigen wir Ihnen unser Haus und beantworten Ihre Fragen. Nennen Sie uns einfach Tage, die Ihnen passen.</p>'
             f'<a class="btn btn-primary" href="kontakt.html#kennenlernen-{bereich.lower()}">{icon("calendar", 20)} Kennenlernen vereinbaren</a></div>')
    eingewoehnung = {"Kinderkrippe": "Wir planen sie gemeinsam mit Ihnen. Sie dauert etwa vier Wochen.",
                     "Kindergarten": "Sie verläuft für jedes Kind anders.",
                     "Kinderhort": "Wir planen sie gemeinsam mit Ihnen, ganz nach den Bedürfnissen Ihres Kindes."}[bereich]
    weg = "".join(f"<li><h3>{t}</h3><p>{x}</p></li>" for t, x in (
        ("Platz anfragen", "Über das Formular oder am Telefon."),
        ("Kennenlernen", "Wir zeigen Ihnen das Haus und beantworten Ihre Fragen."),
        ("Zusage", "Wir melden uns bei Ihnen, sobald wir Ihnen einen Platz anbieten können."),
        ("Eingewöhnung", eingewoehnung)))
    return section("anmeldung", "Anmeldung", "So bekommen Sie einen Platz", "",
                   f'<ol class="anm-weg reveal">{weg}</ol><div class="anm-grid">{cards}</div><p class="anm-tel">Lieber telefonisch? <a href="tel:+4993127898920">0931&nbsp;2789892&nbsp;0</a></p>'
                   f'<p class="anm-neu reveal"><b>Platz bekommen?</b> Was in den ersten Wochen wichtig ist: <a class="lp-link lp-weiter" href="neu-bei-uns.html">Neu bei uns {icon("right", 18)}</a></p>')

def abc_section(name, link_text, pdf):
    return f'''<section class="section tight">
  <div class="container">
    <div class="cta-band reveal">
      <div><h2>{name}</h2><p>Alles Wichtige von A bis Z zum Nachlesen und Ausdrucken. Sie finden es auch in unserem Downloadbereich.</p></div>
      <div class="actions"><a class="btn btn-accent" href="{pdf}" download>{icon("file", 20)} {link_text}</a></div>
    </div>
  </div>
</section>'''

KUECHE = ("Zwei Köchinnen kochen täglich frisch und mit regionalen Zutaten – "
          "nach aktuellen ernährungswissenschaftlichen Grundsätzen.")
WEISSER_RAUM = ("Dieser Raum steht ganz im Zeichen der Ruhe und Entspannung. Hier können die Kinder auf dem Wasserbett träumen, "
                "unter dem Lichtwasserfall entspannen und auf einer Sofalandschaft die Farbreflexe der Wassersäulen beobachten. "
                "Regelmäßig können Kinder in diesem Raum bei Traumreisen und autogenem Training mitmachen.")

_URL = re.compile(r'https?://[^\s<]+[^\s<.,;:!?)\]“"]')
_MAIL = re.compile(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+')

def kurz_url(u):
    """Lange Internetadressen nur mit Seitennamen zeigen (z. B. „gesundheitsamt.de/…“)."""
    a = re.sub(r"^https?://", "", u).rstrip("/")
    if len(a) <= 40: return a.replace("/", "/<wbr>")
    host = a.split("/")[0]
    if host.startswith("www."): host = host[4:]
    return host + ("/…" if "/" in a else "")

def rich(t):
    """Text aus den Tabellen sicher ausgeben: maskieren, **fett**, Adressen und Links anklickbar."""
    t = t.replace("<strong>", "**").replace("</strong>", "**")
    s = e(t)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = _URL.sub(lambda m: f'<a href="{m.group(0)}" rel="noopener noreferrer">{kurz_url(m.group(0))}</a>', s)
    s = _MAIL.sub(lambda m: m.group(0) if "href=" in s[max(0, m.start() - 60):m.start()] else f'<a href="mailto:{m.group(0)}">{m.group(0).replace("@", "<wbr>@")}</a>', s)
    return s

# Wann tauchte ein Termin / Brief zum ersten Mal auf? (für „neu seit Ihrem letzten Besuch“)
_ERST_DATEI = os.path.join(W, "daten", "erstmals.json")
try:
    ERSTMALS = json.load(open(_ERST_DATEI, encoding="utf-8"))
except (OSError, ValueError):
    ERSTMALS = {}
def erstmals(key):
    if key not in ERSTMALS:
        ERSTMALS[key] = dt.date.today().isoformat()
    return ERSTMALS[key]

MONATE = ["Jan", "Feb", "März", "Apr", "Mai", "Juni", "Juli", "Aug", "Sep", "Okt", "Nov", "Dez"]
WOCHENTAG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
WOTAG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
def speiseplan_section():
    """Speiseplan der Woche auf „Aktuelles“. Heute wird hervorgehoben; ist die Woche vorbei, blendet das Skript den Abschnitt aus."""
    if not SPEISEPLAN:
        return section("speiseplan", "Küche", "Speiseplan der Woche", "",
            '<p class="sp-folgt">Der Speiseplan für diese Woche ist noch nicht eingetragen. Bitte schauen Sie später noch einmal vorbei.</p>', cls="speiseplan-sec sp-leer")
    erster, letzter = d(SPEISEPLAN[0]["Datum"]), d(SPEISEPLAN[-1]["Datum"])
    tage = "".join(
        f'<li class="sp-tag" data-datum="{d(r["Datum"]).isoformat()}"><p class="sp-wann"><b>{WOTAG[d(r["Datum"]).weekday()]}</b> {d(r["Datum"]).day}.{d(r["Datum"]).month}.<span class="sp-heute" hidden>Heute</span></p>'
        f'<p class="sp-essen">{"<br>".join(e(t.strip()) for t in r["Gericht"].split("||") if t.strip())}</p></li>' for r in SPEISEPLAN)
    wann = f"{erster.day}.{erster.month}. bis {letzter.day}.{letzter.month}.{letzter.year}"
    return section("speiseplan", "Küche", "Speiseplan der Woche",
        f"Frisch gekocht in unserer hauseigenen Küche, vom {wann}.",
        f'<ul class="sp-woche reveal" data-bis="{letzter.isoformat()}">{tage}</ul>', cls="speiseplan-sec")

def hinweise_html():
    """Hinweis-Karten mit Datum; vergangene erscheinen gar nicht (die Seite blendet sie zusätzlich am Tag danach aus)."""
    out = []
    for r in sorted(HINWEISE, key=lambda r: d(r["Datum"])):
        t = d(r["Datum"])
        if t < dt.date.today():
            continue
        out.append(f'<div class="hint" data-tag="{t.isoformat()}"><h3>{e(r["Titel"])}</h3><p class="hint-d">{WOCHENTAG[t.weekday()]}, {t:%d.%m.%Y}</p><p>{rich(r.get("Text", ""))}</p></div>')
    return "".join(out)

def ev(r):
    a, b = d(r["von"]), d(r["bis"] or r["von"])
    lang = a.month != b.month or a.year != b.year
    day = f"{a.day:02d}" if a == b else (f"{a.day:02d}.–{b.day:02d}." if not lang else f"{a.day:02d}.{a.month:02d}.")
    mon = f"{MONATE[b.month - 1]} {b.year}" if not lang else (f"bis {b:%d.%m.}" if a.year == b.year else f"bis {b:%d.%m.%y}")
    key = f'{a.isoformat()}|{r["Titel"]}'
    tag = "".join(f'<span class="ev-bereich">{BEREICH_LABEL[b]}</span>' for b in r.get("_b", []))
    if tag: tag = f'<span class="ev-bereiche">{tag}</span>'
    return (f'<li class="event reveal" data-bereich="{" ".join(r.get("_b", []))}" data-neu="{erstmals("t|" + key)}" data-ende="{b.isoformat()}" data-von="{a.isoformat()}" data-titel="{e(r["Titel"])}" data-text="{e(r["Beschreibung"])}">'
            f'<div class="date{" lang" if lang else ""}"><b>{day}</b><span>{mon}</span></div>'
            f'<p><strong>{e(r["Titel"])}{gruppen_zeichen(r["Titel"] + " " + r["Beschreibung"])}</strong>{tag}{rich(r["Beschreibung"])}</p>'
            f'<div class="ev-acts"><button class="save" type="button" aria-pressed="false" data-key="{e(key)}" aria-label="{e(r["Titel"])} merken">'
            f'<span class="a">Merken</span><span class="b" aria-hidden="true">{icon("check", 16)} Gemerkt</span></button>'
            f'<button class="share" type="button" aria-label="{e(r["Titel"])} teilen">{icon("share", 18)}</button></div></li>')

STATUS_CARD = f'''<div class="status-card" id="status" aria-live="polite" hidden>
        <div class="status-row"><span class="status-dot"></span><strong class="status-today"></strong></div>
        <p class="status-sub"></p>
        <p class="status-next">{icon("calendar", 18)} <span></span></p>
        <div class="status-ask"><div class="status-q" role="group" aria-label="Kurz gefragt"><button type="button" data-q="morgen">Morgen offen?</button><button type="button" data-q="woche">Nächste Woche?</button><button type="button" data-q="ferien">Nächste Ferien?</button></div><p class="status-a" aria-live="polite"></p></div>
      </div>'''

MARK_CIRCLE = '<svg class="mark-svg" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M60 6 C 30 0 4 8 4 26 C 4 44 40 48 70 44 C 96 40 98 20 84 10 C 74 4 56 3 44 5"/></svg>'
MARK_UNDER = '<svg class="mark-svg" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 12 C 25 6 55 4 97 9 M12 17 C 40 13 70 13 90 15"/></svg>'

# =====================================================================
# STARTSEITE
# =====================================================================
STIMMEN_DATEN = read_csv("elternstimmen.csv") if os.path.exists(os.path.join(W, "daten/elternstimmen.csv")) else []
STIMMEN = "" if not STIMMEN_DATEN else ('<section class="lp-ab lp-stimmen" id="stimmen"><div class="container">'
    '<div class="lp-kopf reveal"><h2 class="lp-h2">Das sagen Familien</h2></div>'
    '<div class="zk-gruppe zk-raster wisch" data-wisch="Stimmen von Familien">' + "".join(
    zk_karte(e(r["Zitat"]), (r.get("Wort") or "").strip(), e(r["Von"]), k=i % 3) for i, r in enumerate(STIMMEN_DATEN)) + '</div></div></section>')

WORDS = [('spielen', 1.9, 50, 48), ('lachen', 1.4, 22, 24), ('forschen', 1.25, 79, 22), ('singen', 1.05, 14, 70), ('basteln', 1.3, 82, 72), ('Freunde', 1.6, 46, 82), ('toben', 1.0, 30, 50), ('lesen', 1.1, 70, 50), ('kochen', 0.95, 56, 16), ('Natur', 1.15, 8, 30), ('Hausaufgaben', 0.9, 88, 94), ('Feste', 1.05, 12, 94), ('Musik', 0.95, 93, 47), ('Englisch', 0.9, 36, 12), ('Ausflüge', 1.0, 64, 92), ('turnen', 0.95, 4, 52)]
WORDCLOUD = ('<div class="word-cloud reveal" role="img" aria-label="Was Kinder bei uns erleben: ' + ", ".join(w for w, *_ in WORDS) + '">' + "".join(
    f'<span>{w}</span>' for i, (w, z, x, y) in enumerate(WORDS)) + "</div>")

def k_wimpel(cls, n=11):
    """Kleine Wimpelkette (Startseite am Handy, Entwurf K)."""
    farben = ("#D4B5B0", "#F3F8F7", "#1E3B44")
    y = lambda x: 3 + 30 * (x / 300) * (1 - x / 300)
    st = 300 / n
    ws = ""
    for i in range(n):
        x0 = i * st + 3; x1 = x0 + st - 6; xm = (x0 + x1) / 2
        ws += f'<path class="w" d="M{x0:.1f} {y(x0):.1f} L{x1:.1f} {y(x1):.1f} L{xm:.1f} {(y(x0) + y(x1)) / 2 + 17:.1f}Z" fill="{farben[i % 3]}"/>'
    return (f'<svg class="k-wimpel {cls}" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
            f'<path class="schnur" pathLength="1" d="M0 3 Q150 18 300 3" fill="none" stroke="#C9A49E" stroke-width="1"/>{ws}</svg>')

home = f'''
<section class="lp-hero">
  <div class="container lp-hero-grid">
    {k_wimpel("k-wimpel-hero")}
    <div class="lp-hero-txt">
      <span class="eyebrow lp-e">{icon("pin", 16)} Lindleinstraße 20 · Würzburg-Grombühl</span>
      <h1 class="lp-h1 lp-e">Eine Kita für Kinder<br> von 11 Monaten<br> bis 16 Jahren</h1>
      <p class="lp-lead lp-e">Kinderkrippe, Kindergarten und Kinderhort unter einem Dach. Ihr Kind kann bei uns bleiben, von der ersten Eingewöhnung bis weit in die Schulzeit.</p>
      <div class="lp-aktion lp-e"><a class="lp-btn" href="kontakt.html#platz">{icon("mail", 20)} Platz anfragen</a><a class="lp-link lp-weiter" href="#bereiche">Unsere Bereiche ansehen {icon("right", 20)}</a></div>
    </div>
    <figure class="lp-hero-bild"><a class="lp-hero-gross" href="img/haus-panorama.jpg" data-full="img/haus-panorama.jpg" data-group="haus" data-title="Unser Haus in der Lindleinstraße 20" data-text="Das Haus mit Garten, Treppe und Rutsche." aria-label="Foto vom Haus groß ansehen">{img("img/haus-panorama.jpg", "Das Haus des Kinder- und Jugendhorts Grombühl mit Garten und Rutsche", lazy=False, sizes="(max-width: 900px) 100vw, 580px")}</a><a class="lp-kreis" href="#bereiche"><span><b>3</b>Bereiche unter einem Dach</span></a><span class="k-sticker k-s1" aria-hidden="true">ab 11 Monaten</span><span class="k-sticker k-s2" aria-hidden="true">bis 16 Jahre</span></figure>
  </div>
  <div class="container"><nav class="lp-eltern" aria-label="Für Eltern, die schon bei uns sind"><b>Schon bei uns?</b><div class="lp-eltern-links"><a href="kontakt.html#krank">{icon("phone", 22)}<span>Kind krank&shy;melden</span></a><a href="aktuelles.html">{icon("list", 22)}<span>Termine</span></a><a href="aktuelles.html#ferienplan">{icon("calendar", 22)}<span>Schließ&shy;tage</span></a><a href="downloads.html">{icon("file", 22)}<span>Down&shy;loads</span></a></div></nav></div>
</section>

<div class="announce" id="hinweis"></div>

<section class="lp-ab" id="bereiche">
  <div class="container">
    <div class="lp-kopf reveal"><h2 class="lp-h2">Ein Haus für jedes Alter</h2><p class="lp-lead">Mit Krippe, Kindergarten und Hort unter einem Dach gibt es ein einheitliches Konzept und einen nahtlosen Wechsel.</p></div>
    <div class="lp-karten">
      <a class="lp-karte lp-karte-link reveal" href="kinderkrippe.html"><span class="lp-bf">{img("img/p2160110.jpg", "Gruppenraum der Kinderkrippe", sizes="(max-width: 700px) 120px, (max-width: 900px) 88vw, 360px")}</span><div class="lp-in"><span class="lp-alter">ab 11 Monaten</span><h3>Kinderkrippe</h3><ul class="lp-gruppen" aria-label="Gruppen"><li><span class="lp-gi" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg></span>Sonne</li><li><span class="lp-gi" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg></span>Sterne</li></ul><p>Liebevolle Betreuung für die Kleinsten, bis zum August des Jahres, in dem sie 3 werden.</p><span class="lp-link">Zur Kinderkrippe</span></div></a>
      <a class="lp-karte lp-karte-link reveal" href="kindergarten.html"><span class="lp-bf">{img("img/blick-vom-fenster-in-den-raum.jpg", "Gruppenraum im Kindergarten", sizes="(max-width: 700px) 120px, (max-width: 900px) 88vw, 360px")}</span><div class="lp-in"><span class="lp-alter">3 Jahre bis Einschulung</span><h3>Kindergarten</h3><ul class="lp-gruppen" aria-label="Gruppen"><li><span class="lp-gi" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="6.5" r="2.5"/><circle cx="12" cy="13.5" r="7"/><path d="M10.2 15.8c1 .8 2.6.8 3.6 0M9.5 12h.01M14.5 12h.01"/></svg></span>Bären</li><li><span class="lp-gi" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="14.5" rx="5" ry="6"/><path d="M7.4 12.5h9.2M7.4 16.5h9.2M10.5 8.8 9 6M13.5 8.8 15 6"/><path d="M7.6 11.2C5 10.3 3.6 8 4.6 6.6S8 6.8 9 9M16.4 11.2c2.6-.9 4-3.2 3-4.6S16 6.8 15 9"/></svg></span>Bienen</li><li><span class="lp-gi" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 7h.01M3.5 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.3-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.8V21M7 18a6 6 0 0 0 3.8-10.6"/></svg></span>Spatzen</li></ul><p>Projektarbeit, Englisch, Vorkurs Deutsch und viel Freispiel im großen Garten.</p><span class="lp-link">Zum Kindergarten</span></div></a>
      <a class="lp-karte lp-karte-link reveal" href="kinderhort.html"><span class="lp-bf">{img("img/kreatviraum-5-1.jpg", "Kreativraum im Kinderhort", sizes="(max-width: 700px) 120px, (max-width: 900px) 88vw, 360px")}</span><div class="lp-in"><span class="lp-alter">ab der Einschulung</span><h3>Kinderhort</h3><p>Für alle Schulformen, mit begleiteten und korrigierten Hausaufgaben, Freitagsausflügen und Ferienbetreuung.</p><span class="lp-link">Zum Kinderhort</span></div></a>
    </div>
  </div>
</section>

<section class="lp-leit" data-leitsatz><div class="container"><div class="ls-karte"><span class="ls-kreis" aria-hidden="true">“</span><p class="ls-zitat"><span class="ls-w">Weil</span> <span class="ls-w"><mark class="ls-mark">Qualität</mark></span> <span class="ls-w">zählt.</span></p><p class="ls-text">Vielfalt und Individualität sind uns wichtig, und das leben wir jeden Tag in unserer Pädagogik.</p><p class="ls-schild">Unser Leitsatz</p></div></div></section>

<section class="lp-ab lp-papier" id="platz">
  <div class="container">
    <div class="lp-kopf reveal"><h2 class="lp-h2">So bekommen Sie einen Platz</h2><p class="lp-lead">Drei Schritte, und wir begleiten Sie bei jedem.</p></div>
    <ol class="lp-schritte">
      <li class="reveal"><h3>Platz anfragen</h3><p>Schreiben Sie uns, ab wann Sie einen Platz suchen. Das Formular fragt alle Angaben ab, die wir brauchen.</p></li>
      <li class="reveal"><h3>Kennenlernen</h3><p>Gern zeigen wir Ihnen unser Haus und beantworten Ihre Fragen. Nennen Sie uns einfach Tage, die Ihnen passen.</p></li>
      <li class="reveal"><h3>Eingewöhnung</h3><p>Die Eingewöhnung planen wir gemeinsam mit Ihnen, ganz nach den Bedürfnissen Ihres Kindes.</p></li>
    </ol>
    <div class="lp-platz-cta reveal"><div class="lpc-text"><h3>Unverbindlich anfragen</h3><p>Über unser Formular oder ganz einfach per Telefon.</p></div><div class="lp-aktion"><a class="lp-btn" href="kontakt.html#platz">{icon("mail", 20)} Platz anfragen</a><a class="lp-btn lp-btn-tel" href="tel:+4993127898920">{icon("phone", 20)} Anrufen</a></div></div>
  </div>
</section>

<section class="lp-ab">
  <div class="container">
    <div class="lp-kopf reveal"><h2 class="lp-h2">Mehr als Betreuung</h2><p class="lp-lead">Viel Raum zum Spielen, Lernen und Entspannen, mitten in der Stadt.</p></div>
    <div class="lp-zwei lp-drei">
      <article class="lp-karte reveal"><a class="lp-bf lp-gross" href="img/garten.jpg" data-full="img/garten.jpg" data-group="aussen" data-title="Großer Außenbereich" data-text="Sehr großes Außengelände mit altem Baumbestand, trotz Stadtlage – für alle Bereiche." aria-label="Außenbereich groß ansehen">{img("img/garten.jpg", "Außenbereich mit Liegebank, großem Sitzkissen und Luftballons vor dem Haus", sizes="(max-width: 900px) 88vw, 360px")}<span class="lp-lupe" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg></span></a><div class="lp-in"><h3>Großer Außenbereich</h3><p>Sehr großes Außengelände mit altem Baumbestand, trotz Stadtlage – für alle Bereiche.</p></div></article>
      <article class="lp-karte reveal"><a class="lp-bf lp-gross" href="img/weisser-raum-wassersaeulen-2.jpg" data-full="img/weisser-raum-wassersaeulen-2.jpg" data-group="weiss" data-title="Weißer Raum" data-text="{e(WEISSER_RAUM)}" aria-label="Weißer Raum groß ansehen">{img("img/weisser-raum-wassersaeulen-2.jpg", "Weißer Raum mit leuchtenden Wassersäulen", sizes="(max-width: 700px) 160px, (max-width: 900px) 45vw, 360px")}<span class="lp-lupe" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg></span></a><div class="lp-in"><h3>Weißer Raum</h3><p>Wasserbett, Lichtwasserfall und Wassersäulen: ein Ort für Ruhe und Traumreisen.</p></div></article>
      <article class="lp-karte reveal"><a class="lp-bf lp-gross" href="img/p2160054.jpg" data-full="img/p2160054.jpg" data-group="kueche" data-title="Hauseigene Küche" data-text="Zwei Köchinnen kochen täglich frisch und mit regionalen Zutaten." aria-label="Hauseigene Küche groß ansehen">{img("img/p2160054.jpg", "Hauseigene Küche", sizes="(max-width: 700px) 160px, (max-width: 900px) 45vw, 360px")}<span class="lp-lupe" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M11 8v6M8 11h6"/></svg></span></a><div class="lp-in"><h3>Hauseigene Küche</h3><p>Zwei Köchinnen kochen täglich frisch und mit regionalen Zutaten.</p></div></article>
    </div>
    <div class="lb-mehr" aria-hidden="true">
      <a href="img/weisser-raum-wassersaeulen.jpg" data-full="img/weisser-raum-wassersaeulen.jpg" data-group="weiss" data-title="Weißer Raum" data-text="Die Wassersäulen vor den Spiegeln" tabindex="-1"></a>
      <a href="img/weisser-raum-sitzlandschaft.jpg" data-full="img/weisser-raum-sitzlandschaft.jpg" data-group="weiss" data-title="Weißer Raum" data-text="Die Sofalandschaft zum Ausruhen" tabindex="-1"></a>
      <a href="img/weisser-raum-sitzlandschaft-2.jpg" data-full="img/weisser-raum-sitzlandschaft-2.jpg" data-group="weiss" data-title="Weißer Raum" data-text="Farbreflexe der Wassersäulen" tabindex="-1"></a>
      <a href="img/weisser-raum-lichtvorhang.jpg" data-full="img/weisser-raum-lichtvorhang.jpg" data-group="weiss" data-title="Weißer Raum" data-text="Der Lichtwasserfall" tabindex="-1"></a>
      <a href="img/haus-panorama.jpg" data-full="img/haus-panorama.jpg" data-group="aussen" data-title="Unser Haus mit Garten" data-text="Garten mit Rutsche und Treppe" tabindex="-1"></a>
      <a href="img/sandkasten-wasserstelle.jpg" data-full="img/sandkasten-wasserstelle.jpg" data-group="aussen" data-title="Unser Außenbereich" data-text="Der große, teils überdachte Sandkasten mit Wasserstelle" tabindex="-1"></a>
    </div>
  </div>
</section>

<section class="lp-ab lp-papier">
  <div class="container lp-gruss reveal" id="gruss">
    {img("img/petra-lachnit.png", "Petra Lachnit, Einrichtungsleitung", extra=' srcset="img/petra-lachnit.webp 407w" sizes="200px"')}
    <div class="lp-gruss-txt"><h2 class="lp-h3">Schön, dass Sie da sind</h2><div class="zk-gruppe zk-gruss">{zk_karte("Wir achten auf die Stärken jedes Kindes.", "Stärken", "")}</div>
      <p class="lp-lead">Ich freue mich sehr, dass Sie sich für unsere Kita interessieren. Wir wollen Ihnen eine gute erste Orientierung geben und weiterhelfen, wenn Sie nach einer passenden Kita suchen.</p>
      <details class="read-more lp-gruss-mehr"><summary><span>Den ganzen Gruß lesen</span></summary>
        <p class="lp-lead-handy">Ich freue mich sehr, dass Sie sich für unsere Kita interessieren. Wir wollen Ihnen eine gute erste Orientierung geben und weiterhelfen, wenn Sie nach einer passenden Kita suchen.</p>
        <p>Herzlich willkommen auf den Seiten des Kath. Kinder- und Jugendhortes Grombühl. Sicher fällt Ihnen gleich auf, dass wir eine vielfältige und große Kita sind, mit einem breit gefächerten Altersspektrum, das sich an Kinder von 11 Monaten bis hin zu 16 Jahren richtet. Vielfalt und Individualität sind uns wichtig und das praktizieren wir hier täglich in unserer Pädagogik.</p>
        <p>Wir achten auf die Stärken jedes Kindes und wollen allen Kindern – ob Krippen-, Kindergarten- oder Hortkindern – vielfältige Möglichkeiten bieten, diese Stärken in sich zu entdecken und immer weiter zu entwickeln. Dazu braucht es vielfältige Angebote, Projekte und ein ausgewogenes Maß an Begleitung und Freiheit. Daran arbeiten wir täglich!</p>
        <p>Gerne informieren wir Sie, wenn Sie mehr wissen möchten. Wir freuen uns auf Sie und Ihr Kind.</p>
      </details>
      <p class="lp-name"><strong class="sig-name">Petra Lachnit<svg class="sig-swash" viewBox="0 0 220 28" aria-hidden="true"><path pathLength="1" d="M4 20 C40 8 70 26 104 16 S168 4 216 12"/></svg></strong></p><p class="lp-rolle">Einrichtungsleitung</p></div>
  </div>
</section>
{STIMMEN}
<section class="lp-ab" id="fragen">
  <div class="container">
    <div class="lp-kopf reveal"><h2 class="lp-h2">Häufige Fragen</h2></div>
    <div class="faq lp-fragen">
      <details class="reveal"><summary>Muss unsere Familie katholisch sein?<span class="lp-pl" aria-hidden="true"></span></summary><div><p>Nein. Wir sind eine katholische Einrichtung und feiern die Feste des Kirchenjahres, sind aber weltoffen für alle Religionen und Kulturen.</p></div></details>
      <details class="reveal"><summary>Wie lange dauert die Eingewöhnung?<span class="lp-pl" aria-hidden="true"></span></summary><div><p>In der Kinderkrippe etwa vier Wochen, gemeinsam mit Ihnen geplant. Im Kindergarten verläuft sie für jedes Kind unterschiedlich.</p></div></details>
      <details class="reveal"><summary>Sind die Schließtage in allen Bereichen gleich?<span class="lp-pl" aria-hidden="true"></span></summary><div><p>Ja. In allen Bereichen haben wir an höchstens 30 gleichen Tagen im Jahr geschlossen.</p></div></details>
      <details class="reveal"><summary>Müssen wir Windeln mitbringen?<span class="lp-pl" aria-hidden="true"></span></summary><div><p>In der Kinderkrippe ja: Windeln, Feuchttücher und ggf. Wundschutzcreme, damit jedes Kind mit seinen eigenen Produkten gewickelt wird.</p></div></details>
      <details class="reveal"><summary>Muss mein Kind für den Kindergarten sauber sein?<span class="lp-pl" aria-hidden="true"></span></summary><div><p>Nein. Braucht Ihr Kind noch eine Windel, unterstützen wir es auf dem Weg zum Sauberwerden.</p></div></details>
      <details class="reveal"><summary>Wer kocht das Mittagessen?<span class="lp-pl" aria-hidden="true"></span></summary><div><p>Unsere hauseigene Küche. Zwei Köchinnen kochen jeden Tag frisch.</p></div></details>
    </div>
    <p class="lp-mehrfragen reveal">Ihre Frage ist nicht dabei? <a class="lp-link lp-weiter" href="kontakt.html#frag">Fragen Sie einfach unser Fragefeld {icon("right", 18)}</a></p>
  </div>
</section>

<section class="lp-ab lp-rosehell">
  {k_wimpel("k-wimpel-ko")}
  <div class="container lp-schluss reveal">
    <h2 class="lp-h2">Lernen Sie uns kennen</h2>
    <p class="lp-lead">Sie haben Fragen zu Krippe, Kindergarten oder Hort? Schreiben Sie uns oder rufen Sie an.</p>
    <div class="lp-aktion"><a class="lp-btn" href="kontakt.html#nachricht">{icon("mail", 20)} Nachricht schreiben</a><a class="lp-btn lp-btn-tel" href="tel:+4993127898920">{icon("phone", 20)} Anrufen: 0931&nbsp;2789892&nbsp;0</a></div>
    <p class="lp-adresse"><span>{icon("pin", 20)} Lindleinstraße 20, 97080 Würzburg</span><a class="lp-link js-route" href="https://www.google.com/maps/dir/?api=1&amp;destination=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg" target="_blank" rel="noopener noreferrer"><span>Route planen</span> {icon("right", 18)}</a></p>
    {jobs_hinweis()}
  </div>
</section>
'''
def bereich_ld(name, fname, beschreibung, bild):
    return '\n<script type="application/ld+json">' + json.dumps({
        "@context": "https://schema.org", "@type": "ChildCare", "name": f"{name} – {ORG}", "url": SITE + fname,
        "description": beschreibung, "image": SITE + "img/" + bild, "telephone": JSONLD["telephone"],
        "address": JSONLD["address"], "openingHoursSpecification": JSONLD["openingHoursSpecification"],
        "parentOrganization": {"@type": "Organization", "name": ORG, "url": SITE}}, ensure_ascii=False) + '</script>'

JSONLD = {
    "@context": "https://schema.org", "@type": "ChildCare", "name": ORG, "url": SITE,
    "description": "Kinderkrippe, Kindergarten und Kinderhort unter einem Dach in Würzburg-Grombühl.",
    "image": SITE + "img/og-bild.jpg", "logo": SITE + "img/logo.png",
    "telephone": "+49 931 27898920", "email": MAIL,
    "address": {"@type": "PostalAddress", "streetAddress": "Lindleinstraße 20", "postalCode": "97080",
                "addressLocality": "Würzburg", "addressRegion": "Bayern", "addressCountry": "DE"},
    "openingHoursSpecification": [{"@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "06:45", "closes": "18:00"}],
}
page("index.html", "", "Kath. Kinder- und Jugendhort Grombühl e. V. in Würzburg: Kinderkrippe, Kindergarten und Kinderhort unter einem Dach. Weil Qualität zählt!", "index.html", home, theme="start",
     head='\n<script type="application/ld+json">' + json.dumps(JSONLD, ensure_ascii=False) + '</script>')

# =====================================================================
# KINDERKRIPPE
# =====================================================================
krippe_tour = [
    ("img/p2160110.jpg", "Unser Gruppenraum", "unterteilt in verschiedene Bereiche"),
    ("img/bauecke2.jpg", "Unser Gruppenraum", "die Bauecke"),
    ("img/puppenecke.jpg", "Unser Gruppenraum", "die Puppenecke"),
    ("img/puppenecke2.jpg", "Unser Gruppenraum", "die Puppenecke"),
    ("img/puppenecke3.jpg", "Unser Gruppenraum", "die Puppenecke"),
    ("img/vorleseecke.jpg", "Unser Gruppenraum", "die Bücherecke"),
    ("img/esstisch.jpg", "Unser Gruppenraum", "für die gemeinsamen Mahlzeiten"),
    ("img/p2160131.jpg", "Unser Gruppenraum", "die Entspannungsecke"),
    ("img/nebenraum2.jpg", "Unser Nebenraum", "Der Nebenraum ist dem Gruppenraum direkt angegliedert"),
    ("img/nebenraum.jpg", "Unser Nebenraum", "Er wird täglich zum Freispiel genutzt mit wechselndem Spielmaterial (Polsterbausteine, Parkhaus, kleines Bällebad, …) oder auch zur angeleiteten Kleingruppenarbeit."),
    ("img/schlafen.jpg", "Unser Schlafraum", "Ausgestattet mit einem Bett für jedes Kind zum täglichen Mittagsschlaf. Das Zimmer kann durch ein Rollo bzw. einen Vorhang angenehm abgedunkelt werden, um eine gemütliche Schlafatmosphäre zu ermöglichen."),
    ("img/img_6791.jpg", "Unser Wickelraum", "In geschützter Atmosphäre bieten der Wickeltisch, eine auf Kleinkindgröße ausgerichtete, sehr niedrige Kindertoilette sowie Töpfchen und ein Waschbecken angemessene Möglichkeit zur Körperhygiene und -pflege."),
    ("img/weisser-raum-wassersaeulen-2.jpg", "Unser Weißer Raum", WEISSER_RAUM),
    ("img/weisser-raum-wassersaeulen.jpg", "Unser Weißer Raum", "die Wassersäulen vor den Spiegeln"),
    ("img/weisser-raum-sitzlandschaft.jpg", "Unser Weißer Raum", "die Sofalandschaft zum Ausruhen"),
    ("img/weisser-raum-sitzlandschaft-2.jpg", "Unser Weißer Raum", "Farbreflexe der Wassersäulen"),
    ("img/weisser-raum-lichtvorhang.jpg", "Unser Weißer Raum", "der Lichtwasserfall"),
    ("img/turnraum.jpg", "Unser Turnraum", "Die wöchentliche Bewegungseinheit findet im gut ausgestatteten Turnraum statt. In Kleingruppen werden spielerisch Balance, Reaktion und Kraft gefördert."),
    ("img/img_6768.jpg", "Unser Flur", "Der Flurbereich mit den Kindergarderoben wird ebenfalls als Spielbereich angeboten. Hier laden Bobbycars, kleine Räder und mehr zum Fahren ein. Der täglich ausgelegte Teppich ist der Platz von Morgen- und Mittagskreis, zum Singen und Musizieren."),
    ("img/p2160054.jpg", "Unsere hauseigene Küche", "Hier wird täglich frisch gekocht"),
    ("img/sandkasten-wasserstelle.jpg", "Unser Außenbereich", "der große, teils überdachte Sandkasten mit Wasserstelle"),
]
krippe = page_hero("Kinderkrippe", "Herzlich willkommen beim Kath. Kinder- und Jugendhort Grombühl – geborgen ankommen, spielen, entdecken.",
                   "img/p2160110.jpg", "Sonnen- &amp; Sternengruppe",
                   [("ueberblick", "Überblick"), ("raeume", "Räumlichkeiten"), ("rundgang", "Virtueller Rundgang"), ("tagesablauf", "Tagesablauf"), ("auszeichnung", "Das zeichnet uns aus"), ("fragen", "Fragen"), ("anmeldung", "Anmeldung"), ("ferienplan", "Schließtage")],
                   alt="Gruppenraum der Kinderkrippe", kreis=("ab", "11", "Monaten"))
krippe += kurz([
    ("clock", "6:45 – 16:30 Uhr", "geöffnet, Bringzeit bis 9:00 Uhr"),
    ("users", "ab 11 Monaten", "in der Sonnen- und Sternengruppe"),
    ("pot", "Frisch gekocht", "in der hauseigenen Küche"),
    ("phone", "Durchwahlen", "0931&nbsp;2789892&nbsp;14 und …&nbsp;15"),
])
krippe += leitgedanke("Geborgen ankommen, spielen, entdecken.", "Geborgen")
krippe += section("ueberblick", "Auf einen Blick", "Die Kinderkrippe", "", info_cards([
    ("users", "Zielgruppe", "ab 11 Monaten", "<p>Die Kinderkrippe besuchen Kinder ab dem Alter von 11 Monaten bis zum August des Jahres, in dem sie 3 Jahre alt werden.</p>"),
    ("clock", "Öffnungszeiten", "6:45 – 16:30 Uhr", "<p>Bringzeit von 6:45 bis 9:00 Uhr, Abholen ab 14:00 Uhr entsprechend der gebuchten Stunden. Um 16:30 Uhr schließt die Kinderkrippe.</p>"),
    ("pot", "Küche", "frisch &amp; regional", f"<p>{KUECHE}</p>"),
], wisch="Auf einen Blick"))
krippe += section("raeume", "Räumlichkeiten", "Viel Platz für die Kleinsten", "", '''<div class="groups reveal"><span class="muted">Die Kinderkrippe umfasst zwei Gruppen:</span>
<span class="group-chip"><span class="group-ic gi-sonne" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg></span>Sonnengruppe</span>
<span class="group-chip"><span class="group-ic gi-stern" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg></span>Sternengruppe</span></div>''' + rooms([
    ("Gruppenraum", "Unterteilt in verschiedene Bereiche, z. B. Bauecke, Puppenwohnung, Bücherecke und den großen Tisch für die gemeinsamen Mahlzeiten. Die bodentiefen Fenster fluten die Räume mit viel Licht und bieten eine schöne Aussicht in den Garten. Das Spielen auf dem Boden ist durch die Fußbodenheizung besonders einladend.", "img/p2160110.jpg"),
    ("Nebenraum", "Der Nebenraum ist dem Gruppenraum direkt angegliedert. Er wird täglich zum Freispiel genutzt mit wechselndem Spielmaterial (Polsterbausteine, Parkhaus, kleines Bällebad, …) oder auch zur angeleiteten Kleingruppenarbeit.", "img/nebenraum.jpg"),
    ("Schlafraum", "Ausgestattet mit einem Bett für jedes Kind zum täglichen Mittagsschlaf. Das Zimmer kann durch ein Rollo bzw. einen Vorhang angenehm abgedunkelt werden, um eine gemütliche Schlafatmosphäre zu ermöglichen.", "img/schlafen.jpg"),
    ("Flur", "Der Flurbereich mit den Kindergarderoben wird ebenfalls als Spielbereich angeboten. Hier laden Bobbycars, kleine Räder und mehr zum Fahren ein. Der täglich ausgelegte Teppich ist der Platz von Morgen- und Mittagskreis, zum Singen und Musizieren.", "img/img_6768.jpg"),
    ("Wickelraum", "In geschützter Atmosphäre bieten der Wickeltisch, eine auf Kleinkindgröße ausgerichtete, sehr niedrige Kindertoilette sowie Töpfchen und ein Waschbecken angemessene Möglichkeit zur Körperhygiene und -pflege.", "img/img_6791.jpg"),
    ("Turnraum", "Die wöchentliche Bewegungseinheit findet im gut ausgestatteten Turnraum statt. In Kleingruppen werden spielerisch Balance, Reaktion und Kraft gefördert.", "img/turnraum.jpg"),
    ("Weißer Raum", WEISSER_RAUM, "img/weisser-raum-wassersaeulen-2.jpg", "Weißer Raum mit leuchtenden Wassersäulen, Spiegeln und weißen Sitzpolstern"),
    ("Eingangsbereich", "Der Eingangsbereich bietet tagsüber Möglichkeit zum Abstellen des Kinderwagens.", None),
    ("Außenbereich", "Die Kinderkrippe hat direkt vor dem Eingang einen eigenen Außenspielbereich mit Sandkasten, Nestschaukel, Tipi, Terrasse und Rasenfläche. Am Vormittag nutzt die Kinderkrippe gerne auch die restliche, sehr weitläufige Spielfläche mit dem großen, teils überdachten Sandkasten, der Ruheinsel und dem Fußballhof.", "img/garten.jpg", "Außenbereich mit Liegebank, großem Sitzkissen und Luftballons vor dem Haus"),
]), cls="alt")
krippe += section("rundgang", "Virtueller Rundgang", "Möchten Sie mehr von der Kinderkrippe sehen?",
                  "Herzlich willkommen bei unserem virtuellen Rundgang. Klicken Sie auf ein Bild, um es groß anzusehen.", tour("krippe", krippe_tour))
krippe += section("tagesablauf", "", "Der Tagesablauf der Kinderkrippe", "", tag_kurz(timeline([
    ("6:45 – 9:00 Uhr", "Bringzeit, die Kinder kommen in der Kita an."),
    ("9:00 Uhr", "Freispiel"),
    ("9:30 – 10:00 Uhr", "Gemeinsames Frühstück – zubereitet durch die hauseigene Küche"),
    ("10:00 – 11:15 Uhr", "Morgenkreis, Singen, Fingerspiele, Geburtstagsfeiern, Zeit für gezielte Angebote, z. B. Turnen, kreative Angebote, musikalische Erziehung …"),
    ("10:45 Uhr", "Feste, routinemäßige Wickelzeit – selbstverständlich zu jeder Zeit bei Bedarf"),
    ("11:15 Uhr", "Gemeinsames Mittagessen – zubereitet durch die hauseigene Küche"),
    ("11:50 Uhr", "Körperpflege nach dem Essen; Hände und Mund abwaschen"),
    ("12:00 Uhr", "Mittagsschlaf, die Kinder dürfen schlafen, solange sie möchten, anschließend routinemäßige Wickelzeit"),
    ("ab 14:00 Uhr", "Abholen möglich, entsprechend der gebuchten Stunden"),
    ("14:30 Uhr", "Gemeinsamer Nachmittagssnack, i. d. R. Obst"),
    ("ab 15:00 Uhr", "Freispiel am Nachmittag mit gruppenübergreifendem Spielen – meist im Freien"),
    ("16:30 Uhr", "Die Kinderkrippe schließt"),
])), cls="alt")
krippe += section("auszeichnung", "", "Was unsere Krippe besonders macht", "", features([
    "Einfühlsame, mit den Eltern gemeinsam geplante Eingewöhnungszeit des Kindes. Dauer der vollständigen Eingewöhnung etwa vier Wochen",
    "Behutsame Begleitung der Kinder in Pflegesituationen, bei Mahlzeiten, Ruhen und Schlafen",
    "Portfolio als Instrument der Dokumentation über den Entwicklungsverlauf des Kindes",
    "Hohe Fachkraftquote",
    "Mit Krippe, Kindergarten und Hort unter einem Dach können wir Kindern und ihren Familien ein einheitliches Konzept und einen nahtlosen Übergang gewährleisten",
    "Sehr großes Außengelände mit altem Baumbestand, trotz Stadtlage",
    "30 Schließtage im Jahr",
    "Hauseigene Küche mit zwei Köchinnen, die täglich abwechslungsreiches und saisonales Essen frisch zubereiten",
    "Das Waschen von Bettwäsche wird von der Kita übernommen",
], [("Begleitung &amp; Team", [0, 1, 2, 3]), ("Haus &amp; Garten", [4, 5]), ("Alltag", [7, 6, 8])]).replace('<div class="feature-groups">', '<div class="feature-groups wisch" data-wisch="Was uns besonders macht">', 1))
krippe += section("fragen", "", "Häufige Fragen zur Kinderkrippe", "", faq([
    ("Müssen wir Windeln usw. für unser Kind mitbringen?", "Ja, jede Familie bringt fürs eigene Kind Windeln, Feuchttücher und ggf. Wundschutzcreme etc. mit, damit jedes Kind mit seinen eigenen Produkten gewickelt werden kann. Bei Bedarf bekommen Sie beim Abholen einen Notizzettel mit der Bitte, neue Produkte mitzubringen, mit nach Hause."),
    ("Gibt es die Möglichkeit für mein Kind zum Schlafen?", "Der Tagesablauf ist speziell auf die Bedürfnisse von Kleinstkindern abgestimmt und sieht somit täglich eine Ruhezeit nach dem Mittagessen vor. In heimeliger Atmosphäre werden die Kinder in ihr Bett gelegt und zum Einschlafen begleitet."),
    ("Ist die Zugehörigkeit zur katholischen Kirche notwendig?", "Wir sind eine katholische Einrichtung, feiern die Feste des christlichen Kirchenjahres, sind aber weltoffen für alle Religionen und Kulturen."),
    ("Gibt es eine Eingewöhnungszeit?", "Einfühlsame, mit den Eltern gemeinsam geplante Eingewöhnungszeit des Kindes. Dauer der vollständigen Eingewöhnung etwa vier Wochen."),
]), cls="alt")
krippe += abc_section("KrippenABC", "KrippenABC herunterladen", "downloads/KrippenABC.pdf")
def auch_bei_uns(eigene, wisch=False):
    karten = re.findall(r'<a class="lp-karte lp-karte-link reveal" href="([a-z]+\.html)">.*?</a></div></a>', home, re.S)
    bloecke = [m.group(0) for m in re.finditer(r'<a class="lp-karte lp-karte-link reveal" href="[a-z]+\.html">.*?<span class="lp-link">[^<]*</span></div></a>', home, re.S)]
    andere = [b.replace('sizes="(max-width: 700px) 120px, (max-width: 900px) 88vw, 360px"', 'sizes="(max-width: 900px) 88vw, 560px"') for b in bloecke if f'href="{eigene}"' not in b]
    assert len(andere) == 2, len(andere)
    return section("auch", "", "Auch bei uns im Haus", "Geschwister oder der nächste Schritt: Die anderen Bereiche sind gleich nebenan.",
                   ('<div class="lp-karten auch-karten wisch" data-wisch="Auch bei uns im Haus">' if wisch else '<div class="lp-karten auch-karten">') + "".join(andere) + "</div>", cls="alt")
krippe += anmeldung_section("Kinderkrippe")
krippe += auch_bei_uns("kinderkrippe.html", wisch=True)
krippe += ferienplan_section(cls="", kurz=True, kicker="")
page("kinderkrippe.html", "Kinderkrippe", "Kinderkrippe im Kath. Kinder- und Jugendhort Grombühl, Würzburg: Sonnen- und Sternengruppe für Kinder ab 11 Monaten – mit virtuellem Rundgang, Tagesablauf und FAQ.", "kinderkrippe.html", krippe, "theme-krippe", og="og-krippe.jpg", head=bereich_ld("Kinderkrippe", "kinderkrippe.html", "Kinderkrippe im Kath. Kinder- und Jugendhort Grombühl, Würzburg: Sonnen- und Sternengruppe für Kinder ab 11 Monaten – mit virtuellem Rundgang, Tagesablauf und FAQ.", "og-krippe.jpg"))

# =====================================================================
# KINDERGARTEN
# =====================================================================
kiga_tour = [
    ("img/blick-vom-nebenraum-in-den-gruppenraum.jpg", "Unser Gruppenraum", "unterteilt in verschiedene Bereiche"),
    ("img/blick-vom-fenster-in-den-raum.jpg", "Unser Gruppenraum", "Frühstücks- und Esstische"),
    ("img/p2170270.jpg", "Unser Gruppenraum", "die Bauecke"),
    ("img/p2170268.jpg", "Unser Gruppenraum", "die Bauecke"),
    ("img/p2160168.jpg", "Unser Gruppenraum", "die Puppenecke"),
    ("img/p2160167.jpg", "Unser Gruppenraum", "die Puppenecke"),
    ("img/blick-aus-der-puppenecke.jpg", "Unser Gruppenraum", "Blick aus der Puppenecke"),
    ("img/lesecke.jpg", "Unser Gruppenraum", "die Leseecke"),
    ("img/maltisch.jpg", "Unser Gruppenraum", "der Kreativtisch"),
    ("img/p2160149.jpg", "Unser Zimmer Kunterbunt", "Im Zimmer Kunterbunt findet für alle Mittelkinder (4- bis 5-Jährige) einmal wöchentlich am Vormittag eine Kleingruppenarbeit statt. Die Kinder starten mit dem Morgenkreis und einem gemeinsamen Frühstück."),
    ("img/p2160152.jpg", "Unser Zimmer Kunterbunt", "Hier werden verschiedene Beschäftigungen passend zur Jahreszeit oder zum Projektthema angeboten. Dies sind beispielsweise kreative Angebote, Bilderbuchbetrachtungen, Fingerspiele oder das Singen von Liedern."),
    ("img/weisser-raum-wassersaeulen-2.jpg", "Unser Weißer Raum", WEISSER_RAUM),
    ("img/weisser-raum-wassersaeulen.jpg", "Unser Weißer Raum", "die Wassersäulen vor den Spiegeln"),
    ("img/weisser-raum-sitzlandschaft.jpg", "Unser Weißer Raum", "die Sofalandschaft zum Ausruhen"),
    ("img/weisser-raum-sitzlandschaft-2.jpg", "Unser Weißer Raum", "Farbreflexe der Wassersäulen"),
    ("img/weisser-raum-lichtvorhang.jpg", "Unser Weißer Raum", "der Lichtwasserfall"),
    ("img/turnraum.jpg", "Unser Turnraum", "Der große, hohe Raum bietet den Kindern die Möglichkeit zum Toben und Rennen. Hier finden Bewegungsangebote und -spiele zu speziellen Wünschen und Themen der Kinder statt."),
    ("img/p2170222.jpg", "Unser Flur", "Unser großer Spielbereich im Flur"),
    ("img/p2170225.jpg", "Unser Flur", "mit wechselnden Spielmaterialien"),
    ("img/kiga-spielbereich.jpg", "Unser Kindergarten", "Spielbereich mit Bauteppich, Sofa und Maltisch"),
    ("img/p2160054.jpg", "Unsere hauseigene Küche", "Hier wird täglich frisch gekocht."),
    ("img/sandkasten-wasserstelle.jpg", "Unser Außenbereich", "der große, teils überdachte Sandkasten mit Wasserstelle"),
]
kiga = page_hero("Kindergarten", "Spielen, forschen, Freunde finden – in großen, hellen Räumen und einem riesigen Garten mitten in der Stadt.",
                 "img/blick-vom-fenster-in-den-raum.jpg", "Bären-, Bienen- &amp; Spatzengruppe",
                 [("ueberblick", "Überblick"), ("raeume", "Räumlichkeiten"), ("rundgang", "Virtueller Rundgang"), ("tagesablauf", "Tagesablauf"), ("auszeichnung", "Das zeichnet uns aus"), ("fragen", "Fragen"), ("anmeldung", "Anmeldung"), ("ferienplan", "Schließtage")],
                 alt="Gruppenraum im Kindergarten", kreis=("ab", "3", "Jahren"))
kiga += kurz([
    ("clock", "6:45 – 16:30 Uhr", "geöffnet, Bringzeit bis 9:00 Uhr"),
    ("users", "3 Jahre bis zur Einschulung", "in der Bären-, Bienen- und Spatzengruppe"),
    ("book", "Projektarbeit, Englisch", "und Vorkurs Deutsch"),
    ("phone", "Durchwahlen", "0931&nbsp;2789892&nbsp;11, …&nbsp;12 und …&nbsp;13"),
])
kiga += leitgedanke("Spielen, forschen, Freunde finden.", "Freunde")
kiga += section("ueberblick", "Auf einen Blick", "Der Kindergarten", "", info_cards([
    ("users", "Zielgruppe", "3 Jahre bis Einschulung", "<p>Den Kindergarten besuchen Kinder im Alter von 3 Jahren bis zur Einschulung.</p>"),
    ("clock", "Öffnungszeiten", "6:45 – 16:30 Uhr", "<p>Der Kindergarten öffnet um 6:45 Uhr. Bis 8:00 Uhr wird die gruppenübergreifende Frühbetreuung angeboten. Um 16:30 Uhr schließt der Kindergarten. Es kann nach Bedarf der Spätdienst im Hort bis 18:00 Uhr dazugebucht werden.</p>"),
    ("pot", "Küche", "frisch &amp; regional", f"<p>{KUECHE}</p>"),
], wisch="Auf einen Blick"))
kiga += section("raeume", "", "Große, helle Räume zum Spielen und Lernen", "", '''<div class="groups reveal"><span class="muted">Es gibt drei Kindergartengruppen:</span>
<span class="group-chip"><span class="group-ic gi-baer" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="6.5" r="2.5"/><circle cx="12" cy="13.5" r="7"/><path d="M10.2 15.8c1 .8 2.6.8 3.6 0M9.5 12h.01M14.5 12h.01"/></svg></span>Bärengruppe</span>
<span class="group-chip"><span class="group-ic gi-biene" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="14.5" rx="5" ry="6"/><path d="M7.4 12.5h9.2M7.4 16.5h9.2M10.5 8.8 9 6M13.5 8.8 15 6"/><path d="M7.6 11.2C5 10.3 3.6 8 4.6 6.6S8 6.8 9 9M16.4 11.2c2.6-.9 4-3.2 3-4.6S16 6.8 15 9"/></svg></span>Bienengruppe</span>
<span class="group-chip"><span class="group-ic gi-spatz" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 7h.01M3.5 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.3-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.8V21M7 18a6 6 0 0 0 3.8-10.6"/></svg></span>Spatzengruppe</span></div>''' + rooms([
    ("Gruppenraum", "In unseren großen, hellen Gruppenräumen befinden sich jeweils eine Leseecke, eine Bauecke, eine Puppen- und Rollenspielecke, ein Kreativtisch, ein Frühstücks- und Esstisch für das warme, frisch zubereitete Mittagessen sowie Spieltische für Brettspiele und Puzzle. Zu jeder Gruppe gehört ein Nebenraum, dort finden altersspezifische Angebote in Kleingruppen statt. Außerdem hat jede Gruppe einen großen Spielbereich im Flur mit wechselnden Spielmaterialien.", "img/blick-vom-fenster-in-den-raum.jpg"),
    ("Turnraum", "Der große, hohe Raum bietet den Kindern die Möglichkeit zum Toben und Rennen. Hier finden Bewegungsangebote und -spiele zu speziellen Wünschen und Themen der Kinder statt.", "img/turnraum.jpg"),
    ("Weißer Raum", WEISSER_RAUM, "img/weisser-raum-wassersaeulen-2.jpg", "Weißer Raum mit leuchtenden Wassersäulen, Spiegeln und weißen Sitzpolstern"),
    ("Zimmer Kunterbunt", "Im Zimmer Kunterbunt findet für alle Mittelkinder (4- bis 5-Jährige) einmal wöchentlich am Vormittag eine Kleingruppenarbeit statt. Die Kinder starten mit dem Morgenkreis und einem gemeinsamen Frühstück. Hier werden verschiedene Beschäftigungen passend zur Jahreszeit oder zum Projektthema angeboten. Dies sind beispielsweise kreative Angebote, Bilderbuchbetrachtungen, Fingerspiele oder das Singen von Liedern.", "img/p2160149.jpg"),
    ("Außenbereich", "Am Schiff, im Tipi, im Sandkasten und auf dem Fußballhof kann sich das Kind täglich an der frischen Luft bewegen. Für den Sandkasten gibt es Spielsachen, die dem Kind täglich zur Verfügung gestellt werden, und es hat die Möglichkeit, mit dem Laufrad, Fahrrad oder anderen Fahrzeugen zu fahren. Das sehr große Außengelände mit altem Baumbestand nutzen alle Bereiche des Hauses.", "img/garten.jpg", "Außenbereich mit Liegebank, großem Sitzkissen und Luftballons vor dem Haus"),
]), cls="alt")
kiga += section("rundgang", "Virtueller Rundgang", "Möchten Sie mehr von unserem Kindergarten sehen?",
                "Herzlich willkommen bei unserem virtuellen Rundgang. Klicken Sie auf ein Bild, um es groß anzusehen.", tour("kiga", kiga_tour))
kiga += section("tagesablauf", "", "Der Tagesablauf des Kindergartens", "", tag_kurz(timeline([
    ("6:45 – 8:00 Uhr", "Gruppenübergreifende Frühbetreuung in wechselnden Gruppen"),
    ("8:00 – 9:00 Uhr", "Bringzeit, Ankommen in der eigenen Gruppe, Freispiel, begleitendes Frühstück; jedes Kind darf entscheiden, wann es in dieser Zeit frühstücken möchte"),
    ("9:00 Uhr", "Bringzeit Ende"),
    ("10:00 – 11:00 Uhr", "Gezielte Angebote, je nach Wochentag: Gruppenzusammensetzung in altersspezifischen Kleingruppen, Turnen, Spaziergang, Englisch, Geburtstagsfeiern, Feste feiern"),
    ("11:00 – 11:30 Uhr", "Morgenkreis, themenbezogener Kreis"),
    ("11:30 Uhr", "Freispielzeit im Garten"),
    ("12:00 Uhr", "Erste Abholzeit möglich, je nach gebuchten Stunden"),
    ("12:30 Uhr", "Warmes Mittagessen von unserer hauseigenen Küche"),
    ("13:00 – 13:30 Uhr", "Entspannung, Kreisspiele, Geschichten vorlesen"),
    ("13:30 – 15:30 Uhr", "Freispielzeit im Garten oder im Gruppenraum"),
    ("15:30 Uhr", "Brotzeit"),
    ("16:00 – 16:30 Uhr", "Freispiel, Abholzeit"),
    ("16:30 – 18:00 Uhr", "Spätdienst – gruppenübergreifende Betreuung von Hort und Kindergarten"),
])), cls="alt")
kiga += section("auszeichnung", "", "Was unseren Kindergarten besonders macht", "", features([
    "Mit langen Öffnungszeiten entlasten wir vor allem berufstätige Eltern, auch in den Ferien",
    "Nur max. 30 Schließtage im Jahr",
    "Hohe Fachkraftquote",
    "Mit Krippe, Kindergarten und Hort unter einem Dach können wir Kindern und Familien ein einheitliches Konzept und einen nahtlosen Wechsel gewährleisten",
    "Enge Zusammenarbeit mit der Grundschule, um den Kindern den Übergang in die Schule so angenehm wie möglich zu gestalten",
    "Hauseigene Küche, in der täglich von zwei Köchinnen mit regionalen Zutaten frisch gekocht wird",
    "Weißer Raum zum Entspannen",
    "Sehr großes Außengelände mit verschiedenen Spielmöglichkeiten, trotz Stadtlage",
    "Großzügige Räume zum Spielen und Lernen",
    "Kurze Wege in die Natur für Spaziergänge und Spielplatzbesuche",
    "Büchereibesuche, Exkursionen (Feuerwehrbesuch, Bäckereibesuch), Jahresausflug",
    "Übernachtung im Kindergarten für die Kinder, die in die Schule kommen",
    "Ab dem Vorschulalter arbeiten wir mit dem Würzburger Trainingsprogramm „Hören, Lauschen, Lernen“",
], [("Betreuung &amp; Team", [0, 1, 2, 3, 4]), ("Haus &amp; Küche", [5, 6, 7, 8]), ("Erleben &amp; Lernen", [9, 10, 11, 12])]).replace('<div class="feature-groups">', '<div class="feature-groups wisch" data-wisch="Was uns besonders macht">', 1) + '''<h3 class="sub-head">Besondere Vorzüge unserer Einrichtung</h3>
<div class="pill-list wisch" data-wisch="Besondere Vorzüge">
  <div class="reveal"><h3>Projektarbeit</h3><p>Wir arbeiten im Kindergarten projektbezogen. Das Thema orientiert sich an den Interessen der Kinder, es wird von ihnen ausgewählt und abgestimmt. Die Projektarbeit bietet eine kindgerechte Form des Lernens: Die Kinder können eigene Ideen einbringen und gestalten den Lernprozess mit.</p></div>
  <div class="reveal"><h3>Englisch</h3><p>Hier lernen die Kinder spielerisch die Farben, die Körperteile des Menschen, verschiedene Tiere und singen englische Lieder. Ziel ist es, den Kindern eine Grundlage und einen vertrauten Umgang mit der englischen Sprache zu vermitteln.</p></div>
  <div class="reveal"><h3>Vorkurs Deutsch</h3><p>Der Vorkurs Deutsch ist für Vorschulkinder, die im sprachlichen Bereich eine zusätzliche schulvorbereitende Förderung benötigen. Die Förderung bezieht sich auf die Grammatik, das Sprachverständnis und die Erweiterung des Wortschatzes.</p></div>
</div>''')
kiga += section("fragen", "", "Häufige Fragen zum Kindergarten", "", faq([
    ("Arbeitet der Kindergarten nach dem offenen Konzept?", "Wir haben feste Gruppen mit festen Bezugspersonen. Bei verschiedenen Aktionen und Aktivitäten arbeiten wir gruppenübergreifend."),
    ("Muss mein Kind für den Kindergarten sauber sein?", "Falls Ihr Kind noch eine Windel benötigt, unterstützen wir es auf dem Weg zum Sauberwerden."),
    ("Wie verläuft die Eingewöhnung im Kindergarten?", "Die Eingewöhnungsphase verläuft für jedes Kind unterschiedlich. Das pädagogische Personal geht auf jedes Kind bedürfnisorientiert ein, um diese Phase in Absprache mit den Eltern bestmöglich zu gestalten. Bitte nehmen Sie sich am Anfang Zeit, Ihr Kind gemeinsam mit dem Fachpersonal in den Kindergartenalltag einzugewöhnen."),
    ("Inwieweit muss ich für die Verpflegung meines Kindes sorgen?", "Das warme Mittagessen wird von unserer hauseigenen Küche zubereitet. Für das Frühstück und den Nachmittagssnack, je nach Buchungszeit, richten Sie für Ihr Kind eine Brotzeit und eine Trinkflasche mit Wasser im Mehrwegbehälter."),
    ("Ist die Zugehörigkeit zur katholischen Kirche notwendig?", "Nein. Wir sind eine katholische Einrichtung, feiern die Feste des christlichen Kirchenjahres, beten vor dem Mittagessen, sind aber weltoffen für alle Religionen und Kulturen."),
    ("Sind die Schließtage in allen Abteilungen des Kinder- und Jugendhorts Grombühl gleich?", "Ja, wir haben in allen Abteilungen des Hauses an maximal 30 gleichen Tagen geschlossen."),
]), cls="alt")
kiga += abc_section("KindergartenABC", "KindergartenABC herunterladen", "downloads/KindergartenABC.pdf")
kiga += anmeldung_section("Kindergarten")
kiga += auch_bei_uns("kindergarten.html", wisch=True)
kiga += ferienplan_section(cls="", kurz=True, kicker="")
page("kindergarten.html", "Kindergarten", "Kindergarten im Kath. Kinder- und Jugendhort Grombühl, Würzburg: Bären-, Bienen- und Spatzengruppe für Kinder von 3 Jahren bis zur Einschulung.", "kindergarten.html", kiga, "theme-kiga", og="og-kindergarten.jpg", head=bereich_ld("Kindergarten", "kindergarten.html", "Kindergarten im Kath. Kinder- und Jugendhort Grombühl, Würzburg: Bären-, Bienen- und Spatzengruppe für Kinder von 3 Jahren bis zur Einschulung.", "og-kindergarten.jpg"))

# =====================================================================
# KINDERHORT
# =====================================================================
hort_tour = [
    ("img/kreatviraum-5-1.jpg", "Blick aus der Bauecke", "in den Kreativraum"),
    ("img/kreatviraum-4.jpg", "Unser Kreativraum", "Freizeitbereich der Hortkinder"),
    ("img/img_4956.jpg", "Piratenausguck", "im Kreativraum"),
    ("img/krativraum-2-1.jpg", "Unser Kreativraum", "Blick über den ganzen Raum"),
    ("img/bauecke-2.jpg", "Unser Kreativraum", "die Bauecke"),
    ("img/baueckenstadion.jpg", "Unser Kreativraum", "ein Bauwerk unserer Kinder"),
    ("img/img_1378.jpg", "Unser Kreativraum", "ein Werk unserer Kinder"),
    ("img/baellebad.jpg", "Unser Kreativraum", "das Bällebad"),
    ("img/img_1222.jpg", "Unsere Hausaufgabenräume", "Nach Alter und Klassenstufen getrennt fertigt jedes Kind hier eigenständig seine Hausaufgaben an"),
    ("img/img_1225.jpg", "Unsere Hausaufgabenräume", "Jedes Kind erhält die Hilfe und Unterstützung, die es für seine Aufgaben benötigt"),
    ("img/p2160027.jpg", "Unsere Hausaufgabenräume", "Hier werden die Hausaufgaben jedes Kindes von den Erziehern korrigiert und auf Vollständigkeit überprüft"),
    ("img/hausaufgaben1.jpg", "Unsere Hausaufgabenräume", "Hier werden die Hausaufgaben jedes Kindes von den Erziehern korrigiert und auf Vollständigkeit überprüft"),
    ("img/chilloutarea.jpg", "Unsere Chillout-Ecke", "Bereich der ganz Großen: Kinder ab der 6. Klasse haben hier einen eigenen gemütlichen Bereich zum Chillen."),
    ("img/turnraum.jpg", "Unser Turnraum", "Hier spielen, turnen und toben die Kinder. Sie können diesen Raum bei gezielten Angeboten und in ihrer Freizeit nutzen."),
    ("img/weisser-raum-wassersaeulen-2.jpg", "Unser Weißer Raum", WEISSER_RAUM),
    ("img/weisser-raum-wassersaeulen.jpg", "Unser Weißer Raum", "die Wassersäulen vor den Spiegeln"),
    ("img/weisser-raum-sitzlandschaft.jpg", "Unser Weißer Raum", "die Sofalandschaft zum Ausruhen"),
    ("img/weisser-raum-sitzlandschaft-2.jpg", "Unser Weißer Raum", "Farbreflexe der Wassersäulen"),
    ("img/weisser-raum-lichtvorhang.jpg", "Unser Weißer Raum", "der Lichtwasserfall"),
    ("img/img_1288.jpg", "Unser Spielflur", "Hier hat jedes Kind seinen eigenen Spind für Büchertasche und persönliches Eigentum."),
    ("img/spielflur-bibliothek.jpg", "Unser Spielflur", "die Bibliothek mit Büchern für jedes Lesealter"),
    ("img/p2160035.jpg", "Unser Spielflur", "Im Spielflur gibt es eine Bibliothek mit Büchern für jedes Lesealter"),
    ("img/p2160042.jpg", "Unser Spielflur", "der Tischkicker"),
    ("img/img_1251.jpg", "Unser Bistro", "Im Bistro nehmen die Kinder täglich nach der Schule in entspannter Atmosphäre gemeinsam mit ihren Freunden ein leckeres, frisch gekochtes Mittagessen ein"),
    ("img/p2160052.jpg", "Unser Bistro", "Das Mittagessen wird in unserer hauseigenen Küche frisch zubereitet"),
    ("img/werkraum.jpg", "Unser Werkraum", "Hier können die Kinder erste handwerkliche Erfahrungen sammeln"),
    ("img/p2160054.jpg", "Unsere hauseigene Küche", "Hier wird täglich frisch gekocht"),
    ("img/sandkasten-wasserstelle.jpg", "Unser Außenbereich", "der große, teils überdachte Sandkasten mit Wasserstelle"),
    ("img/img_2423.jpg", "Unser Kreativraum", "Ein Werk unserer Kinder"),
    ("img/img_8912.jpg", "Ein Kunstwerk unserer Kinder", "Gestaltet im Kinderhort"),
    ("img/hort-basteln.jpg", "Gebastelt im Kinderhort", "Weihnachtliche Bastelarbeiten aus der Angebotszeit"),
]

def paed_item(titel, html):
    return f'<details class="lotse-item paed-item" name="paed"><summary>{titel}</summary><div>{html}</div></details>'

def liste(punkte, nummeriert=False):
    tag = "ol" if nummeriert else "ul"
    return f'<{tag} class="paed-liste">' + "".join(f"<li>{p}</li>" for p in punkte) + f"</{tag}>"

LERNBEREICHE = ["Ethik und Religion", "Sprache und Literacy", "Mathematik", "Naturwissenschaft und Technik", "Umwelt und Natur", "Medien und IT",
                "Ästhetik und Kunst", "Musik", "Bewegung", "Gesundheit", "Demokratie", "Mitbestimmung und Partizipation"]

PAED_HORT = (
  '<div class="paed-lern reveal"><p class="paed-lern-t">Wir orientieren uns an diesen Lernbereichen:</p><ul class="paed-chips">'
  + "".join(f"<li>{x}</li>" for x in LERNBEREICHE) + '</ul></div>'
  + '<div class="lotse paed reveal">'
  + paed_item("Lernen durch Handeln",
      "<p>Ganzheitliche Bildung bedeutet für uns, dass Lernen über das Handeln geschieht. Nach Pestalozzi ist die Anschauung das Fundament aller Erkenntnis. "
      "Nach diesem Prinzip arbeiten wir: Zu einem Thema veranstalten wir mit den Kindern zum Beispiel eine Exkursion, betrachten ein Bilderbuch, recherchieren im Internet, "
      "befragen Experten, studieren einen Tanz ein oder gestalten eine künstlerische Gemeinschaftsarbeit.</p>"
      "<p>Unsere Angebote richten sich an der Motivation der Kinder aus. Sie sind freiwillig, damit die Kinder wissbegierig teilnehmen, Fragen stellen und das Gelernte auf ihr Leben übertragen.</p>")
  + paed_item("Hausaufgaben",
      "<p>Von Montag bis Donnerstag erledigt jedes Kind seine Hausaufgaben im Hort. Nach Alter, Reife und Klasse sind die Kinder in zwei Hausaufgabengruppen eingeteilt. "
      "Von 14:00 bis 15:00 Uhr arbeiten alle Kinder leise an ihrem Platz. Wer um 15:00 Uhr noch nicht fertig ist, kann in der Resthausaufgabenzeit bis 15:30 Uhr weiterarbeiten.</p>"
      "<p>Die pädagogischen Fachkräfte helfen bei Bedarf und erklären, wenn nötig. Fertige Hausaufgaben werden auf Vollständigkeit und Richtigkeit korrigiert: "
      "Fehler bekommen einen <strong>grünen Punkt</strong>, das Kind verbessert sie und lässt die Verbesserung erneut korrigieren. Ist alles richtig, stempelt die Erzieherin die Aufgabe ab und unterschreibt.</p>"
      "<p>Wird ein Kind auch in der Resthausaufgabenzeit nicht fertig, kleben wir einen <strong>roten Zettel</strong> ins Heft. Er zeigt Eltern und Lehrkräften, dass die Aufgabe nicht fertig wurde, obwohl das Kind 90 Minuten gearbeitet hat. "
      "Ob die Aufgabe zu Hause noch fertig gemacht wird, entscheiden die Eltern.</p>"
      '<div class="paed-zwei"><div><p class="paed-sub">Die drei Regeln der Hausaufgabenzeit</p>' + liste(["Ruhig arbeiten", "Am Platz sitzen", "Bei Fragen melden"], True) + "</div>"
      '<div><p class="paed-sub">Das hat jedes Kind an seinem Platz</p>' + liste(["einen eigenen Schreibtisch und Stuhl", "Hilfsmittel und Anschauungsmaterial wie Hundertertafel, Rechenschieber, Spielgeld oder Uhr", "Arbeitsblätter, Lernspiele und Bücher zur Unterstützung"]) + "</div></div>")
  + paed_item("Freizeit und offene Arbeit",
      "<p>Die Freizeitgestaltung ist ein wesentlicher Schwerpunkt unserer Arbeit und ein wichtiger Ausgleich zum schulischen Lernen. Wir arbeiten nach einem offenen Konzept: "
      "Außerhalb der Hausaufgabenzeit bewegen sich die Kinder frei in allen Räumen und wählen ihren Spielort nach ihren eigenen Interessen. "
      "Sie spielen allein, in kleinen und großen Gruppen, malen, basteln, konstruieren oder schlüpfen ins Rollenspiel. "
      "Zum Ausruhen gibt es den Weißen Raum mit Lichtdusche, Wasserbett und Wassersäulen, ein Bällebad und eine gemütliche Leseecke, für Bewegung den Turnraum und ein großzügiges Außengelände.</p>"
      + liste(["Die Kinder entscheiden selbst, welche Spielbereiche sie nutzen, und wählen ihre Spielpartner.",
               "Es entstehen altersübergreifende Kontakte zu allen Kindern des Hortes.",
               "Montag bis Donnerstag bietet jeden Tag eine Erzieherin oder ein Erzieher ein anderes Angebot an, z. B. Fußballspiel, Kuchen backen, Yoga oder Malen auf Leinwand. Die Teilnahme ist freiwillig.",
               "Freitag ist Freizeittag ohne Hausaufgaben, mit einem Ausflug, z. B. in die Bücherei, zur Schnitzeljagd oder auf den Abenteuerspielplatz.",
               "Einmal im Jahr gibt es ein größeres Projekt, dessen Thema die Kinder selbst wählen, außerdem längere Projekte in Kleingruppen, z. B. Foto, Theater oder Entspannung."]))
  + paed_item("Kinderkonferenz und Mitbestimmung",
      "<p>Jeden Freitag treffen sich alle Hortkinder und Erzieher im Turnraum zur Kinderkonferenz. Sie beginnt immer mit der „Lobhudelei“: "
      "Besondere Leistungen einzelner oder mehrerer Kinder aus der Woche werden vor allen gelobt. Danach werden aktuelle Themen besprochen, Informationen weitergegeben und die Ausflüge für den Nachmittag vorgestellt. "
      "Die Kinder gestalten ihren Hortalltag aktiv mit, zum Beispiel stimmen sie über den Ferienplan oder das Projektthema ab.</p>"
      + liste(["Kinderkonferenz jeden Freitag", "Abstimmung des Ferienprogramms", "Schriftliche Kinderbefragung", "Einmal im Monat ein „feines“ Mittagessen mit Wunschessen der Kinder und besonders schön gedecktem Tisch"]))
  + paed_item("Ferien und Ferienfreizeit",
      "<p>In den Schulferien wird die gemeinsame Freizeit noch wichtiger: Die Kinder bauen Schulstress ab und gehen ihren eigenen Interessen nach. "
      "Das Ferienprogramm schlagen die Hortkinder selbst vor und wählen es in der Kinderkonferenz gemeinsam aus. Oft beginnt der Ferientag mit einem Frühstücksbuffet, zu dem jedes Kind etwas beisteuert.</p>"
      + liste(["Verlässlich geöffnet in den Schulferien von 6:45 bis 18:00 Uhr, höchstens 30 Schließtage im Jahr",
               "Tägliche Aktionen, z. B. Schwimmbad, Eisbahn, Zoo, Kegeln, Kinderkino oder Fußballturnier",
               "Gemeinsames Frühstück und Mittagessen"])
      + "<p><strong>Ferienfreizeit in Österreich:</strong> Ein Höhepunkt im Hortjahr ist die einwöchige Ferienfreizeit am Ende der Sommerferien. "
      "Für viele Kinder ist es die erste Reise ohne Eltern. Wir wohnen in einer Berghütte in Österreich. Von dort aus wandern wir in den Bergen, erkunden das Landleben und kochen jeden Abend selbst. "
      "Zur Hütte gehören ein Hüttenhund, zwei Esel und sogar ein kleiner Swimmingpool.</p>"
      + '<figure class="paed-bild">' + img("img/berghuette.jpg", "Unsere Berghütte in Österreich: Holzhaus mit Blumenbalkonen, Sitzbänken und großer Wiese", sizes="(max-width: 520px) 90vw, 460px") + "</figure>")
  + paed_item("Mittagessen aus der eigenen Küche",
      "<p>Als eine der wenigen Kitas in Bayern haben wir eine hauseigene Küche: Zwei Köchinnen kochen täglich frisch und kindgerecht, überwiegend mit regionalen Lebensmitteln. "
      "Was morgens gekocht wird, steht mittags auf dem Tisch. Die Kinder essen in gemütlicher Runde im Bistro.</p>"
      '<p class="paed-sub">Unsere Qualitätskriterien</p>'
      + liste(["Lebensmittel überwiegend aus regionalem Anbau, keine Fertigprodukte",
               "20-mal im Monat Gemüse oder Salat",
               "8-mal im Monat Speisen mit Fleisch",
               "Mehrmals im Monat kindgerechte Fischgerichte, kein Pressfisch",
               "Auch Vollkornprodukte und Hülsenfrüchte",
               "Rücksicht auf die Besonderheiten anderer Religionen",
               "Viele Nachspeisen aus frischem Obst",
               "Butter und hochwertige Speiseöle, kein Palmöl",
               "Keine Geschmacksverstärker",
               "Rücksicht auf ärztlich nachgewiesene Lebensmittelunverträglichkeiten",
               "Aktuelle Speisepläne hängen an mehreren Stellen in der Kita aus",
               "Einhaltung der HACCP-Richtlinien, Allergene werden ausgewiesen"], True))
  + paed_item("Zusammenarbeit mit den Eltern",
      "<p>Schon vor dem ersten Schultag laden wir die Eltern der künftigen Hortkinder zu einem Schnuppertag ein, mit wichtigen Informationen zum Hortalltag und zur Einschulung. "
      "Kurz nach der Einschulung gibt es einen Elternabend für die Eltern der neuen Erstklässler zum Schuleinstieg und zum ersten Lesen, Schreiben und Rechnen. "
      "Im Laufe des Hortjahres folgen zwei Elternabende mit Einzelgesprächen über den schulischen Stand und die Freizeit Ihres Kindes im Hort.</p>"
      + liste(["Gespräche zwischen Tür und Angel jederzeit, feste Sprechstunden nach Absprache",
               "Auf Wunsch begleiten wir Sie zu Gesprächen mit der Lehrkraft in die Schule",
               "Elternbeirat, jedes Jahr neu gewählt: Er vertritt alle Eltern, berät und wird in wichtige Entscheidungen einbezogen",
               "Elternbriefe mit Terminen und Neuigkeiten, Handzettel zu Ausflügen",
               "Feste und Feiern gestalten wir gemeinsam, Ihre Mithilfe ist dabei herzlich willkommen"]))
  + "</div>"
)

hort = page_hero("Kinderhort", "Nach der Schule ankommen, Hausaufgaben mit Unterstützung erledigen und Freizeit selbst gestalten – von 6:45 bis 18:00 Uhr.",
                 "img/kreatviraum-5-1.jpg", "Für alle Schulformen",
                 [("ueberblick", "Überblick"), ("paedagogik", "Pädagogik"), ("raeume", "Räumlichkeiten"), ("rundgang", "Virtueller Rundgang"), ("tagesablauf", "Tagesablauf"), ("auszeichnung", "Das zeichnet uns aus"), ("schulen", "Zusammenarbeit mit Schulen"), ("fragen", "Fragen"), ("anmeldung", "Anmeldung"), ("ferienplan", "Schließtage")],
                 alt="Kreativraum im Kinderhort", kreis=("ab der", "1.", "Klasse"))
hort += kurz([
    ("clock", "6:45 – 18:00 Uhr", "geöffnet, auch in den Schulferien"),
    ("users", "ab der Einschulung", "für alle Schulformen"),
    ("book", "Hausaufgaben", "begleitet und korrigiert"),
    ("phone", "Telefon", "0931&nbsp;2789892&nbsp;0"),
])
hort += leitgedanke("Nach der Schule ankommen und Freizeit selbst gestalten.", "ankommen")
hort += section("ueberblick", "Auf einen Blick", "Der Kinderhort", "", info_cards([
    ("users", "Zielgruppe", "ab der Einschulung", "<p>Den Kinderhort besuchen Kinder ab der Einschulung. Gerne begleiten wir die Kinder über die Grundschulzeit hinaus. Wir sind offen für alle Schulformen, wie z. B. Mittelschulen, Realschulen, Gymnasien sowie auch Förderschulen. Jedes Kind darf den Kinderhort so lange besuchen, wie es möchte und es seiner Entwicklung angemessen ist.</p>"),
    ("clock", "Öffnungszeiten", "6:45 – 18:00 Uhr", "<p>Während der Schulzeit von 6:45 bis 8:00 Uhr und vom jeweiligen Unterrichtsende bis 18:00 Uhr. Während der Schulferien, in denen der Hort geöffnet ist, können die Kinder ganztags durchgängig von 6:45 bis 18:00 Uhr betreut werden. Eltern buchen die Zeiten, die sie für die Betreuung ihres Kindes benötigen.</p>"),
    ("pot", "Küche", "frisch &amp; regional", f"<p>{KUECHE}</p>"),
], wisch="Auf einen Blick"))
hort += section("paedagogik", "Pädagogik", "So arbeiten wir im Hort", "Unser Ziel ist es, jedem Kind eine ganzheitliche Handlungs-, Leistungs- und Lernfähigkeit zu vermitteln. Bildung ist für uns nicht nur Förderung, sondern etwas ganz Alltägliches: Wie erfolgreich Kinder in der Schule lernen, hängt entscheidend davon ab, wie neugierig und motiviert sie sind und wie viel Spaß sie am Lernen haben.", PAED_HORT)
hort += section("raeume", "", "Räume für Hausaufgaben, Kreativität und Erholung", "", rooms([
    ("Kreativraum", "Freizeitbereich der Hortkinder, in dem eine Puppenecke, eine Bauecke, ein Piratenausguck, mehrere Spielteppiche, ein Billardtisch und ein Kreativbereich mit unterschiedlichsten Materialien zur Verfügung stehen.", "img/kreatviraum-4.jpg"),
    ("Hausaufgabenräume", "Nach Alter und Klassenstufen getrennt fertigt jedes Kind hier eigenständig seine Hausaufgaben an. Jedes Kind erhält die Hilfe und Unterstützung, die es für seine Aufgaben benötigt. Hier werden die Hausaufgaben jedes Kindes von den Erziehern korrigiert und auf Vollständigkeit überprüft.", "img/img_1222.jpg"),
    ("Spielflur", "Hier hat jedes Kind seinen eigenen Spind für Büchertasche und persönliches Eigentum. Im Spielflur gibt es eine Bibliothek mit Büchern für jedes Lesealter, eine gemütliche Lesetreppe, einen Spielbereich mit Spieltischen und einen Tischkicker.", "img/spielflur-bibliothek.jpg", "Bibliothek im Spielflur mit Bücherregal, roten Sesseln und Lesetisch"),
    ("Bistro", "Im Bistro nehmen die Kinder täglich nach der Schule in entspannter Atmosphäre gemeinsam mit ihren Freunden ein leckeres, frisch gekochtes Mittagessen ein, das in unserer hauseigenen Küche zubereitet wurde.", "img/img_1251.jpg"),
    ("Turnraum", "Hier spielen, turnen und toben die Kinder. Sie können diesen Raum bei gezielten Angeboten und in ihrer Freizeit nutzen.", "img/turnraum.jpg"),
    ("Weißer Raum", WEISSER_RAUM, "img/weisser-raum-wassersaeulen-2.jpg", "Weißer Raum mit leuchtenden Wassersäulen, Spiegeln und weißen Sitzpolstern"),
    ("Werkraum", "Handwerkliche und gestalterische Aktionen finden regelmäßig im Werkraum statt.", "img/werkraum.jpg"),
    ("Bereich der ganz Großen", "Kinder ab der 6. Klasse haben hier einen eigenen gemütlichen Bereich zum Chillen.", "img/chilloutarea.jpg"),
    ("Außenbereich", "Nach der Schule können die Kinder draußen spielen, toben und sich ausruhen. Das sehr große Außengelände mit altem Baumbestand nutzen alle Bereiche des Hauses: mit Rutsche, dem großen, teils überdachten Sandkasten, der Ruheinsel und dem Fußballhof.", "img/garten.jpg", "Außenbereich mit Liegebank, großem Sitzkissen und Luftballons vor dem Haus"),
]), cls="alt")
hort += section("rundgang", "Virtueller Rundgang", "Möchten Sie mehr vom Kinderhort sehen?",
                "Herzlich willkommen bei unserem virtuellen Rundgang. Klicken Sie auf ein Bild, um es groß anzusehen.", tour("hort", hort_tour))
hort += section("tagesablauf", "", "Der Tagesablauf des Kinderhorts", "", tag_kurz(timeline([
    ("6:45 – 8:00 Uhr", "In der Frühbetreuung können die Kinder vor der Schule schon spielen oder sich noch ein wenig ausruhen. Gemeinsam gehen die Schulkinder dann zu Unterrichtsbeginn in die Schule."),
    ("11:15 Uhr", "Jetzt haben die ersten Kinder bereits Schulschluss und im Hort die Möglichkeit, draußen zu spielen, das Gespräch mit den Erzieherinnen und Erziehern zu suchen oder sich nach dem anstrengenden Schultag erst einmal auszuruhen und zu entspannen."),
    ("12:00 – 13:45 Uhr", "Gleitendes Mittagessen in gemütlicher Runde. Gleichzeitig stehen den Kindern in dieser Zeit alle Bereiche des Hortes zum Spielen zur Verfügung."),
    "Montag bis Donnerstag",
    ("13:45 – 14:00 Uhr", "Für jede Hausaufgabengruppe findet in dieser Zeit ein Spiel- und Gesprächskreis statt. Jedes Kind darf in diesem Kreis auch seinen eigenen Geburtstag feiern."),
    ("14:00 – 15:30 Uhr", "In dieser Zeit erledigt jedes Kind seine Hausaufgaben in seiner Hausaufgabengruppe. Ab 15:00 Uhr dürfen die Kinder, die bereits fertig sind, schon zum Spielen gehen."),
    ("15:30 – 16:30 Uhr", "Freispiel und Angebotszeit: Alle Bereiche stehen den Kindern offen. Zusätzlich gibt es jeden Tag ein anderes Angebot, z. B. Werken, Häkeln oder Bewegungsspiele, an dem die Kinder freiwillig teilnehmen können."),
    "Freitags",
    ("14:00 – 14:15 Uhr", "In der Kinderkonferenz treffen sich alle Hortkinder und Erzieher: Lob für die Woche, wichtige Informationen und gemeinsame Entscheidungen, z. B. über den Ferienplan oder das „feine Mittagessen“."),
    ("14:30 – 16:30 Uhr", "Freitagsausflug und Freispielzeit: Je nach Interessen, Jahreszeit oder Gruppenthema geht es in die Stadt, in die Natur, zu Veranstaltungen, zum Spielen oder zum Sport. Die Teilnahme ist freiwillig. Wer nicht mitkommt, wird im Hort betreut. Freitags gibt es keine Hausaufgaben."),
    "Täglich",
    ("17:00 – 18:00 Uhr", "Die allgemeine Hortzeit endet um 17:00 Uhr. Kinder, deren Eltern mehr Zeit gebucht haben, besuchen bis 18:00 Uhr den Spätdienst."),
])) + f'''<figure class="angebote-tafel reveal"><a href="img/hort-angebote.jpg" data-full="img/hort-angebote.jpg" data-group="angebote" data-title="Unsere Angebotstafel" data-text="Jede Woche hängt im Hort, was es in der Angebotszeit gibt, z. B. Plätzchen backen, Musizieren oder tiergestützte Pädagogik." aria-label="Angebotstafel groß ansehen">{img("img/hort-angebote.jpg", "Angebotstafel im Hort mit den Angeboten von Montag bis Freitag", sizes="(max-width: 900px) 100vw, 720px")}</a><figcaption><strong>So sieht eine Angebotswoche aus</strong> Die Tafel im Hort zeigt, was es in der Angebotszeit gibt, zum Beispiel Plätzchen backen, Musizieren oder tiergestützte Pädagogik.</figcaption></figure>''', cls="alt")
hort += section("auszeichnung", "", "Der Kath. Kinder- und Jugendhort Grombühl bietet mehr als Betreuung …", "", f'''
<div class="split split-top">
  <div class="reveal kurz-lesen"><p>Wir betrachten jedes Kind stärkenorientiert. Wir fördern die Selbstständigkeit der Schulkinder durch unser gruppenübergreifendes Konzept, das den Kindern die Möglichkeit gibt, selbst zu bestimmen, wo und mit wem sie spielen oder wie sie ihre Freizeit gestalten. Altersübergreifende Kontakte zu Jüngeren und Älteren stärken die Kinder in Verantwortungsübernahme, Rücksicht und Eigenverantwortlichkeit. Zahlreiche Partizipationsmöglichkeiten zeigen den Kindern, wie sie Einfluss auf ihren Alltag im Kinderhort nehmen und diesen selbst mitbestimmen können, z. B. in Kinderkonferenzen, Kinderbefragungen und Gruppengesprächen mit den Erziehern.</p></div>
  <div class="reveal"><p>Unsere Fachkraftquote beträgt <strong>100 Prozent</strong>, das heißt, dass die Hortkinder ausschließlich von ausgebildeten, staatlich anerkannten Erziehern betreut werden. Wir sind Ausbildungsstätte und beschäftigen regelmäßig Studierende, die sich in der Ausbildung zum Erzieher befinden.</p>
  <div class="stats three zk-gruppe">
    <div class="stat zk-stat zk-k0"><span class="ls-kreis zk-kreis zk-ic" aria-hidden="true">{icon("users", 26)}</span><b>100 %</b><span>Fachkraftquote</span></div>
    <div class="stat zk-stat zk-k1"><span class="ls-kreis zk-kreis zk-ic" aria-hidden="true">{icon("book", 26)}</span><b>75 %</b><span>Übertritt an weiterführende Schulen 2021</span></div>
    <div class="stat zk-stat zk-k2"><span class="ls-kreis zk-kreis zk-ic" aria-hidden="true">{icon("star", 26)}</span><b data-from="6">1,4</b><span>Zufriedenheitsnote in der Elternbefragung</span></div>
  </div></div>
</div>''' + features([
    "Großzügige Räume zum Spielen und Lernen",
    "Weißer Raum zum Entspannen",
    "Lange Öffnungszeiten von 6:45 Uhr bis 18:00 Uhr, auch in den Schulferien",
    "Hauseigene Küche, in der täglich von zwei Köchinnen mit regionalen Zutaten frisch gekocht wird",
    "Tägliche Aktionen während der Schulferien mit Erlebnischarakter",
    "Begleitete, korrigierte Hausaufgaben",
    "Hohe Übertrittsquote an weiterführende Schulen (Quelle: Übertritt an weiterführende Schulen 2021: 75 %)",
    "Großer Garten zum Toben",
    "Tägliche Aktionen für Kinder, z. B. Kinderyoga, Mathespiele, Bewegungsspiele …",
    "Ferienbetreuung",
    "Ausflug an jedem Freitag, z. B. Stadtbücherei, Museum …",
    "Hohe Elternzufriedenheit mit dem Hort (Quelle: Elternbefragung, Zufriedenheitsnote 1,4)",
], [("Räume &amp; Küche", [0, 1, 3, 7]), ("Zeiten &amp; Ferien", [2, 4, 9, 10]), ("Lernen &amp; Qualität", [5, 6, 8, 11])]).replace('<div class="feature-groups">', '<div class="feature-groups wisch" data-wisch="Das zeichnet uns aus">', 1))
hort += section("schulen", "", "Gemeinsam mit den Schulen", "", f'''
<div class="split">
  <figure class="reveal"><a href="img/zusammenarbeit.jpg" data-full="img/zusammenarbeit.jpg" data-group="schule" data-title="Zusammenarbeit mit den Schulen" data-text="Besuch des Hortes auf dem Adventszauber der Josefschule">{img("img/zusammenarbeit.jpg", "Besuch des Hortes auf dem Adventszauber der Josefschule")}</a>
  <figcaption>Besuch des Hortes auf dem Adventszauber der Josefschule</figcaption></figure>
  <div class="reveal kurz-lesen"><p>Wir pflegen eine enge Zusammenarbeit mit den Schulen unserer Hortkinder – zum Beispiel beim Besuch des Hortes auf dem Adventszauber der Josefschule.</p>
  <p>In den ersten sechs Wochen des Schuljahres holt die zuständige Erzieherin die Erstklässler täglich direkt vor dem Klassenzimmer ab. So sind in der Anfangszeit jeden Tag kurze Absprachen mit der Lehrkraft möglich.</p>
  <p>Danach besuchen unsere Fachkräfte zweimal im Jahr die Lehrersprechstunden und sprechen über jedes Hortkind: Wie können wir es noch besser fördern und begleiten? Bei Bedarf tauschen wir uns jederzeit mit den Lehrkräften aus oder begleiten Sie in die Sprechstunde.</p>
  <p>Wir sind offen für alle Schulformen: Grundschulen, Mittelschulen, Realschulen, Gymnasien sowie Förderschulen.</p></div>
</div>''', cls="alt")
hort += section("fragen", "", "Häufige Fragen zum Kinderhort", "", faq([
    ("Hat der Hort auch in den Schulferien geöffnet?", "In den Schulferien hat der Hort von 6:45 bis 18:00 Uhr geöffnet. Die Kinder können entsprechend der von den Eltern gebuchten Ferientage und Ferienstunden den Hort besuchen. Die Schließtage des Hortes betragen maximal 30 pro Jahr."),
    ("Ich habe mehrere Kinder in dieser Kita – ist die Kita in den Ferien für alle Kinder geöffnet?", "Kinderkrippe, Kindergarten und Kinderhort haben die gleichen Ferientage."),
    ("Braucht mein Kind im Hort eine Brotzeit?", "Im Hort erhält jedes Kind ein Mittagessen. Falls Ihr Kind am Nachmittag noch einmal Hunger bekommt, ist es ratsam, eine Brotzeit und eine Trinkflasche mit Wasser mitzuschicken."),
    ("Was passiert, wenn mein Kind im Kinder- und Jugendhort Grombühl keine Hausaufgaben machen möchte?", "Die Hausaufgabenzeit im Hort ist ein fester Bestandteil des Tages. Sie beginnt für alle Kinder zur gleichen Zeit. Ihr Kind geht gemeinsam mit allen anderen als Gruppe in die Hausaufgabenzeit. Dadurch sind die Hausaufgaben für jedes Kind selbstverständlich und wichtig."),
    ("Kann ich mein Kind abholen, wann ich möchte?", "Die von Ihnen gebuchten Stunden stellen die Grundlage für die Förderung der Kita durch den Freistaat Bayern dar und müssen auch in diesem Umfang genutzt werden."),
    ("Kann ich mein Kind vor der Hausaufgabenzeit abholen?", "Unsere Mindestbuchungszeit beträgt 4 bis 5 Stunden, somit ist die Hausaufgabenzeit Bestandteil des Hortalltages. Ausnahmen bilden hier wichtige Arzttermine."),
    ("Mein Kind kann nicht in die Einrichtung kommen (z. B. wegen Krankheit). Was muss ich tun?", f'Bitte geben Sie uns in diesem Fall telefonisch oder per E-Mail Bescheid – am einfachsten über unsere <a href="kontakt.html#krank">Krankmeldung auf der Kontaktseite</a>.'),
    ("Sie arbeiten mit einem gruppenübergreifenden Konzept. Was bedeutet das?", "Bei uns im Hort gibt es, abgesehen von der Hausaufgabenzeit, keine festen Gruppen. Die Kinder suchen sich ihre Spielbereiche und -partner selbst. Jeder Bereich ist mit einem Erzieher besetzt. So stehen den Kindern jederzeit alle Bereiche, wie etwa Garten oder Kreativraum, zur Verfügung."),
]))
hort += abc_section("KinderhortABC", "KinderhortABC herunterladen", "downloads/HortABC.pdf")
hort += anmeldung_section("Kinderhort")
hort += auch_bei_uns("kinderhort.html", wisch=True)
hort += ferienplan_section(cls="", kurz=True, kicker="")
page("kinderhort.html", "Kinderhort", "Kinderhort im Kath. Kinder- und Jugendhort Grombühl, Würzburg: für Schulkinder aller Schulformen, 6:45 bis 18:00 Uhr, mit Hausaufgabenbetreuung und Ferienprogramm.", "kinderhort.html", hort, "theme-hort", og="og-kinderhort.jpg", head=bereich_ld("Kinderhort", "kinderhort.html", "Kinderhort im Kath. Kinder- und Jugendhort Grombühl, Würzburg: für Schulkinder aller Schulformen, 6:45 bis 18:00 Uhr, mit Hausaufgabenbetreuung und Ferienprogramm.", "og-kinderhort.jpg"))

# =====================================================================
# AKTUELLES
# =====================================================================
akt = page_hero("Aktuelles", "Hier finden Sie aktuelle Termine und Informationen.", "img/bauecke-2.jpg", "Termine &amp; Infos",
                [("termine", "Termine")] + ([("speiseplan", "Speiseplan")] if SPEISEPLAN else []) + ([("elternbrief", "Liebe Eltern")] if read_csv("elternbriefe.csv") else []) + [("ferienplan", "Schließtage")], alt="Bauecke im Kinderhort", rahmen=True)
EV_FILTER = ('<div class="ev-filter no-print" role="group" aria-label="Termine nach Bereich">' + "".join(
    f'<button type="button" data-b="{k}" aria-pressed="{"true" if k == "alle" else "false"}">{t}</button>' for k, t in [("alle", "Alle"), ("krippe", "Krippe"), ("kiga", "Kindergarten"), ("hort", "Hort")]) + "</div>") if any(r.get("_b") for r in TERMINE) else ""
akt += section("termine", "", "Aktuelle Termine", "Vormerktermine für Sie, liebe Eltern: " + stand("termine.csv") + f'</p><p class="no-print"><button type="button" class="tb-knopf js-termine-druck">{icon("print", 18)}<span>Termine drucken</span></button>', f'''
<div class="ev-tools reveal">
<div class="view-switch no-print" role="group" aria-label="Ansicht der Termine"><span class="vs-knob" aria-hidden="true"></span>
    <button type="button" data-view="list" aria-pressed="true">{icon("list", 18)} Liste</button><button type="button" data-view="cal" aria-pressed="false">{icon("grid", 18)} Kalender</button></div>
{EV_FILTER}
</div>
<div class="notes-grid">
  <div>
  <div class="month-cal" hidden></div>
  <ul class="event-list">
    {"".join(ev(r) for r in TERMINE)}
  </ul>
  <p class="events-empty muted" hidden>Aktuell stehen keine weiteren Termine an.</p>
  <p class="ev-filter-empty muted" hidden>Für diesen Bereich stehen gerade keine eigenen Termine an. Termine für das ganze Haus sehen Sie unter „Alle“.</p>
  <div class="btn-row"><a class="btn btn-ghost js-ics-all" href="downloads.html#abo">{icon("calendar", 20)} Termine abonnieren</a></div>
  <div class="saved-row" hidden><button class="btn btn-primary js-saved-ics" type="button">{icon("calendar", 20)} <span>Gemerkte Termine in den <span class="ganz">Kalender (<span class="saved-n">0</span>)</span></span></button> <button class="btn btn-ghost js-saved-sheet" type="button">Gemerkte ansehen</button></div>
  </div>
  <div class="note-card reveal">
    {hinweise_html()}
    <h3 class="hint-end">Termine abonnieren – kostenlos</h3>
    <p>Einmal einrichten, dann stehen alle Termine in Ihrem Handy-Kalender. Neue oder geänderte Termine kommen von selbst dazu. Ohne Anmeldung, jederzeit wieder löschbar.</p>
    <a class="btn btn-primary" href="downloads.html#abo">{icon("calendar", 20)} So geht’s</a>
  </div>
</div>''')
akt += speiseplan_section()
BRIEFE = read_csv("elternbriefe.csv")
def brief(i, r):
    paras = "".join(f"<p>{rich(p.strip())}</p>" for p in r["Text"].split("||") if p.strip())
    gruss = f'<p class="sign-off">{"<br>".join(rich(x) for x in r["Gruß"].split("||"))}</p>' if r.get("Gruß") else ""
    bid = "brief-" + re.sub(r"[^a-z0-9]+", "-", r["Titel"].lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")).strip("-")
    acts = (f'<div class="brief-acts no-print"><button class="btn btn-ghost js-brief-share" type="button">{icon("share", 20)} Teilen</button>'
            f'<button class="btn btn-ghost js-brief-print" type="button">{icon("print", 20)} Drucken</button></div>')
    return (f'<details class="brief reveal" id="{bid}"{" open" if i == 0 else ""} data-neu="{erstmals("b|" + r["Titel"])}" data-such="{e((r["Titel"] + " " + r["Text"]).lower())}">'
            f'<summary><span class="brief-t">{e(r["Titel"])}</span><small>{e(r["Stand"])}</small></summary><div>{paras}{gruss}{acts}</div></details>')
if BRIEFE: akt += section("elternbrief", "Elternbriefe", "Liebe Eltern!", "Alle Elternbriefe an einem Ort – der neueste steht oben.", f'''
<div class="briefe">
  <div class="faq-search brief-search reveal"{" hidden" if len(BRIEFE) < 2 else ""}><label class="visually-hidden" for="brief-suche">Elternbriefe durchsuchen</label>{icon("search", 20)}<input type="search" id="brief-suche" name="brief" placeholder="Elternbriefe durchsuchen, z. B. Fasching …" autocomplete="off" enterkeyhint="search"><span class="faq-count" aria-live="polite"></span></div>
  {"".join(brief(i, r) for i, r in enumerate(BRIEFE))}
  <p class="brief-empty muted" hidden>Kein Elternbrief gefunden.</p>
</div>''', cls="alt")
akt += ferienplan_section(cls="", kicker="Ferienplan")
# Öffentliche Termine (Spalte „öffentlich“ = ja) als Veranstaltung für Suchmaschinen (08.12.2026). Nur was in der Tabelle steht.
_events = []
for r in TERMINE:
    if (r.get("öffentlich") or "").strip().lower() not in ("ja", "x", "j"): continue
    a, b = d(r["von"]), d(r["bis"] or r["von"])
    if b < _heute: continue
    ev = {"@context": "https://schema.org", "@type": "Event", "name": r["Titel"].strip(), "startDate": a.isoformat(), "endDate": b.isoformat(),
          "eventStatus": "https://schema.org/EventScheduled", "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
          "location": {"@type": "Place", "name": ORG, "address": JSONLD["address"]},
          "organizer": {"@type": "Organization", "name": ORG, "url": SITE}, "url": SITE + "aktuelles.html#termine"}
    if (r.get("Beschreibung") or "").strip(): ev["description"] = r["Beschreibung"].strip()
    _events.append(ev)
page("aktuelles.html", "Aktuelles", "Aktuelle Termine, Speiseplan der Woche und Schließtage des Kath. Kinder- und Jugendhorts Grombühl in Würzburg.", "aktuelles.html", akt,
     head="".join('\n<script type="application/ld+json">' + json.dumps(ev, ensure_ascii=False).replace("</", "<\\/") + "</script>" for ev in _events))

# =====================================================================
# DOWNLOADS
# =====================================================================
def copy_btn(value, label):
    return f'<button class="copy-btn" type="button" data-copy="{e(value)}" data-label="{e(label)}" aria-label="{e(label)} kopieren"><span class="ic ic-copy">{icon("copy", 18)}</span><span class="ic ic-done">{icon("check", 18)}</span></button>'

NEU_SEIT = {"downloads/Ferienplan_2026_27.pdf": "2026-11-15"}   # „neu“-Hinweis 30 Tage lang
def pdf_meta(href):
    p = os.path.join(W, href)
    size = os.path.getsize(p)
    raw = open(p, "rb").read()
    pages = len(re.findall(rb"/Type\s*/Page[^s]", raw)) or 1
    thumb = "img/dl-" + os.path.splitext(os.path.basename(href))[0].lower().replace("_", "-") + ".webp"
    tp = os.path.join(W, thumb)
    if not os.path.exists(tp) or os.path.getmtime(tp) < os.path.getmtime(p):
        try:
            import subprocess, tempfile
            from PIL import Image
            with tempfile.TemporaryDirectory() as td:
                subprocess.run(["pdftoppm", "-png", "-r", "40", "-f", "1", "-l", "1", "-singlefile", p, os.path.join(td, "s")], check=True, capture_output=True)
                Image.open(os.path.join(td, "s.png")).convert("RGB").save(tp, "WEBP", quality=72)
        except Exception:
            thumb = None
    return size, pages, thumb if thumb and os.path.exists(tp) else None

def dl(href, title, kind):
    size, pages, thumb = pdf_meta(href)
    sub = f"{kind} · PDF, {round(size / 1024)}&nbsp;KB, {pages}&nbsp;{'Seite' if pages == 1 else 'Seiten'}"
    neu = f'<span class="new" data-neu="{NEU_SEIT[href]}" hidden>neu</span>' if href in NEU_SEIT else ""
    return f'<li><a class="dl-link" href="{href}" download><span class="ficon">PDF</span><span>{title}{neu}<small>{sub}</small></span></a></li>'
plan_dl = dl("downloads/Ferienplan_2026_27.pdf", "Schließtage 2026/2027", "Ferienplan")
medi_dl = dl("downloads/Medikamentenvereinbarung.pdf", "Medikamentenvereinbarung", "Formular zum Ausfüllen")
downl = page_hero("Downloads", "Hier finden Sie weitere Informationsblätter.", "img/p2160170.jpg", "Infoblätter &amp; Formulare", alt="Spielbereich", rahmen=True)
def lotse(q, text, links):
    return (f'<details class="lotse-item" name="lotse"><summary>{q}</summary><div><p>{text}</p><div class="lotse-links">' +
            "".join(f'<a class="btn {"btn-primary" if i == 0 else "btn-ghost"}" href="{h}"{" download" if h.endswith((".pdf", ".ics")) else ""}>{icon(ic, 20)} {t}</a>' for i, (h, ic, t) in enumerate(links)) + "</div></div></details>")
downl += section("lotse", "Schnell zum Ziel", "Was möchten Sie tun?", "Eine Frage antippen – und Sie bekommen genau das passende Formular oder den richtigen Weg.", '<div class="lotse reveal">' + "".join([
    lotse("Mein Kind ist krank", "Bitte melden Sie Ihr Kind schriftlich oder telefonisch direkt in der Gruppe ab.", [("kontakt.html#krank", "mail", "Krankmeldung schreiben"), ("kontakt.html#durchwahl-finden", "phone", "Durchwahl der Gruppe")]),
    lotse("Mein Kind braucht Medikamente", "Medikamente können wir nur mit einer unterschriebenen Medikamentenvereinbarung geben.", [("downloads/Medikamentenvereinbarung.pdf", "file", "Medikamentenvereinbarung")]),
    lotse("Ich möchte wissen, wann geschlossen ist", "Alle Schließtage stehen im Ferienplan – auch als Kalenderdatei fürs Handy.", [("downloads/Ferienplan_2026_27.pdf", "file", "Schließtage als PDF"), ("downloads/schliesstage.ics", "calendar", "Schließtage in den Kalender")]),
    lotse("Ich habe Fragen zum Hort", "Viele Antworten stehen im KinderhortABC – oder Sie fragen uns direkt.", [("downloads/HortABC.pdf", "file", "KinderhortABC"), ("kontakt.html#frag", "search", "Schnelle Antwort finden")]),
    lotse("Jemand anderes holt mein Kind ab", "Sagen Sie uns vorher kurz Bescheid – das Formular fragt alle Angaben ab, die wir dafür brauchen. Die abholende Person bringt bitte einen Ausweis mit.", [("kontakt.html#abholung", "mail", "Abholung ankündigen")]),
    lotse("Mein Kind ist ein paar Tage nicht da", "Urlaub, Besuch bei den Großeltern oder Kur: Sagen Sie uns kurz Bescheid, dann können wir Personal und Essen planen.", [("kontakt.html#abwesenheit", "mail", "Abwesenheit melden")]),
    lotse("Ich möchte einen Platz anfragen", "Das Formular fragt alle Angaben ab, die wir für Ihre Anfrage brauchen.", [("kontakt.html#platz", "mail", "Platz anfragen")]),
]) + "</div>", cls="tight")
downl += section("ausdrucken", "", "Zum Ausdrucken", "A4-Blätter für den Kühlschrank, die Pinnwand oder zum Mitgeben. Sie sind immer auf dem Stand der Webseite.", '''<div class="dg reveal"><details class="dg-gruppe"><summary><span class="dg-t">Tagesabläufe</span><small>3 Blätter</small><span class="dg-pl" aria-hidden="true"></span></summary><div class="dk-raster"><a class="dk" href="kinderkrippe.html?druck=tagesablauf"><img src="img/druck-krippe.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Tagesablauf Kinderkrippe</b><small>1 Seite A4 · Drucken</small></span></a><a class="dk" href="kindergarten.html?druck=tagesablauf"><img src="img/druck-kiga.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Tagesablauf Kindergarten</b><small>1 Seite A4 · Drucken</small></span></a><a class="dk" href="kinderhort.html?druck=tagesablauf"><img src="img/druck-hort.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Tagesablauf Kinderhort</b><small>1 Seite A4 · Drucken</small></span></a></div></details><details class="dg-gruppe"><summary><span class="dg-t">Termine und Schließtage</span><small>3 Blätter</small><span class="dg-pl" aria-hidden="true"></span></summary><div class="dk-raster"><a class="dk" href="aktuelles.html?druck=ferienplan"><img src="img/druck-ferien.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Schließtage</b><small>1 Seite A4 · Drucken</small></span></a><a class="dk" href="aktuelles.html?druck=termine"><img src="img/druck-termine.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Termine</b><small>1 Seite A4 · Drucken</small></span></a><a class="dk" href="aktuelles.html?druck=poster"><img src="img/druck-poster.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Jahresposter</b><small>1 Seite A4 · Drucken</small></span></a></div></details><details class="dg-gruppe"><summary><span class="dg-t">Für neue Familien</span><small>1 Blatt</small><span class="dg-pl" aria-hidden="true"></span></summary><div class="dk-raster"><a class="dk" href="neu-bei-uns.html?druck=neu"><img src="img/druck-neu.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Neu bei uns</b><small>1 Seite A4 · Drucken</small></span></a></div></details><details class="dg-gruppe"><summary><span class="dg-t">Kontakt</span><small>1 Blatt</small><span class="dg-pl" aria-hidden="true"></span></summary><div class="dk-raster"><a class="dk" href="kontakt.html?druck=telefon"><img src="img/druck-telefon.webp" alt="" width="300" height="424" loading="lazy" decoding="async"><span><b>Telefonliste</b><small>1 Seite A4 · Drucken</small></span></a></div></details></div>''', cls="tight")
downl += section("dateien", "", "Informationsblätter zum Herunterladen", "", f'''
<div class="downloads two">
  <div class="dl-group reveal"><h3>Für alle Bereiche</h3><ul>{plan_dl}{medi_dl}</ul></div>
  <div class="dl-group theme-krippe reveal"><h3>Nur Kinderkrippe</h3><ul>{dl("downloads/KrippenABC.pdf", "KrippenABC", "Alles Wichtige von A bis Z")}</ul></div>
  <div class="dl-group theme-kiga reveal"><h3>Nur Kindergarten</h3><ul>{dl("downloads/KindergartenABC.pdf", "KindergartenABC", "Alles Wichtige von A bis Z")}</ul></div>
  <div class="dl-group theme-hort reveal"><h3>Nur Kinderhort</h3><ul>{dl("downloads/HortABC.pdf", "KinderhortABC", "Alles Wichtige von A bis Z")}</ul></div>
</div>''')
def ics_dl(href, title, sub):
    return f'<li><a class="dl-link" href="{href}" download><span class="ficon">ICS</span><span>{title}<small>{sub}</small></span></a></li>'
downl += section("kalender", "", "Termine direkt ins Handy übernehmen", "Die Kalenderdateien lassen sich mit einem Tipp in den Kalender von iPhone, Android oder Outlook übernehmen.", f'''
<div class="downloads two">
  <div class="dl-group reveal"><h3>Schließtage</h3><ul>{ics_dl("downloads/schliesstage.ics", f"Schließtage {PLAN_JAHR}", "Kalenderdatei für alle Bereiche")}</ul></div>
  <div class="dl-group reveal"><h3>Termine</h3><ul>{ics_dl("downloads/termine.ics", "Termine &amp; Veranstaltungen", "Kalenderdatei")}</ul></div>
</div>
<div class="abo reveal" id="abo">
  <div class="abo-head"><h3>Kalender abonnieren – kostenlos</h3><p>Einmal einrichten, dann stehen alle Termine und Schließtage in Ihrem Handy-Kalender. Ändert sich etwas, aktualisiert sich Ihr Kalender <strong>von selbst</strong>. Es kostet nichts, Sie müssen sich nirgends anmelden und können das Abo jederzeit wieder löschen.</p></div>
  <div class="abo-tabs" role="tablist" aria-label="Gerät wählen"><span class="vs-knob" aria-hidden="true"></span>
    <button type="button" role="tab" id="abo-t1" aria-controls="abo-ios" aria-selected="true">iPhone / iPad</button><button type="button" role="tab" id="abo-t2" aria-controls="abo-android" aria-selected="false" tabindex="-1">Android</button><button type="button" role="tab" id="abo-t3" aria-controls="abo-pc" aria-selected="false" tabindex="-1">Outlook</button></div>
  <div class="abo-panel" role="tabpanel" id="abo-ios" aria-labelledby="abo-t1"><ol><li>Unten auf „Termine abonnieren“ oder „Schließtage abonnieren“ tippen.</li><li>„Abonnieren“ bestätigen.</li><li>Fertig – neue Einträge erscheinen automatisch im Kalender.</li></ol></div>
  <div class="abo-panel" role="tabpanel" id="abo-android" aria-labelledby="abo-t2" hidden><ol><li>Abo-Adresse unten kopieren.</li><li>Am Computer Google Kalender öffnen: „Weitere Kalender“ → „Per URL“ → Adresse einfügen.</li><li>Fertig – der Kalender erscheint auch auf dem Handy.</li></ol></div>
  <div class="abo-panel" role="tabpanel" id="abo-pc" aria-labelledby="abo-t3" hidden><ol><li>Abo-Adresse unten kopieren.</li><li>In Outlook: „Kalender hinzufügen“ → „Aus dem Internet abonnieren“ → Adresse einfügen.</li><li>Fertig – Outlook holt neue Termine von selbst.</li></ol></div>
  <div class="abo-links">
    <a class="btn btn-primary" href="webcal://{SITE.split("//", 1)[1].rstrip("/")}/downloads/termine.ics">{icon("calendar", 20)} Termine abonnieren</a>{copy_btn(SITE + "downloads/termine.ics", "Abo-Adresse Termine")}
    <a class="btn btn-ghost" href="webcal://{SITE.split("//", 1)[1].rstrip("/")}/downloads/schliesstage.ics">{icon("calendar", 20)} Schließtage abonnieren</a>{copy_btn(SITE + "downloads/schliesstage.ics", "Abo-Adresse Schließtage")}
  </div>
</div>''', cls="alt")
page("downloads.html", "Downloads", "Downloads des Kath. Kinder- und Jugendhorts Grombühl: Ferienplan, KrippenABC, KindergartenABC, KinderhortABC und Medikamentenvereinbarung.", "downloads.html", downl)
# =====================================================================
# NEU BEI UNS
# =====================================================================
def nb_karte(titel, punkte, links):
    li = "".join(f"<li>{x}</li>" for x in punkte)
    ln = "".join(f'<a class="lp-link lp-weiter" href="{h}">{t} {icon("right", 18)}</a>' for h, t in links)
    return f'<article class="nb-karte reveal"><h3>{titel}</h3><ul>{li}</ul><div class="nb-links">{ln}</div></article>'
neu = page_hero("Neu bei uns", "Ihr Kind hat einen Platz bekommen? Hier steht kurz, was in den ersten Wochen wichtig ist.",
                "img/blick-vom-fenster-in-den-raum.jpg", "Die ersten Wochen", alt="Heller Gruppenraum im Kindergarten")
neu += section("bereiche-neu", "", "Je nach Bereich", "", '<div class="nb-druck-kopf"><img src="img/logo-wimpel.svg" alt="" width="64" height="56"><div><h2>Neu bei uns</h2><p>Kath. Kinder- und Jugendhort Grombühl e. V. – was in den ersten Wochen wichtig ist.</p></div></div><div class="nb-grid">' +
    nb_karte("Kinderkrippe", ["Die Eingewöhnung planen wir gemeinsam mit Ihnen. Sie dauert etwa vier Wochen.",
                              "Bitte Windeln, Feuchttücher und ggf. Wundschutzcreme für Ihr Kind mitbringen.",
                              "Nach dem Mittagessen gibt es jeden Tag eine Ruhezeit."],
             [("downloads/KrippenABC.pdf", "KrippenABC (PDF)"), ("kinderkrippe.html#fragen", "Alle Fragen zur Kinderkrippe")]) +
    nb_karte("Kindergarten", ["Die Eingewöhnung verläuft für jedes Kind anders. Bitte nehmen Sie sich am Anfang Zeit.",
                              "Für Frühstück und Nachmittag: Brotzeit und eine Trinkflasche mit Wasser.",
                              "Das warme Mittagessen kocht unsere hauseigene Küche."],
             [("downloads/KindergartenABC.pdf", "KindergartenABC (PDF)"), ("kindergarten.html#fragen", "Alle Fragen zum Kindergarten")]) +
    nb_karte("Kinderhort", ["Das Wichtigste von A bis Z steht im KinderhortABC.",
                            "Nach der Schule gibt es ein warmes Mittagessen im Bistro und Unterstützung bei den Hausaufgaben."],
             [("downloads/HortABC.pdf", "KinderhortABC (PDF)"), ("kinderhort.html#fragen", "Alle Fragen zum Kinderhort")]) +
    '</div>')
neu += section("alle-neu", "", "Für alle Bereiche", "", f"""<div class="nb-alle reveal">
  <a href="kontakt.html#krank">{icon("phone", 22)}<span><b>Kind krankmelden</b>Anrufen oder E-Mail an die Gruppe</span></a>
  <a href="kontakt.html#abholung">{icon("users", 22)}<span><b>Jemand anderes holt ab</b>So sagen Sie uns Bescheid</span></a>
  <a href="downloads/Medikamentenvereinbarung.pdf">{icon("file", 22)}<span><b>Medikamentenvereinbarung</b>Wenn Ihr Kind bei uns Medikamente braucht</span></a>
  <a href="downloads.html#abo">{icon("calendar", 22)}<span><b>Schließtage abonnieren</b>Kostenlos, erscheinen von selbst in Ihrem Kalender</span></a>
</div>
<div class="nb-druck-knopf no-print reveal"><button class="btn btn-ghost js-druck-blatt" type="button">{icon("print", 20)} Als Blatt drucken</button><span>Eine A4-Seite zum Mitgeben, mit QR-Code zu dieser Seite.</span></div>
<div class="nb-druck-fuss"><img src="img/qr-neu-bei-uns.svg" alt="" width="120" height="120"><p><b>Alles online:</b> kinderhort-grombuehl.de/neu-bei-uns.html<br><b>Telefon:</b> 0931 2789892 0 · <b>E-Mail:</b> kinderhort.grombuehl@t-online.de<br>Lindleinstraße 20, 97080 Würzburg</p></div>""", cls="alt")
page("neu-bei-uns.html", "Neu bei uns", "Neu im Kath. Kinder- und Jugendhort Grombühl: Eingewöhnung, was mitbringen, Krankmelden und mehr für die ersten Wochen.", "neu-bei-uns.html", neu, theme="seite-neu")


# =====================================================================
# KONTAKT
# =====================================================================

def tel(label, num_display, num):
    return f'<li><span>{gruppen_zeichen(label)}{label}</span><a href="tel:{num}">{num_display.replace(" ", "&nbsp;")}</a></li>'
kon = simple_hero("Kontakt", "Wir freuen uns auf Sie und Ihr Kind – rufen Sie direkt in der Gruppe an oder schreiben Sie uns.", "So erreichen Sie uns")
SF_KACHELN = [
    ("krank", "krank", "heart", "Kind krankmelden", "In drei Schritten: Gruppe, Zeitraum, Name.", KRANK_MAIL),
    ("urlaub", "abwesenheit", "calendar", "Abwesenheit melden", "Urlaub oder ein paar freie Tage, damit wir planen können.", URLAUB_MAIL),
    ("abhol", "abholung", "hand", "Abholung ankündigen", "Wenn eine andere Person Ihr Kind abholt.", ABHOL_MAIL),
    ("platz", "platz", "users", "Platz anfragen", "Alle Angaben, die wir für Ihre Anfrage brauchen.", PLATZ_MAIL),
    ("kennen", "kennenlernen", "home", "Kennenlernen", "Sie möchten uns besuchen? Schreiben Sie, wann es passt.", KENNEN_MAIL),
    ("frage", "nachricht", "chat", "Frage stellen", "Für alles andere: eine kurze Nachricht an uns.", f"mailto:{MAIL}"),
]
SF_GRUPPEN = json.dumps([[b, [[n, d] for n, d in gs]] for b, gs in GRUPPEN_TEL], ensure_ascii=False)
kon += f'''<section class="section tight" id="schreiben">
  <div class="container">
    <div class="sf reveal" data-mail="{MAIL}" data-gruppen="{e(SF_GRUPPEN)}">
      <div class="sf-kopf"><h2>Schreiben Sie uns</h2><p class="sf-unter">Tippen Sie an, worum es geht. Wir fragen nur, was wir wirklich brauchen.</p></div>
      {''.join(f'<span class="sf-anker" id="{x}-{b}"></span>' for x in ('platz', 'kennenlernen') for b in ('kinderkrippe', 'kindergarten', 'kinderhort'))}
      <div class="sf-buehne"><div class="sf-seite sf-kacheln">''' + "".join(
    f'<a class="sf-k sf-st{" sf-k-krank" if k == "krank" else ""}" id="{aid}" data-k="{k}" href="{h}"><span class="sf-ic">{icon(ic, 24)}</span><strong>{t}</strong><small>{sub}</small></a>'
    for k, aid, ic, t, sub, h in SF_KACHELN) + f'''</div></div>
      <p class="sf-fuss">Ihre Nachricht geht an <a href="mailto:{MAIL}">{MAIL}</a>.</p>
    </div>
  </div>
</section>'''
kon += f'''<section class="section tight" id="schnell">
  <div class="container">
    <div class="kz-kopf reveal"><h2>Nicht das Richtige dabei?</h2><p>Dann rufen Sie uns einfach an oder schreiben Sie eine E-Mail.</p></div>
    <div class="quick-grid">
      <div class="kontakt-zeile">
        <a class="btn btn-primary" href="tel:+4993127898920">{icon("phone", 21)} 0931&nbsp;2789892&nbsp;0</a>
        <a class="btn btn-ghost" href="mailto:kinderhort.grombuehl@t-online.de">{icon("mail", 21)} E-Mail schreiben</a>
        <p class="kz-status" id="status-kontakt" hidden><span class="status-today"></span><span class="status-sub"></span></p>
      </div>
    </div>
  </div>
</section>'''
kon += section("frag", "Schnelle Antwort", "Fragen Sie einfach", "Tippen Sie Ihre Frage ein – die Antwort kommt aus allem, was auf unserer Webseite steht. Zum Beispiel „Haben Sie am 24.12. offen?“, „Darf die Oma mein Kind abholen?“ oder „Nummer der Spatzengruppe“. Findet sich nichts, rufen Sie uns gern an.", f'''
<div class="ask reveal">
  <div class="ask-log" aria-live="polite"><div class="msg bot">Was möchten Sie wissen?<div class="sugg"><button type="button">Brotzeit</button><button type="button">Eingewöhnung</button><button type="button">Schulferien</button><button type="button">Wer ist die Leitung?</button></div></div></div>
  <label class="feld-label" for="ask-in">Ihre Frage</label><form class="ask-form"><input id="ask-in" name="frage" type="text" autocomplete="off" enterkeyhint="send" placeholder="z. B. Wer ist die Leitung?"><button class="btn btn-primary" type="submit">Fragen</button></form>
</div>
<p class="frag-weiter">Ausführliche Antworten nach Bereich: <a href="kinderkrippe.html#fragen">Kinderkrippe</a> · <a href="kindergarten.html#fragen">Kindergarten</a> · <a href="kinderhort.html#fragen">Kinderhort</a></p>''', cls="tight alt")
kon += f'''<section class="section">
  <div class="container contact-grid">
    <div>
      <h2 class="visually-hidden">Durchwahlen der Gruppen</h2>
      <div class="dial reveal" id="durchwahl-finden">
        <label for="durchwahl">Durchwahl finden</label>
        <div class="dial-field">{icon("search", 20)}<input id="durchwahl" name="gruppe" type="text" placeholder="Gruppe eingeben, z. B. Spatzen …" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></div>
        <div class="dial-out" aria-live="polite"></div>
      </div>
      <div class="phone-card theme-krippe reveal"><h3><span class="dot"></span>Kinderkrippe</h3><ul class="phone-list">
        {tel("Sternengruppe", "0931 2789892 15", "+49931278989215")}
        {tel("Sonnengruppe", "0931 2789892 14", "+49931278989214")}
      </ul></div>
      <div class="phone-card theme-kiga reveal"><h3><span class="dot"></span>Kindergarten</h3><ul class="phone-list">
        {tel("Bienengruppe", "0931 2789892 13", "+49931278989213")}
        {tel("Spatzengruppe", "0931 2789892 12", "+49931278989212")}
        {tel("Bärengruppe", "0931 2789892 11", "+49931278989211")}
      </ul></div>
      <div class="phone-card theme-hort reveal"><h3><span class="dot"></span>Kinderhort</h3><ul class="phone-list">
        {tel("Allgemein", "0931 2789892 0", "+4993127898920")}
        <li><span>Mail</span><a href="mailto:kinderhort.grombuehl@t-online.de">kinderhort.grombuehl@t-online.de</a></li>
      </ul></div>
    </div>
    <aside class="address-card reveal" id="anschrift">
      <h2>Anschrift</h2>
      <figure class="karte" data-z="17">
        <a class="karte-link js-route" href="https://www.google.com/maps/dir/?api=1&amp;destination=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg" target="_blank" rel="noopener noreferrer" aria-label="Route zum Kinderhort öffnen (Kartenausschnitt Lindleinstraße 20)">
          <img src="img/karte-16.webp" width="760" height="460" alt="" loading="lazy" decoding="async" data-zoom="16" hidden>
          <img src="img/karte.webp" width="760" height="460" alt="" loading="lazy" decoding="async" data-zoom="17">
          <img src="img/karte-18.webp" width="760" height="460" alt="" loading="lazy" decoding="async" data-zoom="18" hidden>
          <svg class="karte-pin" width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 43C7 30 2 23 2 16a15 15 0 0 1 30 0c0 7-5 14-15 27z" fill="#2D6A6A" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16" r="5.5" fill="#fff"/></svg>
          <i class="karte-ein karte-ein-kk" aria-hidden="true"></i><i class="karte-ein karte-ein-h" aria-hidden="true"></i>
        </a>
        <div class="karte-zoom no-print" role="group" aria-label="Kartenausschnitt">
          <button type="button" class="karte-plus" aria-label="Näher heranzoomen">{icon("plus", 20)}</button>
          <button type="button" class="karte-minus" aria-label="Weiter herauszoomen">{icon("minus", 20)}</button>
        </div>
        <figcaption>Karte: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap-Mitwirkende</a></figcaption>
      </figure>
      <dl class="anfahrt">
        <div><dt>Eingänge</dt><dd><span class="ein-zeile"><i class="karte-ein karte-ein-kk"></i>Kinderkrippe und Kindergarten</span><span class="ein-zeile"><i class="karte-ein karte-ein-h"></i>Kinderhort</span></dd></div>
        <div><dt>Haltestelle</dt><dd>Linie 5 Richtung Grombühl, aussteigen am Wagnerplatz</dd></div>
        <div><dt>Parken</dt><dd>In der Straße möglich. Eigene Parkplätze haben wir nicht.</dd></div>
      </dl>
      <address>
        <div class="contact-row">{icon("pin")}<span>{ORG}<br>Lindleinstraße 20<br>97080 Würzburg</span></div>
      </address>
      <div class="btn-row">
        <a class="btn btn-ghost js-route" href="https://www.google.com/maps/dir/?api=1&amp;destination=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg" target="_blank" rel="noopener noreferrer">{icon("route", 20)} <span>Route planen</span></a>
      </div>
      <p class="route-alt muted">Route öffnen mit <a href="https://maps.apple.com/?daddr=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg" target="_blank" rel="noopener noreferrer">Apple Karten</a> · <a href="https://www.google.com/maps/dir/?api=1&amp;destination=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg" target="_blank" rel="noopener noreferrer">Google Maps</a> · <a href="https://www.openstreetmap.org/search?query=Lindleinstra%C3%9Fe%2020%2C%2097080%20W%C3%BCrzburg" target="_blank" rel="noopener noreferrer">OpenStreetMap</a></p>
    </aside>
  </div>
</section>
<section class="section alt" id="arbeiten">
  <div class="container">
    <div class="section-head reveal"><h2>Arbeiten bei uns</h2></div>
    <div class="ab-job reveal">
      <div class="ab-txt">
        <p>Bei uns sind Kinderkrippe, Kindergarten und Kinderhort unter einem Dach. Sie begleiten Kinder von 11 Monaten bis 16 Jahren, in einer katholischen Einrichtung mitten in Würzburg-Grombühl.</p>
        <ul>
          <li>Kinderkrippe: Sonnen- und Sternengruppe</li>
          <li>Kindergarten: Bären-, Bienen- und Spatzengruppe</li>
          <li>Kinderhort: Schulkinder aller Schulformen</li>
        </ul>
      </div>
      <div class="ab-karte">
        <h3>Offene Stellen</h3>
        {stellen_html()}
        <p>Sie können sich auch ohne Ausschreibung bewerben. Praktika und Ausbildungsplätze sind bei uns ebenfalls möglich.</p>
        <p>Ihre Bewerbung schicken Sie bitte per E-Mail an Petra Lachnit, Einrichtungsleitung: <a href="mailto:kinderhort.grombuehl@t-online.de?subject=Bewerbung">kinderhort.grombuehl<wbr>@t-online.de</a></p>
        <a class="btn btn-primary" href="mailto:kinderhort.grombuehl@t-online.de?subject=Bewerbung">{icon("mail", 20)} <span>Bewerbung per <span class="nw">E-Mail</span></span></a>
      </div>
    </div>
  </div>
</section>'''
def stellen_ld():
    """Offene Stellen aus stellen.csv auch für die Google-Jobsuche (schema.org JobPosting). Leer = nichts."""
    out = ""
    for r in STELLEN:
        titel = r["Stelle"].strip(); umfang = (r.get("Umfang") or "").strip(); bereich = (r.get("Bereich") or "").strip()
        teile = [(r.get("Text") or "").strip(), f"Bereich: {bereich}." if bereich else "", f"Umfang: {umfang}." if umfang else "",
                 f"Beginn: ab {r['ab'].strip()}." if (r.get("ab") or "").strip() else "",
                 f"Bewerbung per E-Mail an Petra Lachnit, Einrichtungsleitung: {MAIL}."]
        job = {"@context": "https://schema.org", "@type": "JobPosting", "title": titel,
               "description": "<p>" + "</p><p>".join(html.escape(t) for t in teile if t) + "</p>",
               "datePosted": erstmals("s|" + titel),
               "hiringOrganization": {"@type": "Organization", "name": ORG, "sameAs": SITE, "logo": SITE + "img/apple-touch-icon.png"},
               "jobLocation": {"@type": "Place", "address": JSONLD["address"]},
               "directApply": False, "url": SITE + "kontakt.html#arbeiten"}
        u = umfang.lower()
        art = ["FULL_TIME"] if "vollzeit" in u else ["PART_TIME"] if ("teilzeit" in u or "minijob" in u) else []
        m = re.search(r"(\d+)\s*(std|stunden)", u)
        if not art and m: art = ["FULL_TIME"] if int(m.group(1)) >= 38 else ["PART_TIME"]
        if "ausbildung" in titel.lower(): art = ["OTHER"]
        if "praktik" in titel.lower(): art = ["INTERN"]
        if art: job["employmentType"] = art
        try: job["jobStartDate"] = d(r["ab"]).isoformat()
        except (ValueError, KeyError, AttributeError): pass   # z. B. „sofort“ – steht dann nur im Text
        out += '\n<script type="application/ld+json">' + json.dumps(job, ensure_ascii=False).replace("</", "<\\/") + "</script>"
    return out
page("kontakt.html", "Kontakt", "Kontakt zum Kath. Kinder- und Jugendhort Grombühl, Lindleinstraße 20, 97080 Würzburg – Telefonnummern aller Gruppen und E-Mail.", "kontakt.html", kon + stellen_ld())

# =====================================================================
# IMPRESSUM
# =====================================================================
imp = simple_hero("Impressum", "Wer hinter dieser Webseite steht", "Rechtliches")
imp += f'''<section class="section"><div class="container"><div class="prose reveal">
<h2>Angaben gemäß § 5 DDG</h2>
<p>{ORG}<br>Lindleinstr. 20<br>97080 Würzburg</p>
<p>Vereinsregister: VR 187<br>Registergericht: Amtsgericht Würzburg</p>
<p><strong>Vertreten durch:</strong><br>Helmut Burmester</p>
<p><strong>Zuständige Aufsichtsbehörde</strong> (Betriebserlaubnis nach § 45 SGB VIII):<br>Stadt Würzburg, Fachbereich Jugend und Familie<br>Karmelitenstraße 43, 97070 Würzburg</p>
<h2>Kontakt</h2>
<p>Telefon: <a href="tel:+4993127898920">0931&nbsp;2789892&nbsp;0</a><br>E-Mail: <a href="mailto:kinderhort.grombuehl@t-online.de">kinderhort.grombuehl@t-online.de</a></p>
<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>Petra Lachnit<br>{ORG}<br>Lindleinstr. 20<br>97080 Würzburg</p>
<h2>Verbraucherstreitbeilegung / Universalschlichtungsstelle</h2>
<p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
<h3>Haftung für Inhalte</h3>
<p>Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.</p>
<p>Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.</p>
<h3>Haftung für Links</h3>
<p>Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar.</p>
<p>Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.</p>
<h3>Urheberrecht</h3>
<p>Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.</p>
<p>Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.</p>
</div></div></section>'''
def rechtstext(t):
    """Rechtstexte: § und Abkürzungen nicht vom folgenden Wort trennen."""
    import re as _re
    return _re.sub(r'(§§?|Abs\.|Nr\.|lit\.|Art\.) (?=\S)', '\\1\u00a0', t)
imp = rechtstext(imp)
page("impressum.html", "Impressum", "Impressum des Kath. Kinder- und Jugendhorts Grombühl e. V., Würzburg.", "impressum.html", imp)

# =====================================================================
# DATENSCHUTZ (Vorlage – vom Träger zu prüfen und zu ergänzen)
# =====================================================================
dsg = simple_hero("Datenschutz", "Informationen zum Umgang mit Ihren Daten auf dieser Webseite", "Rechtliches")
dsg += f'''<section class="section"><div class="container"><div class="prose reveal">
<p class="todo-hinweis"><strong>Hinweis für den Träger:</strong> Diese Datenschutzerklärung ist weitgehend ausgefüllt. Offen sind nur noch die markierten Stellen (Hoster, Datum). Bitte den Text vor der Veröffentlichung prüfen lassen, z. B. durch die/den Datenschutzbeauftragte/n des Trägers.</p>
<h2>1. Verantwortliche Stelle</h2>
<p>{ORG}<br>Lindleinstr. 20<br>97080 Würzburg<br>Telefon: 0931 2789892 0<br>E-Mail: <a href="mailto:{MAIL}">{MAIL}</a><br>Vertreten durch: Helmut Burmester</p>
<h2>2. Datenschutz­beauftragte/r</h2>
<p>Katrin Hofmann<br>{ORG}, z. Hd. der Datenschutzbeauftragten<br>Lindleinstr. 20, 97080 Würzburg<br>E-Mail: <a href="mailto:{MAIL}?subject=Datenschutz">{MAIL}</a> (Betreff „Datenschutz“)</p>
<p>Als katholische Einrichtung unterliegen wir dem Gesetz über den Kirchlichen Datenschutz (KDG) in der für das Bistum Würzburg geltenden Fassung.</p>
<h2>3. Hosting und Server-Protokolle</h2>
<p>Diese Webseite wird bei <mark>[Bitte ergänzen: Name und Anschrift des Hosting-Anbieters]</mark> betrieben. Beim Aufruf der Seiten speichert der Server automatisch technisch notwendige Informationen (z. B. IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browsertyp). Diese Daten dienen ausschließlich dem sicheren Betrieb der Webseite und werden nach spätestens 7 Tagen automatisch gelöscht. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren Betrieb der Webseite (§ 6 Abs. 1 lit. g KDG). Mit dem Anbieter besteht ein Vertrag über die Verarbeitung im Auftrag (§ 29 KDG).</p>
<h2>4. Keine Cookies, kein Tracking</h2>
<p>Diese Webseite setzt keine Cookies, verwendet keine Analyse- oder Werbedienste und bindet keine Inhalte von Drittanbietern ein. Schriftarten werden direkt von unserem Server geladen; es findet keine Verbindung zu Google oder anderen Anbietern statt.</p>
<h2>5. Was die Seite in Ihrem eigenen Browser speichert</h2>
<p>Einige Funktionen merken sich Einstellungen nur in Ihrem eigenen Browser (im sogenannten lokalen Speicher). Diese Angaben verlassen Ihr Gerät nicht, wir können sie nicht sehen, und sie werden nicht an uns übertragen:</p>
<ul>
  <li>Termine, die Sie mit „Merken“ markiert haben,</li>
  <li>ob Sie Termine lieber als Liste oder als Kalender sehen,</li>
  <li>ob die ruhige Ansicht („Bewegung aus“) eingeschaltet ist,</li>
  <li>die zuletzt angesehenen Seiten (für die Suche),</li>
  <li>das Datum Ihres letzten Besuchs (damit neue Termine und Elternbriefe markiert werden können).</li>
</ul>
<p>Damit die Seite auch ohne Internetverbindung erreichbar bleibt, legt Ihr Browser außerdem eine Kopie der Seiten an. Sie können all das jederzeit in den Einstellungen Ihres Browsers löschen („Websitedaten löschen“). Das Speichern ist für die von Ihnen gewünschten Funktionen erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG).</p>
<h2>6. Kontakt per <span class="nw">E-Mail</span> und Telefon</h2>
<p>Wenn Sie uns per E-Mail oder Telefon kontaktieren (z. B. für eine Krankmeldung oder Platzanfrage), verarbeiten wir Ihre Angaben ausschließlich zur Bearbeitung Ihres Anliegens (§ 6 Abs. 1 lit. c KDG). Die Knöpfe „Kind krankmelden“, „Platz anfragen“ und ähnliche öffnen lediglich Ihr eigenes E-Mail-Programm mit einem vorbereiteten Text; über diese Webseite selbst werden keine Daten übertragen oder gespeichert. Gleiches gilt für „Teilen“ und „Kopieren“: Diese nutzen nur die Funktionen Ihres eigenen Geräts.</p>
<h3>Bewerbungen</h3>
<p>Wenn Sie sich per E-Mail bei uns bewerben, verarbeiten wir Ihre Angaben und Unterlagen nur, um über Ihre Bewerbung zu entscheiden (§ 53 KDG). Sie werden nur den Personen zugänglich gemacht, die an der Auswahl beteiligt sind. Kommt keine Anstellung zustande, löschen wir Ihre Unterlagen spätestens <mark>[Frist ergänzen, üblich sind 6 Monate]</mark> nach Abschluss des Verfahrens, außer Sie willigen in eine längere Aufbewahrung ein. Bitte beachten Sie: Eine normale E-Mail ist auf dem Weg nicht verschlüsselt.</p>
<h2>7. Externe Links</h2>
<p>Die Links „Route öffnen“, „Route planen“, „Apple Karten“, „Google Maps“ und „OpenStreetMap“ öffnen die Wegbeschreibung beim jeweiligen Kartendienst (Apple, Google bzw. OpenStreetMap Foundation). Erst wenn Sie einen davon anklicken, wird eine Verbindung zu diesem Anbieter hergestellt; dort gelten dessen Datenschutzbestimmungen. Auf dieser Webseite selbst ist keine Karte eingebunden: Der Kartenausschnitt auf der Kontaktseite ist ein Bild, das auf unserem eigenen Server liegt. Beim Anzeigen wird keine Verbindung zu OpenStreetMap hergestellt.</p>
<h2>8. Ihre Rechte</h2>
<p>Sie haben das Recht auf Auskunft (§ 17 KDG), Berichtigung (§ 18 KDG), Löschung (§ 19 KDG), Einschränkung der Verarbeitung (§ 20 KDG), Datenübertragbarkeit (§ 22 KDG) sowie ein Widerspruchsrecht (§ 23 KDG). Wenden Sie sich dazu einfach an die oben genannte verantwortliche Stelle.</p>
<p>Zudem können Sie sich bei der zuständigen kirchlichen Datenschutzaufsicht beschweren (§ 48 KDG):<br>Katholisches Datenschutzzentrum Bayern (KdöR)<br>Datenschutzaufsicht für die bayerischen (Erz-)Diözesen<br>Vordere Sterngasse 1, 90402 Nürnberg<br>Telefon: 0911 47774050 · E-Mail: post@kdsz.bayern</p>
<p class="muted">Stand: <mark>[Datum ergänzen]</mark></p>
</div></div></section>'''
dsg = rechtstext(dsg)
# Inhaltsverzeichnis aus den nummerierten Überschriften
_dz = []
def _dz_h2(m):
    _dz.append(re.sub("&shy;|\u00ad", "", m.group(1)))
    return f'<h2 id="ds-{len(_dz)}">{m.group(1)}</h2>'
dsg = re.sub(r"<h2>(\d+\. .*?)</h2>", _dz_h2, dsg)
_dz_liste = "".join(f'<li><a href="#ds-{i}"><span>{h}</span></a></li>' for i, h in enumerate(_dz, 1))
dsg = dsg.replace('<h2 id="ds-1">', f'<details class="inhalt no-print"><summary>Inhalt <small>{len(_dz)} Abschnitte</small></summary><ul>{_dz_liste}</ul></details><h2 id="ds-1">', 1)
page("datenschutz.html", "Datenschutz", "Datenschutzerklärung des Kath. Kinder- und Jugendhorts Grombühl e. V., Würzburg.", "datenschutz.html", dsg)

# =====================================================================
# FEHLERSEITE (404)
# =====================================================================
nf = f'''<section class="section e404">
  <div class="container">
    <div class="e404-card">
      <svg class="e404-kette" viewBox="0 0 600 90" aria-hidden="true"><path d="M0 8 Q300 52 600 38" fill="none" stroke="#D4B5B0" stroke-width="2"/><path class="kf" d="M6.0 8.9 L60.7 16.1 L33.3 46.5 Z" fill="#F3F8F7"/><path class="kf" d="M72.7 17.6 L127.3 23.7 L100.0 54.7 Z" fill="#D4B5B0"/><path class="kf" d="M139.3 25.0 L194.0 30.0 L166.7 61.5 Z" fill="#1E3B44"/><path class="kf" d="M206.0 30.9 L260.7 34.8 L233.3 66.9 Z" fill="#F3F8F7"/><path class="kf" d="M272.7 35.5 L327.3 38.3 L300.0 70.9 Z" fill="#D4B5B0"/><path class="kf fehlt" id="e404-luecke" d="M339.3 38.7 L394.0 40.3 L366.7 73.5 Z" fill="#1E3B44"/><path class="kf" d="M406.0 40.6 L460.7 41.0 L433.3 74.8 Z" fill="#F3F8F7"/><path class="kf" d="M472.7 41.0 L527.3 40.3 L500.0 74.7 Z" fill="#D4B5B0"/><path class="kf" d="M539.3 40.1 L594.0 38.3 L566.7 73.2 Z" fill="#1E3B44"/></svg>
      <div class="num4" role="img" aria-label="404"><span>4</span><i aria-hidden="true"></i><span>4</span></div>
      <h1>Diese Seite gibt es leider nicht (mehr).</h1>
      <p>Unsere Webseite ist neu, manche alten Adressen gibt es nicht mehr. Hier geht es weiter:</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="index.html">{icon("home", 20)} Zur Startseite</a>
        <a class="btn btn-primary" href="kontakt.html#krank">{icon("phone", 20)} Kind krankmelden</a>
        <button class="btn btn-ghost js-search" type="button">{icon("search", 20)} Suchen</button>
      </div>
      <button type="button" class="e404-wimpel" aria-label="Heruntergefallenen Wimpel wieder aufhängen"><svg viewBox="0 0 54 38" aria-hidden="true"><path d="M0 0 L54 0 L27 38Z" fill="#1E3B44"/></svg></button>
    </div>
  </div>
</section>'''
# =====================================================================
# LEICHTE SPRACHE (02.12.2026) – nur Angaben, die auch auf den anderen Seiten stehen
# =====================================================================
leicht = leichte_sprache.leicht_seite(icon, KRANK_MAIL, PLATZ_MAIL, SITE)
page("leichte-sprache.html", "Leichte Sprache", "Der Kath. Kinder- und Jugendhort Grombühl in Würzburg in Leichter Sprache: Kinderkrippe, Kindergarten, Kinderhort, Öffnungszeiten, Krankmelden und Platz anfragen.", "leichte-sprache.html", leicht, theme="seite-leicht")
page("sprachen.html", "Sprachen · Languages", "Kath. Kinder- und Jugendhort Grombühl, Würzburg: short information in English, Türkçe, العربية, Українська, Русский, Română, Polski, فارسی.", "sprachen.html", leichte_sprache.sprachen_seite(icon, KRANK_MAIL, PLATZ_MAIL, SITE), theme="seite-leicht")

page("404.html", "Seite nicht gefunden", "Diese Seite gibt es leider nicht.", "", nf, head='\n<meta name="robots" content="noindex">\n<base href="/">')
PAGES_WRITTEN.remove("404.html")

# ---------- Einblicke ins Haus (gemeinsame Galerie mit Filter) ----------
def einblicke():
    pick = [("krippe", "Krippe", krippe_tour[:4]), ("kiga", "Kindergarten", kiga_tour[:4]), ("hort", "Hort", hort_tour[:4])]
    figs = []
    for k in range(4):
        for key, name, items in pick:
            if k < len(items):
                im, t, sub = items[k]
                figs.append(f'<figure class="gal-item" data-cat="{key}"><button type="button" data-full="{im}" data-group="einblicke" data-title="{e(t)}" data-text="{e(name + " – " + sub)}" aria-label="{e(t)} – {e(sub)}, {name} (Bild vergrößern)">{img(im, t + " – " + sub, sizes="(max-width: 700px) 50vw, 25vw")}</button><figcaption>{name}</figcaption></figure>')
    chips = "".join(f'<button type="button" data-cat="{k}" aria-pressed="{"true" if k == "alle" else "false"}">{n}</button>' for k, n in [("alle", "Alle"), ("krippe", "Krippe"), ("kiga", "Kindergarten"), ("hort", "Hort")])
    return section("einblicke", "Einblicke", "Ein Blick in alle drei Bereiche", "Wählen Sie einen Bereich – die Fotos sortieren sich neu. Ein Klick vergrößert das Bild.",
                   f'<div class="gal-chips no-print" role="group" aria-label="Bereich wählen">{chips}</div><div class="gal-grid">{"".join(figs)}</div>')

# ---------- Alle häufigen Fragen für den Fragen-Helfer ----------
FAQ_ALLE = []
for _pg, _name in [("kinderkrippe.html", "Kinderkrippe"), ("kindergarten.html", "Kindergarten"), ("kinderhort.html", "Kinderhort")]:
    _h = open(os.path.join(W, _pg), encoding="utf-8").read()
    for _q, _a in re.findall(r'<details class="reveal"><summary>(.*?)</summary><div><p>(.*?)</p></div></details>', _h, flags=re.S):
        FAQ_ALLE.append({"q": html.unescape(re.sub(r"<[^>]+>", "", _q)), "a": html.unescape(re.sub(r"<[^>]+>", "", _a)), "u": _pg + "#fragen", "b": _name})

# ---------- Kontakt fürs Adressbuch (.vcf) ----------
VCF_NUMMERN = [("Zentrale", "+4993127898920")]
for _lab, _num in re.findall(r'<li><span>([^<]+)</span><a href="tel:([^"]+)">', open(os.path.join(W, "kontakt.html"), encoding="utf-8").read()):
    if (_lab, _num) not in VCF_NUMMERN and _num != "+4993127898920": VCF_NUMMERN.append((_lab, _num))
_v = ["BEGIN:VCARD", "VERSION:3.0", "N:;;;;", "FN:Kinderhort Grombühl", f"ORG:{ORG}", f"EMAIL;TYPE=WORK:{MAIL}",
      "ADR;TYPE=WORK:;;Lindleinstraße 20;Würzburg;;97080;Deutschland", f"URL:{SITE}", "X-ABShowAs:COMPANY"]
for _i, (_lab, _num) in enumerate(VCF_NUMMERN, 1):
    _v += [f"item{_i}.TEL:{_num}", f"item{_i}.X-ABLabel:{_lab}"]
_v.append("END:VCARD")
with open(os.path.join(W, "downloads/kinderhort-grombuehl.vcf"), "w", encoding="utf-8", newline="") as f:
    f.write("\r\n".join(_v) + "\r\n")

# ---------- Web-App-Manifest („Als App auf den Startbildschirm“) ----------
with open(os.path.join(W, "manifest.webmanifest"), "w", encoding="utf-8") as f:
    json.dump({"name": ORG, "short_name": "Kinderhort", "description": "Termine, Schließtage, Krankmeldung und Kontakt des Kinderhorts Grombühl.",
               "lang": "de", "start_url": "./index.html", "scope": "./", "display": "standalone", "background_color": "#A8C5C0", "theme_color": "#A8C5C0",
               "icons": [{"src": "img/app-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "img/app-512.png", "sizes": "512x512", "type": "image/png"},
                         {"src": "img/app-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}],
               "shortcuts": [{"name": "Kind krankmelden", "short_name": "Krankmelden", "url": "./kontakt.html#krank", "icons": [{"src": "img/app-192.png", "sizes": "192x192"}]},
                             {"name": "Termine", "url": "./aktuelles.html#termine", "icons": [{"src": "img/app-192.png", "sizes": "192x192"}]},
                             {"name": "Durchwahlen", "url": "./kontakt.html#durchwahl-finden", "icons": [{"src": "img/app-192.png", "sizes": "192x192"}]}]},
              f, ensure_ascii=False, indent=1)

# ---------- Suchindex (Schnellsuche, Strg+K) ----------
def _bereich(page, name, extra):
    secs = [("ueberblick", "Zielgruppe & Öffnungszeiten", "alter uhrzeit zeiten wann geöffnet"),
            ("raeume", "Räumlichkeiten", "räume gruppenraum turnraum weißer raum garten gruppen"),
            ("rundgang", "Virtueller Rundgang", "fotos bilder galerie ansehen"),
            ("tagesablauf", "Tagesablauf", "ablauf bringzeit abholzeit abholen " + ("hausaufgaben" if name == "Kinderhort" else "mittagsschlaf")),
            ("auszeichnung", "Das zeichnet uns aus", "vorteile besonderheiten konzept fachkraft"),
            ("fragen", "Häufige Fragen", "faq fragen antworten windeln eingewöhnung brotzeit krank ferien katholisch"),
            ("anmeldung", "Platz anfragen & Kennenlernen", "anmeldung anmelden platz anfragen kennenlernen besichtigung aufnahme"),
            ("ferienplan", "Schließtage", "ferien ferienplan schließtage urlaub geschlossen")]
    out = [(name, "Bereich", page, extra)]
    zu = {"Kinderkrippe": "zur Kinderkrippe", "Kindergarten": "zum Kindergarten", "Kinderhort": "zum Kinderhort"}
    # gleiche Titel in allen drei Bereichen: bei den Fragen wie die Überschrift auf der Seite („Häufige Fragen zur Kinderkrippe“)
    schl = {"Kinderkrippe": "Schließtage der Kinderkrippe", "Kindergarten": "Schließtage des Kindergartens", "Kinderhort": "Schließtage des Kinderhorts"}
    out += [((f"{t} {zu[name]}" if a == "fragen" else schl[name] if a == "ferienplan" else t), name, f"{page}#{a}", k) for a, t, k in secs]
    return out

SUCHE = [("Startseite", "Überblick", "index.html", "home start willkommen")]
SUCHE += _bereich("kinderkrippe.html", "Kinderkrippe", "krippe baby kleinkind 11 monate sonnengruppe sternengruppe u3")
SUCHE += _bereich("kindergarten.html", "Kindergarten", "kiga 3 jahre vorschule bärengruppe bienengruppe spatzengruppe englisch")
SUCHE += _bereich("kinderhort.html", "Kinderhort", "hort schulkind schule hausaufgaben ferienbetreuung mittagsbetreuung")
SUCHE += [("Arbeiten bei uns", "Kontakt", "kontakt.html#arbeiten", "arbeiten job jobs stelle stellen stellenangebot bewerbung bewerben praktikum ausbildung erzieher erzieherin kinderpfleger kinderpflegerin karriere mitarbeiten")]
SUCHE += [
    ("Zusammenarbeit mit den Schulen", "Kinderhort", "kinderhort.html#schulen", "schule josefschule grundschule"),
    ("Aktuelle Termine", "Aktuelles", "aktuelles.html#termine", "termine veranstaltungen kalender weihnachtsmarkt nikolaus martin"),
    ("Elternbriefe", "Aktuelles", "aktuelles.html#elternbrief", "brief briefe eltern elternbrief archiv überstunden schließzeit"),
    ("Was möchten Sie tun?", "Downloads · Formular-Lotse", "downloads.html#lotse", "formular welches formular medikamente krank lotse hilfe"),
    ("Neu bei uns", "Die ersten Wochen", "neu-bei-uns.html", "neu erster tag eingewöhnung mitbringen platz bekommen anfang start"),
    ("Kalender abonnieren", "Downloads", "downloads.html#abo", "abo abonnieren webcal kalender automatisch outlook google iphone"),
    ("Fragen Sie einfach", "Kontakt · Schnelle Antwort", "kontakt.html#frag", "frage antwort hilfe chat"),
    ("Speiseplan", "Aktuelles · Küche", "aktuelles.html#speiseplan", "speiseplan essen mittagessen menü küche kochen heute gibt es"),
    ("Schließtage", "Aktuelles", "aktuelles.html#ferienplan", "ferien ferienplan schließtage urlaub geschlossen weihnachten ostern pfingsten sommer"),
    ("Downloads", "Unterlagen", "downloads.html", "pdf formulare unterlagen herunterladen"),
    ("KinderhortABC", "Download · PDF", "downloads/HortABC.pdf", "hort abc infos a bis z"),
    ("KrippenABC", "Download · PDF", "downloads/KrippenABC.pdf", "krippe krippen abc infos a bis z"),
    ("KindergartenABC", "Download · PDF", "downloads/KindergartenABC.pdf", "kindergarten kiga abc infos a bis z"),
    ("Medikamentenvereinbarung", "Download · PDF", "downloads/Medikamentenvereinbarung.pdf", "medikamente formular arznei"),
    ("Schließtage als PDF", "Download · PDF", "downloads/Ferienplan_2026_27.pdf", "ferien ferienplan schließtage aushang"),
    ("Kalenderdateien", "Downloads", "downloads.html#kalender", "ics kalender handy termine schließtage"),
    ("Kontakt aufs Handy speichern", "Kontakt · Adressbuch", "kontakt.html#anschrift", "adressbuch kontakt speichern vcard visitenkarte handy telefonbuch"),
    ("Kontakt & Durchwahlen", "Telefon, E-Mail, Anschrift", "kontakt.html", "telefon telefonnummer anrufen email mail adresse anschrift anfahrt lindleinstraße sternengruppe sonnengruppe bienengruppe spatzengruppe bärengruppe"),
    ("Kind krankmelden", "Vorbereitete E-Mail", "kontakt.html#krank", "krank krankmeldung abwesend fehlt entschuldigen"),
    ("Platz anfragen", "Vorbereitete E-Mail", "kontakt.html#platz", "anmeldung anmelden platz kitaplatz bewerbung aufnahme"),
    ("Impressum", "Rechtliches", "impressum.html", "impressum verein vorstand"),
    ("Datenschutz", "Rechtliches", "datenschutz.html", "datenschutz dsgvo kdg cookies"),
    ("Sprachen · Languages", "Übersetzen · Translate", "sprachen.html", "sprachen languages english türkçe arabisch ukrainisch russisch rumänisch polnisch persisch farsi übersetzen translate"),
    ("Leichte Sprache", "Einfach erklärt", "leichte-sprache.html", "leichte sprache einfache sprache einfach erklärt verstehen"),
]

# ---------- Daten für Status-Anzeige (js/daten.js) ----------
kita = {
    "schliesszeiten": [{"name": r["Anlass"], "von": d(r["erster Schließtag"]).isoformat(), "bis": d(r["letzter Schließtag"]).isoformat(), "tage": int(r["Schließtage"])} for r in SCHLIESSTAGE],
    "feiertage": [{"datum": d(r["Datum"]).isoformat(), "name": r["Feiertag"]} for r in FEIERTAGE],
    "planEnde": (d(SCHLIESSTAGE[-1]["wieder geöffnet"]) if SCHLIESSTAGE else dt.date(_KJ + 1, 8, 31)).isoformat(),
    "oeffnung": "06:45", "schluss": "18:00",
    "speiseplanBis": d(SPEISEPLAN[-1]["Datum"]).isoformat() if SPEISEPLAN else "",
    "termine": [{"von": d(r["von"]).isoformat(), "bis": d(r["bis"] or r["von"]).isoformat(), "titel": r["Titel"], "text": r["Beschreibung"], "bereich": r.get("_b", [])} for r in TERMINE],
    "suche": [{"t": t, "s": sub, "u": u, "k": k} for t, sub, u, k in SUCHE],
    "glossar": GLOSSAR,
    "faq": FAQ_ALLE,
    "dringend": [{"von": d(r["von"]).isoformat(), "bis": d(r["bis"] or r["von"]).isoformat(), "text": r["Text"]} for r in DRINGEND],
}
with open(os.path.join(W, "js/daten.js"), "w", encoding="utf-8") as f:
    f.write("/* Automatisch erzeugt aus daten/*.csv – nicht von Hand ändern, sondern build.py ausführen. */\n")
    f.write("window.KITA = " + json.dumps(kita, ensure_ascii=False, indent=1) + ";\n")

# ---------- Kalenderdateien (.ics) ----------
def ics(events, name, slug):
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    def esc(t): return t.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\n", "\\n")
    out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kinderhort Grombuehl//Webseite//DE", "CALSCALE:GREGORIAN",
           "METHOD:PUBLISH", f"X-WR-CALNAME:{esc(name)}", "X-WR-TIMEZONE:Europe/Berlin"]
    for i, (start, end, title, desc) in enumerate(events):
        out += ["BEGIN:VEVENT", f"UID:{slug}-{start:%Y%m%d}-{i}@kinderhort-grombuehl.de", f"DTSTAMP:{stamp}",
                f"DTSTART;VALUE=DATE:{start:%Y%m%d}", f"DTEND;VALUE=DATE:{end + dt.timedelta(days=1):%Y%m%d}",
                f"SUMMARY:{esc(title)}", f"DESCRIPTION:{esc(desc)}", "TRANSP:TRANSPARENT",
                "BEGIN:VALARM", "ACTION:DISPLAY", f"DESCRIPTION:Morgen: {esc(title)}", "TRIGGER:-PT6H", "END:VALARM", "END:VEVENT"]
    out.append("END:VCALENDAR")
    def falten(z):
        """Zeilen über 75 Bytes nach RFC 5545 umbrechen (Fortsetzung beginnt mit einem Leerzeichen)."""
        teile, akt = [], ""
        for ch in z:
            grenze = 75 if not teile else 74
            if len((akt + ch).encode("utf-8")) > grenze:
                teile.append(akt); akt = ch
            else:
                akt += ch
        teile.append(akt)
        return "\r\n ".join(teile)
    return "\r\n".join(falten(z) for z in out) + "\r\n"

with open(os.path.join(W, "downloads/schliesstage.ics"), "w", encoding="utf-8", newline="") as f:
    f.write(ics([(d(r["erster Schließtag"]), d(r["letzter Schließtag"]), f"Kita geschlossen ({r['Anlass']})",
                  f"Kinderkrippe, Kindergarten und Kinderhort geschlossen. Wieder geöffnet am {r['wieder geöffnet']}.") for r in SCHLIESSTAGE],
                "Kinderhort Grombühl – Schließtage", "schliesstag"))
with open(os.path.join(W, "downloads/termine.ics"), "w", encoding="utf-8", newline="") as f:
    f.write(ics([(d(r["von"]), d(r["bis"] or r["von"]), r["Titel"], r["Beschreibung"]) for r in TERMINE],
                "Kinderhort Grombühl – Termine", "termin"))

# ---------- SEO: sitemap.xml, robots.txt ----------
today = dt.date.today().isoformat()
with open(os.path.join(W, "sitemap.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
    for pg in PAGES_WRITTEN:
        f.write(f"  <url><loc>{SITE}{'' if pg == 'index.html' else pg}</loc><lastmod>{today}</lastmod></url>\n")
    f.write("</urlset>\n")
with open(os.path.join(W, "robots.txt"), "w", encoding="utf-8") as f:
    f.write(f"User-agent: *\nAllow: /\nDisallow: /entwurf/\nDisallow: /daten/\n\nSitemap: {SITE}sitemap.xml\n")

# ---------- Service Worker: schnelle Wiederbesuche, auch bei schlechtem Netz ----------
SW = '''/* Automatisch erzeugt von build.py */
const CACHE = "kita-__VERSION__";
/* Beim Einrichten gleich alle Seiten, Schrift, CSS und JS speichern – so geht die Seite auch beim ersten Besuch offline */
const VORAB = __VORAB__;
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE)
  .then((c) => Promise.all(VORAB.map((u) => c.add(u).catch(() => null))))
  .then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  const fresh = () => fetch(req).then((res) => {
    if (res.ok && res.type === "basic" && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  });
  if (req.mode === "navigate") {
    /* Seiten: immer aktuell, Kopie nur als Rückfall ohne Netz */
    e.respondWith(fresh().catch(() => caches.match(req).then((r) => r || caches.match("index.html"))));
  } else {
    /* Bilder, Schriften, CSS, JS: sofort aus dem Speicher, im Hintergrund auffrischen */
    /* ohne Netz notfalls auch die vorab gespeicherte Datei ohne ?v=… nehmen */
    e.respondWith(caches.match(req).then((hit) => { const net = fresh().catch(() => hit || caches.match(req, { ignoreSearch: true })); return hit || net; }));
  }
});
'''
with open(os.path.join(W, "sw.js"), "w", encoding="utf-8") as f:
    _start = open(os.path.join(W, "index.html"), encoding="utf-8").read()
    _vorab = sorted(f2 for f2 in os.listdir(W) if f2.endswith(".html") and f2 != "vorschau.html")
    _vorab += sorted(set(re.findall(r'(?:href|src)="((?:css|js|fonts)/[^"]+)"', _start)))
    f.write(SW.replace("__VERSION__", dt.datetime.now().strftime("%Y%m%d%H%M")).replace("__VORAB__", json.dumps(_vorab)))

# Favicon
with open(os.path.join(W, "img/favicon.svg"), "w", encoding="utf-8") as f:
    f.write(FAVICON_SVG)
print("ok")

# ---------- css/erzeugt.css: Vorschaubilder, Wortwolke, Reihenfolgen (statt style-Attributen, CSP ohne 'unsafe-inline') ----------
with open(os.path.join(W, "css/erzeugt.css"), "w", encoding="utf-8") as f:
    f.write("/* Automatisch erzeugt von build.py – nicht von Hand ändern. */\n")
    for src, b64 in sorted(_lqip.items()):
        f.write(f'.lq-{re.sub(r"[^a-z0-9]", "-", os.path.basename(src)[:-4].lower())} {{ background-image: url(data:image/webp;base64,{b64}); }}\n')
    for i in range(12):
        f.write(f".kurz li:nth-child({i + 1}) {{ --i: {i}; }}\n")
    for i, (w, z, x, y) in enumerate(WORDS):
        f.write(f".word-cloud span:nth-child({i + 1}) {{ left: {x}%; top: {y}%; font-size: {z}rem; --d: {i * -0.45:.2f}s; }}\n")


# ---------- Wissen für den Fragen-Helfer (js/wissen.js): alle Texte der Seiten in Abschnitten, 13.12.2026 ----------
def _wissen():
    """Sammelt die sichtbaren Texte der Seiten (Absätze, Listen, Tabellenzeilen) mit Seite, Überschrift und Sprungmarke.
    Der Fragen-Helfer auf der Kontaktseite antwortet daraus – nur mit dem, was wirklich auf der Webseite steht."""
    from html.parser import HTMLParser
    SEITEN = {"index.html": "Startseite", "kinderkrippe.html": "Kinderkrippe", "kindergarten.html": "Kindergarten", "kinderhort.html": "Kinderhort",
              "aktuelles.html": "Aktuelles", "kontakt.html": "Kontakt", "downloads.html": "Downloads", "neu-bei-uns.html": "Neu bei uns", "impressum.html": "Impressum"}
    BLOCK = {"p", "li", "dd", "dt", "td", "th", "figcaption", "summary", "blockquote", "h1", "h2", "h3", "h4", "tr", "label", "div", "figure", "article", "ul", "ol", "table"}
    WEG = {"script", "style", "svg", "button", "nav", "form", "select", "template", "noscript", "dialog", "kbd", "label"}
    WEG_KLASSE = ("subnav", "sf", "ask", "visually-hidden", "sr-only", "no-print", "tb-knopf", "story", "lightbox", "kb-pause", "sticky-title", "frag-weiter", "zk-zitat", "faq-empty", "faq-search")
    class P(HTMLParser):
        def __init__(self, datei):
            super().__init__(convert_charrefs=True); self.d = datei; self.stapel = []; self.aus = 0; self.inmain = False
            self.id = ""; self.h2 = ""; self.h3 = ""; self.buf = []; self.teile = []; self.hbuf = None; self.frage = None; self.dt = ""
        def handle_starttag(self, tag, a):
            a = dict(a); kl = a.get("class", "") or ""
            if tag == "main": self.inmain = True
            void = tag in ("br", "img", "input", "wbr", "hr", "source", "meta", "link")
            weg = (tag in WEG and not (tag == "button" and "term" in kl.split())) or a.get("aria-hidden") == "true" or "hidden" in a or any(k in kl.split() for k in WEG_KLASSE)
            if not void: self.stapel.append((tag, weg))
            if weg and not void: self.aus += 1   # leere Elemente (z. B. <img hidden>) haben kein Ende-Tag
            if tag == "section" and a.get("id"): self.id = a["id"]; self.h2 = ""; self.h3 = ""
            if tag in ("h2", "h3") and not self.aus: self.flush(); self.hbuf = []
            elif tag == "summary" and not self.aus: self.flush(); self.hbuf = []   # Häufige Fragen: Frage und Antwort gehören zusammen
            elif tag in BLOCK: self.flush()
            if tag in ("br", "a", "span", "small", "strong", "b", "time", "button"): (self.hbuf if self.hbuf is not None else self.buf).append(" ")
        def handle_endtag(self, tag):
            if tag == "main": self.flush(); self.inmain = False
            while self.stapel:
                t, weg = self.stapel.pop()
                if weg: self.aus -= 1
                if t == tag: break
            if tag in ("h2", "h3", "summary") and self.hbuf is not None:
                h = re.sub(r"\s+", " ", "".join(self.hbuf)).strip(); self.hbuf = None
                if tag == "h2": self.h2, self.h3 = h, ""
                elif tag == "summary": self.frage = h if h.endswith("?") else (self.h2 + " › " + h if self.h2 else h)
                else: self.h3 = h
            elif tag == "details": self.flush(); self.frage = None
            elif tag == "dt" and self.d == "kontakt.html": self.dt = re.sub(r"\s+", " ", "".join(self.buf)).strip(); self.buf = []   # „Parken“, „Haltestelle“: gehört vor die Angabe dahinter
            elif tag == "dd" and self.dt: self.buf.insert(0, self.dt + ": "); self.dt = ""; self.flush()
            elif tag in BLOCK: self.flush()
            elif tag in ("a", "span", "small", "strong", "b", "time", "button"): (self.hbuf if self.hbuf is not None else self.buf).append(" ")
        def handle_data(self, t):
            if not self.inmain or self.aus: return
            (self.hbuf if self.hbuf is not None else self.buf).append(t)
        def flush(self):
            x = re.sub(r"\s+([,.;:!?)“])", r"\1", re.sub(r"([„(])\s+", r"\1", re.sub(r"\s+", " ", "".join(self.buf)))).strip(); self.buf = []
            if (len(x) < 12 and not re.match(r"^(ab |bis )?\d{1,2}:\d{2}", x) and not (self.id == "tagesablauf" and len(x) >= 4)) or not self.inmain or self.id in ("speiseplan", "termine"): return  # Termine und Speiseplan kommen aktuell aus den Tabellen
            h = self.frage or self.h2 + (" › " + self.h3 if self.h3 and self.h3 != self.h2 else "")
            self.teile.append((h, self.d + ("#" + self.id if self.id else ""), x, bool(self.frage) and self.frage.endswith("?")))
    alle = []
    for datei, name in SEITEN.items():
        pfad = os.path.join(W, datei)
        if not os.path.exists(pfad): continue
        p = P(datei); p.feed(open(pfad, encoding="utf-8").read()); p.flush()
        # Zusammenhängendes unter derselben Überschrift zu Absätzen bis etwa 600 Zeichen bündeln, Doppeltes weglassen
        gesehen = set()
        for h, u, x, frage in p.teile:
            if x in gesehen and len(x) >= 20: continue   # kurze Einträge (Uhrzeiten) dürfen mehrfach vorkommen
            gesehen.add(x)
            if alle and alle[-1]["u"] == u and alle[-1]["h"] == h and alle[-1]["s"] == name and len(alle[-1]["x"]) + len(x) < 600:
                alle[-1]["x"] += ("" if alle[-1]["x"].endswith((".", "!", "?", ":", "…")) else ".") + " " + x
            else:
                alle.append(dict({"s": name, "h": h, "u": u, "x": x}, **({"f": 1} if frage else {})))
    with open(os.path.join(W, "js/wissen.js"), "w", encoding="utf-8") as f:
        f.write("/* Automatisch erzeugt von build.py aus den Seiten – nicht von Hand ändern. Für die Suche und den Fragen-Helfer auf der Kontaktseite. */\n")
        f.write("window.KITA_WISSEN = " + json.dumps(alle, ensure_ascii=False, separators=(",", ":")) + ";\n")
    # nur die Kontaktseite braucht das Wissen
    k = os.path.join(W, "kontakt.html"); t = open(k, encoding="utf-8").read()
    if "js/wissen.js" not in t:
        t = t.replace('<script src="js/main.js', '<script src="js/wissen.js" defer></script>\n<script src="js/main.js', 1)
        open(k, "w", encoding="utf-8").write(t)
_wissen()

# ---------- css/dunkel.css: Dunkelmodus, automatisch aus style.css abgeleitet ----------
import dunkel as _dunkel
with open(os.path.join(W, "css/dunkel.css"), "w", encoding="utf-8") as f:
    f.write(_dunkel.erzeuge(open(os.path.join(W, "css/style.css"), encoding="utf-8").read()))

def _versionen():
    """Hängt an CSS/JS eine Versionsnummer (?v=…), damit Browser nach jeder Änderung sofort die neue Fassung laden."""
    import glob, hashlib
    dateien = ["css/style.css", "css/erzeugt.css", "css/dunkel.css", "js/main.js", "js/daten.js", "js/wissen.js"]
    v = {d: hashlib.md5(open(os.path.join(W, d), "rb").read()).hexdigest()[:8] for d in dateien}
    for f in glob.glob(os.path.join(W, "*.html")):
        if os.path.basename(f).startswith("vorschau"): continue
        t = open(f, encoding="utf-8").read()
        t2 = re.sub(r'((?:href|src)=")(' + "|".join(re.escape(d) for d in dateien) + r')(?:\?v=[0-9a-f]+)?"', lambda m: m.group(1) + m.group(2) + "?v=" + v[m.group(2)] + '"', t)
        if t2 != t: open(f, "w", encoding="utf-8").write(t2)
_versionen()

def _neuer_tab_hinweis():
    """Links, die einen neuen Tab öffnen, sagen das Vorlesehilfen an (UX-Prüfung 12.12.2026)."""
    import glob
    HINWEIS = "(öffnet neuen Tab)"
    def tausch(m):
        tag, inner = m.group(1), m.group(2)
        if HINWEIS in tag or HINWEIS in inner:
            return m.group(0)
        if 'aria-label="' in tag:
            tag = re.sub(r'aria-label="([^"]*)"', lambda x: f'aria-label="{x.group(1)} {HINWEIS}"', tag, count=1)
            return f"{tag}{inner}</a>"
        return f'{tag}{inner}<span class="visually-hidden" lang="de"> {HINWEIS}</span></a>'
    for f in sorted(glob.glob(os.path.join(W, "*.html"))):
        if os.path.basename(f).startswith(("vorschau", "google")): continue
        s = open(f, encoding="utf-8").read()
        s2 = re.sub(r'(<a [^>]*target="_blank"[^>]*>)(.*?)</a>', tausch, s, flags=re.S)
        if s2 != s:
            open(f, "w", encoding="utf-8").write(s2)
_neuer_tab_hinweis()

def _sicherheits_pruefung():
    import glob
    erlaubt = {_sha(INLINE_JS), _sha(DUNKEL_JS), _sha(SPEC_RULES)}
    for f in sorted(glob.glob(os.path.join(W, "*.html"))):
        n = os.path.basename(f)
        if n.startswith(("vorschau", "google")): continue
        t = open(f, encoding="utf-8").read()
        if re.search(r'\sstyle="', t): _melde("Sicherheit", n, None, "eingebettete Gestaltung (style=…) – wird von der CSP blockiert")
        if re.search(r'\son[a-z]+="', t): _melde("Sicherheit", n, None, "eingebetteter Ereignis-Code (on…=) – wird von der CSP blockiert")
        for body in re.findall(r"<script(?![^>]*\b(?:src=|type=\"application/ld\+json\"))[^>]*>(.*?)</script>", t, flags=re.S):
            if _sha(body) not in erlaubt: _melde("Sicherheit", n, None, "eingebettetes Skript ohne Freigabe in der CSP")
        for href in re.findall(r'<a [^>]*target="_blank"[^>]*>', t):
            if "noopener" not in href: _melde("Sicherheit", n, None, "Link mit target=_blank ohne rel=noopener")
_sicherheits_pruefung()

# ---------- Link-Prüfung: fehlen Dateien oder Sprungziele? ----------
def _link_pruefung():
    import glob, html as _h
    from urllib.parse import unquote
    seiten = {os.path.basename(f): open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(W, "*.html"))}
    ids = {n: set(re.findall(r'\sid="([^"]+)"', t)) for n, t in seiten.items()}
    for n, t in sorted(seiten.items()):
        if n.startswith(("vorschau", "google")): continue
        t = re.sub(r"<script\b[^>]*>.*?</script>", "", t, flags=re.S)
        for attr, ziel in re.findall(r'\s(href|src)="([^"]+)"', t):
            ziel = _h.unescape(ziel)
            if re.match(r"^([a-z][a-z0-9+.-]*:|//)", ziel): continue
            pfad, _, anker = ziel.partition("#")
            pfad = unquote(pfad.split("?")[0])
            if pfad and not os.path.exists(os.path.join(W, pfad)):
                _melde("Link", n, None, f"„{pfad}“ fehlt (Datei nicht gefunden)")
                continue
            ziel_seite = os.path.basename(pfad) if pfad else n
            if anker and ziel_seite in ids and anker not in ids[ziel_seite]:
                _melde("Link", n, None, f"Sprungziel „#{anker}“ gibt es auf {ziel_seite} nicht")
_link_pruefung()

# ---------- Upload-Paket: nur öffentliche Dateien (keine Notizen, Tabellen, Entwürfe, Hilfsprogramme) ----------
def _esbuild():
    """esbuild ist optional: im Suchpfad oder über die Umgebungsvariable KITA_ESBUILD."""
    import shutil
    p = os.environ.get("KITA_ESBUILD") or shutil.which("esbuild")
    return p if p and os.path.exists(p) else None
def _verkleinert(pfad):
    import subprocess
    eb = _esbuild()
    if not eb: return None
    try:
        r = subprocess.run([eb, pfad, "--minify", "--log-level=error", "--charset=utf8"], capture_output=True, timeout=60)
        return r.stdout if r.returncode == 0 and r.stdout else None
    except Exception:
        return None

def _upload_paket():
    import zipfile
    ziel = os.path.join(os.path.dirname(W), "kinderhort-webseite.zip")
    intern_ordner = {"entwurf", "daten", "plans", ".impeccable", "__pycache__", ".git"}
    intern_endung = (".py", ".md", ".csv", ".json", ".zip", ".log", ".sh", ".bat", ".command")
    n = 0; gespart = [0]
    with zipfile.ZipFile(ziel, "w", zipfile.ZIP_DEFLATED) as z:
        for wurzel, ordner, dateien in os.walk(W):
            rel = os.path.relpath(wurzel, W)
            teile = [] if rel == "." else rel.split(os.sep)
            if any(t in intern_ordner or (t.startswith(".") and t != ".well-known") for t in teile):
                ordner[:] = []; continue
            ordner[:] = [o for o in ordner if o not in intern_ordner and (not o.startswith(".") or o == ".well-known")]
            for d in dateien:
                if d.endswith(intern_endung) or d == "vorschau.html" or (d.startswith(".") and d != ".htaccess"):
                    continue
                pfad = os.path.join(wurzel, d)
                ziel_name = os.path.join("kinderhort-website", os.path.relpath(pfad, W))
                klein = _verkleinert(pfad) if d.endswith((".css", ".js")) else None
                if klein is not None:
                    # Rechte wie die übrigen Dateien (lesbar für den Webserver); writestr setzt sonst nur 600 (09.12.2026)
                    info = zipfile.ZipInfo.from_file(pfad, ziel_name); info.compress_type = zipfile.ZIP_DEFLATED
                    z.writestr(info, klein); gespart[0] += os.path.getsize(pfad) - len(klein)
                else: z.write(pfad, ziel_name)
                n += 1
    print(f"Upload-Paket: {n} Dateien in {os.path.basename(ziel)} (ohne Notizen, Tabellen, Entwürfe)"
          + (f", CSS/JS um {gespart[0] // 1024} KB verkleinert" if gespart[0] else ", CSS/JS unverkleinert (esbuild nicht gefunden – kein Problem)"))
_upload_paket()

# ---------- am Ende: erstmals.json sichern, Daten-Prüfung ausgeben ----------
with open(_ERST_DATEI, "w", encoding="utf-8") as f:
    json.dump(ERSTMALS, f, ensure_ascii=False, indent=1, sort_keys=True)
# Lücken-Wächter: gelb markierte Platzhalter wie „[Datum ergänzen]“ dürfen nicht unbemerkt online gehen
for _f in sorted(glob.glob(os.path.join(W, "*.html"))):
    if os.path.basename(_f) == "vorschau.html": continue
    for _m in re.findall(r"<mark>\[([^\]<]{3,200})\]</mark>", open(_f, encoding="utf-8").read()):
        _melde("!", os.path.basename(_f), None, f"Lücke noch offen: [{_m}] – vor dem Freischalten ausfüllen")
_bericht = [f"  {art} {datei}" + (f" Zeile {zeile}" if zeile else "") + f": {text}" for art, datei, zeile, text in PRUEFUNG]
if PRUEFUNG:
    print("\nDaten-Prüfung:")
    for _z in _bericht: print(_z)
else:
    print("Daten-Prüfung: alles in Ordnung.")
# Bericht auch als Datei, zum Nachlesen nach dem Schließen des Fensters (08.12.2026). Liegt in daten/, kommt nicht ins Upload-Paket.
try:
    with open(os.path.join(W, "daten", "PRUEFBERICHT.txt"), "w", encoding="utf-8-sig", newline="\r\n") as _f:
        _f.write(f"Daten-Prüfung vom {dt.datetime.now():%d.%m.%Y um %H:%M} Uhr\n\n")
        _f.write("\n".join(_bericht) + "\n" if _bericht else "Alles in Ordnung.\n")
        if _bericht: _f.write("\n✗ = Fehler, bitte beheben   ! = bitte prüfen   · und i = nur zur Info\n")
    print("Den Bericht finden Sie auch in daten/PRUEFBERICHT.txt.")
except OSError: pass
# Prüfbericht als Seite im Browser (09.12.2026, Entwurf vom 07.12.). Liegt in daten/, kommt nicht ins Upload-Paket.
def _bericht_seite():
    e = html.escape
    def code(t):  # [Lücken] und Dateinamen als Schreibmaschinenschrift
        t = e(t)
        t = re.sub(r"\[([^\]]+)\]", r"<code>[\1]</code>", t)
        return re.sub(r"\b([\w-]+\.(?:csv|html))\b", r"<code>\1</code>", t)
    gruppen = {"fehler": [], "technik": [], "frei": [], "pruefen": [], "info": []}
    for art, datei, zeile, text in PRUEFUNG:
        wo = f"{datei}, Zeile {zeile}" if zeile else datei
        if art == "✗": gruppen["fehler"].append(("✗", wo, text))
        elif art in ("Sicherheit", "Link"): gruppen["technik"].append(("✗", f"{art}: {wo}", text))
        elif art == "!" and text.startswith("Lücke noch offen"):
            gruppen["frei"].append(("!", f"{datei}: Lücke noch offen", re.sub(r"^Lücke noch offen: (\[.*\]) – .*$", r"Dort steht noch \1. Bitte ausfüllen.", text)))
        elif art == "!": gruppen["pruefen"].append(("!", wo, text))
        else: gruppen["info"].append(("i", wo, text))
    titel = {"fehler": "Bitte korrigieren", "technik": "Technik (bitte Bescheid geben)", "frei": "Vor dem Freischalten",
             "pruefen": "Bitte prüfen", "info": "Zur Info – nichts zu tun"}
    nf = len(gruppen["fehler"]) + len(gruppen["technik"]); ne = len(gruppen["frei"]) + len(gruppen["pruefen"])
    if nf:
        stufe, kopf = "rot", f"{nf} Fehler – bitte korrigieren"
        unter = "Die Webseite wurde gebaut. Fehlerhafte Zeilen werden weggelassen, der Rest funktioniert. Zeile korrigieren, speichern, noch einmal bauen."
    elif ne:
        stufe, kopf = "rose", f"Fertig – {ne} Erinnerung" + ("en" if ne > 1 else "")
        unter = "Die Webseite ist gebaut. Bitte die Punkte unten ansehen."
    else:
        stufe, kopf = "gruen", "Alles in Ordnung"
        unter = "Die Webseite ist gebaut. Es gibt nichts zu tun."
    teile = []
    for k, liste in gruppen.items():
        if not liste: continue
        teile.append(f'<h2>{titel[k]}</h2><ul>' + "".join(
            f'<li class="m {"f" if z == "✗" else "e" if z == "!" else "i"}"><span class="z" aria-hidden="true">{"!" if z != "i" else "i"}</span>'
            f'<div><b>{code(wo)}</b><p>{code(t)}</p></div></li>' for z, wo, t in liste) + "</ul>")
    anl = os.path.join(os.path.dirname(W), "Anleitung-Webseite-pflegen.pdf")
    knopf_anl = f'<a class="k zwei" href="{e(quote(os.path.relpath(anl, os.path.join(W, "daten")).replace(os.sep, "/")))}">Anleitung öffnen</a>' if os.path.exists(anl) else ""
    seite = f"""<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prüfbericht zur Webseite</title><meta name="robots" content="noindex">
<style>
@font-face{{font-family:"Plus Jakarta Sans";src:url(../fonts/plus-jakarta-sans-latin-wght-normal.woff2) format("woff2");font-weight:200 800}}
:root{{--bg:#F3F8F7;--card:#fff;--ink:#1E3B44;--soft:#4F656B;--line:#C5D6D3;--gruen:#E2EDEB;--rose:#F1E5E3;--rot:#D4B5B0;--zf:#1E3B44;--ze:#C9A49E;--zi:#A8C5C0}}
@media (prefers-color-scheme:dark){{:root{{--bg:#2B4A52;--card:#34565E;--ink:#F3F8F7;--soft:#D2DEDB;--line:rgb(255 255 255 / .14);--gruen:#3E605B;--rose:#6B5258;--rot:#8A5F5A;--zf:#F3F8F7;--ze:#D4B5B0;--zi:#A8C5C0}}}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:820px;margin:0 auto;padding:40px 16px 64px}}
.kopf{{display:flex;gap:14px;align-items:center;margin-bottom:24px}}
.kopf img{{width:44px;height:44px}} .kopf b{{display:block;font-size:17px}} .kopf small{{color:var(--soft);font-size:14px}}
.lage{{border-radius:22px;padding:22px 26px;margin-bottom:28px}}
.lage.gruen{{background:var(--gruen)}} .lage.rose{{background:var(--rose)}} .lage.rot{{background:var(--rot)}}
.rot,.rot p{{color:#1E3B44}}
h1{{margin:0 0 4px;font-size:26px;line-height:1.2;letter-spacing:-.01em}} .lage p{{margin:0;color:inherit}}
h2{{font-size:15px;font-weight:700;color:var(--soft);margin:26px 0 10px}}
ul{{list-style:none;margin:0;padding:0;display:grid;gap:10px}}
.m{{display:flex;gap:14px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 18px}}
.m p{{margin:2px 0 0;color:var(--soft);overflow-wrap:anywhere}}
.z{{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:15px;margin-top:1px;color:#fff;background:var(--zi)}}
.f .z{{background:var(--zf);color:var(--bg)}} .e .z{{background:var(--ze);color:#1E3B44}} .i .z{{color:#1E3B44}}
code{{font:14px/1.4 ui-monospace,Consolas,monospace;background:var(--gruen);border-radius:6px;padding:1px 5px}}
.knoepfe{{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}}
.k{{display:inline-block;padding:12px 20px;border-radius:999px;font-weight:700;text-decoration:none;background:#D4B5B0;color:#1E3B44}}
.k.zwei{{background:var(--card);color:var(--ink);border:1px solid var(--line)}}
.k:focus-visible{{outline:3px solid var(--ink);outline-offset:3px}}
.fuss{{margin-top:28px;font-size:14px;color:var(--soft)}}
</style></head><body><main>
<div class="kopf"><img src="../img/logo-wimpel.svg" alt=""><div><b>Prüfbericht zur Webseite</b><small>Gebaut am {dt.datetime.now():%d.%m.%Y um %H:%M} Uhr</small></div></div>
<div class="lage {stufe}" role="status"><h1>{kopf}</h1><p>{unter}</p></div>
{"".join(teile)}
<div class="knoepfe"><a class="k" href="../index.html">Vorschau ansehen</a>{knopf_anl}</div>
<p class="fuss">Diese Seite wird bei jedem Bauen neu geschrieben und nicht hochgeladen.</p>
</main></body></html>
"""
    with open(os.path.join(W, "daten", "PRUEFBERICHT.html"), "w", encoding="utf-8") as f: f.write(seite)
try:
    _bericht_seite()
    if "--oeffnen" in sys.argv:
        import webbrowser, pathlib
        webbrowser.open(pathlib.Path(W, "daten", "PRUEFBERICHT.html").resolve().as_uri())
        print("Der Prüfbericht öffnet sich im Browser.")
except OSError: pass
