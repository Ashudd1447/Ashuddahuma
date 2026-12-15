/* The letters' games, for every page that plays them: الْحُرُوفُ تَتَصَافَحُ
   (shake-page.js, where they were first written) and رِحْلَةُ سَلَمَةَ
   (journey.js). A page gives its own pieces of the screen and says what
   happens around a round (its line of instruction, its praise, what is
   saved); here is what happens inside one.

   - lesson: a word is watched: its letters come on and shake hands
     (shake.js), then its picture card and its recording.
   - build (رَكِّبِ الْكَلِمَةَ): his turn, each next letter waiting on a shelf for
     his finger; then the letters scatter to the shelf, each back in its
     shape alone, and he brings them on in reading order. `quick` plays the
     scattered step alone.
   - who (أَيُّ حَرْفٍ هَذَا؟): the word in pale ink with one letter lit in its
     joined shape, and three letters alone to choose from; a wrong one
     fades with the buzzer and says its own name; the right one says its
     name, and the word plays its handshakes as the proof.
   - find (اِلْمِسْ هَذَا الْحَرْفَ فِي كُلِّ كَلِمَةٍ): a letter alone, its name said,
     and up to three words on cards with their pictures; he taps the letter
     wherever it stands; a whole card is said.

   letterGames.lists holds the rounds the letters activity plays, worked
   out once from its families' words (shake-words.js) and the reading path's
   (path-words.js): build, who, find, and bank, the words with a picture and
   a recording.

   letterGames.create(env) gives a page its games:
     env.els     stage (a canvas), card and pic (the picture card and its
                 img), choices, findLetter, findWords
     env.fast()  true while a script plays: nothing waits for a recording
     env.say(clip), env.chime(), env.soft(), env.buzz(), env.ahead(clips),
     env.pause(ms): the page's sounds and waits
     env.tell(kind): the game's line, said the first time (a Promise)
     env.done(token): the round is finished
     env.watched(item): a lesson's word was watched to its end
     env.chips(): the lesson's own list of words, drawn again (optional)
     env.live: every handshake is worked out in the page (a trial)
   and returns begin() (a new round: the token every wait checks), alive(),
   halt(), the four rounds, rigOf(), stage, checks (what the stage measured
   in each play of the round), spots() (where the letters of find the letter
   are) and cut() (its words that do not fit their cards).

   What was decided about each handshake comes from shapes/rigs.json
   (tools/make-letter-rigs.js). A word the file does not hold is worked out
   in the page by shake-derive.js, loaded only then, and counted in
   `derived`, which the tests keep at none. */
