/* The picture of صِفْر (zero), the kasra word of the ص card in رِحْلَةُ سَلَمَةَ: the
   numeral itself, ٠, on the face of a wooden number block, set in the
   site's own face. A numeral is not something to ask an image model for
   (it must be exactly the digit, and nothing else written), so it is drawn
   here, on a canvas in a headless Chrome, and written to
   public/images/journey/w-sifr.webp (768 px, like the other word
   pictures). A draft for the father, as they are.

     node tools/make-journey-zero.js [--base http://localhost:5000]

   The local site must be running: the page takes its font from it. */
const fs = require('fs');
const path = require('path');
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : 'http://localhost:5000';
const target = path.join(__dirname, '..', 'public/images/journey/w-sifr.webp');

const DRAW = `(async () => {
  await document.fonts.load('700 300px "Noto Naskh Arabic"', '٠');
  const c = document.createElement('canvas');
  c.width = c.height = 768;
  const g = c.getContext('2d');
  /* a wall and a wooden table */
  const wall = g.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, '#F7F0E0'); wall.addColorStop(1, '#EFE4CD');
  g.fillStyle = wall; g.fillRect(0, 0, 768, 540);
  const table = g.createLinearGradient(0, 540, 0, 768);
  table.addColorStop(0, '#DDBB8B'); table.addColorStop(1, '#C9A473');
  g.fillStyle = table; g.fillRect(0, 540, 768, 228);
  g.fillStyle = '#E9CDA2'; g.fillRect(0, 540, 768, 10);
  g.strokeStyle = 'rgba(120,84,48,.18)'; g.lineWidth = 3;
  for (const y of [596, 652, 712]) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(200, y - 8, 520, y + 9, 768, y - 3); g.stroke(); }
  /* the block: its shadow, its top, its side, its face */
  g.fillStyle = 'rgba(70,45,20,.22)'; g.beginPath(); g.ellipse(410, 640, 240, 30, 0, 0, 7); g.fill();
  const x = 204, y = 250, s = 360, d = 46;
  const shape = (pts, fill) => { g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = '#8C6239'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); };
  shape([[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]], '#FBE9C3');
  shape([[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s]], '#D9B278');
  shape([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], '#F4D9A6');
  g.strokeStyle = '#C8553D'; g.lineWidth = 8; g.strokeRect(x + 30, y + 30, s - 60, s - 60);
  /* the numeral, as large as the face allows: its own ink is measured and set in the middle */
  g.fillStyle = '#C8553D'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.direction = 'rtl';
  g.font = '700 300px "Noto Naskh Arabic"';
  let m = g.measureText('٠');
  const size = 300 * 150 / Math.max(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
  g.font = '700 ' + size.toFixed(0) + 'px "Noto Naskh Arabic"';
  m = g.measureText('٠');
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  g.fillText('٠', x + s / 2 - w / 2 + m.actualBoundingBoxLeft, y + s / 2 - h / 2 + m.actualBoundingBoxAscent);
  return JSON.stringify({ size: Math.round(size), ink: [Math.round(w), Math.round(h)], face: document.fonts.check('700 300px "Noto Naskh Arabic"', '٠'), url: c.toDataURL('image/webp', 0.9) });
})()`;

(async () => {
  const page = await open(`${base}/credits.html`, { width: 800, height: 800 });
  const out = JSON.parse(await page.eval(DRAW));
  await page.close();
  if (!out.face) { console.error('the site\'s face did not load: nothing written'); process.exit(1); }
  const bytes = Buffer.from(out.url.split(',')[1], 'base64');
  fs.writeFileSync(target, bytes);
  console.log(`w-sifr.webp: the numeral set at ${out.size} px (its ink ${out.ink[0]} by ${out.ink[1]} px), ${bytes.length} bytes`);
})().catch((e) => { console.error(e); process.exit(1); });
