/* Brings over from the IQRA app what the journey (journey.html) says in the
   father's own voice until he records its letter cards:

   - each letter spoken with its three short vowels: IQRA's lesson 21 holds
     six clips a letter (wordNNa fatha, c damma, e kasra; b, d and f are the
     tanween, not taken), copied to public/audio/letter-<id>-a.wav, -u.wav
     and -i.wav, the id being the letter's in JOURNEY_LETTERS (as in
     name-<id>). The clip is found by what its card says (the text of its
     first form begins with the letter), never by its number: lesson 21
     numbers ء as 27 and ي (written ى) as 28 and has no alif, where the
     names (lesson 30) number ي 27, ا 28 and ء 29;
   - the names song, lesson 31's one take, to public/audio/song-names.wav,
     with the second at which each letter's name begins, read from the
     recording itself (below), to public/audio/song-names.timings.json;
   - the sounds song, lesson 32's one take (every letter with its fatha,
     its damma and its kasra: أَ أُ إِ، بَ بُ بِ ...), to
     public/audio/song-sounds.wav at half its sampling rate (24 kHz: the
     take is 55 s long), with IQRA's own times, which the recording bears
     out, to public/audio/song-sounds.timings.json.

   Every clip is made as loud as the letter names the site already has
   (audio/name-*.wav, brought over the same way on 2026-12-10): the level of
   the voice itself, the mean power of the 50 ms stretches above -45 dB, is
   brought to theirs, and never so far that a peak would clip.

     node tools/bring-iqra-letters.js [all] [look] [the IQRA app's public folder]

   Without `all`, only the letters of the journey's card stops are brought.
   With `look`, nothing is written: the names song is printed line by line as
   the recording has it (loudness and hiss every 50 ms), with the times
   beside it, to check a time or to read one again. */
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const all = args.includes('all'), look = args.includes('look');
const iqra = args.find((a) => a !== 'all' && a !== 'look') || 'C:/Claude Projects/Arabic App/1447 H/app/public';
const root = path.join(__dirname, '..');
const out = path.join(root, 'public/audio');
const { JOURNEY_LETTERS, JOURNEY_PLACES } = require(path.join(root, 'public/js/journey-data.js'));

function read(file) {
  const b = fs.readFileSync(file);
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) {
    const id = b.toString('ascii', at, at + 4), n = b.readUInt32LE(at + 4);
    if (id === 'fmt ') fmt = { tag: b.readUInt16LE(at + 8), channels: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22) };
    if (id === 'data') { data = b.subarray(at + 8, at + 8 + n); break; }
    at += 8 + n + (n % 2);
  }
  if (!fmt || !data || fmt.tag !== 1 || fmt.channels !== 1 || fmt.bits !== 16) throw new Error(`${file}: not a mono 16-bit PCM WAV`);
  const samples = new Float64Array(data.length / 2);
  for (let i = 0; i < samples.length; i++) samples[i] = data.readInt16LE(i * 2) / 32768;
  return { rate: fmt.rate, samples };
}
function write(file, rate, samples) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32768))), 44 + i * 2);
  fs.writeFileSync(file, b);
}
/* the voice's own level, in dB, and the loudest sample */
function level({ rate, samples }) {
  const n = Math.round(rate * 0.05);
  let sum = 0, count = 0, peak = 0;
  for (let a = 0; a + n <= samples.length; a += n) {
    let p = 0;
    for (let i = a; i < a + n; i++) { p += samples[i] * samples[i]; peak = Math.max(peak, Math.abs(samples[i])); }
    p /= n;
    if (10 * Math.log10(p + 1e-12) > -45) { sum += p; count++; }
  }
  return { db: 10 * Math.log10(sum / Math.max(1, count) + 1e-12), peak };
}
function bring(from, to, target) {
  const clip = read(from), was = level(clip);
  const gain = Math.min(10 ** ((target - was.db) / 20), 0.89 / Math.max(was.peak, 1e-6));
  write(to, clip.rate, clip.samples.map((v) => v * gain));
  return { seconds: clip.samples.length / clip.rate, by: 20 * Math.log10(gain) };
}

/* the level of the names the site has */
const names = fs.readdirSync(out).filter((f) => /^name-.*\.wav$/.test(f));
if (!names.length) { console.error('no audio/name-*.wav to match'); process.exit(1); }
const target = names.reduce((sum, f) => sum + level(read(path.join(out, f))).db, 0) / names.length;
console.log(`the site's ${names.length} letter names stand at ${target.toFixed(1)} dB`);

