/* Checks that every لا the site shows in the Mushaf font is drawn as the Madinah Mushaf prints it.

   The site stores Quran text as Quran.com's `text_uthmani` and shows it through mushafText() in
   public/js/app.js. The font (KFGQPC Uthmanic Script HAFS) is made for its maker's own spelling, the
   QPC Hafs text, which Quran.com serves too (`text_qpc_hafs`). The two spell some words differently,
   and where they do the font may draw a lam and an alif side by side instead of crossed: Quran.com
   writes ٱلْـَٔاخَرِينَ and لَـَٔايَةً with a tatweel and a hamza between the lam and the alif, where QPC
   writes ٱلۡأٓخَرِينَ and لَأٓيَةٗ; and the font has a joined kaf-lam-alif of its own that takes كَلَّآ,
   where QPC writes كـَلَّآ, a tatweel after the kaf (the father saw both on 2026-12-19, in 26:62-67).
   Which mark sequences set off the font's own shapes cannot be guessed (كَلَّا is not crossed, كُلَّۢا
   is, كُلًّۢا is not), so this does not guess: it goes through the whole Quran, all 6,236 ayat, and at
   every place a lam meets an alif it compares the letters and marks the site sends to the font,
   from the letter before the lam to the alif and its marks, with QPC's. Where they are the same
   letters and marks, the font draws the same shape. Where they differ (QPC sets the pause marks
   inside the word and has tanween signs of its own, which do not touch the لا), the font itself is
   asked, in Chrome with the local site's copy of it: marks take no width, so the width the lam and
   the alif add to the letter before them is the same for the same shape, and differs for a crossed
   لا, a lam and an alif side by side, or the font's joined kaf-lam-alif. An ayah fails when one of
   its places is drawn differently. So a rule added to mushafText() is proved on the whole Quran,
   and an ayah the site adds later is already covered.

     node tools/check-lam-alif.js [--base http://localhost:5000]
       (the local site running; the two texts are kept in .cache/quran/ after the first run)
*/
const fs = require('fs');
const path = require('path');
const { open } = require('./browser.js');

const BASE = process.argv.includes('--base') ? process.argv[process.argv.indexOf('--base') + 1] : 'http://localhost:5000';

const CACHE = path.join(__dirname, '..', '.cache', 'quran');
const SOURCES = { uthmani: 'https://api.quran.com/api/v4/quran/verses/uthmani', qpc: 'https://api.quran.com/api/v4/quran/verses/qpc_hafs' };

async function text(kind) {
  const file = path.join(CACHE, kind + '.json');
  if (!fs.existsSync(file)) {
    fs.mkdirSync(CACHE, { recursive: true });
    const answer = await fetch(SOURCES[kind]);
    if (!answer.ok) throw new Error(`${SOURCES[kind]}: ${answer.status}`);
    fs.writeFileSync(file, await answer.text());
  }
  const verses = JSON.parse(fs.readFileSync(file, 'utf8')).verses;
  const field = kind === 'uthmani' ? 'text_uthmani' : 'text_qpc_hafs';
  return new Map(verses.map((v) => [v.verse_key, v[field]]));
}

/* mushafText() exactly as the site has it. */
const APP = process.argv.includes('--app') ? process.argv[process.argv.indexOf('--app') + 1] : path.join(__dirname, '..', 'public', 'js', 'app.js');
const app = fs.readFileSync(APP, 'utf8');
const source = app.match(/function mushafText\(text\) \{[\s\S]*?\n\}/);
if (!source) throw new Error('mushafText() not found in public/js/app.js');
const mushafText = new Function(`${source[0]}; return mushafText;`)();

const MARK = /\p{Mn}/u;
const ALIF = new Set(['ا', 'أ', 'إ', 'آ', 'ٱ']);
const TATWEEL = 'ـ';
const name = (s) => [...s].map((c) => c.codePointAt(0).toString(16).padStart(4, '0')).join(' ');

