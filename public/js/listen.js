/* مَا هَذَا الصَّوْتُ؟, the first game of the sounds door (the father's request
   of 2026-12-01; plan and answers in docs/sounds-plan.md). Six levels of
   seven sounds (SOUND_LEVELS in sounds-words.js), one after another: a level
   opens when the one before it is finished, and a finished one can be played
   again.

   A level has three parts, in the order the father set:
   1. the sound, then the picture: a sound plays and he picks its picture
      among three (four from level three, where the screen has room); only
      then the name shows, in gold where the question was, and is said;
   2. the name, then the picture: the name shows and is said, he picks its
      picture, and the sound plays (the father: "as long as it comes after
      the sound then picture base");
   3. the revision: the seven pictures with their names; a tap plays the
      sound, then the name.
   A wrong picture wobbles with the buzzer (a vibration on touch devices) and
   stays faded; nothing is lost. The other pictures of a question come from
   this level and the ones before it, mostly this one, so the new sounds are
   set against each other. Fusha only, text and voice: the page never calls
   say(), so no Egyptian clip plays and no dialect switch shows.

   One voice at a time (the father, 2026-12-06): a line said, a name said
   after a right answer and a card of the revision tapped each hold the
   voice until they have ended; meanwhile the pictures fade to grey, a
   speaker pulses beside what is said, and a tap on something faded makes it
   bounce (sound.speak, sound.lock). The question itself, the sound or the
   name to find, may be answered while it is asked, as before: its speaker
   pulses on the listen button, and only a tap on that button waits for it.

   Kept as { v: 1, done: [levels] } under `listen`. On localhost,
   window.listenGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'listen';
  const DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const arabic = (n) => String(n).replace(/\d/g, (d) => DIGITS[d]);
  const picture = (s) => `images/${s.picture}.webp`;
  /* Never in one question: pictures too alike for a 4-year-old. */
  const APART = [['horse', 'gallop']];
  const apart = (a, b) => APART.some((pair) => pair.includes(a) && pair.includes(b));
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));

  let files = {};
  const ready = soundFiles().then((found) => { files = found; });
  const playSound = (s, how = {}) => (files[s.id] ? sound.speak(files[s.id], { shaped: true, max: s.max || 5, ...how }) : Promise.resolve());
  /* A recording that is not made yet stays silent; the game waits as if it had played. */
  const sayTimed = (clip, least, how = {}) => sound.speak(clip, { least, ...how });
  /* The question, the sound or the name to find: it may be answered while it
     is asked, so it holds no lock; a tap on the listen button waits for it. */
  let asking = 0;
  function ask(playing) {
    const mine = ++asking;
    playing.then(() => { if (mine === asking) asking = 0; });
  }

  let saved = read();
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (value && value.v === 1 && Array.isArray(value.done)) return value;
    } catch { /* nothing readable */ }
    return { v: 1, done: [] };
  }
  function write() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private browsing */ }
  }
  const reached = () => Math.min(SOUND_LEVELS.length, Math.max(0, ...saved.done) + 1);

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  const views = { map: $('view-map'), play: $('view-play'), review: $('view-review') };
  function show(name) {
    for (const [key, el] of Object.entries(views)) el.hidden = key !== name;
    document.body.classList.toggle('sounds-full', name !== 'map');
    fit();
  }

  /* ---------- the map ---------- */
  function showMap() {
    token += 1;
    sound.hush();
    show('map');
    const box = $('levels');
    box.textContent = '';
    SOUND_LEVELS.forEach((list, i) => {
      const n = i + 1;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'sound-level';
      card.disabled = n > reached();
      card.classList.toggle('done', saved.done.includes(n));
      card.classList.toggle('next', n === reached() && !saved.done.includes(n));
      card.innerHTML = `<span class="sound-level-num">${arabic(n)}</span><span class="sound-level-pics">${
        list.slice(0, 4).map((s) => `<img src="${picture(s)}" alt="" loading="lazy">`).join('')}</span>`;
      card.addEventListener('click', () => begin(n));
      box.append(card);
    });
  }
  $('map-title').addEventListener('click', (event) => {
    if (!sound.listenFirst(event)) sound.speak(SOUND_LINES.what.clip, { el: $('map-title'), least: 900 });
  });

  /* ---------- a level ---------- */
  let level = 1;
  let plan = [];
  let at = 0;
  let busy = false;
  let token = 0;
  let shownChoices = [];

  function begin(n) {
    sound.hush();
    level = n;
    const list = SOUND_LEVELS[n - 1];
    plan = [...shuffle(list).map((s) => ({ kind: 'sound', s })), ...shuffle(list).map((s) => ({ kind: 'name', s }))];
    at = 0;
    show('play');
    ready.then(() => {
      sound.preload(list.map((s) => files[s.id]).filter(Boolean));
      sound.preload(list.map((s) => soundName(s.id)));
      round();
    });
  }

  /* How many pictures a question shows: three, four from level three when
     the screen is big enough for four. */
  function howMany() {
    const box = $('choices');
    const roomy = Math.min(box.clientWidth, innerWidth) >= 560 && innerHeight >= 520;
    return level >= 3 && roomy ? 4 : 3;
  }

  function pickOthers(target, n) {
    const pool = SOUNDS.filter((x) => x.level <= level && x.id !== target.id && !apart(x.id, target.id));
    const same = shuffle(pool.filter((x) => x.level === level));
    const before = shuffle(pool.filter((x) => x.level < level));
    const out = [];
    if (before.length) out.push(before.shift()); // one known sound among the new ones
    for (const x of [...same, ...before]) {
      if (out.length >= n - 1) break;
      if (!out.includes(x) && !out.some((y) => apart(x.id, y.id))) out.push(x);
    }
    return out;
  }

  function dots() {
    const box = $('dots');
    box.textContent = '';
    plan.forEach((step, i) => {
      const dot = document.createElement('span');
      dot.className = 'sound-dot';
      if (i === 7) dot.classList.add('half');
      dot.classList.toggle('done', i < at);
      dot.classList.toggle('now', i === at);
      box.append(dot);
    });
  }

  function setLine(text, answer) {
    const line = $('line');
    line.textContent = text;
    line.classList.toggle('answer', !!answer);
    line.classList.toggle('long', text.length > 22);
  }

  function round() {
    const mine = ++token;
    const step = plan[at];
    const s = step.s;
    busy = false;
    dots();
    const box = $('choices');
    box.textContent = '';
    shownChoices = shuffle([s, ...pickOthers(s, howMany())]);
    for (const x of shownChoices) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'sound-choice voice-wait';
      card.dataset.id = x.id;
      card.innerHTML = `<img src="${picture(x)}" alt="">`;
      card.addEventListener('click', (event) => choose(card, x, event));
      box.append(card);
    }
    fit();
    const first = at === 0 || at === 7;
    // The question waits for anything a tap set saying meanwhile.
    let intro = sound.quiet();
    if (step.kind === 'sound') {
      setLine(SOUND_LINES.what.name, false);
      if (first) intro = intro.then(() => sayTimed(SOUND_LINES.what.clip, 300, { el: $('line'), gap: 0 })).then(() => wait(250));
      intro.then(() => { if (mine === token) ask(playSound(s, { el: $('listen'), self: true, free: true })); });
    } else {
      if (first) {
        setLine(SOUND_LINES.pick.name, false);
        intro = intro.then(() => sayTimed(SOUND_LINES.pick.clip, 900, { el: $('line'), gap: 0 })).then(() => wait(300));
      }
      intro.then(() => {
        if (mine !== token) return;
        setLine(s.name, false);
        ask(sound.speak(soundName(s.id), { el: $('line'), free: true }));
      });
    }
  }

  $('listen').addEventListener('click', (event) => {
    const step = plan[at];
    if (!step || views.play.hidden || sound.listenFirst(event)) return;
    if (asking) {
      sound.nudge(event);
      return;
    }
    if (busy) playSound(step.s, { el: $('listen'), self: true });
    else if (step.kind === 'sound') ask(playSound(step.s, { el: $('listen'), self: true, free: true }));
    else ask(sound.speak(soundName(step.s.id), { el: $('line'), free: true }));
  });

  function choose(card, x, event) {
    const step = plan[at];
    if (!step || busy || card.classList.contains('wrong')) return;
    if (event && sound.listenFirst(event)) return;
    if (x.id !== step.s.id) {
      card.classList.remove('wobble');
      void card.offsetWidth;
      card.classList.add('wrong', 'wobble');
      sound.wrong();
      return;
    }
    busy = true;
    const mine = token;
    card.classList.add('right');
    for (const other of $('choices').children) if (other !== card) other.classList.add('faded');
    sound.hush();
    asking = 0;
    sound.chime();
    let after;
    // The voice is held from the right answer: the name, or the sound, follows the chime.
    let free;
    if (step.kind === 'sound') {
      setLine(x.name, true);
      free = sound.lock($('line'));
      after = wait(350).then(() => sayTimed(soundName(x.id), 1400, { el: $('line') }));
    } else {
      free = sound.lock(card, { corner: true });
      after = wait(350).then(() => playSound(x, { el: card, corner: true })).then(() => wait(300));
    }
    after.then(free);
    after.then(() => wait(700)).then(() => {
      if (mine !== token) return;
      at += 1;
      if (at >= plan.length) review();
      else round();
    });
  }

  /* ---------- the revision ---------- */
  function review() {
    const mine = ++token;
    if (!saved.done.includes(level)) saved.done.push(level);
    write();
    show('review');
    $('review-line').textContent = SOUND_LINES.review.name;
    const box = $('review');
    box.textContent = '';
    for (const s of SOUND_LEVELS[level - 1]) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'sound-card voice-wait';
      card.innerHTML = `<img src="${picture(s)}" alt=""><span class="sound-card-name">${s.name}</span>`;
      card.addEventListener('click', (event) => {
        if (sound.listenFirst(event)) return;
        const tap = ++token;
        for (const other of box.children) other.classList.toggle('playing', other === card);
        // The sound and then its name hold the voice, its speaker on the card's corner.
        const free = sound.lock(card, { corner: true });
        playSound(s).then(() => (tap === token ? wait(250).then(() => sound.speak(soundName(s.id), { least: 900 })) : null))
          .then(() => {
            free();
            if (tap === token) card.classList.remove('playing');
          });
      });
      box.append(card);
    }
    $('to-next').hidden = level >= SOUND_LEVELS.length;
    fit();
    sound.chime();
    // The praise and the line hold the voice: the cards wait for them.
    const free = sound.lock();
    wait(500).then(() => (mine === token ? sayTimed('well-done', 900) : null))
      .then(() => (mine === token ? sound.speak(SOUND_LINES.review.clip, { el: $('review-line'), least: 1200 }) : null))
      .then(free);
  }
  $('review-line').addEventListener('click', (event) => {
    if (!sound.listenFirst(event)) sound.speak(SOUND_LINES.review.clip, { el: $('review-line'), least: 1200 });
  });
  $('to-map').addEventListener('click', showMap);
  $('to-next').addEventListener('click', () => begin(Math.min(level + 1, SOUND_LEVELS.length)));

  /* ---------- sizes ---------- */
  /* The pictures take the largest square that lets all of them fit the room
     left under the question, in as many rows as suits the screen. */
  function layout(box, n, caption) {
    const width = box.clientWidth;
    const height = box.clientHeight;
    if (!width || !height) return;
    const gap = Math.max(10, Math.min(22, width * 0.025));
    let best = 0;
    let cols = n;
    for (let c = 1; c <= n; c++) {
      const rows = Math.ceil(n / c);
      const size = Math.min((width - (c - 1) * gap) / c, ((height - (rows - 1) * gap) / rows) / caption);
      if (size > best) { best = size; cols = c; }
    }
    box.style.setProperty('--cols', cols);
    box.style.setProperty('--card', `${Math.floor(Math.min(best, 420))}px`);
    box.style.setProperty('--gap', `${gap}px`);
  }
  function fit() {
    if (!views.play.hidden) layout($('choices'), $('choices').children.length || 3, 1);
    if (!views.review.hidden) layout($('review'), $('review').children.length || 7, 1.3);
  }
  addEventListener('resize', fit);
  if (typeof ResizeObserver === 'function') {
    const watch = new ResizeObserver(fit);
    watch.observe($('choices'));
    watch.observe($('review'));
  }

  showMap();

  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    window.listenGame = {
      begin, showMap, review,
      state: () => ({ level, at, step: plan[at] && { kind: plan[at].kind, id: plan[at].s.id }, choices: shownChoices.map((x) => x.id), saved }),
      answer: () => { const id = plan[at].s.id; const card = [...$('choices').children].find((c) => c.dataset.id === id); card.click(); },
      files: () => files,
    };
  }
})();
