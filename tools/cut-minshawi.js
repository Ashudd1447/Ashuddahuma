/* Cuts an ayah recited by Muhammad Siddiq al-Minshawi (murattal) out of his
   whole surah on Wikimedia Commons (public domain in Egypt: recorded before
   1969), and writes when each of its words begins into the story page that
   shows it. Today: Al-Anbiya 21:69, the last page of the story of Ibrahim,
   from File:Sura_Minshawi_21.ogg, into public/audio/minshawi-21-69.wav
   (22,050 Hz mono, 30 ms fades, his voice as loud as the father's own story
   pages, so the last page does not jump out after page 14: see SPEECH).

     node tools/cut-minshawi.js        (with the local site on port 5000)

   Nothing is placed by ear. Quran.com serves the same recording (recitation 9)
   with the time of every word in its own copy. Both copies are decoded, and
   their loudness around the ayah is matched to find how far apart they are
   (1.50 s for 21:69: a correlation of 0.94 over the 26 s around it, 0.98 to 0.99 over any 6 s of it, so the same recording); Quran.com's
   word times moved by that much are the word times in the Commons copy. The
   cut starts a quarter second before the voice, which is found where the
   loudness rises out of the silence after the ayah before, and ends half a
   second after it falls silent, leaving the room's echo and nothing of the
   next ayah. A first cut, placed from a loudness map whose step was not
   exactly 10 ms, began 2.4 s late, at the end of يَـٰنَارُ, and ran into
   21:70 (the father, 2026-12-04). */
const fs = require('fs');
const path = require('path');
const { open } = require('./browser.js');

const KEY = '21:69';
const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Sura_Minshawi_21.ogg';
const QDC = 'https://api.qurancdn.com/api/qdc/audio/reciters/9/audio_files?chapter=21&segments=true';
const STORY = path.join(__dirname, '..', 'public', 'stories', 'ibrahim.json');
const TARGET = path.join(__dirname, '..', 'public', 'audio', 'minshawi-21-69.wav');
const RATE = 22050;
const STEP = 0.01; // s, the loudness frames
const BEFORE = 0.25; // s of room kept before the voice
const AFTER = 0.5; // s kept after it, for the echo
const QUIET = -30; // dB under the stretch's peak: below it is silence
/* The level of the voice: the mean loudness of its voiced 50 ms frames (those
   within 20 dB of the loudest), in dB below full scale. The father's own
   recordings of the two stories sit at -33 to -36 (Ibrahim's fifteen at -33.4
   on average, 2026-12-06); a first cut brought the peak to -3 dBFS, which put
   the recitation 16 dB above his voice. */
const SPEECH = -33.5;

function writeWav(file, samples, rate) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0, 'ascii'); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii'); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii'); buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v < 0 ? v * 32768 : v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(file, buf);
}

/* Decodes a recording in the page and returns the loudness of [from, to) in
   10 ms frames, each frame's start taken from the sample count, so the times
   cannot drift; with cut, also the mono samples of [cut[0], cut[1]). */
function measure(page, url, from, to, cut) {
  return page.eval(`(async () => {
    const bytes = await (await fetch(${JSON.stringify(url)})).arrayBuffer();
    const dec = await new OfflineAudioContext(1, 1, ${RATE}).decodeAudioData(bytes);
    const ch = dec.numberOfChannels, data = [];
    for (let c = 0; c < ch; c++) data.push(dec.getChannelData(c));
    const mono = (i) => { let v = 0; for (let c = 0; c < ch; c++) v += data[c][i] / ch; return v; };
    const env = [];
    for (let k = 0; ${from} + k * ${STEP} < ${to}; k++) {
      const a = Math.round((${from} + k * ${STEP}) * ${RATE}), b = Math.round((${from} + (k + 1) * ${STEP}) * ${RATE});
      let s = 0;
      for (let i = a; i < b; i++) { const v = mono(i); s += v * v; }
      env.push(Math.sqrt(s / (b - a)));
    }
    let samples = null;
    const cut = ${JSON.stringify(cut || null)};
    if (cut) {
      const a = Math.round(cut[0] * ${RATE}), b = Math.round(cut[1] * ${RATE});
      const out = new Float32Array(b - a);
      for (let i = a; i < b; i++) out[i - a] = mono(i);
      const u = new Uint8Array(out.buffer); let s = '';
      for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
      samples = btoa(s);
    }
    return { env, samples };
  })()`);
}

const decibels = (env) => {
  const peak = Math.max(...env);
  return env.map((r) => Math.max(-60, 20 * Math.log10(r / peak + 1e-9)));
};

