/* The game world (world.html), a demo for the father's review: one painted
   place, the river crossing, that the child drives through in his red car,
   and one mission in it, "mend the bridge" (2026-12-15; the plan and his
   words are docs/game-world-notes.md). The picture is drawn by Phaser 4
   (js/vendor/phaser.min.js); everything written stands over it in the
   page, in the site's own letters; every sound is the site's (sound.js).

   Four parts, kept apart so that a second place needs data and no new
   engine:
   - the world: the painting in tiles, the ways the car may go (a grid made
     from WORLD.roads and WORLD.open), the car, the camera, what is alive;
   - the activities: the site's own games opened inside the place by one
     contract. launch(id, data) gives a Promise of { completed, attempts,
     time }, or of null when the child left it. A game on its own page runs
     in a frame and reports with postMessage ({ from: 'ashudd-activity',
     id, completed, attempts, time }); the letters' game plays on a board of
     this page;
   - the content: js/world-data.js (places, lines, the mission's spots);
   - progress: one entry in localStorage, `world`: { v: 1, step, boards,
     car }, the step being where the mission stands.

   The mission's steps: intro (the car rolls out of the gate), explore
   (until he finds the bridge: the story), seek (the way through the palm
   grove: a maze), lead (the carpenter's truck follows him to the bridge),
   build (he lays the five sections of deck, counted aloud), word (the
   sign: he builds the word), cross (the farmer's truck crosses), free.

   On localhost, window.worldGame steps it by hand: state(), go(x, y),
   put(x, y), step(name), fast (nothing waits), and the scene itself. */
