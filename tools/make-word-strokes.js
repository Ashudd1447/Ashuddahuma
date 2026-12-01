/* Writes public/tracing/words.json: the tracing strokes of the reading
   game's words (public/js/reading-words.js), worked out from the font's own drawing of each word by
   tools/derive-word-strokes.js in a headless Chrome. Only the waypoints in
   tools/trace-forms.json are written by hand (a letter shape's writing
   order and direction); the lines are the font's. Never edit words.json by
   hand.

     node tools/make-word-strokes.js [proof folder] [--try word,word]

   The local site must be running (firebase serve --only hosting --port
   5000). A proof picture of each word (its strokes numbered and arrowed) is
   written to the proof folder (by default one in the system's temp folder):
   look at them before trusting a change. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { open } = require('./browser.js');

const root = path.join(__dirname, '..');
const args = process.argv.slice(2);
const tryAt = args.indexOf('--try');
/* --try word,word: proofs only, for words not in the game (words.json is not written) */
const trial = tryAt >= 0 ? args.splice(tryAt, 2)[1].split(',').map((word, i) => ({ id: `try-${i + 1}`, word })) : null;
const proofDir = path.resolve(args[0] || path.join(os.tmpdir(), 'ashudd-word-strokes'));
fs.mkdirSync(proofDir, { recursive: true });

/* the reading game's six words, then the reading path's, once each */
const pieces = require(path.join(root, 'public/js/word-pieces.js'));
const { PATH_STAGES } = require(path.join(root, 'public/js/path-words.js'));
const all = [...require(path.join(root, 'public/js/reading-words.js'))];
for (const stage of PATH_STAGES) for (const [clip, word] of stage.words) if (!all.some((w) => w.word === word)) all.push({ id: clip, word });
const words = trial || all;
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'trace-forms.json'), 'utf8'));
delete spec._;
const checked = new Set(spec.checked || []);
delete spec.checked;
const MARKS = { 'َ': 'fatha', 'ُ': 'damma', 'ِ': 'kasra', 'ْ': 'sukoon', 'ّ': 'shadda', 'ً': 'fathatan', 'ٌ': 'dammatan', 'ٍ': 'kasratan' };
/* what a word's strokes rest on: its letter shapes and its marks */
function needs(word) {
  const out = new Set();
  for (const p of pieces.pieces(word)) {
    out.add(`${p.letter}.${p.form}`);
    for (const ch of p.marks) if (MARKS[ch]) out.add(`mark.${MARKS[ch]}`);
  }
  /* لا is one shape in the font, which the letter by letter drawing cannot split yet */
  if (pieces.bare(word).includes('لا')) out.add('لا');
  return [...out];
}

