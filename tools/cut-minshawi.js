/* Cuts an ayah recited by Muhammad Siddiq al-Minshawi (murattal) out of his
   whole surah on Wikimedia Commons (public domain in Egypt: recorded before
   1969), and writes when each of its words begins into the story page that
   shows it. The ayat so far (AYAT): Al-Anbiya 21:69, the last page of the
   story of Ibrahim, Al-A'raf 7:27, the last page of the story of Adam, and
   for the three stories of Musa (drafts, 2026-12-19) Al-Qasas 28:7 and 28:24
   and Ash-Shu'ara 26:61-68, which is two pages, a run of ayat each (26:61-63
   and 26:64-68: one cut from the first word of the run to the last, the
   breaths between the ayat in it). Each goes into
   public/audio/minshawi-<surah>-<ayah or run>.wav (22,050 Hz mono,
   30 ms fades, his voice as loud as the father's own story pages, so the last
   page does not jump out after the page before: see SPEECH).

     node tools/cut-minshawi.js 7:27        (with the local site on port 5000)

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
   21:70 (the father, 2026-12-04).

   Quran.com counts a breath into the word after it: in 7:27 he stops at the
   two stop marks for two seconds and for one and a half, and the word after
   each would turn to ink as the breath begins. So the breaths are found in
   the recording itself (0.3 s of silence or more), and a word that a breath
   follows at once begins where his voice rises again. The room's echo is
   still above the silence where Quran.com starts such a word, so the level at
   that one moment does not show the breath: a first run left both words
   where they were, two seconds early, which the cut clip's own loudness
   showed (the lesson of 21:69: measure the clip, not the plan).

   A long surah is a large thing to fetch and decode (Al-A'raf is 73 minutes,
   80 MB, and a first run on the whole of it stood still for a quarter of an
   hour), so only the beginning of each copy is fetched, as far as the ayah
   and what is compared around it (load), and each is decoded once and kept in
   the page: Quran.com's at half the rate, as only its loudness is read. */
const fs = require('fs');
const path = require('path');
const { open } = require('./browser.js');

