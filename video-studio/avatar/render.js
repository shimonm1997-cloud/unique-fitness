const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:512,height:512}});
  const jobs = JSON.parse(fs.readFileSync(process.argv[2]));
  for (const [svgFile, out] of jobs) {
    const svg = fs.readFileSync(svgFile, 'utf8');
    await p.setContent(`<html><head><style>@font-face{font-family:Heebo;font-weight:900;src:url(file:///root/.fonts/Heebo_wght_900.ttf)}body{margin:0;background:transparent}</style></head><body>${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.locator('svg').screenshot({path: out, omitBackground: true});
  }
  await b.close();
})();
