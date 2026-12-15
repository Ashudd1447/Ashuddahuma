/* Works out every handshake of الْحُرُوفُ تَتَصَافَحُ (shake.html) and writes
   public/shapes/rigs.json: for each word of js/shake-words.js, what was
   decided about each of its handshakes (js/shake-derive.js, with the
   letters of js/shake-special.js), in units of the letter size. The page
   then only draws; it never works a handshake out on the child's tablet.
   The games' words are worked out in reading order as well, and so are the
   words the journey (journey.html, js/journey-data.js) plays these games on.
   Never edit the file by hand: change the words or the rules and run this.

     node tools/make-letter-rigs.js [proof folder] [--base http://localhost:5000] [--only family,family]

   The local site must be running (firebase serve --only hosting --port
   5000, or any server of public/). With a proof folder, each family's words
   are then played from the file just written, by a clock the script holds,
   and a sheet of pictures per family is written there: for each handshake,
   the two letters as they change, with their hands out, shaking, and
   joined. Look at the sheets before trusting a change. --only works out
   the named families only and keeps the others' rigs as the file has them
   (--only journey: every family kept, and only a new word of the journey
   worked out). */
const fs = require('fs');
const path = require('path');
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const base = flag('--base') || 'http://localhost:5000';
const only = (flag('--only') || '').split(',').filter(Boolean);
const proofDir = args[0] ? path.resolve(args[0]) : null;
const root = path.join(__dirname, '..');
const file = path.join(root, 'public/shapes/rigs.json');

/* in the page: one word played to its end by a held clock, a picture kept at each mark */
const PLAY = `async (f, i, cell) => {
  shakeGame.open(f); shakeGame.stage.manual(); shakeGame.show(i);
  const st = shakeGame.stage, canvas = document.getElementById('stage'), shots = [], seen = new Set();
  const grab = (label) => {
    const c = document.createElement('canvas'), top = Math.round(canvas.height * 0.3), tall = Math.round(canvas.height * 0.64);
    c.width = cell; c.height = Math.round(cell * tall / canvas.width);
    c.getContext('2d').drawImage(canvas, 0, top, canvas.width, tall, 0, 0, c.width, c.height);
    shots.push({ label, c });
  };
  for (let guard = 0; guard < 3000 && !st.done && !st.error; guard++) {
    await st.advance(40);
    const n = st.now;
    if (!n) continue;
    const marks = n.phase === 2 ? [[0.25, 'a'], [0.5, 'b'], [0.75, 'c'], [0.97, 'd']].filter((m) => n.p >= m[0]) : n.phase === 3 && n.p >= 0.5 ? [[0, 'shake']] : n.phase === 9 ? [[0, 'rest']] : [];
    for (const [, name] of marks) { const key = n.move + name; if (!seen.has(key)) { seen.add(key); grab((n.move + 1) + name); } }
  }
  await st.advance(400);
  grab('whole');
  window.__row = shots;
  return JSON.stringify({ done: st.done, error: st.error, jumps: st.jumps.map((j) => j.ofEmSquare), took: st.took, n: shots.length });
}`;