/* the letters wanted */
const wanted = all ? Object.keys(JOURNEY_LETTERS).filter((l) => l !== 'ا')
  : [...new Set(JOURNEY_PLACES.flatMap((p) => p.stops.filter((s) => s.kind === 'card').flatMap((s) => s.letters)))];
const cards = JSON.parse(fs.readFileSync(path.join(iqra, 'lessons/lesson21/words.json'), 'utf8')).words;
let made = 0;
for (const letter of wanted) {
  const as = letter === 'ي' ? 'ى' : letter;                     // IQRA writes the yaa without its dots there
  const card = cards.find((c) => c.forms[0].text[0] === as);
  if (!card) { console.error(`no card for ${letter} in lesson 21`); process.exit(1); }
  const marks = { a: 'َ', u: 'ُ', i: 'ِ' };
  for (const [vowel, n] of [['a', 0], ['u', 2], ['i', 4]]) {
    const form = card.forms[n];
    if (!form.text.includes(marks[vowel])) { console.error(`card ${card.id}, form ${n}: ${form.text} is not ${letter} with its ${vowel}`); process.exit(1); }
    const name = `letter-${JOURNEY_LETTERS[letter].id}-${vowel}.wav`;
    const got = bring(path.join(iqra, 'audio/lesson21', form.audio), path.join(out, name), target);
    console.log(`${name.padEnd(22)} ${form.text}  from lesson21/${form.audio}  ${got.seconds.toFixed(2)} s  ${got.by.toFixed(1)} dB`);
    made++;
  }
}

/* The names song and its times.

   IQRA's own times were read off the recording by a script there, and its
   first line is one letter late: it takes أَلِف to last until 1.27 s, but
   the recording has a hiss at 0.38 to 0.58 s (the ف that ends أَلِف) and a
   full sung vowel after it (بَاء), so from ب on every letter of that line
   would light as the one before it is sung, and ج ح خ would crowd into the
   end (IQRA gives ح 0.20 s). So a line named in READ below is read again
   here, from the recording itself: its seven names are its seven loudest
   stretches (each name has one sung vowel; a-lif is sung in one breath of
   voice), and a letter begins where sound comes back after the last
   silence before its vowel, or, where the singer does not pause (جِيم into
   حَاء), where the name before it has died away.

   In the other three lines IQRA's times are right to within a fifth of a
   second, but they mark each name's vowel, not where the name begins, and
   the three hissing names of line 2 (سِين، شِين، صَاد) and فَاء and هَاء light
   0.15 to 0.22 s after their hiss has begun. The singer does not pause
   between those names, so the rule above finds no silence to go by; the
   times in SEEN were read off the recording's own profile instead (run
   this tool with `look`): a name begins where its consonant does, which is
   where a hiss starts (the zero crossings jump above 2 kHz: ذ ز س ش ص ظ ف),
   where sound comes back after a stop's silence (ط ع ق ك و), or at the dip
   of loudness between two names that flow into each other (ر غ ل م ن ي).
   2026-12-13. */