(async () => {
  const page = await open('http://localhost:5000/reading.html', { width: 1200, height: 900 });
  try {
    await page.until('typeof wordPieces !== "undefined"');
    await page.eval(fs.readFileSync(path.join(__dirname, 'derive-word-strokes.js'), 'utf8') + '; true');
    const out = {};
    const sheet = [];
    const waiting = new Map();
    const shapes = new Map();
    for (const { id, word } of words) {
      const r = await page.eval(`deriveWordStrokes(${JSON.stringify(word)}, ${JSON.stringify(spec)})`);
      fs.writeFileSync(path.join(proofDir, `${id}.png`), Buffer.from(r.proof.split(',')[1], 'base64'));
      fs.writeFileSync(path.join(proofDir, `${id}-letters.png`), Buffer.from(r.debug.word.split(',')[1], 'base64'));
      r.debug.each.forEach((e, i) => fs.writeFileSync(path.join(proofDir, `${id}-${i}.png`), Buffer.from(e.url.split(',')[1], 'base64')));
      sheet.push({ word, url: r.proof });
      for (const e of r.debug.each) if (!checked.has(e.key) && !shapes.has(e.key)) shapes.set(e.key, { word: `${e.key}  ${word}`, url: e.url });
      const open = needs(word).filter((k) => !checked.has(k));
      if (open.length) for (const k of open) waiting.set(k, [...(waiting.get(k) || []), word]);
      else out[word] = { text: r.text, dotRadius: r.dotRadius, strokes: r.strokes };
      const n = (kind) => r.strokes.filter((s) => s.kind === kind).length;
      console.log(`${word}: ${n('body')} letter stroke(s), ${n('dot')} dot(s), ${n('hamza')} hamza(s), ${n('mark')} mark(s)${r.report.length ? '\n  ' + r.report.join('\n  ') : ''}`);
    }
    /* contact sheets of the proofs, twelve words each, and of each letter
       shape not yet checked (its ink and line on a grid in tenths), for
       writing its waypoints */
    const shapeList = [...shapes.values()];
    for (let n = 0; n * 12 < sheet.length + shapeList.length; n++) {
      const onShapes = n * 12 >= sheet.length;
      const url = await page.eval(`(async (list) => {
        const W = 3, CW = 440, CH = 300;
        const c = document.createElement('canvas');
        c.width = W * CW;
        c.height = Math.ceil(list.length / W) * CH;
        const g = c.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, c.width, c.height);
        for (let i = 0; i < list.length; i++) {
          const img = new Image();
          img.src = list[i].url;
          await img.decode();
          const x = (W - 1 - (i % W)) * CW, y = Math.floor(i / W) * CH;
          const s = Math.min((CW - 20) / img.width, (CH - 50) / img.height, 1);
          g.drawImage(img, x + (CW - img.width * s) / 2, y + 40, img.width * s, img.height * s);
          g.fillStyle = '#000';
          g.font = '700 26px "Noto Naskh Arabic"';
          g.textAlign = 'center';
          g.fillText(list[i].word, x + CW / 2, y + 34);
          g.strokeStyle = '#ccc';
          g.strokeRect(x + 0.5, y + 0.5, CW - 1, CH - 1);
        }
        return c.toDataURL('image/png');
      })(${JSON.stringify(onShapes ? shapeList.slice(n * 12 - Math.ceil(sheet.length / 12) * 12, n * 12 - Math.ceil(sheet.length / 12) * 12 + 12) : sheet.slice(n * 12, n * 12 + 12))})`);
      if (url && url.length > 40) fs.writeFileSync(path.join(proofDir, `${onShapes ? 'shapes' : 'sheet'}-${n + 1}.png`), Buffer.from(url.split(',')[1], 'base64'));
    }
    if (page.errors.length) console.log('page errors:', page.errors);
    if (trial) {
      console.log(`
proofs only (--try), in ${proofDir}`);
      return;
    }
    const file = {
      _: "Written by tools/make-word-strokes.js from the font and tools/trace-forms.json; never edit by hand. Per word (with its marks): the text traced (without them), and its strokes in writing order, each in the frame of that text's ink box as the canvas measures it (x 0 to 1 from the left, y 0 to 1 from the top), each one letter's body, a dot (one point, tapped), a hamza or a mark (`mark` names it); `letter` is the letter's place in the word, and a letter's strokes come in the order body, dots, hamza, marks. Only words whose every letter shape and mark is on the checked list of trace-forms.json are here.",
      font: 'Noto Naskh Arabic',
      words: out,
    };
    fs.mkdirSync(path.join(root, 'public/tracing'), { recursive: true });
    fs.writeFileSync(path.join(root, 'public/tracing/words.json'), JSON.stringify(file) + '\n');
    console.log(`
written: public/tracing/words.json (${Object.keys(out).length} of ${words.length} words); proofs and contact sheets in ${proofDir}`);
    if (waiting.size) {
      console.log('waiting for a look at their shapes (add each to "checked" in trace-forms.json once its proofs are right):');
      for (const [k, list] of [...waiting].sort((a, b) => b[1].length - a[1].length)) console.log(`  ${k}: ${list.join(' ')}`);
    }
  }
  finally {
    await page.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