(async () => {
  const files = await (await fetch(QDC, { headers: { Accept: 'application/json' } })).json();
  const file = files.audio_files[0];
  const verse = file.verse_timings.find((v) => v.verse_key === KEY);
  const words = verse.segments.map((s) => s[1] / 1000); // the start of each word in Quran.com's copy
  const lastEnd = verse.segments[verse.segments.length - 1][2] / 1000;
  const from = words[0] - 8; // the stretch compared: the ayah and 8 s on either side
  const to = lastEnd + 8;

  const page = await open('http://localhost:5000/404.html');
  const theirs = decibels((await measure(page, file.audio_url, from - 5, to + 5)).env);
  const ours = decibels((await measure(page, COMMONS, from - 5, to + 5)).env);

  /* How far behind Quran.com's copy the Commons copy runs: the shift that
     best matches the two loudness curves. */
  const n = Math.round((to - from) / STEP);
  const base = Math.round(5 / STEP);
  let best = { r: -2, lag: 0 };
  for (let lag = -base; lag <= base; lag++) {
    let ma = 0, mb = 0;
    for (let i = 0; i < n; i++) { ma += ours[base + i + lag]; mb += theirs[base + i]; }
    ma /= n; mb /= n;
    let sab = 0, saa = 0, sbb = 0;
    for (let i = 0; i < n; i++) {
      const a = ours[base + i + lag] - ma, b = theirs[base + i] - mb;
      sab += a * b; saa += a * a; sbb += b * b;
    }
    const r = sab / Math.sqrt(saa * sbb);
    if (r > best.r) best = { r, lag };
  }
  const lag = best.lag * STEP;
  if (best.r < 0.9) throw new Error(`the two copies do not match (r = ${best.r.toFixed(3)})`);

  /* The voice in the Commons copy: where it rises out of the silence before
     the ayah (five frames above QUIET), and where it last stands above it. */
  const at = (t) => ours[Math.round((t - (from - 5)) / STEP)];
  let onset = null;
  for (let t = words[0] + lag - 0.3; t < words[1] + lag; t += STEP) {
    if ([0, 1, 2, 3, 4].every((k) => at(t + k * STEP) > QUIET)) { onset = t; break; }
  }
  let offset = null;
  for (let t = lastEnd + lag + 0.5; t > lastEnd + lag - 1; t -= STEP) {
    if (at(t) > QUIET) { offset = t; break; }
  }
  if (onset === null || offset === null) throw new Error('the voice was not found');
  const cut = [onset - BEFORE, offset + AFTER];

  const { samples } = await measure(page, COMMONS, 0, 0.01, cut);
  await page.close();
  const raw = Buffer.from(samples, 'base64');
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4).slice();
  const fade = Math.round(0.03 * RATE);
  for (let i = 0; i < fade; i++) { x[i] *= i / fade; x[x.length - 1 - i] *= i / fade; }
  const frame = Math.round(0.05 * RATE), levels = [];
  for (let i = 0; i + frame <= x.length; i += frame) {
    let e = 0;
    for (let j = i; j < i + frame; j++) e += x[j] * x[j];
    levels.push(Math.sqrt(e / frame));
  }
  const loudest = Math.max(...levels);
  const voiced = levels.filter((r) => r > loudest * 0.1);
  const level = Math.sqrt(voiced.reduce((a, r) => a + r * r, 0) / voiced.length);
  const gain = Math.pow(10, SPEECH / 20) / level;
  for (let i = 0; i < x.length; i++) x[i] *= gain;
  writeWav(TARGET, x, RATE);

  /* The page's word times: the first word from where the voice rises (Quran.com
     counts the silence before it into the word), the others from Quran.com,
     then the end of the clip. */
  const round = (t) => Math.round(t * 100) / 100;
  const times = [round(BEFORE), ...words.slice(1).map((t) => round(t + lag - cut[0])), round(x.length / RATE)];
  const story = JSON.parse(fs.readFileSync(STORY, 'utf8'));
  const ayah = story.pages.find((p) => p.quran === KEY);
  ayah.times = times;
  ayah.timesNote = `Written by tools/cut-minshawi.js: when each word begins in the clip, then its end, from Quran.com's word times for the same recording (recitation 9), moved by ${lag.toFixed(2)} s, the shift that matches the two copies' loudness (r = ${best.r.toFixed(3)}).`;
  fs.writeFileSync(STORY, JSON.stringify(story, null, 1) + '\n');

  console.log(`lag ${lag.toFixed(2)} s (r ${best.r.toFixed(3)}); voice ${onset.toFixed(2)} to ${offset.toFixed(2)} s; cut ${cut[0].toFixed(2)} to ${cut[1].toFixed(2)} s`);
  console.log('wrote', TARGET, (x.length / RATE).toFixed(2), 's, gain', (20 * Math.log10(gain)).toFixed(1), 'dB');
  console.log('times', times.join(' '));
})().catch((e) => { console.error(e); process.exit(1); });