'use strict';
(() => {
  const ink = window.shakeInk, COLORS = window.shake.COLORS;
  const SHELF = { line: 0.56, size: 0.23, shelf: 0.9 };       // the stage of a game with a shelf: the line higher, the letters smaller
  const INK = '#4A3424';

  const scene = (w) => ({ word: w.word, order: w.order || ink.units(w.word).map((_, i) => i), then: w.then || [], final: w.final || null });
  const inOrder = (w) => ({ word: w.word, order: ink.units(w.word).map((_, i) => i), then: [], final: null });
  const key = (sc) => `${sc.word}|${sc.order.join('')}|${(sc.then || []).join('')}`;
  /* which shape a letter has in a word: 0 alone, 1 at the start, 2 in the middle, 3 at the end of joined letters */
  const shapeOf = (us, k) => { const r = k > 0 && ink.joins(us[k - 1], us[k]), l = k < us.length - 1 && ink.joins(us[k], us[k + 1]); return r ? (l ? 2 : 3) : (l ? 1 : 0); };
  const nameOf = (letter) => (SHAKE_NAMES[letter] ? `name-${SHAKE_NAMES[letter]}` : null);
  /* a question of who is this: the letter at place i of a word, among two letters that look like it */
  const asks = (w, i, n) => {
    const letter = ink.units(w.word)[i].base, others = [...SHAKE_LOOK[letter]], choices = [others[n % others.length], others[(n + 1) % others.length]];
    choices.splice(n % 3, 0, letter);
    return { w, i, letter, choices };
  };

  /* ---------- the rounds of the letters activity ---------- */

  /* the words the app has a picture and a recording for, and of the new words (drafts, with neither yet) the one
     the father took as his example */
  const families = SHAKE_FAMILIES;
  const ASKED = ['سَهْم'];
  const BUILD = [];
  for (const f of families) for (const w of f.words) if ((!w.draft || ASKED.includes(w.word)) && !w.then.length && ink.units(w.word).length <= 5 && !BUILD.some((b) => b.word === w.word)) BUILD.push(w);
  BUILD.sort((a, b) => ink.units(a.word).length - ink.units(b.word).length);      // the short words first, each length in the families' order
  const BANK = BUILD.filter((w) => !w.draft).map((w) => ({ w, us: ink.units(w.word) }));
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
  const lists = { build: BUILD, who: WHO, find: FIND, bank: BANK };

  /* the handshakes as the file holds them, fetched once for every page that asks */
  let rigs = {}, fetched = null, deriveLoaded = null;
  const fetchRigs = () => (fetched || (fetched = fetch('shapes/rigs.json').then((r) => (r.ok ? r.json() : null)).then((file) => { if (file && file.rigs) rigs = file.rigs; }).catch(() => {})));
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

  function create(env) {
    const els = env.els, live = Boolean(env.live);
    const say = (clip) => env.say(clip), chime = () => env.chime(), soft = () => env.soft(), buzz = () => env.buzz();
    const pause = (ms) => env.pause(ms), ahead = (clips) => env.ahead(clips.filter(Boolean));
    const tell = (kind) => (env.tell ? env.tell(kind) : Promise.resolve());
    const done = (token) => env.done(token);
    let stage = null, playing = 0, spots = [], cards = [];
    const api = { derived: 0, checks: [], live };

    const picture = (w) => { if (w.pic && els.pic) els.pic.src = w.pic; };
    const card = (w) => { if (w.pic && els.card) els.card.classList.add('on'); };
    async function rigOf(sc) {
      const k = key(sc);
      if (!live && rigs[k]) return rigs[k];
      await needDerive();
      api.derived++;
      return (rigs[k] = window.shakeDerive.derive(sc));
    }
    const need = () => { if (!stage) stage = window.shake.create(els.stage, { rig: (sc) => rigs[key(sc)], chime: soft, pick: soft, wrong: buzz }); return stage; };
    const note = () => { if (stage) api.checks.push({ error: stage.error, jumps: stage.jumps.map((j) => j.ofEmSquare), joints: stage.joints.slice() }); };

    /* ---------- a word, watched ---------- */

    async function lesson(item, token) {
      const w = item.w, sc = scene(w);
      if (env.chips) env.chips();
      picture(w);
      ahead([w.clip]);
      await rigOf(sc);
      if (token !== playing) return;
      const played = await need().play(sc);
      note();
      if (!played || token !== playing) return;
      if (env.watched) env.watched(item);
      card(w);
      await say(w.clip);
      if (token !== playing) return;
      if (env.chips) env.chips();
      done(token);
    }

    /* ---------- build the word ---------- */

    async function build(item, token) {
      const w = item.w, sc = inOrder(w);
      picture(w);
      ahead([w.clip]);
      await rigOf(sc);
      if (token !== playing) return;
      tell('build');
      if (!item.quick) {
        /* his turn: each next letter waits for his finger */
        const turned = await need().play(sc, Object.assign({ mode: 'turn', speed: 1.15, quiet: true }, SHELF));
        note();
        if (!turned || token !== playing) return;
        card(w);
        await say(w.clip);
        if (token !== playing) return;
        await pause(700);
        if (token !== playing) return;
      } else card(w);
      /* then the letters scatter, each back in its shape alone, and he brings them on in order */
      const built = await need().play(sc, Object.assign({ mode: 'build', scatter: true, speed: 1.3, quiet: true }, SHELF));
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
      const r = item.r, sc = inOrder(r.w), box = els.choices;
      picture(r.w);
      ahead([r.w.clip, ...r.choices.map(nameOf)]);
      await rigOf(sc);
      if (token !== playing) return;
      need().show(sc, { lit: r.i });
      tell('who');
      box.innerHTML = '';
      let answered = false, tries = 0;
      r.choices.forEach((letter) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'shake-choice'; b.textContent = letter;
        b.onclick = async () => {
          if (answered || token !== playing || b.disabled) return;
          if (letter !== r.letter) {
            b.disabled = true; b.classList.add('no');
            tries++;
            buzz();
            say(nameOf(letter));
            return;
          }
          answered = true;
          b.classList.add('yes');
          if (env.answered) env.answered(item, tries === 0);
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

    async function find(item, token) {
      const r = item.r, color = r.color || COLORS[Math.max(0, FIND.indexOf(r)) % COLORS.length];
      const head = els.findLetter, row = els.findWords;
      head.textContent = r.letter; head.style.color = color;
      head.onclick = () => say(nameOf(r.letter));
      row.innerHTML = '';
      ahead([nameOf(r.letter), ...r.words.map((w) => w.clip)]);
      let left = r.words.length, strays = 0;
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
          if (w.us[best].base !== r.letter) { shook[best] = performance.now(); draw(); strays++; buzz(); return; }
          found[best] = true;
          draw();
          if (!w.us.every((u, k) => u.base !== r.letter || found[k])) { soft(); return; }
          /* the card is whole: the chime, then its word */
          el.classList.add('done');
          left--;
          chime();
          const last = !left;
          if (last && env.answered) env.answered(item, strays === 0);
          pause(550).then(() => (token === playing ? say(w.clip) : null)).then(() => { if (last && token === playing) done(token); });
        };
      }
      /* what to do (the first time), then the letter's name */
      await pause(400);
      if (token !== playing) return;
      await tell('find');
      if (token === playing) say(nameOf(r.letter));
    }

    Object.assign(api, {
      ready: Promise.all([document.fonts.load(`700 100px "${window.shake.FONT}"`, 'أسد'), live ? null : fetchRigs()]),
      /* a new round begins: whatever the last one still waits for is let go */
      begin() { if (stage) stage.stop(); spots = []; cards = []; api.checks = []; return ++playing; },
      alive: (token) => token === playing,
      halt() { playing++; if (stage) stage.stop(); },
      need, rigOf, lesson, build, who, find,
      spots: () => spots.map((p) => ({ word: p.word, letter: p.letter, want: p.want, x: p.x, y: p.y, found: p.found() })),
      cut: () => cards.filter((c) => !c.fits).map((c) => c.word),
    });
    /* the stage is made when it is first wanted */
    Object.defineProperty(api, 'stage', { get: need });
    return api;
  }

  window.letterGames = { create, lists, scene, inOrder, key, shapeOf, asks, nameOf, fitted, SHELF };
})();
