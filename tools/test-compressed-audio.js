/* Checks the compressed copies of the recordings against their masters, in Chrome, decoded as the site
   decodes them (tools/compress-audio.py makes the copies):

     node tools/test-compressed-audio.js [--base http://localhost:5000] [--all]

   For every recording whose words are lit from an automatic timing as it plays (the Fatihah's ayat, the du'a of
   riding, and four of the game world's lines as a sample), timing.autoWords is worked out from the master and
   from the copy, and the two must agree within 40 ms a word; the stories' pages must carry their times pinned to
   the master (tools/pin-story-times.js), as the timing differed on one page in fifty. With --all, every copy listed in FILES is
   also decoded and its length compared with its master's (within 30 ms). It fails on a copy that is missing,
   does not decode, or lights its words at other times. The local site must be running. A run is whole only
   when its last line, "compressed audio: ... ok", is printed. */
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
const base = flag('--base') || 'http://localhost:5000';
const all = args.includes('--all');

(async () => {
  const page = await open(`${base}/story.html?s=zamzam`, { width: 800, height: 600 });
  try {
    await page.until('typeof timing !== "undefined" && typeof sound !== "undefined"', 30000);
    const out = await page.eval(`(async () => {
      const ctx = new AudioContext();
      const decode = async (file) => { const r = await fetch('audio/' + file); if (!r.ok) throw new Error('missing: ' + file); return ctx.decodeAudioData(await r.arrayBuffer()); };
      const words = (text) => text.replace(/[«»"،.:؟!]/g, ' ').split(/\\s+/).filter(Boolean);
      const jobs = [];
      /* the stories' pages carry their times, pinned to the master (tools/pin-story-times.js): only checked to be there */
      let pinned = 0; const unpinned = [];
      for (const id of ['zamzam', 'ibrahim', 'adam']) {
        const story = await (await fetch('stories/' + id + '.json')).json();
        if (story.clip) (story.titleTimes ? pinned++ : unpinned.push(story.clip));
        for (const p of story.pages) if (p.clip && !p.quran) (p.times ? pinned++ : unpinned.push(p.clip));
      }
      const fatihah = await (await fetch('quran/fatihah.json')).json();
      for (const a of fatihah.ayat || fatihah.ayahs || []) jobs.push({ clip: 'fatihah-' + a.number, words: a.words.map((w) => w.text || w), opts: { waqf: true, nameMadd: true } });
      const riding = await (await fetch('dua/riding.json')).json();
      if (riding.words) jobs.push({ clip: 'riding-dua', words: riding.words.map((w) => w.text || w), opts: { waqf: true } });
      for (const c of ['world-n-story-1', 'world-n-carpenter', 'world-r-letter', 'world-m-farewell']) jobs.push({ clip: c, words: ['a', 'b', 'c', 'd', 'e', 'f'] });
      const res = [], bad = unpinned.map((c) => c + ': no pinned word times');
      for (const j of jobs) {
        if (!j.words.length) continue;
        let m, c;
        try { m = await decode(j.clip + '.wav'); c = await decode(j.clip + '.m4a'); } catch (e) { bad.push(String(e.message || e)); continue; }
        const opts = j.opts || { waqf: true };
        const a = timing.autoWords(j.words, timing.envelope(m), opts), b = timing.autoWords(j.words, timing.envelope(c), opts);
        const worst = Math.max(...a.map((t, i) => Math.abs(t - b[i])));
        res.push([j.clip, Math.round(worst * 1000), +(m.duration - c.duration).toFixed(3)]);
        if (worst > 0.04) bad.push(j.clip + ': words lit up to ' + Math.round(worst * 1000) + ' ms apart');
      }
      let decoded = 0;
      if (${all}) {
        const sw = await (await fetch('sw.js')).text();
        const files = [...sw.matchAll(/'\\/audio\\/([^']+)\\.m4a'/g)].map((x) => x[1]);
        for (const f of files) {
          try { const m = await decode(f + '.wav'), c = await decode(f + '.m4a'); decoded++; if (Math.abs(m.duration - c.duration) > 0.03) bad.push(f + ': ' + m.duration.toFixed(3) + ' s against ' + c.duration.toFixed(3) + ' s'); }
          catch (e) { bad.push(String(e.message || e)); }
        }
      }
      return { res, bad, decoded, pinned };
    })()`);
    const worst = out.res.reduce((w, r) => Math.max(w, r[1]), 0);
    console.log(`timed: ${out.res.length} recordings, the largest difference ${worst} ms; story pages pinned: ${out.pinned}; decoded and measured: ${out.decoded}`);
    if (out.bad.length) { console.log('FAILED:\n  ' + out.bad.slice(0, 30).join('\n  ')); process.exitCode = 1; }
    else console.log(`compressed audio: ok (${out.res.length} timed${all ? `, ${out.decoded} decoded` : ''})`);
  } catch (e) { console.log('ERR', e.message); process.exitCode = 1; }
  await page.close();
})();
