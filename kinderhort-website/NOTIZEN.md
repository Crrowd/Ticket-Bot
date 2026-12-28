# Offene Punkte & Ideen – Webseite Kinderhort Grombühl

Stand: 13.11.2026

## Design-Stand
- Webseite nutzt **Entwurf 9** (Salbeitürkis, Grau-Rosé, dunkles Türkis) – fest eingebaut.
- Varianten (CSS in `entwurf/designs/`, Screenshots in `entwurf/`):
  1 Salbei & Pfirsich · 2 Vanille & Rosé · 3 Himmel & Sonne · 4 Lavendel & Minze · 5 Sand & Terrakotta ·
  6 Lavendelgrau & Honig · 7 Salbeitürkis & Zitrone · 8 Salbeitürkis & Grau-Rosé ·
  **9 Salbeitürkis, Grau-Rosé & dunkles Türkis** (Karten #2D6A6A, Hintergrund #A8C5C0, Schrift #1E3B44, Akzent #D4B5B0)


## 1. Vor dem Livegang (Pflicht)
- [x] **Impressum vom Träger bestätigt (02.12.2026):** Helmut Burmester vertritt den Verein allein. Noch offen: Anschrift der Aufsichtsbehörde (Stadt Würzburg, Fachbereich Jugend und Familie, Karmelitenstraße 43, 97070 Würzburg) beim Livegang kurz gegenprüfen.
- [ ] **Nur das Upload-Paket hochladen** (`kinderhort-webseite.zip`, entsteht bei `python3 build.py`), nicht den ganzen Projektordner.
- [ ] **Sicherheit beim Umzug (.htaccess):** HTTPS-Weiterleitung und Strict-Transport-Security einschalten, sobald das SSL-Zertifikat läuft (Zeilen sind vorbereitet, nur # entfernen). Falls der Hoster „Options -Indexes“ nicht erlaubt (Fehler 500), diese Zeile auskommentieren. Nach dem Umzug einmal prüfen: https://securityheaders.com
- [x] PDFs vor dem Hochladen: Autor-Feld geprüft (02.12.2026) – die neu erzeugten PDFs enthalten keinen Personennamen mehr.
- [x] Datenschutzerklärung anlegen – Vorlage steht; **offen: Hoster und Datum ergänzen, Speicherdauer der Server-Protokolle beim Hoster auf 7 Tage stellen, prüfen lassen**
- [x] Impressum: TMG-Verweise auf DDG (Digitale-Dienste-Gesetz, seit Mai 2024) umstellen
- [x] Weiterleitungen alter URLs (`/kinderkrippe/`, `/kindergarten/`, `/kinderhort/`, `/aktuelles/`, `/downloads/`, `/kontakt/`, `/impressum/`, `?page_id=…`) auf die neuen Seiten

## To-do (Wünsche, noch offen)
- [x] **Untere Handy-Leiste entfernen** (erledigt 15.11.: Lupe sitzt oben neben dem Menü-Knopf, der Name steht zweizeilig, der Zähler gemerkter Termine sitzt als Abzeichen am Menü-Knopf und das Datum fliegt dorthin; Kurzmeldungen und „Nach oben“ wieder unten am Rand) (Anrufen · Krankmelden · Termine · Suche, im Screenshot vom 15.11. markiert). Dabei mitdenken: Die Suche ist am Handy bisher nur unten erreichbar → Lupe wieder oben in die Kopfleiste; der Zähler für gemerkte Termine braucht ein neues Ziel (Menüpunkt „Aktuelles“); die Abstände unten (Kurzmeldungen, „Nach oben“-Knopf) wieder anpassen.

## 2. Inhalte – vom Hort benötigt
- [x] KrippenABC und KindergartenABC (PDF) – erstellt und am 02.12.2026 freigegeben
- [ ] Abschnitt „Anmeldung & Platzanfrage“ (Ablauf, Ansprechpartner, Besichtigung)
- [ ] Team-Seite (Gruppenleitungen, ggf. Fotos)
- [ ] Öffnungszeiten der Krippe bestätigen (abgeleitet: 6:45–16:30 Uhr)
- [ ] Optional: Konzeption (PDF), Elternbeirat, Stellenangebote
- [ ] Mehr Fotos: Garten, Feste, Team (ohne erkennbare Kindergesichter)

## 3. Pflege & Technik
- [x] Vergangene Termine automatisch ausblenden
- [x] Bilder als WebP + `srcset` (Handy lädt ca. halb so viel)
- [x] SEO: strukturierte Daten (schema.org ChildCare), Open-Graph-Vorschaubild, sitemap.xml
- [x] `vorschau.html` nach Design-Entscheidung neu erzeugen

## 4. Design-Feinschliff
- [x] Footer-Logo: grüne Wimpel in Entwurfsfarben umfärben
- [x] Bei dunklen Karten (Entwurf 9): lange Texte (Elternbrief, Impressum, FAQ-Antworten) hell hinterlegen

## 5. Funktionen (Ideen)
- [x] „Nächster Schließtag“ auf der Startseite + Hinweis „heute geöffnet/geschlossen“
- [x] Termine & Schließtage als Kalenderdatei (.ics) zum Übernehmen ins Handy
- [x] Krankmeldung-Button (E-Mail mit Vorlage: Name, Gruppe, Zeitraum)
- [x] Platzanfrage als vorausgefüllte E-Mail (kein Server nötig, datensparsam)
- [ ] Wöchentlicher Speiseplan (Bild/PDF hochladen)
- [x] Termine/Ferienplan aus einer einfachen Datei pflegen, damit das Team ohne Programmierkenntnisse aktualisieren kann (optional einfaches CMS, z. B. Decap CMS)
- [x] Druckansicht für den Ferienplan
- [x] Statisches Kartenbild auf der Kontaktseite (Entwurf 1 A, gewählt 06.12.2026)
- [ ] Optional: Elternbereich mit Passwort (Elternbriefe), abhängig vom Webspace
- [ ] Optional: Kerninfos auf Englisch (ggf. weitere Sprachen) für mehrsprachige Familien

## Hinweise
- Status-Anzeige kennt Schließzeiten nur bis Ende des aktuellen Ferienplans; danach Hinweis „Ferienplan folgt“. Neuen Plan in `daten/schliesstage.csv` eintragen, Feiertage in `daten/feiertage.csv` ergänzen.
- Speiseplan: Bild/PDF vom Hort nötig.

## Feinschliff (14.11.2026)
- Stylesheet neu aufgebaut (eine saubere Datei statt übereinanderliegender Entwurfs-Schichten), Farben unverändert.
- Schriften: Fraunces (Überschriften) + Figtree (Text), lokal eingebunden.
- Animationen: Auftakt der Startseite, sanftes Einblenden beim Scrollen, weicher Seitenwechsel, Fragen klappen weich auf, Bildansicht blendet ein. Bei „Bewegung reduzieren“ im Gerät sind alle Animationen aus.
- Prüfung: axe-core (Barrierefreiheit/Kontrast) auf allen 9 Seiten in Desktop- und Handybreite ohne Befund; keine JavaScript-Fehler, keine defekten Bilder oder Links.

## Struktur, Schrift und die 40 UX-/UI-Prinzipien (15.11.2026)
- Schrift: Plus Jakarta Sans, überall mit gleich breiten Ziffern (`font-variant-numeric: tabular-nums` – entspricht „Plus Jakarta Sans Tab“).
- Navigation von 8 auf 5 Punkte: Startseite · Bereiche (Krippe, Kindergarten, Hort, Rundgang) · Aktuelles · Downloads · Kontakt, dazu Suche.
- Startseite neu geordnet: Auftakt mit Status → Hinweis nächster Termin → Bereiche → Kennzahlen → Begrüßung → Rundgang → Termine & Unterlagen → Ferienplan → Kontakt.
- Bereichsseiten: mitlaufende Sprungmarken-Leiste mit Markierung des aktuellen Abschnitts; Vorzüge in je 3 Gruppen.
- Handy: Leiste unten mit Anrufen, Krankmelden, Termine, Suche.

| Prinzip | Umsetzung |
|---|---|
| Skeleton loaders | Schimmer-Platzhalter in der Bildansicht, bis das Foto geladen ist |
| Optimistic updates | Kopieren-Knopf zeigt den Erfolg sofort; sonst nicht anwendbar (Seite speichert nichts auf einem Server) |
| Command menu | Schnellsuche über alle Seiten, Abschnitte, Downloads (Strg/⌘ + K oder „/“) |
| Shortcut hints | Tastenhinweise an Suche und Bildansicht |
| Undo toasts | Hinweis „Nächster Termin“ ausblenden → Meldung mit „Rückgängig“ |
| Stale-while-revalidate | Service Worker (`sw.js`): Bilder/Schriften/CSS sofort aus dem Speicher, im Hintergrund aufgefrischt; Seiten immer frisch |
| Pre-rendering | Statische Seiten + Speculation Rules (Zielseite wird beim Überfahren vorbereitet) |
| BlurHash placeholders | Unscharfe Mini-Vorschau hinter jedem Foto |
| View transitions | Weicher Seitenwechsel |
| Swipe-to-dismiss sheets | Suche als Blatt von unten (Handy) und Bildansicht: nach unten wischen schließt |
| Interruptible animations | Alle Bedien-Animationen sind CSS-Übergänge und jederzeit unterbrechbar |
| Predictive back | „Zurück“ schließt Bildansicht, Suche und Menü statt die Seite zu verlassen |
| Hit slop / Bigger hit areas / Fitts | Vergrößerte Trefferflächen kleiner Links, große Hauptknöpfe, Handy-Leiste in Daumenreichweite |
| Safe area insets | Ränder für Aussparung und Systemleisten (`viewport-fit=cover`, `env()`) |
| One-time code autofill | Nicht anwendbar – kein Login, keine Formulare |
| Tabular numbers | Überall gleich breite Ziffern |
| Balanced headlines | `text-wrap: balance` für Überschriften |
| Continuous corners | `corner-shape: squircle`, wo der Browser es unterstützt |
| Idempotency keys | Nicht anwendbar – keine Server-Anfragen, die doppelt ausgeführt werden könnten |
| Amazon safe triangle | Aufklappmenü bleibt beim schrägen Hinfahren offen (Brücke + kurze Schonfrist) |
| Squash & stretch / Exaggerated feedback | Knöpfe geben beim Drücken nach, Kopieren-Knopf und Plakette federn |
| Anticipation / Follow through / Slow in & out / Arcs | Auftakt: Fotos legen sich in einem Bogen ab und schwingen leicht nach |
| Staging / Pose to pose | Ein klarer Schwerpunkt je Ansicht; Überlagerungen dunkeln den Rest ab |
| Secondary action | Pfeile und Bildzoom begleiten das Anheben der Karten |
| Snappy timing / Doherty threshold | Rückmeldungen in ca. 0,2 s, Nachbarbild wird vorgeladen |
| Solid drawing / Appeal | Einheitliche Schatten-Ebenen, überlappende Fotos |
| Hick's law | 5 statt 8 Menüpunkte, 4 Wege in der Handy-Leiste |
| Miller's law | Vorzüge in Gruppen mit höchstens 5 Punkten, Startseite zeigt 3 Termine |
| Postel's law | Suche verzeiht Groß/Klein, Umlaute, ß und Tippfehler („Ferein“) |
| Jakob's law | Vertraute Muster: Logo führt zur Startseite, Menü oben, Kontakt rechts, Fußbereich mit Seitenübersicht |
| Frequency of use | Häufigstes zuerst: Öffnungsstatus, Krankmelden, Anrufen, Termine |

Hinweis: Service Worker und vorbereitende Seitenaufrufe wirken nur auf einem Webserver (https), nicht beim Öffnen der Datei vom Computer.

## 20 Gestaltungsbegriffe (15.11.2026)

| Begriff | Umsetzung |
|---|---|
| Kerning | Für Fließtext an; für Versal-Etiketten und Ziffernspalten aus, damit Zahlen exakt untereinander stehen |
| Optical centre | Plakette, Plus-Zeichen, Pfeile und Bildansicht sitzen leicht über bzw. neben der rechnerischen Mitte |
| Tabular numbers | Überall gleich breite Ziffern |
| Layout shift | Platz für Status-Karte und Terminhinweis wird freigehalten, Ersatzschrift hat angeglichene Maße; gemessen: CLS 0,000–0,003 (gut ist < 0,1) |
| Tracking | Große Überschriften enger, kleine Schrift und Versalien weiter |
| Optimistic update | Kopieren-Knopf bestätigt sofort (sonst speichert die Seite nichts) |
| x-height | Ersatzschrift auf 104,8 % skaliert – Breite und x-Höhe passen zur Hausschrift |
| Touch target | Mindestens 44 px: Sprungmarken, Knöpfe, vergrößerte Trefferflächen kleiner Links |
| Leading | Überschriften 1,06–1,14 · Text 1,62 · lange Lesetexte 1,72 |
| Origin-aware animation | Bildansicht wächst aus dem angeklickten Foto, Handy-Menü aus dem Menü-Knopf, Aufklappmenü aus seinem Menüpunkt |
| OKLCH | Dieselben Farben als OKLCH; Abstufungen (hell/dunkel) werden aus den Grundfarben berechnet |
| Widow | `text-wrap: pretty/balance` gegen einzelne Wörter in der letzten Zeile |
| Safe area | Ränder für Aussparung und Systemleisten |
| Stagger | Karten, Auftakt und Menüeinträge erscheinen leicht versetzt |
| Line length | Lesetexte höchstens 60–70 Zeichen je Zeile |
| Affordance | Vergrößerbare Fotos tragen ein Lupen-Zeichen, Links in Texten sind unterstrichen |
| Combobox | Suche folgt dem ARIA-Combobox-Muster (Vorlesehilfen sagen Treffer und Auswahl an) |
| Interruptible animation | Bedien-Animationen sind Übergänge und jederzeit unterbrechbar |
| Progressive disclosure | Gruß der Leitung zeigt zwei Absätze, Rest per „Den ganzen Gruß lesen“; Fragen klappen auf; Startseite zeigt 3 Termine |
| Shared element transition | Foto der Bereichskarte wird beim Seitenwechsel zum Kopfbild der Bereichsseite (nur auf dem Webserver, in Browsern mit View Transitions) |

Dafür geändert: Kopfbild der Kindergarten-Seite ist jetzt dasselbe Foto wie auf der Startseiten-Karte.

## Kopfleiste (15.11.2026)
- Schwebende, abgerundete Leiste aus Milchglas (Abstand zum Rand, 8 px Innenabstand, Unschärfe des Hintergrunds).
- „Bereiche“ öffnet ein großes Menü in voller Leistenbreite: 3 Spalten mit Sprungzielen, 4. Spalte zeigt das Foto des überfahrenen Bereichs.
- Sprungmarken der Bereichsseiten als eigene Glas-Leiste darunter.
- `view-transition-name` an der Leiste entfernt (ließ Inhalte durchscheinen).

## Bewegungssystem: 20 Animationsregeln + Lade-Regeln (16.11.2026)

| Regel | Umsetzung |
|---|---|
| Ease-out für Auftritte | Eigene Kurve `--ease-out` (cubic-bezier(.23, 1, .32, 1)) für alles, was erscheint |
| Aufklappmenüs 150–250 ms | Großes Menü: 200 ms auf, 160 ms zu |
| Listen 30 ms versetzt | Einblenden beim Scrollen, Menüspalten und -zeilen, Suchtreffer |
| Beim Drücken auf 0,97 | Alle Knöpfe, Karten-Links, Menüpunkte |
| Bewegter Marker dehnt sich 12 % | Gleitender Marker in der Sprungmarken-Leiste |
| Versetzt, bis Details sitzen | Menü: Spalten, dann Zeilen; Bildansicht: Bild, dann Unterschrift |
| Bewegung im Bogen | Fotos der Startseite fliegen im Bogen ein (x und y mit verschiedenen Kurven) |
| Puls bestätigt Erfolg | Kopieren-Knopf und Häkchen in Kurzmeldungen pulsieren einmal |
| Ease-in-out für Bewegungen | Marker, Bildflug, Handy-Menü beim Schließen |
| Aufklappendes startet bei 0,95 | Großes Menü, Suche, Kurzmeldungen |
| Aus dem Auslöser heraus | Menü wächst aus „Bereiche“, Suche aus dem Suchknopf, Bild aus der Vorschau |
| Zum Auslöser zurück | Bild fliegt beim Schließen in seine Vorschau zurück (Rundgang scrollt notfalls hin), Handy-Menü schrumpft in den Knopf |
| Kein Federn im Alltag | Alle Überschwinger entfernt |
| Nicht animieren, solange gehalten | Wischen: Bild und Suchblatt folgen dem Finger 1:1 ohne Übergang |
| Abgänge 20 % kürzer | 250 ms rein / 200 ms raus (Menü 200/160, Bild 380/300, Handy-Menü 500/400) |
| Alt und Neu überlappen | Beim Blättern in der Bildansicht blendet das alte Bild aus, während das neue einblendet |
| Masken für Aufdecken und Farbe | Fotos werden beim Scrollen per Maske aufgedeckt; umrandete Knöpfe füllen sich per Maske |
| Symbole überblenden mit Unschärfe | Kopieren-Symbol → Häkchen |
| Gummiband an Grenzen | Rundgang-Pfeile am Anfang/Ende, Bild und Suchblatt beim Ziehen über die Grenze |
| Dasselbe Element wiederverwenden | Vorschaubild wird zum großen Bild (FLIP); Bereichskarte wird Kopfbild; ein Marker für alle Sprungmarken |

| Ladezeit | Umsetzung |
|---|---|
| unter 1 s | nichts zeigen: Ladeanzeige der Bildansicht erscheint erst nach 1 s; vorhandenes Vorschaubild wird sofort gezeigt |
| 1–10 s | Gerüst: schimmernder Platzhalter in der Bildansicht, unscharfe Mini-Vorschau hinter jedem Foto |
| über 10 s | kommt auf der Seite nicht vor (größte Datei ca. 0,5 MB); PDF-Downloads zeigt der Browser selbst mit Fortschritt |
| Antippen | erst anzeigen, dann erledigen: Kopieren, Hinweis ausblenden |

Außerdem: Räume ohne Foto stehen gesammelt in einer eigenen Zeile, bei ungerader Zahl ist der letzte Raum mit Foto breit.

## Leiste und Tastatur (16.11.2026)
- Kopfleiste verschwindet beim Runterscrollen (ab 120 px, nach 24 px in eine Richtung) und kommt beim Hochscrollen (12 px) zurück; Sprungmarken rücken dann nach oben. Bleibt sichtbar bei offenem Menü, Suche, Bildansicht und Tastaturfokus.
- Handy-Tastatur: Höhe wird über `visualViewport` gemessen; Suchblatt sitzt direkt über der Tastatur, Schnellzugriff-Leiste wird ausgeblendet, Kurzmeldungen rücken hoch. Android/Chrome zusätzlich über `interactive-widget=resizes-content`.

## Ideenkatalog – Entscheidung (16.11.2026)
Katalog: `entwurf/ideen/ideen.html` (private Vorschau: https://claude.ai/artifact/K4pRXWzjjUMzevc4t5RsS3)

**Eingebaut**
- [x] 2 Termine merken – „Merken“ an jedem Termin (Startseite, Aktuelles); Datum fliegt im Bogen zum Zähler an „Aktuelles“ (Computer) bzw. „Termine“ (Handy); gemerkte Termine bleiben im Browser gespeichert und lassen sich als Kalenderdatei laden; Meldung mit „Rückgängig“.
- [x] 3 Kita-Jahr als Zeitstrahl – über jeder Ferienplan-Tabelle; Schließzeiten aus `daten/schliesstage.csv`, „heute“-Linie, Zeiger ziehbar (Gummiband an den Enden) und per Pfeiltasten/Bild↑↓/Pos1/Ende bedienbar.
- [x] 8 Fragen durchsuchen – Suchfeld über den häufigen Fragen; sucht in Frage und Antwort, verzeiht Umlaute, markiert den Begriff, Treffer rücken weich zusammen; Esc leert.
- [x] 9 Lesefortschritt und „Nach oben“ – auf langen Seiten (über 2,2 Bildschirmhöhen) dünner Balken oben; ab einem Drittel Knopf mit Fortschrittsring; weicht am Handy Kurzmeldungen aus.
- [x] 12 Laden nach Dauer – Seitenwechsel: unter 1 s nichts, ab 1 s Ladebalken oben, ab 10 s Hinweis „Verbindung langsam“; Bildansicht wie gehabt.

**Gemerkt für später**
- [ ] 5 Krankmeldung in drei Tipps (Gruppe → Zeitraum → Bestätigen). Braucht einen echten Versandweg (Formular-Postfach beim Hoster oder datenschutzkonformer Formulardienst) – bis dahin bleibt die vorbereitete E-Mail.
- [ ] 7 Rundgang über den Grundriss. Braucht einen echten Grundriss des Hauses (Skizze reicht) und die Zuordnung der Fotos zu den Räumen.

**Nicht gewünscht:** 1 Öffnungsuhr, 4 Tagesablauf in Echtzeit, 6 Speiseplan-Stapel, 10 Schriftgröße, 11 Mehrsprachigkeit.

## Ideenkatalog 2 – Entscheidung (16.11.2026)
Katalog: `entwurf/ideen/ideen-2.html`, Bildschirmfotos der Umsetzung: `entwurf/runde2/`

**Eingebaut**
- [x] 1 Überschriften steigen Wort für Wort auf (Abschnittsüberschriften; Vorleser hören den ganzen Satz).
- [x] 2 Zahlen zählen hoch (Kennzahlen der Bereiche, sobald sichtbar).
- [x] 3 Rollende Ziffern bei „in N Tagen“ (Hinweisleiste, Kita-Jahr-Zeitstrahl).
- [x] 4 Licht folgt der Maus auf den dunklen Karten (nur Computer).
- [x] 5 Magnet-Knöpfe – bewusst schwach (max. ~10–14 % des Abstands, nur im Umkreis von 90 px, nur Computer).
- [x] 7 Wimpelkette im Fuß wiegt beim Scrollen (Federbewegung).
- [x] 9 Fachbegriffe erklären sich (Klick → kleine Erklärung wächst aus dem Wort). **Texte habe ich formuliert – bitte vom Hort prüfen lassen:** BayKiBiG, Inhouseschulungen, Portfolio, Vorkurs Deutsch, Fachkraftquote, Partizipationsmöglichkeiten, Kinderkonferenz, Mindestbuchungszeit, Projektarbeit (in `build.py`, `GLOSSAR`).
- [x] 10 Durchwahl finden (Kontakt): Gruppe oder Bereich tippen („Spatz“, „Krippe“, „Hort“) → passende Nummer; unbekannt → Feld schüttelt kurz.
- [x] 12 Licht nach Tageszeit im Startbereich (morgens warm links, mittags oben, abends kühl rechts).
- [x] 14 Rundgang als Geschichte (Vollbild, 5 s pro Bild, Halten pausiert, Tippen links/rechts, Esc/Zurück schließt).

**Gemerkt für später**
- [ ] 8 Bereichs-Finder (Alter des Kindes → passender Bereich).
- [ ] 13 Checkliste „Was braucht mein Kind?“ (abhakbar, bleibt gespeichert) – braucht die echte Liste vom Hort.

**Nicht gewünscht:** 6 Fotostreifen, 11 Gruppenkarten zum Umdrehen.

## Ideenkatalog 3 (15.11.2026)
Katalog: `entwurf/ideen/ideen-3.html` (private Vorschau: https://claude.ai/artifact/JpzTSnT8bN3T4MZeEu5NSt), Bildschirmfotos: `entwurf/ideen3/`

1 Weg durch den Tag · 2 Haus, in dem Fenster aufleuchten · 3 Jahreszeiten im Kopfbereich · 4 Anfahrt mit gezeichnetem Weg · 5 „Was zieht mein Kind heute an?“ · 6 Fotos nach Bereich filtern · 7 Platzanfrage in drei Schritten · 8 Downloads mit Vorschau · 9 Kleine Feier bei Erfolg · 10 Geöffnet-Anzeige in der Leiste · 11 Termin teilen · 12 Wimpel-Vorhang beim Seitenwechsel · 13 Link-Vorschau · 14 Aushang mit QR-Code · 15 Monatskalender mit Schließtagen · 16 Buchungszeit-Rechner · 17 Fotos mit Entdecker-Punkten · 18 Elternstimmen · 19 Handgezeichnete Markierungen · 20 Als App auf den Startbildschirm · 21 AG-Wochenplan im Hort · 22 Gruß am Seitenende · 23 Eingewöhnung Schritt für Schritt · 24 Team-Vorstellung · 25 Pinnwand mit Kinderbildern · 26 Wachsende Pflanze als Lesefortschritt · 27 Fragen-Helfer · 28 Bereiche im Vergleich · 29 Knopf mit Rückmeldung · 30 Eil-Hinweis für das Team · 31 Ferienprogramm des Hortes · 32 Bild in Ebenen · 33 Fotostapel zum Durchwischen · 34 Formular-Lotse · 35 Countdown zum Schulstart · 36 Kontakt-Knopf, der sich auffächert · 37 Wortwolke · 38 Bringzeit-Uhr · 39 Elternbrief-Archiv mit Suche · 40 Gleitender Fokus-Rahmen · 41 Vorher-Nachher-Regler · 42 Jahreskreis der Feste · 43 Suchspiel für Kinder · 44 Tastenkürzel-Hilfe · 45 Ein Jahr in Bildzeichen · 46 Bildkarten-Tagesplan · 47 Wimpel-Ladeanzeige · 48 Spürbare Rückmeldung · 49 Kindermund · 50 Spendenbarometer · 51 Wandernde Wimpel-Tapete · 52 Neu seit Ihrem letzten Besuch · 53 Zufallsfoto · 54 Kalender-Abo-Assistent · 55 Termine als Liste oder Kalender · 56 So wächst ein Kind bei uns · 57 Maskottchen Pip · 58 Freundliche Fehlerseite · 59 Kurze Elternumfrage · 60 Fotos mit Tiefe beim Scrollen · 61 Wochenrückblick · 62 Reaktionen auf Neuigkeiten

Auswahl: direkt im Katalog (Ja / Merken / Nein + Anmerkung je Idee), gespeichert in der Datenbank des Artefakts, Sammlung `auswahl`.

## Ideenkatalog 3 – Entscheidung (15.11.2026, Auswahl direkt im Katalog)
Auswahl gespeichert im Katalog (Datenbank `auswahl`): 23× Ja, 20× Merken, 15× Nein, 4 offen (32, 33, 41, 42).

**Eingebaut (Ja)**
- [x] 1 Weg durch den Tag – Tagesablauf-Linie zeichnet sich beim Scrollen, Stationen leuchten auf (alle drei Bereiche).
- [x] 3 Jahreszeiten im Auftakt – ein paar Blüten/Lichtpunkte/Blätter/Flocken je nach Monat, höchstens 18, nach 8 s vorbei.
- [x] 6 Fotos nach Bereich filtern – neuer Abschnitt „Einblicke“ auf der Startseite (je 4 Fotos pro Bereich, Bildansicht zeigt nur die gefilterten).
- [x] 8 Downloads mit Vorschau – echte Vorschaubilder der ersten PDF-Seite (automatisch erzeugt), Seitenzahl und Größe automatisch, „neu“ 30 Tage lang (`NEU_SEIT` in build.py).
- [x] 9 Kleine Feier – Konfetti beim Merken eines Termins.
- [x] 10 Geöffnet-Anzeige in der Leiste – Punkt (grün/rosé/grau) mit Text, Tipp zeigt Zeiten aller Bereiche; am Handy als Abzeichen am Logo.
- [x] 11 Termin teilen – Teilen-Knopf an jedem Termin (Handy: Teilen-Menü, Computer: Link kopieren).
- [x] 15 + 55 Termine als Liste oder Kalender – Monatskalender mit Terminen und Schließtagen, Wahl wird gemerkt.
- [x] 19 Handgezeichnete Markierungen – Kringel um „Qualität“ (Startseite), Unterstreichung „kennen“.
- [x] 20 Als App aufs Handy – Web-App-Manifest, App-Symbole, Link im Fuß mit Anleitung (Android: direkte Installation).
- [x] 27 Fragen-Helfer – Kontakt → „Fragen Sie einfach“, Antworten aus allen häufigen Fragen der drei Bereiche.
- [x] 29 Knopf mit Rückmeldung – Downloads/Kalenderdateien zeigen kurz einen grünen Haken.
- [x] 34 Formular-Lotse – Downloads → „Was möchten Sie tun?“.
- [x] 37 Wortwolke – Startseite, Abschnitt „Mehr als Betreuung“.
- [x] 39 Elternbrief-Archiv – Aktuelles, Briefe aus `daten/elternbriefe.csv`, Suche ab 2 Briefen.
- [x] 40 Gleitender Fokus-Rahmen – für Tastatur-Nutzer auf allen Seiten.
- [x] 47 Wimpel-Ladeanzeige – bei langsamem Seitenwechsel (ab 1 s).
- [x] 54 Kalender-Abo – Downloads → „Kalender abonnieren“ (webcal-Links, Anleitung je Gerät). Funktioniert erst, wenn die Seite unter kinderhort-grombuehl.de läuft.
- [x] 58 Freundliche Fehlerseite – `404.html`, in `.htaccess` eingetragen.
- [x] 60 Fotos mit Tiefe – große Kopfbilder und Teaser bewegen sich beim Scrollen leicht.

**Vorbereitet, wartet auf Inhalte**
- [x] 18 Elternstimmen – 6 echte Zitate (je 2 Krippe, Kindergarten, Hort) vom Hort geliefert am 02.12.2026, in `daten/elternstimmen.csv`.

**Nicht umgesetzt (braucht einen Server)**
- [ ] 62 Reaktionen auf Neuigkeiten – gemeinsame Zähler für alle Besucher brauchen einen kleinen Dienst auf dem Server; außerdem gibt es noch keine Neuigkeiten-Beiträge.

**Merken:** 4, 5, 7, 13, 14, 16, 17, 21, 23, 24, 25, 31, 36, 38, 48, 49, 50, 51, 61
**Nein:** 2, 12, 22, 26, 28, 30, 35, 43, 44, 45, 46, 52, 53, 56, 57, 59

## Ideenkatalog 3 – Nachtrag 63–75 (15.11.2026)
63 Farbschimmer je Bereich · 64 Texte vorlesen lassen · 65 Mitlaufende Abschnittstitel · 66 „Jetzt gut erreichbar?“ · 67 Wimpel-Trenner · 68 „Zuletzt angesehen“ in der Suche · 69 Zwischen den Bereichen wischen · 70 Gelesen-Häkchen im Inhaltsverzeichnis · 71 Kontakt aufs Handy speichern · 72 Begrüßung nach Tageszeit · 73 „Morgen geschlossen“-Hinweis · 74 Notfallkarte fürs Portemonnaie · 75 Tipp-Welle in der Handy-Leiste

Entscheidung offen (Auswahl direkt im Katalog).

## E-Mail beim Umzug (Wunsch)
Geplant: info@, krippe@, kindergarten@kinderhort-grombuehl.de über das Webhosting-Paket (Hort über info@). Noch nicht in die Seite eingebaut – erst wenn die Postfächer stehen.

## Nachtrag 63–75 – Entscheidung (15.11.2026)
**Eingebaut:** 65 Mitlaufende Abschnittstitel (nur Abschnitte länger als 1,6 Bildschirme), 68 „Zuletzt angesehen“ in der Suche (nur im eigenen Browser), 71 Kontakt aufs Handy speichern (`downloads/kinderhort-grombuehl.vcf`, automatisch aus den Durchwahlen erzeugt).
**Merken:** 63, 64, 66, 67, 69, 70, 72, 73, 74 · **Nein:** 75

**Menü (Wunsch):** Beim geöffneten Menü auf Handy/Tablet verschwindet die Leiste mit dem Namen, es bleibt nur das Kreuz zum Schließen.

## Ideenkatalog 3 – Nachtrag 76–88 (15.11.2026)
76 Ferienplan mit Ampel · 77 Anrufen mit Gruppenauswahl · 78 Bildunterschriften gleiten hoch · 79 Doppeltipp-Zoom · 80 Wimpel weichen der Maus aus · 81 „Das Wichtigste in Kürze“ · 82 Ferienplan als Jahresposter · 83 Fotos legen sich wie Abzüge hin · 84 Foto-Collage neigt sich mit · 85 Route mit der Karten-App · 86 „Wie geht’s weiter?“ · 87 Abreißkalender · 88 Geöffnet-Punkt im Browser-Tab

Entscheidung offen (Auswahl direkt im Katalog).

## Nachtrag 76–88 – Entscheidung (15.11.2026)
**Eingebaut:** 76 Ferienplan mit Ampel (vergangen blass, aktuell rosé, nächste grün mit „in N Tagen“), 78 Bildunterschriften im Rundgang gleiten hoch (nur mit Maus), 79 Doppeltipp-/Doppelklick-Zoom in der Bildansicht, 80 Wimpel im Fuß weichen der Maus aus, 81 „Das Wichtigste in Kürze“ oben auf den drei Bereichsseiten (mit Symbolen statt Emojis), 82 Jahresposter drucken (Knopf beim Ferienplan, ein A4-Blatt), 84 Foto-Collage im Startbereich neigt sich mit der Maus (Android: beim Neigen), 85 „Route planen“ auf der Kontaktseite (iPhone: Apple Karten, sonst Google Maps; Datenschutztext angepasst).
**Merken:** 88 · **Nein:** 77, 83, 86, 87

**Entfernt (Wunsch):** Abschnitt „Einblicke in die 3 Bereiche“ auf der Startseite – war doppelt zum Rundgang.

## Ideenkatalog 3 – Nachtrag 89–100 (15.11.2026)
89 Weg zur Anmeldung · 90 Besichtigung mit Wunschzeiten · 91 Fragen nach Themen filtern · 92 Bereichskarten heben sich räumlich · 93 Schließtage als Balken · 94 Einzelne Schließzeit in den Kalender · 95 „Wann darf mein Kind wieder kommen?“ (Texte nur Beispiel – müsste der Hort festlegen) · 96 Familien-Ansicht für mehrere Kinder · 97 Hinweis ohne Internet · 98 Kurznachricht an die Gruppe · 99 Begriffe von A bis Z · 100 Seite per QR-Code zeigen

Entscheidung offen (Auswahl direkt im Katalog).

## Ideenkatalog 3 – Nachtrag 101–112 (15.11.2026)
101 Sanfte Welle zum Fußbereich · 102 Gruppensymbole, die lebendig werden · 103 Seiten merken · 104 Elternbeirat vorstellen (Namen Platzhalter) · 105 Verspielte Link-Unterstreichung · 106 Leitsatz schreibt sich · 107 Schwung unter dem Gruß · 108 „Einfach erklärt“ · 109 Bilder im Bereichsmenü wechseln · 110 Fotos in weichen Formen · 111 Bereich als Infoblatt drucken · 112 Telefonnummer am Computer (QR zum Anrufen)

Entscheidung offen (Auswahl direkt im Katalog).

## Durchwahl finden und „Fragen Sie einfach“ (16.11.2026)
- **Durchwahl finden:** Beim Tippen bleiben nur die passenden Einträge in ihrem türkisen Kasten stehen, die anderen Gruppen und Bereiche verschwinden; Feld leeren zeigt wieder alle. Versteht Tippfehler (Spazen, Sonnengrupe), Kurzformen (Kiga, Krippe, Hort, Büro/Zentrale/Leitung) und Endungen („15“). Esc leert das Feld.
- **Fragen Sie einfach:** keine dicke Markierung mehr um das Feld beim Tippen (nur der Rand wird etwas dunkler; der gleitende Fokusrahmen lässt Eingabefelder generell aus).
- **Schlauer:** beantwortet zuerst aus den Daten der Seite – Öffnungszeiten (heute/morgen), Schließtage und Ferien (auch nach Namen, z. B. Weihnachten), Durchwahl einer Gruppe, Krankmelden, Platz/Anmeldung (je Bereich), nächste Termine, Adresse. Sonst aus den häufigen Fragen, jetzt mit Tippfehler-Toleranz, Vorschlägen schon beim Tippen und „Auch passend“.

## Ja-Ideen Katalog 4, zweite Runde (16.11.2026)
- **46 Feiertage im Monatskalender:** Feiertage haben einen eigenen Rahmen, stehen in der Legende und mit Namen unter dem Kalender.
- **47 Elternbrief teilen und drucken:** Jeder Brief hat „Teilen“ (Handy-Teilen oder Link kopieren, Link öffnet den Brief) und „Drucken“ (nur der Brief, mit Kopfzeile).
- **54 „Meinten Sie …?“ in der Suche:** bei Tippfehlern ein Vorschlag (z. B. Feinplan → Ferienplan); Tipp oder Enter übernimmt ihn.
- **63 Wimpelkette im Jahreslauf:** Die Wimpel im Fußbereich wechseln die Farben mit der Jahreszeit, nur Farbtöne aus der Familie.
- **65 Fehlt ein Foto:** Statt eines kaputten Bildes erscheint ein ruhiges Salbei-Muster mit der Bildbeschreibung.
- **73 Weg zu uns:** „Route öffnen“ jetzt auch im Fußbereich jeder Seite (Apple Karten auf Apple-Geräten, sonst Google Maps). Offen: nächste Haltestelle und Parken – Angaben vom Hort.
- **75 Tag der offenen Tür:** Band auf der Startseite sechs Wochen vor einem passenden Termin (siehe daten/LIESMICH.txt).
- **82 Kaputte Links finden:** Link-Prüfung beim Bauen (Dateien und Sprungziele).
- **95 Nummer kopieren am Computer:** Am Computer kopiert ein Klick auf eine Telefonnummer die Nummer; am Handy wird wie gewohnt angerufen.
- **96 Monatskalender zum Wischen:** Das Monatsraster folgt jetzt dem Finger und federt zurück, wenn man nicht weit genug wischt.
- **79 Kinderzeichnungen:** erst als Entwurf (`entwurf/zeichnungen/kinderzeichnungen.html`, private Vorschau https://claude.ai/artifact/XTvjDPfxfeqSaNMbVq6HE6) – Einbau nach Rückmeldung.

## Handy-Menü, Datenschutz, Merken-Ideen (16.11.2026)
- **Handy-Menü:** „Kind krankmelden“ im Kasten „Wir sind für Sie da“ entfernt; Telefon und E-Mail sehen jetzt aus wie die Krankmelde-Karte (heller Kasten, rosé Symbolkachel).
- **Fotos:** geprüft – alle JPG sind schon höchstens 1600 px groß und optimiert; Browser laden ohnehin die kleineren WebP-Fassungen. Nichts zu tun.
- **Datenschutz:** ergänzt um Rechtsgrundlagen (KDG), Abschnitt „Was die Seite in Ihrem Browser speichert“ und die Aufsicht (Katholisches Datenschutzzentrum Bayern, Nürnberg). Datenschutzbeauftragte: Katrin Hofmann; Server-Protokolle: 7 Tage (beim Hoster so einstellen). Offen: Hoster, Datum; ggf. eigene E-Mail-Adresse für Frau Hofmann.
- **Termine nach Bereich (44):** neue Spalte „Bereich“ in termine.csv; Knöpfe Alle · Krippe · Kindergarten · Hort auf „Aktuelles“ (Liste und Kalender); Termine fürs ganze Haus bleiben immer sichtbar.
- **Abholvollmacht (48) und Abwesenheit (86):** E-Mail-Vorlagen auf „Kontakt“ und im Formular-Lotsen bei „Downloads“.
- **Krankmelden mit einem Tipp (2):** Die zuletzt angerufene Gruppe steht beim nächsten Mal als großer Knopf oben (nur im eigenen Browser gespeichert).
- **Sprungleiste (Überblick … Schließtage):** Der Punkt wechselt erst, wenn die Überschrift des Abschnitts oben unter der Leiste angekommen ist (vorher zu früh). Gilt für alle Seiten mit dieser Leiste.

## Prüfung „7 UI-Fehler“ (17.11.2026)
- Gemessen auf allen Seiten am Handy: keine dünne Schrift (alles mindestens 400), keine vagen Knopftexte („Ja/Nein/OK“), Auswahl immer deutlich (dunkler oder rosé Hintergrund).
- Tippflächen auf mindestens 44 × 44 px gebracht: Umschalter Liste/Kalender, Bereichs-Filter, Abo-Reiter, Fragen-Themen, Vorschläge im Fragen-Helfer, Logo, „Alle Termine“-Link im Hinweis, „Route öffnen“, „Als App“, „Bewegung aus“. Fließtext-Links und Begriffs-Erklärungen im Text sind (wie in den Richtlinien) ausgenommen.
- Verschachtelte Rundungen: Symbolkacheln innen kleiner gerundet als ihre Karte (Krankmelden 8 px, Gruppenzeichen 4 px, PDF-Kachel 6 px, Kontakt-Kacheln 12 px).
- Symbol-Knöpfe ohne Text zeigen ihre Beschriftung jetzt auch als Hinweis beim Darüberfahren.

## Korrektur gelesen (16.11.2026)
- Rechtschreibung/Grammatik: „Herzlich willkommen“, „Platz im Kindergarten/Kinderhort“, Kommas (Schlafraum, Wickelraum), Dativ (Außenbereich Krippe), „Meistgestellte Fragen“, „Inhouse-Schulungen“, „freinehmen“.
- Sprache geglättet: Bobbycars/kleine Räder, „kleines Bällebad“, „etwa vier Wochen“ (einheitlich), „Puppen- und Rollenspielecke“, „Lange Öffnungszeiten“, Hausaufgaben-Satz, „Erzieherinnen und Erziehern“, „Webseite“ statt „Homepage“.
- Vom Hort bestätigt: Kindergarten „Spielbereich im Flur“ (nicht Außenspielbereich), Krippen-Tagesablauf „9:00 Uhr Freispiel“.

## Schneller laden (16.11.2026)
- Server komprimiert jetzt (Brotli/Gzip in .htaccess). CSS/JS tragen eine Versionsnummer (?v=…) und dürfen deshalb ein Jahr im Browser bleiben – nach jeder Änderung lädt der Browser trotzdem sofort die neue Fassung (vorher bis zu eine Woche alt möglich). HTML wird nie zwischengespeichert.
- Upload-Paket enthält verkleinerte CSS/JS (−94 KB), wenn esbuild vorhanden ist (optional; ohne esbuild einfach unverkleinert).
- Dabei gefunden und behoben: Das neue Menü-Hereinschieben machte die Seite am Handy nach dem ersten Antippen doppelt so breit. Jetzt wird die Fläche freigelegt statt verschoben – gleiches Aussehen, keine Verbreiterung.

## Handy-Menü (16.11.2026)
- Fehler behoben: Das Menü spannte sich nur innerhalb der Leiste auf (Ursache: will-change an der Leiste).
- Öffnen/Schließen jetzt Variante B: schiebt sich von rechts herein (0,42 s), Seite dahinter wird leicht abgedunkelt, Schließen schneller (0,28 s). Verworfene Varianten: entwurf/leiste/menu-live.html.

## Feinschliff Bewegung (16.11.2026)
- Krankmelden, Formular-Lotse, Elternbriefe und häufige Fragen klappen weich auf und zu – per Skript, damit es auch in Safari/iPhone läuft (vorher nur Chrome). Lotse besonders ruhig (0,48 s, Inhalt geht zuerst, kommt zuletzt; immer nur ein Punkt offen).
- Termine nach Bereich: gehende Termine blenden aus, die übrigen gleiten an ihren Platz.
- „… anrufen“-Knopf blendet weich ein; Bereichs-Knöpfe geben beim Drücken nach.
- Mit „Bewegung reduzieren“ klappt alles sofort. Live-Vergleich: entwurf/animationen/.
- Runde 2: Handy-Menü „Bereiche“ gleitet auf (Einträge nacheinander); Hinweis wegklicken/Rückgängig zieht sich weich zusammen/auf; Kalender-Abo-Reiter gleicht die Höhe an; Merkliste-Zeile zieht sich beim Entfernen zusammen; „Alle … Termine anzeigen“ blendet nacheinander ein; „Gemerkte Termine“-Zeile schiebt den Inhalt weich nach unten, Knöpfe nacheinander, Zahl springt kurz auf, klappt beim letzten Entfernen weich zu.
- Runde 3: Antworten unter „Jetzt geöffnet“ blenden ein (Karte wächst mit); Kalender-Notiz blendet über; Hinweis beim Bereichs-Filter blendet ein. Damit ist die Bewegung fertig – weitere Animationen würden eher unruhig machen.

## Obere Leiste (16.11.2026)
- Verhalten wie bisher (verschwindet beim Herunterscrollen ganz, kommt beim Hochscrollen zurück), aber weicher: sanftere Kurve, 0,5 s statt 0,2 s, blendet am Ende leise aus; die Sprungleiste rückt im selben Takt nach. Reagiert etwas gelassener (erst nach 32 px nach unten, 16 px nach oben). Verworfene Varianten: entwurf/leiste/.

## Sicherheits-Check nach der 20-Punkte-Liste (16.11.2026)
- Geprüft: keine Schlüssel/Passwörter in der ganzen Git-Geschichte, keine .env-Dateien, keine fremden Pakete oder Skripte, keine Cookies, kein Debug-Code, keine Formulare, die etwas senden; XSS-Schutz, Sicherheits-Header und gesperrte interne Dateien sind da.
- Nicht zutreffend (statische Seite): Anmeldung, Benutzerrechte, Admin-Bereich, Datenbank/SQL, Rate-Limit, Kostenbremse, Datei-Uploads, CSRF, CORS.
- Neu: **Upload-Paket** `kinderhort-webseite.zip` (neben dem Ordner) wird bei jedem `python3 build.py` neu erzeugt und enthält nur öffentliche Dateien – genau diesen Inhalt auf den Webspace laden. Das alte Paket enthielt noch Notizen und eine ungeschützte .htaccess.
- HTTPS-Weiterleitung in .htaccess vorbereitet (mit Schutz gegen Endlosschleife), nach dem Umzug einschalten.

## Sicherheit (16.11.2026)
- **Erste Runde:** interne Dateien (Notizen, Pläne, Vorschau, Hilfsprogramme) per .htaccess gesperrt; Sicherheits-Header; Tabellentexte überall maskiert; gespeicherte Gruppe wird geprüft.
- **Zweite Runde („noch sicherer“):** Die Schutzregel (CSP) erlaubt jetzt auch keine eingebettete Gestaltung mehr (`style-src 'self'` ohne `'unsafe-inline'`); Vorschaubilder, Wortwolke und Reihenfolgen stehen in `css/erzeugt.css` (wird von build.py erzeugt). Zusätzliche Header: Cross-Origin-Resource-Policy, X-Permitted-Cross-Domain-Policies, upgrade-insecure-requests, form-action. Externe Links mit `noopener noreferrer`. Der Offline-Speicher nimmt nur eigene, unveränderte Antworten auf. `/.well-known/security.txt` mit Kontakt für Sicherheitshinweise (läuft 16.11.2027 ab – dann Datum erneuern).
- **Automatische Prüfung beim Bauen:** meldet unter „Daten-Prüfung“, wenn jemand eingebettete Gestaltung, eingebettete Skripte ohne Freigabe, `on…=`-Code oder unsichere neue Tabs einbaut.

## Wünsche aus Screenshots (16.11.2026)
- Kopfleiste: „Geöffnet“-Anzeige und „Strg K“ entfernt (Öffnungsstatus bleibt im Auftakt der Startseite).
- Kein Lichtstreifen mehr über Knöpfen; kein Konfetti beim Merken.
- Fotos im Auftakt bewegen sich beim Überfahren nicht mehr.
- Licht, das der Maus auf dunklen Karten folgt, viel schwächer (Deckkraft 3,5 % statt 9 %).
- Bereichsmenü wieder so breit wie die Kopfleiste (war seit dem Menü-Strich auf 571 px geschrumpft) und deckender.

## Ideenkatalog 4 (16.11.2026)
Seite: `entwurf/ideen/ideen-4.html` (gebaut mit `entwurf/ideen/mk_ideen4.py`, private Vorschau: https://claude.ai/artifact/S14G9MoJv8azSS2Sifxeoq), Auswahl in der Sammlung `ideen4` (ids `i4-01` … `i4-99`). 99 Ideen; Knopf „Zu den neuen Ideen“ und Filter „Neu dazu“ zeigen immer die jüngste Runde (zuletzt 86–99) (41–56 in einer dritten Runde: Suche mit Antworten, „Jetzt gerade“ im Tagesablauf, Termine nach Bereich, Feiertage im Kalender, Abholvollmacht, wichtiger Hinweis, Team, Eingang finden u. a.), jede mit dem Skill, aus dem sie stammt (ui-ux-pro-max, impeccable, mobile-native, gestures, dataviz, remove-animations, web-design-guidelines, choreograph, explainer, landing-page-design, humanizer, figma-designer, break-ui, nothing-design, apple-design). Nicht genutzt, weil für diese Seite unpassend: pinme (fremdes Hosting), write-swift/animate-expo (native Apps), sound-effects/motion-broll/object-separation (Video/Freistellen am eigenen Rechner), caveman.

Eingebaut (Ja): 3, 4, 5, 6, 9, 11, 19, 21, 22, 23, 24, 33, 37.
- **3 Kurzbefehle am App-Symbol:** Kind krankmelden (öffnet den Abschnitt auf der Startseite, `#krankmelden`), Termine, Durchwahlen.
- **4 Neu seit dem letzten Besuch:** grünes „neu“ an Terminen und Elternbriefen. Wann ein Eintrag zuerst auftauchte, merkt sich `daten/erstmals.json` (wird beim Bauen gepflegt – bitte mit hochladen); der letzte Besuch steht nur im Browser der Eltern.
- **5 Hinweise mit Datum:** neue Tabelle `daten/hinweise.csv` (Datum; Titel; Text). Es steht nur das Datum dabei, am Tag danach verschwindet der Hinweis. „Sankt Martin“ (11.11.) ist deshalb schon weg.
- **6 Termin nach rechts wischen = merken** (nur am Handy), **37** kurzes Vibrieren beim Merken (Android).
- **9 „Bewegung aus“** im Fußbereich, gilt für alle Seiten und wird gemerkt.
- **11 Auftakt:** beim ersten Besuch erst der Name, dann fallen die Fotos, zuletzt „Jetzt geöffnet“ und Krankmelden; bei späteren Besuchen sofort.
- **19 Daten-Wächter:** `python3 build.py` meldet am Ende Fehler in den Tabellen in Klartext (Datum unlesbar, Ende vor Anfang, doppelt, mehr als 30 Schließtage, fehlende Felder) und überspringt kaputte Zeilen statt abzubrechen.
- **21 Gruppen-Symbole** an Terminen (wenn eine Gruppe genannt ist), Durchwahlen und Krankmelden.
- **22 „Gemerkte ansehen“:** Blatt von unten mit allen gemerkten Terminen, einzeln entfernbar, nach unten ziehen schließt.
- **23 „So geht es weiter“** erscheint nach Platz anfragen / Kennenlernen.
- **24 Kurz gefragt** unter „Jetzt geöffnet“: Morgen offen? Nächste Woche? Nächste Ferien?
- **33 Erinnerung am Vorabend (18 Uhr)** in allen Kalenderdateien (Termine, Schließtage, gemerkte Termine).

## Stresstest, Critique, Handy (16.11.2026)
**break-ui** (Grenzfall-Daten in Kopien der Seite: Worst Case, leer, eins, viele) – behoben:
- Gruß im Elternbrief: **fett** mit `**…**` (alte `<strong>`-Schreibweise wird weiter verstanden). War seit der Sicherheitskorrektur als Text sichtbar.
- Leere `schliesstage.csv` bricht den Bau nicht mehr ab („Der Ferienplan für das nächste Kita-Jahr folgt in Kürze.“); Zeilen werden nach Datum sortiert, das Kita-Jahr läuft September–August.
- Keine Elternbriefe → Abschnitt und Sprungmarke entfallen; keine kommenden Termine → kein „Alle in den Kalender“.
- Internet- und E-Mail-Adressen in Terminen und Elternbriefen sind anklickbar; ab 12 Terminen „Alle N Termine anzeigen“.
- Datum steht oben neben langen Terminen; Anführungszeichen der Elternstimmen über dem Text.
- Ferienplan: zweites „Pfingsten“ (28.05.2027) heißt jetzt „Brückentag nach Fronleichnam“.
- Fokusrahmen umrandet bei Suchfeldern das sichtbare Feld.

**impeccable critique** (27/40) – umgesetzt nach Wahl:
- **Kind krankmelden** auf der Startseite (unter „Jetzt geöffnet“) und im Handy-Menü: aufklappbar, jede Gruppe direkt anrufen oder E-Mail mit Vorlage. Hinweis „Bitte geben Sie möglichst früh am Morgen Bescheid.“ – **vom Hort prüfen lassen, ob es eine feste Uhrzeit gibt.**
- **Anmeldung** auf jeder Bereichsseite („So bekommen Sie einen Platz“): Platz anfragen (Vorlage mit Bereich) und Kennenlernen vereinbaren, eigene Sprungmarke. Warteliste/Fristen/Kosten kommen dazu, sobald der Hort sie nennt.
- **Kürzer:** Startseite und Bereichsseiten zeigen nur noch den Zeitstrahl mit nächster Schließzeit + „Ganzen Ferienplan ansehen“; der volle Plan steht auf „Aktuelles“ und ist am Handy als Karten statt breiter Tabelle. Wortwolke entfernt, drei statt vier Kennzahlen. „Das zeichnet uns aus“: zwei Punkte je Gruppe, Rest über „Alle N Punkte anzeigen“.
- Aktiver Punkt im Handy-Menü: Fläche statt rosé Streifen.
- Noch offen aus der Critique: undatierte Karte „Sankt Martin“ auf Aktuelles, Kennzahl „75 % Übertritt … 2021“.

**mobile-native:** keine graue Tipp-Fläche (eigene Rückmeldung beim Drücken), Hover-Bewegung auf Touch abgefangen, keine Textauswahl auf Knöpfen, Kalender-Wischen, `color-scheme: light`. Eingabefelder ≥ 16 px (kein iPhone-Zoom). Am echten Handy prüfen: Tipp-Rückmeldung, Wischen im Kalender, Statusleiste der installierten App.

## Animationen nach Emil Kowalski (16.11.2026)
Audit mit `improve-animations`, zehn Pläne in `plans/` (alle DONE), umgesetzt von einem eigenen Agenten, danach geprüft:
- Fokusrahmen springt bei Tab sofort (keine Bewegung bei Tastatur-Aktionen).
- Liste/Kalender: Abgang 120 ms ease-out statt ease-in.
- Sprungmarken-Marker, Umschalter-Knopf: per `clip-path` statt `width`, 250 bzw. 200 ms; Menü-Strich per `scale`.
- Kurzmeldungen erscheinen per Transition (`@starting-style`), unterbrechbar.
- Hover-Bewegung nur mit echter Maus (`hover: hover` und `pointer: fine`).
- Bereichsmenü: nur Spalten 40 ms versetzt, Zeilen sofort (fertig nach ca. 0,3 s).
- Kopfleiste wird fester über eine zweite Ebene mit Deckkraft (kein Neuzeichnen beim Scrollen).
- Viewport-Werte nur bei Änderung; eine ease-out-Kurve (`--io` = `--ease-out` = `cubic-bezier(.23, 1, .32, 1)`), JS liest die Tokens.
- Nachgebessert: zwei Fehler in den Plänen 006/008 (Reihenfolge der CSS-Regeln) – Pfeil in Bereichskarten und Zoom der Raumfotos wie vorher, alte „scrolled“-Regel der Kopfleiste entfernt.

## Web Interface Guidelines (16.11.2026)
Geprüft gegen die Vercel-Richtlinien und behoben:
- Schmuck-Bewegung läuft höchstens 5 s von selbst (WCAG 2.2.2): Status- und Geöffnet-Punkt pulsieren 2×, die Welle bewegt sich kurz beim Erscheinen des Fußbereichs, Ring ums Leitungsfoto und Wortwolke bewegen sich nur beim Überfahren. Bildwechsel im Bereichskopf hat einen Pause-Knopf (oben rechts).
- Zustand in der Adresse: `?thema=essen` (Fragen), `?ansicht=kalender` (Termine), `?abo=android` (Kalender-Abo) – teilbar und neu ladbar.
- Felder mit `name`, Platzhalter mit „…“, Ladehinweise mit „…“, Datum über `Intl.DateTimeFormat`.
- Fokus im Fragen-Helfer über `:focus-visible`; keine verdeckte `transition: all` mehr.
- Überlagerungen (Bildansicht, Geschichte, App-Fenster, Suche, Handy-Menü) geben das Scrollen nicht an die Seite weiter; schnelles Tippen ohne Zoom-Verzögerung, ruhige Tipp-Markierung.

## impeccable: polish · harden · document · typeset (16.11.2026)
Audit vorher 14/20. Umgesetzt:
- **polish:** keine Feder-Kurven mehr (Download-Haken, App-Symbol); Etikett am Handy 0.8rem ohne Sperrung; farbige Streifen an runden Karten entfernt (Downloads, Anschrift, Kurzinfo, Hinweis, Räume ohne Bild); Auswahlfarbe, Cursor, Scrollleiste, Unterstreichung im Palettenton.
- **harden:** „Bewegung reduzieren“ nimmt nur Bewegung im Raum weg, Farb- und Deckkraft-Rückmeldung bleibt; lange Wörter in Überschriften trennen sauber; Bereichskopf am Handy stärker abgedunkelt (Untertitel war auf hellen Fotostellen schwer lesbar).
- **document:** `DESIGN.md` (Leitbild „Die Wimpelkette“, Wirkung „ruhig und verlässlich“) und `.impeccable/design.json`. Feste Farben als Tokens: `--ink-rgb`, `--deep-rgb`, `--paper-rgb`, `--night-rgb`, `--white-rgb`, Zustandsfarben `--state-*`, Wortwolke, Ferienplan-Tönungen.
- **typeset:** Schriftgrößen auf eine Skala (0.75 · 0.84 · 0.92 · 1 · 1.0625 · 1.15 · 1.3 · 1.6 rem + Display/Ziffern), Rundungen auf eine Skala (3 · 6 · 8 · 10 · 12 · 14/22 · 16 · 20 · 28 · 999); Lesetexte höchstens 34em; Datei-Kürzel 0.75rem; Platzhalter-Kontrast ≥ 4.5:1.
- **Entscheidung:** Die Rosé-Etiketten über Überschriften bleiben (impeccable würde sie entfernen).
- Detektor danach: nur noch die bewusst so gestalteten Symbol-Kacheln der Info-Karten.

## Sicherheitsdurchsicht (16.11.2026)
Ganze Seite geprüft (statische Seite ohne Server-Code, keine Formulare, keine fremden Skripte). Abgesichert:
- Elternbrief-Texte und Grüße aus `elternbriefe.csv` werden jetzt als reiner Text ausgegeben (vorher wurde HTML übernommen). **Folge: In der Tabelle wirkt kein HTML mehr – Absätze weiter mit `||`.**
- Termintitel im Kalender, Durchwahl-Treffer und Suchtreffer werden maskiert; „Zuletzt angesehen“ übernimmt aus dem Browser-Speicher nur Links auf eigene Seiten und merkt sich keine Fehlerseiten.
- Inhalts-Sicherheitsregel (CSP) als `<meta>` in jeder Seite: nur eigene Skripte (plus Prüfsummen der zwei eingebetteten Skripte), Bilder, Schriften, keine fremden Server. Beim Hosting zusätzlich als HTTP-Kopfzeile setzen, dazu `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` und HTTPS mit HSTS.
- Nebenbei: Markierung in der Elternbrief-Suche saß bei „ß“ verschoben.
In Ordnung waren: Service Worker (nur eigene GET-Anfragen), externe Links mit `rel="noopener"`, Kalender-Dateien maskieren Sonderzeichen, Daten als eigene Datei statt eingebettet.

## Raster (15.11.2026)
Nach dem Spickzettel „Steal this grid“: Handy 4 Spalten, 16 px Rand, 16 px Abstand · Tablet (ab 701 px) 8 Spalten, 32 px Rand, 24 px Abstand · Computer 12 Spalten, Rand automatisch (Inhalt mittig, max. 1180 px), 24 px Abstand. Umgesetzt mit `--margin` und `--gutter` für `.container` und alle Karten-Raster.
- Behoben: Der Seitenname in der Leiste (Übergang 53) blieb in der Vorschau nach dem Wechsel von „Aktuelles“ zur Startseite stehen; er richtet sich jetzt immer nach der gerade sichtbaren Seite.

## Ja-Runde Kniffe, Ideen und Übergänge (15.11.2026)
Eingebaut nach der Abstimmung in den Sammlungen `kniffe`, `auswahl` (89–112) und `uebergaenge`.
- **Kniffe:** 1 verschachtelte Rundungen (Sprungmarken 14, Termine 22/10, Alters-Etikett 6, Kontaktkarte 28) · 2 Ränder aus der Textfarbe (`--rule` = `color-mix(currentColor 16 %)`, Knöpfe 50–55 %) · 3 OKLCH war schon da · 4 Foto-Verläufe in OKLab · 5 alle Symbole Strichstärke 1,8 · 6 weiche Kanten an Sprungmarken, Rundgang, Tabellen · 7 Symbolwechsel mit Unschärfe (Merken, Teilen, Downloads, Menü) · 9 `dvh` statt `vh` · 10 Original-Aushang als Vorschaubild mit `mix-blend-mode: multiply`. Nein: 8 Dunkelmodus.
- **Ideen:** 91 Themen-Knöpfe über den Fragen · 92 Bereichskarten kippen zur Maus · 97 Hinweis ohne Internet · 101 Welle zum Fußbereich · 102 Gruppensymbole bewegen sich · 106 Leitsatz schreibt sich (nur erster Besuch, 22 ms je Buchstabe) · 107 Schwung unter der Unterschrift · 109 Bilder im Bereichsmenü blättern.
- **Übergänge:** Seitenwechsel je nach Richtung (2 seitlich nach Menü-Reihenfolge, 7 Karte für Impressum/Datenschutz, 48 nach oben aus dem Kontakt-Band, 36 sonst ruhig) · 14 Fotos öffnen sich wie ein Fenster · 15/18 schon da · 16 Reiter-Inhalt gleitet mit · 17 Fenster wächst aus dem Knopf · 19 Bereichskopf wechselt Bilder mit Kamerafahrt · 25 Zeilen steigen auf · 27 Abschnitte schieben sich heran (auf Notiz-Wunsch) · 29 Lichtkante · 30 Pfeil fliegt durch · 31 Karten heben sich · 32 Häkchen zeichnet sich · 35 Strich im Menü · 42 Menü ohne Federn (200/140 ms) · 43 Knöpfe nur Farbe + 97 % · 44 Leiste wird nach und nach fester und verschwindet weiter beim Runterscrollen · 45 Wörter rollen um · 51 Linie unter Abschnittsköpfen · 52 Rundgang als Welle · 53 Titel in der Leiste (Kopf nur auf 92 % verkleinert) · 55 Telefon klingelt · 58 Platzhalter atmen · 59 Wimpel im Logo.
- Noch offen in der Abstimmung: Katalog 112, Übergänge 34 und 47 ohne Wahl; „Merken“ bleibt liegen.

## Design-Kniffe (15.11.2026)
Seite: `entwurf/ideen/kniffe.html` (gebaut mit `entwurf/ideen/mk_kniffe.py`, private Vorschau: https://claude.ai/artifact/XX628G1RyVpLSaSQwT7A8Z), Auswahl in der Datenbank-Sammlung `kniffe` (ids `kniff-1` … `kniff-10`). Die zehn Kniffe aus dem Bild, jeweils mit Vorher/Nachher an einem echten Bauteil der Seite. Bildvergleiche in `entwurf/kniffe/vorher-nachher/`.
- Schon da: 3 OKLCH-Farbstufen.
- Teilweise: 1 verschachtelte Rundungen, 2 durchsichtige Ränder, 7 Symbolwechsel mit Unschärfe (nur Kopieren-Knopf), 9 dvh (nur Handy-Suche).
- Fehlt: 4 OKLCH-Verläufe, 5 Symbol-Strichstärke 1,8 passend zu Schrift 600, 6 weiche Kanten an Wischreihen, 8 Dunkelmodus-Tiefe (nur falls je ein Dunkelmodus kommt), 10 Aushang mit `mix-blend-mode: multiply`.
- Noch nichts eingebaut – wartet auf die Abstimmung.

## Übergänge-Katalog (15.11.2026)
Seite: `entwurf/ideen/uebergaenge.html` (private Vorschau: https://claude.ai/artifact/MwFfsnHZkLRnpvEW46xg52), Auswahl in der Datenbank-Sammlung `uebergaenge`.
Seitenwechsel: 1 Überblenden · 2 Seitlich gleiten · 3 Kreis aus dem Klickpunkt · 4 Aufsteigen aus der Unschärfe · 5 Hineinzoomen · 6 Rosé Vorhang · 7 Karte legt sich darüber · 8 Inhalte nacheinander · 9 Überschrift wandert mit · 10 Welle · 11 Mosaik
Abschnitte: 12 Abschnitte stapeln sich · 13 Schräge Kanten · 14 Bild öffnet sich wie ein Fenster · 15 Inhalte steigen auf (schon eingebaut)
Elemente: 16 Reiter mit mitgleitendem Inhalt · 17 Fenster wächst aus dem Knopf (schon eingebaut) · 18 Fragen klappen weich auf (schon eingebaut) · 19 Bilderwechsel mit Kamerafahrt

Entscheidung offen.

## Feinschliff nach „unslop“ (15.11.2026)
Bestandsaufnahme mit dem Plugin-Leitfaden „unslop“ (Polier-Modus, Farben/Schrift/Aufbau bleiben). Umgesetzt:
- Gruppensymbole: Emojis durch Liniensymbole ersetzt (Sonne, Stern, Bär, Biene, Spatz)
- Etiketten in normaler Schreibweise statt GROSSBUCHSTABEN mit Sperrung (10 Stellen)
- Schriftstärken 700/800 auf 600, Hierarchie über Größe
- „Schön, dass Sie da sind“ ohne Ausrufezeichen (Leitsatz und Briefanrede bleiben)
- Rundungen abgestuft: Knöpfe 12 px, Etiketten 8 px, Umschalter 12/8 px, kleine Marken 6 px
- 165 Abstände ins 4-Pixel-Raster
- Kopfleiste: Name am Computer zweizeilig, damit der Geöffnet-Punkt ihn nicht überdeckt
Bewusst behalten (vom Hort gewählt): Wortwolke, Jahreszeiten, Tiefe beim Scrollen, Collage-Neigung, Tageslicht, Licht unter der Maus, Magnet-Knöpfe, Konfetti, pulsierender Geöffnet-Punkt.
Vergleichsbilder: `entwurf/unslop/`

## Übergänge – Nachtrag 20–35 (15.11.2026)
Seitenwechsel: 20 Jalousie · 21 Seite blättert um · 22 Schräg wischen · 23 Seite öffnet sich wie eine Tür · 24 Weicher Schwenk
Abschnitte: 25 Text steigt Zeile für Zeile auf · 26 Fotoreihe rollt beim Scrollen · 27 Abschnitt schiebt sich heran · 28 Bild bleibt, Text wandert
Kleine Animationen: 29 Lichtkante über den Knopf · 30 Pfeil fliegt durch · 31 Karten heben sich an · 32 Häkchen zeichnet sich · 33 Fotos wischen herein · 34 Wimpel schwingen zur Begrüßung · 35 Strich wandert im Menü mit

Entscheidung offen.

## Übergänge – Nachtrag 36–46 (15.11.2026, nach dem Leitfaden „unslop“)
Verbesserung für alle Übergänge: eine Bewegungskurve `cubic-bezier(.22,1,.36,1)`, Menü-Strich (35) animiert nicht mehr die Breite.
36 Ruhig nach Lehrbuch (Empfehlung) · 37 Rasterpunkte · 38 Zweifarbig überblenden · 39 Wimpel als Ladeanzeige · 40 Foto baut sich aus Buchstaben auf · 41 Fotos laden als Rasterbild · 42 Menü klappt aus dem Knopf (Empfehlung) · 43 Knöpfe nach Lehrbuch (Empfehlung) · 44 Kopfleiste wird beim Scrollen fester · 45 Wörter rollen um · 46 Kringel um den aktiven Menüpunkt

Entscheidung offen.

## Übergänge – Nachtrag 47–59 (15.11.2026)
47 Foto wird zur Seite (schon eingebaut, Empfehlung) · 48 Nach oben schieben · 49 Wimpel öffnet die Seite · 50 Weicher Fokuswechsel · 51 Trennlinie zeichnet sich (Empfehlung) · 52 Fotos erscheinen als Welle (Empfehlung) · 53 Großer Titel wird zur Leiste · 54 Fotoreihe mit Vorschau · 55 Telefon klingelt kurz · 56 Link füllt sich mit Farbe · 57 Kalenderblatt blättert · 58 Platzhalter beim Laden · 59 Wimpel im Logo wehen

Entscheidung offen.

## Diese Woche auf einen Blick (17.11.2026)
- Startseite, Bereich „Aktuelles“: Wochenleiste Mo–Fr über den Terminen.
- Zeigt je Tag Feiertag, Schließtag (rosé) oder Termin (petrol), sonst „geöffnet“; heute ist umrandet.
- Pfeile blättern bis 30 Wochen vor; am Wochenende steht dort schon die kommende Woche.
- Daten kommen automatisch aus Schliesszeiten.csv, Feiertage und Termine.csv, keine eigene Pflege nötig.
- Höhe ist vorab reserviert (kein Springen), Handy: Tage untereinander.

## Bereichsseiten: Leiste & Kurzinfo (17.11.2026)
- Leiste „Auf dieser Seite“ enger (Abstand, Innenrand, Schrift .9rem), damit beim Kinderhort alle 9 Punkte ab ca. 1180 px Fensterbreite ganz sichtbar sind; schmaler wird weiter gewischt.
- „Das Wichtigste in Kürze“ auf Krippe, Kindergarten, Hort mittig.
- Rundgang (Maus): Bildtitel steht immer ganz sichtbar, Beschreibung klappt beim Darüberfahren darunter auf (vorher war der Titel abgeschnitten).
- Leiste „Auf dieser Seite“: sichtbar beim Scrollen, blendet 1,4 s nach dem Anhalten aus (nur wenn sie oben klebt; bleibt bei Maus darüber oder Tastaturfokus).
- Bereiche-Menü (Computer): schließt nach Klick auf einen Eintrag; öffnet erst wieder, wenn die Maus erneut auf „Bereiche“ zeigt.
- Fußzeile: „Bewegung aus“ steht jetzt in der Spalte „Seiten“ unter „Als App aufs Handy“; rechts unten Platz für den Nach-oben-Knopf (verdeckte vorher den Datenschutz-Link).
- Vorschau: Datenschutz-Seite aufgenommen (Link führte dort ins Leere).
- Leiste „Auf dieser Seite“: weicheres Verschwinden (0,7–0,8 s, sanfte Kurve, 14 px nach oben, minimal kleiner); Zurückkommen zügig (0,3–0,4 s).
- Leiste „Auf dieser Seite“: Klick setzt den Balken sofort auf den gewählten Punkt; er bleibt dort, bis man ca. 160 px weiterscrollt (vorher blieb er beim Punkt davor).

## Animations-Review umgesetzt (18.11.2026)
- Suche per „/“ oder Strg+K: sofort da (per Klick weiter mit Einblenden).
- Bildansicht per Pfeiltasten: sofort wechseln, 120 ms Überblenden (per Klick/Wischen wie bisher).
- Leiste „Auf dieser Seite“ und Abschnittstitel: kein top-Übergang mehr; beim Ein-/Ausblenden der Kopfleiste gleiten sie per translate (250 ms). Ausblenden der Leiste 0,5 s.
- Zuklappen: ease-out statt ease-in. Rundgang-Federn 240 ms, Bildunterschrift 250 ms.
- Pfeile in Knöpfen: 3 px Nachrutschen statt Flug. Menüpunkte rutschen per translate statt padding.
- Jahresband-Nadel per translate. Runde Knöpfe/Teilen 97 %. Neu-Punkt aus 50 % + Einblenden. Menü-Striche per translate.
- Galerie-Filter (Baustein einblicke(), derzeit auf keiner Seite eingebunden): 280 ms, unterbrechbar.

## Animations-Audit Runde 2 umgesetzt (18.11.2026)
- Handy-Menü schließt mit ease-out 240 ms (vorher ease-in 280 ms). Öffnen unverändert.
- Leiste „Auf dieser Seite“ und Abschnittstitel gleiten im Takt der Kopfleiste (500 ms, Kurven --ease-kopf-weg / --ease-kopf-da). Kopfleiste selbst unverändert (abgenommen).
- Bereichskarten heben sich sanft an (250 ms; translate fehlte im Übergang).
- Bilder im Bereiche-Menü: Einblenden 200 ms, Zoom 300 ms. Foto-Zoom beim Darüberfahren 450 ms (Aufdecken beim Scrollen bleibt 800 ms).
- Aufgeräumt: tote Übergangsregeln der Leiste entfernt, ease-in-Kurven ersetzt, Kopfleisten-Kurven als Werte.
- Logo-Fund zurückgenommen: die Drehung greift nicht (spätere Regel setzt sie auf 0).
- Drück-Rückmeldung (97 %, 160 ms) jetzt auch für „Morgen offen?“-Fragen, Vorschlags-Knöpfe auf Kontakt und den Pause-Knopf der Bildwechsel.

## Feinschliff nach Unslop-Prüfung (18.11.2026)
- Kein Lichtstreifen mehr über den Hauptknöpfen (Hover = Farbänderung).
- Bereichskarten: Kippen zur Maus entfernt, Anheben 3 px, Foto-Zoom 1,03.
- Große Fotos bewegen sich nicht mehr mit dem Scrollen; Welle über der Fußzeile ruhig.
- Hervorhebungen im Fließtext und „Das Wichtigste in Kürze“ Gewicht 500; Überschriften, Knöpfe und Status-Zeile unverändert.
- Nicht übernommen (bewusst): Einstieg der Startseite bleibt, rosé Schilder vor Abschnitten bleiben.

## Animations-Audit Runde 4 umgesetzt (18.11.2026)
- Tiefen-Effekt beim Scrollen entfernt (Startseiten-Fotos, Titelfoto der Bereichsseiten), samt Zusatz-Zoom 110 %.
- Große Startseiten-Fotos: Hover-Zoom 103 % (vorher 116 %).
- Telefon-Symbole (Gruppen-Knöpfe bei „Kind krankmelden“, Handy-Menü) wackeln nicht mehr beim Darüberfahren.
- Abschnitte gleiten nicht mehr an das Scrollen gekoppelt heran, Seitentitel schrumpft nicht mehr; einmaliges Einblenden bleibt.
- Aufgeräumt: tote Regeln von Tiefen-Effekt und Karten-Kippen entfernt. Handy-Menü: Einträge 300 ms mit abnehmendem Versatz (0/30/55/75/90/100 ms).

## Design-Review mit Taste Skill umgesetzt (20.11.2026)
- „Kontakt“ in der Kopfleiste/im Handy-Menü mit Rand statt gefüllt (gefüllt nur die Hauptaktion).
- Foto-Karten „Weißer Raum“/„Hauseigene Küche“ verlinken auf das Foto statt auf „#“ (Bildansicht öffnet weiter per Skript).
- Begrüßung oben bündig. „Jetzt geöffnet“-Karte: Farbe unverändert (neues Dunkeltürkis zurückgenommen, passte nicht zur Palette), Text in Papierweiß (5,9 : 1).
- Zwischenüberschriften (Foto-Karten, Bereichskarten, Wochenleiste) einheitlich 1,25rem.
- Fokus-Ring ohne Einblenden. Jahreszeiten-Teilchen im Startbereich entfernt.
- Offen zur Entscheidung: Text auf Fotos (1), Startbereich-Collage (2).
- Foto-Karten der Startseite: ganzes Foto (4 : 3), Text darunter (große Karten Petrol, Rundgang hell).
- Startbereich Mittelweg: Fotos leicht gekippt im 2×2-Raster ohne Überlappung, kleiner „3“-Sticker, oben bündig; Weißer-Raum-Foto in der Collage durch Leseecke ersetzt.
- „Ein Haus für jedes Alter“ linksbündig; „Alle Termine“ im Band als Rand-Knopf (Handy: eigene Zeile); Textlinks halbfett mit feiner Linie; Fußzeilen-Links am Handy 44 px; Schließtage-Knöpfe über dem Jahresband.
- Nach-oben-Knopf: am Handy 44 px, halbdurchsichtig solange er über Text liegt.
- Korrektur: „Kontakt“ in der Kopfleiste auf der Kontakt-Seite war nach der Rand-Umstellung fast unlesbar (1,74 : 1), jetzt 6,5 : 1.

## Unterseiten-Prüfung umgesetzt (20.11.2026)
- Titelbild der Unterseiten: kräftigerer Verlauf (Variante A).
- Rundgang-Bildtext auf Petrol-Fläche. Türkis-Karten (Info/Hinweis) Text in Papierweiß.
- „Zum Downloadbereich“ im rosé Band mit Rand. Geöffnete Seite im Menü (Computer) in Rosé.
- Tagesablauf: Linie steht fest (kein Zeichnen beim Scrollen mehr).
- „Alle Termine“ im Hinweisband am Handy über die volle Breite.
- „Das Wichtigste in Kürze“ und Karten-Titel (Zielgruppe …) als Beschriftung statt Überschrift ausgezeichnet.
- Rosé Hauptknöpfe mit feinem Petrol-Rand (auf Salbei sonst fast gleich hell). Einleitungstexte unter Abschnittsüberschriften in Vordergrundfarbe (Petrol, 6,5 : 1). Fehlerseite ebenso.
- Suchfelder (Fragen-Suche, Frage-Feld Kontakt) mit sichtbarer Beschriftung. Vorschlags-Knöpfe auf Kontakt mit Rand statt weiß.
- Impressum, Datenschutz, 404 mit Taste Skill geprüft: nur Hausregeln, außer dem 404-Text.

## Kinderhort: Pädagogik-Inhalte eingebaut (21.11.2026)
- Quelle: Text vom Hort (bisher auf der Seite der Josef-Grundschule), leicht bearbeitet, keine Bilder übernommen.
- Neuer Abschnitt „Pädagogik – So arbeiten wir im Hort“ (12 Lernbereiche + 8 aufklappbare Themen), in der Leiste „Auf dieser Seite“.
- Tagesablauf: Mo–Do 15:30–16:30 Freispiel/Angebot; Hortzeit endet 17:00, Spätdienst bis 18:00; Fr 14:00–14:15 Kinderkonferenz, 14:30–16:30 Ausflug.
- Zusammenarbeit mit Schulen: Erstklässler-Abholung (6 Wochen), Lehrersprechstunden 2× jährlich.
- Bestätigt vom Hort: Ferienfreizeit Österreich, zwei Köchinnen.
- Fotos: Hortgebäude (img/hortgebaeude.jpg, Galerie-Pfeil abgeschnitten) als 1. Foto der Collage; Berghütte (img/berghuette.jpg, rechter Ausschnitt ohne Personen) im Ferien-Thema. Gebäudefoto ist vom Hort selbst gemacht (Bildrechte geklärt).
- Sticker „3 Bereiche unter einem Dach“ wieder mit Text in der Mitte der Collage.

## Leiste „Auf dieser Seite“ (21.11.2026)
- Leiste auf allen Bereichsseiten mittig statt linksbündig.
- Kinderhort (10 Punkte): etwas enger gesetzt, damit „Schließtage“ ab 1180 px Breite wieder ganz sichtbar ist. „Zusammenarbeit mit Schulen“ bleibt ausgeschrieben.
- Schmaler als 1180 px (Tablet, Handy) lässt sich die Hort-Leiste wie bisher seitlich wischen.

## Foto Ferienfreizeit Österreich (21.11.2026)
- Neues Foto der Berghütte (von der Leitung geschickt) unter „Ferien und Ferienfreizeit“. Ganzes Foto, ohne Zuschnitt. Etwas größer angezeigt (bis 460 px).

## Streberclub entfernt (21.11.2026)
- Den Streberclub gibt es nicht mehr: Abschnitt unter „Pädagogik“ und Eintrag im Tagesablauf entfernt. Freispiel- und Angebotszeit Mo–Do bleibt 15:30–16:30 Uhr. Hütte: „am Fuße des Wilden Kaisers“ war falsch, jetzt nur „in Österreich“.

## Entwurf „Design neu“ (21.11.2026)
- Wunsch: gleicher Aufbau, gleiche Schrift (Plus Jakarta Sans), gleiche Farbpalette, nur schöner und hochwertiger. Liegt in `entwurf/design-neu/design-neu.css` und wird nach `css/style.css` geladen; Vorschau mit `entwurf/design-neu/build_vorschau_neu.py`.
- Abschnitte wechseln Salbei/Papier, Karten hell (Papier) mit Petrol-Schrift und feinem Rand, Zahlen ohne Kästen, Fotos mit Text darunter, gerade Collage, Hauptknöpfe Petrol.
- Gilt als gemerkte Richtung für weitere Gestaltung. Noch nicht in die echte Seite eingebaut.
- Zweiter Entwurf „Design neu 2“ (`entwurf/design-neu-2/`): Startbereich nur Text, Fotos wie im ersten Entwurf (Haus quer oben, drei Raumfotos darunter); Status-Karte und „Kind krankmelden“ stehen unter „Termine & Unterlagen“ (Verschiebung im HTML über `umbau.py`).

## Startseite: Fotos und Kästen nach Entwurf „Design neu 2“ (21.11.2026)
- Nur auf der Startseite und nur zwei Dinge übernommen, sonst bleibt alles im bisherigen Design:
  - Fotos im Startbereich: Haus groß und quer oben, drei Raumfotos darunter, gerade; „3 Bereiche“-Kreis rosé oben rechts.
  - Status-Karte und „Kind krankmelden“ aus dem Startbereich unter „Termine & Unterlagen“ (über der Wochenübersicht) verschoben. Sprungmarke `#krankmelden` bleibt.

## Verbesserungen eingebaut (21.11.2026)
- Link „Kind krankmelden →“ im Startbereich unter den Knöpfen; öffnet den Kasten unter „Termine & Unterlagen“ (auch beim zweiten Klick).
- Status-Karte und Krankmeldung dort hell und gleich hoch.
- Hinweisband „Nächster Termin“ nur, wenn der Termin in höchstens 3 Tagen ist.
- Kinderhort-Leiste „Auf dieser Seite“ zwischen 700 und 1180 px zweizeilig.
- „Hort“-Schildchen in der Terminliste mit dunklerem Grund (Kontrast).
- Punkt 5 (hellere Karten): vier Entwürfe in `entwurf/karten-varianten/` (A Papier, B Offen, C Rahmen, D Gemischt), Vergleich als Vorschau.

## Kartenstil A „Papier-Karten“ eingebaut (21.11.2026)
- Alle Karten der Website hell (Papier) mit Petrol-Schrift, feinem Rand und weichem Schatten statt dunklem Türkis; Fotos sitzen mit schmalem Rand in der Karte, Text darunter. Aus `entwurf/karten-varianten/` (hell-basis + a-papier).
- Türkis bleibt für Hinweisband, Schließtage-Leiste und Fußbereich.
- Ferienplan-Tabelle angepasst: vergangene Zeilen gedämpft in Petrol, auf dem Handy helle Zeilen.
- Startseiten-Varianten (`entwurf/landing-varianten/`): 1 Bühne (Startbereich Petrol), 2 Papier (heller Start, Fotos auf Salbei-Fläche), 3 Zentriert (Text mittig, Fotos in einer Reihe); Einblendung beim Laden per GSAP-Timeline (GSAP-Skills), nichts am Scrollen; Umschalter nur in der Vorschau.
  - Entscheidung 21.11.2026: keine der drei Varianten, die jetzige Startseite bleibt.

## Web Interface Guidelines umgesetzt (21.11.2026)
- Sichtbarer Fokus im Suchfenster und im Frage-Feld (Kontakt), Sprungziele auf Seiten ohne Leiste nur 96 px versetzt, Suchfeld ohne Rechtschreibprüfung, „Grombühl“ mit translate="no", Tage bis zum Termin mit einem einzigen „jetzt“ berechnet.
- Vorschau „Weniger Vorlage“ (`entwurf/muster/`): redundante Etiketten weg, Rundgang als offene Fotoreihe, nur noch Kreis um „Qualität“, Zahlen als Satz, Kontakt mit großer Krankmeldung und Liste, Abschluss ohne Kasten, genauere Linktexte. Noch nicht eingebaut.

## Weniger Vorlage eingebaut (22.11.2026)
- Startseite: Etiketten „Das zeichnet uns aus“, „Virtueller Rundgang“, „Aktuelles“, „Schließtage“ entfernt (section() lässt leeres Etikett weg); Zahlen als Satz (`.fakten`); Rundgang als offene Fotoreihe (`.rundgang-reihe`); nur Kreis um „Qualität“; Abschluss ohne Kasten (`.cta-offen`); Linktexte „Zur Kinderkrippe“ usw.
- Kontakt: „Kind krankmelden“ groß in Rosé, übrige Wege als Liste.
- Vorschau Kinderhort-Etiketten (`entwurf/hort-etiketten/`): 6 von 10 entfallen (Räumlichkeiten, Tagesablauf, Das zeichnet uns aus, Zusammenarbeit mit den Schulen, Meistgestellte Fragen, Schließtage).
- Etiketten auf den Bereichsseiten aufgeräumt (22.11.2026): entfallen sind Tagesablauf, Das zeichnet uns aus, Meistgestellte Fragen, Schließtage (alle drei), Räumlichkeiten (Kindergarten, Kinderhort) und Zusammenarbeit mit den Schulen (Kinderhort). Bei der Krippe bleibt „Räumlichkeiten“, weil die Überschrift „Viel Platz für die Kleinsten“ die Räume nicht nennt.

## Handy-Menü und Rundgang (22.11.2026)
- Kasten „Wir sind für Sie da“ (Telefon, E-Mail, Anschrift) aus dem Handy-Menü entfernt (NAV_EXTRA wird nicht mehr eingesetzt).
- Kontakt-Knopf im Handy-Menü Petrol gefüllt.
- Rundgang auf Touch-Geräten: kein dunkler Verlauf mehr hinter dem Bildtext; weiche Kanten der Fotoreihe 16 statt 32 px.
- Kontakt (23.11.2026): Telefon der Zentrale und allgemeine E-Mail als erste Einträge der Liste unter „Kind krankmelden“.
- Vorschau „Kontakt kompakt“ (`entwurf/kontakt-kompakt/`): Telefon/E-Mail als große Knopfzeile ganz oben, Status klein daneben, darunter vier gleiche Einträge (Kind krankmelden, Platz anfragen, Abholung, Abwesenheit) in einer Reihe. Noch nicht eingebaut.
- Vorschau „Verbesserungen 2“ (`entwurf/verbesserungen-2/`): Kontakt kompakt + Anschrift ohne Telefon/E-Mail; Rundgang-Titel aus den Bildtexten („die Puppenecke“ → „Puppenecke“ / „im Gruppenraum“, 20 Bilder). Zeitangaben-Liste (55 Angaben) und Ladezeitmessung erstellt. Hausfoto: es gibt kein größeres Original.

## Kontakt kompakt, Rundgang-Titel, schnellere Startseite eingebaut (23.11.2026)
- Kontakt: Telefon/E-Mail als Knopfzeile mit Öffnungsstatus, darunter vier gleiche Einträge (Kind krankmelden, Platz anfragen, Abholung, Abwesenheit); Anschrift nur mit Adresse, Route und vCard.
- Rundgang: `tour_titel()` macht aus kurzen Bildtexten den Titel („Puppenecke“ – „im Gruppenraum“).
- Startseite: nur das Hausfoto lädt sofort (fetchpriority high), die drei kleinen Fotos verzögert und in passender Größe. Gemessen auf schwachem 3G: größtes Element 10,6 → 7,4 s (ohne Komprimierung), gutes 4G 2,1 → 1,8 s.
- Offen: Zeitangaben – die Leitung schickt die richtigen Uhrzeiten (drei Rückfragen in der Liste).
- Vorschau „Verbesserungen 3“ (`entwurf/verbesserungen-3/`): Aktuelles ohne „Vormerktermine“/„Schließtage“-Etikett, Kontakt mit Links zu den Fragen je Bereich, Downloads: Dateien nur einmal („Für alle Bereiche“, „Nur Kinderhort“), ruhigere Dateizeilen, ohne Etiketten „Downloads“/„Kalender“ und ohne Schlussabschnitt. Noch nicht eingebaut.
- Start-Checkliste für die Leitung erstellt (Uhrzeiten, 4 Kreativraum-Fotos benennen, Impressum, Datenschutz, Foto-Einverständnis, PDF-Autor, Domain/Umzug, HTTPS, Handy-Test, spätere Wünsche).

## Verbesserungen 3 eingebaut, Fragefeld schlauer (23.11.2026)
- Aktuelles ohne Etiketten „Vormerktermine“/„Schließtage“; Kontakt mit Links zu den Fragen je Bereich; Downloads: „Für alle Bereiche“ + „Nur Kinderhort“, helle Dateizeilen, ohne Etiketten „Downloads“/„Kalender“ und ohne Schlussabschnitt.
- „Fragen Sie einfach“: versteht jetzt Wochentage und Daten („Haben Sie am 24.12. offen?“), Medikamente, Abholung durch andere Personen, Abwesenheit/Urlaub des Kindes, Fragen nach Kosten (Verweis auf persönliches Gespräch), Telefonnummer je Bereich; Synonyme (Essen/Mittagessen/Brotzeit, Schlaf/Ruhezeit, Windel/Wickeln …); bevorzugt Antworten aus dem genannten Bereich. Bereichswörter allein („Krippe“) lösen keine Durchwahl mehr aus.
- Wichtiger Hinweis (`daten/dringend.csv`, Spalten von;bis;Text): eingebaut, aber leer – ohne Eintrag ändert sich nichts. Erscheint oben auf allen Seiten und in der Status-Anzeige. Vorschau mit Beispiel: `entwurf/dringend/`.
- Aushang A4 mit QR-Codes (Website, Kind krankmelden, Termine abonnieren): `entwurf/aushang/aushang.pdf`, erzeugt mit `aushang.py` (Paket qrcode). QR-Codes vor dem Aushängen mit einem Handy testen, sobald die Domain läuft.
- Fehlerseite und Weiterleitungen alter WordPress-Adressen gab es schon (404.html, .htaccess).
- Team-Anleitung aktualisiert (23.11.2026): neuer Schritt 6 „Wichtiger Hinweis“ (dringend.csv), Übersicht ergänzt, neue Bildschirmfotos im hellen Kartenstil; PDF neu: Anleitung-Webseite-pflegen.pdf (8 Seiten).

## Generalprobe (23.11.2026)
- Alle 10 Seiten × 5 Breiten (320, 390, 768, 1280, 1920): keine Skriptfehler, keine fehlenden Dateien oder Bilder, alle Bilder mit Alt-Text, 306 interne Links und alle Sprungziele vorhanden, Telefon- und E-Mail-Links korrekt, Druck des Ferienplans ohne Kopfleiste, offline erreichbar (Service Worker), Fragefeld 16 Beispielfragen.
- Behoben: Downloads ragten bei 320 px über den Rand („Medikamentenvereinbarung“); Kalenderdateien falten lange Zeilen jetzt nach RFC 5545 (für Outlook).
- Kreativraum-Fotos benannt (23.11.2026): „Blick aus der Bauecke – in den Kreativraum“, „Unser Kreativraum – Freizeitbereich der Hortkinder“, „Piratenausguck – im Kreativraum“, „Blick über den ganzen Raum – im Kreativraum“. Alt-Text des Piratenausguck-Fotos auf der Startseite korrigiert (hieß fälschlich „Kind an der Weltkarte“).
- Startseite „Termine & Unterlagen“ (23.11.2026): Krankmelde-Kasten wird nicht mehr auf die Höhe der Status-Karte gestreckt (wirkte leer).
- „Kind krankmelden“ von der Startseite entfernt (23.11.2026): steht nur noch auf der Kontaktseite. Links (Startseite, Fragefeld, App-Verknüpfung, Aushang-QR, alte „#krankmelden“-Links) führen zu kontakt.html#schnell. Datenschutz: Hinweis auf gespeicherte „zuletzt angerufene Gruppe“ entfernt. Rahmen der Status-Karte heißt jetzt .heute-zeile (die alte Klasse .heute verstellte den heutigen Tag in der Wochenübersicht).
- Stresstest (23.11.2026, Skills mobile-native + break-ui, Testkopie mit extremen Daten): Funde 1 Semikolon im CSV-Text schneidet still ab, 2 Termine über mehrere Monate im Datumsfeld zerbrochen, 3 85 Hover-Effekte ohne Maus-Abfrage (bleiben auf dem Handy hängen), 4 Knopftexte markierbar, 5 langer Wichtiger Hinweis füllt den Handy-Bildschirm. Behebung als Skript `entwurf/stresstest/verbessern.py <ordner>` – am 23.11.2026 eingebaut (82 Hover-Regeln jetzt nur mit Maus). Hinweis zu Semikolons in LIESMICH.txt.
- Kleine Änderungen 1 und 2 eingebaut (23.11.2026): Krippe-Räume ohne Foto als offene Textzeilen; Küchentext gekürzt („Zwei Köchinnen kochen täglich frisch und mit regionalen Zutaten – nach aktuellen ernährungswissenschaftlichen Grundsätzen.“). Punkt 3 (Mail-Zeile bei Durchwahlen) bleibt.
- Handy-Runde (23.11.2026): A Bereichskarten der Startseite auf dem Handy kompakt (Foto ~38 % links, voller Text rechts); B Knöpfe oben auf dem Handy gleich breit, nur so breit wie der längere Text. C (doppelte Infos Kurz-Kasten / Auf einen Blick) als Vorschau mit Varianten a/b/c – Entscheidung: so lassen (c).
- Animations-Audit (23.11.2026, Skill improve-animations): unsichtbare Punkte eingebaut – Heute-Stift der Schließtage-Leiste gleitet jetzt wirklich (transition auf translate statt left), Kurven-Tokens --ease-in-out-stark und --ease-drawer statt handgeschriebener Werte (gleiche Werte, keine sichtbare Änderung). Verworfen: Leiste „Auf dieser Seite“ (top-Übergang gehört zur abgenommenen Kopfleisten-Bewegung), Rundgang-Bildtext (margin-Animation war schon ersetzt). Vorschau zum Ausprobieren für Aufklapp-Dauern (Fragen 380→250/200 ms, Gruß 450→300 ms, „Weiterlesen“ weich 220 ms) – alle am 23.11.2026 eingebaut.
- Kontakt-Einträge haben Sprungmarken (#krank, #platz, #abholung, #abwesenheit); wer über einen Link kommt, sieht den Eintrag einmal kurz rosé hinterlegt (1 s, nach dem Seitenwechsel). Alle „Kind krankmelden“-Links inkl. App-Verknüpfung und Aushang-QR zeigen jetzt auf #krank.

- 23.11.: Bewegung reduzieren auch beim Gruß („Den ganzen Gruß lesen“) und beim Heute-Stift; Einblenden der Aufklapper mit eigener Kurve (EASE_OUT).

## 25.11.2026 – Neue Startseite (Entwurf „Landing-Page-Skill“ eingebaut)
- Aufbau: Kopf (Adresse, „Eine Kita für Kinder von 11 Monaten bis 16 Jahren“, Platz anfragen, Hausfoto mit Kreis „3 Bereiche“), Leiste „Schon bei uns?“, drei Bereiche, Leitsatz auf Rosé, drei Schritte zum Platz, Weißer Raum/Küche, Gruß, 6 Fragen, Schluss „Lernen Sie uns kennen“.
- Nicht mehr auf der Startseite: Rundgang, Termine/Wochenübersicht, Status „Jetzt geöffnet“, Schließtage-Leiste (alles weiter auf Aktuelles/Bereichsseiten/Kontakt). Hinweisband und Elternstimmen bleiben.
- CSS-Block „Neue Startseite“ (Klassen lp-…). Entwurf: entwurf/landing-skill/.
- Datenschutz: Punkt „Leitsatz eingeblendet“ entfernt (gibt es nicht mehr).
- Offen: Team-Anleitung (PDF) erwähnt noch Termine/Status auf der Startseite → bei Punkt 7 mit anpassen. Bewegung auf der Startseite: Vorschläge folgen.

- 25.11.: Bewegung Startseite 1–7 eingebaut (Einstieg, Einblenden wie überall, Karten ganz klickbar, Kreis richtet sich auf, Plus→Minus, Knopf gibt nach, Leitsatz Wort für Wort). Klasse „schliesst“ beim Zuklappen in sanft().

- 25.11.: Startseite: Gartenfoto oben (img/garten.jpg, Absperrband im Bild – Rückfrage offen), a Unterschrift-Schwung, b Kringel „Qualität“ (vector-effect none, sonst nur halb gezeichnet), c Großansicht Weißer Raum/Küche, d Rosé-Rahmen beim Laden, e Linie zwischen Schritten (nur Computer). F2 Haus-Panorama in voller Breite: nur Vorschau (Foto nur 730 px).

- 25.11.: Startseite oben wieder Hausfoto (img/haus-panorama.jpg, neue Fassung ohne Pfeil-Knopf). Gartenfoto (img/garten.jpg) jetzt bei Kinderkrippe → Räumlichkeiten → Außenbereich. Neues Vorschaubild img/og-bild.jpg (gestaltet, Hausfoto, Vorlage entwurf/…/og.html im Scratchpad). Offen: F2 Hausfoto volle Breite (A/B/C), Idee 1 nächster Termin in Leiste.
- 25.11.: Entschieden: Hausfoto nur einmal (oben), kein zweites Mal in voller Breite. Nächster Termin in der Leiste: nicht einbauen.
- 25.11.: Außenbereich Krippe: enger zugeschnittenes Gartenfoto (weniger Absperrband). Vorschaubild (4) bestätigt.
- 25.11.: Neues Hausfoto (2000 px) oben + im Vorschaubild. Startseite: Nummern ploppen mit der Linie, Symbole (Umschlag, Pfeil rechts hinter Text, Hörer), Altersschilder ploppen nach, Kreis → #bereiche, ganzer Gruß aufklappbar, „Weitere Fragen“-Links, Leiste auf dem Handy als Reihe aus 4 Feldern mit Symbolen. Außenbereich mit Gartenfoto jetzt bei Krippe, Kindergarten (vorher „Garten“) und Hort (neu, Text aus vorhandenen Angaben – bitte vom Team prüfen lassen). rooms(): optionaler Alt-Text.
- 25.11.: Startseite: „Platz anfragen“-Block mit zwei gleichen Knöpfen (Per E-Mail anfragen / Anrufen), Links unter den 3 Schritten (KENNEN_MAIL neu), Außenbereich als 3. Karte, Schluss mit zwei gleichen Knöpfen + Adresse + Route (js-route braucht <span>), Hausfoto oben groß ansehen. Wellenkante: nein.
- 25.11.: Startseite: Gruppen als Schildchen auf den Bereichskarten (Sonne, Sterne / Bären, Bienen, Spatzen; Namen aus dem Text entfernt), „Ihre Frage ist nicht dabei? → Fragefeld“ statt „Weitere Fragen“-Links, Lupe auf den drei Fotos.
- 25.11.: Bereichsseiten Anmeldung: Nummern 1/2 entfernt, „Kennenlernen vereinbaren“ jetzt rosé (btn-primary). Hort-Außenbereich-Text vom Team bestätigt.
- 25.11.: Team-Anleitung angepasst (Startseite ohne Termine/Status, „Jetzt geöffnet“ auf Kontakt, Mehrmonats-Termine, Hinweis bis ~200 Zeichen, Semikolon-Meldung). PDF neu (8 Seiten). PDF per Playwright aus entwurf/anleitung/anleitung.html.
- 25.11.: Neue Seite neu-bei-uns.html (verlinkt: Fußbereich „Seiten“, Bereichsseiten unter Anmeldung, Suche). Schließtage-Knopf jetzt „Schließtage abonnieren“ → downloads.html#abo mit Hinweis „Kostenlos und ohne Anmeldung“; Abo-Kasten auf Downloads: „Kalender abonnieren – kostenlos“.
- 25.11.: Bereichsseiten-Kopf mit rosé Rahmen + Kreis (ab 11 Monaten / ab 3 Jahren / ab der 1. Klasse; page_hero(kreis=…)). 404: „Zur Startseite“ + „Kind krankmelden“. Neu bei uns: Foto Kindergarten-Gruppenraum, Kachel-Symbole heben sich, „Als Blatt drucken“ (eine A4-Seite, QR img/qr-neu-bei-uns.svg, statisch erzeugt). Kontakt: „Jetzt geöffnet“-Punkt pulsiert einmal. Knöpfe-Vereinheitlichung (1): nein.
- 25.11.: Rahmen auch bei Aktuelles/Downloads (page_hero rahmen=True), „Auch bei uns im Haus“ auf allen Bereichsseiten (Karten aus der Startseite übernommen, auch_bei_uns()), Alters-Kreis verlinkt #ueberblick + richtet sich auf, Kurz-Kasten-Symbole ploppen nacheinander.
- 25.11.: Aktuelles: Kasten neben Terminen „Termine abonnieren – kostenlos“ (→ downloads.html#abo), Knopf „Termine abonnieren“ statt „Alle in den Kalender“.
- 25.11.: Fragen-Knopf überall gleich (Plus wird Minus, halbe Drehung) – Bereichsseiten wie Startseite; Striche gezeichnet statt „+“-Zeichen.
- 25.11.: Entschieden: Pfeil-Aufklapper („Was möchten Sie tun?“, „Den ganzen Gruß lesen“) bleiben mit Pfeil, kein runder Knopf.
- 26.11.: Logo-Animation Variante 3 (Kreis rollt herein, Wimpel wehen), einmal pro Besuch (sessionStorage „logo-ein“), nicht bei „Bewegung aus“/reduzierter Bewegung.
- 26.11.: Menü auf Tablet/Handy (bis 1180px): Bereiche als Fotokarten (Entwurf B), drei nebeneinander, Handy untereinander. Computer-Menü unverändert.
- 28.11.: Neue Fotos: Weißer Raum (5 Fotos, Hauptfoto Wassersäulen in Räumen aller Bereiche + Startseite, alle 5 in den Rundgängen), Hort-Spielflur Bibliothek (Räume + Rundgang), Kindergarten-Spielbereich (Rundgang), Hort-Basteln (Rundgang), Angebotstafel unter dem Hort-Tagesablauf. Flur mit Weihnachtssocken: nicht verwendet.
- 28.11.: Startseite Großansicht: Weißer Raum blättert durch seine 5 Fotos, Außenbereich durch Garten + Hausfoto, Küche einzeln (versteckte .lb-mehr-Links). Pfeile in der Großansicht liegen über langen Texten, Text auf dem Handy max. 3 Zeilen.
- 30.11.: Termine: Pünktchen springen beim Merken (Burst), Datumskästchen klappen beim ersten Erscheinen herunter (Flip). Lichtschimmer über Platz anfragen: nein.
- 01.12.: Ladezeit gemessen (Handy, langsames 4G, echtes Upload-Paket mit Komprimierung): vorher LCP 1,5–1,9 s, Startseite 510 KB. Neu: mittlere Bildgröße -1200.webp im srcset → Startseite 345 KB, LCP 1,3–1,5 s (Kontakt 1,5 s ohne Bild). Messskript: speed2.js + gzserver.js im Scratchpad.
- 01.12.: Struktur: feines Papierkorn über dem ganzen Hintergrund (body::before, SVG-Rauschen, nicht im Druck), Halbton-Punkte auf rosé Flächen (Leitsatz, Schluss „Lernen Sie uns kennen“, Kopf der Kontaktseite).
- 01.12.: Kreis um „Qualität“ im Leitsatz entfernt. Entwürfe zur Schrift des Leitsatzes: Scratchpad ty.js / leitsatz.html.
- 01.12.: Leitsatz als helle Karte mit rosé Zitat-Kreis, Wörter nacheinander, Textmarker auf „Qualität“, Schild „Unser Leitsatz“ (einmalige Animation beim Erscheinen; alte Wort-für-Wort-Färbung entfernt).

## Zitat-Karten an weiteren Stellen (01.12.2026)
- Stil wie der Leitsatz: helle Karte, rosé Kreis oben, ein Wort mit Textmarker, Schild darunter; erscheint einmal beim ersten Sichtbarwerden.
- Startseite, Gruß: „Wir achten auf die Stärken jedes Kindes.“ (Petra Lachnit)
- Krippe/Kindergarten/Hort: Leitgedanke nach „Das Wichtigste in Kürze“.
- Hort-Zahlen als Karten mit Symbolen (Personen, Buch, Stern) statt Emojis; Zahl mit Marker, Hochzählen bleibt.
- Elternstimmen: Karten-Raster, erscheint nur, wenn in daten/elternstimmen.csv echte Stimmen stehen (Spalten Zitat;Von, optional Wort = markiertes Wort). Keine erfundenen Stimmen verwenden.

## Wimpelkette am Seitenende (01.12.2026)
- Entwurf 1 „Aufhängen“: Schnur zieht sich einmal von links nach rechts, Wimpel hängen sich nacheinander auf und pendeln aus (nur beim ersten Sichtbarwerden).
- Entwurf 6 „Antippen“: Antippen/Klicken lässt einen Wimpel schwingen.
- Entfernt: Wimpel wehen beim Scrollen (Regel: beim Scrollen bewegt sich nichts) und die alte Wellen-Bewegung.
- Mit „Bewegung aus“ oder reduzierter Bewegung hängt die Kette sofort fertig da.

## Vier Ideen eingebaut (01.12.2026)
- Tagesablauf: Linie zieht sich einmal von oben nach unten, Punkte und Zeiten erscheinen nacheinander (startet, sobald die Zeitleiste ins Bild kommt; auch bei sehr langen Listen).
- Gruppen-Symbole auf Krippe/Kindergarten: Antippen lässt das Symbol spielen (Sonne dreht, Stern funkelt, Bär nickt, Biene summt, Spatz hüpft). Startseite: dort sind die Gruppen Teil des Karten-Links, Antippen öffnet die Seite.
- Logo im Fußbereich: in Schrift, Schnur und 7 Wimpel zerlegt (img/logo-schrift.png, logo-schnur.png, logo-wimpel-1…7.png). Kette hängt sich einmal auf, Antippen lässt einen Wimpel schwingen. logo.png bleibt für Google (strukturierte Daten).
- Bild beim Teilen: neues og-bild.jpg (Hausfoto + „Weil Qualität zählt.“) und eigene Bilder og-krippe.jpg, og-kindergarten.jpg, og-kinderhort.jpg. Neu erzeugen: node entwurf/og_bilder.js
- Idee 6 (Heute im Ferienplan) gab es schon.

## Seitenwechsel G + E (01.12.2026)
- G „Leichte Tiefe“ für alle Seitenwechsel: alte Seite blendet aus und tritt minimal zurück (0,18 s), neue kommt minimal nach vorn (0,32 s). Leiste oben bleibt stehen. Ersetzt die bisherigen Richtungs-Übergänge (seitlich, Karte, hoch).
- E „Foto wächst“: nur beim Antippen einer Bereichskarte auf der Startseite wächst ihr Foto zum Titelbild der Bereichsseite (Name wird per Skript nur für diesen Wechsel gesetzt).
- Ohne Wirkung bei „Bewegung aus“, reduzierter Bewegung und in Browsern ohne View Transitions (dort normaler Wechsel).

## Aufgeräumt + Ladezeit (01.12.2026)
- Entfernt: nicht mehr genutzte Regeln (alte Richtungs-Seitenwechsel, alte Wellenbewegung, alte Zeitleiste, abgeschaltete Scroll-Animationen). style.css ca. 4 KB kleiner.
- Startseite: Untertitel im Kopf startet beim Einblenden mit Deckkraft 0,01 statt 0, damit der Browser ihn sofort als „sichtbar“ zählt. Größtes Element jetzt nach ca. 1,1 s statt 1,75 s (langsames 4G, gemessen mit Upload-Paket).

## Kopfleiste + Fehlerseite (01.12.2026)
- Kopfleiste: wird nicht mehr stufenlos beim Scrollen fester, sondern schaltet einmal sanft um (ab 24 px gescrollt).
- 404-Seite: schiefe Wimpelkette über der „404“, ein Wimpel fehlt und liegt unter den Knöpfen. Antippen: er fliegt zurück und schwingt aus. Bei „Bewegung aus“ springt er sofort an seinen Platz.
- Vorlesen-Knopf: Entwürfe für eine kleinere, unauffälligere Version folgen.

## Abschlusstest (01.12.2026)
- Geprüft: schnelles Mehrfach-Tippen (Wimpel, Logo, Gruppen-Symbole, 404), Zurück-Taste mitten im Seitenwechsel, mehrere Wechsel kurz hintereinander, iPad quer (7 Seiten), älterer Browser ohne Einblend-Beobachter/Animations-Schnittstelle, „Bewegung aus“.
- Behoben: 404-Wimpel ließ sich in älteren Browsern nicht aufhängen (fehlende Animations-Schnittstelle) → springt dort direkt an seinen Platz.
- Bei „Bewegung aus“ laufen nur noch kurze Farb-/Deckkraft-Überblendungen (0,15 s), gewollt.
- Testskript: scratchpad abschluss.js (nicht im Projekt).

## Stand-Datum + Suche (01.12.2026)
- „Stand: …“ unter Schließtage (Aktuelles + Bereichsseiten) und Aktuelle Termine. Datum = letzte inhaltliche Änderung von daten/schliesstage.csv bzw. daten/termine.csv; gemerkt in daten/stand.json (wird beim Bauen automatisch aktualisiert, mit committen).
- Suche: Tippfehler-Toleranz und „Meinten Sie …?“ gab es schon (geprüft: Schliestage, Kinderkripe, Anmeldng, krankmeldn, Mitagessen, Ferein, Telefn, Hortt). Keine Änderung nötig.

## Tagesablauf als A4-Blatt (Entwurf C, 01.12.2026)
- Knopf „Als Blatt drucken“ unter der Überschrift „Tagesablauf“ auf Krippe, Kindergarten, Hort (vom Skript eingefügt).
- Das Blatt wird beim Klick aus dem Tagesablauf der Seite gebaut (Salbei-Rahmen, Wimpelkette, Uhrzeiten in rosé Kapseln, Zwischenüberschriften beim Hort). Passt der Text nicht auf eine Seite, wird die Schrift schrittweise kleiner (Hort: 9,5 pt, sonst 10,5 pt). Immer genau 1 Seite A4.

## Druckblätter im Salbei-Stil (01.12.2026)
- Gemeinsamer Baukasten in js/main.js (drucken(): Salbei-Rahmen, Wimpelkette, Fußzeile, Schrift wird nur bei Bedarf kleiner, immer 1 Seite A4).
- Ferienplan (Aktuelles, Knopf „Ferienplan drucken“): Liste aus der Tabelle, mit Summe und Stand. Behebt den alten Ausdruck, bei dem die Tabelle rechts abgeschnitten war.
- Neu bei uns (Knopf „Als Blatt drucken“): Inhalte der Seite + QR-Code.
- Kontakt: neuer Knopf „Telefonliste drucken“ unter den Durchwahlen; Nummern kommen aus der Seite.
- Strg+P ohne Knopf druckt weiterhin die normale Druckansicht der Seite.
- Ferienplan-Knopf jetzt auch bei der kurzen Schließtage-Übersicht auf Krippe/Kindergarten/Hort (versteckte Datentabelle .plan-druck liefert die Zeilen).
- Team-Anleitung (PDF) um Abschnitt 9 „Was die Webseite von selbst erledigt“ ergänzt (Stand-Datum, Druckblätter), Hinweis zu stand.json. Jetzt 9 Seiten.

## QR-Codes + „Zum Ausdrucken“ (01.12.2026)
- QR-Codes (img/qr-abo.svg, qr-kontakt.svg, qr-kinderkrippe/-kindergarten/-kinderhort.svg) erzeugt mit entwurf/qr_codes.py (segno). Ferienplan → Kalender-Abo, Telefonliste → Kontaktdatei (.vcf), Tagesablauf → Bereichsseite. Funktionieren, sobald die Seite unter kinderhort-grombuehl.de läuft.
- Druckblatt wartet, bis die QR-Bilder geladen sind (höchstens 1,5 s), dann Druckfenster.
- Downloads: neuer Abschnitt „Zum Ausdrucken“ mit 6 Karten + Vorschaubild (img/druck-*.webp, aus den Test-PDFs erzeugt; bei größeren Änderungen der Blätter neu erzeugen). Links mit ?druck=tagesablauf|ferienplan|neu|telefon öffnen die Seite und direkt das Druckfenster; der Zusatz verschwindet danach aus der Adresse.
- Hort-Tagesablauf mit QR-Code: Schrift 8,75 pt (passt so auf eine Seite).

## Termine-Blatt + Jahresposter (01.12.2026)
- Aktuelles: Knopf „Termine drucken“ (unter „Aktuelle Termine“): Termine + kommende Schließzeiten nach Datum, Schließtage rosé, Bereichs-Schild, QR zum Abo.
- „Jahresposter drucken“ neu im Salbei-Stil (12 Monate, Schließtage rosé, Feiertage mit Ring, Summe, Stand, QR). Alter Poster-Code entfernt.
- Zum Ausdrucken (Downloads) jetzt 8 Karten, inkl. Termine und Jahresposter (?druck=termine / ?druck=poster).
- Start-Checkliste (Artefakt) um „Selbst ausprobieren“ mit 10 Punkten ergänzt.

## Aufräumen + Entscheidung Vorlesen (01.12.2026)
- Entfernt: alte Regeln für Jahresposter (.poster-print) und alten Ferienplan-Druck (print-plan).
- „Termine drucken“ steht jetzt fest im HTML (kein Verrutschen beim Laden mehr, CLS auf Aktuelles wieder 0).
- Entscheidung: KEINE Vorlese-Funktion.

## „Jetzt“ im Tagesablauf + Übersetzen-Hilfe (01.12.2026)
- Tagesablauf (Krippe/Kindergarten/Hort): An Öffnungstagen wird der laufende Abschnitt rosé hinterlegt mit Schild „Jetzt“ (aktualisiert jede Minute). Nicht an Wochenenden, Feiertagen, Schließzeiten und außerhalb der Zeiten. Hort: berücksichtigt „Montag bis Donnerstag“, „Freitags“, „Täglich“. Richtet sich nach den Uhrzeiten im Tagesablauf (noch unbestätigt!).
- Fußbereich: „Übersetzen · Translate“ (2 Wörter, Wunsch) öffnet kurze Anleitung für iPhone/Android/Computer. Nichts wird an fremde Dienste geschickt.
- Abgelehnt: Abendmodus, Countdown zum ersten Tag (nicht gewählt).

## Handy-Menü + Platz-Abschnitt (01.12.2026)
- Handy-Menü: Die Liste beginnt jetzt immer 24 px unter dem Schließen-Knopf (Position wird beim Öffnen gemessen). Vorher konnte das X auf Geräten/Apps mit großem oberem Rand über „Startseite“ liegen.
- Startseite „So bekommen Sie einen Platz“: Hintergrund heller Salbei statt Papier, damit die weißen Karten nicht auf Weiß liegen.

## Handy-Menü Entwurf G (02.12.2026)
- Nur Handy (bis 760 px): große Wörter mittig, keine Linien, aktuelle Seite mit rosé Marker, Logo oben mittig, Schließen-Knopf rund unten in Daumennähe (.nav-zu, in build.py im Menü). Bereiche klappen als drei schlichte Zeilen auf.
- iPad/Computer unverändert (Fotokarten-Menü bzw. Leiste).
- Abgelehnt: Menü-Entwürfe A–F, H.

## Fehler aus dem Aufräumen behoben (02.12.2026)
- Beim Entfernen der alten Scroll-Animationen (01.12.) war eine schließende Klammer „}“ in style.css stehen geblieben. Dadurch wurde die direkt folgende Regel ignoriert. Klammer entfernt, esbuild meldet keine Warnung mehr.
- Kopfleiste am Computer mit dem Stand vom 30.11. verglichen (1440/1100/820 px, oben, runter, hoch gescrollt): identisch. Sie blendet sich wie seit „Kopfleiste nur beim Hochscrollen“ beim Runterscrollen aus und beim Hochscrollen wieder ein.

## PDFs im Salbei-Stil + „Zum Ausdrucken“ nach Themen (02.12.2026)
- downloads/Ferienplan_2026_27.pdf, Medikamentenvereinbarung.pdf, HortABC.pdf neu im Salbei-Rahmen (Gestaltung A). Texte wörtlich aus den Originalen (entwurf/pdf_neu/inhalte.json), Originale gesichert in entwurf/pdf_original/.
- Neu erzeugen: python3 entwurf/pdf_neu/pdfs_salbei.py && node entwurf/pdf_neu/pdfs_salbei.js; Prüfung: python3 entwurf/pdf_neu/wortvergleich.py
- Wortvergleich: Ferienplan 286/286, Medikamente 91/91 identisch. HortABC: alle Wörter da; „Hort ABC Stand 2021“ steht als Fußzeile auf jeder der 6 Seiten (Original: 5 Textseiten). „Hort ABC Stand Mai 2011/Januar 2019“ (im Original allein auf Seite 6/7) stehen klein am Ende.
- Bewusst NICHT korrigiert (Entscheidung Team): Ferienplan-Zeile 28.05.2027 heißt im Original „Pfingsten“; Buß- und Bettag-Hinweis; Wiederholungen im HortABC (Haftung/Kündigung/Medikamente doppelt), abgebrochener Satz bei „Zahlung“.
- Downloads: „Zum Ausdrucken“ als 4 aufklappbare Gruppen (Tagesabläufe, Termine und Schließtage, Für neue Familien, Kontakt), Stil wie die Fragen.

## Startseite am Handy: Entwurf K „Weich und verspielt“ (02.12.2026)
- Nur bis 760 px Breite (body.start, CSS-Block am Ende von style.css). Computer pixelgenau unverändert (1280 px, alle Bildschirme verglichen).
- Länge am Handy (390 px): etwa 8 statt 13 Bildschirme.
- Heller Papier-Grund, Wimpelkette über dem Hausfoto und über „Lernen Sie uns kennen“ (k_wimpel() in build.py, am Computer ausgeblendet), Aufkleber „ab 11 Monaten“/„bis 16 Jahre“ am Foto, sanfte rosé/Salbei-Kreise im Hintergrund.
- „Schon bei uns?“ als helle Karte mit vier Symbol-Kacheln. Bereiche als leicht schräg gestapelte Karten (Foto links), Gruppen und „Zur …“-Link am Handy ausgeblendet (ganze Karte ist der Link).
- Leitsatz: rosé Karte mit weißem Kreis, weißem Marker und weißem Schild; Animation vom 01.12. unverändert.
- Platz: Weg mit gepunkteter Linie; der doppelte Kasten „Platz anfragen“ am Handy ausgeblendet (Knöpfe stehen unten bei „Lernen Sie uns kennen“).
- Mehr als Betreuung: zwei Spalten, erstes Bild breit. Häufige Fragen als ruhige Liste. Einleitungssätze unter den Abschnittsüberschriften am Handy ausgeblendet.
- Am Handy ausgeblendet: Adresszeile über der Überschrift, „Unsere Bereiche ansehen“, Kreis „3 Bereiche“ (Adresse steht unten).
- Nächster Schritt: Animationen der neuen Handy-Startseite.

## Startseite am Handy: Animationen (02.12.2026)
- Gewählt: 1A Aufhängen (beim Laden: Schnur spannt sich, Wimpel fallen nacheinander und schwingen aus, Aufkleber ploppen), 2A Kacheln ploppen, 3A Karten legen sich schräg ab + Alter-Schild ploppt, 4A gepunkteter Weg zeichnet sich, Schritte erscheinen beim Erreichen, 5B Fotos landen leicht gedreht, 6A (war schon so: Plus dreht sich, Antwort gleitet ein), 7A Wimpel hängen sich auf, dann Text und Knöpfe.
- Technik: main.js-Block „Startseite am Handy (Entwurf K)“ läuft vor dem allgemeinen Einblenden; nimmt den betroffenen Abschnitten die Klasse „reveal“ und setzt k-warte → k-los per IntersectionObserver (einmal). Nur bei body.start, ≤ 760 px, ohne „Bewegung aus“/reduzierte Bewegung. CSS-Block am Ende von style.css (Keyframes k-*).
- Prüfer probe.js: .k-wimpel wie .bunting ausgenommen (schwingende Wimpel ragen kurz über den Rand, sind aber abgeschnitten); Seitenbreite wird weiter geprüft (zusätzlich body.scrollWidth).
- Computer pixelgenau unverändert.

## Startseite am Handy: Antippen (02.12.2026)
- Gewählt: 1A Wimpel (angetippter schwingt, je zwei Nachbarn schwächer; oben und beim Kontakt), 2B Aufkleber lösen sich kurz und kleben wieder fest, 3A Bereichs-Karte richtet sich beim Drücken gerade aus und drückt sich ein, 4A Kachel drückt sich ein + eigenes Symbol (Telefon klingelt, Liste rutscht, Kalender blättert, Blatt hüpft), 5B Briefumschlag im „Platz anfragen“ hüpft, 6B Ring um das Foto im Gruß wächst einmal beim Erscheinen, 7B Leitsatz antippen: Wörter hüpfen nacheinander, Marker wischt mit (erst nach dem ersten Auftritt).
- Technik: main.js-Block „kleine Rückmeldungen beim Antippen“ (Web Animations, nur ≤ 760 px, nicht bei „Bewegung aus“/reduzierter Bewegung). Auftritts-Abschnitte wechseln 2,6 s nach k-los zu k-fertig, damit keine Auftritts-Animation mehr an den Elementen hängt.
- Wimpel haben unten 10 px unsichtbare Tippfläche mehr (Abstände so ausgeglichen, dass nichts verrutscht).
- Computer pixelgenau unverändert.

## Handy: Menü, „Nach oben“, Gruß und Unterseiten im Stil der Startseite (02.12.2026)
Nur bis 760 px Breite, am Computer und iPad bleibt alles wie es war.
- **Menü A:** heller Papiergrund, Wimpelkette oben (hängt sich beim Öffnen auf), zwei sanfte Kreise im Hintergrund.
- **Nach oben A:** rosé Kreis mit Petrol-Pfeil, über Text halbdurchsichtig.
- **Gruß kürzer:** Foto und Name nebeneinander, darunter der Zitat-Satz. Der Einleitungssatz steht am Handy im aufklappbaren „Den ganzen Gruß lesen“ (es fehlt nichts).
- **Fotos laden A:** die unscharfe Vorschau beim Laden gab es schon auf allen Seiten.
- **Unterseiten:** heller Grund, weiße Karten, Wimpelkette über dem Kopf, Foto mit runden Ecken, Kicker als Aufkleber, Überschrift und Text unter dem Foto, Sprungmarken als Knöpfchen, Leitgedanke als rosé Karte. Die langsame Kamerafahrt im Kopfbild gleitet am Handy seitlich statt zu zoomen (wegen der runden Ecken).

## Startseite am Computer und iPad im Stil K (02.12.2026)
Vom Entwurf übernommen (ab 761 px): heller Papiergrund, weiße Karten, Wimpelkette oben und über dem Kontakt, weiche Kreise, Hausfoto mit runden Ecken und den Aufklebern „ab 11 Monaten“ / „bis 16 Jahre“ (der rosé Kreis „3 Bereiche“ entfällt dafür), „Schon bei uns?“ als Karte mit Symbol-Kacheln, Bereiche und „Mehr als Betreuung“ als leicht gedrehte Karten, Leitsatz auf rosé Karte, drei Schritte auf gepunktetem Weg, Gruß als weiße Karte, Fragen als Liste. Am iPad (761–900 px) stehen die Abkürzungen als vier Kacheln und die Schritte ohne Linie untereinander. Texte und Inhalte unverändert.

## Animationen nach Durchsicht mit den transitions.dev-Regeln (02.12.2026)
Gewählt: überall mein Tipp.
- **1A Menü:** Die Wimpelkette hängt sich nur beim ersten Öffnen pro Besuch auf (Merker `menue-wimpel` im Sitzungsspeicher), danach ist sie einfach da.
- **2A Unterseiten:** Die Kette hängt sich nur auf der ersten Seite eines Besuchs auf. Das frühe Skript im Kopf setzt ab der zweiten Seite die Klasse `wimpel-da`.
- **3A Startseite am Computer:** Die Wimpelkette hängt sich beim Laden auf, dann ploppen die Aufkleber. Nicht bei „Bewegung aus“ oder weniger Bewegung.
- **4A Bereichskarten am Computer:** Beim Darüberfahren richten sie sich gerade auf und heben sich leicht. Das Einblenden beim Scrollen bleibt wie bisher.
- **5A Fotos beim Darüberfahren:** einheitlich 0,4 s. Der heutige Stand war schon 0,45 bis 0,5 s, nicht 0,8 s wie im Entwurf angegeben.
- **6A Aufräumen:** Das meiste war schon erledigt (Bereiche-Menü, Lotse, Rundgang-Texte). Übrig war nur das Plus bei den Fragen, das jetzt 0,25 s statt 0,3 s braucht.
- **Nachtrag (Wunsch):** Am Computer stehen die Karten bei „Ein Haus für jedes Alter“, „So bekommen Sie einen Platz“ und „Mehr als Betreuung“ jetzt gerade und beginnen auf einer Linie. Beim Darüberfahren heben sich die Bereichskarten nur leicht an. Das Handy bleibt unverändert.
- Liste aus dem Video (Hover-Rückmeldung, Aufklapp-Menüs, weiches Scrollen, „Nach oben“-Knopf) ist schon vorhanden. Einen eigenen Mauszeiger bauen wir bewusst nicht ein, weil er die Bedienung erschwert.
- **Samt und Punkte überall (Wunsch):** Das feine Korn liegt wieder unter allen Seiten. Am hellen Papiergrund ist es schwächer (0,16), damit der Grund hell bleibt. Halbton-Punkte gibt es jetzt auf: Leitsatz-Karte, Leitgedanken-Karten der Unterseiten, den rosé Kreisen im Kopf (Startseite und Unterseiten am Handy, Startseite am Computer) und wie bisher auf der Kontakt-Fläche.
- **„Schon bei uns?“ am Computer:** Fährt man mit der Maus darüber, bekommt der Eintrag einen zarten rosé Grund, die Kachel wird kräftig rosé und neigt sich leicht (bei weniger Bewegung ohne Neigen).

## Startseite am Computer: größere, lebendigere Karten und Fragen (02.12.2026)
- **Ein Haus für jedes Alter:** größere Fotos (4:3) und Schrift, Karten in Rosé und Salbei getönt, Alter als weißer Aufkleber auf dem Foto, „Zur …“ als dunkler Knopf, alle Knöpfe auf einer Höhe.
- **So bekommen Sie einen Platz:** große rosé Zahlen (64 px) auf dem gepunkteten Weg, Links als rosé Knöpfe, „Platz anfragen“ als rosé Leiste mit Punkten.
- **Mehr als Betreuung:** größere Fotos und Schrift, Karten abwechselnd Salbei und Rosé.
- **Häufige Fragen:** links Überschrift und rosé Karte zum Fragefeld (bleibt beim Scrollen stehen), rechts weiße Fragekarten, geöffnet zart rosé. Am iPad untereinander.
- **Vorschau-Fehler behoben:** In vorschau.html hing die Seitenklasse (z. B. `start`) nicht am body, deshalb zeigte die Vorschau am Computer noch den Salbei-Grund.

## Animationen nach dem Review (02.12.2026)
- Handy, Unterseiten: keine Kamerafahrt mehr im Kopfbild (die Fotos wechseln weiter weich).
- Aufkleber auf der Startseite wachsen sanfter auf (von 85 % statt aus fast nichts).
- Wimpel und Aufkleber auf der Startseite laufen nur beim ersten Aufruf pro Besuch ab, wie auf den Unterseiten.
- Foto-Zoom beim Drüberfahren etwas schneller (0,3 s).
- Bereichskarten am Computer: nach dem Einblenden heben und senken sie sich sofort und schnell, ohne Verzögerung.
- Der Schatten beim Drüberfahren liegt als eigene Ebene darunter und wird nur eingeblendet (ruckelt nicht).

## Unterseiten im Stil der neuen Startseite (02.12.2026)
- Alle Geräte: getönte Karten (Auf einen Blick, Was uns besonders macht, Auch bei uns im Haus, Neu bei uns), Räume als weiße Karten mit runden Fotos, Fragen als runde Karten (offen rosé), ABC-Bänder rosé mit Punkten und dunklem Knopf, keine Salbei-Streifen mehr.
- Computer und iPad: heller Papiergrund mit Samt, Wimpelkette über dem Kopf (hängt sich einmal pro Besuch auf), Text links und Foto rechts mit Aufklebern, Sprungmarken als Knöpfchen, große Überschriften.
- Computer ab 901 px: Fragen mit Überschrift links und Fragekarten rechts.
- Handy: Kopf bleibt wie bisher (Foto oben, Text darunter).

## Vier neue Bewegungen (02.12.2026)
- Kopf der Unterseiten: nach der Wimpelkette ploppen Gruppen-Aufkleber und rosé Kreis auf, nur beim ersten Aufruf pro Besuch.
- „Auch bei uns im Haus“: Altersaufkleber ploppen nacheinander auf, wenn die Karten erscheinen (einmal).
- Dunkle Knöpfe „Zum …“: mit der Maus türkis, Pfeil rückt 3 px nach rechts (auch auf der Startseite).
- Tagesablauf: vom Punkt der Zeile „Jetzt“ geht einmal ein sanfter rosé Ring aus.
- Alles aus bei „Bewegung aus“ und bei reduzierter Bewegung.

## Handy-Check (02.12.2026)
- Alle Seiten bei 320, 360, 375 und 390 px geprüft: nichts ragt über den Rand, alle Tippflächen groß genug.
- Kopf: Der Schriftzug „Kath. Kinder- und Jugendhort“ lief bei 375–400 px unter die Suche, jetzt etwas kleiner mit Abstand.
- Downloads: Kopierknopf steht neben dem Abo-Knopf statt allein darunter (größer, rosé). Reiter iPhone/Android/Outlook ohne Umbruch, auch bei 320 px.

## Druckansicht (02.12.2026)
- Druckknöpfe (Tagesablauf, Ferienplan, Telefonliste, Termine, Jahresposter, Elternbrief, Neu bei uns) unverändert, alle 12 geprüft und pixelgleich.
- Ganze Seite drucken (Strg+P): schlichte Lesefassung nur mit Text, ohne Fotos und Knöpfe; Fragen werden beim Drucken mit allen Antworten gedruckt und danach wieder geschlossen. Startseite 3 statt 11 Seiten, Krippe 5 statt 7, Hort 7 statt 11, Kontakt 2 statt 3.
- Fehler behoben: Der Tagesablauf war auf Papier leer, wenn man vor dem Scrollen gedruckt hat.

## Fußbereich und 404-Seite im neuen Stil (02.12.2026)
- Fußbereich: Überschriften als rosé Aufkleber, Anschrift/Kontakt/Seiten als weiche runde Karten; am Handy stehen die Seiten zweispaltig (kürzer).
- 404-Seite: weiße Karte auf Papiergrund mit weichen Kreisen, die „0“ ist ein rosé Auge, „Zur Startseite“ als dunkler Knopf.
- Das Auge schaut nur noch einmal umher (vorher endlos).

## Tablet-Check (02.12.2026)
- Alle Seiten in 600, 700, 768, 820, 900, 1024 und 1180 px geprüft (Überbreite, abgeschnittener Text, Überlappungen, Tippflächen, Kopfzeile) und die Seitenanfänge bei 820 und 1024 px angesehen.
- Behoben: Kinderhort „mehr als Betreuung“ – die drei Zahlen-Kärtchen waren zwischen 861 und 1180 px zu schmal (Text ragte heraus, Seite wurde breiter). Sie stehen dort jetzt in voller Breite unter beiden Texten.
- Behoben: Knöpfe in Knopfreihen dürfen umbrechen statt abgeschnitten zu werden („Kontakt aufs Handy speichern“ bei ca. 900 px).
- Kein Fehler: „Hinweis ausblenden“ und die Kopier-Knöpfe sind kleiner als 44 px, haben aber eine unsichtbar vergrößerte Tippfläche.

## Elternstimmen eingebaut (02.12.2026)
- 6 Zitate wörtlich vom Hort (je 2 aus Krippe, Kindergarten, Hort), Unterschrift nur „Eltern, Bereich“ (keine Namen). Reihenfolge abwechselnd Krippe, Kindergarten, Hort.
- Je ein markiertes Wort (Spalte Wort): Geduld, Neugier, Ruhe, entspannte, Freunde, Bewegung.
- Darstellung: Zitate in normaler Textschrift 17–19 px statt großer Überschrift (lange Texte), Marker auf weißer Karte rosé, Namensschild immer unten; 761–1000 px zwei Spalten, darunter eine.
- Einverständnis der Eltern zur Veröffentlichung: vom Hort bestätigt (02.12.2026).

## Zeiten bestätigt (02.12.2026)
- Der Hort hat die Uhrzeiten weitestgehend bestätigt. Korrektur: Spätdienst 16:30–18:00 Uhr (vorher 17:30). Geändert auf der Kindergarten-Seite (Öffnungszeiten-Karte und Tagesablauf) und im Hinweis „Jetzt geöffnet“.
- HortABC (PDF): auf Wunsch des Hortes geändert zu „Den Spätdienst übernimmt das Hortpersonal von 16.30 Uhr bis 18.00 Uhr für die Kindergarten- und Schulkinder.“ (in entwurf/pdf_neu/inhalte.json, PDF neu erzeugt, weiter 6 Seiten). Der Wortvergleich mit dem Original zeigt hier deshalb eine gewollte Abweichung.

## Ladezeit-Check (02.12.2026)
- Gemessen mit dem Upload-Paket, gzip, Handy (Moto G4), langsames 4G (1,6 Mbit/s, 150 ms) und 4-fach gedrosselte CPU. Größtes Element (LCP) auf allen Hauptseiten nach 1,5–2,1 s (Google: bis 2,5 s „gut“), kein Verrutschen (CLS 0). Startseite lädt anfangs ca. 520 KB, Unterseiten 140–260 KB.
- Verbessert: Kopfbild der Unterseiten hat ab 761 px `sizes="50vw"` statt `100vw` (am Computer wurde das größte Bild geladen). Startseite Weißer Raum/Küche: 380 px statt 580 px. Foto Frau Lachnit zusätzlich als WebP (229 KB → 19 KB, PNG bleibt als Rückfall). Aushang-Vorschau auf Aktuelles als kleines WebP (104 KB → 14 KB), beim Antippen weiter das Original.
- Messskript: lade.js im Arbeitsordner (Node-Server mit gzip auf Port 8799).

## Tastatur-Check (02.12.2026)
- Alle 11 Seiten mit Tab durchgegangen (Computer 1280 px, mit und ohne „Bewegung reduzieren“): „Zum Inhalt springen“ ist überall der erste Stopp, jeder Stopp hat einen sichtbaren Fokusrahmen, nichts landet unter der Kopfleiste oder auf unsichtbaren Teilen. Skripte: tastatur.js, tastatur2.js im Arbeitsordner.
- Behoben: Handy-Menü – beim Öffnen springt der Fokus auf den ersten Eintrag (der Menü-Knopf wird dabei unsichtbar), Tab bleibt im Menü, Esc schließt und setzt den Fokus zurück auf den Menü-Knopf.
- Behoben: Bereiche-Menü am Computer – Esc schließt und setzt den Fokus auf „Bereiche“; wer mit Tab hinausgeht, schließt es ebenfalls.
- Behoben: Fotoansicht – Tab bleibt in der Ansicht (vorher lief der Fokus auf die Seite dahinter).
- Behoben: „Nach oben“ ist unsichtbar (visibility), solange er nicht eingeblendet ist; vorher bekam er auf kurzen Seiten den Fokus.
- Kein Fehler: „Durchwahl finden“ zeigt den Fokusrahmen am umgebenden Feld.

## Knopf-Symbole (02.12.2026)
- „Platz anfragen“: Das Telefon-Symbol hüpft beim Drüberfahren jetzt wie das E-Mail-Symbol um 2 px. Vorher war das Klingeln vorgesehen, aber durch die Regel „Telefon-Symbole wackeln nicht mehr“ (Animations-Audit Runde 4) abgeschaltet; dadurch bewegte sich nur das E-Mail-Symbol.

## Druckblätter im Stil K (02.12.2026)
- Alle Druckblätter (.tagesblatt): heller Papiergrund mit zwei weichen Kreisen (rosé oben rechts, Salbei unten links) statt Salbei-Rahmen, weiße Karte mit 10 mm Rundung, Überzeile als schräger rosé Aufkleber, Überschrift 700, Fußzeile mit gepunkteter rosé Linie. Elternbrief: Absender als rosé Aufkleber, gepunktete Linie unter dem Titel.
- Alle 8 Blätter weiter genau 1 Seite. Vorschaubilder img/druck-*.webp neu erzeugt (Skript druck_vorschau.js im Arbeitsordner, erste PDF-Seite, 300 × 424 px).

## Durchsicht 02.12.2026 (eingebaut nach Vorschau)
- Gruß Startseite: Namensschild unter dem Zitat entfernt, Unterschrift bleibt (zk_karte ohne „wer“ = kein Schild).
- Handy: Räume (Bereichsseiten) und Elternstimmen (Startseite) als Wischreihe (`.wisch`), Punkte darunter, Bedienhilfe nur wenn wischbar. Hort 35 → 29,5 Bildschirme, Startseite 12 → 10.
- Wischreihe rutscht beim ersten Erscheinen einmal kurz an (nicht bei weniger Bewegung / ruhiger Ansicht).
- Hort „So arbeiten wir im Hort“ am Computer in zwei Spalten.
- Startseite: Streifen „Platz anfragen“ unter den drei Schritten entfernt (E-Mail/Telefon stehen unten in „Lernen Sie uns kennen“).
- Elternstimmen: Zitat erscheint als Ganzes statt Wort für Wort; Markierung danach.
- Anheben beim Darüberfahren: alle Karten 4 px, Knöpfe 2 px; auf Touch kein Anheben.
- Leitsatz-Karte bewusst unverändert (Vergleich zeigte: mittig wirkt stärker).

## Krippen-/Kindergarten-ABC (Entwurf 02.12.2026)
- Entwurf in entwurf/abc_krippe_kiga_entwurf.json, Quelle je Stichwort: w = Webseite, h = aus HortABC übernommen (prüfen), v = neu formuliert (prüfen).
- Bewusst weggelassen: Beiträge, Buchungszeiten, Kündigung, Elternabend/-beirat, Geburtstagsablauf.
- Wartet auf Prüfung durch die Leitung, danach PDFs wie HortABC und Downloads verlinken.
- Team-Seite: nicht gewünscht.
- 02.12.2026: PDFs erstellt (downloads/KrippenABC.pdf, downloads/KindergartenABC.pdf, je 4 Seiten, Aussehen wie HortABC). Neu bauen: python3 entwurf/pdf_neu/abc_krippe_kiga.py && node entwurf/pdf_neu/abc_krippe_kiga.js. Verlinkt: ABC-Kasten auf Krippe/Kiga/Hort (Knopf öffnet PDF direkt), Downloads (Gruppen „Nur Kinderkrippe“/„Nur Kindergarten“), Neu bei uns, Suche.
- VOR DEM FREISCHALTEN: Leitung prüft die übernommenen (h) und neu formulierten (v) Stichwörter.
- 02.12.2026: FREIGEGEBEN – „ABC passt so“ (Nutzerin). Keine Änderungen.

## Fixes 02.12.2026 (Handy-Bilder der Nutzerin)
- Eingangsbereich (Raum ohne Foto) jetzt als kleine weiße Karte mit Haus-Symbol statt losem Text.
- Wimpel-Ladeanzeige blieb stehen: zeigt sich nur noch, wenn der Klick wirklich eine neue Seite lädt; weg bei hashchange/popstate/pageshow, spätestens nach 15 s.

## Speiseplan (02.12.2026)
- daten/speiseplan.csv (Datum;Gericht, Gänge mit ||). Abschnitt „Speiseplan der Woche“ auf Aktuelles nach den Terminen, Eintrag im Untermenü und in der Suche.
- Heute hervorgehoben, vergangene Tage blass; ab Montag nach der Woche verschwindet der Abschnitt von selbst.
- Beispiel KW 49 übernommen; Schreibweise korrigiert: „Cili“ → „Chili“, „Kartoffel-Wirsing Gratin“ → „Kartoffel-Wirsing-Gratin“.

## Schließtage einfacher (Entwurf 3, 02.12.2026)
- Statt des Jahresbalkens („Das Kita-Jahr“) zeigt die Seite zuerst die Antwort: dunkle Karte „Heute geöffnet / geschlossen“, die nächste Schließzeit mit Wochentagen, „Wieder offen: …“ und „N Tage bis dahin“.
- Auf Krippe, Kindergarten und Hort steht darunter die einfache Liste aller Schließzeiten; vergangene sind durchgestrichen.
- Auf „Aktuelles“ steht nur die Karte, weil dort die volle Tabelle folgt.
- Alles kommt automatisch aus daten/schliesszeiten.csv. Code: js/main.js („Schließtage: erst die Antwort“), CSS-Block „Schließtage: Antwort-Karte + Liste“.
- Vergangene Einträge (Schließtage, Speiseplan) sind gedämpft, aber gut lesbar (Kontrast geprüft).
- Weihnachten 24.12.–08.01.: 7 Schließtage laut Kita bestätigt (02.12.2026). Tabelle bleibt so.
- Speiseplan: Schreibweise „Chili con Carne“ und „Kartoffel-Wirsing-Gratin“ von der Kita bestätigt (02.12.2026).

## Google-Auftritt (02.12.2026)
- Jede Unterseite hat „Brotkrumen“ für Google (Startseite › Seite).
- Krippe, Kindergarten und Hort haben je einen eigenen Google-Eintrag als Kinderbetreuung (nur Angaben, die schon auf der Seite stehen), verknüpft mit dem Träger.
- Google-Beschreibungen von Aktuelles (jetzt mit Speiseplan) und Downloads (jetzt mit Krippen- und KindergartenABC) aktualisiert.
- Nach dem Hochladen: in der Google Search Console die sitemap.xml einreichen; Google-Unternehmensprofil prüfen (Öffnungszeiten 6:45–18:00, Fotos, Link auf die Website).

## Leichte Sprache (02.12.2026)
- Neue Seite leichte-sprache.html (im Bauskript Abschnitt „LEICHTE SPRACHE“). Nur Angaben, die auch auf den anderen Seiten stehen; Öffnungszeiten je Bereich (Krippe/Kiga 6:45–16:30, Hort 6:45–18:00).
- Regeln: kurze Sätze, ein Gedanke pro Satz, lange Wörter mit Mediopunkt (Kinder·krippe), große Schrift, ein Symbol pro Abschnitt, keine Abkürzungen.
- Schließtage dort live (gleiche Karte + Liste wie auf den Bereichsseiten).
- Zu finden: Fußbereich „Seiten“, Handy-Menü unter der Adresse, Suche („leichte sprache“, „einfach erklärt“).
- Kein offizielles Leichte-Sprache-Logo verwendet (geschützt). Ideal wäre eine Prüfung durch eine Prüfgruppe (z. B. Lebenshilfe), bevor man es offiziell „geprüfte Leichte Sprache“ nennt.
- Vorschau zeigt jetzt auch „Neu bei uns“ und „Leichte Sprache“.

## Leichte Sprache mit Sprachwahl (02.12.2026)
- Oben auf leichte-sprache.html: Knöpfe Deutsch (Leichte Sprache), English, Türkçe, العربية (von rechts nach links), Українська, Русский, Română.
- Texte stehen in leichte_sprache.py (eine Liste pro Sprache, gleiche Abschnitte). Ändern: Satz anpassen, build.py laufen lassen.
- Adresse mit Sprache teilen: leichte-sprache.html?sprache=tr (en, tr, ar, uk, ru, ro). Ist das Handy auf Türkisch, Arabisch, Ukrainisch, Russisch oder Rumänisch gestellt, öffnet sich die Seite gleich in dieser Sprache.
- Schließtage-Karte spricht jede dieser Sprachen (Namen der Schließzeiten und Datumsformat übersetzt, Tage richtig gezählt).
- In jeder Fremdsprache am Ende: „Ganze Website in …“ öffnet die Website über den Google Übersetzer (Adresse …translate.goog). Funktioniert erst, wenn die Seite online unter kinderhort-grombuehl.de ist. Google bekommt die Seite erst beim Klick; Hinweis steht dabei. In der Datenschutzerklärung sollte ein Satz dazu stehen (mit Datenschutz-Text zusammen klären).
- E-Mail-Vorlagen bleiben deutsch (damit das Team sie lesen kann); das steht in jeder Sprache dabei.
- Übersetzungen von Claude, noch nicht von Muttersprachlern geprüft. Am besten Eltern oder Kolleginnen kurz drüberlesen lassen.
- 02.12.2026: Übersetzungen freigegeben – „Übersetzungen auch“ (passen so, Nutzerin).
- Fußbereich und Handy-Menü: „Leichte Sprache · Languages“.

## Übersetzen · Translate als Sprachliste (02.12.2026, ersetzt die Sprachknöpfe auf „Leichte Sprache“)
- „Leichte Sprache“ ist wieder nur Deutsch.
- Knopf „Übersetzen · Translate“ (Fußbereich und als eigene Zeile im Handy-Menü) klappt eine Liste im Stil des Handy-Menüs auf: English, Türkçe, العربية, Українська, Русский, Română, Polski, فارسی (jeweils mit deutschem Namen daneben).
- Ein Tipp öffnet sprachen.html#xx mit den Kurzinfos in dieser Sprache. Oben auf der Seite derselbe Knopf zum Wechseln. Ohne #xx: Handy-Sprache, sonst Englisch.
- Texte aller Sprachen: leichte_sprache.py (SPRACHEN). Neue Sprache = Block kopieren, „dt“ (deutscher Name) setzen; für die Schließtage-Karte in js/main.js (SZ_T) die Wörter ergänzen.
- Polnisch und Persisch neu. Persisch und Arabisch von rechts nach links; Datum dort im westlichen Kalender mit westlichen Ziffern.
- Die alte Anleitung „Seite im Browser übersetzen“ ist ersetzt.
- Vorschau-Fehler behoben: Seiten mit Bindestrich (leichte-sprache, neu-bei-uns) öffneten in der Vorschau die Startseite.

## Fußbereich „Seiten“ aufgeräumt (02.12.2026, nach Handy-Bildern der Nutzerin)
- „Übersetzen · Translate“ aus dem Handy-Menü wieder entfernt (nur noch im Fußbereich).
- Oben 6 Seiten in zwei gleichen Spalten (am Computer eine Spalte), darunter durch eine Linie getrennt 4 gleiche Zeilen mit Symbol: Leichte Sprache, Übersetzen · Translate (klappt die Sprachliste auf), Als App aufs Handy, Bewegung aus.
- Keine Unterstreichungen mehr, alles im selben Stil.

## Tastatur verdeckt nichts mehr (02.12.2026, Handy-Bild der Nutzerin)
- Suche: auf Handy und iPad (alle Touch-Geräte) oben im sichtbaren Bereich verankert, Höhe = sichtbarer Bereich über der Tastatur (visualViewport → --vvh, --vvt). Treffer scrollen innerhalb des Fensters. Am Computer unverändert.
- Suchfelder auf den Seiten (Fragen durchsuchen, Elternbriefe, Fragefeld, Durchwahl): beim Antippen rückt das Feld nach oben (unter die Kopfleiste), damit die Treffer darunter über der Tastatur sichtbar sind; gilt jetzt auch fürs iPad.
- Test: iPhone 13 und iPad nachgestellt (Tastatur 336 bzw. 400 px) – Fenster endet über der Tastatur.

## Suche ohne Treffer (Entwurf D) + Sprachliste als Kacheln (Entwurf 1) (02.12.2026)
- Entwürfe: https://claude.ai/artifact/QiYHq1YePMMRzdw2ecpZ8f (Suche A–D, Sprachliste 1–4). Tipps D und 1 eingebaut.
- Suche ohne Treffer: Überschrift „Zu „…“ haben wir nichts gefunden“, Hinweis auf Schreibweise, 5 Vorschläge zum Antippen (Ferien, Krankmelden, Speiseplan, Öffnungszeiten, Anmeldung – alle liefern Treffer), darunter „Anrufen“ und „Frage stellen“ (kontakt.html#frag).
- Sprachliste „Übersetzen · Translate“: Kacheln in zwei Spalten (Name in der Sprache + deutscher Name), keine Flaggen (Sprachen sind keine Länder). Im Fußbereich dunkel, auf der Sprachen-Seite helles Fenster mit weißen Kacheln; die gewählte Sprache rosé umrandet.

## Mehr als Betreuung neu geordnet (02.12.2026, Handy-Bild der Nutzerin)
- Reihenfolge: Großer Außenbereich, Weißer Raum, Hauseigene Küche (Außenbereich oben).
- Handy: Außenbereich groß oben, darunter Weißer Raum und Küche als breite Karten (Bild links, Text rechts) – größer und besser lesbar als die zwei schmalen Kästchen.
- iPad hochkant: oben breit, darunter zwei nebeneinander (vorher drei sehr hohe Karten untereinander).
- Tippen auf den Text einer Karte öffnet jetzt auch die Fotos (vorher nur das Bild).
- Handy: Karten jetzt getönt wie am großen Bildschirm (Salbei-hell, Rosé-hell, Salbei-hell) statt weiß.

## Zurück zur Originalversion + Elternstimmen im Blocksatz (02.12.2026)
- Leichte Sprache und Sprachen-Seite: dunkler Knopf ganz oben „Zurück zur Originalversion“ → Startseite (immer Deutsch, wird nicht mitübersetzt).
- Das sagen Familien: Zitate im Blocksatz mit Silbentrennung (sonst große Lücken); das markierte Wort wird nie getrennt. Die Wörter blenden dort nur noch ein, ohne Hochrutschen (nötig für die Trennung).
- Knopf eingebettet: helle Leiste ganz oben (weiß, runde Ecken), links „Zurück zur Originalversion“ mit Pfeil im hellgrünen Kreis; auf der Sprachen-Seite rechts daneben „Übersetzen · Translate“ (am Handy darunter, durch eine feine Linie getrennt).

## Technik- und Animations-Check (03.12.2026)
- Geprüft: alle 13 Seiten auf Handy (320/390), Tablet, Laptop, groß – Barrierefreiheit (axe 0), Sicherheitsregeln (CSP keine Verstöße), Verrutschen beim Laden (CLS max. 0,014, gut < 0,1), 568 interne Links, Bilder, Sprungziele, Telefon-/E-Mail-Links, Drucken, Tastatur (einziger Fund ist der bekannte Fehlalarm „Durchwahl finden“).
- BEHOBEN Offline: Ohne Netz öffneten sich andere Seiten beim ersten Besuch nicht. Der Service Worker speichert jetzt beim Einrichten alle Seiten, CSS, JS und Schrift vorab (Liste wird von build.py erzeugt); ohne Netz nimmt er notfalls die Datei ohne ?v=…
- BEHOBEN Animationen: Download-Gruppen klappen jetzt sanft auf und zu wie alle anderen Aufklapper; neu eingeblendet: Gruppen-Hinweis (Krippe/Kiga), Knopfreihen der Bereichsseiten und des Ferienplans, Aktuelles (Filter, Hinweis, Aushang, Abo-Hinweis), Impressum und Datenschutz; Eltern-Leiste der Startseite blendet jetzt auch am Computer ein (Links mit kleinem Plopp nacheinander).
- Geprüft und gewollt: Raumbeschreibungen erscheinen am Computer beim Darüberfahren; Kopfbereiche haben eigene Start-Animationen; Unternavigation blendet sich in Ruhe aus; bei „Bewegung reduzieren“ ist nichts unsichtbar.
- Prüfskripte im Arbeitsordner: leicht/anim.js, leicht/anim3.js, leicht/offline.js, leicht/dg.js.

## Kontaktformular – Entwürfe (03.12.2026)
- Entwürfe: https://claude.ai/artifact/4TjrisUvpBRKvLdauJJz7y – A Klassisch, B Erst das Anliegen (Tipp), C Krankmeldung in 3 Schritten, D Wie ein Chat.
- Felder aus den vorhandenen E-Mail-Vorlagen (Frage, Platzanfrage, Krankmeldung, Abwesenheit, Abholung, Kennenlernen), Gruppen echt.
- Einbau erst, wenn der Hoster feststeht (Versand über den Hoster, kein fremder Dienst). Dazu: Datenschutz-Satz, Häkchen, unsichtbarer Spam-Schutz, Bestätigung.
- 03.12.2026 Entscheidung: A, B und C gefallen. Plan: Start mit den Anliegen-Kacheln (B); „Kind krankmelden“ führt in die 3 Schritte (C); „Frage stellen“ ist das einfache Formular (A: Name, E-Mail, Telefon freiwillig, Nachricht). Chat (D) entfällt.

## Formular „Schreiben Sie uns“ eingebaut (03.12.2026)
- Kontakt-Seite: Die vier E-Mail-Karten (Krankmelden, Platz, Abholung, Abwesenheit) sind jetzt Kacheln eines Formulars (Entwurf B), dazu „Kennenlernen“ und „Frage stellen“ (Entwurf A). „Kind krankmelden“ = 3 Schritte (Entwurf C): Gruppe → Zeitraum (heute / heute und morgen / bis Freitag / Datum) → Name; zeigt dabei die Durchwahl der gewählten Gruppe.
- VERSAND VORERST PER E-MAIL-PROGRAMM: „E-Mail vorbereiten“ öffnet das E-Mail-Programm mit fertigem Betreff und Text (wie die bisherigen Vorlagen); dazu „Text kopieren“, falls keins da ist. Es wird nichts über die Webseite verschickt, daher noch kein Datenschutz-Häkchen nötig.
- Wenn der Hoster feststeht: Versand auf den Server umstellen (Funktion senden() in main.js), E-Mail-Feld für die Antwort, Datenschutz-Häkchen + Satz in der Datenschutzerklärung, unsichtbarer Spam-Schutz.
- Alte Sprungziele kontakt.html#krank, #platz, #abholung, #abwesenheit öffnen direkt das passende Formular. Ohne JavaScript bleiben die Kacheln einfache E-Mail-Links.
- Animation (mein Tipp „Sanft gleiten“): Altes blendet kurz aus, Neues kommt gestaffelt, die Höhe gleitet mit, Schritte gleiten seitlich, Fortschrittsbalken füllt sich, Häkchen zeichnet sich; fehlende Felder wackeln kurz. Bei „Bewegung reduzieren“/„Bewegung aus“ alles sofort.

## Animations-Entwürfe Formular (03.12.2026)
Fünf Stile zum Vergleichen: Sanft gleiten (Tipp, eingebaut), Aus der Kachel wachsen, Blättern, Ganz ruhig, Mit Wimpeln. Entscheidung der Nutzerin steht noch aus.
- Entscheidung: 1 + 5 kombiniert. Das Formular gleitet sanft; nach dem Absenden weht kurz eine Wimpelkette (nicht bei „Ruhige Ansicht“ oder weniger Bewegung). Sobald der Hoster feststeht, schickt die Webseite selbst – dann öffnet sich kein E-Mail-Programm mehr.
- Kontakt umgestellt: „Schreiben Sie uns“ steht jetzt oben, darunter „Nicht das Richtige dabei?“ mit Telefon und E-Mail. Der doppelte Satz „Eilig? Rufen Sie an …“ im Formular ist dafür entfallen.
- Startseite „So bekommen Sie einen Platz“: Links unter den drei Schritten entfernt. Darunter ein gemeinsamer Kasten „Unverbindlich anfragen“ mit „Platz anfragen“ (öffnet das Formular auf der Kontaktseite) und „Anrufen“. Schritt 1 nennt jetzt das Formular statt der vorbereiteten E-Mail.

## Formular überall angebunden (03.12.2026)
Alle deutschen Stellen, die bisher eine vorbereitete E-Mail geöffnet haben, führen jetzt zum passenden Formular auf der Kontaktseite (kontakt.html#krank, #platz, #kennenlernen, #abholung, #abwesenheit, #schreiben):
Krankmelde-Kasten oben, Fußzeile „Kind krankmelden“ (alle Seiten), Startseite (Hero „Platz anfragen“, Schluss „Nachricht schreiben“), Krippe/Kindergarten/Hort (Platz anfragen, Kennenlernen), Downloads „Was möchten Sie tun?“, Hort-FAQ Krankmeldung, Antworten der Suche „Fragen Sie einfach“.
Bewusst unverändert: Leichte Sprache und Übersetzungen (Formular gibt es nur auf Deutsch), Datenschutz-Anfrage, reine E-Mail-Adressen.
- Korrektur: In der Vorschau zeigten die Knöpfe nur die Auswahl statt des Formulars (Sprungadresse wurde dort umbenannt). Behoben – jeder Knopf öffnet direkt das passende Formular. „Nachricht schreiben“ (Startseite unten) öffnet jetzt direkt „Frage stellen“.
- Bereich vorausgewählt: „Platz anfragen“ und „Kennenlernen vereinbaren“ auf Krippe/Kindergarten/Hort öffnen das Formular mit dem passenden Bereich schon eingetragen (kontakt.html#platz-kinderkrippe usw.). Von der Startseite aus bleibt „Bitte wählen“.

## Karten-Ränder und Beispiel-Texte (03.12.2026)
- Kontakt/Impressum/Datenschutz: Text in der rosé Kopfkarte hat auf dem Handy Abstand zum Rand (wurde abgeschnitten), kein dunkler Schatten mehr. Der grüne Deko-Kreis liegt jetzt hinter der Formular-Karte.
- Alle Seiten auf abgeschnittene oder randnahe Texte in Karten geprüft (360 und 390 px): „Ihre Frage“ (Fragen Sie einfach) bündig gesetzt. Rest unauffällig.
- Formulare: Beispiel-Texte in leeren Feldern (Vor- und Nachname, Ihre Telefonnummer, TT.MM.JJJJ, z. B. 7:30 bis 14:00 Uhr …). Datumsfelder zeigen „TT.MM.JJJJ“ auch auf dem iPhone. „Grund“ und „Beziehung zum Kind“ tragen das Beispiel jetzt im Feld statt in der Beschriftung.
- Tastatur: Blöcke, die noch nicht eingeblendet sind, erscheinen sofort, wenn man mit Tab hineinspringt.

## Formular: Eingaben prüfen (04.12.2026)
- Datum: alle Datumsfelder sind echte Datumsfelder (auch „Gewünschter Beginn“), nur gültige Daten möglich. Grenzen: Termine ab heute bis 3 Jahre voraus, Geburtsdatum bis heute (max. 18 Jahre zurück), Krankmeldung „bis“ ab heute bis 1 Jahr. „bis“ darf nicht vor „von“ liegen. Unvollständiges Datum wird gemeldet.
- Telefon: nur Ziffern, Leerzeichen, / und -, + nur am Anfang; Buchstaben verschwinden sofort (auch beim Einfügen). 6–15 Ziffern, sonst Hinweis.
- Regeln aus den Web-Interface-Richtlinien umgesetzt: Felder mit Namen und autocomplete, Fehlermeldung direkt am Feld und mit dem Feld verknüpft (Bildschirmleser), Sprung zum ersten Fehler ohne dass die Kopfleiste ihn verdeckt, Beispiel-Texte enden mit „…“, Einfügen nie blockiert, Warnung beim Verlassen mit ungesendetem Text.

## Datum ohne Kalender, ruhiger Sprung (04.12.2026)
- Datumsfelder öffnen keinen Kalender mehr (Wunsch der Nutzerin). Normales Feld mit Zahlentastatur, Punkte werden beim Tippen gesetzt (14032022 → 14.03.2022, 1.3.2022 → 01.03.2022). Prüfung: Format, echtes Datum (31.02. gibt es nicht), Grenzen wie vorher.
- Sprung von einem Knopf (z. B. Startseite „Platz anfragen“) öffnet das Formular sofort: kein Ein-/Ausblenden, kein Rahmen um die Überschrift.
- Nebenbei: Fehlermeldung bei abgebrochenen Seitenübergängen beseitigt.

## Feinschliff-Animationen Formular (04.12.2026)
Entwürfe (Artifact „Formular Feinschliff“): A Datum, B Fehler, C Telefon, D Ankommen – je 3 Ideen. Tipps eingebaut:
- A1: gültiges Datum → kleiner Haken im Feld + Wochentag darunter.
- B1: Fehlerhinweis gleitet weich auf, Feld färbt sich sanft rosé, kein Wackeln mehr.
- C1: Buchstabe im Telefonfeld → kurz „Nur Ziffern“ rechts im Feld.
- D1: Sprung ins Formular → salbeigrüne Unterstreichung unter der Überschrift, die ausblendet. Kein Fokusrahmen mehr um die Überschrift (eigener Fokusring ignoriert tabindex=-1).
Alles aus bei „Ruhige Ansicht“ / weniger Bewegung.

## Formular: noch mehr Feinschliff (Entwürfe E–I)
Entwürfe: https://claude.ai/artifact/5wVbDWTehpuneKCHHd328p – eingebaut sind jeweils die Tipps:
- E1 „Text kopieren“: Symbol wird weich zum Haken, Wort blendet zu „Kopiert“, Knopf salbeigrün (2,2 s).
- F1 Fertig-Seite: dünner Balken füllt sich, bis das E-Mail-Programm aufgeht (ca. 0,65 s), dann blendet er aus.
- G1 „Anderes Anliegen“/„Neues Anliegen“: Pfeil rückt beim Tippen 3 px nach links (Maus: beim Darüberfahren).
- H1 Aktives Feld: Beschriftung wird türkis.
- I1 Nachrichtenfeld wächst beim Schreiben mit (bis ca. 60 % der Bildschirmhöhe, dann Scrollbalken).
Bewusst weggelassen: Einflug beim Scrollen, hüpfende Buchstaben, Konfetti, tippende Platzhalter, Balken pro Feld.
Ruhige Ansicht / weniger Bewegung: alles ohne Übergang, kein Balken.

## Platz anfragen: eine Frage nach der anderen
Entwürfe: https://claude.ai/artifact/AWB8YDwnY6ZzsuPsbHRPVX – eingebaut sind die Tipps S1, J1, K1, L1, M1:
- S1: Nur beim Formular „Platz anfragen“ kommt immer eine Frage auf einmal (gleiche 7 Felder wie vorher). Ab Frage 2 steht der Vorname des Kindes in der Frage. Bereich wird angetippt (Kacheln statt Auswahlliste) und geht dann von selbst weiter. Am Ende „Bitte kurz prüfen“ mit „Ändern“ bei jeder Antwort; nach dem Ändern führt „Zur Übersicht“ direkt zurück.
- J1: nächste Frage gleitet von rechts, zurück von links.
- K1: Balken plus „Frage 2 von 7“.
- L1: „Weiter“ ist hell, solange ein Pflichtfeld leer ist, und wird rosé, sobald etwas drin steht (bleibt immer drückbar und sagt, was fehlt).
- M1: Zeilen der Übersicht erscheinen kurz nacheinander.
- Enter = Weiter. Oben links „Zurück“ (bei Frage 1: „Anderes Anliegen“).
Die anderen Formulare (Abwesenheit, Abholung, Kennenlernen, Frage) sind unverändert – auf Wunsch genauso umstellbar.

## Alle Formulare in kleinen Schritten (Wahl: S3)
Die Nutzerin hat „3. Drei kleine Schritte“ gewählt – gilt jetzt für alle Formulare (ersetzt „eine Frage pro Seite“):
- Platz anfragen: Ihr Kind (Name, Geburtsdatum) → Ihr Wunsch (Bereich, Beginn, Betreuungszeiten) → Ihre Kontaktdaten (Name der Eltern, Telefon).
- Kennenlernen: Ihr Wunsch (Bereich, Tage/Uhrzeiten) → Ihre Kontaktdaten.
- Abwesenheit: Ihr Kind (Name, Gruppe) → Zeitraum (von, bis, Grund).
- Abholung: Ihr Kind (Name, Gruppe) → Abholung (Tag, Person, Beziehung) + Ausweis-Hinweis.
- Frage stellen: Ihre Nachricht → Ihre Kontaktdaten.
- Krankmeldung bleibt wie gehabt (eigene 3 Schritte).
Balken + „Schritt x von y“, „Weiter“ hell bis Pflichtfelder gefüllt, Schritte gleiten (vor von rechts, zurück von links), Enter = Weiter. Bereich (Krippe/Kindergarten/Hort) wird angetippt, Gruppe bleibt Auswahlliste. Inhalt der E-Mails unverändert.
Test: leicht/gr.js (alle fünf Formulare bis zur fertigen E-Mail).

## Fehler am Feld, „(optional)“
- Fehlerhinweise stehen immer direkt unter dem betroffenen Feld (auch in den Entwürfen, Variante 3).
- „freiwillig“ heißt jetzt „(optional)“ und ist etwas größer (auch in den E-Mail-Vorlagen ohne JavaScript: „Grund (optional)“).

## Fehlerfelder einheitlich rosé, Geburtsdatum-Meldung
- Felder mit Fehler bleiben rosé hinterlegt, auch wenn man hineintippt (vorher wurde das aktive Feld weiß/türkis). Bereich-Kacheln mit Fehler ebenfalls rosé umrandet.
- Geburtsdatum: Grenze bleibt „höchstens 18 Jahre zurück“. Meldung jetzt klar: „Ihr Kind wäre damit älter als 18 Jahre. Bitte das Geburtsdatum prüfen.“

## Formular-Kopf nur bei der Auswahl
„Schreiben Sie uns / Tippen Sie an, worum es geht …“ steht nur noch über den Kacheln. Sobald ein Formular offen ist (Platz, Krankmeldung usw.), ist der Kopf ausgeblendet (für Vorleseprogramme bleibt er erhalten) und der Formular-Titel, z. B. „Platz anfragen“, wird größer.

## Formular-Gestaltung: Wimpelkette als Fortschritt (Entwurf D1)
Entwürfe: https://claude.ai/artifact/PKCb6Lo1x5QfA4tQQxFSDp – eingebaut ist mein Tipp 1:
- Statt des Balkens hängt eine kleine Wimpelkette (wie im Logo). Geschaffte Wimpel und der aktuelle sind farbig (Salbei, Rosé, Petrol), kommende weiß; der aktuelle schwingt beim Wechsel kurz ein (ruhige Ansicht: still).
- Daneben „Schritt 2 von 3“ und fett der Name des Schritts (z. B. „Ihr Wunsch“); die Gruppen-Überschrift im Formular ist dafür nur noch für Vorleseprogramme da.
- Gilt für alle Formulare, auch für die Krankmeldung (Gruppe → Zeitraum → Name und Absenden).
- „Weiter“ hat jetzt einen kleinen Pfeil.

## Formular-Gestaltung: Wahl 2 mit Logo
Die Nutzerin hat Entwurf 2 gewählt (+ Logo). Im geöffneten Formular sitzt oben ein rosé Kopf mit Punktmuster (wie die Seitenköpfe), randlos oben im weißen Kasten: links „Zurück“/„Anderes Anliegen“, rechts das runde Logo-Zeichen (Petrol-Kreis mit Wimpeln wie oben in der Kopfleiste), darunter der Titel und ein Balken „Schritt x von y“ auf weißer Spur (gleitet beim Weiterblättern). Gilt für alle Formulare und die Krankmeldung. Die Gruppen-Überschrift (z. B. „Ihr Wunsch“) ist wieder sichtbar. Die Wimpelkette als Fortschritt ist damit wieder raus (Code wimpelInnen/wimpelLeiste/balken noch vorhanden, ungenutzt).

## Fortschritt: geteilter, antippbarer Balken
- „Schritt 1 von 3“ ist weg. Der Balken geht über die ganze Breite und ist in gleich große Teile geteilt (ein Teil pro Schritt). Erreichte Teile sind türkis, der aktuelle etwas dicker, kommende weiß.
- Antippen: zurück zu jedem früheren Schritt (Eingaben bleiben); nach vorn bis zum weitesten schon erreichten Schritt – fehlt dazwischen etwas, springt es dorthin und zeigt den Fehler. Noch nicht erreichte Teile sind gesperrt.
- Krankmeldung genauso (Gruppe / Zeitraum / Name und Absenden).
- Für Vorleseprogramme heißt jeder Teil z. B. „Schritt 2 von 3: Ihr Wunsch“.

## Formular merkt Eingaben, Sternchen, ruhige Wimpelkette (04.12.2026)
- Formulare: Wer zur Auswahl zurückgeht und das Formular wieder öffnet, findet seine Eingaben noch vor (nur solange die Seite offen ist, nichts wird gespeichert). Nach „E-Mail vorbereiten“ ist alles wieder leer.
- Kontakt/Anschrift: „Kontakt aufs Handy speichern*“ und darunter „* Legt den Kinderhort …“ – Sternchen zeigt, dass beides zusammengehört.
- Fußzeile: Wimpelkette hängt einfach still da (kein Aufhängen, kein Schwingen beim Antippen, kein Ausweichen vor der Maus).
- Formulare „Platz anfragen“, „Kennenlernen“, „Frage stellen“: Bei „Ihre Kontaktdaten“ zusätzlich Feld „E-Mail (optional)“ nach Telefon; wird geprüft (z. B. name@beispiel.de) und in der Nachricht mitgeschickt.
- Formular-Auswahl „Gruppe / Bereich“: beim Kinderhort nur noch „Hort“ (statt „Hort über die Zentrale“; in der Anrufliste bleibt der Hinweis auf die Zentrale).
- Kacheln „Schreiben Sie uns“: alle farbig, abwechselnd Rosé (#F1E5E3) und Salbei-Hauch (#E2EDEB) wie ein Schachbrett (drei Spalten am Computer, zwei am Handy). Beim Darüberfahren ein feiner Rand in passender Farbe.
- „Abwesenheit melden“ und „Abholung ankündigen“: dritter kleiner Schritt „Ihr Name“ (Pflicht). Vorher endete die E-Mail mit „Viele Grüße“ ohne Namen.
- Wimpel überall still: Logo in der Fußzeile (kein Aufhängen, kein Schwingen), Logo oben im Kopf (kein Wehen beim ersten Öffnen; der Kreis rollt weiter einmal ein), Fehlerseite (der heruntergefallene Wimpel hängt beim Antippen ohne Flug wieder an seinem Platz).
- Altersgrenze Geburtsdatum bleibt bei 18 (Nutzerin: „passt so“).
- Formular: Sobald alle Pflichtfelder eines Schritts ausgefüllt sind, wird „Weiter“ farbig und der Pfeil stupst einmal kurz nach vorn (nicht bei „Ruhiger“/reduzierter Bewegung).
- Wimpelkette am Formular-Ende und die schauende „0“ auf der Fehlerseite bleiben (Nutzerin: „passt so“).
- „Abholung ankündigen“: Feld „Uhrzeit (optional)“ direkt nach „Abholung am“ (z. B. gegen 15 Uhr), auch in der E-Mail-Vorlage ohne Skript.
- „Abwesenheit melden“: Grund zum Antippen (Urlaub, Arzttermin, Familienfeier, Anderer Grund). Bei „Anderer Grund“ erscheint ein Textfeld. Nochmal antippen hebt die Wahl auf (Grund bleibt freiwillig). Entwürfe: https://claude.ai/artifact/FhNGvkRnLr87hs8wvZVumx (Idee 2 Geschwisterkinder offen).
- Geschwisterkinder (Wahl der Nutzerin): „Weiteres Kind hinzufügen“ bei Platz anfragen (Name, Geburtsdatum, Bereich fürs 2. Kind), Abwesenheit melden und Abholung ankündigen (Name, Gruppe). E-Mail dann „unsere Kinder …“. Wieder entfernbar.
- „Abholung ankündigen“: Beziehung zum Kind antippen (Oma, Opa, Tante / Onkel, Bekannte, Andere Person → kurzes Textfeld, Pflicht).
- „Kennenlernen“: Passende Tage antippen (Mo–Fr, mehrere) + Tageszeit (optional: Vormittags, Nachmittags, Egal). Mein Tipp B aus https://claude.ai/artifact/FhNGvkRnLr87hs8wvZVumx; A (Beginn antippen), C (Frage-Thema im Betreff), D (Rückmeldung per Anruf/E-Mail) offen.
- Ideen A, C, D eingebaut („alles nützlich“): Platz anfragen – Beginn antippen (So bald wie möglich / Zum neuen Kita-Jahr im September / Bestimmtes Datum → Datumsfeld). Frage stellen – Thema antippen (steht im Betreff „Frage – Essen“). Platz anfragen + Kennenlernen – „Rückmeldung am liebsten per“ (Anruf/E-Mail/Egal) und „Gut erreichbar“ (mehrere); wer E-Mail wählt, muss eine E-Mail-Adresse angeben.
- Antipp-Felder schöner (Entwurf 4 „Mischung“, mein Tipp; Entwürfe: https://claude.ai/artifact/AXuyHEwQCY7RWvJKsLYazg): kurze Antworten (alle ≤ 6 Zeichen, z. B. Mo–Fr, Anruf/E-Mail/Egal) als salbeigrüne Leiste, gewählt = Petrol; längere als gleich große Kacheln (2 Spalten, ungerade letzte Kachel volle Breite) mit Haken-Kreis rechts, gewählt = Rosé + Türkis-Haken. Lange Wörter werden getrennt (Sternen-gruppe). Datumsfeld bei „Bestimmtes Datum“ steht unter den Kacheln.
- Nutzerin: „4 gefällt mir“, dazu „Passende Tage“ wie Entwurf 2: Mo–Fr als einzelne Kacheln (5 nebeneinander), gewählt rosé mit türkisem Haken-Punkt an der Ecke. Leiste (Petrol) bleibt für kurze Einfachwahl (Anruf/E-Mail/Egal), nur ab 3 Antworten. Antworten mit langen Wörtern (> 10 Zeichen) stehen auf dem Handy untereinander statt getrennt zu werden.
- Fertig-Seite („Fast geschafft“): Kasten „Das steht in Ihrer E-Mail“ mit allen Angaben (Bezeichnung links, Wert rechts), auch bei der Krankmeldung.
- Fertig-Seite bei „Abwesenheit melden“ und „Abholung ankündigen“: Knopf „In meinen Kalender“ (ganztägiger Eintrag als .ics, z. B. „Mia und Ben nicht in der Kita“ bzw. „Oma Erna holt Mia ab (gegen 15 Uhr)“). Kennenlernen bekommt keinen Eintrag, weil der Termin erst vom Team vorgeschlagen wird.
- Ideen „Wie haben Sie von uns erfahren?“ und „Hinweis bei Krankmeldung vor 8 Uhr“: nicht gewünscht.
- Krankmeldung: Knopf „Weiteres Kind hinzufügen“ (Name + Gruppe des 2. Kindes), wie bei den anderen Formularen. E-Mail sagt dann „unsere Kinder können leider nicht …“. Bleibt beim Zurückgehen erhalten.
- Anfahrt: Kartenausschnitt (OpenStreetMap, einmalig als Bild img/karte.webp gespeichert, liegt auf dem eigenen Server) im Kasten „Anschrift“ der Kontaktseite, türkiser Pin auf dem Haus, Tipp öffnet die Route. Hinweis „© OpenStreetMap-Mitwirkende“ steht darunter (Pflicht). Datenschutzerklärung ergänzt: keine Verbindung zu OpenStreetMap beim Anzeigen. Noch offen vom Hort: nächste Haltestelle, Parken, welcher Eingang.
- Anfahrt ergänzt (Angaben vom Hort, 06.12.2026): Eingänge als Punkte auf der Karte (Petrol = Kinderkrippe und Kindergarten an der Wagnerstraße-Seite, Rosé = Kinderhort an der Ecke Lindleinstraße/Wagnerstraße) mit Legende; Haltestelle „Linie 5 Richtung Grombühl, aussteigen am Wagnerplatz“; Parken „In der Straße möglich. Eigene Parkplätze haben wir nicht.“ Neben „Telefonliste drucken“ jetzt auch „Als Kontakt speichern“ (gleiche Kontaktdatei).
- Karte: Knöpfe + und − oben rechts wechseln zwischen drei fertigen Bildern (img/karte-16.webp weiter weg mit Haltestelle Wagnerplatz, karte.webp normal, karte-18.webp näher). Weiter weg ohne Eingangspunkte (wären zu eng am Pin). Nichts lädt von OpenStreetMap.
- Kontaktseite: Knopf „Kontakt aufs Handy speichern*“ und Sternchen-Hinweis bei der Anschrift entfernt (Wunsch Nutzerin); Kontakt speichern gibt es nur noch neben „Telefonliste drucken“ („Als Kontakt speichern“, Hinweis als Tooltip). Fußzeile: breiter (1400 px), fünf Spalten in einer Reihe – Logo, Anschrift, Kontakt, Seiten, neue Spalte „Hilfen“ (Leichte Sprache, Übersetzen, App, Bewegung aus); 901–1199 px Logo oben und vier Kästen darunter; Handy untereinander. E-Mail bricht nur vor dem @ um.
- „20 UI-Bausteine“ (Video der Nutzerin) geprüft: schon vorhanden u. a. Modal (Suche, Bildansicht), Toast, Bereichsmenü mit Bildern (Mega menu), Begriffs-Erklärung (Popover), Hamburger-Menü, Fragen zum Aufklappen (Accordion), Formular-Schritte (Stepper), Schalter „Bewegung aus“, Karussell (Räume, Rundgang) mit Punkten und „Bild 1 von 21“, Antipp-Felder (Chips), Neu-Markierungen (Badges), „Kein Elternbrief gefunden“ (Empty state). Bewusst nicht: Breadcrumbs (Seiten nur eine Ebene tief), Skeleton (nichts lädt nach), Range slider (Buchungszeiten bewusst weggelassen). Neu eingebaut: Bottom Sheet – am Handy fährt „Übersetzen · Translate“ (Fußbereich und Sprachen-Seite) von unten hoch, dunkler Hintergrund, Tipp daneben oder Esc schließt; im Handy-Menü bleibt die Liste zum Aufklappen.
- Entwürfe „Startseite in drei Stilen“ (Eisberg, Pinsel, Körnung nach Video, https://claude.ai/artifact/KZihSZH2rJNgncraR7gfQe): nicht gewünscht (06.12.2026). Webseite unverändert.
- Papier-Körnung (Entwurf A, gewählt): Kopfbereich der Startseite und aller Unterseiten mit weichem Verlauf (Salbei oben links, Rosé unten rechts) und feinem Papierkorn (img/korn.webp, 128 px Kachel, 7 KB). Steht still.

- [x] Papier-Körnung auch in der Fußzeile: helles Korn (img/korn-hell.webp, ca. 7,6 KB) auf Petrol, steht still.
- [x] Info-Kacheln der Unterseiten: ganz zarte Papier-Körnung (img/korn-zart.webp, ca. 6,8 KB), steht still.
- [x] Elternstimmen: linksbündig statt Blocksatz, keine großen Lücken zwischen den Wörtern mehr.
- [x] Dunkelmodus per Knopf (nicht automatisch): Computer/Tablet Mond-Knopf in der Kopfleiste neben „Suche“; Handy im geöffneten Menü neben „Schließen“; überall auch in der Fußzeile unter „Hilfen“. Wahl wird im eigenen Browser gemerkt. css/dunkel.css wird von dunkel.py beim Bauen automatisch aus style.css abgeleitet (nicht von Hand ändern; Feinkorrekturen in dunkel.py unter HANDARBEIT). Kontrastprüfung hell und dunkel: 0 Fehler.
- [x] Dunkelmodus-Knopf auch am Handy sichtbar in der Kopfleiste (ab 360 px Breite; Knöpfe 40 px). Zusätzlich weiter im Handy-Menü und in der Fußzeile.
- [x] Dunkelmodus Schriftfarben weicher: Fließtext Linien-Salbei #C5D6D3 statt Weiß, Nebentext Salbei #A8C5C0, Überschriften Tint #E2EDEB; auf türkisen Flächen Tint für genug Kontrast. Kontrastprüfung hell und dunkel: 0 Fehler.

## Dunkelmodus: Überblenden und Feinschliff (Dezember 2026)
- Beim Umschalten blendet die Seite in 0,25 s weich über (View Transition). Bei „Bewegung aus“ und reduzierter Bewegung schaltet sie sofort um.
- Auf Rosé bleibt die Schrift überall dunkel: Textmarker, Unterseiten-Leiste, gewählter Suchtreffer, Marker in der Fragen-Suche.
- Hover-Zustände im Dunkelmodus angepasst (Suche, Eltern-Links, Hauptknöpfe, Knöpfe im Rosé-Band).
- „Kontakt“ als aktueller Menüpunkt ist jetzt Rosé wie die anderen; die Kopfkarte der Kontaktseite ist am großen Bildschirm dunkles Rosé-Petrol.
- Kalender-Pfeile und die Hilfen-Knöpfe in der Fußzeile geben beim Drücken leicht nach (wie alle anderen Knöpfe).
- Nach Ansicht des Entwurfs gewünscht: Mond/Sonne dreht sich beim Umschalten kurz ein (0,3 s). Suchtreffer: beim Tippen gleiten nur neu hinzukommende Treffer versetzt ein (0,2 s, 30 ms versetzt), gleiche bleiben stehen. Abschnitte blenden beim Scrollen weiterhin ein (war schon so).
- Nicht gewünscht: Fragen gleiten beim Durchsuchen ein.
- Übersetzen-Blatt am Handy: dunkler Hintergrund blendet ein und aus, das Blatt gleitet beim Schließen nach unten hinaus (0,22 s). Am Griff nach unten ziehen schließt es (kurzes Wischen reicht), sonst federt es zurück.
- Hinweis mit „Rückgängig“ (7 s): eine feine Rosé-Linie läuft ab und zeigt die verbleibende Zeit; Maus, Fokus oder Finger darauf hält sie an. Bei „Bewegung aus“ ohne Linie.
- Suche: die Fragen-Treffer heißen jetzt wie auf der Seite („Häufige Fragen zur Kinderkrippe / zum Kindergarten / zum Kinderhort“).

## Dunkelmodus „Tiefe Nacht“ (Dezember 2026)
- Fünf Entwürfe gezeigt (Heute, Tiefe Nacht, Petrol hell, Abendrosé, Schiefer). Tipp „Tiefe Nacht“ eingebaut: Seitengrund #0F2228, Flächen #17313A/#1E3B44, Rosé-Flächen #2C3036, Überschriften Papier #F3F8F7. Rosé-Knöpfe und -Akzente bleiben.
- dunkel.py: Töne oben als Konstanten; UMSETZEN setzt die in der Handarbeit noch alten Töne beim Erzeugen um.

## Dunkelmodus „Abend-Petrol“ (Dezember 2026)
- „Tiefe Nacht“ gefiel nicht (zu eintönig, zu dunkel, nicht mehr nach Kita, Schrift unangenehm). Neue Ansätze gezeigt: Abend-Petrol (farbig) und Abendlicht (helle Seite gedimmt).
- Tipp eingebaut: Abend-Petrol. Mittleres Petrol #2B4A52 statt Nacht, Karten #34565E, Salbei-Flächen gedämpft #3E605B, Rosé-Flächen gedämpft #6B5258 (bleiben farbig), Schrift weiches Papierweiß #E6EEEC, Überschriften #F3F8F7. Punktmuster auf Rosé leiser.
- Fehler behoben: Wer im Dunkelmodus druckte, bekam helle Schrift auf weißem Papier. dunkel.css gilt jetzt nur am Bildschirm (@media screen); Ausdrucke sind immer hell.

## Dunkelmodus-Feinschliff (Dezember 2026)
- Suche: Schließtage-Treffer heißen jetzt „Schließtage der Kinderkrippe / des Kindergartens / des Kinderhorts“ (build.py `_bereich`).
- Fotos im Dunkelmodus um 8 % gedämpft (`brightness(.92)`), Karten-Bilder ausgenommen.
- Weiße Wimpel im Dunkelmodus in #C5D6D3.
- Beim ersten Besuch folgt die Seite der Handy-/Computer-Einstellung (hell/dunkel), auch wenn diese sich später umstellt. Sobald jemand den Knopf drückt, wird die eigene Wahl gemerkt („1“ = dunkel, „0“ = hell) und gilt dann immer.

## „Morgen geschlossen“ (07.12.2026)
- Ist morgen ein Schließtag, steht im Öffnungszeiten-Kasten (Kontakt) und in der Antwort des Fragefelds schon heute: „Morgen geschlossen (Grund). Wieder da am …“.

## Kurzadressen (07.12.2026)
- In .htaccess: /krank, /platz, /ferien, /schliesstage, /termine, /essen, /speiseplan, /neu, /leicht leiten auf die passende Stelle (Groß-/Kleinschreibung egal). Für Aushänge, Elternbriefe und am Telefon: „kinderhort-grombuehl.de/krank“.
- Funktioniert erst auf dem echten Server (Apache), nicht in der Vorschau.

## Kurzadressen sichtbar + Fehlerseite „Meinten Sie“ (07.12.2026)
- Druckblatt „Neu bei uns“ nennt /neu, /krank und /ferien; im Fußbereich steht unter „Kind krankmelden“ klein die Kurzadresse.
- Fehlerseite vergleicht die getippte Adresse mit Seiten und Kurzadressen (auch mit kleinen Tippfehlern, z. B. /kontackt, /Kinderkripe, /speisplan) und zeigt „Meinten Sie: …“ mit Knopf. Ohne passenden Treffer bleibt alles wie bisher.
- Abgelehnt: Link-Knopf an einzelnen Fragen.

## Arbeiten bei uns – Entwurf (07.12.2026)
- Entwurf gezeigt: Abschnitt unten auf der Kontaktseite + Link im Fußbereich unter „Seiten“. Noch nicht eingebaut; offene Stellen, Initiativbewerbung/Praktikum und Bewerbungs-Adresse muss die Kita liefern.
- Abgelehnt: Konzeption als PDF, Elternbeirat bei Krippe/Kindergarten.

## Arbeiten bei uns eingebaut (07.12.2026)
- Abschnitt unten auf der Kontaktseite (#arbeiten), Link im Fußbereich unter „Seiten“, Suchbegriff „Bewerbung/Stelle/Job …“, Kurzadressen /jobs, /arbeiten, /stellen, /bewerbung, Fehlerseiten-Vorschlag.
- Inhalt laut Nutzerin: Stellen „folgen in Kürze“; Initiativbewerbung, Praktika und Ausbildung möglich; Bewerbungen per E-Mail (Hort-Adresse) an Petra Lachnit, Einrichtungsleitung.
- Offene Stellen pflegt das Team in daten/stellen.csv (Stelle; Bereich; Umfang; ab; Text); leer = „folgen in Kürze“. In LIESMICH und Team-Anleitung beschrieben.
- Startseite: Sobald stellen.csv Einträge hat, erscheint unter „Lernen Sie uns kennen“ der Hinweis „Wir suchen Verstärkung: N offene Stellen“ (Link zu #arbeiten). Leer = kein Hinweis.
- Google-Jobsuche: Für jede Zeile in stellen.csv steht auf kontakt.html automatisch ein JobPosting (schema.org), mit datePosted aus erstmals.json, Ort, Arbeitgeber, Umfang (Teilzeit/Vollzeit/Praktikum erkannt). Leer = nichts.
- Abgelehnt: Aushang „Wir suchen Verstärkung“, Speiseplan als Druckblatt.

## Lücken-Wächter, Startklar-Liste, /briefe (07.12.2026)
- build.py meldet in der Daten-Prüfung jede gelb markierte Lücke <mark>[…]</mark> auf den öffentlichen Seiten („Lücke noch offen“). Zurzeit 3 im Datenschutz.
- Startklar-Liste.pdf (neben dem Ordner, Quelle entwurf/startklar/startklar.html): Abhak-Liste vor/nach dem Freischalten.
- Kurzadressen /briefe, /elternbrief(e) → aktuelles.html#elternbrief; auch Fehlerseiten-Vorschlag und Team-Anleitung.

## Erinnerungen beim Bauen (07.12.2026)
- Daten-Prüfung erinnert: Ferienplan endet in weniger als 90 Tagen, keine kommenden Termine, Feiertage reichen weniger als 60 Tage, Speiseplan veraltet (ab dem Montag nach der letzten Zeile). In der Team-Anleitung unter „Wenn etwas nicht klappt“.

## Bauen per Doppelklick (07.12.2026)
- Webseite-bauen.bat (Windows) und Webseite-bauen.command (Mac) im Ordner: bauen und Fenster offen lassen. Nicht im Upload-Paket, in .htaccess gesperrt. Team-Anleitung Kapitel 7 ergänzt.
- Abgelehnt: Aushang „Unsere neue Webseite“, Elternbrief zur Webseite, E-Mail-Signatur.

## Speiseplan: Hinweis statt Leere (07.12.2026)
- Ist die Woche vorbei, bleibt der Abschnitt wie bisher ausgeblendet. Kommt jemand aber gezielt zum Speiseplan (Kurzadresse /essen, Suche, Untermenü, Link), steht dort jetzt „Der Speiseplan für diese Woche ist noch nicht eingetragen. Bitte schauen Sie später noch einmal vorbei.“ Vorher landete man oben auf „Aktuelles“ ohne Erklärung.
- Fotos ohne Beschreibung geprüft: Es sind nur die Bilder im großen Menü, die für Vorleseprogramme absichtlich ausgeblendet sind. Nichts zu tun.

## Abgelehnt (07.12.2026)
- „Heute“/„Morgen“-Schildchen an Terminen, Hinweis zur Barrierefreiheit im Impressum.

## Excel-Zeichensatz abgefangen (07.12.2026)
- Speichert Excel eine Tabelle als normales „CSV (Trennzeichen-getrennt)“ (alter Windows-Zeichensatz), brach das Bauen bisher mit einer Fehlermeldung ab. Jetzt wird die Datei beim Bauen still nach UTF-8 umgewandelt; die Prüfung meldet es nur zur Info.
- Alle Tabellen in daten/ beginnen jetzt mit der UTF-8-Kennung (BOM). So zeigt Excel beim Öffnen per Doppelklick „ä“ statt „Ã¤“.
- LIESMICH.txt und Anleitung (Kapitel Tabellen) angepasst, PDF neu erzeugt.

## Zurückgenommen (08.12.2026)
- „Das Haus im Mittelpunkt“ am Computer gefiel nicht und ist wieder entfernt. Die drei neuen Richtungen (Fotomosaik, dunkle Bühne, große Schrift) wurden ebenfalls nicht gewünscht. Die Startseite ist wieder wie vorher.

## Datum im Text prüfen (08.12.2026)
- Beim Bauen wird in termine.csv (Titel, Beschreibung) und hinweise.csv (Titel, Text) jedes Datum der Form TT.MM.JJJJ gesucht. Liegt es nicht im Zeitraum der Datumsspalte oder passt der davorstehende Wochentag nicht, kommt eine Erinnerung („!“). Die Seite wird trotzdem gebaut.
- Anleitung Kapitel 10 um diese Meldung ergänzt, PDF neu erzeugt.

## Leiste, Schließzeit-Prüfung, öffentliche Termine (08.12.2026)
- Leiste oben: Steht in den nächsten 3 Tagen kein Termin an, zeigt sie die nächste Schließzeit, sobald diese in höchstens 14 Tagen beginnt („Nächste Schließzeit: Weihnachten – … in X Tagen“, Link „Alle Schließtage“). Ausblendbar wie bisher.
- Prüfbericht: „!“-Erinnerung, wenn ein Termin in eine Schließzeit fällt (erster bis letzter Schließtag).
- termine.csv: neue Spalte „öffentlich“ (optional). Bei „ja“ steht der Termin als Veranstaltung (schema.org Event) im Kopf von aktuelles.html – nur Titel, Datum, Beschreibung, Adresse. LIESMICH und Anleitung ergänzt.
- Prüfbericht: „!“, wenn ein eintägiger Termin auf einen Feiertag fällt (nur wenn er nicht schon in einer Schließzeit liegt). Tipp aus der Ideenrunde, gleich eingebaut.
- Leiste oben während einer Schließzeit: „Weihnachten: Wir sind ab Montag, 11.01.2027 wieder für Sie da – in X Tagen“ (Datum über nextOpen, also mit Wochenende und Feiertagen). Hat Vorrang vor Terminen.
- Abgelehnt (08.12.2026): Speiseplan an geschlossenen Tagen prüfen, alte Hinweise melden, Kalenderdatei je Bereich, „läuft gerade“ bei mehrtägigen Terminen.
- Prüfbericht: feiertage.csv wird gegen die selbst berechneten Feiertage in Bayern geprüft (Osterformel, mit Mariä Himmelfahrt). Falsches Datum oder fehlender Feiertag -> „!“. Tipp, gleich eingebaut.
- Verworfen beim Prüfen: Spalte „Schließtage“ nachzählen – die Zählweise der Kita ist unklar (Weihnachten: 7 eingetragen, nachgezählt 9 Werktage), das gäbe falsche Meldungen.
- Prüfbericht wird zusätzlich in daten/PRUEFBERICHT.txt geschrieben (Datum, Uhrzeit, Zeichenerklärung; Windows-Zeilenenden, BOM). Steht in .gitignore, kommt nicht ins Upload-Paket. Tipp, gleich eingebaut.

- Abgelehnt (08.12.2026): Uhrzeit in der Kalenderdatei, zu lange Termintitel melden, Speiseplan unvollständig melden, Termine lange nicht gepflegt.

- Downloads: Karten im Raster „Informationsblätter“ sind je Reihe gleich hoch (align-items: stretch). Tipp aus der Optik-Runde, gleich eingebaut.

## Optik Unterseiten (08.12.2026), alle fünf freigegeben
- Elternbrief-Karte max. 660px (so breit wie der Text).
- Downloads: „Was möchten Sie tun?“ und „Zum Ausdrucken“ ab 901px zweispaltig, am Handy unverändert.
- „neu“-Schildchen in Türkis (--surface / --on-surface), abends in Rosé (dunkel.py), weil Türkis auf den Abend-Karten untergeht.
- Schließtage-Tabelle: vergangene Zeilen nicht mehr durchgestrichen, sondern blasser (Petrol 70 %) mit Schildchen „vorbei“.
- Aktuelles: Schildchen „Ferienplan“ über „Schließtage“.
- Tipp, gleich eingebaut: Bereichsseiten „Was … besonders macht“ – die drei Karten gleich hoch.
- Abgelehnt (Optik Runde 2): Grün durch Türkis/Salbei ersetzen, doppelten Abonnieren-Knopf streichen, Tagesablauf zweispaltig, Fragefeld neben Text, kleinere Abschnittsabstände.

## Belastungstest mit ungünstigen Daten (08.12.2026), alle fünf Funde behoben
- Testkopien liegen nur im Scratchpad (bruch/worst, leer, eins), nicht im Projekt.
- Kontaktseite: langer dringender Hinweis steht in eigener Zeile unter „Jetzt geöffnet …“ (.kz-status flex-wrap, Punkt flex:none).
- Kalender: Schließtag/Feiertag bleibt rosé, auch wenn ein Termin darauf liegt; Termin dann als Punkt oben (.ev.zu / .ev.fe).
- Leiste „Nächster Termin“ am Handy: Symbol und Kreuz oben an der ersten Zeile (align-items: start).
- Bereichs-Schildchen: eigene Zeile (.ev-bereiche) mit 4px Abstand, nicht mehr am Text klebend.
- Dringender Hinweis und Statuszeile: Telefonnummer, E-Mail und Internetadresse als Link (verlinke() in main.js, ohne innerHTML); E-Mail bricht nach dem @ statt am Bindestrich.
- Gehalten hat: lange Titel/Adressen in der Terminliste, Termin über zwei Monate, 26 Termine, keine Termine, „in 1 Tag“, lange Gerichte, Elternbrief-, Stellen- und Schließzeit-Titel, Dunkelmodus.

## Belastungstest Runde 2 (09.12.2026), alle sechs Funde behoben
- Termin-Druckblatt: Schrift schrumpft nur bis 9 pt; passt es dann nicht, fallen die spätesten Termine weg (Schließzeiten zuletzt), darunter „… und X weitere Termine unter kinderhort-grombuehl.de/aktuelles.html“ (drucken(…, kuerze)). Datumskacheln wachsen mit der Schrift (em statt mm).
- Druckblatt: **fett** wird fett (fett()), Bereiche ausgeschrieben als eigene Schildchen (.t-ber), Termin über Monatsgrenze als „14.12.–15.01.“.
- Merkliste: Zeitraum „Montag, 14.12.2026 bis Freitag, 15.01.2027“.
- Knopf „Gemerkte Termine in den Kalender (12)“: Text und Zahl in einem span, bricht normal um.
- Schließtage-Druckblatt: „Hinweis erster/letzter Tag“ klein unter dem Datum (.fp-hinweis) – Entscheidung der Nutzerin: ja.
- Gehalten: drei Termine an einem Tag, lange Hinweise, Ferienplan am Handy, lange Brieftitel, Briefsuche, lange Stellentitel, lange Links im Druckblatt.

## Belastungstest Runde 3 (09.12.2026), alle acht Funde behoben
- Schmale Handys (320 px): E-Mail im Fußbereich als ein Stück (span um Text, sonst zerlegt inline-flex), „E-Mail“ im Bewerbungsknopf nicht trennbar, .nw jetzt überall nowrap.
- Silbentrennung (hyphens: auto) für Ferienplan-Hinweise, Termintitel und Hinweise.
- termine.csv wird beim Bauen nach Datum sortiert; Zeilennummern im Prüfbericht bleiben die aus der Tabelle (_TZ).
- Leerer Speiseplan: Abschnitt #speiseplan.sp-leer nur beim gezielten Hinspringen (:target) mit „noch nicht eingetragen“.
- Dringender Hinweis: „Weiterlesen“ war am Handy 100 % + 44 px breit und schob die Seite 28 px zur Seite (auch mit kurzem Text) – jetzt calc(100% - 44px); lange Stücke ohne Leerzeichen brechen um.
- Lange Links in Tabellentexten: Anzeige gekürzt auf Seitennamen + „/…“ (kurz_url), Link bleibt vollständig.
- Bereich: auch „und“, /, +, & und ; als Trenner (Entscheidung der Nutzerin: ja).
- Gehalten: fremde Schriften, Emojis, leere Felder, leere Elternbriefe, veralteter Speiseplan, Poster und Druckblatt.

## Unslop-Prüfung (09.12.2026), alle fünf Punkte umgesetzt
- Startseiten-Überschrift .lp-h1 einfarbig (kein Text-Farbverlauf mehr, auch im Dunkelmodus).
- Keine Großbuchstaben mit Sperrung mehr: „Schon bei uns?“ und Zwischenüberschriften der Druckblätter in normaler Schreibweise.
- Mauslicht auf Karten (CSS + Skript) entfernt.
- Ausrufezeichen raus: „Was möchten Sie wissen?“, „… virtuellen Rundgang.“ Bleiben bewusst: „Weil Qualität zählt!“ (Leitspruch), „Liebe Eltern!“ (Briefanrede).
- Toter Code entfernt: alter Startseiten-Kopf mit Tageslicht (.hero::before, Skript) und drehender Fotoring (.welcome-photo::before, @keyframes turn).
- Bewusst behalten: fette Überschriften (Erscheinungsbild).

## Unslop-Prüfung Runde 2 (09.12.2026), alle drei Punkte umgesetzt
- Schatten unter „Platz anfragen“ (Startseite) neutral statt rosé-braun.
- Downloads: „A4-Blätter für …“ statt „Schöne A4-Blätter …“.
- 245 ungenutzte CSS-Regeln (55 Klassen, u. a. alte Teaser, Bereichskarten, Collage, Jahresleiste, Willkommensfoto) und das Magnet-Skript entfernt; style.css rund 24 KB kleiner. Selektoren mit toten Klassen in :not()/:has() bewusst unangetastet.
- Nachweis: Ganzseiten-Aufnahmen aller Seiten (1280 hell/dunkel, 390) vorher/nachher; Unterschiede nur an den zwei gewollten Stellen und bei noch ladenden Fotos (wechselt zufällig zwischen alt und neu).
- Bewusst nicht: Dunkelmodus-Flächen (gewählter Stil „Abend-Petrol“), fette Überschriften, schräge Etiketten, 2–4 px Anheben beim Überfahren, Schriftgrößen vereinheitlichen.

## „Schon bei uns?“ größer (09.12.2026)

- Überschrift der Eltern-Leiste auf der Startseite: Computer 13 → 16 px, Handy 12 → 16 px (Variante A aus dem Vorher-nachher-Entwurf).

## Prüfbericht als Seite (09.12.2026)

- build.py schreibt zusätzlich daten/PRUEFBERICHT.html (nach Entwurf vom 07.12.): farbiger Kopf (grün = alles gut, rosé = Erinnerungen, dunkleres Rosé = Fehler), Gruppen „Bitte korrigieren“, „Technik“, „Vor dem Freischalten“ (offene Lücken), „Bitte prüfen“, „Zur Info“; Knöpfe „Vorschau ansehen“ (../index.html) und „Anleitung öffnen“ (nur wenn die PDF neben dem Ordner liegt). Hell und dunkel.
- Mit `--oeffnen` öffnet build.py die Seite im Browser; Webseite-bauen.bat/.command geben das mit. Von Hand gebaut öffnet sich nichts.
- In .gitignore, nicht im Upload-Paket (daten/ wird ausgelassen). LIESMICH und Anleitung (Schritt 7) ergänzt, PDF neu.
- Getestet: heutiger Stand (4 Erinnerungen) und absichtlicher Tippfehler in termine.csv (1 Fehler), danach zurückgesetzt.

## Ladezeit am Handy (09.12.2026)

- Lighthouse 12, Handy-Profil (gedrosseltes 4G, langsamer Prozessor), Upload-Paket mit Komprimierung wie in .htaccess:
  Startseite 93 · Kontakt 98 · Krippe 93 · Hort 90 · Kindergarten 92 · Aktuelles 98 · Downloads 97 · Neu bei uns 96.
  Erster Inhalt überall 1,4–1,5 s; größtes Bild 2,4–3,2 s; kein Verspringen (CLS 0–0,007); Seitengewicht 254–573 KB.
- Bremsen: drei CSS-Dateien blockieren den ersten Aufbau (style 281 KB, dunkel 106 KB, erzeugt 14 KB, verkleinert); dunkel.css lädt auch im hellen Modus mit. Nur als Vorschlag notiert, nicht geändert.
- Fehler behoben: verkleinerte CSS/JS-Dateien standen im Upload-Paket mit Rechten 600 (nur Besitzer lesbar). Beim Entpacken auf dem Server hätte der Webserver sie evtl. nicht lesen können. Jetzt 644 wie alle anderen Dateien.

## Tastatur-Durchgang (09.12.2026)

- Alle 13 Seiten, 1280 und 390 px, mit Tab bis zum Ende: Sprunglink immer zuerst, keine Falle, kein unsichtbarer oder verdeckter Stopp, überall Fokusrahmen (Suchfelder zeigen ihn an der Hülle).
- Durchgespielt: Sprunglink, Suche (Enter, „/“, Pfeiltasten, Esc → zurück zum Knopf), Bereiche-Menü, Handy-Menü (Fokus bleibt drin, Esc), Bildansicht (Pfeile, Tab bleibt drin, Esc), Rundgang, Termin merken, Merkliste, Fragen aufklappen, Durchwahl.
- Behoben: Im Rundgang „Als Geschichte ansehen“ lief Tab aus dem Fenster heraus. Jetzt bleibt der Fokus drin wie bei der Bildansicht.

## Dunkel-Datei bremst den hellen Aufbau nicht mehr (09.12.2026)

- dunkel.css hat jetzt media="(prefers-color-scheme: dark)" und id="dunkel-css": bei heller Handy-Einstellung lädt sie nebenbei, ohne den ersten Aufbau aufzuhalten.
- Kleines eingebettetes Skript direkt danach (DUNKEL_JS, Hash in der CSP): wer selbst „dunkel“ gewählt hat, bekommt die Datei sofort voll eingeschaltet – kein helles Aufblitzen. main.js schaltet sie beim Umschalten (Knopf oder Handy-Einstellung) ebenfalls ein.
- Geprüft: 6 Fälle (hell/dunkel am Handy × keine Wahl/selbst gewählt/Knopf), Farbe schon beim ersten Bild richtig, keine Konsolenfehler; CSP, axe hell/dunkel, Leichte Sprache grün.
- Messung (Lighthouse Handy, Median aus 3 Läufen), vorher → nachher:
  Startseite: erster Inhalt 1,36 → 1,20 s, größtes Bild 3,22 → 3,22 s, Note 93 → 93
  Kinderhort: 1,50 → 1,35 s, 2,79 → 2,76 s, 95 → 96
  Krippe: 1,36 → 1,20 s, 3,06 → 3,03 s, 93 → 93
  Kontakt: 1,36 → 1,20 s, 2,43 → 2,23 s, 97 → 98
- Das größte Bild hängt vor allem am Foto selbst, nicht an den CSS-Dateien.

## 40 Regeln erneut geprüft (10.12.2026)
- Die 40 Regeln (20 Grundsätze für Bedienung und Bewegung, 20 Tipps für die Oberfläche) mit dem heutigen Stand verglichen: 37 erfüllt, 1 teilweise (Fitts am Handy, seit die Handy-Leiste weg ist), 2 passen nicht (Code aus SMS, Schutz vor doppeltem Absenden an einen Server).
- **Fitts (am 12.12.2026 auf Wunsch wieder entfernt):** Am Handy erschien unten links ein Knopf „Anrufen“, sobald man etwas weiter als einen Bildschirm gescrollt hat. Er verschwindet, sobald der Fußbereich mit der Nummer zu sehen ist, und bei offenem Menü oder offener Tastatur. Er weicht Kurzmeldungen nach oben aus. Hell: Petrol, dunkel: rosé. Am Computer gibt es ihn nicht. Er steht in einem eigenen Bereich „Schnell anrufen“ für Vorlesehilfen.
- **Doppeltes Absenden:** Ein schneller Doppelklick auf „E-Mail vorbereiten“ öffnete das E-Mail-Programm zweimal (Gegenprobe). Jetzt wird ein zweites Absenden innerhalb von 2 Sekunden übergangen.

## Übergänge aus dem Video „20 High Craft Transitions“ (12.12.2026)
- Geprüft: 11 schon da, 6 passen nicht (3D-Kippen war am 18.11. entfernt, Konfetti doppelt zur Wimpelkette, keine Profilbilder, keine Kartenstapel am Computer, Ladetexte fast nie sichtbar, nur ein Aufklappmenü). Entwurf: https://claude.ai/artifact/45s1zQj8VZD7GCxhpz7DEe
- **2 Zahl rollt:** Zähler an „Aktuelles“/Menü-Knopf und „N gemerkt“: alte Zahl gleitet weg, neue kommt (hoch beim Merken, runter beim Entfernen), 0,25 s. Bei ruhiger Bewegung springt sie einfach um.
- **11 Suchfelder leeren:** In den Fragen (Krippe, Kindergarten, Hort), bei den Elternbriefen und bei „Durchwahl finden“ erscheint ein ✕, sobald Text drin steht; die Buchstaben lösen sich kurz auf, der Fokus bleibt im Feld.
- **5 Plus wird Minus:** „Weiteres Kind hinzufügen“: der senkrechte Strich legt sich hin, der Text blendet weich.
- **19 Pfeil am Link:** war schon da (Bereichs-Knöpfe „Zur Kinderkrippe →“ usw., Pfeil rückt beim Überfahren vor). Der Entwurf hatte einen veralteten Stand gezeigt; nichts geändert.

## Bereichskarten neigen sich zur Maus (12.12.2026)
- Wunsch nach Entwurf https://claude.ai/artifact/BEEa2X3qUBA9tT6nadFx1d, aber schwächer: Die Bereichskarten (Startseite und „Auch bei uns im Haus“) neigen sich höchstens 2,5° zur Maus, ein weicher Lichtschein folgt dem Zeiger (dunkel schwächer). Beim Verlassen legen sie sich in 0,5 s zurück. Nur mit Maus; aus bei „Bewegung reduzieren“ und Ruhig-Schalter.
- Menü, das sich verwandelt: nicht gewählt.

## Neues Logo (Wimpel, Idee 3) 12.12.2026

- Kopfzeile: Wimpel als Inline-SVG (`.brand-mark`, 52×46, am Handy 44×40) plus Name als Schrift. Im Dunkelmodus werden die dunklen Wimpel hell umgefärbt (dunkel.py HANDARBEIT).
- Fuß: `img/logo-gestapelt-invers.svg`, darunter nur „Weil Qualität zählt!“.
- Tab-Symbol (favicon.svg): nur Wimpel, mit eigener Dunkel-Fassung.
- App-Symbole (app-192/512, maskable, apple-touch-icon): Wimpel auf Salbei.
- Google-Logo `img/logo.png`: gestapelt auf Weiß.
- Teilen-Bilder, Druckblatt, Aushang, Prüfbericht: nur Wimpel (`img/logo-wimpel.svg`).
- Nicht verwendet: quere Fassung, Animation.
- Druckfehler behoben: `main img {display:none}` hatte das Logo im Druckkopf versteckt.
- Alte Logo-Dateien (logo-schrift.png, logo-schnur.png, logo-wimpel-1..7.png) entfernt.

## UX-Prüfung (ui-ux-pro-max) 12.12.2026

Alle 13 Seiten nachgemessen (Handy hochkant/quer, Computer). Eingebaut:
- Tippflächen: Impressum/Datenschutz im Fuß jetzt 44 px hoch (unsichtbare Fläche `.footer-bottom a::after`), Kopf-Knöpfe Dunkelmodus/Suche am Handy 44×44, Unternavigation am Handy 44 px. Dafür am Handy etwas engere Lücken im Kopf (4 px) und unter 400 px eine etwas kleinere Wimpel-Marke, damit der Name nicht öfter umbricht als vorher.
- Schon vorher in Ordnung (unsichtbar vergrößerte Tippfläche, nichts geändert): Telefonnummern der Gruppen, „Route mit Google Maps“, ✕ beim Hinweis, Kopier-Knöpfe.
- Fotos: jede Aufnahme bekommt zusätzlich eine 480-px-Fassung (`-480.webp`), die Größenangaben (`sizes`) stimmen jetzt mit der echten Anzeigegröße (Räume, Rundgang, Bereichskarten, Seitenkopf). Geprüft: kein Foto wird unschärfer. Fotos aller Bereiche zusammen: Startseite iPhone 639 → 374 KB, Bereichsseiten am Computer rund ein Drittel weniger, am iPhone 3–15 % weniger.
- Lange Zeilen: Hinweis unter den Schließtagen und Abo-Hinweis höchstens 36em breit; bei mittlerer Breite (Handy quer, Tablet) Fließtext höchstens 38em.
- Kleine Schrift 12 px → 13 px: Schnellwege „Schon bei uns?“, Altersangaben, Leitsatz-Schild, Datei-Angaben, PDF/ICS-Kästchen, „neu“, Bereich-Schildchen und „in X Tagen“ auf Aktuelles. Einleitung Startseite am Handy 16 px.
- Bewusst nicht geändert: der runde Alters-Kreis im Seitenkopf der Bereiche (Gestaltung, 12 px passt in den Kreis), Karten-Quellenangabe.
- Nebenbei behoben: Tage-Zähler zeigte „in 0 Tagen“ (Klasse `.roll` doppelt; die Merklisten-Zahl heißt jetzt `.zahl-roll`).

## UX-Prüfung Runde 2 12.12.2026

Geprüft: 320 px Breite (Zoom 400 %), doppelt große Schrift, Abstände zwischen Tippzielen, Tastatur-Fokus unter dem festen Kopf, Formulare, Linktexte, Bildbeschreibungen, einzelne Wörter in der letzten Überschriften-Zeile, Links in neuen Tabs.
- Behoben (eigener Fehler): Seit dem ✕-Knopf in den Suchfeldern ließen sich Bereichsseiten und Kontakt bei 320 px seitlich verschieben (Suchfeld 12–24 px zu breit). `.faq-search`/`.dial-field` haben jetzt `min-width: 0`.
- Behoben: Pause-Knopf des Bildwechsels lag ab 701 px unsichtbar unter dem Alters-Kreis und war mit der Maus nicht erreichbar. Er sitzt dort jetzt unten rechts im Foto.
- Doppelt große Schrift: nichts verschiebt sich mehr seitlich (Kalender-Reiter rollen in sich, lange Wörter in Formular-Kacheln, Pädagogik-Listen und Schließtage-Kasten brechen um; `body { overflow-x: clip }` für das zugeklappte Handy-Menü).
- Links, die einen neuen Tab öffnen (Karten, Route, Übersetzung, OpenStreetMap), sagen das Vorlesehilfen an: „(öffnet neuen Tab)“, unsichtbar. Wird beim Bauen automatisch ergänzt (`_neuer_tab_hinweis` in build.py).
- In Ordnung, nichts zu tun: Fokusring überall sichtbar, Fokus nicht vom Kopf verdeckt, Formularfelder mit Beschriftung/Typ/autocomplete, keine nichtssagenden Linktexte, alle Bilder mit Beschreibung, keine Überschriften mit einzelnem Wort in der letzten Zeile.

## Für später vorgemerkt (07.12.2026)
- Prüfbericht als Seite im Browser nach dem Bauen (grün/rosé/rot, einfache Worte). Entwurf: https://claude.ai/artifact/E8hzd7yRV1GpfKQtgvfkbW
- Vorschau per Doppelklick (lokaler Server + Band „noch nicht online“).
- Hochladen per Doppelklick (nur geänderte Dateien, vorher Prüfung, danach Online-Check) – erst wenn der Hoster feststeht; Zugangsdaten nur lokal.

## UX-Prüfung Runde 3 12.12.2026

Geprüft: Bewegung, Fenster, Leer-Zustände, Handy quer, Rahmenkontrast, Druck.

In Ordnung (nichts geändert):
- Bei „weniger Bewegung“ und Ruhemodus laufen nur sanfte Einblendungen.
- Suche, Bildansicht, Geschichte, Hausbild: Fokus geht hinein, Escape schließt, Fokus kehrt zurück.
- Leere Suchergebnisse und leere Fragen-Filter haben hilfreiche Texte.

Druckansicht behoben (am Bildschirm unsichtbar, Block „Runde 3“ am Ende von style.css):
- Kopfzeile mit Name, Adresse, Telefon auf jeder Druckseite (außer Brief/Tagesblatt/Neu-Seite).
- Seitentitel und Einleitung werden gedruckt (Foto, Kreis, Knöpfe nicht).
- Kurz-Box, Brief „Liebe Eltern!“ und Schließtage-Text waren unsichtbar (Einblend-Effekt), jetzt sichtbar.
- Schließtage-Tabelle bleibt zusammen.
- Vergangene Termine werden nicht mehr gedruckt.
- Elternstimmen und Hort-Zahlen (erscheinen am Bildschirm erst beim Hinscrollen) jetzt sichtbar.
- Anführungszeichen-Kreis lag im Druck über dem Text: wieder auf der Kartenkante.
- Leere Symbol-Kreise (Symbole werden nie gedruckt) ausgeblendet.
- Ganzer Gruß der Leitung wird beim Drucken aufgeklappt (main.js, beforeprint).
- Karte, „Auch bei uns“, rosa Raum-Kreise, Fragen-Pfeile weggelassen.

Offen, nur mit Freigabe (sichtbar):
- Handy quer: Leiste + Seitentitel oben belegen 28 % der Höhe. Idee: Seitentitel bei wenig Höhe ausblenden.
- Rahmen von hellen Knöpfen (1,7:1) und Filter-Chips (ca. 1,1:1) sind blass. Idee: auf mindestens 3:1 stärken.

## Rahmen und Quer-Ansicht 12.12.2026 (freigegeben)
- Filter-Knöpfe bei den Fragen: Rahmen 62 % der Schriftfarbe (vorher 1,3:1, jetzt 3,7:1).
- Runde Pfeile (Rundgang): Rahmen 72 % der Schriftfarbe (vorher 2,7:1, jetzt 4,9:1 hell / 4,4:1 dunkel).
- Handy quer (Höhe bis 500 px): Abschnitts-Schild (sticky-title) ausgeblendet.
- Regeln am Ende von style.css; html:root-Selektoren, damit sie auch die Dunkel-Regeln schlagen.

## Dunkelmodus „Dämmerung“ 13.12.2026 (freigegeben, ersetzt „Abend-Petrol“)
- Nach mehreren Vorschau-Runden gewählt: Grund „Dämmerung“ (helles Blaugrau), große Bänder in tiefem Petrol, kleine Akzente in sanftem Altrosa.
- Töne: Seitengrund Startseite/Karten #3E5156 (vorher #34565E), Seitengrund Unterseiten #485C61 (vorher #2B4A52), gedämpfte Fläche #4F6368 (vorher #3E605B), Akzent Altrosa #725B5E (vorher Burgunderrot #6B5258).
- Bänder „Weil Qualität zählt“, „Das sagen Familien“, „Lernen Sie uns kennen“: #1E3B44 ohne Punktmuster. Fußzeile #34464B. Schließzeit-Hinweis Altrosa.
- Große Flächen auch auf Unterseiten in Petrol: Zitat-Kasten der Bereichsseiten, Kopf-Kasten Kontakt. Kacheln/Karten im Wechsel bleiben Altrosa.
- Anrufen-Knopf auf dem Petrol-Band heller (#485C61), sonst unsichtbar.
- Technik: dunkel.py, Liste DAEMMERUNG wird ganz am Ende auf alle festen Töne angewendet (auch Handarbeit). Statusleisten-Farbe (main.js) #3E5156.
- Geprüft: axe hell und dunkel 0, CSP sauber.

## Vorlesen + Weg zum Platz (28.12.2026)
- Leichte Sprache: Knopf „Seite vorlesen“ (Wunsch; ersetzt die Entscheidung vom 01.12. „keine Vorlese-Funktion“, gilt nur für diese Seite). Nutzt nur Stimmen, die auf dem Gerät liegen (localService), nichts geht an fremde Dienste. Ohne deutsche Stimme bleibt der Knopf unsichtbar.
- Krippe/Kindergarten/Hort: vier Schritte vor „Platz anfragen“ (.anm-weg). Bewusst ohne Zeitangaben (Wunsch).
