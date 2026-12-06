/* Writes sheets of still frames of one word of the handshake test, the proto server running:

     node proto/frames.js <word 0-5> <out prefix> [times in ms, with commas] [width] [height]

   and prints what the page worked out for each handshake. */
const { open } = require('../tools/browser.js');
const fs = require('fs');
(async () => {
  const s = Number(process.argv[2] || 0), out = process.argv[3];
  const times = (process.argv[4] || '1100,2450,3300,3990,4400,4800,5700,6440,7200,8000,8700,9300').split(',').map(Number);
  const W = Number(process.argv[5] || 1280), H = Number(process.argv[6] || 800);
  const page = await open(`http://localhost:5111/proto/shake.html?s=${s}`, { width: W, height: H });
  await page.until('window.shakeTest && shakeTest.ready');
  await page.eval('shakeTest.manual(); shakeTest.start(); true');
  const cropY = Math.round(H * 0.36), cellH = Math.round(H * 0.56), per = 4;
  let now = 0;
  for (let k = 0; k * per < times.length; k++) {
    const group = times.slice(k * per, k * per + per);
    await page.eval(`window.__sheet = document.createElement('canvas'); __sheet.width = ${W}; __sheet.height = ${group.length * cellH}; true`);
    for (let n = 0; n < group.length; n++) {
      await page.eval(`shakeTest.advance(${group[n] - now})`);
      now = group[n];
      await page.eval(`(() => { const c = __sheet.getContext('2d'); const st = document.getElementById('stage'); c.drawImage(st, 0, ${cropY}, ${W}, ${cellH}, 0, ${n * cellH}, ${W}, ${cellH}); c.fillStyle = '#000'; c.font = '20px sans-serif'; c.fillText('${group[n]} ms', 10, ${n * cellH} + 24); c.strokeStyle = '#999'; c.strokeRect(0.5, ${n * cellH} + 0.5, ${W - 1}, ${cellH - 1}); return true; })()`);
    }
    const url = await page.eval('__sheet.toDataURL("image/png")');
    fs.writeFileSync(`${out}-${k + 1}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  const info = await page.eval(`(() => { const P = shakeTest.last; if (!P) return 'no P'; const side = (d) => d && { tail: d.tail && Math.round(d.tail.len), tailPart: d.tailPart, leave: d.parts.gone.length, come: d.parts.come.length, comes: d.comes.map((c) => Math.round(c.len)) }; return JSON.stringify({ px: P.px, marksMoved: P.marksMoved, trans: P.trans.filter(Boolean).map(t => ({ i: t.i, joined: t.joined, L: side(t.L), R: side(t.R), others: t.others.map((o) => [o.u, Boolean(o.dec)]), offs: [t.old.off, t.neu.off], dots: [t.So.dots.length, t.Do.dots.length, t.iso.dots.length, t.Dn.dots.length] })) }); })()`);
  console.log(info);
  console.log('error:', await page.eval('shakeTest.error'), 'page errors:', page.errors.filter((e) => !/favicon/.test(e)));
  await page.close();
})().catch((e) => { console.error(e); process.exit(1); });
