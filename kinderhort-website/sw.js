/* Automatisch erzeugt von build.py */
const CACHE = "kita-202612071036";
/* Beim Einrichten gleich alle Seiten, Schrift, CSS und JS speichern – so geht die Seite auch beim ersten Besuch offline */
const VORAB = ["404.html", "aktuelles.html", "datenschutz.html", "downloads.html", "impressum.html", "index.html", "kindergarten.html", "kinderhort.html", "kinderkrippe.html", "kontakt.html", "leichte-sprache.html", "neu-bei-uns.html", "sprachen.html", "css/dunkel.css", "css/erzeugt.css", "css/style.css", "fonts/plus-jakarta-sans-latin-wght-normal.woff2", "js/daten.js", "js/main.js"];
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
