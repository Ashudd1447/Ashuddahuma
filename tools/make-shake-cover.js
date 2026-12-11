/* The cover of الْحُرُوفُ تَتَصَافَحُ on the اقرأ door (public/images/doors/shake.webp):
   يـ and د shaking hands (the father's thought for the cover, 2026-12-05), taken from
   the activity's own drawing: the word يَد is played on shake.html by a held clock up to
   the middle of its handshake, and the stage is cut square around the ink and set on the
   door covers' beige. The local site must be running.

     node tools/make-shake-cover.js [out.webp] */
const { open } = require('./browser.js');
const path = require('path');
const fs = require('fs');
(async () => {
  const out = process.argv[2] || path.join(__dirname, '../public/images/doors/shake.webp');
  const page = await open('http://localhost:5000/shake.html', { width: 2400, height: 1700 });
  await page.until('window.shakeGame && shakeGame.ready');
  const url = await page.eval(`(async () => {
    const g = shakeGame, f = g.families.findIndex((x) => x.words.some((w) => w.word === 'يَد')), i = g.families[f].words.findIndex((w) => w.word === 'يَد');
    g.open(f); g.stage.manual(); g.show(i);
    const st = g.stage, canvas = document.getElementById('stage');
    for (let guard = 0; guard < 3000 && !st.done && !st.error; guard++) { await st.advance(20); const n = st.now; if (n && n.phase === 3 && n.p >= 0.42) break; }
    const W = canvas.width, H = canvas.height, d = canvas.getContext('2d').getImageData(0, 0, W, H).data;
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const k = (y * W + x) * 4, sum = d[k] + d[k + 1] + d[k + 2]; if (sum < 560) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    const side = Math.round(Math.max(x1 - x0, y1 - y0) * 1.16), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - (y1 - y0) * 0.06, sx = Math.round(cx - side / 2), sy = Math.round(cy - side / 2);
    const c = document.createElement('canvas'); c.width = c.height = 768;
    const q = c.getContext('2d'), k = 768 / side;
    /* the page's paper becomes the door covers' beige (#F4E7D0): the drawing is multiplied onto the color that turns one into the other */
    q.fillStyle = 'rgb(245,237,222)'; q.fillRect(0, 0, 768, 768);
    q.imageSmoothingQuality = 'high';
    const t = document.createElement('canvas'); t.width = t.height = 768;
    const tq = t.getContext('2d'); tq.fillStyle = '#FEF9EF'; tq.fillRect(0, 0, 768, 768); tq.imageSmoothingQuality = 'high';
    tq.drawImage(canvas, 0, 0, W, H, -sx * k, -sy * k, W * k, H * k);
    q.globalCompositeOperation = 'multiply'; q.drawImage(t, 0, 0);
    return JSON.stringify({ url: c.toDataURL('image/webp', 0.92), box: [x0, y0, x1, y1], canvas: [W, H], side, phase: st.now });
  })()`);
  const o = JSON.parse(url);
  fs.writeFileSync(out, Buffer.from(o.url.split(',')[1], 'base64'));
  console.log(out, fs.statSync(out).size, 'bytes', JSON.stringify({ box: o.box, canvas: o.canvas, side: o.side, phase: o.phase }));
  await page.close();
})().catch((e) => { console.error(e); process.exit(1); });