const READ = [0];
const SEEN = {
  1: [4.27, 4.76, 5.22, 5.75, 6.24, 6.75, 7.25],          // د ذ ر ز س ش ص
  2: [8.36, 8.96, 9.35, 10.0, 10.46, 11.03, 11.61],       // ض ط ظ ع غ ف ق
  3: [12.68, 13.18, 13.72, 14.2, 14.79, 15.32, 15.84],    // ك ل م ن ه و ي
};
const SILENT = -56, FADED = 12;
function lineStarts(clip, from, to) {
  const hop = Math.round(clip.rate * 0.01), win = Math.round(clip.rate * 0.03), env = [];
  for (let a = 0; a + win <= clip.samples.length; a += hop) { let p = 0; for (let i = a; i < a + win; i++) p += clip.samples[i] * clip.samples[i]; env.push(10 * Math.log10(p / win + 1e-12)); }
  const smooth = env.map((_, i) => { let s = 0, c = 0; for (let k = -4; k <= 4; k++) if (env[i + k] !== undefined) { s += env[i + k]; c++; } return s / c; });
  const a = Math.max(1, Math.round(from * 100)), b = Math.min(env.length - 2, Math.round(to * 100));
  const peaks = [];
  for (let i = a; i < b; i++) if (smooth[i] >= smooth[i - 1] && smooth[i] > smooth[i + 1]) peaks.push(i);
  const seven = [];
  for (const p of peaks.slice().sort((x, y) => smooth[y] - smooth[x])) if (seven.length < 7 && seven.every((q) => Math.abs(q - p) >= 28)) seven.push(p);
  if (seven.length !== 7) throw new Error('a line of the song does not show seven names');
  seven.sort((x, y) => x - y);
  let first = a; while (first < b && env[first] < SILENT) first++;
  const starts = [first / 100];
  for (let k = 1; k < 7; k++) {
    let at = -1;
    for (let i = seven[k - 1]; i < seven[k]; i++) if (env[i] < SILENT) at = i + 1;                        // sound comes back after the last silence
    if (at < 0) for (let i = seven[k - 1]; i < seven[k] && at < 0; i++) if (env[i] < smooth[seven[k - 1]] - FADED) at = i;   // no pause: the name before has died away
    if (at < 0) at = seven[k] - 10;
    starts.push(at / 100);
  }
  let end = b; while (end > a && env[end] < SILENT) end--;
  return { starts, end: (end + 2) / 100 };
}
const song = JSON.parse(fs.readFileSync(path.join(iqra, 'lessons/lesson31/words.json'), 'utf8'));
const got = bring(path.join(iqra, 'audio/lesson31', song.words[0].audio), path.join(out, 'song-names.wav'), target);
const theirs = song.words[0].timings, lines = song.song.lines, mine = theirs.slice(), ends = [];
if (theirs.length !== song.song.steps.length + 1) { console.error('the song\'s times do not fit its letters'); process.exit(1); }
const sung = read(path.join(out, 'song-names.wav'));
lines.forEach((at, l) => {
  const next = l < lines.length - 1 ? theirs[lines[l + 1]] : theirs[theirs.length - 1] + 0.1;
  const found = lineStarts(sung, theirs[at] - 0.12, next - 0.06);
  ends.push(found.end);
  if (SEEN[l]) {
    /* a time seen in the recording never differs from IQRA's by more than a quarter of a second, and comes no later */
    SEEN[l].forEach((t, k) => {
      if (!(t <= theirs[at + k] + 0.02 && theirs[at + k] - t < 0.26)) { console.error(`line ${l + 1}, letter ${k + 1}: ${t} against IQRA's ${theirs[at + k]}`); process.exit(1); }
      mine[at + k] = t;
    });
    console.log(`line ${l + 1} as seen in the recording: ${SEEN[l].join(' ')} (IQRA: ${theirs.slice(at, at + 7).join(' ')})`);
    return;
  }
  if (!READ.includes(l)) return;
  found.starts.forEach((t, k) => { mine[at + k] = t; });
  console.log(`line ${l + 1} read from the recording: ${found.starts.join(' ')} (IQRA: ${theirs.slice(at, at + 7).join(' ')})`);
});
if (look) {
  /* the recording, 50 ms a row: how loud (a # for every 3 dB above -60) and how hissy (zero crossings, in Hz) */
  const hop = Math.round(sung.rate * 0.01), win = Math.round(sung.rate * 0.03), env = [], hiss = [];
  for (let a = 0; a + win <= sung.samples.length; a += hop) {
    let p = 0, z = 0;
    for (let i = a; i < a + win; i++) { p += sung.samples[i] * sung.samples[i]; if (i > a && (sung.samples[i] >= 0) !== (sung.samples[i - 1] >= 0)) z++; }
    env.push(10 * Math.log10(p / win + 1e-12)); hiss.push(z / (win / sung.rate) / 2);
  }
  lines.forEach((at, l) => {
    const names = song.song.steps.slice(at, at + 7).map((x) => x.text);
    console.log(`\nline ${l + 1}: ${names.join(' ')}`);
    const to = l < lines.length - 1 ? theirs[lines[l + 1]] : sung.samples.length / sung.rate;
    for (let t = Math.max(0, theirs[at] - 0.25); t < to; t += 0.05) {
      const i = Math.round(t * 100), e = Math.max(...env.slice(i, i + 5)), z = hiss.slice(i, i + 5).reduce((x, y) => x + y, 0) / 5;
      const marks = names.map((n, k) => (theirs[at + k] >= t && theirs[at + k] < t + 0.05 ? `  IQRA ${n}` : '') + (mine[at + k] >= t && mine[at + k] < t + 0.05 ? `  here ${n}` : '')).join('');
      console.log(`${t.toFixed(2)} ${'#'.repeat(Math.max(0, Math.round((e + 60) / 3))).padEnd(20)} ${String(Math.round(z)).padStart(5)} Hz${marks}`);
    }
  });
  process.exit(0);
}
const times = {
  _note: 'The names song as the father sang it for the IQRA app (lesson 31, one take). times: the second at which each of its 28 names begins, then the second the singing ends. lines: where each of its four lines begins. ends: the second each line\'s singing ends. iqra: the times as the IQRA app holds them; here every line is read from the recording itself, because IQRA\'s first line is one letter late and its other lines mark each name\'s vowel, up to a fifth of a second after the name begins (tools/bring-iqra-letters.js says how). Written by that tool; never edit by hand.',
  letters: song.song.steps.map((s) => s.text), times: mine, lines, ends, iqra: theirs, seconds: Math.round(got.seconds * 100) / 100,
};
fs.writeFileSync(path.join(out, 'song-names.timings.json'), JSON.stringify(times) + '\n');
console.log(`song-names.wav  ${got.seconds.toFixed(2)} s  ${got.by.toFixed(1)} dB, and its ${times.letters.length} times`);