const AYAT = {
  '21:69': { commons: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Sura_Minshawi_21.ogg', story: 'ibrahim' },
  '7:27': { commons: 'https://upload.wikimedia.org/wikipedia/commons/2/25/Sura_Minshawi_7.ogg', story: 'adam' },
  '28:7': { commons: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Sura_Minshawi_28.ogg', story: 'musa-baby' },
  '28:24': { commons: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Sura_Minshawi_28.ogg', story: 'musa-madyan' },
  '26:61-63': { commons: 'https://upload.wikimedia.org/wikipedia/commons/5/58/Sura_Minshawi_26.ogg', story: 'musa-sea' },
  '26:64-68': { commons: 'https://upload.wikimedia.org/wikipedia/commons/5/58/Sura_Minshawi_26.ogg', story: 'musa-sea' },
};
const KEY = process.argv[2];
if (!AYAT[KEY]) { console.error('Which ayah? One of: ' + Object.keys(AYAT).join(', ')); process.exit(1); }
const [SURAH, AYAH] = KEY.split(':');
const [FIRST, LAST] = AYAH.split('-').map(Number).concat(Number(AYAH.split('-')[0])).slice(0, 2);
const KEYS = []; // the ayat of the cut, one or a run
for (let n = FIRST; n <= LAST; n++) KEYS.push(`${SURAH}:${n}`);
const COMMONS = AYAT[KEY].commons;
const QDC = `https://api.qurancdn.com/api/qdc/audio/reciters/9/audio_files?chapter=${SURAH}&segments=true`;
const STORY = path.join(__dirname, '..', 'public', 'stories', AYAT[KEY].story + '.json');
const TARGET = path.join(__dirname, '..', 'public', 'audio', `minshawi-${SURAH}-${AYAH}.wav`);
const RATE = 22050;
const STEP = 0.01; // s, the loudness frames
const AROUND = 8; // s of the ayat on either side that are compared too
const REACH = Number(process.env.REACH) || 20; // s: how far apart the two copies are looked for (REACH=60 in the environment for a copy that starts differently)
const BEFORE = 0.25; // s of room kept before the voice
const AFTER = 0.5; // s kept after it, for the echo
const QUIET = -30; // dB under the stretch's peak: below it is silence
/* The voice itself stands well above the room: the start and the end of the
   cut are found by VOICE, and a breath inside the run is a stretch under
   BREATH. Al-Qasas on Commons has a room of hiss and echo at about -28 dB,
   above QUIET, so a first cut of 28:7 began half a second before his voice
   and ran on into the first word of 28:8 (2026-12-19). */
const VOICE = -20;
const BREATH = -24;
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

/* Fetches a recording into the page and decodes it there, once, at the rate
   asked for; it is kept under the name given. Only its beginning is fetched,
   as far as the ayah needs (need, in seconds, of a recording about total
   seconds long): a file cut short still decodes from its start with its times
   exact. If what came holds less than is needed, more is fetched. */
function load(page, name, url, rate, need, total) {
  return page.eval(`(async () => {
    const url = ${JSON.stringify(url)};
    const size = Number((await fetch(url, { method: 'HEAD' })).headers.get('content-length')) || 0;
    let share = size ? Math.min(1, ${need} / ${total} * 1.3) : 1;
    for (;;) {
      const some = share < 1 ? { headers: { Range: 'bytes=0-' + (Math.ceil(size * share) - 1) } } : {};
      const bytes = await (await fetch(url, some)).arrayBuffer();
      const dec = await new OfflineAudioContext(1, 1, ${rate}).decodeAudioData(bytes);
      if (dec.duration >= ${need} || share >= 1) {
        (window.rec = window.rec || {})[${JSON.stringify(name)}] = dec;
        return { seconds: dec.duration, channels: dec.numberOfChannels, share };
      }
      share = Math.min(1, share * 1.5);
    }
  })()`);
}

/* The loudness of [from, to) of a loaded recording in 10 ms frames, each
   frame's start taken from the sample count, so the times cannot drift. */
function measure(page, name, from, to) {
  return page.eval(`(() => {
    const dec = window.rec[${JSON.stringify(name)}], rate = dec.sampleRate;
    const ch = dec.numberOfChannels, data = [];
    for (let c = 0; c < ch; c++) data.push(dec.getChannelData(c));
    const mono = (i) => { let v = 0; for (let c = 0; c < ch; c++) v += data[c][i] / ch; return v; };
    const env = [];
    for (let k = 0; ${from} + k * ${STEP} < ${to}; k++) {
      const a = Math.round((${from} + k * ${STEP}) * rate), b = Math.round((${from} + (k + 1) * ${STEP}) * rate);
      let s = 0;
      for (let i = a; i < b; i++) { const v = mono(i); s += v * v; }
      env.push(Math.sqrt(s / (b - a)));
    }
    return { env };
  })()`);
}

/* The mono samples of [cut[0], cut[1]) of a loaded recording. They come back
   ten seconds at a time: the 41 s of 7:27 sent as one answer never arrived. */
async function take(page, name, cut) {
  const rate = await page.eval(`window.rec[${JSON.stringify(name)}].sampleRate`);
  const a = Math.round(cut[0] * rate), b = Math.round(cut[1] * rate);
  const parts = [];
  for (let from = a; from < b; from += 10 * rate) {
    const to = Math.min(b, from + 10 * rate);
    const text = await page.eval(`(() => {
      const dec = window.rec[${JSON.stringify(name)}], ch = dec.numberOfChannels, data = [];
      for (let c = 0; c < ch; c++) data.push(dec.getChannelData(c));
      const out = new Float32Array(${to - from});
      for (let i = 0; i < out.length; i++) { let v = 0; for (let c = 0; c < ch; c++) v += data[c][${from} + i] / ch; out[i] = v; }
      const u = new Uint8Array(out.buffer); let s = '';
      for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
      return btoa(s);
    })()`);
    parts.push(Buffer.from(text, 'base64'));
  }
  const raw = Buffer.concat(parts);
  return new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4).slice();
}

const decibels = (env) => {
  const peak = Math.max(...env);
  return env.map((r) => Math.max(-60, 20 * Math.log10(r / peak + 1e-9)));
};

(async () => {
  const files = await (await fetch(QDC, { headers: { Accept: 'application/json' } })).json();
  const file = files.audio_files[0];
  const segments = [];
  for (const key of KEYS) {
    const verse = file.verse_timings.find((v) => v.verse_key === key);
    segments.push(...verse.segments.filter((s) => s.length === 3));
  }
  /* where the next ayah begins in Quran.com's copy, if there is one: the cut
     must end before it */
  const after = file.verse_timings.find((v) => v.verse_key === `${SURAH}:${LAST + 1}`);
  const nextStart = after && after.segments.length ? after.segments.find((s) => s.length === 3)[1] / 1000 : null;
  const words = segments.map((s) => s[1] / 1000); // the start of each word in Quran.com's copy
  const lastEnd = segments[segments.length - 1][2] / 1000;
  const story = JSON.parse(fs.readFileSync(STORY, 'utf8'));
  const ayah = story.pages.find((p) => p.quran === KEY);
  if (words.length !== ayah.words.length) throw new Error(`Quran.com times ${words.length} words, the page has ${ayah.words.length}`);
  const from = words[0] - AROUND; // the stretch compared: the ayah and some seconds on either side
  const to = lastEnd + AROUND;

  const need = to + 2 * REACH; // s from the start of each recording
  const total = Math.max(...file.verse_timings.map((v) => v.timestamp_to)) / 1000;

  const say = (text) => console.log(new Date().toISOString().slice(11, 19), text);
  say('opening the page');
  const page = await open('http://localhost:5000/404.html');
  say("Quran.com's copy");
  await load(page, 'theirs', file.audio_url, RATE / 2, need, total);
  const theirs = decibels((await measure(page, 'theirs', from - REACH, to + REACH)).env);
  await page.eval('delete window.rec.theirs');
  say('the Commons copy');
  const loaded = await load(page, 'ours', COMMONS, RATE, need, total);
  const ours = decibels((await measure(page, 'ours', from - REACH, to + REACH)).env);

  say('matching the two');
  /* How far behind Quran.com's copy the Commons copy runs: the shift that
     best matches the two loudness curves. */
  const n = Math.round((to - from) / STEP);
  const base = Math.round(REACH / STEP);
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
  /* The two copies need not run at quite the same speed: in Ash-Shu'ara the
     Commons copy gains half a second a minute on Quran.com's, so the shift
     slides from 1.08 s to 0.91 s across 26:61-63 and no single shift fits
     the whole stretch (r = 0.86). So the shift is also measured in windows of
     WINDOW seconds, half a window apart, and a straight line is fitted to the
     windows that match well (r of 0.9 or more): a word's time in the Commons
     copy is its time in Quran.com's moved by the line at that moment. Where
     the windows are too few, the single shift stands. */
  const WINDOW = 6;
  const span = Math.round(WINDOW / STEP);
  const windows = [];
  for (let w0 = 0; w0 + span <= n; w0 += span / 2) {
    let b = { r: -2, lag: 0 };
    for (let l = -base; l <= base; l++) {
      let ma = 0, mb = 0;
      for (let i = w0; i < w0 + span; i++) { ma += ours[base + i + l]; mb += theirs[base + i]; }
      ma /= span; mb /= span;
      let sab = 0, saa = 0, sbb = 0;
      for (let i = w0; i < w0 + span; i++) {
        const a = ours[base + i + l] - ma, c = theirs[base + i] - mb;
        sab += a * c; saa += a * a; sbb += c * c;
      }
      const r = sab / Math.sqrt(saa * sbb);
      if (r > b.r) b = { r, lag: l };
    }
    windows.push({ t: from + (w0 + span / 2) * STEP, lag: b.lag * STEP, r: b.r });
  }
  const good = windows.filter((w) => w.r >= 0.9);
  let shift = () => best.lag * STEP;
  let how = `${(best.lag * STEP).toFixed(2)} s (r = ${best.r.toFixed(3)})`;
  if (good.length >= 4) {
    const mt = good.reduce((a, w) => a + w.t, 0) / good.length;
    const ml = good.reduce((a, w) => a + w.lag, 0) / good.length;
    const slope = good.reduce((a, w) => a + (w.t - mt) * (w.lag - ml), 0) / good.reduce((a, w) => a + (w.t - mt) ** 2, 0);
    const worst = Math.max(...good.map((w) => Math.abs(ml + slope * (w.t - mt) - w.lag)));
    if (worst > 0.08) throw new Error(`the windows' shifts do not lie on a line (${worst.toFixed(2)} s off)`);
    shift = (t) => ml + slope * (t - mt);
    how = `${shift(words[0]).toFixed(2)} s at the first word to ${shift(lastEnd).toFixed(2)} s at the last (${good.length} of ${windows.length} windows of ${WINDOW} s with r of 0.9 or more, none more than ${worst.toFixed(2)} s off the line)`;
  } else if (best.r < 0.9) throw new Error(`the two copies do not match (r = ${best.r.toFixed(3)} at a shift of ${(best.lag * STEP).toFixed(2)} s, and only ${good.length} windows match)`);
  const lag = shift(words[0]);
  const ourTime = (t) => t + shift(t); // a moment of Quran.com's copy in the Commons copy

  /* The voice in the Commons copy: where it rises out of the silence before
     the ayah (five frames above VOICE), and where it last stands above it,
     before the next ayah begins. */
  const at = (t) => ours[Math.round((t - (from - REACH)) / STEP)];
  const onsetAfter = (t, until) => {
    // a rise out of quiet: 0.1 s under VOICE, then five frames above it (so a
    // search that begins inside the ayah before cannot start the cut there)
    for (; t < until; t += STEP) {
      if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((k) => at(t - k * STEP) <= VOICE) && [0, 1, 2, 3, 4].every((k) => at(t + k * STEP) > VOICE)) return t;
    }
    return null;
  };
  const onset = onsetAfter(ourTime(words[0]) - 0.3, ourTime(words[1]));
  let offset = null;
  const limit = nextStart === null ? ourTime(lastEnd) + 1.5 : Math.min(ourTime(lastEnd) + 1.5, ourTime(nextStart) - 0.05);
  for (let t = limit; t > ourTime(lastEnd) - 1.5; t -= STEP) {
    if (at(t) > VOICE) { offset = t; break; }
  }
  if (onset === null || offset === null) throw new Error('the voice was not found');
  /* the echo after the voice, but nothing of the next ayah */
  let end = offset + AFTER;
  for (let t = offset + 0.1; t < offset + AFTER; t += STEP) if (at(t) > VOICE) { end = t - 0.05; break; }
  const cut = [onset - BEFORE, end];
  say('taking the cut');

  const x = await take(page, 'ours', cut);
  await page.close();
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
     counts the silence before it into the word), the others from Quran.com, a
     word that follows a breath moved to where the voice rises again, then the
     end of the clip. */
  const round = (t) => Math.round(t * 100) / 100;
  const moved = [];
  const breaths = []; // [from, to) of each silence of 0.3 s or more inside the ayah
  for (let t = onset, since = null; t <= offset; t += STEP) {
    if (at(t) <= BREATH) { if (since === null) since = t; continue; }
    if (since !== null && t - since >= 0.3) breaths.push([since, t]);
    since = null;
  }
  const starts = words.slice(1).map((t, i) => {
    const mine = ourTime(t);
    const next = i + 2 < words.length ? ourTime(words[i + 2]) : ourTime(lastEnd);
    const breath = breaths.find(([a, b]) => a > mine - 0.3 && b < next);
    if (!breath) return mine;
    moved.push(`${i + 2}: +${(breath[1] - mine).toFixed(2)} s`);
    return breath[1];
  });
  const times = [round(BEFORE), ...starts.map((t) => round(t - cut[0])), round(x.length / RATE)];
  ayah.times = times;
  ayah.timesNote = `Written by tools/cut-minshawi.js: when each word begins in the clip, then its end, from Quran.com's word times for the same recording (recitation 9), moved by the shift that matches the two copies' loudness, ${how}${moved.length ? '; a word that follows a breath begins where his voice rises again' : ''}.`;
  fs.writeFileSync(STORY, JSON.stringify(story, null, 1) + '\n');

  console.log(`Commons copy: its first ${loaded.seconds.toFixed(0)} s decoded (${Math.round(loaded.share * 100)}% of the file), ${loaded.channels} channel(s)`);
  console.log(`shift ${how}; voice ${onset.toFixed(2)} to ${offset.toFixed(2)} s; cut ${cut[0].toFixed(2)} to ${cut[1].toFixed(2)} s`);
  console.log('wrote', TARGET, (x.length / RATE).toFixed(2), 's, gain', (20 * Math.log10(gain)).toFixed(1), 'dB');
  if (moved.length) console.log('words moved past a breath:', moved.join(', '));
  console.log('times', times.join(' '));
})().catch((e) => { console.error(e); process.exit(1); });
