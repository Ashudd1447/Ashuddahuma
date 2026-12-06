/* A picture of how one handshake of the test was worked out (what stays, the tail in red, what comes
   in green, the center lines), the proto server running:

     node proto/look.js <word 0-5> <handshake 1 or 2> <out.png> */
const { open } = require('../tools/browser.js');
(async () => {
  const s = Number(process.argv[2] || 0), k = Number(process.argv[3] || 1), out = process.argv[4];
  const page = await open(`http://localhost:5111/proto/shake.html?s=${s}`, { width: 1900, height: 1100 });
  await page.until('window.shakeTest && shakeTest.ready');
  await page.eval('shakeTest.manual(); shakeTest.start(); true');
  await page.eval(`document.getElementById('bar').style.display = 'none'; shakeTest.debug(${k}); true`);
  await page.shot(out);
  console.log('error:', await page.eval('shakeTest.error'), page.errors.filter((e) => !/favicon/.test(e)));
  await page.close();
})().catch((e) => { console.error(e); process.exit(1); });
