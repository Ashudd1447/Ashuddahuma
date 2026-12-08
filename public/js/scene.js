/* اِبْحَثْ عَنِ الصَّوْتِ, the third game of the sounds door (the father liked
   it, 2026-12-01: "the sound scene"). One large picture of a place
   (SOUND_SCENES in sounds-words.js: the farm, the street, the garden); the
   sounds of the things in it play one at a time, in a shuffled order, and he
   taps the thing that made it. Right: a green ring stays round it, its
   picture lights in the strip below, its name shows and is said. A tap on
   another thing in the picture is the buzzer; a tap on nothing is nothing.
   When all are found, a chime and أحسنت, and the green arrow to the next
   scene. The scene reached is kept under `scene`. Fusha only.

   One voice at a time (the father, 2026-12-06): the question and a name
   said hold the voice until they have ended; meanwhile the picture fades to
   grey, a speaker pulses beside what is said, and a tap on it makes the
   speaker bounce (sound.speak, sound.lock). A thing's own sound may be
   answered while it plays, as before: its speaker pulses on the listen
   button, and only a tap on that button waits for it. On localhost,
   window.sceneGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'scene';
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const byId = Object.fromEntries(SOUNDS.map((s) => [s.id, s]));
  let files = {};
  const ready = soundFiles().then((found) => { files = found; });
  /* A thing's sound may be answered while it plays: it holds no lock; a tap
     on the listen button waits for it. */
  let asking = 0;
  const playSound = (s) => {
    if (!files[s.id]) return Promise.resolve();
    const mine = ++asking;
    return sound.speak(files[s.id], { shaped: true, max: s.max || 5, el: $('listen'), self: true, free: true })
      .then(() => { if (mine === asking) asking = 0; });
  };
  const sayLine = () => sound.speak(SOUND_LINES.find.clip, { el: $('line'), least: 1200 });

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  let index = 0;
  try { index = Math.max(0, Number((JSON.parse(localStorage.getItem(KEY) || 'null') || {}).at) || 0) % SOUND_SCENES.length; } catch { index = 0; }
  let scene = null;
  let queue = [];
  let target = null;
  let found = new Set();
  let busy = false;
  let token = 0;

  function open(i) {
    sound.hush();
    asking = 0;
    const mine = ++token;
    index = ((i % SOUND_SCENES.length) + SOUND_SCENES.length) % SOUND_SCENES.length;
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, at: index })); } catch { /* private browsing */ }
    scene = SOUND_SCENES[index];
    found = new Set();
    queue = shuffle(scene.spots.map((spot) => spot.id));
    target = null;
    busy = false;
    $('next').hidden = true;
    $('line').textContent = SOUND_LINES.find.name;
    $('line').classList.remove('answer');
    const box = $('box');
    box.querySelectorAll('.scene-ring').forEach((ring) => ring.remove());
    box.style.setProperty('--ratio', scene.ratio);
    $('scene').src = `images/${scene.picture}.webp`;
    const strip = $('strip');
    strip.textContent = '';
    for (const spot of scene.spots) {
      const img = document.createElement('img');
      img.src = `images/${byId[spot.id].picture}.webp`;
      img.alt = '';
      img.dataset.id = spot.id;
      strip.append(img);
    }
    fit();
    ready.then(() => {
      sound.preload(scene.spots.map((spot) => files[spot.id]).filter(Boolean));
      return sayLine();
    }).then(() => wait(300)).then(() => { if (mine === token) next(); });
  }

  function next() {
    const mine = token;
    busy = false;
    target = queue.shift() || null;
    if (!target) {
      sound.chime();
      wait(450).then(() => sound.play('well-done')).then(() => { if (mine === token) $('next').hidden = false; });
      return;
    }
    $('line').textContent = SOUND_LINES.find.name;
    $('line').classList.remove('answer');
    // Its sound waits for anything a tap set saying meanwhile.
    const now = target;
    sound.quiet().then(() => { if (mine === token && target === now) playSound(byId[now]); });
  }

  /* Which things of the picture are under a tap, by their ellipses. */
  function hits(event) {
    const rect = $('box').getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    return scene.spots.filter((spot) => ((x - spot.x) / spot.rx) ** 2 + ((y - spot.y) / spot.ry) ** 2 <= 1);
  }

  $('box').addEventListener('click', (event) => {
    if (sound.listenFirst(event) || !target || busy) return;
    const under = hits(event);
    const spot = under.find((s) => s.id === target);
    if (!spot) {
      if (!under.length) return;
      const box = $('box');
      box.classList.remove('miss');
      void box.offsetWidth;
      box.classList.add('miss');
      sound.wrong();
      return;
    }
    busy = true;
    const mine = token;
    found.add(target);
    const ring = document.createElement('span');
    ring.className = 'scene-ring';
    Object.assign(ring.style, {
      left: `${(spot.x - spot.rx) * 100}%`, top: `${(spot.y - spot.ry) * 100}%`,
      width: `${spot.rx * 200}%`, height: `${spot.ry * 200}%`,
    });
    $('box').append(ring);
    const thumb = $('strip').querySelector(`[data-id="${target}"]`);
    if (thumb) thumb.classList.add('found');
    const s = byId[target];
    $('line').textContent = s.name;
    $('line').classList.add('answer');
    sound.hush();
    asking = 0;
    sound.chime();
    // The voice is held from the right answer: the name follows the chime.
    const free = sound.lock($('line'));
    const said = wait(400).then(() => sound.speak(soundName(s.id), { el: $('line'), least: 900 }));
    said.then(free);
    said.then(() => wait(900)).then(() => { if (mine === token) next(); });
  });

  $('listen').addEventListener('click', (event) => {
    if (!target || sound.listenFirst(event)) return;
    if (asking) sound.nudge(event);
    else playSound(byId[target]);
  });
  $('line').addEventListener('click', (event) => {
    if (!$('line').classList.contains('answer') && !sound.listenFirst(event)) sayLine();
  });
  $('next').addEventListener('click', () => open(index + 1));

  function fit() {
    const stage = $('stage');
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height || !scene) return;
    stage.style.setProperty('--scene', `${Math.floor(Math.min(width, height * scene.ratio))}px`);
  }
  addEventListener('resize', fit);

  open(index);

  if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    window.sceneGame = {
      open,
      state: () => ({ scene: scene.id, target, found: [...found], left: [...queue] }),
      tapAt: (fx, fy) => {
        const rect = $('box').getBoundingClientRect();
        $('box').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: rect.left + fx * rect.width, clientY: rect.top + fy * rect.height }));
      },
      answer: () => { const spot = scene.spots.find((s) => s.id === target); window.sceneGame.tapAt(spot.x, spot.y); },
    };
  }
})();
