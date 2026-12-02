/* أَيْنَ نَسْمَعُهُ؟, the second game of the sounds door (the father liked it,
   2026-12-01: "where does it live"). The sounds he has met in مَا هَذَا
   الصَّوْتُ؟ (soundsLearned()) that have one true place (SOUNDS[].place)
   come one at a time: the picture shows and its sound plays, and he drags it
   to the place where that sound is heard, or taps the place. Right: it goes
   into the place's corner with a chime, and the place's name is said. Wrong:
   the place wobbles with the buzzer and the picture stays. Two places a
   round, three from the third round when there is room; a round holds every
   sound of its places, six at most; then أحسنت and the next round. Fusha
   only. On localhost, window.placesGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const picture = (path) => `images/${path}.webp`;
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  let files = {};
  const ready = soundFiles().then((found) => { files = found; });
  const playSound = (s) => (files[s.id] ? sound.play(files[s.id], { shaped: true, max: s.max || 5 }) : Promise.resolve());

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  let roundNo = 0;
  let items = [];
  let places = [];
  let current = null;
  let busy = false;
  let token = 0;
  let lastPlaces = [];

  function newRound() {
    const mine = ++token;
    roundNo += 1;
    const pool = soundsLearned().filter((s) => s.place);
    const placeKeys = [...new Set(pool.map((s) => s.place))];
    const roomy = innerWidth >= 700;
    /* A sound may stand in a round only when none of the round's other places
       is one where it is also heard (SOUND_ALSO): the Quran never against the
       house. A set of places is good when each of them keeps a sound. */
    const fits = (s, set) => set.includes(s.place) && !(SOUND_ALSO[s.id] || []).some((k) => set.includes(k));
    const keeps = (set) => set.every((k) => pool.some((s) => s.place === k && fits(s, set)));
    const pick = (want) => {
      for (let tries = 0; tries < 60; tries++) {
        const set = shuffle(placeKeys).slice(0, want);
        const stale = set.every((k) => lastPlaces.includes(k)) && tries < 40;
        if (set.length === want && keeps(set) && !stale) return set;
      }
      return null;
    };
    places = (roundNo >= 3 && roomy && pick(3)) || pick(2) || placeKeys.slice(0, 2);
    lastPlaces = places;
    const allowed = pool.filter((s) => fits(s, places));
    /* Every place gets at least one sound; the rest fill up to six. */
    const firsts = places.map((k) => shuffle(allowed.filter((s) => s.place === k))[0]).filter(Boolean);
    const rest = shuffle(allowed.filter((s) => !firsts.includes(s)));
    items = shuffle([...firsts, ...rest.slice(0, Math.max(0, 6 - firsts.length))]);
    const row = $('places');
    row.textContent = '';
    row.style.setProperty('--n', places.length);
    for (const key of shuffle(places)) {
      const p = SOUND_PLACES[key];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'place-card';
      card.dataset.place = key;
      card.innerHTML = `<img class="place-art" src="${picture(p.picture)}" alt=""><span class="place-name">${p.name}</span><span class="place-kept"></span>`;
      card.addEventListener('click', () => { if (current) answer(card); });
      row.append(card);
    }
    fit();
    ready.then(() => {
      sound.preload(items.map((s) => files[s.id]).filter(Boolean));
      return sound.play(SOUND_LINES.where.clip);
    }).then(() => wait(300)).then(() => { if (mine === token) next(); });
  }

  function next() {
    const mine = token;
    busy = false;
    current = items.shift() || null;
    const hold = $('hold');
    hold.textContent = '';
    if (!current) {
      sound.chime();
      wait(450).then(() => sound.play('well-done')).then(() => wait(1200)).then(() => { if (mine === token) newRound(); });
      return;
    }
    const card = document.createElement('div');
    card.className = 'place-item home';
    card.innerHTML = `<img src="${picture(current.picture)}" alt="">`;
    card.style.animation = 'deal .35s ease-out';
    hold.append(card);
    drag(card);
    fit();
    playSound(current);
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
    sound.stop();
    sound.chime();
    wait(400).then(() => sound.play(SOUND_PLACES[s.place].clip)).then(() => wait(700)).then(() => {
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
      if (busy) return;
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
        if (current) playSound(current);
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

  $('listen').addEventListener('click', () => { if (current) playSound(current); });
  $('line').addEventListener('click', () => sound.play(SOUND_LINES.where.clip));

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

  newRound();

  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    window.placesGame = {
      state: () => ({ round: roundNo, places, current: current && current.id, left: items.map((s) => s.id) }),
      answer: () => { const card = [...$('places').children].find((c) => c.dataset.place === current.place); return answer(card); },
      wrong: () => { const card = [...$('places').children].find((c) => c.dataset.place !== current.place); return answer(card); },
    };
  }
})();