/* Every place a lam meets an alif, as the letters and marks from the letter before the lam to the alif and its marks. */
function places(s) {
  const chars = [...s];
  const found = [];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] !== 'ل') continue;
    let j = i + 1;
    while (j < chars.length && (MARK.test(chars[j]) || chars[j] === TATWEEL)) j++;
    if (!ALIF.has(chars[j])) continue;
    let end = j + 1;
    while (end < chars.length && MARK.test(chars[end])) end++;
    let start = i - 1;
    while (start >= 0 && (MARK.test(chars[start]) || chars[start] === TATWEEL)) start--;
    if (start < 0 || /\s/.test(chars[start])) start = i;
    found.push({ before: plain(chars.slice(start, i).join('')), place: plain(chars.slice(start, end).join('')) });
  }
  return found;
}
const PAUSE = /[ۖ-ۜ]/gu;
/* Left out of a place before it is compared, as they do not touch the lam-alif (seen in the browser, 2026-12-19):
   the pause marks, which Quran.com sets after a space; the line QPC draws over the word of a sajdah (U+06E4,
   27:25); and the tatweel Quran.com sets under a small alif (U+0640 before U+0670: نَكَـٰلًا), where QPC has none. */
const plain = (s) => s.replace(PAUSE, '').replace(/ۤ/g, '').replace(/ـ(?=ٰ)/g, '');

(async () => {
  const uthmani = await text('uthmani');
  const qpc = await text('qpc');
  let count = 0;
  const pairs = new Map();
  const broken = [];
  for (const [key, u] of uthmani) {
    const shown = places(mushafText(u));
    const mushaf = places(qpc.get(key));
    count += mushaf.length;
    if (shown.length !== mushaf.length) { broken.push(`${key}: ${shown.length} lam-alifs shown, ${mushaf.length} in the Mushaf`); continue; }
    shown.forEach((s, i) => {
      if (s.place === mushaf[i].place) return;
      const id = `${s.place}|${mushaf[i].place}`;
      if (!pairs.has(id)) pairs.set(id, { shown: s, mushaf: mushaf[i], keys: [] });
      pairs.get(id).keys.push(key);
    });
  }
  console.log(`${uthmani.size} ayat, ${count} places where a lam meets an alif; ${pairs.size} kinds of place spelled differently from QPC, asked of the font`);

  /* The width the lam and the alif add to the letter before them; a joiner keeps that letter in its joined form when measured alone. */
  const page = await open(`${BASE}/credits.html`);
  const list = [...pairs.values()].map((p) => [p.shown.before, p.shown.place, p.mushaf.before, p.mushaf.place]);
  const widths = await page.eval(`(async () => {
    const style = document.createElement('style');
    style.textContent = '@font-face{font-family:"Check Hafs";src:url(/fonts/UthmanicHafs1-Ver09.otf) format("opentype")}';
    document.head.append(style);
    await document.fonts.load('100px "Check Hafs"');
    const c = document.createElement('canvas').getContext('2d');
    c.font = '100px "Check Hafs"';
    const w = (s) => c.measureText(s).width;
    const add = (before, place) => w(place) - (before ? w(before + '\\u200d') : 0);
    return ${JSON.stringify(list)}.map(([b1, p1, b2, p2]) => [add(b1, p1), add(b2, p2)]);
  })()`);
  await page.close();
  [...pairs.values()].forEach((p, i) => {
    const [a, b] = widths[i];
    if (Math.abs(a - b) > 0.5) broken.push(`${p.shown.place} (site, ${a.toFixed(1)}) is drawn unlike ${p.mushaf.place} (QPC, ${b.toFixed(1)}): ${p.keys.length}x, e.g. ${p.keys.slice(0, 4).join(' ')}\n  ${name(p.shown.place)}  ->  ${name(p.mushaf.place)}`);
  });
  for (const b of broken) console.log(b);
  console.log(broken.length ? `FAIL: ${broken.length} kinds of lam-alif drawn unlike the Mushaf` : 'OK: every lam-alif of the Quran is drawn as in the Mushaf');
  process.exit(broken.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
