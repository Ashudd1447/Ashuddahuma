/* الْحُرُوفُ تَتَصَافَحُ: the page. A map with three games and the twelve
   families of letters.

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
   Nothing moves on by itself: the green arrow breathes when a round is
   done. Where he stopped in each game, and the families' words he has
   watched, are kept in localStorage under `shake` as {v: 1, build, who,
   find, seen}.

   What was decided about each handshake comes from shapes/rigs.json
   (tools/make-letter-rigs.js). A word the file does not hold is worked out
   here by shake-derive.js, loaded only then; ?live in the address works
   every word out here, to try a change before the tool is run.

   shake.html?game=build&at=12 opens a game at a round (for a review).

   window.shakeGame: open(family), game(kind, i), show(i), stage, lists;
   for tools/test-shake.js, fast (nothing waits for a recording or a
   pause), finished, checks (what the stage measured in each play of the
   round) and spots() (where the letters of find the letter are). */
'use strict';
(() => {
  const ink = window.shakeInk, families = SHAKE_FAMILIES, COLORS = window.shake.COLORS;
  const $ = (id) => document.getElementById(id);
  const live = new URLSearchParams(location.search).has('live');
  const SHELF = { line: 0.56, size: 0.23, shelf: 0.9 };       // the stage of a game with a shelf: the line higher, the letters smaller
  let stage = null, rigs = {}, mode = 'lesson', fam = 0, at = 0, playing = 0, deriveLoaded = null, spots = [];
  let saved = { v: 1, build: 0, who: 0, find: 0, seen: [] };
  try { const s = JSON.parse(localStorage.getItem('shake')); if (s && s.v === 1) saved = Object.assign(saved, s); } catch (e) { /* a first visit */ }
  const seen = new Set(Array.isArray(saved.seen) ? saved.seen : []);      // the families' words he has watched to the end
  const keep = () => { try { saved.seen = [...seen]; localStorage.setItem('shake', JSON.stringify(saved)); } catch (e) { /* private mode */ } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fast = () => window.shakeGame.fast;
  const pause = (ms) => (fast() ? Promise.resolve() : new Promise((done) => setTimeout(done, ms)));
  const say = (clip) => (clip && window.sound && !fast() ? sound.play(clip).catch(() => {}) : Promise.resolve());
  const picture = (w) => { if (w.pic) $('pic').src = w.pic; };
  const card = (w) => { if (w.pic) $('card').classList.add('on'); };
  const nameOf = (letter) => (SHAKE_NAMES[letter] ? `name-${SHAKE_NAMES[letter]}` : null);

  const scene = (w) => ({ word: w.word, order: w.order || ink.units(w.word).map((_, i) => i), then: w.then, final: w.final });
  const inOrder = (w) => ({ word: w.word, order: ink.units(w.word).map((_, i) => i), then: [], final: null });
  const key = (sc) => `${sc.word}|${sc.order.join('')}|${(sc.then || []).join('')}`;
  /* which shape a letter has in a word: 0 alone, 1 at the start, 2 in the middle, 3 at the end of joined letters */
  const shapeOf = (us, k) => { const r = k > 0 && ink.joins(us[k - 1], us[k]), l = k < us.length - 1 && ink.joins(us[k], us[k + 1]); return r ? (l ? 2 : 3) : (l ? 1 : 0); };

  /* the games' rounds: the words the app has a picture and a recording for, and of the new words (drafts, with
     neither yet) the one the father took as his example */
  const ASKED = ['سَهْم'];
  const BUILD = [];
  for (const f of families) for (const w of f.words) if ((!w.draft || ASKED.includes(w.word)) && !w.then.length && ink.units(w.word).length <= 5 && !BUILD.some((b) => b.word === w.word)) BUILD.push(w);
  BUILD.sort((a, b) => ink.units(a.word).length - ink.units(b.word).length);      // the short words first, each length in the families' order
  const WHO = [];
  {
    const used = new Set();
    for (const w of BUILD) {
      if (w.draft) continue;
      const us = ink.units(w.word);
      let i = -1;
      for (const want of [2, 1, 3]) { for (let k = 0; k < us.length && i < 0; k++) if (shapeOf(us, k) === want && SHAKE_LOOK[us[k].base] && !used.has(us[k].base + want)) i = k; if (i >= 0) break; }
      if (i < 0) continue;
      used.add(us[i].base + shapeOf(us, i));
      const others = [...SHAKE_LOOK[us[i].base]], n = WHO.length, pair = [others[n % others.length], others[(n + 1) % others.length]];
      const choices = [pair[0], pair[1]];
      choices.splice(n % 3, 0, us[i].base);
      WHO.push({ w, i, letter: us[i].base, choices });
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
  const need = () => { if (!stage) stage = window.shake.create($('stage'), { rig: (sc) => rigs[key(sc)], chime: () => window.sound && sound.chime(), wrong: () => window.sound && sound.wrong() }); };

  /* ---------- the map ---------- */

  const holds = (ch) => 'بتثجحخسشصضطظعغفقكلمنهي'.includes(ch);
  const joined = (word, lit) => [...word].map((ch, n, all) => {
    const span = document.createElement('span');
    span.textContent = (n > 0 && holds(all[n - 1]) ? ink.ZWJ : '') + ch + (n < all.length - 1 && holds(ch) ? ink.ZWJ : '');
    span.style.color = lit === undefined ? COLORS[n % COLORS.length] : (n === lit ? COLORS[1] : '#C9BBA6');
    return span;
  });
  function map() {
    const games = $('games');
    games.innerHTML = '';
    const card = (kind, title, art) => {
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
    const apart = [...'سهم'].map((ch, n) => { const s = document.createElement('span'); s.textContent = ch; s.style.color = COLORS[n]; return s; });
    const ear = document.createElement('span'); ear.className = 'ear'; ear.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const big = document.createElement('span'); big.textContent = 'ع'; big.style.color = COLORS[2];
    card('build', 'رَكِّبِ الْكَلِمَةَ', apart);
    card('who', 'أَيُّ حَرْفٍ هَذَا؟', joined('سهم', 1));
    card('find', 'أَيْنَ الْحَرْفُ؟', [ear, big]);

    const el = $('map');
    el.innerHTML = '';
    families.forEach((f, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'shake-family' + (i === 0 ? ' word' : '');
      const letters = document.createElement('span');
      letters.className = 'letters';
      /* each letter in its color; the first card shows a whole word, its letters joined */
      if (i === 0) letters.append(...joined(f.show));
      else [...f.show].forEach((ch, n) => { const s = document.createElement('span'); s.textContent = ch; s.style.color = COLORS[n % COLORS.length]; letters.append(s); });
      const count = document.createElement('span');
      count.className = 'count';
      f.words.forEach((w) => { const d = document.createElement('i'); if (seen.has(f.id + w.word)) d.className = 'seen'; count.append(d); });
      b.append(letters, count);
      b.onclick = () => open(i);
      el.append(b);
    });
  }

  /* ---------- the views ---------- */

  function view(name) {
    for (const id of ['view-map', 'view-play', 'view-find']) $(id).hidden = id !== name;
    $('view-play').className = 'view shake-play ' + mode;
    $('words').hidden = mode !== 'lesson';
    $('choices').hidden = mode !== 'who';
  }
  function open(i) {
    mode = 'lesson'; fam = i; at = 0;
    view('view-play');
    need(); stage.resize();
    show(0);
  }
  function game(kind, i) {
    mode = kind;
    at = clamp(i === undefined ? saved[kind] : i, 0, lists[kind].length - 1);
    view(kind === 'find' ? 'view-find' : 'view-play');
    if (kind !== 'find') { need(); stage.resize(); }
    if (kind === 'build') say('build-word');
    show(at);
  }
  function close() {
    playing++;
    if (stage) stage.stop();
    if (window.sound) sound.stop();
    $('card').classList.remove('on');
    mode = 'lesson';
    view('view-map');
    map();
  }
  const count = () => (mode === 'lesson' ? families[fam].words.length : lists[mode].length);
  const note = () => { if (stage) window.shakeGame.checks.push({ error: stage.error, jumps: stage.jumps.map((j) => j.ofEmSquare), joints: stage.joints.slice() }); };
  function done(i) {
    window.shakeGame.finished = true;
    if (mode !== 'lesson') { saved[mode] = Math.max(saved[mode], Math.min(i + 1, lists[mode].length)); keep(); }
    const next = mode === 'find' ? $('find-next') : $('next');
    if (i < count() - 1) next.classList.add('ready');
  }
  function show(i) {
    at = clamp(i, 0, count() - 1);
    for (const id of ['next', 'find-next']) $(id).classList.remove('ready');
    $('prev').disabled = $('find-prev').disabled = at === 0;
    $('card').classList.remove('on');
    $('choices').innerHTML = '';
    if (window.sound) sound.stop();
    if (stage) stage.stop();
    const token = ++playing;
    window.shakeGame.finished = false; window.shakeGame.checks = [];
    ({ lesson, build, who, find })[mode](at, token).catch((e) => console.error(e));
  }

  /* ---------- a family's word, watched ---------- */

  function chips() {
    const el = $('words');
    el.innerHTML = '';
    families[fam].words.forEach((w, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'shake-word' + (i === at ? ' on' : '') + (seen.has(families[fam].id + w.word) ? ' seen' : '') + (w.draft ? ' draft' : '');
      b.textContent = w.final ? `${w.word} · ${w.final}` : w.word;
      b.onclick = () => show(i);
      el.append(b);
    });
  }
  async function lesson(i, token) {
    const f = families[fam], w = f.words[i], sc = scene(w);
    chips();
    if (w.pic) $('pic').src = w.pic;
    if (w.clip && window.sound) sound.preload([w.clip]);
    await rigOf(sc);
    if (token !== playing || !(await stage.play(sc)) || token !== playing) return;
    seen.add(f.id + w.word); keep();
    if (w.pic) $('card').classList.add('on');
    await say(w.clip);
    if (token !== playing) return;
    chips();
    done(i);
  }

  /* ---------- build the word ---------- */

  async function build(i, token) {
    const w = BUILD[i], sc = inOrder(w);
    picture(w);
    if (window.sound && w.clip) sound.preload([w.clip]);
    await rigOf(sc);
    if (token !== playing) return;
    /* his turn: each next letter waits for his finger */
    const turned = await stage.play(sc, Object.assign({ mode: 'turn', speed: 1.15 }, SHELF));
    note();
    if (!turned || token !== playing) return;
    card(w);
    await say(w.clip);
    if (token !== playing) return;
    await pause(700);
    if (token !== playing) return;
    /* then the letters scatter, each back in its shape alone, and he brings them on in order */
    const built = await stage.play(sc, Object.assign({ mode: 'build', scatter: true, speed: 1.3 }, SHELF));
    note();
    if (!built || token !== playing) return;
    if (window.sound && !fast()) sound.chime();
    await pause(500);
    if (token !== playing) return;
    await say(w.clip);
    if (token !== playing) return;
    done(i);
  }

  /* ---------- who is this? ---------- */

  async function who(i, token) {
    const r = WHO[i], sc = inOrder(r.w), box = $('choices');
    picture(r.w);
    if (window.sound) sound.preload([r.w.clip, ...r.choices.map(nameOf)].filter(Boolean));
    await rigOf(sc);
    if (token !== playing) return;
    stage.show(sc, { lit: r.i });
    box.innerHTML = '';
    let answered = false;
    r.choices.forEach((letter) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'shake-choice'; b.textContent = letter;
      b.onclick = async () => {
        if (answered || token !== playing || b.disabled) return;
        if (letter !== r.letter) {
          b.disabled = true; b.classList.add('no');
          if (window.sound) sound.wrong();
          say(nameOf(letter));
          return;
        }
        answered = true;
        b.classList.add('yes');
        if (window.sound) sound.chime();
        await pause(450);
        await say(nameOf(letter));
        if (token !== playing) return;
        /* the proof: the word built by its handshakes */
        const proved = await stage.play(sc, { speed: 1.3 });
        note();
        if (!proved || token !== playing) return;
        card(r.w);
        await say(r.w.clip);
        if (token !== playing) return;
        done(i);
      };
      box.append(b);
    });
  }

  /* ---------- find the letter ---------- */

  async function find(i, token) {
    const r = FIND[i], color = COLORS[i % COLORS.length], INK = '#4A3424';
    const head = $('find-letter'), row = $('find-words');
    head.textContent = r.letter; head.style.color = color;
    head.onclick = () => say(nameOf(r.letter));
    row.innerHTML = '';
    if (window.sound) sound.preload([nameOf(r.letter), ...r.words.map((w) => w.clip)]);
    let left = r.words.length;
    spots = [];
    const cards = r.words.map((w) => {
      const card = document.createElement('div'); card.className = 'find-card';
      const img = document.createElement('img'); img.src = w.pic; img.alt = '';
      const canvas = document.createElement('canvas');
      card.append(img, canvas);
      row.append(card);
      return { w, card, canvas };
    });
    await pause(30);                                   // the cards are laid out before their words are drawn
    if (token !== playing) return;
    for (const c of cards) {
      const { w, canvas, card } = c, n = w.us.length, box = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.width = Math.max(40, Math.round(box.width * dpr)), ch = canvas.height = Math.max(40, Math.round(box.height * dpr));
      const px = Math.floor(Math.min(cw / (n * 0.8 + 0.6), ch / 2.1)), A = ink.analyser(px, n), letters = ink.split(A, w.us, true).letters, g = canvas.getContext('2d');
      A.forget();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const L of letters) { x0 = Math.min(x0, L.x0); x1 = Math.max(x1, L.x0 + L.w); y0 = Math.min(y0, L.y0); y1 = Math.max(y1, L.y0 + L.h); }
      const ox = Math.round((cw - (x1 - x0)) / 2 - x0), oy = Math.round((ch - (y1 - y0)) / 2 - y0);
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
        let best = null, least = 1e9;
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
        if (w.us[best].base !== r.letter) { shook[best] = performance.now(); draw(); if (window.sound) sound.wrong(); return; }
        found[best] = true;
        draw();
        if (w.us.every((u, k) => u.base !== r.letter || found[k])) {
          card.classList.add('done');
          left--;
          if (left) say(w.clip);
          else { if (window.sound) sound.chime(); pause(600).then(() => token === playing && say(w.clip)); done(i); }
        } else if (window.sound) sound.tick();
      };
    }
    await pause(400);
    if (token === playing) say(nameOf(r.letter));
  }

  $('back').onclick = close;
  $('find-back').onclick = close;
  for (const [id, step] of [['prev', -1], ['find-prev', -1], ['again', 0], ['find-again', 0], ['next', 1], ['find-next', 1]]) {
    $(id).onclick = () => { if (step > 0 && at >= count() - 1) close(); else show(at + step); };
  }
  addEventListener('keydown', (e) => {
    if (!$('view-map').hidden) return;
    const find = mode === 'find';
    if (e.key === 'ArrowLeft') $(find ? 'find-next' : 'next').click();
    else if (e.key === 'ArrowRight') $(find ? 'find-prev' : 'prev').click();
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $(find ? 'find-again' : 'again').click(); }
  });
  let timer = 0;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if ($('view-map').hidden) { if (stage && mode !== 'find') stage.resize(); show(at); } }, 250); });

  const ready = Promise.all([
    document.fonts.load(`700 100px "${window.shake.FONT}"`, 'أسد'),
    live ? null : fetch('shapes/rigs.json').then((r) => (r.ok ? r.json() : null)).then((file) => { if (file && file.rigs) rigs = file.rigs; }).catch(() => {}),
  ]).then(() => {
    map();
    window.shakeGame.ready = true;
    const ask = new URLSearchParams(location.search), kind = ask.get('game');
    if (lists[kind]) game(kind, ask.has('at') ? Number(ask.get('at')) - 1 || 0 : undefined);
  });

  window.shakeGame = {
    ready: false, whenReady: ready, families, lists, derived: 0, live, fast: false, finished: false, checks: [],
    open, game, show, close, key, rigOf, inOrder, scene: (w) => scene(w),
    spots: () => spots.map((p) => ({ word: p.word, letter: p.letter, want: p.want, x: p.x, y: p.y, found: p.found() })),
    get stage() { need(); return stage; },
    get at() { return at; },
  };
})();
