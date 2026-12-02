/* اِبْحَثْ عَنِ الصَّوْتِ, the third game of the sounds door (the father liked
   it, 2026-12-01: "the sound scene"). One large picture of a place
   (SOUND_SCENES in sounds-words.js: the farm, the street, the garden); the
   sounds of the things in it play one at a time, in a shuffled order, and he
   taps the thing that made it. Right: a green ring stays round it, its
   picture lights in the strip below, its name shows and is said. A tap on
   another thing in the picture is the buzzer; a tap on nothing is nothing.
   When all are found, a chime and أحسنت, and the green arrow to the next
   scene. The scene reached is kept under `scene`. Fusha only. On localhost,
   window.sceneGame. */
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'scene';
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const byId = Object.fromEntries(SOUNDS.map((s) => [s.id, s]));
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

  let index = 0;
  try { index = Math.max(0, Number((JSON.parse(localStorage.getItem(KEY) || 'null') || {}).at) || 0) % SOUND_SCENES.length; } catch { index = 0; }
  let scene = null;
  let queue = [];
  let target = null;
  let found = new Set();
  let busy = false;
  let token = 0;

  function open(i) {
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
      return sound.play(SOUND_LINES.find.clip);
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
    playSound(byId[target]);
  }

  /* Which things of the picture are under a tap, by their ellipses. */
  function hits(event) {
    const rect = $('box').getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    return scene.spots.filter((spot) => ((x - spot.x) / spot.rx) ** 2 + ((y - spot.y) / spot.ry) ** 2 <= 1);
  }

  $('box').addEventListener('click', (event) => {
    if (!target || busy) return;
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
    sound.stop();
    sound.chime();
    wait(400).then(() => sound.play(soundName(s.id))).then(() => wait(900)).then(() => { if (mine === token) next(); });
  });

  $('listen').addEventListener('click', () => { if (target) playSound(byId[target]); });
  $('line').addEventListener('click', () => { if (!$('line').classList.contains('answer')) sound.play(SOUND_LINES.find.clip); });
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
