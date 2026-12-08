/* خُطْوَةً خُطْوَةً, the reading path's page (docs/reading-path.md). The engine
   (path-engine.js) decides what comes; this page draws it and listens.

   The map: a card per stage with its number, its sign (بَ, بِ, بُ, بَا, ...),
   one of its words with its picture, the name of what it teaches and a bar
   of how far he has got; the stage reached glowing, those passed with a
   star; اِبْدَأْ plays a lesson of the stage reached, and a card plays a
   lesson of its own stage (any stage, as
   the other games' bars go back and forth freely; only the stage reached
   moves the path on). A lesson is a run of rounds, its dots at the top:

   - meet (اِسْمَعْ وَرَدِّدْ): the stage's new sounds, each said when tapped;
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

   Every word has its picture (images/path, the father's request of
   2026-12-01: "picture cards next to every word, everywhere"): beside the
   word where the word is given (meet, blend, build, write), and where he
   must read it himself (a word tapped, a word read alone) only once he has
   answered, so the picture never reads it for him.

   One voice at a time (the father, 2026-12-06): a round's instruction, a
   sound or a word tapped, and the word said after a right answer each hold
   the voice until they have ended. Meanwhile what would say something
   fades to grey, a speaker pulses beside what is said, and a tap on
   something faded makes it bounce (sound.speak, sound.lock); the arrows to
   the next round stay live and stop the voice. Two things are as before, by
   the pace of 2026-12-02: a tap of his own still ends the sounds of a meet
   round said in turn, and in a tap round a choice is taken while the
   question is asked (the gold at once, the chime after it).

   Fusha only, text and voice. The progress is kept as `path` in
   localStorage. On localhost, window.pathGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const KEY = 'path';
  const E = pathEngine;
  const VOWELS = { fatha: 'َ', kasra: 'ِ', damma: 'ُ' };
  const PROMPTS = ['path-meet', 'path-tap', 'path-blend', 'read', 'build-word', 'trace-word', 'well-done'];
  /* The pace (the father, 2026-12-02: "a train of sounds"; the steps came
     too fast to hear, repeat or see). One rule for every sound: a thing is
     lit exactly while its own sound plays, never by a timer, and no sound
     starts before the one before it has ended and a gap has passed. In ms:
     SETTLE, a new screen before its first sound; GAP, between two sounds;
     REPEAT, after a sound he is to say back, his turn (plus the sound's own
     length, as a longer sound takes longer to say); AFTER_CHIME, the chime
     of a right answer before the answer is said again; HOLD, the answer
     seen after that before the next screen (a word longer, its picture
     having just appeared). */
  const PACE = { SETTLE: 700, GAP: 500, REPEAT: 1300, AFTER_CHIME: 500, HOLD: 1300, HOLD_WORD: 2000 };
  /* plays a clip and says how long it took */
  async function timed(clip) {
    const t0 = performance.now();
    await sound.play(clip);
    return performance.now() - t0;
  }
  /* a word's picture: 'path/w-bab' or 'reading/lion', under images/ */
  const picSrc = (pic) => `images/${pic}.webp`;
  function picture(pic, className) {
    const img = document.createElement('img');
    img.className = className;
    img.src = picSrc(pic);
    img.alt = '';
    img.draggable = false;
    return img;
  }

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

  /* the map: a card per stage, in order from the right, saying what is
     inside (the father, 2026-12-01): its number, its sign, one of its words
     with its picture, the name of what it teaches, and how far he has got
     (the share of its sounds mastered, or of its lessons, whichever is
     nearer passing; full with a star once passed) */
  const DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arabic = (n) => String(n).replace(/\d/g, (d) => DIGITS[d]);
  function progress(i) {
    if (i < state.stage) return 1;
    const s = E.stages[i];
    const list = s.items.length ? s.items : s.wordList.map((w) => w.clip);
    const goal = s.items.length ? Math.ceil(list.length * E.CONSTANTS.SHARE) : Math.min(6, list.length);
    const mastered = list.filter((c) => E.solid(state, c)).length / goal;
    const lessons = (state.lessons[s.id] || 0) / E.CONSTANTS.MAX_LESSONS;
    return Math.min(1, Math.max(mastered, lessons));
  }
  function drawMap() {
    const map = $('stage-map');
    map.innerHTML = '';
    E.stages.forEach((s, i) => {
      const word = E.byClip.get(s.show) || s.wordList[0];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `stage-card${i < state.stage ? ' passed' : ''}${i === state.stage ? ' current' : ''}${i > state.stage ? ' later' : ''}`;
      const head = document.createElement('span');
      head.className = 'stage-head';
      head.innerHTML = `<span class="stage-num">${arabic(i + 1)}</span>${i < state.stage ? '<span class="stage-star" aria-hidden="true">★</span>' : ''}<span class="stage-sign">${s.sign}</span>`;
      const name = document.createElement('span');
      name.className = 'stage-name';
      name.textContent = s.name;
      const text = document.createElement('span');
      text.className = 'stage-word';
      text.textContent = word.word;
      const bar = document.createElement('span');
      bar.className = 'stage-bar';
      bar.innerHTML = `<i style="width:${Math.round(progress(i) * 100)}%"></i>`;
      card.append(head, picture(word.pic, 'stage-pic'), text, name, bar);
      card.addEventListener('click', () => begin(i));
      map.append(card);
    });
    show('view-map');
    const here = map.children[state.stage];
    if (here && here.getBoundingClientRect().bottom > innerHeight) here.scrollIntoView({ block: 'center' });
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

  /* A round's opening: the screen settles, then the lesson's instruction
     the first time its kind of round comes, then a gap before anything else
     is said. */
  const PROMPT_AT = { 'path-meet': 'meet-prompt', 'path-tap': 'tap-prompt', 'path-blend': 'blend-prompt', read: 'read-prompt' };
  async function prompt(clip) {
    if (said.has(clip)) {
      await delay(PACE.SETTLE);
      return;
    }
    said.add(clip);
    /* the instruction holds the voice from the round's start until it is said */
    const free = sound.lock($(PROMPT_AT[clip]));
    await delay(PACE.SETTLE);
    await sound.speak(clip, { el: $(PROMPT_AT[clip]), least: 1200, gap: 0 });
    free();
    await delay(PACE.GAP);
  }
  /* an instruction button says its instruction again */
  const sayPrompt = (clip) => (event) => {
    if (!sound.listenFirst(event)) sound.speak(clip, { el: $(PROMPT_AT[clip]), least: 1200 });
  };

  function next() {
    sound.hush();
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
    /* a tile of his own ends the sounds said in turn */
    let auto = true;
    for (const t of r.tiles) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `sound-tile voice-wait${t.word ? ' word' : ''}${t.pic ? ' with-pic' : ''}`;
      if (t.pic) {
        b.append(picture(t.pic, 'tile-pic'));
        const span = document.createElement('span');
        span.textContent = t.text;
        b.append(span);
      }
      else b.textContent = t.text;
      b.addEventListener('click', async (event) => {
        if (sound.listenFirst(event)) return;
        sound.unlock();
        auto = false;
        heard.add(t.clip);
        for (const o of box.children) o.classList.remove('lit');
        b.classList.add('heard', 'lit');
        await sound.speak(t.clip, { el: b, corner: true, least: 500 });
        b.classList.remove('lit');
        if (heard.size === r.tiles.length) $('meet-next').classList.add('ready');
      });
      box.append(b);
    }
    $('meet-next').classList.remove('ready');
    $('meet-next').onclick = () => { auto = false; sound.hush(); done(); };
    $('meet-prompt').onclick = sayPrompt('path-meet');
    prompt('path-meet').then(async () => {
      /* then each sound once, lit while it is said, then his turn to say it
         back (اِسْمَعْ وَرَدِّدْ) before the next */
      const tiles = [...box.children];
      const here = () => auto && mine === run && $('view-meet').hidden === false;
      for (let i = 0; i < tiles.length && here(); i++) {
        tiles[i].classList.add('lit');
        const took = await timed(r.tiles[i].clip);
        tiles[i].classList.remove('lit');
        if (!here()) return;
        tiles[i].classList.add('heard');
        heard.add(r.tiles[i].clip);
        await delay(PACE.REPEAT + Math.max(took, 300));
      }
      if (here() && heard.size === r.tiles.length) $('meet-next').classList.add('ready');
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
    /* no tap counts before the sound has been asked */
    let asked = false;
    const answerClip = r.answer.clip;
    for (const c of r.choices) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sound-tile voice-wait';
      b.textContent = r.kind === 'tapword' ? c.word : c.text;
      b.addEventListener('click', async (event) => {
        if (over || b.classList.contains('faded') || sound.listenFirst(event)) return;
        if (!asked) return;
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
        /* the word is read: now its picture */
        if (r.kind === 'tapword' && c.pic) {
          const span = document.createElement('span');
          span.textContent = c.word;
          b.textContent = '';
          b.classList.add('with-pic');
          b.append(picture(c.pic, 'tile-pic'), span);
        }
        /* the gold shows at once, but the question's sound, if it still
           plays, is let finish; then the chime. A sound he has just heard
           is not said again; a word is, as its picture comes with it.
           Then the answer is held before the next round. */
        await asking;
        if (mine !== run) return;
        sound.chime();
        if (r.kind === 'tapword') {
          await delay(PACE.AFTER_CHIME);
          if (mine !== run) return;
          b.classList.add('lit');
          await sound.speak(answerClip, { el: b, corner: true, least: 900 });
          await delay(PACE.HOLD_WORD);
        }
        else await delay(PACE.HOLD);
        done();
      });
      box.append(b);
    }
    /* the question as it is said, to be let finish */
    let asking = Promise.resolve();
    let askingNow = false;
    /* the question may be answered while it is asked: its speaker pulses on
       the listen button, and only a tap on that button waits for it */
    const say = () => {
      askingNow = true;
      asking = sound.speak(answerClip, { el: $('tap-listen'), self: true, free: true }).then(() => { askingNow = false; });
      return asking;
    };
    $('tap-listen').onclick = (event) => {
      if (sound.listenFirst(event)) return;
      if (askingNow) { sound.nudge(event); return; }
      sound.unlock();
      if (!over) say();
    };
    $('tap-prompt').onclick = sayPrompt('path-tap');
    prompt('path-tap').then(() => {
      if (mine !== run) return;
      asked = true;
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
    const pic = $('blend-pic');
    pic.hidden = !r.word.pic;
    if (r.word.pic) pic.src = picSrc(r.word.pic);
    /* the word, said when its picture or itself is tapped */
    const sayWordNow = (el) => (event) => {
      if (!sound.listenFirst(event)) sound.speak(r.word.clip, { el, near: true, least: 900 });
    };
    pic.onclick = sayWordNow(pic);
    const canvas = $('blend-word');
    const box = $('blend');
    const w = box.clientWidth;
    /* the word's line, shorter on a low screen so the picture fits above it */
    const h = Math.min(320, Math.max(150, Math.min(w * 0.5, window.innerHeight * (r.word.pic ? 0.26 : 0.4))));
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
    $('blend-next').onclick = () => { turn += 1; sound.hush(); done(); };
    $('blend-prompt').onclick = sayPrompt('path-blend');
    canvas.onclick = sayWordNow(canvas);
    /* The circle may run ahead of the voice, but the word follows the
       voice: the pieces it has passed wait in a queue, and each lights only
       as its own sound starts, after the one before has ended and a short
       gap. At the end of the track, the last piece said, a pause, the chime
       and the whole word. */
    let ended = false;
    let reached = -1;
    let queue = [];
    let speaking = false;
    let worded = false;
    let turn = 0; // a new slide lets go of the old queue
    const sayWord = async (mine2) => {
      await delay(PACE.GAP);
      if (mine !== run || mine2 !== turn) return;
      sound.chime();
      await delay(PACE.AFTER_CHIME);
      if (mine !== run || mine2 !== turn) return;
      await sound.speak(r.word.clip, { el: canvas, near: true, least: 900 });
      if (mine !== run || mine2 !== turn) return;
      $('blend-next').classList.add('ready');
    };
    const speak = async () => {
      if (speaking) return;
      speaking = true;
      const mine2 = turn;
      /* the pieces said in turn hold the voice: a tap on the word or its picture waits */
      const free = sound.lock(canvas, { near: true });
      while (queue.length && mine === run && mine2 === turn) {
        lit = queue.shift();
        paint();
        await sound.play(parts[lit].clip);
        if (queue.length) await delay(PACE.GAP / 2);
      }
      free();
      if (mine2 !== turn) return;
      speaking = false;
      if (mine === run && ended && !worded && lit === parts.length - 1) {
        worded = true;
        sayWord(mine2);
      }
    };
    const reach = (x) => {
      /* the piece under the circle, from the word's own edges */
      const tr = track.getBoundingClientRect();
      pos = Math.max(0, Math.min(1, (tr.right - x) / tr.width));
      place();
      const cr = canvas.getBoundingClientRect();
      const at = cr.left + (right - pos * (right - edges[edges.length - 1]));
      let k = -1;
      for (let i = 0; i < parts.length; i++) if (at <= cr.left + edges[i] + 1) k = i;
      if (pos >= 0.98) k = parts.length - 1;
      for (let i = reached + 1; i <= k; i++) queue.push(i);
      if (k > reached) reached = k;
      if (pos >= 0.98) ended = true;
      speak();
    };
    knob.onpointerdown = (e) => {
      e.preventDefault();
      if (!knob.classList.contains('held') && sound.listenFirst(e)) return;
      sound.unlock();
      try { knob.setPointerCapture(e.pointerId); } catch { /* unseen pointer */ }
      if (ended) {
        turn += 1;
        sound.hush();
        ended = false;
        speaking = false;
        worded = false;
        queue = [];
        reached = -1;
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
    $('read-listen').onclick = async (event) => {
      if (sound.listenFirst(event)) return;
      sound.unlock();
      if (r.word.pic) {
        $('read-pic').src = picSrc(r.word.pic);
        $('read-pic').hidden = false;
      }
      await sound.speak(r.word.clip, { el: $('read-word'), least: 900 });
      $('read-next').classList.add('ready');
    };
    $('read-next').classList.remove('ready');
    $('read-next').onclick = () => {
      E.saw(state, r.word.clip);
      save();
      sound.hush();
      done();
    };
    $('read-prompt').onclick = sayPrompt('read');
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
