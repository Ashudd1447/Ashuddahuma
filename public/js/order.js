/* التَّرْتِيبُ, putting the pictures of a sequence in order, the first
   activity of the door الْوَقْتُ وَالزَّمَنُ (the father's request of
   2026-12-02; the plan and his decisions are in docs/time-plan.md), over the
   sequences of time-words.js. It was one of three games; on 2026-12-06 he
   kept only this one ("I don't see value added over رتب الصور"), so the
   door's card opens it directly.

   Numbered empty places, read from right to left like the words (the first
   on the right), filled one after another (the one to fill breathes in
   gold), and the sequence's pictures, shuffled, under them. A picture is
   tapped, or dragged and let go over the places; it goes to the place that is
   next if it belongs there, and its name shows and is said, the last one
   too; else it wobbles with the buzzer (a vibration on glass) and goes back:
   nothing is lost. When the sequence is whole, a chime, and the next round.
   Nothing is said twice (his rule of 2026-12-06: a name is heard as its card
   is put, not again when all are in place); a tap on a placed card says its
   name again.

   Over the round, its title (the sequence's `topic`: «الْوُضُوءُ»,
   «فِي الْحَقْلِ»), what is put in order without giving the order away (his
   request of 2026-12-06), shown and said as each round opens; under it the
   line «رَتِّبِ الصُّوَرَ», said after the title at a level's first round. A
   tap on either says it again. On either side of them, the arrows (his
   request of 2026-12-06): the sequence before (on the right) and the next
   (green, on the left), whatever happened, through every sequence of every
   level, a level's last leading to the next level's first. A sequence
   returned to is played again from its start; the order of a level's
   sequences is kept while the page is open.

   Five levels (TIME_LEVELS), all open; the one to play next breathes and a
   finished one shows a tick (every one of its sequences put in order). A
   level is one round per sequence, in a new order each time it is opened from
   the map. After the last, أحسنت. Kept as { v: 1, all: [levels] }
   under `time` (older saves also held the two games he dropped).

   Dialect: a round speaks one dialect, whole (as in أَيْنَ؟): Egyptian when
   the switch is on Egyptian, the sequence is not Fusha only, and every clip
   the round says (the title, the line, each step) is recorded in Egyptian with its
   Egyptian text; then every text of the round shows in Egyptian. Any other
   round is all Fusha, text and voice. A sequence marked fusha (the prayer,
   wudu, the prayer times) is always Fusha.

   The pace is the father's rule of 2026-12-02 (no "train of sounds"): a new
   screen settles before its first sound, no sound starts before the one
   before it has ended, and a finished round is held before the next. A clip
   not recorded yet stays silent for as long as a recorded one would take.
   And while anything is being said, no tap is taken (his rule of
   2026-12-06, when three pictures tapped quickly said their three names one
   after another): a picture, the title, the line or a placed picture waits
   until the voice has ended; only the arrows, which stop it, still work.
   The lock is seen, so it never feels like a fault (his word the same
   night): the pictures waiting in the tray fade to grey while the voice
   speaks and come back in full color when it ends; a speaker beside what is
   being said (the title, the line, the name under a picture) pulses while
   it is said; and a tap on a faded picture makes that speaker bounce, with
   no buzzer, as a wrong answer would have.

   On localhost, window.orderGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'time';
  const DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arabic = (n) => String(n).replace(/\d/g, (d) => DIGITS[d]);
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const picture = (step) => `images/${step.picture}.webp`;
  const touch = matchMedia('(pointer: coarse)').matches;
  const LINE = TIME_LINES.order;
  const TITLE = 'التَّرْتِيبُ';

  /* The pace, in milliseconds. `least`: how long a clip not recorded yet
     holds its place. */
  const PACE = { settle: 700, gap: 450, after: 350, hold: 1600, back: 380, least: { line: 1400, name: 1000 } };

  /* Only the sequences whose pictures are made; a level with none is left out. */
  const LEVELS = TIME_LEVELS
    .map((list, i) => ({ n: i + 1, list: list.filter((s) => !s.pending) }))
    .filter((level) => level.list.length);

  /* The Egyptian text of a recording the site already had (the building
     game's parts, the car factory's), from the cards (egyptian.json). */
  let egyptian = {};
  fetch('/egyptian.json').then((r) => (r.ok ? r.json() : {})).then((all) => { egyptian = all || {}; }).catch(() => {});

  /* Every clip the activity can say, so the page's dialect switch is there from the start. */
  sound.uses([LINE.clip, ...LEVELS.flatMap((level) => level.list.flatMap((s) => [s.topic.clip, ...s.steps.map((step) => step.clip)]))]);

  /* ---------- what is kept ---------- */
  let saved = read();
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (value && value.v === 1 && Array.isArray(value.all)) return { v: 1, all: value.all };
    } catch { /* nothing readable */ }
    return { v: 1, all: [] };
  }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private browsing */ }
  }
  const done = () => saved.all;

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
  let speaking = false; // something is being said (or a clip not recorded yet holds its place)
  const root = document.querySelector('.time-game');
  let saying = null; // the text whose words are being said, with its speaker

  /* The lock, seen: the tray fades while anything is said. */
  function lock(on) {
    speaking = on;
    root.classList.toggle('time-hush', on);
    if (!on) mark(null);
  }
  /* The speaker beside the text being said. */
  function mark(el) {
    if (saying === el) return;
    if (saying) saying.classList.remove('saying', 'nudge');
    saying = el;
    if (el) el.classList.add('saying');
  }
  /* A tap while the voice speaks: its speaker bounces ("listen first"). */
  function nudge() {
    const el = saying || $('topic');
    el.classList.remove('nudge');
    void el.offsetWidth;
    el.classList.add('nudge');
  }

  const textOf = (entry) => (eg ? entry.masri || egyptian[entry.clip] : entry.text);
  /* Says a clip after whatever is being said has ended and a gap has passed.
     `kind` sets how long a clip not recorded yet holds its place. */
  function say(clip, kind, gap = PACE.gap, el = null) {
    const mine = token;
    talk = talk.then(async () => {
      if (mine !== token) return;
      if (el) mark(el);
      const name = eg ? `${clip}-masri` : clip;
      const buffer = await sound.buffer(name);
      if (mine !== token) return;
      if (buffer) await sound.play(name);
      else await wait(PACE.least[kind]);
      if (mine === token && gap) await wait(gap);
    });
    const mine2 = talk;
    lock(true);
    mine2.then(() => { if (talk === mine2) lock(false); });
    return talk;
  }
  function hush() {
    token += 1;
    talk = Promise.resolve();
    lock(false);
    sound.stop();
  }

  /* Whether a round can be said in Egyptian: see the note at the top. */
  async function dialectFor(sequence) {
    if (sequence.fusha || sound.dialect() !== 'masri') return false;
    const clips = [LINE.clip, sequence.topic.clip, ...sequence.steps.map((step) => step.clip)];
    const yes = await Promise.all(clips.map((clip) => sound.masri(clip)));
    return yes.every(Boolean) && [sequence.topic, ...sequence.steps].every((entry) => entry.masri || egyptian[entry.clip]);
  }

  /* ---------- the map ---------- */
  function showMap() {
    hush();
    show('map');
    $('map-title').textContent = TITLE;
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
  let round = null; // { sequence, places: [{ step, taken, shown }], tray: [step], solved }
  const plans = {}; // each level's rounds in their order, kept while the page is open
  let busy = false;

  /* A level from the map, in a new order; from an arrow (`from`), where the
     arrow leads, in the order it already had. */
  function begin(chosen, from) {
    level = chosen;
    if (!from || !plans[level.n]) plans[level.n] = shuffle(level.list).map(plan);
    rounds = plans[level.n];
    at = from ? from.at : 0;
    for (const s of level.list) sound.preload([s.topic.clip, ...s.steps.map((step) => step.clip)]);
    show('play');
    play();
  }

  /* One round: the whole sequence, shuffled so it never starts in order. */
  function plan(sequence) {
    const steps = sequence.steps;
    let tray = shuffle(steps);
    while (tray.every((step, i) => step === steps[i])) tray = shuffle(steps);
    return { sequence, places: steps.map((step) => ({ step, taken: false, shown: false })), tray, solved: false };
  }

  function dots() {
    const box = $('dots');
    box.textContent = '';
    rounds.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'time-dot';
      dot.classList.toggle('done', !!rounds[i].solved && i !== at);
      dot.classList.toggle('now', i === at);
      box.append(dot);
    });
  }

  async function play() {
    hush();
    lock(true); // until the title has been said
    const mine = token;
    // Always from its start, so one returned to by an arrow is played again.
    rounds[at] = { ...plan(rounds[at].sequence), solved: rounds[at].solved };
    round = rounds[at];
    busy = false;
    dots();
    arrows();
    $('line').classList.add('wait');
    $('topic').classList.add('wait');
    build();
    eg = await dialectFor(round.sequence);
    if (mine !== token) return;
    dress();
    mark($('topic')); // the title's speaker shows while the screen settles
    await wait(PACE.settle);
    if (mine !== token) return;
    // The title at every round; the line after it at the first round of a level.
    say(round.sequence.topic.clip, 'line', PACE.gap, $('topic'));
    if (at === 0) await say(LINE.clip, 'line', PACE.gap, $('line'));
  }

  /* The texts of the round, in its dialect. */
  function dress() {
    for (const [el, entry] of [[$('topic'), round.sequence.topic], [$('line'), LINE]]) {
      el.textContent = textOf(entry);
      el.classList.remove('wait');
      if (eg) el.setAttribute('lang', 'arz'); else el.removeAttribute('lang');
    }
    round.places.forEach((place, i) => {
      const name = $('slots').children[i] && $('slots').children[i].querySelector('.time-name');
      if (name && place.shown) name.textContent = textOf(place.step);
    });
  }
  addEventListener('dialectchange', () => {
    if (!round || views.play.hidden) return;
    dialectFor(round.sequence).then((yes) => { eg = yes; dress(); });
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
        if (speaking) { nudge(); return; }
        if (place.shown && !busy) say(place.step.clip, 'name', 0, slot.querySelector('.time-name'));
      });
      slots.append(slot);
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

  /* The place to fill next. A place is taken as soon as its picture is
     accepted, before it has flown there, so a quick second tap goes on to the
     place after it rather than buzzing. */
  const nextPlace = () => round.places.findIndex((place) => !place.taken);
  function glow() {
    const next = nextPlace();
    [...$('slots').children].forEach((slot, i) => slot.querySelector('.time-place').classList.toggle('next', i === next && !busy));
  }

  /* A picture shown in its place, with its number and its words, its name said. */
  function put(i) {
    const place = round.places[i];
    const box = $('slots').children[i].querySelector('.time-place');
    box.classList.remove('next');
    box.classList.add('full');
    box.innerHTML = `<img src="${picture(place.step)}" alt=""><span class="time-num">${arabic(i + 1)}</span>`;
    place.shown = true;
    $('slots').children[i].querySelector('.time-name').textContent = textOf(place.step);
    say(place.step.clip, 'name', PACE.gap, $('slots').children[i].querySelector('.time-name'));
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
    if (busy || speaking) {
      if (fly) { await glide(fly, card.getBoundingClientRect()); fly.remove(); card.classList.remove('gone'); }
      return;
    }
    const i = nextPlace();
    if (i < 0) return;
    if (card.step !== round.places[i].step) {
      if (fly) { await glide(fly, card.getBoundingClientRect()); fly.remove(); }
      card.classList.remove('gone', 'wobble');
      void card.offsetWidth;
      card.classList.add('wobble');
      sound.wrong();
      return;
    }
    const mine = token;
    const last = i === round.places.length - 1;
    round.places[i].taken = true;
    lock(true); // from the tap: its name is said when it lands
    if (last) busy = true;
    const target = $('slots').children[i].querySelector('.time-place');
    const moving = fly || flyer(card);
    card.classList.add('gone');
    await glide(moving, target.getBoundingClientRect(), 320);
    moving.remove();
    if (mine !== token) return;
    put(i);
    glow();
    if (last) finish(mine);
  }

  /* The sequence is whole: once the last name has been said, a chime, and the next round. */
  async function finish(mine) {
    round.solved = true;
    await talk;
    if (mine !== token) return;
    await wait(PACE.after);
    sound.chime();
    await wait(PACE.hold);
    if (mine !== token) return;
    at += 1;
    if (at >= rounds.length) end();
    else play();
  }

  /* A tap offers a picture; a drag carries it, and letting go over the places offers it. */
  function hold(card) {
    card.addEventListener('pointerdown', (down) => {
      if (speaking) { nudge(); return; }
      if (busy || card.classList.contains('gone')) return;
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

  /* ---------- the arrows ---------- */
  const neighbour = (d) => LEVELS[LEVELS.indexOf(level) + d];
  function arrows() {
    $('prev').disabled = at === 0 && !neighbour(-1);
    $('next').disabled = at === rounds.length - 1 && !neighbour(1);
  }
  function go(d) {
    if (!level) return;
    if (at + d >= 0 && at + d < rounds.length) { at += d; play(); return; }
    const other = neighbour(d);
    if (!other) return;
    if (!plans[other.n]) plans[other.n] = shuffle(other.list).map(plan);
    begin(other, { at: d > 0 ? 0 : plans[other.n].length - 1 });
  }
  $('prev').addEventListener('click', () => go(-1));
  $('next').addEventListener('click', () => go(1));

  $('line').addEventListener('click', () => {
    if (speaking) { nudge(); return; }
    if (round && !busy) say(LINE.clip, 'line', 0, $('line'));
  });
  $('topic').addEventListener('click', () => {
    if (speaking) { nudge(); return; }
    if (round && !busy) say(round.sequence.topic.clip, 'line', 0, $('topic'));
  });

  /* ---------- the end of a level ---------- */
  async function end() {
    hush();
    const mine = token;
    if (rounds.every((r) => r.solved) && !done().includes(level.n)) done().push(level.n);
    write();
    eg = false;
    show('done');
    const after = LEVELS[LEVELS.indexOf(level) + 1];
    $('to-next').hidden = !after;
    sound.chime();
    await wait(600);
    if (mine === token) say('well-done', 'name', 0, document.querySelector('.time-praise'));
  }
  $('to-map').addEventListener('click', showMap);
  $('to-next').addEventListener('click', () => {
    const after = LEVELS[LEVELS.indexOf(level) + 1];
    if (after) begin(after);
  });

  /* ---------- sizes ---------- */
  /* The cards take the largest size that lets the places (with their words
     under them) and the pictures fit the room under the line, keeping the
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
      LEVELS, begin, showMap, end, plan, go,
      state: () => ({ level: level && level.n, at, rounds: rounds.length, eg, busy, speaking, sequence: round && round.sequence.id, topic: round && $('topic').textContent, places: round && round.places.map((p) => ({ step: p.step.clip, shown: p.shown })), tray: round && round.tray.map((s) => s.clip), saved }),
      /* The picture that belongs in the place that is next, offered as a tap would. */
      answer: () => { const i = nextPlace(); const card = [...$('tray').children].find((c) => c.step === round.places[i].step); offer(card, null); },
      wrongOne: () => { const i = nextPlace(); const card = [...$('tray').children].find((c) => c.step !== round.places[i].step && !c.classList.contains('gone')); if (card) offer(card, null); return !!card; },
      card: (k) => $('tray').children[k],
    };
  }
})();
