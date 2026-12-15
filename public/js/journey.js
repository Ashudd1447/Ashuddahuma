/* رِحْلَةُ سَلَمَةَ, the Arabic adventure (the father, 2026-12-12; the plan, with his
   answers, is docs/arabic-adventure-plan.md): a journey by car through
   places. Built so far: the road from home, the farm, the forest and the
   garden, which between them hold the 28 letter cards.

   A place is one picture that fills the screen and stands still
   (journey-scene.js). Its stops are things in the picture: the one he has
   reached breathes, those behind him can be played again, and what lies
   ahead is under mist that lifts one stop at a time. A stop is a sheet of
   paper over the picture, with five beats (plan, section 5): a warm-up on
   what came before; the new thing met (a letter's card, or a word's letters
   shaking hands); two or three short games; the mission, in which his own
   game carries the question (the car's gates, in the driving game, which
   opens for that one ride and comes back); and the place grows: an animal
   comes to the farm, and the car drives on to the next stop. When a place
   is finished its line of the song is sung and the way on opens: the car
   waits at the far end, and a tap on it is the ride to the next place. A
   signpost at the way in leads back to the place before, where every stop
   stays open.

   What a stop holds is data (journey-data.js); its letter card and letter
   games are letters.js; which letter is this, where is the letter, build
   the word and the handshakes are letter-games.js, shared with
   الْحُرُوفُ تَتَصَافَحُ.

   The father's rules it keeps: every game says what to do in words at its
   top, and a tap on the line says it again; the green arrow is there to be
   tapped only when a step is done, and breathes only then; no praise
   follows a step he only watched; praise climbs in his order (the soft
   note for one right thing, the chime for a game, أحسنت for a mission,
   مَا شَاءَ اللَّهُ as the place grows, اللَّهُ أَكْبَرُ when a place is finished);
   nothing is lost on a wrong answer; every child takes every stop, in
   order; and the first screen says, for the parent, that the journey goes
   best with a grown-up beside the child.

   Saved on the device under `journey`: { v: 1, place, stop (the stop he
   has reached there: worked out again from `done` whenever he comes to a
   place), done: { 'farm/gate': 'gold' or 'plain' }, at: {
   'farm/pond': { step, first } } (where he stopped inside each stop he has
   begun, and how its mission's questions went), ride (a ride handed to drive.html, and what came back),
   miss and asked (what he misses, and when each thing was last asked, for
   the warm-ups), plays, shelf (the stories that have come), sung, open
   (every stop opened by a parent) }. A stop is gold when four of its
   mission's five questions were right at the first try.

   The parents' corner (an entry of the ☰ menu that opens only when held
   down) opens any stop at any beat for a look, lists what the child keeps
   missing, and sets his place by hand.

   window.journeyGame, for tools/test-journey.js and for trying by hand:
   fast (nothing waits for a recording or a pause), state(), steps(),
   open(stop, step), answer(), current(), finishRide(first), saved. */
