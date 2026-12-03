/* The three games of التَّرْتِيبُ (ordering.html), the first activity of the
   door الْوَقْتُ وَالزَّمَنُ (the father's request of 2026-12-02; the plan and
   his decisions are in docs/time-plan.md), one page, order.html?g=<game>,
   over the sequences of time-words.js:

   - first, أَيُّهُمَا أَوَّلًا؟: two pictures of one sequence; he puts the one
     that happens first in the first place, and the other goes to the second;
   - near, الصُّورَةُ النَّاقِصَةُ: one picture stands in its place, with an empty
     place before it or after it, and the question says which: «مَاذَا يَحْدُثُ
     قَبْلَ هَذَا؟» or «… بَعْدَ هَذَا؟»; the wrong pictures offered are only
     those on the other side of it, so exactly one is right;
   - all, رَتِّبِ الصُّوَرَ: the whole sequence, shuffled, into its places.

   One way of playing for all three: numbered empty places, read from right
   to left like the words (the first on the right), filled one after another
   (the one to fill breathes in gold), and the pictures under them. A
   picture is tapped, or dragged and let go over the places; it goes to the
   place that is next, if it belongs there, else it wobbles with the buzzer
   (a vibration on glass) and goes back: nothing is lost. When a sequence is
   whole, a chime, and it is told in order, each place lit while its words
   are said: «أَوَّلًا …، ثُمَّ …، وَأَخِيرًا …».

   Five levels (TIME_LEVELS), all open; the one to play next breathes and a
   finished one shows a tick. A level is one round per sequence, in a new
   order each time. After the last, أحسنت. Kept as
   { v: 1, first: [levels], near: [...], all: [...] } under `time`.

   Dialect: a round speaks one dialect, whole (as in أَيْنَ؟): Egyptian when
   the switch is on Egyptian, the sequence is not Fusha only, and every clip
   the round says (the question, the joining words, each step) is recorded
   in Egyptian with its Egyptian text; then every text of the round shows in
   Egyptian. Any other round is all Fusha, text and voice. A sequence marked
   fusha (the prayer, wudu, the prayer times, the story) is always Fusha.

   The pace is the father's rule of 2026-12-02 (no "train of sounds"): a new
   screen settles before its first sound, no sound starts before the one
   before it has ended and a gap has passed, a place is lit exactly while its
   words are said, and a finished round is held before the next. A clip not
   recorded yet stays silent for as long as a recorded one would take.

   On localhost, window.orderGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'time';
  const DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arabic = (n) => String(n).replace(/\d/g, (d) => DIGITS[d]);
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const picture = (step) => `images/${step.picture}.webp`;
  const touch = matchMedia('(pointer: coarse)').matches;

  const asked = new URLSearchParams(location.search).get('g');
  const MODE = TIME_GAMES[asked] ? asked : 'all';
  const GAME = TIME_GAMES[MODE];
  document.title = GAME.title;

  /* The pace, in milliseconds. `least`: how long a clip not recorded yet
     holds its place, so the lighting can be seen before the recordings exist. */
  const PACE = { settle: 700, gap: 450, join: 120, after: 350, hold: 1600, back: 380, least: { line: 1400, name: 1000, join: 500 } };

  /* Only the sequences whose pictures are made; a level with none is left out. */
  const LEVELS = TIME_LEVELS
    .map((list, i) => ({ n: i + 1, list: list.filter((s) => !s.pending) }))
    .filter((level) => level.list.length);

  /* The Egyptian text of a recording the site already had (the building
     game's parts, the car factory's), from the cards (egyptian.json). */
  let egyptian = {};
  fetch('/egyptian.json').then((r) => (r.ok ? r.json() : {})).then((all) => { egyptian = all || {}; }).catch(() => {});

  /* Every clip the door can say, so the page's dialect switch is there from the start. */
  sound.uses([
    ...Object.values(TIME_LINES).map((line) => line.clip),
    ...LEVELS.flatMap((level) => level.list.flatMap((s) => s.steps.map((step) => step.clip))),
  ]);

  /* ---------- what is kept ---------- */
  let saved = read();
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (value && value.v === 1) return { v: 1, first: value.first || [], near: value.near || [], all: value.all || [] };
    } catch { /* nothing readable */ }
    return { v: 1, first: [], near: [], all: [] };
  }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private browsing */ }
  }
  const done = () => saved[MODE];

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  const views = { map: $('view-map'), play: $('view-play'), done: $('view-done') };
  function show(name) {
    for (const [key, el] of Object.entries(views)) el.hidden = key !== name;
    document.body.classList.toggle('time-full', name !== 'map');
    fit();
  }

  /* ---------- speaking ---------- */
  let token = 0; // each new round or screen; what an older one planned is dropped
  let talk = Promise.resolve();
  let eg = false; // this round speaks Egyptian

  const textOf = (entry) => (eg ? entry.masri || egyptian[entry.clip] : entry.text);
  /* Says a clip after whatever is being said has ended and a gap has passed.
     `kind` sets how long a clip not recorded yet holds its place. */
  function say(clip, kind, gap = PACE.gap) {
    const mine = token;
    talk = talk.then(async () => {
      if (mine !== token) return;
      const name = eg ? `${clip}-masri` : clip;
      const buffer = await sound.buffer(name);
      if (mine !== token) return;
      if (buffer) await sound.play(name);
      else await wait(PACE.least[kind]);
      if (mine === token && gap) await wait(gap);
    });
    return talk;
  }
  function hush() {
    token += 1;
    talk = Promise.resolve();
    sound.stop();
  }

  /* Whether a round can be said in Egyptian: see the note at the top. */
  async function dialectFor(sequence, clips, entries) {
    if (sequence.fusha || sound.dialect() !== 'masri') return false;
    const yes = await Promise.all(clips.map((clip) => sound.masri(clip)));
    return yes.every(Boolean) && entries.every((entry) => entry.masri || egyptian[entry.clip]);
  }

  /* ---------- the map ---------- */
  function showMap() {
    hush();
    show('map');
    $('map-title').textContent = GAME.title;
    const box = $('levels');
    box.textContent = '';
    const next = LEVELS.find((level) => !done().includes(level.n));
    for (const level of LEVELS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'time-level';
      card.classList.toggle('done', done().includes(level.n));
      card.classList.toggle('next', level === next);
      const pics = level.list.slice(0, 4).map((s) => s.steps[0]);
      card.innerHTML = `<span class="time-level-num">${arabic(level.n)}</span><span class="time-level-pics">${
        pics.map((step) => `<img src="${picture(step)}" alt="" loading="lazy">`).join('')}</span>`;
      card.addEventListener('click', () => begin(level));
      box.append(card);
    }
  }

  /* ---------- a level ---------- */
  let level = null;
  let rounds = [];
  let at = 0;
  let round = null; // { sequence, places: [{ step, fixed }], tray: [step], fill: [place index], line }
  let busy = false;

  function begin(chosen) {
    level = chosen;
    const sequences = shuffle(level.list);
    const sides = shuffle(sequences.map((_, i) => (i % 2 ? 'after' : 'before')));
    rounds = sequences.map((sequence, i) => plan(sequence, sides[i]));
    at = 0;
    for (const s of level.list) sound.preload(s.steps.map((step) => step.clip));
    show('play');
    play();
  }

  /* One round of the game for a sequence. */
  function plan(sequence, side) {
    const steps = sequence.steps;
    const n = steps.length;
    if (MODE === 'first') {
      // The first and the last in the first two levels; later any two, often side by side.
      let i = 0;
      let j = n - 1;
      if (level.n > 2) {
        i = Math.floor(Math.random() * (n - 1));
        j = Math.random() < 0.6 ? i + 1 : i + 1 + Math.floor(Math.random() * (n - 1 - i));
      }
      return { sequence, places: [{ step: steps[i] }, { step: steps[j] }], tray: shuffle([steps[i], steps[j]]), fill: [0], line: 'first' };
    }
    if (MODE === 'near') {
      // The picture shown is never the first or the last, so that there is
      // always a step on the other side to offer as a wrong choice.
      const a = 1 + Math.floor(Math.random() * (n - 2));
      if (side === 'before') {
        const wrong = shuffle(steps.slice(a + 1)).slice(0, 3);
        return { sequence, places: [{ step: steps[a - 1] }, { step: steps[a], fixed: true }], tray: shuffle([steps[a - 1], ...wrong]), fill: [0], line: 'before' };
      }
      const wrong = shuffle(steps.slice(0, a)).slice(0, 3);
      return { sequence, places: [{ step: steps[a], fixed: true }, { step: steps[a + 1] }], tray: shuffle([steps[a + 1], ...wrong]), fill: [1], line: 'after' };
    }
    let tray = shuffle(steps);
    while (tray.every((step, i) => step === steps[i])) tray = shuffle(steps);
    return { sequence, places: steps.map((step) => ({ step })), tray, fill: steps.map((_, i) => i), line: 'order' };
  }

  function dots() {
    const box = $('dots');
    box.textContent = '';
    rounds.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'time-dot';
      dot.classList.toggle('done', i < at);
      dot.classList.toggle('now', i === at);
      box.append(dot);
    });
  }

  /* The joining words of a told sequence: first, then, and last. */
  function joiner(i, n) {
    if (i === 0) return TIME_LINES.firstly;
    if (i === n - 1 && n >= 3) return TIME_LINES.lastly;
    return TIME_LINES.then;
  }

  async function play() {
    hush();
    const mine = token;
    round = rounds[at];
    busy = false;
    dots();
    const line = TIME_LINES[round.line];
    const n = round.places.length;
    const joins = round.places.map((_, i) => joiner(i, n));
    const steps = round.places.map((place) => place.step);
    $('line').classList.add('wait');
    build();
    eg = await dialectFor(round.sequence, [line.clip, ...joins.map((j) => j.clip), ...steps.map((s) => s.clip)], steps);
    if (mine !== token) return;
    dress();
    await wait(PACE.settle);
    if (mine !== token) return;
    // The question is said at the first round of a level and whenever it changes
    // (before and after take turns); a tap on it says it again.
    const before = at > 0 ? rounds[at - 1].line : '';
    if (at === 0 || before !== round.line) await say(line.clip, 'line');
  }

  /* The texts of the round, in its dialect. */
  function dress() {
    const line = $('line');
    line.textContent = textOf(TIME_LINES[round.line]);
    line.classList.remove('wait');
    if (eg) line.setAttribute('lang', 'arz'); else line.removeAttribute('lang');
    round.places.forEach((place, i) => {
      const name = $('slots').children[i] && $('slots').children[i].querySelector('.time-name');
      if (name && place.shown) name.textContent = textOf(place.step);
    });
  }
  addEventListener('dialectchange', () => {
    if (!round || views.play.hidden) return;
    const n = round.places.length;
    const steps = round.places.map((place) => place.step);
    dialectFor(round.sequence, [TIME_LINES[round.line].clip, ...round.places.map((_, i) => joiner(i, n).clip), ...steps.map((s) => s.clip)], steps)
      .then((yes) => { eg = yes; dress(); });
  });

  /* The places and the pictures of a round. */
  function build() {
    const slots = $('slots');
    const tray = $('tray');
    slots.textContent = '';
    tray.textContent = '';
    round.places.forEach((place, i) => {
      const slot = document.createElement('div');
      slot.className = 'time-slot';
      slot.innerHTML = `<div class="time-place">${arabic(i + 1)}</div><span class="time-name"></span>`;
      slot.querySelector('.time-place').addEventListener('click', () => {
        if (place.shown && !busy) say(place.step.clip, 'name', 0);
      });
      slots.append(slot);
      place.shown = false;
      if (place.fixed) put(i, false);
    });
    round.tray.forEach((step) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'time-card';
      card.innerHTML = `<img src="${picture(step)}" alt="" draggable="false">`;
      card.step = step;
      hold(card);
      tray.append(card);
    });
    glow();
    fit();
  }

  /* The place to fill now breathes. */
  const nextPlace = () => round.fill.find((i) => !round.places[i].shown);
  function glow() {
    const next = nextPlace();
    [...$('slots').children].forEach((slot, i) => slot.querySelector('.time-place').classList.toggle('next', i === next && !busy));
  }

  /* A picture shown in its place, with its number and its words. */
  function put(i, speak) {
    const place = round.places[i];
    const box = $('slots').children[i].querySelector('.time-place');
    box.classList.remove('next');
    box.classList.add('full');
    box.innerHTML = `<img src="${picture(place.step)}" alt=""><span class="time-num">${arabic(i + 1)}</span>`;
    place.shown = true;
    const name = $('slots').children[i].querySelector('.time-name');
    name.textContent = textOf(place.step);
    if (speak) say(place.step.clip, 'name');
  }

  /* ---------- moving a picture ---------- */
  function flyer(card) {
    const r = card.getBoundingClientRect();
    const fly = document.createElement('div');
    fly.className = 'time-fly';
    fly.innerHTML = `<img src="${picture(card.step)}" alt="">`;
    Object.assign(fly.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    document.body.append(fly);
    return fly;
  }
  function glide(fly, rect, ms = PACE.back) {
    return new Promise((done) => {
      fly.style.transition = `left ${ms}ms ease, top ${ms}ms ease, width ${ms}ms ease, height ${ms}ms ease`;
      requestAnimationFrame(() => Object.assign(fly.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` }));
      setTimeout(done, ms + 30);
    });
  }

  /* A picture is offered to the place that is next. */
  async function offer(card, fly) {
    if (busy) {
      if (fly) { await glide(fly, card.getBoundingClientRect()); fly.remove(); card.classList.remove('gone'); }
      return;
    }
    const i = nextPlace();
    if (i === undefined) return;
    const place = round.places[i];
    if (card.step !== place.step) {
      if (fly) { await glide(fly, card.getBoundingClientRect()); fly.remove(); }
      card.classList.remove('gone', 'wobble');
      void card.offsetWidth;
      card.classList.add('wobble');
      if (MODE === 'near') card.classList.add('wrong');
      sound.wrong();
      return;
    }
    const mine = token;
    const last = round.fill.every((k) => k === i || round.places[k].shown);
    if (last) busy = true;
    const target = $('slots').children[i].querySelector('.time-place');
    const moving = fly || flyer(card);
    card.classList.add('gone');
    await glide(moving, target.getBoundingClientRect(), 320);
    moving.remove();
    if (mine !== token) return;
    put(i, MODE === 'all' && !last);
    glow();
    if (!last) return;
    // The second picture of «which first» goes to its place by itself.
    if (MODE === 'first') {
      const other = [...$('tray').children].find((c) => c !== card);
      await wait(PACE.after);
      if (mine !== token) return;
      const f2 = flyer(other);
      other.classList.add('gone');
      await glide(f2, $('slots').children[1].querySelector('.time-place').getBoundingClientRect(), 420);
      f2.remove();
      if (mine !== token) return;
      put(1, false);
    }
    // In «the missing picture» the other offers fade away.
    if (MODE === 'near') for (const c of $('tray').children) if (c !== card) c.classList.add('wrong');
    finish(mine);
  }

  /* The sequence is whole: a chime, then it is told in order. */
  async function finish(mine) {
    await talk; // the last name said in «put the pictures in order»
    if (mine !== token) return;
    await wait(PACE.after);
    sound.chime();
    await wait(900);
    const n = round.places.length;
    const boxes = [...$('slots').children].map((slot) => slot.querySelector('.time-place'));
    for (let i = 0; i < n; i++) {
      if (mine !== token) return;
      boxes[i].classList.add('lit');
      await say(joiner(i, n).clip, 'join', PACE.join);
      await say(round.places[i].step.clip, 'name', 0);
      boxes[i].classList.remove('lit');
      await wait(PACE.gap);
    }
    if (mine !== token) return;
    await wait(PACE.hold);
    if (mine !== token) return;
    at += 1;
    if (at >= rounds.length) end();
    else play();
  }

  /* A tap offers a picture; a drag carries it, and letting go over the places offers it. */
  function hold(card) {
    card.addEventListener('pointerdown', (down) => {
      if (busy || card.classList.contains('gone') || card.classList.contains('wrong')) return;
      down.preventDefault();
      const start = { x: down.clientX, y: down.clientY };
      const rect = card.getBoundingClientRect();
      const lift = down.pointerType === 'touch' || touch ? rect.height * 0.45 : 0; // on glass it rides above the finger
      let fly = null;
      const move = (e) => {
        if (e.pointerId !== down.pointerId) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!fly && Math.hypot(dx, dy) < 8) return;
        if (!fly) {
          fly = flyer(card);
          card.classList.add('gone', 'dragging');
        }
        fly.style.transition = 'none';
        fly.style.left = `${rect.left + dx}px`;
        fly.style.top = `${rect.top + dy - lift}px`;
      };
      const up = (e) => {
        if (e.pointerId !== down.pointerId) return;
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        card.classList.remove('dragging');
        if (!fly) {
          if (e.type === 'pointerup') offer(card, null);
          return;
        }
        const over = $('slots').getBoundingClientRect();
        const r = fly.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const near = cx > over.left - 30 && cx < over.right + 30 && cy > over.top - 30 && cy < over.bottom + 30;
        if (near && e.type === 'pointerup') offer(card, fly);
        else glide(fly, card.getBoundingClientRect()).then(() => { fly.remove(); card.classList.remove('gone'); });
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    });
  }

  $('line').addEventListener('click', () => {
    if (round && !busy) say(TIME_LINES[round.line].clip, 'line', 0);
  });

  /* ---------- the end of a level ---------- */
  async function end() {
    hush();
    const mine = token;
    if (!done().includes(level.n)) done().push(level.n);
    write();
    eg = false;
    show('done');
    const after = LEVELS[LEVELS.indexOf(level) + 1];
    $('to-next').hidden = !after;
    sound.chime();
    await wait(600);
    if (mine === token) say('well-done', 'name', 0);
  }
  $('to-map').addEventListener('click', showMap);
  $('to-next').addEventListener('click', () => {
    const after = LEVELS[LEVELS.indexOf(level) + 1];
    if (after) begin(after);
  });

  /* ---------- sizes ---------- */
  /* The cards take the largest size that lets the places (with their words
     under them) and the pictures fit the room under the question, keeping the
     places in one row when that costs little. */
  function fit() {
    if (views.play.hidden) return;
    const stage = $('stage');
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const nS = $('slots').children.length;
    const nT = $('tray').children.length;
    if (!W || !H || !nS) return;
    const gap = Math.max(8, Math.min(18, W * 0.022));
    const NAME = 0.34;
    let best = null;
    for (let cs = 1; cs <= nS; cs++) {
      for (let ct = 1; ct <= Math.max(1, nT); ct++) {
        const rs = Math.ceil(nS / cs);
        const rt = nT ? Math.ceil(nT / ct) : 0;
        const byWidth = Math.min((W - (cs - 1) * gap) / cs, nT ? (W - (ct - 1) * gap) / ct : Infinity);
        const byHeight = (H - gap * 3 - (rs - 1) * gap - Math.max(0, rt - 1) * gap) / (rs * (1 + NAME) + rt);
        const s = Math.min(byWidth, byHeight, 280);
        const score = s * (1 - 0.1 * (rs - 1)) * (1 - 0.03 * (rt - 1));
        if (!best || score > best.score) best = { score, s, cs, ct };
      }
    }
    const size = `${Math.floor(best.s)}px`;
    for (const [el, cols] of [[$('slots'), best.cs], [$('tray'), best.ct]]) {
      el.style.setProperty('--cols', Math.min(cols, Math.max(1, el.children.length)));
      el.style.setProperty('--card', size);
      el.style.setProperty('--gap', `${gap}px`);
    }
  }
  addEventListener('resize', fit);
  if (typeof ResizeObserver === 'function') new ResizeObserver(fit).observe($('stage'));

  showMap();

  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    window.orderGame = {
      MODE, LEVELS, begin, showMap, end, plan,
      state: () => ({ level: level && level.n, at, rounds: rounds.length, eg, busy, sequence: round && round.sequence.id, places: round && round.places.map((p) => ({ step: p.step.clip, shown: p.shown, fixed: !!p.fixed })), tray: round && round.tray.map((s) => s.clip), saved }),
      /* The picture that belongs in the place that is next, offered as a tap would. */
      answer: () => { const i = nextPlace(); const card = [...$('tray').children].find((c) => c.step === round.places[i].step); offer(card, null); },
      wrongOne: () => { const i = nextPlace(); const card = [...$('tray').children].find((c) => c.step !== round.places[i].step && !c.classList.contains('gone')); if (card) offer(card, null); return !!card; },
      card: (k) => $('tray').children[k],
    };
  }
})();
