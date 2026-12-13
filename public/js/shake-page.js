/* الْحُرُوفُ تَتَصَافَحُ: the page. A map with the ladder, three games and the
   twelve families of letters.

   A family (the lesson): its words, each played on the stage by handshakes
   (shake.js), then its picture card and its recording.

   The games (the father, 2026-12-10), on the words the app has a picture
   and a recording for:
   - رَكِّبِ الْكَلِمَةَ, build the word, two steps a word. His turn: the first
     letter stands and each next one waits on a shelf until he drags or taps
     it, then shakes hands. Then the letters scatter to the shelf, each back
     in its shape alone and in plain ink, and he brings them on in reading
     order; one out of turn goes back with the soft buzzer.
   - أَيُّ حَرْفٍ هَذَا؟, who is this: a word in pale ink with one letter lit in
     its joined shape, and three letters alone that look alike. He taps the
     one it is (each says its name) and the word plays its handshakes as
     the proof.
   - أَيْنَ الْحَرْفُ؟, find the letter: a letter alone, its name said, and up to
     three words with it at the start, in the middle and at the end. He
     taps it in each; a found letter lights, a whole word is said.

   The ladder (the father, 2026-12-11), سُلَّمُ الْحُرُوفِ: the same four things as
   one climb he does not have to choose in. A rung is a small group of
   letters (SHAKE_TRACK in shake-words.js), played in his order: watch, which
   letter is this, where is the letter, build the word; from the second
   rung its games also take letters of the rungs below. One button carries
   on from where he stopped. What he hears climbs with him, in his words:
   a soft click for a letter, the chime for a round, أحسنت for a step,
   مَا شَاءَ اللَّهُ for a rung, اللَّهُ أَكْبَرُ at the end of a stretch of the climb
   (the recording `takbeer`, and `allahu-akbar` until that is made).

   Sounds (his word, 2026-12-11): a soft short note when a letter joins or
   the right letter is brought on; the chime when the right letter is
   chosen in who is this, when a card is whole in find the letter and when
   a word is whole in build the word; every word is said when it is whole.
   The site's `sound` is a plain global, not window.sound: the first
   version asked for window.sound and so played nothing at all.

   Nothing moves on by itself: the green arrow breathes when a round is
   done. Where he stopped is kept in localStorage under `shake` as
   {v: 1, build, who, find, seen, track: {did, level, at}} (did: the rungs
   finished; level and at: the rung and the round he stands at).

   What was decided about each handshake comes from shapes/rigs.json
   (tools/make-letter-rigs.js). A word the file does not hold is worked out
   here by shake-derive.js, loaded only then; ?live in the address works
   every word out here, to try a change before the tool is run.
   shake.html?game=build&at=12 opens a game at a round, and
   shake.html?game=track&at=3 the ladder at a rung (for a review).

   window.shakeGame: open(family), game(kind, i), climb(level, at), show(i),
   stage, lists, levels; for tools/test-shake.js, fast (nothing waits for a
   recording or a pause), finished, checks (what the stage measured in each
   play of the round), spots() (where the letters of find the letter are),
   cut() (its words that do not fit their cards) and praised. */
