/* خُطْوَةً خُطْوَةً, the reading path's page (docs/reading-path.md). The engine
   (path-engine.js) decides what comes; this page draws it and listens.

   The map: a tile per stage with its sign (بَ, بِ, بُ, بَا, ...), the stage
   reached glowing, those passed with a star; اِبْدَأْ plays a lesson of the
   stage reached, and a tile plays a lesson of its own stage (any stage, as
   the other games' bars go back and forth freely; only the stage reached
   moves the path on). A lesson is a run of rounds, its dots at the top:

   - meet (اِسْمَعْ وَكَرِّرْ): the stage's new sounds, each said when tapped;
   - tap (اِضْغَطْ عَلَى مَا تَسْمَعُ): a sound is said and he taps it among its
     look-alikes; a word is said and he taps it among two others. A wrong
     tap buzzes and fades; the first tap of a round is what counts, with the
     time it took, for the engine;
   - blend (اِسْحَبِ الدَّائِرَةَ تَحْتَ الْكَلِمَةِ): a circle under the word is
     drawn from right to left; each piece lights and says its sound as the
     circle passes it, slowly apart or quickly together, and at the end the
     word is said;
   - build: the reading game's build step, its decoy a piece with another
     vowel he knows;
   - read (اقرأ): a word he has never been shown; he reads it aloud, then
     may tap to hear it. Two small buttons below are for the parent (read it
     alone, or with help): kept, never needed to go on (the father,
     2026-11-30);
   - write: the reading game's write step, when the word has its strokes.

   Fusha only, text and voice. The progress is kept as `path` in
   localStorage. On localhost, window.pathGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const KEY = 'path';
  const E = pathEngine;
  const VOWELS = { fatha: 'َ', kasra: 'ِ', damma: 'ُ' };
  const PROMPTS = ['path-meet', 'path-tap', 'path-blend', 'read', 'build-word', 'trace-word', 'well-done'];

  let state = load();
  let rounds = [];
  let at = 0;
  let stageIndex = 0;
  let run = 0;
  let said = new Set();
  const writable = new Set();

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.v === 1) return { ...E.fresh(), ...saved };
    } catch { /* a broken save starts afresh */ }
    return E.fresh();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or off */ }
  }

  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function show(id) {
    for (const view of document.querySelectorAll('.view')) view.hidden = view.id !== id;
    $('lesson-dots').hidden = id === 'view-map' || id === 'view-done';
    scrollTo(0, 0);
  }

  /* the map */
  function drawMap() {
    const map = $('stage-map');
    map.innerHTML = '';
    E.stages.forEach((s, i) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `stage-tile${i < state.stage ? ' passed' : ''}${i === state.stage ? ' current' : ''}${i > state.stage ? ' later' : ''}`;
      tile.innerHTML = `<span class="stage-sign">${s.sign}</span>${i < state.stage ? '<span class="stage-star" aria-hidden="true">★</span>' : ''}`;
      tile.addEventListener('click', () => begin(i));
      map.append(tile);
    });
    show('view-map');
  }

  $('start').addEventListener('click', () => begin(state.stage));

  /* the words the write step can trace, from tracing/words.json */
  const strokesReady = fetch('tracing/words.json').then((r) => r.json()).then((d) => {
    for (const word of Object.keys(d.words)) writable.add(word);
  }).catch(() => {});

  async function begin(index) {
    sound.unlock();
    await strokesReady;
    stageIndex = index;
    run += 1;
    said = new Set();
    rounds = E.lesson(state, index, Math.random, (word) => writable.has(word));
    const clips = new Set(PROMPTS);
    for (const r of rounds) {
      for (const t of [...(r.tiles || []), ...(r.choices || []), r.answer, r.word].filter(Boolean)) {
        clips.add(t.clip);
        if (t.word && typeof t.word === 'string') for (const p of wordPieces.pieces(t.word)) clips.add(p.clip);
      }
    }
    sound.preload([...clips]);
    at = 0;
    next();
  }

  function dots() {
    $('lesson-dots').innerHTML = rounds.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('');
  }

  /* Says a lesson's instruction the first time its kind of round comes. */
  async function prompt(clip) {
    if (said.has(clip)) return;
    said.add(clip);
    await sound.play(clip);
  }

  function next() {
    const mine = run;
    if (at >= rounds.length) return finish();
    dots();
    const r = rounds[at];
    const done = () => {
      if (mine !== run) return;
      at += 1;
      next();
    };
    ({ meet, tap: tapRound, tapword: tapRound, blend, build, read, write })[r.kind](r, done, mine);
  }

  async function finish() {
    const opened = E.finish(state, stageIndex, today());
    save();
    show('view-done');
    sound.chime();
    await sound.play('well-done');
    if (opened) {
      await delay(400);
      sound.chime();
    }
    await delay(1400);
    drawMap();
  }

  /* meet: the new sounds, each said when tapped */
  function meet(r, done, mine) {
    show('view-meet');
    const box = $('meet-tiles');
    box.innerHTML = '';
    const heard = new Set();
    for (const t of r.tiles) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sound-tile${t.word ? ' word' : ''}`;
      b.textContent = t.text;
      b.addEventListener('click', () => {
        sound.unlock();
        heard.add(t.clip);
        b.classList.add('heard');
        sound.play(t.clip);
        if (heard.size === r.tiles.length) $('meet-next').classList.add('ready');
      });
      box.append(b);
    }
    $('meet-next').classList.remove('ready');
    $('meet-next').onclick = () => { sound.stop(); done(); };
    $('meet-prompt').onclick = () => sound.play('path-meet');
    prompt('path-meet').then(async () => {
      /* then each sound once, lighting in turn */
      const tiles = [...box.children];
      for (let i = 0; i < tiles.length && mine === run && $('view-meet').hidden === false; i++) {
        tiles[i].classList.add('lit');
        await Promise.all([sound.play(r.tiles[i].clip), delay(650)]);
        tiles[i].classList.remove('lit');
      }
    });
  }

  /* tap: hear a sound (or a word), tap it among the others */
  function tapRound(r, done, mine) {
    show('view-tap');
    const box = $('tap-tiles');
    box.innerHTML = '';
    box.classList.toggle('words', r.kind === 'tapword');
    let first = true;
    let t0 = performance.now();
    let over = false;
    const answerClip = r.answer.clip;
    for (const c of r.choices) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sound-tile';
      b.textContent = r.kind === 'tapword' ? c.word : c.text;
      b.addEventListener('click', async () => {
        if (over || b.classList.contains('faded')) return;
        sound.unlock();
        const right = c.clip === answerClip;
        if (first) {
          E.record(state, answerClip, right, performance.now() - t0);
          if (r.kind === 'tapword') E.saw(state, answerClip);
          save();
          first = false;
        }
        if (!right) {
          sound.wrong();
          b.animate([0, -7, 7, -5, 5, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 360 });
          b.classList.add('faded');
          return;
        }
        over = true;
        b.classList.add('right');
        sound.chime();
        await delay(250);
        await Promise.all([sound.play(answerClip), delay(600)]);
        done();
      });
      box.append(b);
    }
    const say = () => sound.play(answerClip);
    $('tap-listen').onclick = () => { sound.unlock(); say(); };
    $('tap-prompt').onclick = () => sound.play('path-tap');
    prompt('path-tap').then(() => {
      if (mine !== run) return;
      t0 = performance.now();
      say();
    });
  }

  /* blend: a circle drawn under the word lights its pieces in turn */
  function blend(r, done, mine) {
    show('view-blend');
    E.saw(state, r.word.clip);
    save();
    const word = r.word.word;
    const parts = wordPieces.pieces(word);
    const canvas = $('blend-word');
    const box = $('blend');
    const w = box.clientWidth;
    const h = Math.min(320, Math.max(190, w * 0.5));
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const g = canvas.getContext('2d');
    const FONT = 'Noto Naskh Arabic';
    let px = h * 0.6;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.direction = 'rtl';
    g.textAlign = 'right';
    g.textBaseline = 'alphabetic';
    g.font = `700 ${px}px "${FONT}"`;
    let full = g.measureText(word).width;
    if (full > w * 0.88) {
      px *= (w * 0.88) / full;
      g.font = `700 ${px}px "${FONT}"`;
      full = g.measureText(word).width;
    }
    const right = (w + full) / 2;
    const base = h * 0.68;
    /* each piece's span, from the widths of the word up to it */
    const edges = [right];
    for (let k = 0; k < parts.length; k++) {
      const prefix = parts.slice(0, k + 1).map((p) => p.letter + p.marks).join('') + (parts[k].left ? '‍' : '');
      edges.push(right - g.measureText(prefix).width);
    }
    let lit = -1;
    const paint = () => {
      g.setTransform(scale, 0, 0, scale, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#cdbfae';
      g.fillText(word, right, base);
      if (lit >= 0) {
        g.save();
        g.beginPath();
        g.rect(edges[lit + 1] - (lit === parts.length - 1 ? px : 0), 0, right - edges[lit + 1] + (lit === parts.length - 1 ? px : 0) + px * 0.2, h);
        g.clip();
        g.fillStyle = '#A9603A';
        g.fillText(word, right, base);
        g.restore();
      }
    };
    document.fonts.load(`700 ${px}px "${FONT}"`, word).then(paint);
    paint();
    const track = $('blend-track');
    const knob = $('blend-knob');
    track.style.width = `${Math.min(w, Math.max(full + px * 0.8, w * 0.7))}px`;
    let pos = 0; // 0 at the right end, 1 at the left
    const place = () => { knob.style.insetInlineStart = `calc(${pos * 100}% - ${pos * knob.offsetWidth}px)`; };
    place();
    $('blend-next').classList.remove('ready');
    $('blend-next').onclick = () => { sound.stop(); done(); };
    $('blend-prompt').onclick = () => sound.play('path-blend');
    canvas.onclick = () => sound.play(r.word.clip);
    let ended = false;
    const reach = (x) => {
      /* the piece under the circle, from the word's own edges */
      const tr = track.getBoundingClientRect();
      pos = Math.max(0, Math.min(1, (tr.right - x) / tr.width));
      place();
      const cr = canvas.getBoundingClientRect();
      const at = cr.left + (right - pos * (right - edges[edges.length - 1]));
      let k = -1;
      for (let i = 0; i < parts.length; i++) if (at <= cr.left + edges[i] + 1) k = i;
      if (k > lit) {
        lit = k;
        paint();
        sound.play(parts[k].clip);
      }
      if (pos >= 0.98 && !ended) {
        ended = true;
        lit = parts.length - 1;
        paint();
        setTimeout(async () => {
          if (mine !== run) return;
          sound.chime();
          await sound.play(r.word.clip);
          $('blend-next').classList.add('ready');
        }, 350);
      }
    };
    knob.onpointerdown = (e) => {
      e.preventDefault();
      sound.unlock();
      try { knob.setPointerCapture(e.pointerId); } catch { /* unseen pointer */ }
      if (ended) {
        ended = false;
        lit = -1;
        pos = 0;
        paint();
        place();
      }
      knob.classList.add('held');
    };
    knob.onpointermove = (e) => { if (knob.classList.contains('held')) reach(e.clientX); };
    knob.onpointerup = knob.onpointercancel = () => knob.classList.remove('held');
    prompt('path-blend');
  }

  /* build: the reading game's step, one word */
  function build(r, done) {
    show('view-build');
    E.saw(state, r.word.clip);
    save();
    const vowels = ['fatha', 'kasra', 'damma'].filter((v) => E.stages[stageIndex].knows.has(v)).map((v) => VOWELS[v]);
    const first = !said.has('build-word');
    said.add('build-word');
    readingBuild.start([{ id: r.word.clip, word: r.word.word, clip: r.word.clip, pic: r.word.pic }], () => { readingBuild.stop(); done(); }, { prompt: first, decoy: 'mark', vowels });
  }

  /* read: a word never shown before, read alone */
  function read(r, done) {
    show('view-read');
    $('read-word').textContent = r.word.word;
    $('read-pic').hidden = true;
    const marks = [...document.querySelectorAll('.parent-mark')];
    for (const m of marks) {
      m.classList.remove('chosen');
      m.onclick = () => {
        E.mark(state, r.word.clip, m.dataset.mark);
        save();
        for (const o of marks) o.classList.toggle('chosen', o === m);
      };
    }
    $('read-listen').onclick = async () => {
      sound.unlock();
      if (r.word.pic) {
        $('read-pic').src = `images/reading/${r.word.pic}.webp`;
        $('read-pic').hidden = false;
      }
      await sound.play(r.word.clip);
      $('read-next').classList.add('ready');
    };
    $('read-next').classList.remove('ready');
    $('read-next').onclick = () => {
      E.saw(state, r.word.clip);
      save();
      sound.stop();
      done();
    };
    $('read-prompt').onclick = () => sound.play('read');
    prompt('read');
  }

  /* write: the reading game's write step, one word */
  function write(r, done) {
    show('view-trace');
    E.saw(state, r.word.clip);
    save();
    const first = !said.has('trace-word');
    said.add('trace-word');
    readingTrace.start([{ id: r.word.clip, word: r.word.word, clip: r.word.clip, pic: r.word.pic }], () => { readingTrace.stop(); done(); }, { prompt: first });
  }

  drawMap();
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.pathGame = {
      engine: E,
      get state() { return state; },
      get rounds() { return rounds; },
      get at() { return at; },
      begin,
      skip() { run += 1; at += 1; readingBuild.stop(); readingTrace.stop(); next(); },
      reset() { state = E.fresh(); save(); drawMap(); },
    };
  }
})();