'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const LETTERS = window.journeyLetters, G = window.letterGames, Q = LETTERS.questions, PACE = LETTERS.PACE;
  const root = $('jr'), scene = window.journeyScene.create($('jr-scene'));
  const KEY = 'journey';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const api = { fast: false, ready: false, leaving: null };

  /* ---------- what is saved ---------- */

  const blank = () => ({ v: 1, place: 'home', stop: 0, done: {}, at: {}, ride: null, miss: {}, asked: {}, tick: 0, plays: {}, shelf: [], sung: [], open: false });
  let saved = blank();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) saved = Object.assign(saved, s); } catch (e) { /* a first visit */ }
  if (!saved.at || typeof saved.at !== 'object' || Array.isArray(saved.at) || 'id' in saved.at) saved.at = {};      // at: for each stop begun, the step he stopped at and how its mission went
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private browsing: it lasts for this visit */ } };
  const placeOf = (id) => JOURNEY_PLACES.find((p) => p.id === id) || JOURNEY_PLACES[0];
  const here = () => placeOf(saved.place);
  const idOf = (p, i) => `${p.id}/${p.stops[i].id}`;
  /* the stop he has reached in a place: the first one not finished */
  const reachOf = (p) => { let n = 0; while (n < p.stops.length && saved.done[idOf(p, n)]) n++; return n; };
  const isDone = (p) => p.stops.length > 0 && saved.sung.includes(p.id);
  /* the place the road leads on to, once it is built, and the place before (home has nothing to go back to) */
  const nextOf = (p) => (p.next ? JOURNEY_PLACES.find((q) => q.id === p.next.to) || null : null);
  const prevOf = (p) => { const q = JOURNEY_PLACES[JOURNEY_PLACES.indexOf(p) - 1]; return q && q.stops.length ? q : null; };
  /* the place a look or a review is about: where he is, or the first place with stops while he is still at home */
  const working = (id) => { const p = id ? placeOf(id) : here(); return p.stops.length ? p : JOURNEY_PLACES.find((q) => q.stops.length); };
  /* every stop before a stop, through the places before it too */
  const stopsBefore = (p, i) => [...JOURNEY_PLACES.slice(0, JOURNEY_PLACES.indexOf(p)).flatMap((q) => q.stops), ...p.stops.slice(0, i)];
  /* an answer is noted: what he misses comes back in the warm-ups until he has it */
  function answered(key, first) {
    saved.tick += 1;
    saved.asked[key] = saved.tick;
    if (!first) saved.miss[key] = (saved.miss[key] || 0) + 1;
    else if (saved.miss[key]) { saved.miss[key] -= 1; if (saved.miss[key] <= 0) delete saved.miss[key]; }
    keep();
  }

  /* ---------- sound and waiting ---------- */

  const fast = () => api.fast;
  const pause = (ms) => (fast() ? Promise.resolve() : new Promise((done) => setTimeout(done, ms)));
  /* is this recording there? (asked once a visit; while a script plays, nothing is) */
  const known = new Map();
  const has = (clip) => {
    if (fast()) return Promise.resolve(false);
    if (Array.isArray(clip)) return Promise.all(clip.map(has)).then((each) => each.some(Boolean));      // a recording, or its stand-in
    if (!known.has(clip)) known.set(clip, sound.buffer(clip).then(Boolean, () => false));
    return known.get(clip);
  };
  /* a new word he is asked to read, whose own recording is not made yet, is said by its pieces, one after another,
     as the slide sounds it out (تَا، ج); a card's new word, which he only hears, waits for its recording in silence */
  const SPELL = {};
  {
    const read = new Set(JOURNEY_PLACES.flatMap((p) => p.stops.flatMap((s) => [...(s.reads || []), ...(s.aloud || []), ...(s.gates || []).map((g) => g.ask)])));
    for (const [word, w] of Object.entries(JOURNEY_WORDS)) if (w.draft && read.has(word)) SPELL[w.clip] = journeySpell(word);
  }
  let saying = 0;
  async function spelled(clips) {
    const mine = saying;
    if (!(await Promise.all(clips.map(has))).every(Boolean)) return;
    for (const clip of clips) { if (mine !== saying) return; await sound.play(clip); if (mine !== saying) return; await new Promise((r) => setTimeout(r, 140)); }
  }
  const say = (clip) => {
    if (!clip || fast()) return Promise.resolve();
    saying += 1;
    if (typeof clip === 'string' && SPELL[clip]) return has(clip).then((yes) => (yes ? sound.play(clip) : spelled(SPELL[clip]))).catch(() => {});
    return sound.play(clip).catch(() => {});
  };
  const soft = () => { if (!fast()) sound.tone(1047, 0, 0.16, 0.055); };      // one right thing: softer and shorter than the chime
  const chime = () => { if (!fast()) sound.chime(); };
  const buzz = () => { if (!fast()) sound.wrong(); };
  const ahead = (clips) => { if (!fast()) sound.preload(clips.filter(Boolean)); };
  /* may the page speak yet? A page opened by a ride's return has not been touched, and stays silent until it is */
  const touched = () => fast() || !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const ui = LETTERS.create({ say, soft, buzz, pause, fast, has, answered });

  let view = 'start', busy = false, looking = false;
  let stopI = 0, steps = [], stepI = 0, token = 0, stepDone = false, current = null, told = new Set();
  const show = (name) => {
    view = name; root.dataset.view = name;
    for (const id of ['start', 'place', 'stop', 'shelf', 'corner']) $(`jr-${id}`).hidden = id !== name && !(id === 'place' && (name === 'shelf'));
  };

  /* ---------- the place ---------- */

  /* what the picture shows now; the movements below change it and draw it again */
  const S = { stops: [], animals: [], car: null, guest: null, books: 0, far: 1, whole: false };
  const paint = () => scene.paint(S);
  const openTo = () => (saved.open ? 99 : saved.stop);
  /* how large what has come stands in the picture, beside the others (the father's rule on true sizes): the
     small creatures are drawn smaller than the birds, though never so small that they cannot be seen */
  const SMALL = { bee: 0.55, butterfly: 0.62, frog: 0.8, sparrow: 0.85, bird: 0.85, bulbul: 0.85, squirrel: 0.9 };
  const sizeOf = (kind) => SMALL[kind] || 1;
  /* where the car waits once a place is finished and the road leads on: a little way along the way out, as the
     place's layout says (clear of the last stop's own thing and of the story shelf) */
  const farOf = (p) => (isDone(p) ? (nextOf(p) ? 0 : 0.55) : 1);
  function setPlace() {
    const p = here();
    scene.layout(p.id);
    S.books = saved.shelf.length; S.guest = null;
    if (p.id === 'home') { S.stops = []; S.animals = []; S.far = 0; S.whole = false; S.car = Object.assign(scene.spot(0), { flip: false, size: 1.25 }); paint(); spots(); line(); return; }
    S.stops = p.stops.map((s, i) => ({ thing: s.thing, open: i <= openTo() ? 1 : 0, mark: saved.done[idOf(p, i)] || null }));
    S.animals = p.stops.map((s, i) => (saved.done[idOf(p, i)] ? Object.assign(scene.home(s.thing, s.grows.animal), { size: sizeOf(s.grows.animal) }) : null)).filter(Boolean);
    S.far = farOf(p); S.whole = isDone(p);
    S.car = isDone(p) && nextOf(p) ? Object.assign(scene.along(p.stops.length - 1, p.stops.length, scene.out()), { flip: false })
      : Object.assign(scene.spot(clamp(saved.stop, 0, p.stops.length - 1)), { flip: false });
    paint(); spots(); line();
  }
  /* to another place without a ride (the signpost back, a parent's look): he stands where he had got to there */
  function goPlace(id) {
    const p = placeOf(id);
    saved.place = p.id; saved.stop = reachOf(p);
    keep();
    setPlace();
  }
  /* the stops as things to tap, over the picture: those open to him; the one he has reached breathes */
  function spots() {
    const box = $('jr-spots'), p = here();
    box.innerHTML = '';
    const add = (at, d, now, label, go, always) => {
      const b = el('button', 'jr-spot' + (now ? ' jr-now' : '')); b.type = 'button';
      b.style.left = `${at.x}px`; b.style.top = `${at.y}px`; b.style.setProperty('--d', `${Math.round(d)}px`);
      b.setAttribute('aria-label', label);
      b.onclick = () => { if ((always || !busy) && view === 'place') go(); };
      box.append(b);
      return b;
    };
    const post = $('jr-back'), before = prevOf(p);
    post.hidden = !before || Boolean(S.guest);
    if (before) {
      /* the signpost at the way in: back to the place before */
      const at = scene.enter();
      post.querySelector('span').textContent = before.name;
      post.style.left = `${clamp(at.x, 0, scene.W)}px`; post.style.top = `${clamp(at.y - scene.U * 9, scene.U * 12, scene.H - scene.U * 6)}px`;
      post.onclick = () => { if (!busy && view === 'place') { sound.stop(); goPlace(before.id); } };
    }
    if (p.id === 'home') { add({ x: S.car.x, y: S.car.y - scene.U * 5 }, Math.max(96, scene.U * 22), !busy, p.name, () => rideOut(p)); return; }
    if (S.guest) { add({ x: S.guest.x, y: S.guest.y }, scene.U * 16, true, JOURNEY_LINES[p.line].text, () => { if (S.guest) S.guest.let(); }, true); return; }
    p.stops.forEach((s, i) => {
      if (i > openTo()) return;
      const t = scene.thing(s.thing);
      add({ x: t.x, y: t.y - t.h * 0.5 }, clamp(Math.min(t.w, t.h * 1.25), 76, 240), i === saved.stop && !busy, s.kind === 'card' ? s.letters.join(' ') : (s.reads || []).join(' '), () => openStop(i));
    });
    /* the place is finished and the road leads on: the car waits at the way out, and a tap on it is the ride */
    if (isDone(p) && nextOf(p) && S.car) add({ x: S.car.x, y: S.car.y - scene.U * 5 }, Math.max(88, scene.U * 14), !busy, nextOf(p).name, () => rideOut(p));
    const door = $('jr-shelf-door'), sh = scene.shelf();
    door.hidden = !saved.shelf.length;
    door.style.left = `${sh.x}px`; door.style.top = `${sh.y}px`; door.style.setProperty('--d', `${Math.round(Math.max(64, sh.w))}px`);
  }
  /* the line over the picture: where he is, or what to do there */
  let placeLine = null;
  function line(key) {
    const p = here(), b = $('jr-place-line');
    placeLine = key ? JOURNEY_LINES[key] : p.id === 'home' ? JOURNEY_LINES[p.line] : isDone(p) && nextOf(p) ? JOURNEY_LINES[p.next.line] : { text: p.name, clip: p.clip };
    b.querySelector('span').textContent = placeLine.text;
  }
  $('jr-place-line').onclick = () => say(placeLine && placeLine.clip);

  /* ---------- a ride in the driving game, and what comes back ---------- */

  function ride(data) {
    saved.ride = Object.assign({ t: Date.now() }, data);
    keep();
    sound.stop();
    api.leaving = 'drive.html?from=journey';
    location.href = api.leaving;
  }
  const rideOut = (p) => ride({ kind: 'trip', road: p.next.road, to: p.next.to });
  let backTo = null;      // the stop a ride of the gates has come back to
  /* at the page's opening: a ride that has come back is taken in */
  function taken() {
    const r = saved.ride;
    if (!r) return null;
    saved.ride = null;
    if (!r.result) { keep(); return 'left'; }                   // he left the ride: the stop waits at its mission
    if (r.kind === 'trip') { saved.place = placeOf(r.to).id; saved.stop = reachOf(placeOf(r.to)); keep(); return 'arrived'; }
    const was = saved.at[r.id] || {};
    saved.at[r.id] = { step: r.step + 1, first: (was.first || []).concat(r.result.first) };
    if (!r.look) r.result.first.forEach((ok, k) => { if (r.rows[k]) answered(r.rows[k].key, Boolean(ok)); });
    backTo = { id: r.id, look: Boolean(r.look) };
    keep();
    return 'mission';
  }

  /* ---------- a stop: its steps ---------- */

  const hash = (text) => { let h = 7; for (const ch of text) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
  const wordItem = (word) => { const w = JOURNEY_WORDS[word]; return { word, clip: w.clip, pic: `images/${w.pic}.webp`, then: [], order: null, final: null }; };
  /* which of these recordings are there (while a script plays: those the site had before the journey) */
  async function recorded(clips) {
    const have = new Set();
    if (fast()) { for (const c of clips) if (!Object.values(JOURNEY_WORDS).some((w) => w.clip === c && w.draft)) have.add(c); return have; }
    await Promise.all(clips.map((c) => has(c).then((yes) => { if (yes) have.add(c); })));
    return have;
  }
  /* the words that can be said now: recorded, or, for a new word, sounded out by pieces that are all recorded
     (while a script plays: every word the site had, and every new one with pieces to say) */
  async function sayable(words) {
    const out = new Set();
    await Promise.all(words.map(async (word) => {
      const w = JOURNEY_WORDS[word];
      if (!w) return;
      if (fast()) { if (!w.draft || SPELL[w.clip]) out.add(word); return; }
      if (await has(w.clip)) { out.add(word); return; }
      if (SPELL[w.clip] && (await Promise.all(SPELL[w.clip].map(has))).every(Boolean)) out.add(word);
    }));
    return out;
  }
  async function stepsOf(p, i) {
    const stop = p.stops[i], id = idOf(p, i), random = LETTERS.rng(hash(id) + (saved.plays[id] || 0) * 7919);
    const before = [...journeyMet(p.id, i).letters], around = [...new Set(p.stops.filter((s) => s.kind === 'card').flatMap((s) => s.letters))];
    const read = stopsBefore(p, i).flatMap((s) => s.reads || []);
    const out = [];
    if (before.some((l) => l !== 'ا')) {
      const said = await sayable(read);
      const questions = Q.warm({ met: before, heavy: journeyHeavy(p), words: read, state: saved, random, around, can: (word) => said.has(word) });
      if (questions.length) out.push({ kind: 'quiz', beat: 'warm', game: 'warm', line: 'warm', questions });
    }
    if (stop.kind === 'card') {
      const fresh = stop.letters, met = [...before, ...fresh];
      for (const letter of fresh) out.push({ kind: 'card', beat: 'meet', letter, meet: true });
      out.push({ kind: 'quiz', beat: 'games', game: 'names', line: 'name', questions: Q.names({ fresh, met, around, random }) });
      const look = Q.look({ group: fresh, met, around, random });
      if (look.length) out.push({ kind: 'quiz', beat: 'games', game: 'look', line: 'name', questions: look });
      out.push({ kind: 'quiz', beat: 'games', game: 'sounds', line: 'sound', questions: Q.sounds({ fresh, random }) });
      const have = await recorded(fresh.flatMap((l) => journeyCard(l).parts.map((part) => part.wordClip)).filter(Boolean));
      const first = Q.first({ fresh, group: fresh, met, around, random, recorded: (clip) => have.has(clip) });
      if (first.length) out.push({ kind: 'quiz', beat: 'games', game: 'first', line: 'first', questions: first });
      out.push({ kind: 'mission', beat: 'mission', line: 'gateLetter', rows: Q.gates({ fresh, group: fresh, met, around, random }), praise: true });
    } else {
      for (const data of [].concat(stop.stretch || [])) out.push({ kind: 'stretch', beat: 'meet', line: 'repeat', data, meet: true });
      for (const word of stop.watch) out.push({ kind: 'watch', beat: 'meet', line: 'watch', word, meet: true });
      stop.who.forEach((q) => out.push({ kind: 'who', beat: 'games', game: 'who', line: 'who', q }));
      for (const letter of stop.find) if (G.lists.find.some((r) => r.letter === letter)) out.push({ kind: 'find', beat: 'games', game: 'find', line: 'find', letter });
      for (const word of stop.slide) out.push({ kind: 'slide', beat: 'games', game: 'slide', line: 'slide', word });
      for (const word of stop.build) out.push({ kind: 'build', beat: 'games', game: 'build', line: 'build', word });
      out.push({ kind: 'mission', beat: 'mission', line: 'gateWord', rows: Q.wordGates(stop, random), praise: false });
      for (const word of stop.aloud) out.push({ kind: 'aloud', beat: 'mission', game: 'aloud', line: 'aloud', word });
    }
    out.push({ kind: 'grow', beat: 'grow' });
    return out;
  }

  /* the letters' games on this page's stage, picture card, choices and word cards */
  const games = G.create({
    els: { stage: $('jr-stage'), card: $('jr-card'), pic: $('jr-pic'), choices: $('jr-choices'), findLetter: $('jr-find-letter'), findWords: $('jr-find-words') },
    fast, say, chime: soft, soft, buzz, pause, ahead,
    tell: (kind) => tell(kind),
    done: () => finished(),
    answered: (item, first) => { const step = steps[stepI]; if (step && step.kind === 'who') answered(`j:${step.q.among[0]}`, first); if (step && step.kind === 'find') answered(`j:${step.letter}`, first); },
  });

  /* what a step says to do, in words; said once a stop, and again when its line is tapped */
  function setLine(key) {
    const b = $('jr-line');
    b.hidden = !key;
    if (key) b.querySelector('span').textContent = JOURNEY_LINES[key].text;
  }
  function tell(key) {
    if (!key || told.has(key)) return Promise.resolve();
    told.add(key);
    return say(JOURNEY_LINES[key].clip);
  }
  let lineTaps = 0;
  $('jr-line').onclick = async () => {
    const step = steps[stepI], mine = token, tap = ++lineTaps;
    if (!step || !step.line) return;
    /* one voice at a time: a question about to be said again waits for the line, and of two quick taps only
       the last brings the question after it */
    if (step.kind === 'quiz' && current && current.hold) current.hold();
    await say(JOURNEY_LINES[step.line].clip);
    if (tap === lineTaps && mine === token && current && current.again && step.kind === 'quiz') current.again();
  };

  async function openStop(i, from) {
    const p = here(), id = idOf(p, i);
    if (busy) return;
    busy = true;
    stopI = i; told = new Set();
    steps = await stepsOf(p, i);
    busy = false;
    const resume = saved.at[id] ? clamp(saved.at[id].step, 0, steps.length - 1) : 0;
    if (i > saved.stop) looking = true;      // a stop ahead of him, opened by a parent: a look, and nothing of it is kept
    if (from === undefined && !resume && !looking) { saved.plays[id] = (saved.plays[id] || 0) + 1; keep(); }
    show('stop');
    go(from === undefined ? resume : from);
  }
  /* a parent's look into a place he is not in: where he really is, kept while the look lasts (nothing of it is saved) */
  let looked = null;
  const unlook = () => { if (looked) { saved.place = looked; saved.stop = reachOf(placeOf(looked)); looked = null; } };
  function closeStop() {
    token += 1; games.halt(); sound.stop(); praise(null);
    current = null; looking = false;
    unlook();
    show('place');
    setPlace();
  }
  /* to a step: where he stands inside the stop is kept, so that he carries on from there */
  function go(n) {
    const p = here(), id = idOf(p, stopI);
    n = clamp(n, 0, steps.length - 1);
    if (!looking) { saved.at[id] = { step: n, first: (saved.at[id] && saved.at[id].first) || [] }; keep(); }
    showStep(n);
  }
  const nav = () => {
    $('jr-prev').disabled = stepI === 0;
    const next = $('jr-next'), on = (stepDone || looking) && steps[stepI] && steps[stepI].kind !== 'mission';
    next.disabled = !on;
    next.classList.toggle('ready', Boolean(stepDone) && on);
  };
  /* a step is done: the way on opens. A game moves on by itself after a moment; what he only met waits for his tap. */
  function finished() {
    const step = steps[stepI], mine = token;
    if (!step || stepDone) return;
    stepDone = true;
    const lastOfGame = step.game && !(steps[stepI + 1] && steps[stepI + 1].game === step.game);
    if (lastOfGame && step.game !== 'aloud') chime();
    nav();
    if (step.meet || looking) return;
    pause(lastOfGame ? 1500 : 900).then(() => { if (mine === token && view === 'stop') go(stepI + 1); });
  }
  $('jr-prev').onclick = () => { if (stepI > 0 && steps[stepI].kind !== 'song') go(stepI - 1); };
  $('jr-next').onclick = () => {
    const step = steps[stepI];
    if (!step) return;
    if (step.kind === 'song') { if (stepDone && api.afterSong) api.afterSong(); return; }      // the song's sheet closes
    if ((stepDone || looking) && step.kind !== 'mission') go(stepI + 1);
  };
  $('jr-again').onclick = () => {
    const step = steps[stepI];
    if (!step) return;
    if (current && current.again && (!stepDone || step.kind === 'song')) current.again();
    else if (step.kind !== 'song') showStep(stepI);
  };

  function showStep(n) {
    stepI = n;
    const step = steps[n], mine = ++token, alive = () => mine === token && view === 'stop', body = $('jr-body');
    games.halt(); sound.stop(); praise(null);
    stepDone = false; current = null;
    const staged = ['watch', 'who', 'build'].includes(step.kind);
    body.hidden = staged || step.kind === 'find'; $('jr-play').hidden = !staged; $('jr-find').hidden = step.kind !== 'find';
    $('jr-choices').hidden = step.kind !== 'who'; $('jr-choices').innerHTML = '';
    $('jr-card').classList.remove('on');
    body.innerHTML = '';
    setLine(step.line);
    nav();
    ahead([step.line && JOURNEY_LINES[step.line].clip]);
    const run = {
      async quiz() {
        current = ui.quiz(body, step.questions, alive, { before: (k) => (k ? null : tell(step.line)) });
        await current.done;
        if (alive()) finished();
      },
      async card() {
        current = ui.card(body, journeyCard(step.letter), alive);
        await current.done;
        if (alive()) finished();
      },
      async stretch() {
        await pause(PACE.SETTLE);
        if (!alive()) return;
        await tell(step.line);
        if (!alive()) return;
        current = ui.stretch(body, step.data, alive);
        await current.done;
        if (alive()) finished();
      },
      async watch() {
        const stage = games.need();
        stage.resize();
        const tk = games.begin();
        await pause(PACE.SETTLE);
        if (!alive() || !games.alive(tk)) return;
        await tell(step.line);
        if (!alive() || !games.alive(tk)) return;
        await games.lesson({ w: wordItem(step.word) }, tk);
      },
      async who() {
        games.need().resize();
        const w = wordItem(step.q.word), letter = step.q.among[0];
        const choices = LETTERS.shuffle([...step.q.among], LETTERS.rng(hash(step.q.word) + (saved.plays[idOf(here(), stopI)] || 0)));
        await games.who({ r: { w, i: step.q.at, letter, choices } }, games.begin());
      },
      async find() {
        await games.find({ r: Object.assign({ color: LETTERS.colorOf(step.letter) }, G.lists.find.find((r) => r.letter === step.letter)) }, games.begin());
      },
      async build() {
        games.need().resize();
        await games.build({ w: wordItem(step.word) }, games.begin());
      },
      async slide() {
        current = ui.slide(body, Object.assign({ word: step.word }, JOURNEY_WORDS[step.word]), alive);
        pause(PACE.SETTLE).then(() => { if (alive()) tell(step.line); });
        await current.done;
        if (alive()) finished();
      },
      async aloud() {
        current = ui.aloud(body, Object.assign({ word: step.word }, JOURNEY_WORDS[step.word]), alive);
        if (touched()) pause(PACE.SETTLE).then(() => { if (alive()) tell(step.line); });
        const first = await current.done;
        if (!alive()) return;
        const mine = saved.at[idOf(here(), stopI)];
        if (mine && !looking) { mine.first = (mine.first || []).concat(Boolean(first)); keep(); }
        /* the mission ends with the last word read: أحسنت */
        if (!(steps[n + 1] && steps[n + 1].kind === 'aloud')) { await praise('mission'); if (!alive()) return; await pause(700); if (!alive()) return; praise(null); }
        finished();
      },
      async mission() { mission(body, step, alive); },
      async grow() { grow(); },
    };
    run[step.kind]().catch((e) => console.error(e));
  }

  /* before the mission: the gates as they will stand, and the way to them */
  function mission(body, step, alive) {
    const box = el('div', 'jr-mission'), art = el('div', 'jr-missionart');
    const signs = step.rows[0].signs;
    art.innerHTML = `<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#BFE3F5"/><rect y="92" width="320" height="88" fill="#A9D08E"/>
      <path d="M96 180L134 92H186L224 180Z" fill="#878B90"/><path d="M146 180L154 92M174 180L166 92" stroke="#F4EFE2" stroke-width="1.5" stroke-dasharray="7 9"/>
      <path d="M88 132V62M232 132V62" stroke="#6B6F76" stroke-width="5" stroke-linecap="round"/><rect x="84" y="58" width="152" height="8" rx="3" fill="#6B6F76"/>
      ${[0, 1, 2].map((k) => `<rect x="${114 + k * 46 - 20}" y="68" width="40" height="34" rx="6" fill="#FFFDF6" stroke="#4A3424" stroke-width="2.4"/><text x="${114 + k * 46}" y="${signs[k].length > 2 ? 91 : 94}" text-anchor="middle" font-family="'Noto Naskh Arabic',serif" font-weight="700" font-size="${signs[k].length > 4 ? 11 : signs[k].length > 3 ? 13 : signs[k].length > 2 ? 17 : 22}" fill="#4A3424">${signs[k]}</text>
      <rect x="${114 + k * 46 - 21}" y="118" width="42" height="5" rx="2" fill="#D93A2B"/><rect x="${114 + k * 46 - 9}" y="118" width="8" height="5" fill="#fff"/><rect x="${114 + k * 46 + 7}" y="118" width="8" height="5" fill="#fff"/>`).join('')}
      <g transform="translate(160 158)"><rect x="-17" y="-14" width="34" height="14" rx="5" fill="#D4533A" stroke="#4A3424" stroke-width="1.6"/><path d="M-12-14L-9-22H9L12-14Z" fill="#E8765E" stroke="#4A3424" stroke-width="1.6"/><rect x="-14" y="-10" width="7" height="3.5" rx="1" fill="#9E2B22"/><rect x="7" y="-10" width="7" height="3.5" rx="1" fill="#9E2B22"/><rect x="-14" y="-1" width="6" height="4" rx="1" fill="#2B2622"/><rect x="8" y="-1" width="6" height="4" rx="1" fill="#2B2622"/></g></svg>`;
    const b = el('button', 'jr-go jr-call'); b.type = 'button'; b.setAttribute('aria-label', 'اِنْطَلِقْ');
    b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="24" r="5" fill="currentColor"/><path d="M24 29V42M19.5 22L7 18M28.5 22L41 18" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
    b.onclick = () => {
      if (!alive()) return;
      const p = here();
      ride({ kind: 'gates', road: p.road, id: idOf(p, stopI), step: stepI, look: looking, line: JOURNEY_LINES[step.line], rows: step.rows.map((r) => (SPELL[r.ask] ? Object.assign({ alt: SPELL[r.ask] }, r) : r)), praise: step.praise });
    };
    box.append(art, b);
    body.append(box);
    if (touched()) pause(PACE.SETTLE).then(() => { if (alive()) tell(step.line); });
  }

  /* ---------- praise ---------- */

  function praise(kind) {
    const box = $('jr-praise');
    box.hidden = !kind;
    if (!kind) return Promise.resolve();
    const p = JOURNEY_PRAISE[kind], stars = { mission: 5, stop: 9, place: 15 }[kind];
    api.praised = kind;
    box.className = `jr-praise jr-${kind}done`;
    $('jr-praise-words').textContent = p.text;
    $('jr-praise-stars').innerHTML = Array.from({ length: stars }, (_, k) => `<i style="--a:${Math.round(k * 360 / stars)}deg;--d:${(k % 5) * 0.07}s;--c:${['#E0A63A', '#e8590c', '#1c6dd0', '#2f9e44', '#d6336c'][k % 5]}"></i>`).join('');
    return say(p.clip);
  }

  /* ---------- the place grows ---------- */

  const quick = () => fast();
  async function grow() {
    const p = here(), i = stopI, stop = p.stops[i], id = idOf(p, i), kind = stop.grows.animal, word = JOURNEY_WORDS[stop.grows.word];
    const first = (saved.at[id] && saved.at[id].first) || [], again = Boolean(saved.done[id]);
    const gold = first.length >= 5 && first.filter(Boolean).length >= Math.ceil(first.length * 0.8);
    token += 1; games.halt(); current = null;
    const was = looking; looking = false;
    show('place');
    setPlace();
    busy = true; spots();
    ahead([word.clip, JOURNEY_PRAISE.stop.clip, JOURNEY_LINES[p.line].clip]);
    if (!again) {
      /* who has come? It waits at the way in, seen large, until he lets it in */
      line(p.line);
      const wait = scene.waitAt();
      await new Promise((letIn) => { S.guest = { kind, x: wait.x, y: wait.y, let: letIn }; paint(); spots(); if (touched()) say(JOURNEY_LINES[p.line].clip); });
      S.guest = null; spots();
      soft();
      /* it goes to its home: walking with small hops, or, for what perches off the ground, rising to its perch */
      const home = scene.home(stop.thing, kind), from = { x: wait.x, y: wait.y + scene.U * 5 };
      const animal = { kind, x: from.x, y: from.y, flip: home.x > from.x, size: 2, up: 0 };
      S.animals.push(animal);
      await scene.tween(1900, (t) => { animal.x = from.x + (home.x - from.x) * t; animal.y = from.y + (home.y - from.y) * t - Math.abs(Math.sin(t * Math.PI * 5)) * scene.U * 0.5; animal.up = (home.up || 0) * t; animal.size = 2 - (2 - sizeOf(kind)) * t; paint(); }, quick());
      animal.flip = false; animal.y = home.y; animal.up = home.up || 0; paint();
      await say(word.clip);
    } else {
      /* a stop played again: its animal is glad to see him */
      const animal = S.animals.find((a) => a.kind === kind), y0 = animal ? animal.up || 0 : 0;
      if (animal) await scene.tween(700, (t) => { animal.up = y0 + Math.sin(t * Math.PI * 2) ** 2 * scene.U * 1.6; paint(); }, quick());
    }
    if (!was) {
      saved.done[id] = gold || saved.done[id] === 'gold' ? 'gold' : 'plain';
      saved.stop = Math.max(saved.stop, Math.min(i + 1, p.stops.length));
    }
    delete saved.at[id];
    keep();
    S.stops[i].mark = saved.done[id] || null; paint();
    line();
    await praise('stop');
    await pause(900);
    praise(null);
    let book = null;
    if (!was && stop.story && !saved.shelf.includes(stop.story)) { saved.shelf.push(stop.story); keep(); book = stop.story; S.books = saved.shelf.length; paint(); }
    if (!again && !was && i + 1 < p.stops.length) {
      /* the mist lifts from the next stop, and the car drives to it */
      const next = S.stops[i + 1];
      if (next.open < 1) await scene.tween(1300, (t) => { next.open = t; paint(); }, quick());
      await scene.tween(1700, (t) => { Object.assign(S.car, scene.along(i, i + 1, t)); paint(); }, quick());
      S.car.flip = false; paint();
    }
    /* a line of the song comes with some stops: the letters it names are finished here */
    if (!was && !again && stop.sings) { busy = false; await new Promise((sung) => song(stop.sings, sung)); setPlace(); busy = true; spots(); }
    busy = false;
    if (was) { unlook(); setPlace(); return; }      // a parent's look: the picture goes back to what is the child's
    const whole = p.stops.every((s, k) => saved.done[idOf(p, k)]) && !saved.sung.includes(p.id);
    if (whole) { await finishPlace(p); return; }
    spots();
    if (saved.shelf.length) shelf(book);
  }
  /* every stop of the place is finished: what is sung at its end, then اللَّهُ أَكْبَرُ, and the way on opens */
  async function finishPlace(p) {
    for (const item of p.ends || []) await new Promise((sung) => song(item, sung));
    saved.sung.push(p.id); keep();
    setPlace();
    /* (setPlace has put the car at the way out already; it drives there in a moment) */
    const on = nextOf(p), n = p.stops.length;
    if (on) Object.assign(S.car, scene.spot(n - 1), { flip: false });
    S.far = 1;
    busy = true; spots(); paint();
    await praise('place');
    await pause(1600);
    praise(null);
    await scene.tween(1600, (t) => { S.far = 1 - (1 - farOf(p)) * t; paint(); }, quick());
    if (on) {
      await scene.tween(1500, (t) => { Object.assign(S.car, scene.along(n - 1, n, scene.out() * t)); paint(); }, quick());
      S.car.flip = false; paint();
    }
    busy = false; spots(); line();
    if (saved.shelf.length) shelf(null);
  }
  /* a song on a sheet of its own: a line of the names song, the whole of it, or the sounds song */
  const songFiles = {};
  const timesOf = (which) => { const file = which === 'sounds' ? JOURNEY_SOUNDS_SONG.times : JOURNEY_SONG.times; if (!songFiles[file]) songFiles[file] = fetch(file).then((r) => r.json()).catch(() => null); return songFiles[file]; };
  async function song(item, then) {
    const t = await timesOf(item.song);
    let data;
    if (item.song === 'sounds') {
      data = { kind: 'sounds', clip: JOURNEY_SOUNDS_SONG.clip, letters: t ? t.letters : [], times: t ? t.times : [], end: t ? t.times[t.times.length - 1] : 0 };
    } else if (item.line === undefined) {
      /* the whole song: its four lines, one under another */
      data = { kind: 'names', clip: JOURNEY_SONG.clip, rows: JOURNEY_SONG.lines, times: t ? t.times.slice(0, 28) : JOURNEY_SONG.lines.flat().map((_, k) => k * 0.5), end: t ? t.ends[t.ends.length - 1] : 14 };
    } else {
      const n = item.line, from = t ? t.lines[n] : 0, letters = JOURNEY_SONG.lines[n];
      data = { kind: 'names', clip: JOURNEY_SONG.clip, rows: [letters], times: t ? t.times.slice(from, from + letters.length) : letters.map((_, k) => k * 0.5), end: t ? t.ends[n] : letters.length * 0.5 };
    }
    steps = [{ kind: 'song', line: 'sing', meet: true }]; stepI = 0; told = new Set();
    const mine = ++token, alive = () => mine === token && view === 'stop';
    show('stop');
    $('jr-body').hidden = false; $('jr-play').hidden = true; $('jr-find').hidden = true;
    setLine('sing');
    stepDone = false; nav(); $('jr-prev').disabled = true;
    api.afterSong = () => { api.afterSong = null; token += 1; sound.stop(); show('place'); then(); };
    $('jr-body').innerHTML = '';
    await pause(PACE.SETTLE);
    if (!alive()) return;
    await tell('sing');
    if (!alive()) return;
    current = data.kind === 'sounds' ? ui.soundsSong($('jr-body'), data, alive) : ui.song($('jr-body'), data, alive);
    await current.done;
    if (!alive()) return;
    stepDone = true;
    $('jr-next').disabled = false; $('jr-next').classList.add('ready');
  }

  /* ---------- the shelf of stories ---------- */

  const books = {};
  async function shelf(fresh) {
    const box = $('jr-books');
    box.innerHTML = '';
    for (const id of saved.shelf) {
      if (!books[id]) books[id] = await fetch(`stories/${id}.json`).then((r) => r.json()).catch(() => null);
      const book = books[id];
      if (!book) continue;
      const b = el('button', 'jr-book' + (id === fresh ? ' jr-new' : '')); b.type = 'button';
      const img = el('img'); img.src = book.picture; img.alt = '';
      b.append(img, el('span', '', book.title));
      b.onclick = () => { sound.stop(); location.href = `story.html?s=${encodeURIComponent(id)}&from=journey`; };
      box.append(b);
    }
    if (!box.children.length) return;
    /* (the books are fetched first: if he has gone on meanwhile, to a stop or a song, the shelf does not come over it) */
    if (view !== 'place' || busy) return;
    show('shelf');
  }
  $('jr-shelf-on').onclick = () => { show('place'); };
  $('jr-shelf-door').onclick = () => { if (!busy && view === 'place') shelf(null); };

  /* ---------- the parents' corner ---------- */

  const BEATS = [['warm', 'تَسْخِين'], ['meet', 'الْجَدِيد'], ['games', 'أَلْعَاب'], ['mission', 'الْمُهِمَّة'], ['grow', 'النِّهَايَة']];
  function corner(placeId) {
    const box = $('jr-corner-body'), p = working(placeId);
    box.innerHTML = '';
    box.append(el('p', '', 'هُنَا يَفْتَحُ الْوَالِدَانِ أَيَّ مَحَطَّةٍ مِنْ أَيِّ جُزْءٍ فِيهَا، وَيَرَيَانِ مَا يُخْطِئُ فِيهِ الطِّفْلُ، وَيُحَدِّدَانِ مَكَانَهُ فِي الرِّحْلَةِ.'));
    /* the places, to look into any of them */
    const where = el('div', 'jr-crow');
    for (const q of JOURNEY_PLACES) {
      if (!q.stops.length) continue;
      const chip = el('button', 'jr-chip' + (q === p ? ' jr-here' : ''), q.name); chip.type = 'button';
      chip.onclick = () => corner(q.id);
      where.append(chip);
    }
    box.append(where);
    box.append(el('h3', '', p.name));
    /* a look into a place he is not in: the picture is that place's while the look lasts, and his own after it */
    const lookAt = () => { if (saved.place !== p.id) { looked = saved.place; saved.place = p.id; saved.stop = reachOf(p); } show('place'); setPlace(); looking = true; };
    p.stops.forEach((s, i) => {
      const row = el('div', 'jr-cstop'), name = el('span', 'jr-cname', s.kind === 'card' ? s.letters.join(' ') : (s.reads || []).slice(0, 3).join('، ') + ((s.reads || []).length > 3 ? ' …' : ''));
      name.append(el('small', '', s.kind === 'card' ? 'بِطَاقَات' : 'قِرَاءَة'));
      row.append(name);
      for (const [beat, label] of BEATS) {
        if (beat === 'warm' && i === 0) continue;
        const chip = el('button', 'jr-chip', label); chip.type = 'button';
        chip.onclick = async () => {
          lookAt();
          const all = await stepsOf(p, i), at = all.findIndex((st) => st.beat === beat);
          openStop(i, Math.max(0, at));
        };
        row.append(chip);
      }
      const hereChip = el('button', 'jr-chip' + (saved.place === p.id && saved.stop === i ? ' jr-here' : ''), 'هُوَ هُنَا'); hereChip.type = 'button';
      hereChip.onclick = () => {
        /* he stands here: all before it is finished (plain where it was not), and nothing from here on */
        looked = null;
        saved.place = p.id; saved.stop = i; saved.at = {};
        const mine = JOURNEY_PLACES.indexOf(p), stories = [];
        JOURNEY_PLACES.forEach((q, n) => q.stops.forEach((st, k) => {
          const id = idOf(q, k), behind = n < mine || (n === mine && k < i);
          if (behind) { saved.done[id] = saved.done[id] || 'plain'; if (st.story) stories.push(st.story); } else delete saved.done[id];
        }));
        saved.sung = JOURNEY_PLACES.filter((q, n) => n < mine && q.stops.length).map((q) => q.id);
        saved.shelf = stories;
        keep(); corner(p.id);
      };
      row.append(hereChip);
      box.append(row);
    });
    const row = el('div', 'jr-crow');
    /* what is sung in this place: at one of its stops, or at its end */
    for (const item of [...p.stops.map((st) => st.sings).filter(Boolean), ...(p.ends || [])]) {
      const letters = item.song === 'names' && item.line !== undefined ? JOURNEY_SONG.lines[item.line] : null;
      const chip = el('button', 'jr-chip', item.song === 'sounds' ? 'أُنْشُودَةُ الْأَصْوَاتِ' : letters ? `الْأُنْشُودَة: ${letters[0]} - ${letters[letters.length - 1]}` : 'الْأُنْشُودَةُ كُلُّهَا'); chip.type = 'button';
      chip.onclick = () => { lookAt(); song(item, () => { closeStop(); }); };
      row.append(chip);
    }
    const openAll = el('button', 'jr-chip' + (saved.open ? ' jr-here' : ''), 'اِفْتَحْ كُلَّ الْمَحَطَّاتِ'); openAll.type = 'button';
    openAll.onclick = () => { saved.open = !saved.open; keep(); corner(p.id); };
    const reset = el('button', 'jr-chip', 'مِنَ الْبِدَايَةِ'); reset.type = 'button';
    reset.onclick = () => { if (reset.dataset.sure) { looked = null; saved = blank(); keep(); corner(); } else { reset.dataset.sure = '1'; reset.textContent = 'مِنَ الْبِدَايَةِ؟ اِضْغَطْ مَرَّةً أُخْرَى'; } };
    row.append(openAll, reset);
    box.append(row);
    box.append(el('h3', '', 'مَا يُخْطِئُ فِيهِ'));
    const missed = el('div', 'jr-missed'), KIND = { n: 'اِسْم', s: 'صَوْت', f: 'أَوَّلُ الْكَلِمَةِ', w: 'كَلِمَة', y: 'مَقْطَع', j: 'شَكْل' };
    for (const [key, count] of Object.entries(saved.miss).sort((a, b) => b[1] - a[1])) {
      const [kind, what, vowel] = key.split(':');
      const text = kind === 's' ? (journeySounds(what).find((s) => s.vowel === vowel) || {}).text || what : what;
      const item = el('span', '', text);
      item.append(el('small', '', `${KIND[kind] || ''} ×${count.toLocaleString('ar-EG')}`));
      missed.append(item);
    }
    if (!missed.children.length) missed.append(el('p', '', 'لَا شَيْءَ الْآنَ.'));
    box.append(missed);
    show('corner');
  }
  $('jr-corner-close').onclick = () => {
    let begun = false;
    try { begun = Boolean(sessionStorage.getItem('journey-on')); } catch (e) { /* private browsing */ }
    looking = false;
    unlook();
    show('place'); setPlace();
    if (!begun) show('start');      // opened from the first screen: back to it
  };
  /* its way in: an entry of the ☰ menu that answers only when held down, so a child's tap opens nothing */
  {
    const menu = document.querySelector('.menu');
    if (menu) {
      const b = el('button', 'menu-item jr-menuhold'); b.type = 'button';
      b.innerHTML = '<i></i><span>رُكْنُ الْوَالِدَيْنِ: اِضْغَطْ طَوِيلًا</span>';
      let timer = 0;
      const stop = () => { clearTimeout(timer); b.classList.remove('jr-holding'); };
      b.addEventListener('pointerdown', () => { b.classList.add('jr-holding'); timer = setTimeout(() => { stop(); menu.hidden = true; token += 1; games.halt(); sound.stop(); praise(null); corner(); }, 1400); });
      for (const type of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(type, stop);
      menu.append(b);
    }
  }

  /* ---------- leaving, and the size of the screen ---------- */

  /* the ✕ leaves a stop for its place, and a sheet over the place for the place; from the place it leaves the journey */
  document.addEventListener('click', (event) => {
    const x = event.target.closest && event.target.closest('#exit');
    if (!x || view === 'place' || view === 'start') return;
    event.preventDefault();
    if (view === 'stop' && steps[0] && steps[0].kind === 'song' && api.afterSong) { api.afterSong(); return; }
    if (view === 'stop') closeStop(); else { show('place'); setPlace(); }
  }, true);
  let timer = 0;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (view === 'start') return;
      const guest = S.guest;
      if (!busy) setPlace(); else { scene.layout(here().id); if (guest) Object.assign(guest, scene.waitAt()); paint(); spots(); }
      if (view === 'stop' && steps[stepI] && ['watch', 'who', 'build', 'find', 'slide'].includes(steps[stepI].kind)) showStep(stepI);
    }, 250);
  });

  /* ---------- the first screen ---------- */

  $('jr-parent-text').textContent = JOURNEY_LINES.parent.text;
  $('jr-parent').onclick = () => say(JOURNEY_LINES.parent.clip);
  $('jr-startart').innerHTML = `<svg viewBox="0 0 320 160" aria-hidden="true"><ellipse cx="70" cy="118" rx="120" ry="34" fill="#A9D08E"/><ellipse cx="250" cy="120" rx="130" ry="30" fill="#B9D99A"/>
    <rect y="112" width="320" height="48" fill="#9CC77B"/><rect y="124" width="320" height="22" fill="#878B90"/><path d="M8 135h26M58 135h26M108 135h26M158 135h26M208 135h26M258 135h26" stroke="#F4EFE2" stroke-width="2.4"/>
    <circle cx="268" cy="34" r="16" fill="#FFE08A"/>
    <g id="jr-startcar" transform="translate(176 132)"><ellipse cx="0" cy="2" rx="46" ry="5" fill="rgba(60,40,20,.16)"/><rect x="-45" y="-27" width="90" height="19" rx="8" fill="#D4533A" stroke="#4A3424" stroke-width="2"/>
    <path d="M-27-26Q-20-45-6-45H19Q30-45 35-26Z" fill="#E8765E" stroke="#4A3424" stroke-width="2"/><path d="M-20-27L-14-40H1V-27ZM6-27V-40H19L27-27Z" fill="#BFE3F5" stroke="#4A3424" stroke-width="1.6"/>
    <rect x="-47" y="-17" width="6" height="5" rx="1.5" fill="#FFE9A8" stroke="#4A3424" stroke-width="1.2"/>
    <circle cx="-27" cy="-8" r="9" fill="#2B2622" stroke="#4A3424" stroke-width="2"/><circle cx="-27" cy="-8" r="3.6" fill="#C9CED4"/><circle cx="26" cy="-8" r="9" fill="#2B2622" stroke="#4A3424" stroke-width="2"/><circle cx="26" cy="-8" r="3.6" fill="#C9CED4"/></g></svg>`;
  function enter(how) {
    show('place');
    setPlace();
    const p = here();
    if (how === 'arrived' && p.id !== 'home') {
      /* the car drives in from the road */
      busy = true; spots();
      const to = isDone(p) && nextOf(p) ? p.stops.length - 1 + scene.out() : clamp(saved.stop, 0, p.stops.length - 1);
      scene.tween(1800 + to * 260, (t) => { Object.assign(S.car, scene.along(-1, to, t)); paint(); }, quick()).then(() => { S.car.flip = false; paint(); busy = false; spots(); });
      return;
    }
    if (how === 'mission' && backTo) { looking = backTo.look; openStop(Math.max(0, p.stops.findIndex((s, i) => idOf(p, i) === backTo.id))); return; }
    if (touched() && placeLine) say(placeLine.clip);
  }
  $('jr-begin').onclick = async () => {
    const b = $('jr-begin');
    if (b.disabled) return;
    b.disabled = true; b.classList.remove('jr-call');
    sound.unlock();
    try { sessionStorage.setItem('journey-on', '1'); } catch (e) { /* private browsing */ }
    const car = $('jr-startcar');
    if (car && !fast()) car.animate([{ transform: 'translate(176px,132px)' }, { transform: 'translate(-80px,132px)' }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
    await Promise.all([say(JOURNEY_LINES.parent.clip), pause(1300)]);
    enter();
  };

  /* ---------- the opening ---------- */

  const back = taken();
  let on = false;
  try { on = Boolean(sessionStorage.getItem('journey-on')); } catch (e) { /* private browsing */ }
  /* for a review: journey.html?stop=3&beat=mission opens that stop of the place he is in at that beat, as the
     parents' corner does; with place=forest or place=garden, of that place */
  const ask = new URLSearchParams(location.search);
  Promise.all([games.ready, document.fonts.load('700 60px "Noto Naskh Arabic"', 'أسد')]).then(async () => {
    api.ready = true;
    if (ask.has('stop')) {
      const p = working(ask.get('place')), i = clamp(Number(ask.get('stop')) - 1 || 0, 0, p.stops.length - 1);
      if (saved.place !== p.id) { looked = saved.place; saved.place = p.id; saved.stop = reachOf(p); }
      show('place'); setPlace();
      looking = true;
      const all = await stepsOf(p, i), at = all.findIndex((st) => st.beat === ask.get('beat'));
      openStop(i, Math.max(0, at));
      return;
    }
    if (back || on) enter(back);
  });

  Object.defineProperty(api, 'saved', { get: () => JSON.parse(JSON.stringify(saved)) });
  Object.assign(api, {
    state: () => ({ view, place: saved.place, stop: stopI, step: stepI, kind: steps[stepI] ? steps[stepI].kind : null, game: steps[stepI] ? steps[stepI].game || null : null, done: stepDone, busy, guest: Boolean(S.guest), reached: saved.stop, looking, finished: isDone(here()), next: nextOf(here()) ? nextOf(here()).id : null }),
    steps: () => steps.map((s) => ({ kind: s.kind, beat: s.beat, game: s.game || null, line: s.line || null, n: s.questions ? s.questions.length : s.rows ? s.rows.length : 1 })),
    stepsOf: (i, place) => stepsOf(working(place), i),
    open: (i, step) => openStop(i, step),
    go, close: closeStop, enter, corner, goPlace,
    current: () => current,
    answer: () => (current && current.answer ? current.answer() : null),
    games, scene, S,
    /* for a script: the ride as it would come back, each row right at the first try or not */
    finishRide(first) { const r = saved.ride || null; if (r) { r.result = { first }; keep(); } return r; },
    reset() { saved = blank(); keep(); },
    spotOf: (i) => { const b = [...$('jr-spots').children][i]; if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
  });
  window.journeyGame = api;
})();