'use strict';
(() => {
  const ink = window.shakeInk, families = SHAKE_FAMILIES, COLORS = window.shake.COLORS;
  const $ = (id) => document.getElementById(id);
  const live = new URLSearchParams(location.search).has('live');
  const SHELF = { line: 0.56, size: 0.23, shelf: 0.9 };       // the stage of a game with a shelf: the line higher, the letters smaller
  const INK = '#4A3424', PALE = '#C9BBA6';
  let stage = null, rigs = {}, mode = 'lesson', fam = 0, level = 0, run = [], at = 0, playing = 0, deriveLoaded = null, spots = [], cards = [];
  /* What to do, in words: shown at the top of each game and said once as the game begins; a tap on it says it
     again (the father, 2026-12-12: the game "has no instruction at all", and marks alone "are not universally
     understood"). The two new lines are drafts, with a card each on the Record page. */
  const LINES = {
    build: { text: 'رَكِّبِ الْكَلِمَةَ', clip: 'build-word' },
    who: { text: 'أَيُّ حَرْفٍ هَذَا؟', clip: 'shake-who' },
    find: { text: 'اِلْمَسْ هَذَا الْحَرْفَ فِي كُلِّ كَلِمَةٍ', clip: 'shake-find' },
  };
  const told = new Set();                 // the lines already said in this run of rounds
  const tell = (kind) => { if (told.has(kind)) return Promise.resolve(); told.add(kind); return say(LINES[kind].clip); };
  let saved = { v: 1, build: 0, who: 0, find: 0, seen: [], track: { did: [], level: 0, at: 0 } };
  try { const s = JSON.parse(localStorage.getItem('shake')); if (s && s.v === 1) saved = Object.assign(saved, s); } catch (e) { /* a first visit */ }
  if (!saved.track || !Array.isArray(saved.track.did)) saved.track = { did: [], level: 0, at: 0 };      // did: the rungs he has finished
  const seen = new Set(Array.isArray(saved.seen) ? saved.seen : []);      // the families' words he has watched to the end
  const keep = () => { try { saved.seen = [...seen]; localStorage.setItem('shake', JSON.stringify(saved)); } catch (e) { /* private mode */ } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- sound ---------- */

  const fast = () => window.shakeGame.fast;
  const pause = (ms) => (fast() ? Promise.resolve() : new Promise((done) => setTimeout(done, ms)));
  const say = (clip) => (clip && !fast() ? sound.play(clip).catch(() => {}) : Promise.resolve());
  const chime = () => { if (!fast()) sound.chime(); };
  const soft = () => { if (!fast()) sound.tone(1047, 0, 0.16, 0.055); };      // a letter joins: softer and shorter than the chime
  const buzz = () => { if (!fast()) sound.wrong(); };
  const hush = () => sound.stop();
  const ahead = (clips) => { if (!fast()) sound.preload(clips.filter(Boolean)); };      // fetched and decoded before they are wanted
  const nameOf = (letter) => (SHAKE_NAMES[letter] ? `name-${SHAKE_NAMES[letter]}` : null);
  const picture = (w) => { if (w.pic) $('pic').src = w.pic; };
  const card = (w) => { if (w.pic) $('card').classList.add('on'); };

  const scene = (w) => ({ word: w.word, order: w.order || ink.units(w.word).map((_, i) => i), then: w.then, final: w.final });
  const inOrder = (w) => ({ word: w.word, order: ink.units(w.word).map((_, i) => i), then: [], final: null });
  const key = (sc) => `${sc.word}|${sc.order.join('')}|${(sc.then || []).join('')}`;
  /* which shape a letter has in a word: 0 alone, 1 at the start, 2 in the middle, 3 at the end of joined letters */
  const shapeOf = (us, k) => { const r = k > 0 && ink.joins(us[k - 1], us[k]), l = k < us.length - 1 && ink.joins(us[k], us[k + 1]); return r ? (l ? 2 : 3) : (l ? 1 : 0); };

  /* ---------- the games' rounds ---------- */

  /* the words the app has a picture and a recording for, and of the new words (drafts, with neither yet) the one
     the father took as his example */
  const ASKED = ['سَهْم'];
  const BUILD = [];
  for (const f of families) for (const w of f.words) if ((!w.draft || ASKED.includes(w.word)) && !w.then.length && ink.units(w.word).length <= 5 && !BUILD.some((b) => b.word === w.word)) BUILD.push(w);
  BUILD.sort((a, b) => ink.units(a.word).length - ink.units(b.word).length);      // the short words first, each length in the families' order
  const BANK = BUILD.filter((w) => !w.draft).map((w) => ({ w, us: ink.units(w.word) }));
  /* a question of who is this: the letter at place i of a word, among two letters that look like it */
  const asks = (w, i, n) => {
    const letter = ink.units(w.word)[i].base, others = [...SHAKE_LOOK[letter]], choices = [others[n % others.length], others[(n + 1) % others.length]];
    choices.splice(n % 3, 0, letter);
    return { w, i, letter, choices };
  };
  const WHO = [];
  {
    const used = new Set();
    for (const { w, us } of BANK) {
      let i = -1;
      for (const want of [2, 1, 3]) { for (let k = 0; k < us.length && i < 0; k++) if (shapeOf(us, k) === want && SHAKE_LOOK[us[k].base] && !used.has(us[k].base + want)) i = k; if (i >= 0) break; }
      if (i < 0) continue;
      used.add(us[i].base + shapeOf(us, i));
      WHO.push(asks(w, i, WHO.length));
    }
  }
  const FIND = [];
  if (typeof PATH_STAGES !== 'undefined') {
    const pool = [];
    for (const st of PATH_STAGES) for (const [clip, word] of st.words) { const us = ink.units(word); if (us.length <= 5 && !pool.some((p) => p.word === word)) pool.push({ word, clip, us, pic: `images/${pathPicture(clip)}.webp` }); }
    /* and the lessons' own words, once one has a picture and a recording (a new word that is accepted joins by itself) */
    for (const f of families) for (const w of f.words) { const us = ink.units(w.word); if (!w.draft && w.pic && w.clip && !w.then.length && us.length <= 5 && !pool.some((p) => p.word === w.word)) pool.push({ word: w.word, clip: w.clip, us, pic: w.pic }); }
    pool.sort((p, q) => p.us.length - q.us.length);
    for (const letter of Object.keys(SHAKE_NAMES)) {
      const words = [];
      for (const want of [1, 2, 3, 0]) {
        const w = pool.find((p) => !words.includes(p) && p.us.some((u, k) => u.base === letter && shapeOf(p.us, k) === want));
        if (w && words.length < 3) words.push(w);
      }
      for (const p of pool) if (words.length < 3 && !words.includes(p) && p.us.some((u) => u.base === letter)) words.push(p);
      if (words.length) FIND.push({ letter, words });
    }
  }
  const lists = { build: BUILD, who: WHO, find: FIND };

  /* ---------- the ladder's rungs ---------- */

  /* Each rung: its letters, then what is played on it, in the father's order. Its words are picked here, the same
     way every time: the family's words that show its letters in the most shapes (watch); a question for each of
     its letters in each joined shape the words give (which letter is this); each letter's own round (where is the
     letter); the words that hold its letters and the fewest letters not met yet (build the word). From the second
     rung the three games also take a letter or a word of the rungs below, so the letters mix as he climbs. */
  const STEPS = ['watch', 'who', 'find', 'build'];
  const LEVELS = [];
  {
    const met = new Set(), past = [], turn = { who: 0, find: 0, build: 0 };
    SHAKE_TRACK.forEach((def, n) => {
      const letters = [...def.letters], f = families.findIndex((x) => x.id === def.family), has = (us) => us.some((u) => letters.includes(u.base));
      const pairs = (us) => us.map((u, k) => (letters.includes(u.base) && shapeOf(us, k) ? u.base + shapeOf(us, k) : null)).filter(Boolean);
      /* watch: up to three of the family's words: those that add joined shapes of the rung's letters not shown
         yet, then the family's next ones */
      const watch = [], shown = new Set(), own = families[f].words.filter((w) => (!w.draft || w.then.length) && has(ink.units(w.word)));
      while (watch.length < 3) {
        let best = null, gain = 0;
        for (const w of own) { if (watch.includes(w)) continue; const g = pairs(ink.units(w.word)).filter((p) => !shown.has(p)).length; if (g > gain) { gain = g; best = w; } }
        if (!best) best = own.find((w) => !watch.includes(w));
        if (!best) break;
        watch.push(best); pairs(ink.units(best.word)).forEach((p) => shown.add(p));
      }
      watch.sort((a, b) => own.indexOf(a) - own.indexOf(b));
      /* which letter is this: each letter in turn, a middle, a start, an end, up to four questions */
      const who = [], taken = new Set();
      for (const want of [2, 1, 3]) for (const letter of letters) {
        if (who.length >= 4 || !SHAKE_LOOK[letter]) continue;
        const hit = BANK.find(({ w, us }) => !taken.has(w.word) && us.some((u, k) => u.base === letter && shapeOf(us, k) === want)) || BANK.find(({ us }) => us.some((u, k) => u.base === letter && shapeOf(us, k) === want));
        if (!hit) continue;
        taken.add(hit.w.word);
        who.push(asks(hit.w, hit.us.findIndex((u, k) => u.base === letter && shapeOf(hit.us, k) === want), n + who.length));
      }
      const find = letters.map((letter) => FIND.find((r) => r.letter === letter)).filter(Boolean);
      /* build the word: two words with the rung's letters: the ones he has just watched first, then those with
         the fewest letters not met yet */
      letters.forEach((l) => met.add(l));
      const build = BANK.filter(({ us }) => has(us)).map((b, k) => ({ b, k, fresh: watch.includes(b.w) ? 0 : 1, strange: b.us.filter((u) => !met.has(u.base)).length }))
        .sort((p, q) => p.fresh - q.fresh || p.strange - q.strange || p.b.us.length - q.b.us.length || p.k - q.k).slice(0, 2).map((x) => x.b.w);
      /* the rungs below, mixed in: something of the rung just below (`near`), and from the fourth rung something of
         those further down, each taken in its turn (`far`) */
      const near = (kind) => (n && past[n - 1][kind].length ? past[n - 1][kind][past[n - 1][kind].length - 1] : null);
      const far = (kind) => { const all = past.slice(0, Math.max(0, n - 1)).flatMap((r) => r[kind]); return all.length ? all[turn[kind]++ % all.length] : null; };
      const mixWho = [near('who'), n > 2 ? far('who') : null].filter(Boolean);
      const mixFind = [n % 2 ? near('find') : far('find') || near('find')].filter((r) => r && !find.includes(r));
      const mixBuild = [n % 2 ? near('build') : far('build') || near('build')].filter((w) => w && !build.includes(w));
      const items = [
        ...watch.map((w) => ({ kind: 'lesson', step: 0, f, w })),
        ...[...who, ...mixWho].map((r) => ({ kind: 'who', step: 1, r })),
        ...[...find, ...mixFind].map((r) => ({ kind: 'find', step: 2, r })),
        ...build.map((w) => ({ kind: 'build', step: 3, w })),
        ...mixBuild.map((w) => ({ kind: 'build', step: 3, w, quick: true })),          // a word of a rung below: the scattered step alone
      ];
      past.push({ who, find, build });
      LEVELS.push({ n, def, letters, show: def.show || def.letters, word: Boolean(def.word), landing: Boolean(def.landing), items });
    });
  }

  function needDerive() {
    if (!deriveLoaded) deriveLoaded = new Promise((done, fail) => {
      const el = document.createElement('script');
      el.src = 'js/shake-derive.js';
      el.onload = () => { const sp = document.createElement('script'); sp.src = 'js/shake-special.js'; sp.onload = done; sp.onerror = done; document.body.append(sp); };
      el.onerror = fail;
      document.body.append(el);
    });
    return deriveLoaded;
  }
  async function rigOf(sc) {
    const k = key(sc);
    if (!live && rigs[k]) return rigs[k];
    await needDerive();
    window.shakeGame.derived++;
    return (rigs[k] = window.shakeDerive.derive(sc));
  }
  const need = () => { if (!stage) stage = window.shake.create($('stage'), { rig: (sc) => rigs[key(sc)], chime: soft, pick: soft, wrong: buzz }); };

  /* ---------- the map ---------- */

  const holds = (ch) => 'بتثجحخسشصضطظعغفقكلمنهي'.includes(ch);
  const joined = (word, lit) => [...word].map((ch, n, all) => {
    const span = document.createElement('span');
    span.textContent = (n > 0 && holds(all[n - 1]) ? ink.ZWJ : '') + ch + (n < all.length - 1 && holds(ch) ? ink.ZWJ : '');
    span.style.color = lit === undefined ? COLORS[n % COLORS.length] : (n === lit ? COLORS[1] : PALE);
    return span;
  });
  const apart = (text) => [...text].map((ch, n) => { const s = document.createElement('span'); s.textContent = ch; s.style.color = COLORS[n % COLORS.length]; return s; });
  /* the ladder's own picture: letters in the shapes they take, one to a rung, and a star at the top */
  const LADDER = `<svg viewBox="0 0 240 240" aria-hidden="true"><rect width="240" height="240" fill="#F4E7D0"/>
    <g stroke="#C99B66" stroke-linecap="round" fill="none"><path d="M70 232L96 30M170 232L144 30" stroke-width="9"/>
    <path d="M75 196H165M80 156H160M85 116H155M90 76H150" stroke-width="7"/></g>
    <path d="M120 6l5.6 11.6 12.8 1.7-9.4 8.8 2.4 12.7L120 34.6l-11.4 6.2 2.4-12.7-9.4-8.8 12.8-1.7z" fill="#E0A63A"/>
    <g font-family="'Noto Naskh Arabic',serif" font-weight="700" text-anchor="middle" font-size="30">
    <text x="120" y="226" fill="#1c6dd0">ب</text><text x="120" y="184" fill="#e8590c">جـ</text><text x="120" y="146" fill="#2f9e44">ـسـ</text>
    <text x="120" y="106" fill="#9c36b5">ـعـ</text><text x="120" y="66" fill="#d6336c">ـه</text></g></svg>`;
  function map() {
    const door = $('track-door');
    door.innerHTML = `<span class="art">${LADDER}</span><span class="side"><span class="name">سُلَّمُ الْحُرُوفِ</span><span class="bar"><i style="width:${Math.round(100 * clamp(saved.track.did.length, 0, LEVELS.length) / LEVELS.length)}%"></i></span></span>`;
    door.onclick = () => home();

    const games = $('games');
    games.innerHTML = '';
    const tile = (kind, title, art) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'shake-game';
      const a = document.createElement('span'); a.className = 'art ' + kind; a.append(...art);
      const t = document.createElement('span'); t.className = 'name'; t.textContent = title;
      const bar = document.createElement('span'); bar.className = 'bar';
      const fill = document.createElement('i'); fill.style.width = `${Math.round(100 * clamp(saved[kind], 0, lists[kind].length) / Math.max(1, lists[kind].length))}%`; bar.append(fill);
      b.append(a, t, bar);
      b.onclick = () => game(kind);
      games.append(b);
    };
    const ear = document.createElement('span'); ear.className = 'ear'; ear.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const big = document.createElement('span'); big.textContent = 'ع'; big.style.color = COLORS[2];
    tile('build', 'رَكِّبِ الْكَلِمَةَ', apart('سهم'));
    tile('who', 'أَيُّ حَرْفٍ هَذَا؟', joined('سهم', 1));
    tile('find', 'أَيْنَ الْحَرْفُ؟', [ear, big]);

    const el = $('map');
    el.innerHTML = '';
    families.forEach((f, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'shake-family' + (i === 0 ? ' word' : '');
      const letters = document.createElement('span');
      letters.className = 'letters';
      /* each letter in its color; the first card shows a whole word, its letters joined */
      letters.append(...(i === 0 ? joined(f.show) : apart(f.show)));
      const count = document.createElement('span');
      count.className = 'count';
      f.words.forEach((w) => { const d = document.createElement('i'); if (seen.has(f.id + w.word)) d.className = 'seen'; count.append(d); });
      b.append(letters, count);
      b.onclick = () => open(i);
      el.append(b);
    });
  }

  /* ---------- the ladder's own page ---------- */

  const PIPS = ['<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
    '<path d="M8.5 9a3.5 3.5 0 1 1 5.4 3c-1.2.8-1.9 1.5-1.9 3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="19" r="1.7" fill="currentColor"/>',
    '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
    '<rect x="3" y="12" width="8" height="8" rx="1.6" fill="currentColor"/><rect x="13" y="12" width="8" height="8" rx="1.6" fill="currentColor"/><rect x="8" y="3" width="8" height="8" rx="1.6" fill="currentColor"/>'];
  const pip = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${PIPS[k]}</svg>`;
  const stepOf = (lv, i) => (i >= lv.items.length ? STEPS.length : lv.items[i].step);
  /* where he stands: the rung he is on (all of them done: the last), and how far along it */
  const standing = () => { const n = clamp(saved.track.level, 0, LEVELS.length - 1); return { n, at: clamp(saved.track.at, 0, LEVELS[n].items.length - 1) }; };
  function home(risen) {
    playing++;
    if (stage) stage.stop();
    hush();
    praise(null);
    mode = 'track';
    view('view-track');
    const here = standing(), all = saved.track.did.length >= LEVELS.length, el = $('ladder');
    el.innerHTML = '';
    LEVELS.forEach((lv) => {
      const b = document.createElement('button'), done = saved.track.did.includes(lv.n), now = lv.n === here.n && !all;
      b.type = 'button';
      b.className = 'rung' + (done ? ' done' : '') + (now ? ' now' : '') + (lv.landing ? ' landing' : '') + (risen && now ? ' risen' : '');
      const letters = document.createElement('span'); letters.className = 'letters'; letters.append(...(lv.word ? joined(lv.show) : apart(lv.show)));
      const pips = document.createElement('span'); pips.className = 'pips';
      const reached = done && !now ? STEPS.length : now ? stepOf(lv, here.at) : 0;
      pips.innerHTML = STEPS.map((_, k) => `<i class="${k < reached ? 'on' : ''}">${pip(k)}</i>`).join('');
      const num = document.createElement('span'); num.className = 'num'; num.textContent = (lv.n + 1).toLocaleString('ar-EG');
      b.append(num, letters, pips);
      if (now) { const m = document.createElement('span'); m.className = 'marker'; m.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.6 5.9 20.9l1.2-6.9-5-4.8 6.9-.9z" fill="currentColor"/></svg>'; b.append(m); }
      if (lv.landing) { const flag = document.createElement('span'); flag.className = 'flag'; flag.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 4h12l-3.2 4L18 12H6z" fill="currentColor"/></svg>'; b.append(flag); }
      b.onclick = () => climb(lv.n, now ? here.at : 0);
      el.append(b);
    });
    const summit = document.createElement('span');
    summit.className = 'summit';
    summit.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.6 5.9 20.9l1.2-6.9-5-4.8 6.9-.9z" fill="currentColor"/></svg>';
    el.append(summit);
    el.classList.toggle('reached', all);
    const cur = el.querySelector('.rung.now') || summit;
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
    $('go').classList.add('ready');
    $('go').onclick = () => (all ? climb(0, 0) : climb(here.n, here.at));      // from the top, the climb begins again
  }
  function climb(n, from) {
    mode = 'track'; level = clamp(n, 0, LEVELS.length - 1); run = LEVELS[level].items; told.clear();
    need();
    show(from || 0);
  }
  /* What he hears and sees for what he has done, climbing in his order: أحسنت for a step, مَا شَاءَ اللَّهُ for a rung,
     اللَّهُ أَكْبَرُ at a landing and at the top. The words on the screen are the recording's. */
  const PRAISE = {
    step: { text: 'أحسنت', clip: 'well-done', stars: 3 },
    rung: { text: 'مَا شَاءَ اللَّهُ', clip: 'mashaallah', stars: 7 },
    landing: { text: 'اللَّهُ أَكْبَرُ', clip: ['takbeer', 'allahu-akbar'], stars: 13 },
  };
  function praise(kind) {
    const el = $('praise');
    el.hidden = !kind;
    el.className = 'shake-praise' + (kind ? ' ' + kind : '');
    if (!kind) return Promise.resolve();
    const p = PRAISE[kind];
    window.shakeGame.praised = kind;
    $('praise-words').textContent = p.text;
    $('praise-stars').innerHTML = Array.from({ length: p.stars }, (_, k) => `<i style="--a:${Math.round(k * 360 / p.stars + (kind === 'step' ? -90 : 0))}deg;--d:${(k % 5) * 0.07}s;--c:${['#E0A63A', '#e8590c', '#1c6dd0', '#2f9e44', '#d6336c'][k % 5]}"></i>`).join('');
    return say(p.clip);
  }

  /* ---------- the views ---------- */

  function view(name, item) {
    for (const id of ['view-map', 'view-play', 'view-find', 'view-track']) $(id).hidden = id !== name;
    const kind = item ? item.kind : 'lesson';
    $('view-play').className = 'view shake-play ' + kind;
    $('words').hidden = mode !== 'lesson' || name !== 'view-play';
    $('choices').hidden = kind !== 'who';
    $('line').hidden = !(kind === 'build' || kind === 'who');
    if (LINES[kind]) (kind === 'find' ? $('find-line') : $('line')).querySelector('span').textContent = LINES[kind].text;
  }
  function open(i) {
    mode = 'lesson'; fam = i;
    run = families[i].words.map((w) => ({ kind: 'lesson', f: i, w }));
    need();
    show(0);
  }
  function game(kind, i) {
    if (kind === 'track') { if (i === undefined) home(); else climb(i, 0); return; }
    mode = kind; told.clear();
    run = kind === 'build' ? BUILD.map((w) => ({ kind, w })) : lists[kind].map((r) => ({ kind, r }));
    if (kind !== 'find') need();
    show(i === undefined ? saved[kind] : i);
  }
  function close() {
    if (mode === 'track' && $('view-track').hidden) { home(); return; }      // out of a rung: back to the ladder
    playing++;
    if (stage) stage.stop();
    hush();
    praise(null);
    $('card').classList.remove('on');
    mode = 'lesson';
    view('view-map');
    map();
  }
  /* a rung is finished: it is counted, and he stands at the foot of the next (the first not yet done, from the top) */
  function climbed() {
    if (!saved.track.did.includes(level)) saved.track.did.push(level);
    let next = level + 1;
    if (next >= LEVELS.length) next = LEVELS.findIndex((lv) => !saved.track.did.includes(lv.n));
    saved.track.level = next < 0 ? LEVELS.length - 1 : next; saved.track.at = 0;
    keep();
  }
  const note = () => { if (stage) window.shakeGame.checks.push({ error: stage.error, jumps: stage.jumps.map((j) => j.ofEmSquare), joints: stage.joints.slice() }); };
  const arrow = () => $(run[at] && run[at].kind === 'find' ? 'find-next' : 'next');
  /* a round is finished: the way on breathes; on the ladder, the praise he has earned comes first */
  async function done(token) {
    window.shakeGame.finished = true;
    if (mode in lists) { saved[mode] = Math.max(saved[mode], Math.min(at + 1, run.length)); keep(); }
    if (mode !== 'track') { if (at < run.length - 1) arrow().classList.add('ready'); return; }
    const lv = LEVELS[level], last = at === run.length - 1, stepEnds = last || run[at + 1].step !== run[at].step;
    if (last) climbed();
    /* praise is for what he did: a step he only watched earns none (the father, 2026-12-12: "should not appear in
       sections where no effort was made such as watching the letters join each other") */
    if (stepEnds && run[at].kind !== 'lesson') {
      await pause(650);
      if (token !== playing) return;
      await praise(last ? (lv.landing ? 'landing' : 'rung') : 'step');
      if (token !== playing) return;
    }
    arrow().classList.add('ready');
  }
  function show(i) {
    at = clamp(i, 0, run.length - 1);
    const item = run[at];
    view(item.kind === 'find' ? 'view-find' : 'view-play', item);
    if (item.kind !== 'find') stage.resize();
    for (const id of ['next', 'find-next']) $(id).classList.remove('ready');
    $('prev').disabled = $('find-prev').disabled = at === 0;
    $('card').classList.remove('on');
    $('choices').innerHTML = '';
    praise(null);
    hush();
    if (stage) stage.stop();
    const token = ++playing;
    window.shakeGame.finished = false; window.shakeGame.checks = []; window.shakeGame.praised = null;
    if (mode === 'track') { saved.track.level = level; saved.track.at = at; keep(); }
    ({ lesson, build, who, find })[item.kind](item, token).catch((e) => console.error(e));
  }
  /* the way on: the next round; past a rung's last round, the ladder, where he is seen to have gone up */
  function onward(step) {
    if (step > 0 && at >= run.length - 1) {
      if (mode !== 'track') { close(); return; }
      climbed();
      home(true);
      return;
    }
    show(at + step);
  }

  /* ---------- a family's word, watched ---------- */

  function chips() {
    const el = $('words');
    el.innerHTML = '';
    if (mode !== 'lesson') return;
    families[fam].words.forEach((w, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'shake-word' + (i === at ? ' on' : '') + (seen.has(families[fam].id + w.word) ? ' seen' : '') + (w.draft ? ' draft' : '');
      b.textContent = w.final ? `${w.word} · ${w.final}` : w.word;
      b.onclick = () => show(i);
      el.append(b);
    });
  }
  async function lesson(item, token) {
    const f = families[item.f], w = item.w, sc = scene(w);
    chips();
    picture(w);
    ahead([w.clip]);
    await rigOf(sc);
    if (token !== playing) return;
    const played = await stage.play(sc);
    note();
    if (!played || token !== playing) return;
    seen.add(f.id + w.word); keep();
    card(w);
    await say(w.clip);
    if (token !== playing) return;
    chips();
    done(token);
  }

  /* ---------- build the word ---------- */

  async function build(item, token) {
    const w = item.w, sc = inOrder(w);
    picture(w);
    ahead([w.clip, LINES.build.clip, 'well-done']);
    await rigOf(sc);
    if (token !== playing) return;
    tell('build');
    if (!item.quick) {
      /* his turn: each next letter waits for his finger */
      const turned = await stage.play(sc, Object.assign({ mode: 'turn', speed: 1.15, quiet: true }, SHELF));
      note();
      if (!turned || token !== playing) return;
      card(w);
      await say(w.clip);
      if (token !== playing) return;
      await pause(700);
      if (token !== playing) return;
    } else card(w);
    /* then the letters scatter, each back in its shape alone, and he brings them on in order */
    const built = await stage.play(sc, Object.assign({ mode: 'build', scatter: true, speed: 1.3, quiet: true }, SHELF));
    note();
    if (!built || token !== playing) return;
    chime();
    await pause(550);
    if (token !== playing) return;
    await say(w.clip);
    if (token !== playing) return;
    done(token);
  }

  /* ---------- who is this? ---------- */

  async function who(item, token) {
    const r = item.r, sc = inOrder(r.w), box = $('choices');
    picture(r.w);
    ahead([r.w.clip, LINES.who.clip, ...r.choices.map(nameOf)]);
    await rigOf(sc);
    if (token !== playing) return;
    stage.show(sc, { lit: r.i });
    tell('who');
    box.innerHTML = '';
    let answered = false;
    r.choices.forEach((letter) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'shake-choice'; b.textContent = letter;
      b.onclick = async () => {
        if (answered || token !== playing || b.disabled) return;
        if (letter !== r.letter) {
          b.disabled = true; b.classList.add('no');
          buzz();
          say(nameOf(letter));
          return;
        }
        answered = true;
        b.classList.add('yes');
        chime();
        await pause(550);
        await say(nameOf(letter));
        if (token !== playing) return;
        /* the proof: the word built by its handshakes */
        const proved = await stage.play(sc, { speed: 1.3 });
        note();
        if (!proved || token !== playing) return;
        card(r.w);
        await say(r.w.clip);
        if (token !== playing) return;
        done(token);
      };
      box.append(b);
    });
  }

  /* ---------- find the letter ---------- */

  /* A word drawn to fit its card, whatever its letters: read at a first size, measured, and read again smaller
     if its ink (marks and all) would not lie inside the card with room to spare. (ثَلَّاجَة and ثُعْبَان were cut off
     when the size was guessed from the number of letters: the father, 2026-12-11.) */
  function fitted(w, cw, ch) {
    const n = w.us.length;
    let px = Math.floor(Math.min(cw / (n * 0.8 + 0.6), ch / 2.1)), out = null;
    for (let tries = 0; tries < 4; tries++) {
      const A = ink.analyser(px, n), letters = ink.split(A, w.us, true).letters;
      A.forget();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const L of letters) { x0 = Math.min(x0, L.x0); x1 = Math.max(x1, L.x0 + L.w); y0 = Math.min(y0, L.y0); y1 = Math.max(y1, L.y0 + L.h); }
      out = { px, letters, x0, x1, y0, y1 };
      const k = Math.min(cw * 0.9 / (x1 - x0), ch * 0.88 / (y1 - y0));
      if (k >= 1) break;
      px = Math.max(12, Math.floor(px * k * 0.97));
    }
    return out;
  }
  async function find(item, token) {
    const r = item.r, color = COLORS[Math.max(0, FIND.indexOf(r)) % COLORS.length];
    const head = $('find-letter'), row = $('find-words');
    head.textContent = r.letter; head.style.color = color;
    head.onclick = () => say(nameOf(r.letter));
    row.innerHTML = '';
    ahead([nameOf(r.letter), LINES.find.clip, ...r.words.map((w) => w.clip)]);
    let left = r.words.length;
    spots = []; cards = [];
    const made = r.words.map((w) => {
      const el = document.createElement('div'); el.className = 'find-card';
      const img = document.createElement('img'); img.src = w.pic; img.alt = '';
      const canvas = document.createElement('canvas');
      el.append(img, canvas);
      row.append(el);
      return { w, el, canvas };
    });
    await pause(30);                                   // the cards are laid out before their words are drawn
    if (token !== playing) return;
    for (const c of made) {
      const { w, canvas, el } = c, box = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.width = Math.max(40, Math.round(box.width * dpr)), ch = canvas.height = Math.max(40, Math.round(box.height * dpr));
      const { px, letters, x0, x1, y0, y1 } = fitted(w, cw, ch), g = canvas.getContext('2d');
      const ox = Math.round((cw - (x1 - x0)) / 2 - x0), oy = Math.round((ch - (y1 - y0)) / 2 - y0);
      /* the word lies whole inside its canvas, and the canvas whole inside its card, clear of the picture */
      const outer = el.getBoundingClientRect(), pic = el.querySelector('img').getBoundingClientRect();
      const clear = box.left >= outer.left - 1 && box.right <= outer.right + 1 && box.top >= outer.top - 1 && box.bottom <= outer.bottom + 1 && (box.right <= pic.left + 1 || box.left >= pic.right - 1 || box.bottom <= pic.top + 1 || box.top >= pic.bottom - 1);
      cards.push({ word: w.word, fits: clear && ox + x0 >= 0 && ox + x1 <= cw && oy + y0 >= 0 && oy + y1 <= ch, px });
      const found = letters.map(() => false), shook = letters.map(() => 0);
      const draw = () => {
        g.clearRect(0, 0, cw, ch);
        const now = performance.now();
        let moving = false;
        letters.forEach((L, k) => {
          const t = now - shook[k], wob = t < 400 ? Math.sin(t / 32) * px * 0.05 * (1 - t / 400) : 0;
          if (t < 400) moving = true;
          g.drawImage(ink.sprite(L, found[k] ? color : INK), ox + L.x0 + Math.round(wob), oy + L.y0);
        });
        if (moving) requestAnimationFrame(draw);
      };
      draw();
      /* a point of ink inside each letter, on the screen */
      letters.forEach((L, k) => {
        let sx = 0, sy = 0, n = 0;
        for (let y = 0; y < L.h; y += 2) for (let x = 0; x < L.w; x += 2) if (L.a[y * L.w + x] > 200) { sx += x; sy += y; n++; }
        let best = [0, 0], least = 1e9;
        for (let y = 0; y < L.h; y += 2) for (let x = 0; x < L.w; x += 2) if (L.a[y * L.w + x] > 200) { const d = Math.hypot(x - sx / n, y - sy / n); if (d < least) { least = d; best = [x, y]; } }
        spots.push({ word: w.word, letter: w.us[k].base, want: w.us[k].base === r.letter, x: box.left + (ox + L.x0 + best[0]) * box.width / cw, y: box.top + (oy + L.y0 + best[1]) * box.height / ch, found: () => found[k] });
      });
      canvas.onpointerdown = (ev) => {
        if (token !== playing) return;
        const b = canvas.getBoundingClientRect(), x = (ev.clientX - b.left) * cw / b.width - ox, y = (ev.clientY - b.top) * ch / b.height - oy, reach = Math.round(Math.max(12 * dpr, 0.16 * px));
        let best = -1, least = reach + 1;
        letters.forEach((L, k) => {
          for (let dy = -reach; dy <= reach; dy += 2) for (let dx = -reach; dx <= reach; dx += 2) {
            const cx = Math.round(x + dx - L.x0), cy = Math.round(y + dy - L.y0), d = Math.hypot(dx, dy);
            if (d < least && cx >= 0 && cy >= 0 && cx < L.w && cy < L.h && L.a[cy * L.w + cx] > 60) { least = d; best = k; }
          }
        });
        if (best < 0 || found[best]) return;
        if (w.us[best].base !== r.letter) { shook[best] = performance.now(); draw(); buzz(); return; }
        found[best] = true;
        draw();
        if (!w.us.every((u, k) => u.base !== r.letter || found[k])) { soft(); return; }
        /* the card is whole: the chime, then its word */
        el.classList.add('done');
        left--;
        chime();
        const last = !left;
        pause(550).then(() => (token === playing ? say(w.clip) : null)).then(() => { if (last && token === playing) done(token); });
      };
    }
    /* what to do (the first time), then the letter's name */
    await pause(400);
    if (token !== playing) return;
    await tell('find');
    if (token === playing) say(nameOf(r.letter));
  }

  $('back').onclick = close;
  $('find-back').onclick = close;
  $('track-back').onclick = close;
  $('line').onclick = () => { const item = run[at]; if (item && LINES[item.kind]) say(LINES[item.kind].clip); };
  $('find-line').onclick = () => say(LINES.find.clip);
  for (const [id, step] of [['prev', -1], ['find-prev', -1], ['again', 0], ['find-again', 0], ['next', 1], ['find-next', 1]]) $(id).onclick = () => onward(step);
  addEventListener('keydown', (e) => {
    if (!$('view-map').hidden) return;
    if (!$('view-track').hidden) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $('go').click(); } return; }
    const inFind = !$('view-find').hidden;
    if (e.key === 'ArrowLeft') $(inFind ? 'find-next' : 'next').click();
    else if (e.key === 'ArrowRight') $(inFind ? 'find-prev' : 'prev').click();
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $(inFind ? 'find-again' : 'again').click(); }
  });
  let timer = 0;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (!$('view-play').hidden || !$('view-find').hidden) show(at); }, 250); });

  const ready = Promise.all([
    document.fonts.load(`700 100px "${window.shake.FONT}"`, 'أسد'),
    live ? null : fetch('shapes/rigs.json').then((r) => (r.ok ? r.json() : null)).then((file) => { if (file && file.rigs) rigs = file.rigs; }).catch(() => {}),
  ]).then(() => {
    map();
    window.shakeGame.ready = true;
    const ask = new URLSearchParams(location.search), kind = ask.get('game'), n = ask.has('at') ? Number(ask.get('at')) - 1 || 0 : undefined;
    if (lists[kind] || kind === 'track') game(kind, n);
  });

  window.shakeGame = {
    ready: false, whenReady: ready, families, lists, levels: LEVELS, derived: 0, live, fast: false, finished: false, checks: [], praised: null,
    open, game, climb, home, show, onward, close, key, rigOf, inOrder, scene: (w) => scene(w),
    spots: () => spots.map((p) => ({ word: p.word, letter: p.letter, want: p.want, x: p.x, y: p.y, found: p.found() })),
    cut: () => cards.filter((c) => !c.fits).map((c) => c.word),
    get stage() { need(); return stage; },
    get at() { return at; },
    get saved() { return JSON.parse(JSON.stringify(saved)); },
  };
})();
