/* Pins each story page's word times to its master recording (2026-12-19).

     node tools/pin-story-times.js [--base http://localhost:5000]

   The site plays a compressed copy of each recording (tools/compress-audio.py), and the automatic word timing
   (timing.autoWords), which on a few pages sits close to one of its thresholds, can come out otherwise from
   the copy than from the master (a word group lit up to a second apart on one page in fifty). So every page
   carries its times, worked out here from the master as the reader works them out: the page opens in a headless
   Chrome on the local site, where the masters play, and its own words are timed. Written into
   stories/<id>.json as `times` on each page (`titleTimes` for the title), with `timesOf`, the SHA-1 of the
   master they were worked out from (`titleTimesOf`); a page whose master has changed since is pinned again.
   The ayah pages keep Quran.com's times and are left alone. Times a page already has that this tool did not
   write (a page with `times` and no `timesOf`: the Musa stories take theirs from ElevenLabs' own word times)
   are kept as they are: only the master's SHA-1 is added, with `timesKept: true` (`titleTimesKept`). If such
   a page's master changes later, it is not timed again here: it is reported, and the run fails, until its
   times are made again the way they were made. tools/compress-audio.py fails while a page's pin is missing or
   stale. The local site must be running. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const base = (args[args.indexOf('--base') + 1] && args.includes('--base')) ? args[args.indexOf('--base') + 1] : 'http://localhost:5000';
const PUBLIC = path.join(__dirname, '..', 'public');
const sha1 = (file) => crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');

(async () => {
  let pinned = 0, kept = 0, held = 0;
  const stale = [];
  for (const name of fs.readdirSync(path.join(PUBLIC, 'stories')).filter((f) => f.endsWith('.json'))) {
    const file = path.join(PUBLIC, 'stories', name), raw = fs.readFileSync(file, 'utf8'), book = JSON.parse(raw), id = name.replace(/\.json$/, '');
    const entries = [{ i: 0, clip: book.clip, get: () => [book.titleTimes, book.titleTimesOf, book.titleTimesKept], set: (t, h) => { book.titleTimes = t; book.titleTimesOf = h; }, keep: (h) => { book.titleTimesOf = h; book.titleTimesKept = true; } },
      ...book.pages.map((p, k) => ({ i: k + 1, clip: p.clip, quran: !!p.quran, get: () => [p.times, p.timesOf, p.timesKept], set: (t, h) => { p.times = t; p.timesOf = h; }, keep: (h) => { p.timesOf = h; p.timesKept = true; } }))];
    let changed = false;
    const todo = entries.filter((e) => {
      if (!e.clip || e.quran) return false;
      const wav = path.join(PUBLIC, 'audio', e.clip + '.wav');
      if (!fs.existsSync(wav)) return false;
      e.hash = sha1(wav);
      const [times, of, made] = e.get();
      if (of === e.hash) { kept++; return false; }
      /* times this tool did not write: kept, and only the master's SHA-1 added */
      if (times && times.length && !of) { e.keep(e.hash); changed = true; held++; return false; }
      if (made) { stale.push(`${id} ${e.i ? `page ${e.i}` : 'title'} (${e.clip})`); return false; }
      return true;
    });
    if (!todo.length) {
      if (changed) fs.writeFileSync(file, JSON.stringify(book, null, 1) + (raw.endsWith('\n') ? '\n' : ''));
      continue;
    }
    const page = await open(`${base}/story.html?s=${id}`, { width: 900, height: 700 });
    try {
      await page.until('window.storyBook && window.storyBook.autoTimes', 30000);
      for (const e of todo) {
        await page.eval(`window.storyBook.show(${e.i})`);
        await page.wait(150);
        const got = await page.eval('window.storyBook.autoTimes()');
        if (!got || got.clip !== e.clip || got.times.length !== got.words + 1) throw new Error(`${id} page ${e.i}: no times (${JSON.stringify(got)})`);
        e.set(got.times, e.hash);
        pinned++;
      }
    } finally { await page.close(); }
    fs.writeFileSync(file, JSON.stringify(book, null, 1) + (raw.endsWith('\n') ? '\n' : ''));
  }
  console.log(`story times: ${pinned} page(s) pinned to their master, ${held} kept as they were made (SHA-1 added), ${kept} already current`);
  if (stale.length) {
    console.log(`times made elsewhere, for a recording that has changed since: ${stale.join(', ')}. Make them again the way they were made, and remove their timesOf.`);
    process.exitCode = 1;
  }
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });
