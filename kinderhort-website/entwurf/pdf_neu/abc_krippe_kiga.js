// Druckt KrippenABC und KindergartenABC aus abc_krippe_kiga.py als PDF in den Ordner downloads/.
const { chromium } = require('playwright');
const path = require('path');
const HIER = __dirname, W = path.resolve(HIER, '..', '..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const name of ['KrippenABC', 'KindergartenABC']) {
    await p.goto('file://' + path.join(HIER, name + '.html'), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(W, 'downloads', name + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log('fertig:', name + '.pdf');
  }
  await b.close();
})();
