/* The two covers of the workshop, drawn from the crafts of طَيُّ الْوَرَقِ
   themselves (fold.html's cover(), on the local site): the home page's door
   الْوَرْشَةُ (images/doors/workshop.webp: the plane, the boat and the cup) and
   the card طَيُّ الْوَرَقِ on that door (images/doors/fold.webp: the fan, the
   tulip and the house). No two covers on the site are the same picture (the
   father, 2026-12-06), and neither is a craft's own picture in the list.

     node tools/make-fold-covers.js        (the local site running on port 5000) */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { open } = require('./browser.js');
const { convert } = require('./to-webp.js');

const COVERS = {
  workshop: [
    { id: 'plane', x: 0.08, y: 0.08, w: 0.84, h: 0.5, tilt: 14, spin: 58, scale: 0.62 },
    { id: 'sailboat', x: 0.0, y: 0.5, w: 0.54, h: 0.44, tilt: 10, spin: -20, scale: 0.7 },
    { id: 'cup', x: 0.52, y: 0.5, w: 0.46, h: 0.44, tilt: 14, spin: 25, scale: 0.68 },
  ],
  fold: [
    { id: 'fan', x: 0.14, y: 0.06, w: 0.72, h: 0.48, tilt: 8, spin: 0, scale: 0.68 },
    { id: 'tulip', x: 0.5, y: 0.47, w: 0.46, h: 0.48, tilt: 10, spin: -15, scale: 0.7 },
    { id: 'house', x: 0.04, y: 0.5, w: 0.48, h: 0.44, tilt: 10, spin: 20, scale: 0.7 },
  ],
};

(async () => {
  const page = await open('http://localhost:5000/fold.html?all', { width: 1024, height: 768 });
  await page.until('window.foldGame');
  for (const [name, items] of Object.entries(COVERS)) {
    const url = await page.eval(`foldGame.cover(${JSON.stringify(items)}, 800)`);
    const png = path.join(os.tmpdir(), `fold-cover-${name}.png`);
    fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
    const out = path.join(__dirname, '..', 'public', 'images', 'doors', `${name}.webp`);
    const blank = await open('about:blank');
    const bytes = await convert(blank, png, out, 640, 0.9);
    await blank.close();
    console.log(name, '->', path.relative(process.cwd(), out), bytes);
  }
  if (page.errors.length) console.log(page.errors);
  await page.close();
})().catch((e) => { console.error(e); process.exit(1); });