/* The sounds song: each letter's three sounds are one stretch of singing with a pause before the next letter.
   IQRA's times stand: a letter's first time is where its stretch of sound begins (to a few hundredths of a
   second), and the other two come at the dips of loudness between its three vowels or just after them
   (checked for the 28 letters on 2026-12-13). The take is halved to 24 kHz, a voice needing no more. */
function halve({ rate, samples }) {
  const taps = 63, mid = (taps - 1) / 2, h = [];
  for (let i = 0; i < taps; i++) {
    const x = i - mid, sinc = x === 0 ? 0.5 : Math.sin(Math.PI * x * 0.5) / (Math.PI * x);     // a low-pass at a quarter of the rate, a little under
    h.push(sinc * 0.92 * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (taps - 1))) / 0.92);
  }
  const sum = h.reduce((a, b) => a + b, 0);
  const out = new Float64Array(Math.floor(samples.length / 2));
  for (let n = 0; n < out.length; n++) {
    let v = 0;
    for (let k = 0; k < taps; k++) { const i = n * 2 + k - mid; if (i >= 0 && i < samples.length) v += samples[i] * h[k]; }
    out[n] = v / sum;
  }
  return { rate: rate / 2, samples: out };
}
const sounds = JSON.parse(fs.readFileSync(path.join(iqra, 'lessons/lesson32/words.json'), 'utf8'));
{
  const take = read(path.join(iqra, 'audio/lesson32', sounds.words[0].audio)), was = level(take);
  const gain = Math.min(10 ** ((target - was.db) / 20), 0.89 / Math.max(was.peak, 1e-6));
  const half = take.rate % 2 === 0 && take.rate >= 44100 ? halve(take) : take;
  write(path.join(out, 'song-sounds.wav'), half.rate, half.samples.map((v) => v * gain));
  const steps = sounds.song.steps.map((x) => x.text.replace(/ـ/g, '')), t = sounds.words[0].timings;
  if (steps.length !== 84 || t.length !== 85) { console.error('the sounds song does not hold 28 letters of three sounds'); process.exit(1); }
  const letters = [];
  for (let k = 0; k < 28; k++) letters.push('أإ'.includes(steps[k * 3][0]) ? 'ء' : steps[k * 3][0]);
  const file = {
    _note: 'The sounds song as the father sang it for the IQRA app (lesson 32, one take): every letter with its fatha, its damma and its kasra. letters: its 28 letters in order. sounds: its 84 sounds as IQRA writes them. times: the second at which each sound begins, then the second the singing ends; they are the IQRA app\'s own, which the recording bears out (a letter\'s first time is where its stretch of sound begins). Written by tools/bring-iqra-letters.js; never edit by hand.',
    letters, sounds: steps, times: t, seconds: Math.round((half.samples.length / half.rate) * 100) / 100,
  };
  fs.writeFileSync(path.join(out, 'song-sounds.timings.json'), JSON.stringify(file) + '\n');
  console.log(`song-sounds.wav  ${file.seconds} s at ${half.rate} Hz  ${(20 * Math.log10(gain)).toFixed(1)} dB, and its ${t.length} times`);
}
console.log(`${made} letter sounds and the two songs brought to public/audio`);
