// Erzeugt die Bilder, die beim Teilen eines Links erscheinen (1200 × 630).
// Aufruf im Ordner kinderhort-website:  node entwurf/og_bilder.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const daten = (f, typ) => `data:${typ};base64,${fs.readFileSync(f).toString('base64')}`;
const W = path.resolve(__dirname, '..');
const BILDER = [
  ['og-bild.jpg', 'haus-panorama.jpg', 'Würzburg-Grombühl', 'Weil', 'Qualität', 'zählt.'],
  ['og-krippe.jpg', 'p2160110.jpg', 'Kinderkrippe · ab 11 Monaten', '', 'Geborgen', 'ankommen, spielen, entdecken.'],
  ['og-kindergarten.jpg', 'blick-vom-fenster-in-den-raum.jpg', 'Kindergarten · ab 3 Jahren', 'Spielen, forschen,', 'Freunde', 'finden.'],
  ['og-kinderhort.jpg', 'kreatviraum-5-1.jpg', 'Kinderhort · ab der 1. Klasse', 'Nach der Schule', 'ankommen', 'und Freizeit gestalten.'],
];
const seite = (foto, kick, z1, mark, z2) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Plus Jakarta Sans";src:url("${daten(W + '/fonts/plus-jakarta-sans-latin-wght-normal.woff2', 'font/woff2')}") format("woff2");font-weight:200 800}
*{box-sizing:border-box}html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:#A8C5C0;color:#1E3B44;font-family:"Plus Jakarta Sans",sans-serif;position:relative}
.foto{position:absolute;right:42px;top:72px;width:552px;height:486px;object-fit:cover;border-radius:36px;box-shadow:20px 20px 0 #D4B5B0}
.links{position:absolute;left:66px;top:72px;bottom:72px;width:500px;display:flex;flex-direction:column}
.marke{display:flex;gap:18px;align-items:center;font:500 25px/1.25 "Plus Jakarta Sans"}
.punkt{width:60px;height:60px;border-radius:50%;background:#1E3B44;flex:none;display:grid;place-items:center}
.kick{margin-top:auto;align-self:flex-start;background:#F1E5E3;border-radius:12px;padding:6px 16px;font:600 24px/1.3 "Plus Jakarta Sans"}
.titel{margin-top:22px;font:600 66px/1.08 "Plus Jakarta Sans";letter-spacing:-.03em}
mark{color:inherit;background:#D4B5B0;padding:0 .12em;border-radius:.16em}
</style></head><body><img class="foto" src="${daten(W + '/img/' + foto, 'image/jpeg')}">
<div class="links"><div class="marke"><span class="punkt"><svg width="40" height="20" viewBox="0 0 40 20"><path d="M2 3 Q20 9 38 3" fill="none" stroke="#D4B5B0" stroke-width="1.5"/><path d="M4 4 L12 6 L8 15Z" fill="#F3F8F7"/><path d="M14 6.4 L22 7 L18 16Z" fill="#D4B5B0"/><path d="M24 7 L32 6 L28 15Z" fill="#A8C5C0"/></svg></span>Kath. Kinder- und Jugendhort<br>Grombühl e. V.</div>
<span class="kick">${kick}</span><div class="titel">${z1} <mark>${mark}</mark> ${z2}</div></div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [ziel, foto, kick, z1, mark, z2] of BILDER) {
    await p.setContent(seite(foto, kick, z1, mark, z2), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `${W}/img/${ziel}`, type: 'jpeg', quality: 86 });
    console.log('fertig:', ziel);
  }
  await b.close();
})();