'use strict';
(() => {
  const D = WORLD, U = D.unit, SPR = U / D.art;
  const $ = (id) => document.getElementById(id);
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
  const root = $('wd');
  const KEY = 'world';
  const STEPS = ['intro', 'explore', 'seek', 'lead', 'build', 'word', 'cross', 'free'];
  const NORTH = 0.64;                     // a length going north shows this much shorter than one going east
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const api = { fast: false, tight: Infinity };
  const wait = (ms) => new Promise((done) => setTimeout(done, api.fast ? 0 : ms));
  const turnTo = (from, to) => ((to - from + 540) % 360) - 180;     // the shorter way round, in degrees

  /* ---------- what is kept ---------- */

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 1 && STEPS.includes(s.step)) return { v: 1, step: s.step, boards: clamp(s.boards | 0, 0, 5), car: Array.isArray(s.car) ? s.car : null, heard: s.heard && typeof s.heard === 'object' ? s.heard : {} };
    } catch { /* nothing kept */ }
    return { v: 1, step: 'intro', boards: 0, car: null, heard: {} };
  }
  let save = load();
  let dropped = false;                          // "from the beginning" was asked: nothing more is kept on the way out
  function keep() {
    if (dropped) return;
    if (car) save.car = [Math.round(car.x), Math.round(car.y), Math.round(car.h)];
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private browsing: for this visit only */ }
  }
  const at = (name) => STEPS.indexOf(save.step) >= STEPS.indexOf(name);       // has the mission come this far?

  /* ---------- where the car may go ---------- */

  const CELL = 24, COLS = Math.ceil(D.size[0] / CELL), ROWS = Math.ceil(D.size[1] / CELL);
  const ground = new Uint8Array(COLS * ROWS);          // 0 closed, 1 road, 2 open ground
  const group = new Int16Array(COLS * ROWS);           // which connected piece of ground a cell belongs to
  let groups = [];
  const walk = new Uint8Array(COLS * ROWS);            // the ground as it can be driven now: closed where something solid stands
  const solids = [];                                   // what stands on the ground and may not be driven into (WORLD.bodies)
  const inside = (pts, x, y) => {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  const toLine = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  };
  function lay() {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = (c + 0.5) * CELL, y = (r + 0.5) * CELL;
      let k = 0;
      for (const o of D.open) if (inside(o.pts, x, y)) { k = o.fast ? 1 : 2; break; }
      if (k) for (const [hx, hy, hr] of D.holes) if (Math.hypot(x - hx, y - hy) < hr) k = 0;
      for (const road of D.roads) {
        if (road.when === 'bridge' && !at('cross')) continue;
        for (let i = 1; i < road.pts.length && k !== 1; i++) if (toLine(x, y, ...road.pts[i - 1], ...road.pts[i]) <= road.hw) k = 1;
      }
      ground[r * COLS + c] = k;
    }
    fence();
  }
  /* A solid thing's middle line on the ground (a length going north counted in full), and how far apart two are:
     under zero, their bodies overlap. */
  const spine = (b, x = b.x, y = b.y, h = b.h || 0) => { const a = (h * Math.PI) / 180, dx = Math.cos(a) * (b.half || 0), dy = Math.sin(a) * (b.half || 0), gy = y / NORTH; return [x - dx, gy - dy, x + dx, gy + dy]; };
  const apart = (a, b, x, y, h) => {
    const p = spine(a, x, y, h), q = spine(b);
    return Math.min(toLine(p[0], p[1], q[0], q[1], q[2], q[3]), toLine(p[2], p[3], q[0], q[1], q[2], q[3]), toLine(q[0], q[1], p[0], p[1], p[2], p[3]), toLine(q[2], q[3], p[0], p[1], p[2], p[3])) - a.r - b.r;
  };
  const GAP = D.bodies.gap;                            // the ground always left between two bodies
  const moving = (b) => (b.speed || 0) > 4;            // a truck that waits for its way to clear stands, and is gone round
  /* What stands still closes the cells its body covers, widened by the car's own body: the car's way goes round it,
     and the car's middle never comes where the two would overlap. Then the pieces of ground that hang together are
     found again. Called whenever a solid thing comes to rest, moves off or is taken away (refence). */
  function fence() {
    walk.set(ground);
    const pad = D.bodies.car.r + GAP + 20;            // the car's half width, the gap, and what a cell's own size may hide
    for (const b of solids) {
      if (!b.on || b === car || moving(b)) continue;
      const [ax, ay, bx, by] = spine(b), reach = b.r + pad;
      const c0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach) / CELL)), c1 = Math.min(COLS - 1, Math.floor((Math.max(ax, bx) + reach) / CELL));
      const r0 = Math.max(0, Math.floor(((Math.min(ay, by) - reach) * NORTH) / CELL)), r1 = Math.min(ROWS - 1, Math.floor(((Math.max(ay, by) + reach) * NORTH) / CELL));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (toLine((c + 0.5) * CELL, ((r + 0.5) * CELL) / NORTH, ax, ay, bx, by) < reach) walk[r * COLS + c] = 0;
    }
    group.fill(0);
    groups = [null];
    for (let i = 0; i < walk.length; i++) {
      if (!walk[i] || group[i]) continue;
      const id = groups.length, cells = [i], stack = [i];
      group[i] = id;
      while (stack.length) {
        const k = stack.pop(), c = k % COLS, r = (k / COLS) | 0;
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const cc = c + dc, rr = r + dr, n = rr * COLS + cc;
          if (cc < 0 || rr < 0 || cc >= COLS || rr >= ROWS || !walk[n] || group[n]) continue;
          group[n] = id; cells.push(n); stack.push(n);
        }
      }
      groups.push(cells);
    }
  }
  let fenced = '';
  function refence() {
    let now = '';
    for (const b of solids) if (b.on && b !== car && !moving(b)) now += `${Math.round(b.x / 12)},${Math.round(b.y / 12)},${Math.round((b.h || 0) / 10)};`;
    if (now !== fenced) { fenced = now; fence(); }
  }
  /* Would this body, put there and turned so, come into another, and nearer to it than it is now? The one rule
     nothing breaks: the car, a truck, a turn on the spot. Moving apart is always allowed. */
  const bars = (v, nx, ny, nh) => solids.some((o) => { if (o === v || !o.on) return false; const then = apart(v, o, nx, ny, nh); return then < GAP && then < apart(v, o) - 0.01; });
  /* the least ground between any vehicle and anything solid, now (the test watches it) */
  const clearance = (who) => { let least = Infinity; for (const a of solids) { if (!a.on || !a.half) continue; for (const b of solids) if (b !== a && b.on) { const d = apart(a, b); if (d < least) { least = d; if (who) who.pair = [a, b]; } } } return least; };
  /* a body that was put somewhere (a kept place, a scene's own places) and lies in another is moved to the nearest free ground */
  function settle(v) {
    const lies = (x, y) => solids.some((o) => o !== v && o.on && apart(v, o, x, y) < GAP);
    if (!lies(v.x, v.y)) return;
    let best = null, least = Infinity;
    for (let k = 0; k < walk.length; k++) { if (!walk[k]) continue; const [x, y] = middle(k), d = Math.hypot(x - v.x, y - v.y); if (d < least && !lies(x, y)) { least = d; best = [x, y]; } }
    if (best) { [v.x, v.y] = best; place(v); }
  }
  const cellOf = (x, y) => clamp(Math.floor(y / CELL), 0, ROWS - 1) * COLS + clamp(Math.floor(x / CELL), 0, COLS - 1);
  const groundAt = (x, y) => ground[cellOf(x, y)];
  const middle = (k) => [((k % COLS) + 0.5) * CELL, (((k / COLS) | 0) + 0.5) * CELL];
  /* the open cell nearest a place, among those the car can reach from where it stands */
  function nearest(x, y, from) {
    const k = cellOf(x, y);
    if (walk[k] && group[k] === from) return k;
    let best = -1, least = Infinity;
    for (const n of groups[from] || []) { const [mx, my] = middle(n), d = (mx - x) ** 2 + (my - y) ** 2; if (d < least) { least = d; best = n; } }
    return best;
  }
  const clear = (ax, ay, bx, by) => {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 9);
    for (let i = 0; i <= n; i++) if (!walk[cellOf(lerp(ax, bx, i / n), lerp(ay, by, i / n))]) return false;
    return true;
  };
  /* A way from one place to another over the open cells (A*), drawn straight wherever nothing stands between. */
  const gScore = new Float32Array(COLS * ROWS), came = new Int32Array(COLS * ROWS), stamp = new Uint32Array(COLS * ROWS);
  let stampNow = 0;
  function way(sx, sy, tx, ty) {
    let start = cellOf(sx, sy);
    if (!walk[start]) { let best = -1, least = Infinity; for (let i = 0; i < walk.length; i++) if (walk[i]) { const [mx, my] = middle(i), d = (mx - sx) ** 2 + (my - sy) ** 2; if (d < least) { least = d; best = i; } } start = best; }
    const goal = nearest(tx, ty, group[start]);
    if (start < 0 || goal < 0) return null;
    const exact = cellOf(tx, ty) === goal;
    stampNow++;
    const heap = [], push = (k, f) => { heap.push([f, k]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top[1]; };
    const gc = goal % COLS, gr = (goal / COLS) | 0;
    const guess = (k) => { const dc = Math.abs((k % COLS) - gc), dr = Math.abs(((k / COLS) | 0) - gr); return (Math.max(dc, dr) + 0.414 * Math.min(dc, dr)) * CELL; };
    gScore[start] = 0; came[start] = -1; stamp[start] = stampNow; push(start, guess(start));
    let found = false;
    while (heap.length) {
      const k = pop();
      if (k === goal) { found = true; break; }
      const c = k % COLS, r = (k / COLS) | 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dc && !dr) continue;
        const cc = c + dc, rr = r + dr;
        if (cc < 0 || rr < 0 || cc >= COLS || rr >= ROWS) continue;
        const n = rr * COLS + cc;
        if (!walk[n]) continue;
        if (dc && dr && (!walk[r * COLS + cc] || !walk[rr * COLS + c])) continue;       // no cutting a corner
        const g = gScore[k] + (dc && dr ? 1.414 : 1) * CELL * (ground[n] === 2 ? 1.7 : 1);
        if (stamp[n] === stampNow && g >= gScore[n]) continue;
        stamp[n] = stampNow; gScore[n] = g; came[n] = k; push(n, g + guess(n));
      }
    }
    if (!found) return null;
    const cells = [];
    for (let k = goal; k >= 0; k = came[k]) cells.push(k);
    cells.reverse();
    const pts = cells.map(middle);
    pts[0] = [sx, sy];
    if (exact) pts[pts.length - 1] = [tx, ty];
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1;) {
      let j = pts.length - 1;
      while (j > i + 1 && !clear(pts[i][0], pts[i][1], pts[j][0], pts[j][1])) j--;
      out.push(pts[j]);
      i = j;
    }
    return out;
  }

  /* ---------- the page around the picture ---------- */

  const lineEl = $('wd-line'), nameEl = $('wd-name'), praiseEl = $('wd-praise'), sayEl = $('wd-say'), hornEl = $('wd-horn');
  const show = (el, on) => { if (on) { el.hidden = false; void el.offsetWidth; el.classList.remove('wd-off'); } else { el.classList.add('wd-off'); } };
  for (const el of [lineEl, nameEl, praiseEl, sayEl, hornEl]) el.classList.add('wd-off');
  let lineNow = null;
  /* the line of what to do: shown, said, and said again when it is touched */
  function setLine(line, speak = true) {
    lineNow = line;
    if (!line) { show(lineEl, false); return Promise.resolve(); }
    lineEl.textContent = line.text;
    show(lineEl, true);
    lineEl.classList.remove('wd-new'); void lineEl.offsetWidth; lineEl.classList.add('wd-new');
    return speak ? sound.play(line.clip) : Promise.resolve();
  }
  lineEl.addEventListener('click', () => { if (lineNow) sound.play(lineNow.clip); });
  /* a text with its recording: it stays while it is said, and at least long enough to be read to him */
  const spoken = async (line) => { await Promise.all([sound.play(line.clip), wait(900 + 380 * line.text.split(' ').length)]); };
  let nameTurn = 0;
  async function sayName(text, clip, before, hold = 1500) {
    const mine = ++nameTurn;
    if (before) await before();
    if (mine !== nameTurn) return;
    nameEl.textContent = text;
    show(nameEl, true);
    await Promise.all([sound.play(clip), wait(hold)]);
    if (mine === nameTurn) show(nameEl, false);
  }
  async function praise(line, hold = 1500) {
    praiseEl.textContent = line.text;
    show(praiseEl, true);
    await Promise.all([sound.play(line.clip), wait(hold)]);
    show(praiseEl, false);
  }
  const film = (on) => { if (on) root.dataset.film = '1'; else delete root.dataset.film; show(hornEl, !on && controlsOn); };
  async function tell(line) {
    sayEl.textContent = line.text;
    show(sayEl, true);
    await spoken(line);
    show(sayEl, false);
    await wait(350);
  }

  /* ---------- the activities ---------- */

  const actEl = $('wd-act'), actBox = $('wd-act-box');
  actEl.classList.add('wd-off');
  /* A game of the site on its own page, in a frame over the place. It answers when it is done; the ✕ leaves it. */
  function framed(id, url) {
    return new Promise((resolve) => {
      const frame = document.createElement('iframe');
      frame.title = id;
      frame.src = url;
      const began = performance.now();
      let over = false;
      const end = async (result) => {
        if (over) return;
        over = true;
        removeEventListener('message', heard);
        delete root.dataset.inside;
        $('wd-act-close').onclick = null;
        show(actEl, false);
        game.loop.wake();
        await wait(450);
        frame.remove();
        actEl.hidden = true;
        resolve(result);
      };
      const heard = (event) => {
        if (event.origin !== location.origin || !event.data || event.data.from !== 'ashudd-activity' || event.data.id !== id) return;
        end({ completed: Boolean(event.data.completed), attempts: event.data.attempts || 1, time: Math.round((performance.now() - began) / 1000) });
      };
      addEventListener('message', heard);
      $('wd-act-close').onclick = () => end(null);
      actBox.append(frame);
      root.dataset.inside = '1';
      show(actEl, true);
      setTimeout(() => { if (!over) game.loop.sleep(); }, 500);
      api.frame = frame;
      api.endFrame = end;
    });
  }
  /* The letters' game "build the word", on a board of this page (letter-games.js). */
  const wordEl = $('wd-word');
  wordEl.classList.add('wd-off');
  let letters = null;
  function wordBoard(data) {
    return new Promise((resolve) => {
      const began = performance.now();
      let wrongs = 0, token = 0;
      const soft = () => sound.tone(1047, 0, 0.16, 0.055);
      if (!letters) {
        letters = window.letterGames.create({
          els: { stage: $('wd-word-stage') },
          fast: () => api.fast,
          say: (clip) => (clip ? sound.play(clip) : Promise.resolve()),
          chime: () => sound.chime(), soft, buzz: () => { wrongs++; sound.wrong(); },
          ahead: (clips) => sound.preload(clips), pause: wait,
          tell: () => Promise.resolve(),
          done: (t) => letters.over && letters.over(t),
        });
      }
      letters.over = async (t) => {
        if (t !== token) return;
        await wait(700);
        show(wordEl, false);
        await wait(450);
        wordEl.hidden = true;
        resolve({ completed: true, attempts: wrongs + 1, time: Math.round((performance.now() - began) / 1000) });
      };
      show(wordEl, true);
      api.word = letters;
      letters.ready.then(() => wait(500)).then(() => {
        token = letters.begin();
        api.wordToken = token;
        letters.build({ w: { word: data.word, clip: data.clip, then: [] }, quick: true }, token);
      });
    });
  }
  const launch = (id, data) => (id === 'maze'
    ? framed('maze', `mazes.html?world=1&maze=${data.number}&line=${encodeURIComponent(D.lines.seek.text)}&clip=${D.lines.seek.clip}`)
    : wordBoard(data));

  /* ---------- the picture ---------- */

  let scene = null, game = null, car = null, truck = null, farmer = null, cam = null;
  let controlsOn = false, finger = null, lastWay = 0;
  const focus = { x: 0, y: 0, zoom: 1, mode: 'car' };
  let baseZoom = 1;
  const things = {};
  const HI = new URLSearchParams(location.search).get('art') !== 'lo' && (navigator.deviceMemory === undefined || navigator.deviceMemory >= 4 || new URLSearchParams(location.search).get('art') === 'hi');
  const GROUND = HI ? 'hi' : 'lo', GROUND_SCALE = U / (HI ? 0.75 : 0.5);

  function preload() {
    const img = (key, file) => this.load.image(key, `images/world/${file || key}.webp`);
    for (let r = 0; r < D.tiles.rows; r++) for (let c = 0; c < D.tiles.cols; c++) img(`ground-${c}-${r}`, `ground-${GROUND}-${c}-${r}`);
    for (let k = 0; k < 5; k++) { img(`bridge-slot-${k}`); img(`bridge-board-${k}`); }
    for (let k = 0; k < D.canopy.parts; k++) img(`canopy-${k}`);
    for (const key of ['bridge-whole', 'bridge-rail', 'farmer', 'duck', 'duck-flap', 'frog', 'frog-leap', 'butterfly', 'egret', 'barrier', 'sign']) img(key);
    this.load.spritesheet('car', 'images/world/car.webp', { frameWidth: 375, frameHeight: 375 });
    this.load.spritesheet('truck', 'images/world/truck.webp', { frameWidth: 375, frameHeight: 375 });
    this.load.on('progress', (p) => { $('wd-load-bar').style.width = `${Math.round(p * 100)}%`; });
  }

  /* small pictures made here: a soft shadow for each heading, a puff, a sparkle, a ring */
  function drawn(sc) {
    const canvas = (key, w, h, draw) => { const t = sc.textures.createCanvas(key, w, h); draw(t.getContext()); t.refresh(); };
    /* soft shapes are painted with gradients, not with the canvas's blur, which an iPad's Safari does not have */
    const soft = (g, dark) => { const f = g.createRadialGradient(0, 0, 0.35, 0, 0, 1); f.addColorStop(0, `rgba(${dark},.62)`); f.addColorStop(0.7, `rgba(${dark},.3)`); f.addColorStop(1, `rgba(${dark},0)`); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); };
    for (let k = 0; k < 16; k++) canvas(`shade-${k}`, 200, 140, (g) => {
      g.translate(100, 70); g.scale(1, NORTH); g.rotate((k * Math.PI) / 8); g.scale(92, 50);
      soft(g, '20,30,10');
    });
    canvas('puff', 48, 48, (g) => { const f = g.createRadialGradient(24, 24, 2, 24, 24, 23); f.addColorStop(0, 'rgba(255,255,255,.9)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 48, 48); });
    canvas('spark', 32, 32, (g) => { g.translate(16, 16); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 15, a = (i * Math.PI) / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
    canvas('ring', 200, 200, (g) => { g.translate(100, 100); g.scale(1, NORTH); g.shadowColor = 'rgba(255,190,40,1)'; g.shadowBlur = 18; g.lineWidth = 15; g.strokeStyle = 'rgba(255,244,200,.98)'; g.beginPath(); g.arc(0, 0, 70, 0, Math.PI * 2); g.stroke(); g.lineWidth = 7; g.strokeStyle = 'rgba(255,205,80,1)'; g.stroke(); });
    canvas('arrow', 96, 104, (g) => { g.translate(48, 50); g.lineJoin = 'round'; g.beginPath(); g.moveTo(-15, -40); g.lineTo(15, -40); g.lineTo(15, 0); g.lineTo(37, 0); g.lineTo(0, 44); g.lineTo(-37, 0); g.lineTo(-15, 0); g.closePath(); g.shadowColor = 'rgba(60,30,0,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = '#ffc533'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); });
    canvas('cloud', 512, 320, (g) => { for (const [x, y, r] of [[170, 170, 150], [270, 140, 170], [350, 180, 140]]) { g.save(); g.translate(x, y); g.scale(r, r); soft(g, '10,25,15'); g.restore(); } });
    canvas('wave', 120, 120, (g) => { g.translate(60, 60); g.scale(1, NORTH); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(0, 0, 50, 0, Math.PI * 2); g.stroke(); });
  }

  /* A car or a truck: where it is (in the painting's pixels), which way it points, and its way ahead. */
  function vehicle(sc, key, x, y, h, long, body) {
    const v = { key, x, y, h, speed: 0, path: null, i: 0, long, fast: 640, slow: 390, on: true, ...body };
    solids.push(v);
    v.shade = sc.add.image(0, 0, 'shade-0').setAlpha(0.6).setScale(long / 148 * U * 1.0);
    v.sprite = sc.add.sprite(0, 0, key, 0).setOrigin(0.5, 0.62).setScale(SPR);
    v.bob = 0;
    place(v);
    return v;
  }
  function place(v) {
    const k = ((Math.round(v.h / 22.5) % 16) + 16) % 16;
    v.sprite.setFrame(k).setPosition(v.x * U, v.y * U - v.bob).setDepth(1000 + v.y * U);
    v.shade.setTexture(`shade-${k}`).setPosition(v.x * U + 7, v.y * U + 5).setDepth(999 + v.y * U);
  }
  const send = (v, pts) => { v.path = pts && pts.length > 1 ? pts : null; v.i = 1; v.spin = 0; v.held = 0; };
  const SLIDE = [0, 25, -25, 50, -50, 75, -75];        // the bends tried, in degrees, when the straight step is barred
  const goTo = (v, x, y) => send(v, way(v.x, v.y, x, y));
  /* along a way given point by point, with no regard for the grid: for the trucks, whose ways are written */
  const arrive = (v) => new Promise((done) => { v.done = done; if (!v.path) done(); });
  function roll(v, dt) {
    if (!v.path) {
      v.speed = Math.max(0, v.speed - 1700 * dt);
      if (v.done) { const d = v.done; v.done = null; d(); }
      return;
    }
    const [tx, ty] = v.path[v.i], dx = tx - v.x, dy = (ty - v.y) / NORTH, d = Math.hypot(dx, dy) || 0.001;
    let rest = d;
    for (let i = v.i + 1; i < v.path.length; i++) rest += Math.hypot(v.path[i][0] - v.path[i - 1][0], (v.path[i][1] - v.path[i - 1][1]) / NORTH);
    const off = turnTo(v.h, (Math.atan2(dy, dx) * 180) / Math.PI);
    /* It turns the shorter way round; where that would swing its body into something, the other way round, and it
       keeps to that way until it faces where it goes; with no room either way the turn waits. */
    if (Math.abs(off) < 8) v.spin = 0;
    const side = v.spin || Math.sign(off) || 1, swing = v.spin ? side * 400 * dt : clamp(off, -400 * dt, 400 * dt), turned = (v.h + swing + 360) % 360;
    if (!bars(v, v.x, v.y, turned)) v.h = turned;
    else if (!v.spin && !bars(v, v.x, v.y, (v.h - side * 400 * dt + 360) % 360)) { v.spin = -side; v.h = (v.h - side * 400 * dt + 360) % 360; }
    let want = (v.free || groundAt(v.x, v.y) === 1 ? v.fast : v.slow) * clamp(Math.cos((off * Math.PI) / 180), 0.3, 1);
    want = Math.min(want, Math.sqrt(2 * 1500 * rest) + 40);
    v.speed += clamp(want - v.speed, -1900 * dt, 1150 * dt);
    const step = Math.min(v.speed * dt, d), toward = Math.atan2(dy, dx);
    /* Nothing solid is driven into. A truck waits until its way is clear. The car slides along what is in its way,
       staying on ground it may drive, and gives up only when no way is left. */
    let nx = 0, ny = 0, free = false;
    for (const bend of v === car ? SLIDE : SLIDE.slice(0, 1)) {
      const a = toward + (bend * Math.PI) / 180, k = bend ? 0.6 : 1;
      nx = v.x + Math.cos(a) * step * k;
      ny = v.y + Math.sin(a) * step * k * NORTH;
      if (!bars(v, nx, ny, v.h) && (!bend || walk[cellOf(nx, ny)])) { free = true; break; }
    }
    if (!free) { v.speed = 0; v.held = (v.held || 0) + dt; if (v === car && v.held > 0.5) v.path = null; return; }
    v.held = 0;
    v.x = nx;
    v.y = ny;
    if (d - step < 10) { v.i++; if (v.i >= v.path.length) { v.path = null; } }
  }

  function create() {
    scene = this;
    cam = this.cameras.main;
    const W = D.size[0] * U, H = D.size[1] * U;
    cam.setBounds(0, 0, W, H);
    drawn(this);
    for (let r = 0; r < D.tiles.rows; r++) for (let c = 0; c < D.tiles.cols; c++) this.add.image(c * D.tiles.w * U, r * D.tiles.h * U, `ground-${c}-${r}`).setOrigin(0).setScale(GROUND_SCALE).setDepth(0);

    /* the bridge: each section of deck as he lays it, the whole of it when the last is in, the near railing in front */
    things.slots = D.bridge.slots.map(([x, y], k) => this.add.image(x * U, y * U, `bridge-slot-${k}`).setOrigin(0).setScale(SPR).setDepth(2).setVisible(false));
    things.whole = this.add.image(D.bridge.whole[0] * U, D.bridge.whole[1] * U, 'bridge-whole').setOrigin(0).setScale(SPR).setDepth(3).setAlpha(0);
    this.add.image(D.bridge.rail[0] * U, D.bridge.rail[1] * U, 'bridge-rail').setOrigin(0).setScale(SPR).setDepth(1000 + D.bridge.railBase * U);
    for (let k = 0; k < D.canopy.parts; k++) this.add.image((D.canopy.at[0] + (k * D.canopy.size[0]) / D.canopy.parts) * U, D.canopy.at[1] * U, `canopy-${k}`).setOrigin(0).setScale(SPR).setDepth(9000);
    things.outline = this.add.graphics().setDepth(4);
    things.ring = this.add.image(0, 0, 'ring').setDepth(9050).setVisible(false);
    this.tweens.add({ targets: things.ring, scale: { from: 0.75, to: 1.15 }, alpha: { from: 1, to: 0.35 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    /* the road's ends */
    for (const [x, y] of D.edges) this.add.image(x * U, y * U, 'barrier').setOrigin(0.5, 0.9).setScale(SPR).setDepth(1000 + y * U);

    life(this);

    /* the sign, the trucks, the car */
    things.sign = this.add.image(D.spots.sign[0] * U, D.spots.sign[1] * U, 'sign').setOrigin(0.5, 0.97).setScale(SPR).setDepth(1000 + D.spots.sign[1] * U).setVisible(false);
    { const t = this.textures.createCanvas('sign-word', 300, 180), g = t.getContext();
      g.font = '700 96px "Noto Naskh Arabic", serif'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a2f16';
      g.fillText(D.word.word, 150, 92); t.refresh(); }
    things.signWord = this.add.image(D.spots.sign[0] * U, (D.spots.sign[1] - 128) * U, 'sign-word').setScale(0.3).setDepth(1001 + D.spots.sign[1] * U).setVisible(false);
    truck = vehicle(this, 'truck', ...D.spots.truckHome, 414, D.bodies.truck);
    truck.free = true; truck.fast = 600;
    farmer = { x: D.spots.farmer[0], y: D.spots.farmer[1], h: 0, on: true, ...D.bodies.truck };
    solids.push(farmer);
    farmer.shade = this.add.image(0, 0, 'shade-0').setAlpha(0.6).setScale((414 / 148) * U);
    farmer.sprite = this.add.image(0, 0, 'farmer').setOrigin(0.5, 0.86).setScale(SPR);
    placeFarmer();
    const [sx, sy, sh] = save.car && save.step !== 'intro' ? save.car : D.spots.start;
    car = vehicle(this, 'car', sx, sy, sh === undefined ? 180 : sh, 300, D.bodies.car);
    /* what else is solid: the barriers at the road's ends, and, while they stand there, the pile of deck and the sign */
    for (const [x, y] of D.edges) solids.push({ x, y, on: true, ...D.bodies.barrier });
    things.pileBody = { x: D.spots.pile[0], y: D.spots.pile[1], on: false, ...D.bodies.pile };
    things.signBody = { x: D.spots.sign[0], y: D.spots.sign[1], on: false, ...D.bodies.sign };
    solids.push(things.pileBody, things.signBody);
    things.point = { ring: this.add.image(0, 0, 'ring').setScale(0.6).setDepth(9060).setVisible(false), arrow: this.add.image(0, 0, 'arrow').setScale(0.6).setDepth(9061).setVisible(false) };
    this.tweens.add({ targets: things.point.ring, scale: { from: 0.5, to: 0.72 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    things.dust = this.add.particles(0, 0, 'puff', { lifespan: 650, speed: { min: 6, max: 26 }, angle: { min: 200, max: 340 }, scale: { start: 0.25, end: 0.85 }, alpha: { start: 0.42, end: 0 }, tint: 0xd9c49a, emitting: false });
    things.dust.setDepth(900);

    lay();
    restore();
    resize();
    this.scale.on('resize', resize);
    addEventListener('resize', fit);
    focus.x = car.x * U; focus.y = car.y * U;
    cam.centerOn(focus.x, focus.y);

    this.input.on('pointerdown', (p) => touch(p, true));
    this.input.on('pointermove', (p) => { if (p.isDown) touch(p, false); });
    this.input.on('pointerup', () => { finger = null; });
    this.input.on('drag', (p, obj, x, y) => { if (obj.board) obj.setPosition(x, y); });
    this.input.on('dragstart', (p, obj) => { if (obj.board) lift(obj); });
    this.input.on('dragend', (p, obj) => { if (obj.board) drop(obj); });
    addEventListener('keydown', (e) => { if (e.key in KEYS) { keys.add(e.key); e.preventDefault(); } });
    addEventListener('keyup', (e) => keys.delete(e.key));

    root.dataset.state = 'ready';
    first();
  }

  /* the farmer's truck on its way over the bridge and off to the market: the boards knock under its wheels */
  function farm(dt) {
    if (!farmer.path) return;
    let step = (api.fast ? 4000 : 470) * dt;
    { const [tx, ty] = farmer.path[Math.min(farmer.i, farmer.path.length - 1)], d = Math.hypot(tx - farmer.x, ty - farmer.y) || 1;
      /* it waits while something is in its way; nothing of the story is: after a long wait it goes on, so the story never hangs */
      if ((farmer.held || 0) < 6 && bars(farmer, farmer.x + ((tx - farmer.x) / d) * 30, farmer.y + ((ty - farmer.y) / d) * 30, 0)) { farmer.speed = 0; farmer.held = (farmer.held || 0) + dt; return; } }
    farmer.speed = 470;
    while (step > 0 && farmer.i < farmer.path.length) {
      const [tx, ty] = farmer.path[farmer.i], dx = tx - farmer.x, dy = ty - farmer.y, d = Math.hypot(dx, dy);
      if (d <= step) { farmer.x = tx; farmer.y = ty; farmer.i++; step -= d; } else { farmer.x += (dx / d) * step; farmer.y += (dy / d) * step; step = 0; }
    }
    placeFarmer();
    farmer.sprite.y -= Math.abs(Math.sin(farmer.x / 22)) * 1.4;
    if (farmer.x > 1240 && farmer.x < 2280 && (farmer.knock = (farmer.knock || 0) - dt) <= 0) { farmer.knock = 0.16; sound.knock(); }
    const gone = farmer.i >= farmer.path.length;
    if ((farmer.x > 2950 || gone) && farmer.passed) { const p = farmer.passed; farmer.passed = null; focus.mode = 'held'; p(); }
    if (gone) { farmer.path = null; farmer.speed = 0; farmer.on = false; farmer.sprite.setVisible(false); farmer.shade.setVisible(false); }
  }
  function placeFarmer() {
    farmer.sprite.setPosition(farmer.x * U, farmer.y * U).setDepth(1000 + farmer.y * U);
    farmer.shade.setPosition(farmer.x * U + 8, farmer.y * U + 4).setDepth(999 + farmer.y * U);
  }

  /* the canvas takes the whole window, at the screen's own pixels (two to a point at most) */
  function fit() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    game.scale.setZoom(1 / dpr);
    game.scale.resize(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
  }
  function resize() {
    const w = scene.scale.width, h = scene.scale.height;
    cam.setSize(w, h);
    baseZoom = Math.min(h / 720, w / 600);
    cam.setZoom(baseZoom * focus.zoom);
  }

  /* ---------- what is alive ---------- */

  function life(sc) {
    /* light on the water */
    const onWater = (p) => {
      for (let n = 0; n < 30; n++) {
        const x = 1060 + Math.random() * 1160, y = Math.random() * D.size[1];
        if (inside(D.river, x, y) && !(x > 1140 && x < 2340 && y > 1230 && y < 1700) && !(x > 1880 && y > 1720 && y < 2110)) { p.x = x * U; p.y = y * U; return; }
      }
      p.x = 1700 * U; p.y = 600 * U;
    };
    sc.add.particles(0, 0, 'spark', { lifespan: { min: 600, max: 1300 }, frequency: 55, quantity: 1, scale: { start: 0.05, end: 0.42, ease: 'Sine.easeOut' }, alpha: { start: 0.95, end: 0 }, rotate: { min: 0, max: 90 }, blendMode: 'ADD', emitZone: { type: 'random', source: { getRandomPoint: onWater } } }).setDepth(4);
    /* clouds' shadows, crossing slowly */
    for (let i = 0; i < 2; i++) {
      const c = sc.add.image(-400 + i * 1500, 250 + i * 620, 'cloud').setScale(2.6).setAlpha(0.13).setDepth(9300);
      sc.tweens.add({ targets: c, x: D.size[0] * U + 900, duration: 95000 + i * 30000, repeat: -1, delay: i * 4000 });
    }
    /* the ducks, on their round of the river */
    things.ducks = [];
    for (let i = 0; i < D.ducks.count; i++) {
      const d = { t: i * 0.9 + 0.2, lag: i * 46, away: 0, sprite: sc.add.image(0, 0, 'duck').setScale(SPR).setDepth(6) };
      things.ducks.push(d);
    }
    /* the frog on its rock */
    things.frog = { home: true, sprite: sc.add.image(D.frog.at[0] * U, D.frog.at[1] * U, 'frog').setOrigin(0.5, 0.85).setScale(SPR).setDepth(1000 + D.frog.at[1] * U) };
    /* butterflies over the flowers */
    things.flies = D.butterflies.map(([x, y], i) => ({ x, y, a: i * 1.7, sprite: sc.add.image(x * U, y * U, 'butterfly').setScale(SPR * 0.9).setDepth(9100) }));
    for (const f of things.flies) sc.tweens.add({ targets: f.sprite, scaleX: { from: SPR * 0.9, to: SPR * 0.25 }, duration: 110 + Math.random() * 60, yoyo: true, repeat: -1 });
    /* an egret, now and then, high over the place, its shadow under it */
    things.egret = { sprite: sc.add.image(-500, 0, 'egret').setScale(SPR * 1.15).setDepth(9500), shade: sc.add.image(-500, 0, 'shade-0').setAlpha(0.28).setScale(0.5).setDepth(9050), next: 9 };
  }
  const ducksPath = (t) => {
    const p = D.ducks.path, n = p.length, i = Math.floor(t) % n, f = t - Math.floor(t), a = p[i], b = p[(i + 1) % n], e = f * f * (3 - 2 * f);
    return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  };
  let clock = 0;
  function live(dt) {
    clock += dt;
    things.ducks.forEach((d, i) => {
      d.t += dt * (d.away > 0 ? 0.5 : 0.085);
      d.away = Math.max(0, d.away - dt);
      const [x, y] = ducksPath(d.t - i * 0.16), [nx] = ducksPath(d.t - i * 0.16 + 0.02);
      d.x = x; d.y = y + Math.sin(clock * 2.2 + i) * 4;
      d.sprite.setTexture(d.away > 0 && Math.floor(clock * 9) % 2 ? 'duck-flap' : 'duck').setPosition(d.x * U, d.y * U).setFlipX(nx < x);
      if (Math.random() < dt * 1.3) ripple(d.x - (nx < x ? -26 : 26), d.y + 10, 0.35);
    });
    for (const f of things.flies) {
      f.a += dt;
      f.sprite.setPosition((f.x + Math.sin(f.a * 0.9) * 90 + Math.sin(f.a * 2.3) * 24) * U, (f.y + Math.cos(f.a * 0.7) * 46 + Math.sin(f.a * 3.1) * 12) * U);
    }
    const e = things.egret;
    e.next -= dt;
    if (e.next <= 0 && !e.flying) {
      e.flying = true;
      const fromLeft = Math.random() < 0.5, y0 = 300 + Math.random() * 1500, W = D.size[0];
      e.sprite.setFlipX(!fromLeft).setPosition((fromLeft ? -300 : W + 300) * U, y0 * U);
      scene.tweens.add({ targets: e.sprite, x: (fromLeft ? W + 300 : -300) * U, y: (y0 + (Math.random() - 0.5) * 700) * U, duration: 15000, onComplete: () => { e.flying = false; e.next = 18 + Math.random() * 16; } });
    }
    e.shade.setPosition(e.sprite.x + 60, e.sprite.y + 170);
    e.sprite.scaleY = SPR * 1.15 * (1 + Math.sin(clock * 5) * 0.07);
  }
  function ripple(x, y, size = 1) {
    const r = scene.add.image(x * U, y * U, 'wave').setDepth(5).setScale(0.12 * size).setAlpha(0.8);
    scene.tweens.add({ targets: r, scale: 0.9 * size, alpha: 0, duration: 900, ease: 'Sine.easeOut', onComplete: () => r.destroy() });
  }
  /* What answers a touch: the real sound, then its name, shown while it is said. */
  function voice(kind) {
    const v = D.voices[kind];
    hush();
    return sayName(v.name, v.clip, () => sound.play(v.sound, { shaped: true, max: v.max }));
  }
  const met = (kind) => { if (!save.heard[kind]) { save.heard[kind] = true; keep(); } };
  /* A creature's own call, softly and from where it is: the same real recording, played beside the voice and never
     in its place (sound.play would end whatever is being said), and never begun while something is being said.
     This and the horn are all the world sounds of by itself: no water or wind behind everything, and no motor
     (the father, 2026-12-16: "It's more noise"). */
  let air = null, calling = null;
  const cut = new Map();
  function call(file, max = 1.5) {
    if (!air || sound.current()) return;
    sound.buffer(file).then((buf) => {
      if (!buf || !air || sound.current()) return;
      let c = cut.get(file);
      if (!c) { const d = buf.getChannelData(0); let peak = 1e-4; for (let i = 0; i < d.length; i += 4) peak = Math.max(peak, Math.abs(d[i])); let from = 0; while (from < d.length && Math.abs(d[from]) < peak * 0.12) from++; c = { from: Math.max(0, from / buf.sampleRate - 0.03), gain: 0.11 / peak }; cut.set(file, c); }
      const src = air.createBufferSource(), g = air.createGain(), t = air.currentTime, long = Math.min(max, buf.duration - c.from);
      src.buffer = buf;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(c.gain, t + 0.04);
      g.gain.setValueAtTime(c.gain, t + Math.max(0.05, long - 0.35)); g.gain.linearRampToValueAtTime(0, t + long);
      src.connect(g).connect(air.destination);
      src.start(t, c.from, long);
      calling = g;
    });
  }
  function hush() { if (calling && air) { try { calling.gain.cancelScheduledValues(air.currentTime); calling.gain.setTargetAtTime(0, air.currentTime, 0.03); } catch { /* already over */ } calling = null; } }
  function waves(x, y) {
    for (let i = 0; i < 2; i++) { const w = scene.add.image(x * U, y * U, 'wave').setDepth(9055).setScale(0.1).setAlpha(0).setTint(0xfff2b0); scene.tweens.add({ targets: w, scale: 0.55, alpha: { from: 0.95, to: 0 }, duration: 800, delay: i * 260, ease: 'Sine.easeOut', onComplete: () => w.destroy() }); }
  }
  /* What answers a touch and has not been heard yet is pointed out to him while it is in sight and the car is his: a
     ring round it, an arrow bobbing over it, its own soft call now and then, and once a visit the words (the
     father, 2026-12-16: "Nothing tells the kid that clicking/touching the duck will cause it to quack ... Point the
     kid to it"). Heard once, it is not pointed out again (kept), and only calls by itself now and then. */
  const pointer = { on: null, told: new Set(), clock: 0, calls: 8, said: -1 };
  const creatures = () => [['duck', things.ducks[0].x, things.ducks[0].y, false], ['frog', D.frog.at[0], D.frog.at[1] - 24, !things.frog.home]];
  const inSight = (x, y, pad) => { const v = cam.worldView; return x * U > v.x + pad && x * U < v.right - pad && y * U > v.y + pad + 50 && y * U < v.bottom - pad; };
  function point(dt, time) {
    let pick = null;
    if (controlsOn && !busy && !building) {
      let least = Infinity;
      for (const [kind, x, y, away] of creatures()) {
        if (save.heard[kind] || away || !inSight(x, y, 70)) continue;
        const d = Math.hypot(x - car.x, y - car.y);
        if (d < least) { least = d; pick = [kind, x, y]; }
      }
    }
    const { ring, arrow } = things.point;
    if (calling && sound.current()) hush();
    if (!pick) { if (pointer.on) { pointer.on = null; ring.setVisible(false); arrow.setVisible(false); if (pointer.said === nameTurn) { nameTurn++; show(nameEl, false); } } } else {
      const [kind, x, y] = pick;
      if (pointer.on !== kind) { pointer.on = kind; pointer.clock = 1.4; ring.setVisible(true); arrow.setVisible(true); }
      ring.setPosition(x * U, y * U + 4);
      arrow.setPosition(x * U, (y - 104) * U - Math.abs(Math.sin(time / 260)) * 9);
      pointer.clock -= dt;
      if (pointer.clock <= 0 && !sound.current()) {
        pointer.clock = 9;
        if (!pointer.told.has(kind)) { pointer.told.add(kind); sayName(D.voices[kind].hint.text, D.voices[kind].hint.clip, null, 3200); pointer.said = nameTurn; } else { call(D.voices[kind].sound); waves(x, y - 30); }
      }
    }
    pointer.calls -= dt;
    if (pointer.calls <= 0) {
      pointer.calls = 18 + Math.random() * 18;
      if (controlsOn && !busy && !building && !pointer.on && !sound.current()) {
        const seen = creatures().filter(([kind, x, y, away]) => save.heard[kind] && !away && inSight(x, y, 20));
        if (seen.length) { const [kind, x, y] = seen[Math.floor(Math.random() * seen.length)]; call(D.voices[kind].sound); waves(x, y - 30); }
      }
    }
  }
  function frogAway(loud) {
    const f = things.frog;
    if (!f.home) return;
    f.home = false;
    const [lx, ly] = D.frog.leap;
    f.sprite.setTexture('frog-leap').setFlipX(true);
    scene.tweens.add({ targets: f.sprite, x: lx * U, duration: 520, ease: 'Sine.easeInOut' });
    scene.tweens.add({ targets: f.sprite, y: (ly - 110) * U, duration: 260, ease: 'Sine.easeOut', yoyo: false, onComplete: () => scene.tweens.add({ targets: f.sprite, y: ly * U, duration: 260, ease: 'Sine.easeIn', onComplete: () => {
      f.sprite.setVisible(false);
      ripple(lx, ly, 1.1);
      if (loud) sound.splash();
      scene.time.delayedCall(7000, () => { f.sprite.setTexture('frog').setFlipX(false).setPosition(D.frog.at[0] * U, D.frog.at[1] * U).setVisible(true).setAlpha(0); scene.tweens.add({ targets: f.sprite, alpha: 1, duration: 600 }); f.home = true; });
    } }) });
  }
  function honk() {
    sound.honk();
    scene.tweens.add({ targets: car.sprite, scaleX: SPR * 1.07, scaleY: SPR * 0.94, duration: 90, yoyo: true });
    for (const d of things.ducks) if (Math.hypot(d.x - car.x, d.y - car.y) < 1100) d.away = 2.2;
    if (Math.hypot(D.frog.at[0] - car.x, D.frog.at[1] - car.y) < 900) frogAway(true);
  }
  hornEl.addEventListener('click', () => { if (controlsOn) honk(); });

  /* ---------- his finger ---------- */

  const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, keys = new Set();
  const controls = (on) => { controlsOn = on; if (!on) { finger = null; } show(hornEl, on && !root.dataset.film); };
  function touch(p, down) {
    if (!controlsOn || building) return;
    const x = p.worldX / U, y = p.worldY / U;
    if (down) {
      const f = things.frog;
      if (f.home && Math.hypot(x - D.frog.at[0], y - (D.frog.at[1] - 20)) < 105) { met('frog'); voice('frog').then(() => frogAway(true)); return; }
      for (const d of things.ducks) if (Math.hypot(x - d.x, y - d.y) < 110) { d.away = 1.2; met('duck'); voice('duck'); return; }
      if (inside(D.river, x, y) && !(x > 1190 && x < 2290 && y > 1300 && y < 1580)) { ripple(x, y, 1.2); voice('water'); return; }
      finger = p.id;
      things.hint && hintOff();
    }
    if (finger !== p.id) return;
    steer(x, y);
  }
  function steer(x, y) {
    const now = performance.now();
    if (now - lastWay < 90) { pending = [x, y]; return; }
    lastWay = now; pending = null;
    goTo(car, x, y);
  }
  let pending = null;

  /* ---------- each frame ---------- */

  let dustClock = 0, keepClock = 0;
  function update(time, delta) {
    const dt = Math.min(0.05, delta / 1000);
    if (controlsOn && keys.size) {
      let dx = 0, dy = 0;
      for (const k of keys) { dx += KEYS[k][0]; dy += KEYS[k][1]; }
      if (dx || dy) steer(car.x + dx * 260, car.y + dy * 200);
    } else if (pending && performance.now() - lastWay >= 90 && controlsOn) steer(...pending);
    for (const v of [car, truck]) {
      roll(v, dt);
      v.bob = v.speed > 30 ? Math.abs(Math.sin(time / 70)) * 1.6 : 0;
      place(v);
    }
    live(dt);
    farm(dt);
    /* dust behind the car */
    dustClock -= dt;
    if (car.speed > 150 && dustClock <= 0) { dustClock = 0.05; const r = (car.h * Math.PI) / 180; things.dust.emitParticleAt((car.x - Math.cos(r) * 110) * U, (car.y - Math.sin(r) * 110 * NORTH + 10) * U, 1); }
    refence();
    point(dt, time);
    if (LOCAL) { const who = {}, c = clearance(who); if (c < api.tight) { api.tight = c; if (c < GAP - 0.6) api.tightAt = { least: Math.round(c * 10) / 10, step: save.step, busy, pair: who.pair.map((b) => [b.key || (b === farmer ? 'farmer' : `thing r${b.r}`), Math.round(b.x), Math.round(b.y), Math.round(b.h || 0), Math.round(b.speed || 0)]) }; } }
    /* the camera: with the car, a little ahead of it, or where the story holds it */
    if (focus.mode === 'car') {
      const r = (car.h * Math.PI) / 180, ahead = Math.min(1, car.speed / 500) * 90;
      focus.x = lerp(focus.x, (car.x + Math.cos(r) * ahead) * U, 1 - Math.exp(-dt * 3.2));
      focus.y = lerp(focus.y, (car.y + Math.sin(r) * ahead * NORTH) * U, 1 - Math.exp(-dt * 3.2));
    } else if (focus.mode === 'truck') {
      focus.x = lerp(focus.x, farmer.x * U, 1 - Math.exp(-dt * 3));
      focus.y = lerp(focus.y, farmer.y * U, 1 - Math.exp(-dt * 3));
    }
    cam.setZoom(baseZoom * focus.zoom);
    cam.centerOn(focus.x, focus.y);
    watch();
    keepClock += dt;
    if (keepClock > 4) { keepClock = 0; keep(); }
  }
  /* the camera taken somewhere, and given back */
  const camTo = (x, y, ms = 1600, zoom = 1) => new Promise((done) => {
    focus.mode = 'held';
    if (api.fast) { focus.x = x * U; focus.y = y * U; focus.zoom = zoom; done(); return; }
    scene.tweens.add({ targets: focus, x: x * U, y: y * U, zoom, duration: ms, ease: 'Sine.easeInOut', onComplete: done });
  });
  const camBack = async (ms = 1400) => { await camTo(car.x, car.y, ms, 1); focus.mode = 'car'; };

  /* ---------- the mission ---------- */

  let busy = false, building = false;
  const visited = new Set();
  function setStep(step) { save.step = step; keep(); }
  function beacon(spot) {
    if (!spot) { things.ring.setVisible(false); return; }
    things.ring.setPosition(spot[0] * U, spot[1] * U).setVisible(true);
  }
  /* what the frame looks for as the car goes about */
  function watch() {
    if (busy || !controlsOn) return;
    const near = (spot, r) => Math.hypot(car.x - spot[0], (car.y - spot[1]) / NORTH) < r;
    if (save.step === 'explore' && near(D.spots.bridgeEast, 330)) story();
    else if (save.step === 'seek' && car.y > D.spots.groveGate[1] - 30 && Math.abs(car.x - D.spots.groveGate[0]) < 90 && car.y < 1900) maze();
    else if (save.step === 'lead' && near(D.spots.bridgeEast, 420)) { unload(); return; }
    else if (save.step === 'free' && !visited.has('far') && car.x < 1120) { visited.add('far'); setLine(null); praise({ text: 'مَا شَاءَ اللَّهُ', clip: 'mashaallah' }); }
    if (!visited.has('masjid') && near(D.spots.masjid, 170)) { visited.add('masjid'); sayName(D.places.masjid.name, D.places.masjid.clip); }
    if (save.step === 'lead') trail();
  }

  /* The first screen, then the car out of its gate. */
  function first() {
    $('wd-title').textContent = D.lines.title;
    $('wd-parents').textContent = D.lines.parents;
    const el = $('wd-first');
    el.hidden = false;
    /* the mission begun or done on this device: it carries on, and the button under the arrow begins it again (the
       father found the bridge already whole, from a test's play, and nothing told him why: 2026-12-16) */
    const again = $('wd-again');
    again.hidden = save.step === 'intro';
    again.addEventListener('click', () => { dropped = true; try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } location.reload(); });
    $('wd-go').addEventListener('click', async () => {
      sound.unlock();
      try { air = new (window.AudioContext || window.webkitAudioContext)(); air.resume(); } catch { air = null; }
      el.classList.add('wd-off');
      setTimeout(() => { el.hidden = true; }, 700);
      begin();
    }, { once: true });
  }
  async function begin() {
    if (save.step === 'intro') {
      busy = true;
      await wait(500);
      send(car, [[car.x, car.y], [D.spots.out[0], 1300], D.spots.out, [D.spots.out[0] - 190, D.spots.out[1] + 8]]);
      await arrive(car);
      setStep('explore');
      busy = false;
    }
    resume();
  }
  /* The step the mission stands at, taken up: its line, and whatever waits on him. */
  function resume() {
    controls(true);
    beacon(null);
    if (save.step === 'explore') { setLine(D.lines.drive); hint(); }
    else if (save.step === 'seek') { setLine(D.lines.seek); beacon(D.spots.groveWait); }
    else if (save.step === 'lead') { setLine(D.lines.lead); crumbs = [[car.x, car.y]]; beacon(D.spots.bridgeEast); }
    else if (save.step === 'build') build();
    else if (save.step === 'word') word();
    else if (save.step === 'cross') cross();
    else if (save.step === 'free') { if (car.x > 1150) setLine(D.lines.cross, false); }
  }
  /* The picture as the kept step has it. */
  function restore() {
    const order = D.bridge.order;
    if (at('word')) { things.whole.setAlpha(1); for (const s of things.slots) s.setVisible(true); } else if (save.step === 'build') for (let n = 0; n < save.boards; n++) things.slots[order[n]].setVisible(true);
    if (save.step === 'build' || save.step === 'word' || save.step === 'cross') {
      [truck.x, truck.y, truck.h] = D.spots.truckBridge; place(truck);
      [car.x, car.y] = D.spots.carAside; car.h = 180; place(car);
    }
    if (at('word')) { things.sign.setVisible(true); things.signBody.on = true; }
    if (at('cross')) things.signWord.setVisible(true);
    if (save.step === 'free') { farmer.on = false; farmer.sprite.setVisible(false); farmer.shade.setVisible(false); things.signWord.setScale(0.3); }
    if (save.step === 'cross') things.signWord.setScale(0.3);
    if (save.step === 'lead' && !save.car) { [car.x, car.y] = D.spots.yard; }
    /* wherever the car was kept, it does not lie in anything */
    fenced = '';
    refence();
    settle(car);
  }
  /* a ring on the ground ahead of the car, the first time: where a finger may go */
  function hint() {
    things.hint = scene.add.image((car.x - 430) * U, 1452 * U, 'ring').setDepth(9050);
    scene.tweens.add({ targets: things.hint, scale: { from: 0.7, to: 1.2 }, alpha: { from: 1, to: 0.3 }, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  function hintOff() { things.hint.destroy(); things.hint = null; }

  /* The story, when he finds the bridge: the night's storm, the broken bridge, the farmer who cannot cross. */
  async function story() {
    busy = true;
    controls(false);
    send(car, null);
    setLine(null);
    film(true);
    const still = $('wd-still'), S = D.lines.story;
    await camTo(1750, 1440, 1700);
    $('wd-still-pic').style.backgroundImage = 'url(images/world/storm.webp)';
    still.classList.add('wd-off'); still.hidden = false; void still.offsetWidth; still.classList.remove('wd-off');
    await wait(700);
    await sound.play('sounds/thunder.mp3', { shaped: true, max: 3.2 });
    await tell(S[0]);
    sound.play('sounds/rain.mp3', { shaped: true, max: 3 });
    await wait(2200);
    still.classList.add('wd-off');
    await wait(900);
    still.hidden = true;
    sound.stop();
    await Promise.all([tell(S[1]), camTo(1700, 1480, 3600, 1.16)]);
    await camTo(farmer.x + 180, farmer.y - 40, 1900, 1.05);
    sound.honk();
    await tell(S[2]);
    await camTo(car.x, car.y, 2100, 1);
    await tell(S[3]);
    await tell(S[4]);
    await camTo(D.spots.groveWait[0], D.spots.groveWait[1] + 60, 1500, 1);
    beacon(D.spots.groveWait);
    await wait(1300);
    await camBack(1300);
    film(false);
    setStep('seek');
    busy = false;
    controls(true);
    setLine(D.lines.seek);
  }

  /* The way through the palm grove: the site's maze, opened here. Through it, the car comes out in the carpenter's yard. */
  async function maze() {
    busy = true;
    controls(false);
    send(car, null);
    setLine(null);
    beacon(null);
    await wait(350);
    const result = await launch('maze', D.maze);
    api.last = result;
    if (!result || !result.completed) {
      send(car, [[car.x, car.y], D.spots.groveWait, [D.spots.groveWait[0] - 120, 1436]]);
      await arrive(car);
      busy = false;
      controls(true);
      setLine(D.lines.seek, false);
      beacon(D.spots.groveWait);
      return;
    }
    cam.fadeOut(api.fast ? 1 : 260, 20, 40, 26);
    await wait(280);
    [car.x, car.y] = D.spots.yardIn; car.h = 90; car.speed = 0;
    focus.x = D.spots.yard[0] * U; focus.y = (D.spots.yard[1] - 120) * U;
    cam.fadeIn(api.fast ? 1 : 320, 20, 40, 26);
    goTo(car, ...D.spots.yard);
    await arrive(car);
    await wait(400);
    sound.honk();
    scene.tweens.add({ targets: truck.sprite, scaleX: SPR * 1.06, scaleY: SPR * 0.95, duration: 100, yoyo: true, repeat: 1 });
    await wait(700);
    setStep('lead');
    crumbs = [[car.x, car.y]];
    busy = false;
    controls(true);
    setLine(D.lines.lead);
    beacon(D.spots.bridgeEast);
  }

  /* The truck follows where the car has been, a truck's length and a half behind. */
  let crumbs = [];
  function trail() {
    const last = crumbs[crumbs.length - 1];
    if (Math.hypot(car.x - last[0], car.y - last[1]) > 40) crumbs.push([car.x, car.y]);
    let back = 0, k = crumbs.length - 1;
    while (k > 0 && back < 470) { back += Math.hypot(crumbs[k][0] - crumbs[k - 1][0], crumbs[k][1] - crumbs[k - 1][1]); k--; }
    if (back < 470) { if (!truck.path) return; k = 0; }
    if (!truck.path || truck.goal !== k) {
      truck.goal = k;
      let from = 0, least = Infinity;
      for (let i = 0; i <= k; i++) { const d = Math.hypot(crumbs[i][0] - truck.x, crumbs[i][1] - truck.y); if (d <= least) { least = d; from = i; } }
      const pts = [[truck.x, truck.y], ...crumbs.slice(from, k + 1)];
      if (pts.length > 1 && Math.hypot(pts[pts.length - 1][0] - truck.x, pts[pts.length - 1][1] - truck.y) > 30) send(truck, pts);
    }
  }

  /* At the bridge: the truck parks, and the five sections of deck come off it. */
  /* A drive of the story's own cannot hang it: if the thing does not come to its place (something stood in a way
     the story did not foresee), the picture fades, it is put there, and the picture comes back. */
  async function bring(v, spot, ms = 14000) {
    const came = await Promise.race([arrive(v).then(() => true), new Promise((late) => setTimeout(() => late(false), api.fast ? 600 : ms))]);
    if (came && Math.hypot(v.x - spot[0], v.y - spot[1]) < 70) return;
    cam.fadeOut(api.fast ? 1 : 260, 20, 40, 26);
    await wait(280);
    v.done = null; send(v, null); v.speed = 0;
    [v.x, v.y] = spot; if (spot[2] !== undefined) v.h = spot[2];
    place(v);
    cam.fadeIn(api.fast ? 1 : 320, 20, 40, 26);
    await wait(320);
  }
  /* the car to where it waits while the work goes on: it comes to its place from the east, so it stands facing the bridge */
  const aside = () => { const A = D.spots.carAside; send(car, [...(way(car.x, car.y, A[0] + 110, A[1]) || [[car.x, car.y]]), [A[0], A[1]]]); return bring(car, A, 9000); };
  async function unload() {
    busy = true;
    controls(false);
    send(car, null);
    setLine(null);
    beacon(null);
    const P = D.spots.truckBridge;
    /* the car makes room for the work, the truck comes up the lane to the bridge */
    camTo(2250, 1400, 1800, 1);
    await aside();
    send(truck, [[truck.x, truck.y], ...crumbs.filter(([x]) => x < truck.x - 60 && x > P[0] + 330), [P[0] + 300, 1425], [P[0] + 90, P[1] + 40], [P[0], P[1]]]);
    await bring(truck, P);
    truck.h = 180; place(truck);
    setStep('build');
    busy = false;
    build(true);
  }
  /* the five sections: a pile beside the truck, the next one's place marked on the bridge */
  const boards = [];
  const slotMiddle = (k) => { const [x, y, w, h] = D.bridge.slots[k]; return [x + w / 2, y + h / 2]; };
  async function build(fresh) {
    busy = true;
    building = true;
    controls(false);
    focus.mode = 'held';
    await camTo(2020, 1400, fresh ? 600 : 1200, 1);
    const [px, py] = D.spots.pile, order = D.bridge.order;
    for (let n = save.boards; n < 5; n++) {
      const k = order[n], [, , w, h] = D.bridge.slots[k];
      const b = scene.add.image((truck.x + 70) * U, (truck.y - 110) * U, `bridge-board-${k}`).setScale(SPR * 0.2).setDepth(1300 - n);
      b.board = { n, k, home: [(px + (n - save.boards) * 5) * U, (py - (n - save.boards) * 12) * U], w, h };
      boards.push(b);
    }
    things.pileBody.on = boards.length > 0;
    if (!things.pileShade) things.pileShade = scene.add.image((px + 14) * U, (py + 78) * U, 'shade-0').setScale(1.25, 0.9).setAlpha(0).setDepth(1190);
    scene.tweens.add({ targets: things.pileShade, alpha: boards.length ? 0.5 : 0, duration: 500 });
    boards.sort((a, b) => b.board.n - a.board.n);
    for (const b of boards) {
      scene.tweens.add({ targets: b, x: b.board.home[0], y: b.board.home[1], scale: SPR * 0.8, duration: 420, ease: 'Sine.easeOut' });
      await wait(240);
      sound.thud();
    }
    await wait(300);
    busy = false;
    setLine(D.lines.build);
    next();
  }
  /* the top of the pile may be taken up; its place on the bridge is drawn in dashes */
  function next() {
    const g = things.outline;
    g.clear();
    scene.tweens.killTweensOf(g);
    g.setAlpha(1);
    if (things.ghost) { scene.tweens.killTweensOf(things.ghost); things.ghost.destroy(); things.ghost = null; }
    const b = boards.find((x) => x.board.n === save.boards);
    if (things.pileShade && !b) scene.tweens.add({ targets: things.pileShade, alpha: 0, duration: 300 });
    if (!b) { things.pileBody.on = false; return; }
    b.setInteractive({ draggable: true, useHandCursor: true });
    const [x, y, w, h] = D.bridge.slots[b.board.k];
    things.ghost = scene.add.image(x * U, y * U, `bridge-board-${b.board.k}`).setOrigin(0).setScale(SPR).setDepth(3.5).setAlpha(0.5).setTint(0xfff0b0);
    scene.tweens.add({ targets: things.ghost, alpha: 0.22, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    camTo((x + w / 2 + D.spots.pile[0]) / 2, 1400, 450, 1);
    const q = [[x + 6, y + 4], [x + w - 6, y + 4], [x + w - 4, y + h - 4], [x + 2, y + h - 4]];
    g.lineStyle(7, 0xffe38a, 1);
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = q[i], [bx, by] = q[(i + 1) % 4], len = Math.hypot(bx - ax, by - ay), n = Math.round(len / 34);
      for (let s = 0; s < n; s++) { const t0 = s / n, t1 = (s + 0.55) / n; g.lineBetween(lerp(ax, bx, t0) * U, lerp(ay, by, t0) * U, lerp(ax, bx, t1) * U, lerp(ay, by, t1) * U); }
    }
    scene.tweens.add({ targets: g, alpha: 0.35, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    b.bobbing = scene.tweens.add({ targets: b, y: b.board.home[1] - 7, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  function lift(b) {
    if (b.bobbing) { b.bobbing.stop(); b.bobbing = null; }
    b.setDepth(8000);
    scene.tweens.add({ targets: b, scale: SPR, duration: 120 });
    sound.tick();
  }
  async function drop(b) {
    const [mx, my] = slotMiddle(b.board.k);
    if (Math.hypot(b.x - mx * U, b.y - my * U) > 110) {
      b.disableInteractive();
      scene.tweens.add({ targets: b, x: b.board.home[0], y: b.board.home[1], scale: SPR * 0.8, duration: 300, ease: 'Sine.easeOut', onComplete: () => { b.setDepth(1300 - b.board.n); next(); } });
      return;
    }
    /* it lies in its place: two knocks, and its number */
    b.disableInteractive();
    things.outline.clear();
    if (things.ghost) { scene.tweens.killTweensOf(things.ghost); things.ghost.destroy(); things.ghost = null; }
    const n = save.boards;
    save.boards = n + 1;
    if (save.boards >= 5) things.pileBody.on = false;          // the pile is gone from the ground with its last section
    keep();
    scene.tweens.add({ targets: b, x: mx * U, y: my * U, scale: SPR, duration: 160, ease: 'Sine.easeOut', onComplete: () => {
      things.slots[b.board.k].setVisible(true).setAlpha(0);
      scene.tweens.add({ targets: things.slots[b.board.k], alpha: 1, duration: 160 });
      scene.tweens.add({ targets: b, alpha: 0, duration: 200, onComplete: () => b.destroy() });
    } });
    boards.splice(boards.indexOf(b), 1);
    sound.knock();
    setTimeout(() => sound.knock(), 190);
    await wait(420);
    await sayName(D.lines.counts[n], `count-${n + 1}`);
    if (save.boards < 5) { next(); return; }
    /* the last one: the bridge is whole */
    building = false;
    busy = true;
    setLine(null);
    scene.tweens.add({ targets: things.whole, alpha: 1, duration: 700 });
    sound.chime();
    sparkle(1720, 1440, 26);
    setStep('word');
    await wait(500);
    await praise(D.lines.praise);
    busy = false;
    word(true);
  }
  function sparkle(x, y, count) {
    const e = scene.add.particles(x * U, y * U, 'spark', { lifespan: 900, speed: { min: 60, max: 210 }, scale: { start: 0.5, end: 0 }, alpha: { start: 1, end: 0 }, tint: 0xffe08a, blendMode: 'ADD', emitting: false });
    e.setDepth(8500);
    e.explode(count);
    scene.time.delayedCall(1200, () => e.destroy());
  }

  /* The bridge's sign: it comes off the truck, and he builds its word. */
  async function word(fresh) {
    busy = true;
    controls(false);
    await camTo(2330, 1330, 1100, 1.15);
    if (!things.sign.visible || fresh) {
      const s = things.sign;
      things.signBody.on = true;
      s.setVisible(true).setPosition(truck.x * U, (truck.y - 60) * U).setScale(SPR * 0.4);
      await new Promise((done) => scene.tweens.add({ targets: s, x: D.spots.sign[0] * U, y: D.spots.sign[1] * U, scale: SPR, duration: api.fast ? 1 : 800, ease: 'Sine.easeInOut', onComplete: done }));
      sound.knock();
      await wait(180);
      sound.knock();
      await wait(500);
    }
    setLine(D.lines.word);
    const result = await launch('word', D.word);
    api.last = result;
    setLine(null);
    things.signWord.setVisible(true).setScale(0.06);
    scene.tweens.add({ targets: things.signWord, scale: 0.3, duration: 500, ease: 'Back.easeOut' });
    sparkle(D.spots.sign[0], D.spots.sign[1] - 120, 14);
    await wait(900);
    setStep('cross');
    lay();
    busy = false;
    cross();
  }

  /* The farmer's truck crosses the bridge; the way is open. */
  async function cross() {
    busy = true;
    controls(false);
    film(true);
    lay();
    if (Math.hypot(car.x - D.spots.carAside[0], car.y - D.spots.carAside[1]) > 70) await aside();
    farmer.held = 0;
    await camTo(farmer.x + 160, farmer.y - 30, 1900, 1.05);
    sound.honk();
    await wait(450);
    sound.honk();
    await wait(600);
    focus.mode = 'truck';
    const pts = [...D.roads.find((r) => r.id === 'far').pts.slice().reverse().filter(([x]) => x > farmer.x), [2300, 1447], ...D.roads.find((r) => r.id === 'lane').pts.slice(1), [D.size[0] + 400, 1560]];
    await new Promise((passed) => { farmer.path = pts; farmer.i = 0; farmer.passed = passed; });
    await tell(D.lines.ending[0]);
    await camBack(1500);
    await tell(D.lines.ending[1]);
    film(false);
    setStep('free');
    busy = false;
    controls(true);
    setLine(D.lines.cross);
    /* the carpenter's truck goes home */
    const grove = D.roads.find((r) => r.id === 'grove').pts;
    send(truck, [[truck.x, truck.y], [truck.x + 170, 1420], [3130, 1432], ...grove, [D.spots.truckHome[0], D.spots.truckHome[1]]]);
  }

  /* ---------- the start ---------- */

  document.fonts.load('700 30px "Noto Naskh Arabic"', D.word.word).finally(() => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'wd-stage',
      backgroundColor: '#22402b',
      scale: { mode: Phaser.Scale.NONE, width: Math.round(innerWidth * dpr), height: Math.round(innerHeight * dpr), zoom: 1 / dpr },
      audio: { noAudio: true },
      banner: false,
      disableContextMenu: true,
      render: { antialias: true, roundPixels: false, powerPreference: 'high-performance' },
      input: { activePointers: 2 },
      scene: { preload, create, update },
    });
    api.game = game;
  });
  new Image().src = 'images/world/storm.webp';
  sound.preload([...Object.values(D.voices).flatMap((v) => [v.sound, v.clip]), 'place-masjid', 'bismillah', 'alhamdulillah', 'well-done', 'mashaallah', 'build-word', 'count-1', 'count-2', 'count-3', 'count-4', 'count-5', 'sounds/thunder.mp3', 'sounds/rain.mp3',
    ...['drive', 'seek', 'lead', 'build', 'cross'].map((k) => D.lines[k].clip), ...D.lines.story.map((l) => l.clip), ...D.lines.ending.map((l) => l.clip), D.word.clip]);
  if (typeof sound.noSwitch === 'function') sound.noSwitch();
  addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { keep(); hush(); } });

  /* From the beginning, in the ☰ menu. */
  const menu = document.querySelector('.menu');
  if (menu) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'menu-item';
    button.textContent = 'مِنَ الْبِدَايَةِ';
    button.addEventListener('click', () => { dropped = true; try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } location.reload(); });
    const rule = document.createElement('hr');
    rule.className = 'menu-rule';
    menu.append(rule, button);
  }

  if (LOCAL) {
    Object.assign(api, {
      state: () => ({ step: save.step, boards: save.boards, car: [Math.round(car.x), Math.round(car.y), Math.round(car.h)], speed: Math.round(car.speed), truck: [Math.round(truck.x), Math.round(truck.y)], busy, building, controls: controlsOn, line: lineNow && lineNow.text, focus: { ...focus }, zoom: cam.zoom }),
      pointer: () => pointer.on,
      heard: () => ({ ...save.heard }),
      clearance: () => Math.round(clearance() * 10) / 10,
      least: (reset) => { const l = Math.round(api.tight * 10) / 10; if (reset) api.tight = Infinity; return l; },
      gap: D.bodies.gap,
      where: () => api.tightAt || null,
      go: (x, y) => goTo(car, x, y),
      put: (x, y, h) => { car.x = x; car.y = y; if (h !== undefined) car.h = h; send(car, null); place(car); focus.x = x * U; focus.y = y * U; },
      step: (name, boards = 0, at) => { dropped = true; localStorage.setItem(KEY, JSON.stringify({ v: 1, step: name, boards, car: at || null })); location.reload(); },
      way, groundAt, boards, things, D,
      layNext: () => { const b = boards.find((x) => x.board.n === save.boards); if (!b) return false; const [mx, my] = slotMiddle(b.board.k); lift(b); b.setPosition(mx * U, my * U); drop(b); return true; },
      scene: () => scene, car: () => car, truck: () => truck, cam: () => cam,
      screen: (x, y) => { const z = cam.zoom, dpr = Math.min(2, devicePixelRatio || 1); return [((x * U - cam.worldView.x) * z) / dpr, ((y * U - cam.worldView.y) * z) / dpr]; },
    });
    window.worldGame = api;
  }
})();