(async () => {
  const kept = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).rigs || {} : {};
  let page = await open(`${base}/shake.html?live`, { width: 1280, height: 800 });
  await page.until('window.shakeGame && shakeGame.ready');
  const fams = JSON.parse(await page.eval('JSON.stringify(shakeGame.families.map((f) => ({ id: f.id, words: f.words.map((w) => w.word) })))'));
  const rigs = {};
  let made = 0;
  for (let f = 0; f < fams.length; f++) {
    for (let i = 0; i < fams[f].words.length; i++) {
      const sceneJs = `(() => { const w = shakeGame.families[${f}].words[${i}]; return { word: w.word, order: w.order || shakeInk.units(w.word).map((_, k) => k), then: w.then, final: w.final }; })()`;
      const key = await page.eval(`shakeGame.key(${sceneJs})`);
      if (only.length && !only.includes(fams[f].id)) { if (kept[key]) rigs[key] = kept[key]; continue; }
      if (rigs[key]) continue;
      rigs[key] = JSON.parse(await page.eval(`shakeGame.rigOf(${sceneJs}).then((r) => JSON.stringify(r))`));
      made++;
    }
  }
  /* the games build every word in reading order, whatever order its family's lesson plays it in */
  const builds = await page.eval('shakeGame.lists.build.length');
  for (let i = 0; i < builds; i++) {
    const sceneJs = `shakeGame.inOrder(shakeGame.lists.build[${i}])`;
    const key = await page.eval(`shakeGame.key(${sceneJs})`);
    if (rigs[key]) continue;
    if (only.length && kept[key]) { rigs[key] = kept[key]; continue; }
    rigs[key] = JSON.parse(await page.eval(`shakeGame.rigOf(${sceneJs}).then((r) => JSON.stringify(r))`));
    made++;
  }
  /* the journey (journey.html) plays these games too, on its own words: each of them in reading order */
  const { JOURNEY_PLACES } = require(path.join(root, 'public/js/journey-data.js'));
  const theirs = [...new Set(JOURNEY_PLACES.flatMap((p) => p.stops.flatMap((st) => [...(st.watch || []), ...(st.who || []).map((q) => q.word), ...(st.build || [])])))];
  for (const word of theirs) {
    const sceneJs = `shakeGame.inOrder({ word: ${JSON.stringify(word)} })`;
    const key = await page.eval(`shakeGame.key(${sceneJs})`);
    if (rigs[key]) continue;
    if (only.length && kept[key]) { rigs[key] = kept[key]; continue; }
    rigs[key] = JSON.parse(await page.eval(`shakeGame.rigOf(${sceneJs}).then((r) => JSON.stringify(r))`));
    made++;
  }
  const errors = page.errors.filter((e) => !/favicon|manifest/.test(e));
  await page.close();
  if (errors.length) { console.error('errors in the page:', errors.slice(0, 5)); process.exit(1); }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ v: 1, rigs }) + '\n');
  console.log(`written: public/shapes/rigs.json, ${Object.keys(rigs).length} plays of words (${made} worked out now), ${Math.round(fs.statSync(file).size / 1024)} KB`);
  if (!proofDir) return;

  fs.mkdirSync(proofDir, { recursive: true });
  page = await open(`${base}/shake.html`, { width: 1280, height: 800 });
  await page.until('window.shakeGame && shakeGame.ready');
  let bad = 0;
  for (let f = 0; f < fams.length; f++) {
    if (only.length && !only.includes(fams[f].id)) continue;
    await page.eval('window.__rows = []; true');
    for (let i = 0; i < fams[f].words.length; i++) {
      const out = JSON.parse(await page.eval(`(${PLAY})(${f}, ${i}, 300)`));
      await page.eval(`window.__rows.push({ word: shakeGame.families[${f}].words[${i}].word, shots: window.__row }); true`);
      const wrong = out.error || !out.done || out.jumps.some((j) => j > 2);
      if (wrong) bad++;
      console.log(`${wrong ? 'XX' : 'ok'} ${fams[f].id} ${fams[f].words[i]}: last pictures differ by ${out.jumps.join(', ') || '-'} hundredths of a letter square${out.error ? '\n   ' + out.error.split('\n').slice(0, 2).join(' | ') : ''}${out.done ? '' : ' (did not finish)'}`);
    }
    /* the family's sheet: a row of pictures for each word, eight to a line */
    const url = await page.eval(`(() => {
      const per = 8, rows = window.__rows, cw = 300, ch = rows[0].shots[0].c.height, lines = rows.reduce((n, r) => n + Math.ceil(r.shots.length / per), 0);
      const c = document.createElement('canvas'); c.width = cw * per; c.height = lines * (ch + 2);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      let line = 0;
      for (const r of rows) {
        r.shots.forEach((s, k) => {
          const x = c.width - cw * (k % per + 1), y = (line + Math.floor(k / per)) * (ch + 2);
          g.drawImage(s.c, x, y);
          g.strokeStyle = '#bbb'; g.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
          g.fillStyle = '#333'; g.font = '13px sans-serif'; g.fillText(s.label, x + 6, y + 15);
        });
        line += Math.ceil(r.shots.length / per);
      }
      return c.toDataURL('image/png');
    })()`);
    fs.writeFileSync(path.join(proofDir, `${String(f + 1).padStart(2, '0')}-${fams[f].id}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  const derived = await page.eval('shakeGame.derived');
  const errs = page.errors.filter((e) => !/favicon|manifest/.test(e));
  await page.close();
  console.log(`proof sheets in ${proofDir}${derived ? `; ${derived} words were worked out in the page (the file did not hold them)` : ''}`);
  if (errs.length) console.error('errors in the page:', [...new Set(errs)].slice(0, 5));
  if (bad || errs.length) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
