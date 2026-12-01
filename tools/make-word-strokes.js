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

const words = trial || require(path.join(root, 'public/js/reading-words.js'));
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'trace-forms.json'), 'utf8'));
delete spec._;

(async () => {
  const page = await open('http://localhost:5000/reading.html', { width: 1200, height: 900 });
  try {
    await page.until('typeof wordPieces !== "undefined"');
    await page.eval(fs.readFileSync(path.join(__dirname, 'derive-word-strokes.js'), 'utf8') + '; true');
    const out = {};
    for (const { id, word } of words) {
      const r = await page.eval(`deriveWordStrokes(${JSON.stringify(word)}, ${JSON.stringify(spec)})`);
      fs.writeFileSync(path.join(proofDir, `${id}.png`), Buffer.from(r.proof.split(',')[1], 'base64'));
      fs.writeFileSync(path.join(proofDir, `${id}-letters.png`), Buffer.from(r.debug.word.split(',')[1], 'base64'));
      r.debug.each.forEach((e, i) => fs.writeFileSync(path.join(proofDir, `${id}-${i}.png`), Buffer.from(e.url.split(',')[1], 'base64')));
      out[word] = { text: r.text, dotRadius: r.dotRadius, strokes: r.strokes };
      const n = (kind) => r.strokes.filter((s) => s.kind === kind).length;
      console.log(`${word}: ${n('body')} letter stroke(s), ${n('dot')} dot(s), ${n('hamza')} hamza(s), ${n('mark')} mark(s)${r.report.length ? '\n  ' + r.report.join('\n  ') : ''}`);
    }
    if (page.errors.length) console.log('page errors:', page.errors);
    if (trial) {
      console.log(`
proofs only (--try), in ${proofDir}`);
      return;
    }
    const file = {
      _: 'Written by tools/make-word-strokes.js from the font and tools/trace-forms.json; never edit by hand. Per word (with its marks): the text traced (without them), and its strokes in writing order, each in the frame of that text\'s ink box as the canvas measures it (x 0 to 1 from the left, y 0 to 1 from the top), each one letter\'s body, a dot (one point, tapped) or a hamza; `letter` is the letter\'s place in the word.',
      font: 'Noto Naskh Arabic',
      words: out,
    };
    fs.mkdirSync(path.join(root, 'public/tracing'), { recursive: true });
    fs.writeFileSync(path.join(root, 'public/tracing/words.json'), JSON.stringify(file) + '\n');
    console.log(`\nwritten: public/tracing/words.json (${words.length} words); proofs in ${proofDir}`);
  }
  finally {
    await page.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
