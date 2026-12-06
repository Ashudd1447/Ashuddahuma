/* Checks the handshake test (proto/shake.html), the proto server running (node proto/serve.js):
   plays every word to its end by a clock the script holds and prints, for each handshake, how many
   pixels change when the last moving frame gives way to the real joined glyphs. A letter drawn in
   the wrong place, or a dot gone astray, shows as a large number; an error in the page is printed.

     node proto/check.js          the six words at 1280 x 800
     node proto/check.js all      also at 1024 x 768 and 390 x 780 */
const { open } = require('../tools/browser.js');
(async () => {
  const sizes = process.argv[2] === 'all' ? [[1280, 800], [1024, 768], [390, 780]] : [[1280, 800]];
  for (const [W, H] of sizes) {
    for (let sc = 0; sc < 6; sc++) {
      const page = await open(`http://localhost:5111/proto/shake.html?s=${sc}`, { width: W, height: H });
      await page.until('window.shakeTest && shakeTest.ready');
      await page.eval('shakeTest.manual(); shakeTest.start(); true');
      await page.eval('shakeTest.advance(16500)');
      const out = await page.eval('JSON.stringify({ jumps: shakeTest.jumps, error: shakeTest.error, px: shakeTest.last && shakeTest.last.px })');
      console.log(`${W}x${H} word ${sc}:`, out, page.errors.filter((e) => !/favicon/.test(e)).join(' | '));
      await page.close();
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });
