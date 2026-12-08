/* The reading game's write step, اُكْتُبِ الْكَلِمَةَ: each word, joined as it
   is written, is traced with a finger, letter by letter. IQRA's tracing
   (trace-rule.js and trace-paint.js) upgraded from one letter to a word:
   the strokes come from tracing/words.json (tools/make-word-strokes.js),
   letter by letter: its body (two strokes for the ج of مَسْجِد, whose head
   is written on its own), its dots, which are tapped, its hamza, then its
   marks, which are traced too (the father, 2026-11-30: each letter with its
   mark, so the two go together). Adults put the dots and marks on after a
   whole word or a joined group; each letter on its own is the easier way to
   learn, and the father knows the difference.

   First the word writes itself, each letter saying its sound as it is
   drawn (the build step's clips), then the word is said. Then the child
   traces: a breathing dot shows where to start and a small arrow which
   way, the letter fills with color as the finger passes, and the dot waits
   wherever the finger lifts or slips off the line, so nothing written is
   lost (the father, 2026-11-30). A finished letter says its sound; a
   finished word chimes and is said, and the next word comes.

   One voice at a time (the father, 2026-12-06): the line and the word,
   said when tapped or when the word is written, hold the voice; meanwhile
   the picture fades and a tap on it makes the speaker bounce (sound.speak). */
const readingTrace = (() => {
  const $ = (id) => document.getElementById(id);
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const GREY = '#cdbfae';
  const INK = '#A9603A';
  /* Seconds of the self-writing per 100 CSS px of stroke. */
  const DEMO_PACE = 0.55;
  /* The pace, the reading path's (path.js): no sound starts before the one
     before it has ended and a gap has passed, so a letter of the
     self-writing waits for the last one's sound; the chime before the
     word; the word seen a while before the board is his, or before the next
     word (ms). */
  const PACE = { SETTLE: 700, GAP: 400, AFTER_CHIME: 500, SHOWN: 900, HOLD: 1500 };

  let data = null;
  let words = [];
  let at = 0;
  let finished = null;
  let run = 0;
  let board = null;
  let slipAt = 0;

  async function load() {
    if (data) return data;
    const response = await fetch('tracing/words.json');
    data = await response.json();
    return data;
  }

  /* `list` as for the build step: { id, word }, or with `clip` and `pic` of
     their own. `opts.prompt`: say the line with the first word (true). */
  let options = {};
  const clipOf = (entry) => entry.clip || entry.id;
  const picOf = (entry) => ('pic' in entry ? entry.pic : entry.id);
  async function start(list, done, opts = {}) {
    sound.hush();
    words = list;
    finished = done;
    options = { prompt: true, ...opts };
    at = 0;
    run += 1;
    await load();
    show(true);
  }

  function stop() {
    run += 1;
    sound.hush();
    board = null;
  }

  /* The word, said when its picture (or the listen button) is tapped, and
     the line: each waits for what is being said. The letters the word
     writes by itself are not held: a touch on the board stops them. */
  const sayWord = (entry) => sound.speak(clipOf(entry), $('trace-pic').hidden
    ? { el: $('trace-listen'), self: true, least: 900 }
    : { el: $('trace-pic'), near: true, least: 900 });
  $('trace-prompt').onclick = (event) => {
    if (!sound.listenFirst(event)) sound.speak('trace-word', { el: $('trace-prompt'), least: 1200 });
  };

  async function show(first) {
    const mine = run;
    const entry = words[at];
    $('trace-dots').innerHTML = words.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('');
    $('trace-dots').hidden = words.length < 2;
    const pic = picOf(entry);
    $('trace-pic').hidden = !pic;
    $('trace-listen').hidden = Boolean(pic);
    if (pic) $('trace-pic').src = `images/${pic.includes('/') ? pic : `reading/${pic}`}.webp`;
    $('trace-pic').onclick = $('trace-listen').onclick = (event) => {
      if (!sound.listenFirst(event)) sayWord(entry);
    };
    await document.fonts.load(`700 100px "${tracePaint.FONT}"`, entry.word);
    if (mine !== run) return;
    build(entry);
    await delay(PACE.SETTLE);
    if (mine !== run) return;
    if (first && options.prompt) {
      await sound.speak('trace-word', { el: $('trace-prompt'), least: 1200, gap: 0 });
      await delay(PACE.GAP);
    }
    if (mine !== run) return;
    await demo(mine);
    if (mine !== run || !board) return;
    board.writing = true;
    draw();
  }

  /* The board for a word: its strokes laid on the word as drawn here, and
     the raster that paints it. Kept progress is carried over (a turn of the
     tablet builds it again at the new size). */
  function build(entry, keep) {
    const info = data.words[entry.word];
    const host = $('trace-board');
    const w = host.clientWidth, h = host.clientHeight;
    const place = tracePaint.layout(info.text, entry.word, w, h);
    const pieces = wordPieces.pieces(entry.word);
    const spacing = place.px * 0.12;
    const templates = info.strokes.map((s) => traceRule.makeTemplate(s.pts, place.box, spacing));
    const dotsAt = templates.filter((t) => t.pts.length === 1).map((t) => t.pts[0]);
    const tracers = templates.map((t) => {
      const opts = traceRule.tolerances(place.px, t.length);
      if (t.pts.length === 1) opts.tapRadius = traceRule.tapRadius(opts.tapRadius, t.pts[0], dotsAt.filter((p) => p !== t.pts[0]));
      return new traceRule.StrokeTracer(t, opts);
    });
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const raster = tracePaint.buildRaster(entry.word, place, w, h, templates, scale);
    const paint = $('trace-paint');
    paint.style.width = `${w}px`;
    paint.style.height = `${h}px`;
    const painter = new tracePaint.Painter(paint, raster, entry.word, place, GREY);
    const guide = $('trace-guide');
    guide.width = Math.round(w * scale);
    guide.height = Math.round(h * scale);
    guide.style.width = `${w}px`;
    guide.style.height = `${h}px`;
    const shown = new Float32Array(templates.length).fill(-1);
    board = { entry, info, place, pieces, templates, tracers, painter, shown, current: 0, scale, w, h, writing: false, said: new Set() };
    if (keep) {
      board.current = keep.current;
      board.writing = keep.writing;
      board.said = keep.said;
      keep.fractions.forEach((f, i) => {
        if (f >= 2) { tracers[i].progress = templates[i].length || 1; shown[i] = 2; }
        else if (f > 0) { tracers[i].setFraction(f); shown[i] = f; }
      });
    }
    painter.paint(shown, INK);
  }

  /* The word writes itself, letter by letter, each saying its sound. */
  async function demo(mine) {
    const b = board;
    let cut = false;
    /* a turn of the tablet builds a new board: this one is then let go */
    const gone = () => mine !== run || b !== board;
    const host = $('trace-board');
    const onTouch = () => { cut = true; };
    host.addEventListener('pointerdown', onTouch, { once: true });
    let letter = -1;
    let speaking = Promise.resolve();
    for (let i = 0; i < b.templates.length && !cut && !gone(); i++) {
      const stroke = b.info.strokes[i];
      if (stroke.letter !== letter) {
        /* a new letter waits for the last one's sound to end */
        if (letter >= 0) {
          await speaking;
          await delay(PACE.GAP);
          if (cut || gone()) break;
        }
        letter = stroke.letter;
        speaking = sound.play(b.pieces[letter].clip);
      }
      const t = b.templates[i];
      if (t.pts.length === 1) {
        b.shown[i] = 2;
        b.painter.paint(b.shown, INK);
        await delay(220);
        continue;
      }
      const seconds = Math.max(0.35, (t.length / 100) * DEMO_PACE);
      const t0 = performance.now();
      await new Promise((resolve) => {
        const frame = (now) => {
          if (gone() || cut) return resolve();
          const f = Math.min(1, (now - t0) / 1000 / seconds);
          b.shown[i] = f;
          b.painter.paint(b.shown, INK);
          if (f < 1) requestAnimationFrame(frame);
          else resolve();
        };
        requestAnimationFrame(frame);
      });
      b.shown[i] = 2;
      await delay(120);
    }
    host.removeEventListener('pointerdown', onTouch);
    if (gone()) return;
    b.shown.fill(2);
    b.painter.paint(b.shown, INK);
    if (!cut) {
      await speaking;
      await delay(PACE.GAP);
      if (!cut && !gone()) await sound.play(clipOf(b.entry));
      if (!cut && !gone()) await delay(PACE.SHOWN);
    }
    else sound.stop();
    if (gone()) return;
    b.shown.fill(-1);
    b.painter.paint(b.shown, INK);
  }

  /* The guide over the word: the rest of the stroke dotted, a small arrow
     ahead of the dot, and the dot itself (an element of its own, breathing). */
  function draw() {
    const b = board;
    const g = $('trace-guide').getContext('2d');
    g.setTransform(b.scale, 0, 0, b.scale, 0, 0);
    g.clearRect(0, 0, b.w, b.h);
    const pen = $('trace-pen');
    if (!b.writing || b.current >= b.templates.length) {
      pen.hidden = true;
      return;
    }
    const tracer = b.tracers[b.current];
    const t = tracer.t;
    const [px, py] = tracer.isTap ? t.pts[0] : tracer.dot;
    pen.hidden = false;
    pen.classList.toggle('tap', tracer.isTap);
    const mark = b.info.strokes[b.current].kind === 'mark';
    const r = tracer.isTap ? Math.max(14, b.place.px * 0.07) : mark ? Math.max(9, b.place.px * 0.035) : Math.max(11, b.place.px * 0.055);
    pen.style.width = pen.style.height = `${r * 2}px`;
    pen.style.transform = `translate(${px - r}px, ${py - r}px)`;
    if (tracer.isTap) return;
    /* the rest of the way, dotted */
    g.strokeStyle = 'rgba(74,52,36,.45)';
    g.lineWidth = Math.max(2, b.place.px * 0.012);
    g.setLineDash([2, Math.max(6, b.place.px * 0.04)]);
    g.lineCap = 'round';
    g.beginPath();
    const step = 4;
    for (let s = tracer.progress; s <= t.length; s += step) {
      const [x, y] = traceRule.pointAt(t, s);
      if (s === tracer.progress) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    g.setLineDash([]);
    /* a small open chevron a little way ahead, pointing the way */
    const ahead = Math.min(t.length, tracer.progress + Math.max(r * 2.6, b.place.px * 0.16));
    if (ahead < t.length - 2) {
      const a = traceRule.pointAt(t, ahead), c = traceRule.pointAt(t, Math.min(t.length, ahead + 6));
      const ang = Math.atan2(c[1] - a[1], c[0] - a[0]);
      const l = Math.max(9, b.place.px * 0.05);
      g.strokeStyle = '#3f8f5a';
      g.lineWidth = Math.max(3, b.place.px * 0.018);
      g.beginPath();
      g.moveTo(a[0] + l * Math.cos(ang + 2.5), a[1] + l * Math.sin(ang + 2.5));
      g.lineTo(a[0], a[1]);
      g.lineTo(a[0] + l * Math.cos(ang - 2.5), a[1] + l * Math.sin(ang - 2.5));
      g.stroke();
    }
  }

  function local(event) {
    const r = $('trace-board').getBoundingClientRect();
    return [event.clientX - r.left, event.clientY - r.top];
  }

  function down(event) {
    const b = board;
    if (!b || !b.writing || b.current >= b.templates.length) return;
    sound.unlock();
    const tracer = b.tracers[b.current];
    const result = tracer.down(local(event));
    if (result === 'done') {
      strokeDone();
      return;
    }
    if (result === 'start') {
      event.preventDefault();
      try { $('trace-board').setPointerCapture(event.pointerId); } catch { /* a pointer the page did not see begin */ }
    }
  }

  function move(event) {
    const b = board;
    if (!b || !b.writing || b.current >= b.templates.length) return;
    const tracer = b.tracers[b.current];
    if (!tracer.active) return;
    const result = tracer.move(local(event));
    if (result === 'off') {
      if (performance.now() - slipAt > 1200) sound.buzz();
      slipAt = performance.now();
    }
    if (result === 'done') {
      strokeDone();
      return;
    }
    b.shown[b.current] = tracer.fraction;
    b.painter.paint(b.shown, INK);
    draw();
  }

  function up() {
    const b = board;
    if (!b || !b.writing || b.current >= b.templates.length) return;
    const tracer = b.tracers[b.current];
    if (!tracer.active) return;
    if (tracer.up() === 'done') strokeDone();
    else draw();
  }

  async function strokeDone() {
    const b = board;
    const mine = run;
    const i = b.current;
    b.shown[i] = 2;
    b.painter.paint(b.shown, INK);
    b.current += 1;
    sound.tick();
    const letter = b.info.strokes[i].letter;
    const next = b.info.strokes[b.current];
    const said = !next || next.letter !== letter ? sound.play(b.pieces[letter].clip) : Promise.resolve();
    draw();
    if (b.current < b.templates.length) return;
    b.writing = false;
    /* the last letter's sound, a gap, the chime, the word, and the word
       seen a while */
    await said;
    await delay(PACE.GAP);
    if (mine !== run) return;
    sound.chime();
    await delay(PACE.AFTER_CHIME);
    if (mine !== run) return;
    await sayWord(b.entry);
    await delay(PACE.HOLD);
    if (mine !== run) return;
    at += 1;
    if (at < words.length) show(false);
    else finished?.();
  }

  const surface = $('trace-board');
  surface.addEventListener('pointerdown', down);
  surface.addEventListener('pointermove', move);
  surface.addEventListener('pointerup', up);
  surface.addEventListener('pointercancel', up);

  /* A turn of the tablet: the same word at the new size, nothing lost. */
  let resizing = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => {
      const b = board;
      if (!b || $('view-trace').hidden) return;
      /* while the word writes itself, start the new board afresh (the
         self-writing stops; nothing has been traced yet) */
      if (!b.writing) {
        build(b.entry);
        draw();
        return;
      }
      const fractions = b.tracers.map((t, i) => (b.shown[i] >= 2 ? 2 : t.fraction));
      build(b.entry, { current: b.current, writing: b.writing, said: b.said, fractions });
      draw();
    }, 200);
  });

  /* Whether a word has its tracing strokes (the reading path asks). */
  async function has(word) {
    await load();
    return Boolean(data.words[word]);
  }

  return { start, stop, has, get board() { return board; } };
})();
