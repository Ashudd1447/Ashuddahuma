/* أَيْنَ نَسْمَعُهُ؟, the second game of the sounds door (the father liked it,
   2026-12-01: "where does it live"). The sounds he has met in مَا هَذَا
   الصَّوْتُ؟ (soundsLearned()) that have one true place (SOUNDS[].place)
   come one at a time: the picture shows and its sound plays, and he drags it
   to the place where that sound is heard, or taps the place. Right: it goes
   into the place's corner with a chime, and the place's name is said the
   first time it takes a sound in a round. Wrong: the place wobbles with the
   buzzer and the picture stays. A pass shows each sound once, in rounds of at
   most four over two places (three from the third round when there is room),
   a dot per round; then أحسنت and a button to play again. Fusha only.

   One voice at a time (the father, 2026-12-06): the question and a place's
   name hold the voice until they have ended; meanwhile the places and the
   picture fade to grey, a speaker pulses beside what is said, and a tap on
   something faded makes it bounce (sound.speak, sound.lock). A picture's
   own sound may be answered while it plays, as before: its speaker pulses
   on the listen button, and only a tap that would play it again waits for
   it. On localhost, window.placesGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const picture = (path) => `images/${path}.webp`;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let files = {};
  const ready = soundFiles().then((found) => { files = found; });
  /* A picture's sound may be answered while it plays: it holds no lock; a
     tap that would play it again waits for it. */
  let asking = 0;
  const playSound = (s) => {
    if (!files[s.id]) return Promise.resolve();
    const mine = ++asking;
    return sound.speak(files[s.id], { shaped: true, max: s.max || 5, el: $('listen'), self: true, free: true })
      .then(() => { if (mine === asking) asking = 0; });
  };
  const sayLine = () => sound.speak(SOUND_LINES.where.clip, { el: $('line'), least: 1200 });

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* One pass, the father's word (2026-12-02: "excessive and unnecessary
     repetition"): every sound he has met that has one true place comes once,
     in short rounds of at most four, and then the pass ends with أحسنت and a
     button to play again. Before, rounds were drawn at random without end,
     so the house's seven sounds came back round after round, each round of six
     ended with أحسنت and the question was said again every time. Now the
     question is said once, at the start, and a place's name only the first
     time it takes a sound in a round. */
  const PER_ROUND = 4;
  const PER_PLACE = 2;
  let rounds = [];
  let roundNo = 0;
  let items = [];
  let places = [];
  let named = new Set();
  let current = null;
  let busy = false;
  let token = 0;

  /* A sound may stand in a round only when none of the round's other places
     is one where it is also heard (SOUND_ALSO): the Quran never against the
     house. */
  const fits = (s, set) => set.includes(s.place) && !(SOUND_ALSO[s.id] || []).some((k) => set.includes(k));

  function planPass() {
    const deck = shuffle(soundsLearned().filter((s) => s.place));
    const roomy = innerWidth >= 700;
    const out = [];
    let last = [];
    while (deck.length) {
      const first = deck[0];
      const set = [first.place];
      const want = roomy && out.length >= 2 ? 3 : 2;
      /* The other places: first those of sounds still to come, not the last
         round's, that keep the round true; then, so there is always a choice,
         a distant place with nothing of its own this round. */
      const ok = (k) => !set.includes(k) && fits(first, [...set, k]);
      const fromDeck = shuffle([...new Set(deck.map((x) => x.place))]).filter(ok)
        .sort((a, b) => last.includes(a) - last.includes(b));
      for (const k of fromDeck) {
        if (set.length >= want) break;
        if (deck.some((x) => x.place === k && fits(x, [...set, k]))) set.push(k);
      }
      for (const k of shuffle(Object.keys(SOUND_PLACES)).sort((a, b) => last.includes(a) - last.includes(b))) {
        if (set.length >= 2) break;
        if (ok(k)) set.push(k);
      }
      const chosen = [];
      for (const x of deck) {
        if (chosen.length >= PER_ROUND) break;
        if (fits(x, set) && chosen.filter((y) => y.place === x.place).length < PER_PLACE) chosen.push(x);
      }
      for (const x of chosen) deck.splice(deck.indexOf(x), 1);
      out.push({ places: set, items: shuffle(chosen) });
      last = set;
    }
    return out;
  }

  function newPass() {
    rounds = planPass();
    roundNo = 0;
    $('again').hidden = true;
    sound.hush();
    const mine = ++token;
    ready.then(sayLine).then(() => wait(300)).then(() => { if (mine === token) newRound(); });
  }

  function dots() {
    const box = $('dots');
    box.textContent = '';
    rounds.forEach((r, i) => {
      const dot = document.createElement('span');
      dot.className = 'sound-dot';
      dot.classList.toggle('done', i < roundNo - 1);
      dot.classList.toggle('now', i === roundNo - 1);
      box.append(dot);
    });
  }

  function newRound() {
    token += 1;
    roundNo += 1;
    const round = rounds[roundNo - 1];
    places = round.places;
    items = [...round.items];
    named = new Set();
    dots();
    const row = $('places');
    row.textContent = '';
    row.style.setProperty('--n', places.length);
    for (const key of shuffle(places)) {
      const p = SOUND_PLACES[key];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'place-card voice-wait';
      card.dataset.place = key;
      card.innerHTML = `<img class="place-art" src="${picture(p.picture)}" alt=""><span class="place-name">${p.name}</span><span class="place-kept"></span>`;
      card.addEventListener('click', (event) => { if (current && !sound.listenFirst(event)) answer(card); });
      row.append(card);
    }
    fit();
    ready.then(() => {
      sound.preload(items.map((s) => files[s.id]).filter(Boolean));
      next();
    });
  }

  function next() {
    const mine = token;
    busy = false;
    current = items.shift() || null;
    const hold = $('hold');
    hold.textContent = '';
    if (!current) {
      if (roundNo < rounds.length) {
        wait(500).then(() => { if (mine === token) newRound(); });
        return;
      }
      roundNo += 1;
      dots();
      sound.chime();
      wait(450).then(() => sound.play('well-done')).then(() => { if (mine === token) $('again').hidden = false; });
      return;
    }
    const card = document.createElement('div');
    card.className = 'place-item home voice-wait';
    card.innerHTML = `<img src="${picture(current.picture)}" alt="">`;
    card.style.animation = 'deal .35s ease-out';
    hold.append(card);
    drag(card);
    fit();
    // Its sound waits for anything a tap set saying meanwhile.
    const s = current;
    sound.quiet().then(() => { if (mine === token && current === s) playSound(s); });
  }

  function answer(placeCard) {
    if (busy || !current) return false;
    if (placeCard.dataset.place !== current.place) {
      placeCard.classList.remove('wrong-place');
      void placeCard.offsetWidth;
      placeCard.classList.add('wrong-place');
      sound.wrong();
      return false;
    }
    busy = true;
    const mine = token;
    const s = current;
    const thumb = document.createElement('img');
    thumb.src = picture(s.picture);
    thumb.alt = '';
    placeCard.querySelector('.place-kept').append(thumb);
    placeCard.classList.add('took');
    $('hold').textContent = '';
    sound.hush();
    asking = 0;
    sound.chime();
    // The voice is held from the right answer: the place's name follows the chime.
    const name = placeCard.querySelector('.place-name');
    const free = named.has(s.place) ? () => {} : sound.lock(name);
    const say = named.has(s.place) ? Promise.resolve() : wait(400).then(() => sound.speak(SOUND_PLACES[s.place].clip, { el: name, least: 900 }));
    named.add(s.place);
    say.then(free);
    say.then(() => wait(500)).then(() => {
      placeCard.classList.remove('took');
      if (mine === token) next();
    });
    return true;
  }

  /* The picture follows the finger and is let go on a place; let go anywhere
     else, it goes back. A touch without a move plays its sound again. */
  function drag(card) {
    let start = null;
    let moved = false;
    const placeAt = (x, y) => document.elementsFromPoint(x, y).map((el) => el.closest && el.closest('.place-card')).find(Boolean);
    card.addEventListener('pointerdown', (event) => {
      if (busy || sound.listenFirst(event)) return;
      start = { x: event.clientX, y: event.clientY };
      moved = false;
      card.setPointerCapture(event.pointerId);
      card.classList.remove('home');
      card.classList.add('dragging');
    });
    card.addEventListener('pointermove', (event) => {
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (Math.hypot(dx, dy) > 8) moved = true;
      const lift = event.pointerType === 'touch' ? -40 : 0;
      card.style.transform = `translate(${dx}px, ${dy + (moved ? lift : 0)}px) scale(${moved ? 0.8 : 1})`;
      const over = moved ? placeAt(event.clientX, event.clientY + lift) : null;
      for (const p of $('places').children) p.classList.toggle('near', p === over);
    });
    const end = (event) => {
      if (!start) return;
      const lift = event.pointerType === 'touch' ? -40 : 0;
      const over = moved ? placeAt(event.clientX, event.clientY + lift) : null;
      start = null;
      for (const p of $('places').children) p.classList.remove('near');
      card.classList.remove('dragging');
      if (!moved) {
        card.classList.add('home');
        card.style.transform = '';
        if (asking) sound.nudge(event);
        else if (current) playSound(current);
        return;
      }
      if (over && answer(over)) return;
      card.classList.add('home');
      card.style.transform = '';
      if (!over) return;
      card.classList.remove('wobble');
      void card.offsetWidth;
      card.classList.add('wobble');
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
  }

  $('listen').addEventListener('click', (event) => {
    if (!current || sound.listenFirst(event)) return;
    if (asking) sound.nudge(event);
    else playSound(current);
  });
  $('line').addEventListener('click', (event) => {
    if (!sound.listenFirst(event)) sayLine();
  });
  $('again').addEventListener('click', newPass);

  function fit() {
    const stage = $('stage');
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    const n = places.length || 2;
    const gap = Math.max(10, Math.min(22, width * 0.025));
    const place = Math.min((width - (n - 1) * gap) / n, (height * 0.56) / 0.97, 340);
    const item = Math.max(90, Math.min(height - place * 0.97 - 2 * gap, width * 0.45, 300));
    stage.style.setProperty('--place', `${Math.floor(place)}px`);
    stage.style.setProperty('--item', `${Math.floor(item)}px`);
    stage.style.setProperty('--gap', `${gap}px`);
  }
  addEventListener('resize', fit);

  newPass();

  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    window.placesGame = {
      state: () => ({ round: roundNo, rounds: rounds.length, places, current: current && current.id, left: items.map((s) => s.id) }),
      plan: () => rounds.map((r) => ({ places: r.places, items: r.items.map((s) => s.id) })),
      answer: () => { const card = [...$('places').children].find((c) => c.dataset.place === current.place); return answer(card); },
      wrong: () => { const card = [...$('places').children].find((c) => c.dataset.place !== current.place); return answer(card); },
    };
  }
})();
