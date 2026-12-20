/* The game world (world.html), a draft for the father's review: one painted
   place, the river crossing, that the child drives through in his red car,
   and the first adventure in it, "the broken bridge" (the demo of
   2026-12-15, and the adventure as he asked for it on 2026-12-17: a guide
   who leads, talk in place of instructions; the plan and his words are
   docs/game-world-notes.md). The picture is drawn by Phaser 4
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
     id, completed, attempts, time }), and may send notes on the way
     ({ from: 'ashudd-activity-note', id, lost }: a dead end in the maze,
     which the guide answers);
   - the content: js/world-data.js (places, the talk, the ways the guide
     leads);
   - progress: one entry in localStorage, `world`: { v: 2, step, boards,
     car, heard }, the step being where the adventure stands (a game kept
     by the demo, v 1, is not taken up: the adventure begins anew, with its
     opening).

   Who is in it: Salama, the boy whose car it is (seen when he steps out of
   it); the rabbit, his guide here, who hops ahead and waits (nothing is
   pointed at with rings or arrows: the father, 2026-12-17); the carpenter;
   the farmer in his truck; Salama's mother, heard and not seen; and the
   narrator, who tells what happened and what the carpenter says.

   The steps: intro (his mother sends him off, the car rolls out of the
   gate, the rabbit greets him and names its letter), explore (he follows
   the rabbit to the bridge: the story), seek (to the palm grove, and
   through it: a maze), lead (the carpenter's truck follows him back to the
   bridge), build (he lays the five sections of deck, counted aloud), word
   (the carpenter's sign, read to him), cross (the farmer's truck crosses),
   free.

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
  const api = { fast: false, tight: Infinity, brush: Infinity };
  const wait = (ms) => new Promise((done) => setTimeout(done, api.fast ? 0 : ms));
  const turnTo = (from, to) => ((to - from + 540) % 360) - 180;     // the shorter way round, in degrees

  /* ---------- what is kept ---------- */

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 2 && STEPS.includes(s.step)) return { v: 2, step: s.step, boards: clamp(s.boards | 0, 0, 5), car: Array.isArray(s.car) ? s.car : null, heard: s.heard && typeof s.heard === 'object' ? s.heard : {} };
    } catch { /* nothing kept */ }
    return { v: 2, step: 'intro', boards: 0, car: null, heard: {} };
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
      if (!b.on || b === car || b.soft || moving(b)) continue;      // a small creature that keeps out of the way by itself closes no ground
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
    for (const b of solids) if (b.on && b !== car && !b.soft && !moving(b)) now += `${Math.round(b.x / 12)},${Math.round(b.y / 12)},${Math.round((b.h || 0) / 10)};`;
    if (now !== fenced) { fenced = now; fence(); }
  }
  /* Would this body, put there and turned so, come into another, and nearer to it than it is now? The one rule
     nothing breaks: the car, a truck, a turn on the spot. Moving apart is always allowed. */
  const bars = (v, nx, ny, nh) => solids.some((o) => { if (o === v || !o.on) return false; const then = apart(v, o, nx, ny, nh); return then < GAP && then < apart(v, o) - 0.01; });
  /* the least ground between any vehicle and anything solid, now (the test watches it) */
  const clearance = (who, soft = false) => { let least = Infinity; for (const a of solids) { if (!a.on || !a.half) continue; for (const b of solids) if (b !== a && b.on && Boolean(b.soft) === soft) { const d = apart(a, b); if (d < least) { least = d; if (who) who.pair = [a, b]; } } } return least; };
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

  const lineEl = $('wd-line'), nameEl = $('wd-name'), sayEl = $('wd-say'), hornEl = $('wd-horn'), cardEl = $('wd-card'), handEl = $('wd-hand');
  const show = (el, on) => { if (on) { el.hidden = false; void el.offsetWidth; el.classList.remove('wd-off'); } else { el.classList.add('wd-off'); } };
  for (const el of [lineEl, nameEl, sayEl, hornEl, cardEl, handEl]) el.classList.add('wd-off');
  let lineNow = null;
  /* the line of what to do: shown, said, and said again when it is touched. On the way it is the guide's own
     "follow me", in his voice. */
  function setLine(line, speak = true) {
    lineNow = line;
    if (!line) { show(lineEl, false); return Promise.resolve(); }
    lineEl.textContent = line.text;
    if (line.who) lineEl.dataset.who = line.who; else delete lineEl.dataset.who;
    show(lineEl, true);
    lineEl.classList.remove('wd-new'); void lineEl.offsetWidth; lineEl.classList.add('wd-new');
    return speak ? sound.play(line.clip) : Promise.resolve();
  }
  lineEl.addEventListener('click', () => { if (lineNow) { if (lineNow.who === 'r' && rabbit) perk(1600); sound.play(lineNow.clip); } });
  /* One voice at a time: a newer line, or the name of what was touched, takes the place of an older one, on the
     screen as in the ear. */
  let nameTurn = 0;
  async function sayName(text, clip, before, hold = 1500) {
    const mine = ++nameTurn;
    if (before) await before();
    if (mine !== nameTurn) return;
    nameEl.textContent = text;
    delete nameEl.dataset.who;
    show(sayEl, false);
    show(nameEl, true);
    await Promise.all([sound.play(clip), wait(hold)]);
    if (mine === nameTurn) show(nameEl, false);
  }
  /* Someone speaks: the words stand at the foot of the picture (in the story's lower bar while it is told), in the
     speaker's color and beside his picture, for as long as the recording says them, and at least long enough to
     be read to him. */
  async function talk(line, after = 320) {
    const mine = ++nameTurn, el = root.dataset.film ? sayEl : nameEl;
    show(el === sayEl ? nameEl : sayEl, false);
    el.textContent = line.text;
    if (line.who) el.dataset.who = line.who; else delete el.dataset.who;
    show(el, true);
    const said = sound.play(line.clip);
    await Promise.all([api.fast ? null : said, wait(650 + 230 * line.text.split(' ').length)]);
    if (mine === nameTurn) show(el, false);
    await wait(after);
  }
  /* سَلَمَة calls the child by name, asking for his help, before an activity where the child acts: the scene's own
     line first, then the call, then what to do (the father, 2026-12-20). Whether he may, and which of the lines,
     is js/child.js's to say (an admin switch, off until turned on on the device); at most once a sitting for each
     activity, so the call stays rare. */
  const helped = [];
  async function help(what) {
    if (helped.some((h) => h.what === what) || typeof child === 'undefined') return;
    const line = child.help();
    helped.push({ what, clip: line ? line.clip : null });
    if (line) await talk(line);
  }
  const film = (on) => { if (on) root.dataset.film = '1'; else delete root.dataset.film; show(hornEl, !on && controlsOn); };
  /* what is written large beside the talk: the letter the rabbit names with his name, the word on the sign */
  const card = (html) => { if (html) { cardEl.innerHTML = html; show(cardEl, true); } else show(cardEl, false); };

  /* ---------- the activities ---------- */

  const actEl = $('wd-act'), actBox = $('wd-act-box');
  actEl.classList.add('wd-off');
  /* A game of the site on its own page, in a frame over the place: it opens out of where it is in the picture
     (`from`, a place on the screen). It answers when it is done; the ✕ leaves it; `note` hears what it tells on
     the way. */
  function framed(id, url, how = {}) {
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
        if (event.origin !== location.origin || !event.data || event.data.id !== id) return;
        if (event.data.from === 'ashudd-activity-note') { if (how.note) how.note(event.data); return; }
        if (event.data.from !== 'ashudd-activity') return;
        end({ completed: Boolean(event.data.completed), attempts: event.data.attempts || 1, time: Math.round((performance.now() - began) / 1000) });
      };
      addEventListener('message', heard);
      $('wd-act-close').onclick = () => end(null);
      actBox.append(frame);
      actEl.hidden = false;
      const box = actBox.getBoundingClientRect(), [fx, fy] = how.from || [innerWidth / 2, innerHeight / 2];
      actBox.style.transformOrigin = `${Math.round(fx - (innerWidth - box.width) / 2)}px ${Math.round(fy - (innerHeight - box.height) / 2)}px`;
      root.dataset.inside = '1';
      show(actEl, true);
      setTimeout(() => { if (!over) game.loop.sleep(); }, 700);
      api.frame = frame;
      api.endFrame = end;
    });
  }
  /* The maze: the site's own page, with the guide's words as its line (he has just said them, so the page does
     not say them again as it opens). */
  const launch = (id, data, how) => framed(id, `mazes.html?world=1&quiet=1&maze=${data.number}&line=${encodeURIComponent(data.line.text)}&clip=${data.line.clip}`, how);

  /* ---------- the picture ---------- */

  let scene = null, game = null, car = null, truck = null, farmer = null, cam = null;
  let rabbit = null, salama = null, carpenter = null;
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
    /* the rabbit sitting, standing up and in a hop; Salama standing, greeting and in two steps; the carpenter with his mallet and greeting */
    this.load.spritesheet('rabbit', 'images/world/rabbit.webp', { frameWidth: 120, frameHeight: 104 });
    this.load.spritesheet('salama', 'images/world/salama.webp', { frameWidth: 130, frameHeight: 200 });
    this.load.spritesheet('carpenter', 'images/world/carpenter.webp', { frameWidth: 190, frameHeight: 300 });
    this.load.on('progress', (p) => { $('wd-load-bar').style.width = `${Math.round(p * 100)}%`; });
  }

  /* small pictures made here: a soft shadow for each heading, a puff, a sparkle, a cloud's shadow, a ripple */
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
    canvas('cloud', 512, 320, (g) => { for (const [x, y, r] of [[170, 170, 150], [270, 140, 170], [350, 180, 140]]) { g.save(); g.translate(x, y); g.scale(r, r); soft(g, '10,25,15'); g.restore(); } });
    canvas('wave', 120, 120, (g) => { g.translate(60, 60); g.scale(1, NORTH); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(0, 0, 50, 0, Math.PI * 2); g.stroke(); });
  }

  /* A car or a truck: where it is (in the painting's pixels), which way it points, and its way ahead. */
  function vehicle(sc, key, x, y, h, long, body) {
    const v = { key, x, y, h, speed: 0, path: null, i: 0, long, fast: 640, slow: 390, on: true, ...body };
    solids.push(v);
    v.shade = sc.add.image(0, 0, 'shade-0').setAlpha(0.6).setScale(long / 148 * U * 1.0);
    v.sprite = sc.add.sprite(0, 0, key, 0).setOrigin(0.5, 0.62).setScale(SPR);
    v.over = sc.add.sprite(0, 0, key, 0).setOrigin(0.5, 0.62).setScale(SPR).setAlpha(THROUGH).setVisible(false);
    v.bob = 0;
    place(v);
    return v;
  }
  function place(v) {
    const k = ((Math.round(v.h / 22.5) % 16) + 16) % 16;
    v.sprite.setFrame(k).setPosition(v.x * U, v.y * U - v.bob).setDepth(1000 + v.y * U);
    v.shade.setTexture(`shade-${k}`).setPosition(v.x * U + 7, v.y * U + 5).setDepth(999 + v.y * U);
    const under = leafy(v.x, v.y);
    v.over.setVisible(under && v.sprite.visible);
    if (under) v.over.setFrame(k).setPosition(v.sprite.x, v.sprite.y).setDepth(9001 + v.y / 10000);
  }
  /* Under the palms a car or a truck is seen through the leaves: the same picture again, over them, a little
     faint. Hidden whole and then back again, the truck seemed to the father to "faint in and out of the picture"
     (2026-12-17); the leaves still pass over it, as a light shade. */
  const THROUGH = 0.85;
  /* where the palms' leaves really are: read once from the leaves' own pictures, in cells of 32 of the painting's
     pixels, so that nothing is drawn twice where no leaf is over it (two cars seen through each other, in the
     carpenter's yard, was the price of asking only whether a thing stood in the grove) */
  const leaves = { cols: 0, rows: 0, at: null };
  function readLeaves() {
    const C = D.canopy, cols = Math.ceil(C.size[0] / 32), rows = Math.ceil(C.size[1] / 32), cv = document.createElement('canvas');
    cv.width = cols; cv.height = rows;
    const g = cv.getContext('2d', { willReadFrequently: true });
    for (let k = 0; k < C.parts; k++) g.drawImage(scene.textures.get(`canopy-${k}`).getSourceImage(), (k * cols) / C.parts, 0, cols / C.parts, rows);
    const d = g.getImageData(0, 0, cols, rows).data;
    leaves.cols = cols; leaves.rows = rows; leaves.at = new Uint8Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) leaves.at[i] = d[i * 4 + 3] > 50 ? 1 : 0;
  }
  /* is a leaf over what stands at (x, y)? its picture reaches `wide` to each side and `tall` upward */
  const leafy = (x, y, wide = 150, tall = 190) => {
    if (!leaves.at) return false;
    const C = D.canopy, c0 = Math.max(0, Math.floor((x - wide - C.at[0]) / 32)), c1 = Math.min(leaves.cols - 1, Math.floor((x + wide - C.at[0]) / 32));
    const r0 = Math.max(0, Math.floor((y - tall - C.at[1]) / 32)), r1 = Math.min(leaves.rows - 1, Math.floor((y + 50 - C.at[1]) / 32));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (leaves.at[r * leaves.cols + c]) return true;
    return false;
  };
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

  /* ---------- who is in the story ---------- */

  /* A figure on the ground: its picture stands on its feet at (x, y), with a soft shade under it, sorted among the
     cars by where it stands; under the palms it is seen through the leaves, as they are. The rabbit alone is
     drawn over everything: he is small, he is the one to follow, and through the leaves he was hard to see. */
  function figure(key, scale, shade) {
    const f = { key, x: 0, y: 0, lift: 0, flip: false, on: false };
    f.shade = scene.add.image(0, 0, 'shade-0').setScale(shade, shade * 0.85).setAlpha(0.55).setVisible(false);
    f.sprite = scene.add.sprite(0, 0, key, 0).setOrigin(0.5, 0.97).setScale(scale).setVisible(false);
    f.over = scene.add.sprite(0, 0, key, 0).setOrigin(0.5, 0.97).setScale(scale).setVisible(false);
    f.put = (at, flip) => { [f.x, f.y] = at; if (flip !== undefined) f.flip = flip; f.on = true; f.lift = 0; scene.tweens.killTweensOf(f.sprite); f.sprite.setAlpha(1).setVisible(true); f.shade.setVisible(true); stand(f); return f; };
    f.hide = () => { f.on = false; f.sprite.setVisible(false); f.shade.setVisible(false); f.over.setVisible(false); return f; };
    f.frame = (n) => { f.sprite.setFrame(n); return f; };
    return f;
  }
  function stand(f) {
    const depth = f.top ? 9002 + f.y / 10000 : 1000 + f.y * U, under = f.on && !f.top && leafy(f.x, f.y, 34, 112);
    f.sprite.setPosition(f.x * U, f.y * U - f.lift).setFlipX(f.flip).setDepth(depth);
    f.shade.setPosition(f.x * U + 2, f.y * U + 1).setDepth(depth - 0.4);
    f.over.setVisible(under);
    if (under) f.over.setFrame(f.sprite.frame.name).setPosition(f.sprite.x, f.sprite.y).setFlipX(f.flip).setAlpha(f.sprite.alpha * THROUGH).setDepth(9001 + f.y / 10000);
  }
  /* It walks to a place: its two walking pictures in turn (one who has none bobs as he goes), then stands. Salama's
     pictures look to the right, so going left they are turned; the carpenter is never turned, as his raised hand
     is his right. */
  function stride(f, to, how = {}) {
    return new Promise((done) => {
      const x0 = f.x, y0 = f.y, dx = to[0] - x0, dy = to[1] - y0, d = Math.hypot(dx, dy), frames = how.frames || [0, 0];
      if (how.turn !== false && Math.abs(dx) > 6) f.flip = dx < 0;
      const end = () => { f.x = to[0]; f.y = to[1]; f.lift = 0; f.frame(how.rest || 0); if (how.flip !== undefined) f.flip = how.flip; stand(f); if (how.carry) how.carry(f); done(); };
      if (api.fast || d < 2) { end(); return; }
      const t = { k: 0 };
      scene.tweens.add({ targets: t, k: 1, duration: (d / (how.speed || 150)) * 1000, onUpdate: () => {
        const steps = (t.k * d) / 24;
        f.x = x0 + dx * t.k; f.y = y0 + dy * t.k;
        f.frame(frames[Math.floor(steps) % 2]);
        f.lift = Math.abs(Math.sin(steps * Math.PI)) * 1.6;
        stand(f);
        if (how.carry) how.carry(f);
      }, onComplete: end });
    });
  }
  const fade = (f, to, ms = 240) => new Promise((done) => { if (api.fast) { f.sprite.setAlpha(to); stand(f); done(); return; } scene.tweens.add({ targets: f.sprite, alpha: to, duration: ms, onUpdate: () => stand(f), onComplete: done }); });
  /* out of a car or a truck, and back into it: he is seen beside it, and walks */
  async function stepOut(f, [from, to], how = {}) { f.put(from, how.turn === false ? false : to[0] < from[0]); f.frame(how.frames ? how.frames[0] : 0); f.sprite.setAlpha(0); sound.tick(); await fade(f, 1); await stride(f, to, how); }
  async function stepIn(f, to, how = {}) { await stride(f, to, how); await fade(f, 0); f.hide(); sound.tick(); }

  /* The rabbit: a way it is taken along (a scene's own), or the way it leads. Leading, it keeps a good stretch
     ahead of the car along its way, waits standing up when the car falls behind, comes back when he wanders
     off, and at the way's end sits and waits. It never hops into a car, and no car may drive into it: it is a
     body like the others, a soft one (the car's way is not planned round it, and it may itself pass close by a
     car that stands). */
  const LEAD = 460;
  const ground2 = (ax, ay, bx, by) => Math.hypot(bx - ax, (by - ay) / NORTH);
  function route(pts) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + ground2(...pts[i - 1], ...pts[i]));
    return { pts, cum, len: cum[cum.length - 1] };
  }
  /* a place on a way: `at` along it and `side` to one side of it (both measured on the ground), and which way the way runs there */
  const pointAt = (r, at, side = 0) => {
    const a = clamp(at, 0, r.len);
    let i = 1;
    while (i < r.cum.length - 1 && r.cum[i] < a) i++;
    const t = (a - r.cum[i - 1]) / (r.cum[i] - r.cum[i - 1] || 1), [ax, ay] = r.pts[i - 1], [bx, by] = r.pts[i];
    const dx = bx - ax, dy = (by - ay) / NORTH, d = Math.hypot(dx, dy) || 1, tx = dx / d, ty = dy / d;
    return [lerp(ax, bx, t) - ty * side, lerp(ay, by, t) + tx * side * NORTH, tx, ty];
  };
  /* how far along a way the place nearest (x, y) lies, and how far from the way that is */
  const along = (r, x, y, about) => {
    let best = 0, least = Infinity;
    for (let i = 1; i < r.pts.length; i++) {
      if (about !== undefined && (r.cum[i] < about - 420 || r.cum[i - 1] > about + 420)) continue;      // only the stretch about where he was: a way may pass near itself
      const [ax, ay] = r.pts[i - 1], [bx, by] = r.pts[i], dx = bx - ax, dy = (by - ay) / NORTH, t = clamp(((x - ax) * dx + ((y - ay) / NORTH) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const d = Math.hypot(x - ax - dx * t, (y - ay) / NORTH - dy * t);
      if (d < least) { least = d; best = r.cum[i - 1] + (r.cum[i] - r.cum[i - 1]) * t; }
    }
    return { at: best, off: least };
  };
  const bunny = { mode: 'rest', way: null, at: 0, bend: 0, going: false, arrived: false, phase: 0, up: 0, far: 0, called: -60, took: null, look: null };
  /* he is taken along a list of places (a scene's own way) */
  function run(pts, speed = 460) {
    return new Promise((done) => {
      if (api.fast) { [rabbit.x, rabbit.y] = pts[pts.length - 1]; stand(rabbit); done(); return; }
      bunny.took = { pts, i: 0, speed, done };
    });
  }
  function lead(name) {
    bunny.way = route(D.cast.routes[name]);
    bunny.mode = 'lead';
    bunny.took = null;
    bunny.going = false;
    bunny.far = 0;
    bunny.called = clock;
    const c = along(bunny.way, car.x, car.y);
    /* he begins where he is on the way, if he is on it; else ahead of the car */
    const me = rabbit.on ? along(bunny.way, rabbit.x, rabbit.y) : null;
    bunny.at = me && me.off < 60 ? me.at : Math.min(bunny.way.len, c.at + LEAD);
    bunny.bend = 0;
    rabbit.put(pointAt(bunny.way, bunny.at));
    bunny.arrived = bunny.at >= bunny.way.len - 6;
  }
  function rest(at) { bunny.mode = 'rest'; bunny.took = null; bunny.way = null; bunny.arrived = false; if (at) rabbit.put(at); }
  /* he stands up on his hind legs for a while: he speaks, or was touched */
  const perk = (ms) => { bunny.up = Math.max(bunny.up, ms / 1000); };
  /* would he, put there, come into a car or a truck, and nearer to it than he is? */
  const crowds = (nx, ny) => solids.some((o) => { if (!o.on || !o.half) return false; const now = apart(rabbit, o), then = apart(rabbit, o, nx, ny); return now >= 0 && then < 8 && then < now - 0.01; });      // (put into a car by a scene's own jump, he hops out along his way)
  function hop(dt) {
    const R = rabbit, B = bunny;
    if (!R.on) return;
    B.up = Math.max(0, B.up - dt);
    let nx = R.x, ny = R.y, step = 0;
    if (B.took) {
      const T = B.took, [tx, ty] = T.pts[T.i], d = ground2(R.x, R.y, tx, ty);
      step = Math.min(d, T.speed * dt);
      if (d < 1) { T.i++; if (T.i >= T.pts.length) { B.took = null; if (B.mode === 'lead') B.at = along(B.way, R.x, R.y).at; T.done(); } } else { nx = R.x + ((tx - R.x) / d) * step; ny = R.y + ((ty - R.y) / d) * step; }
    } else if (B.mode === 'lead') {
      /* how far along his way he wants to be: a stretch ahead of the car; near it, when the car has left his way; and
         once he has arrived he stays, unless the car is driven back along the way */
      const c = along(B.way, car.x, car.y), off = c.off > 380;
      let want = Math.min(B.way.len, c.at + (off ? 150 : LEAD));
      if (B.arrived && (off || want > B.way.len - 250)) want = B.way.len;
      /* and never so far ahead that he is out of the picture: on a narrow screen he waits nearer */
      for (let n = 0; n < 12 && want > c.at + 90 && want < B.way.len - 1; n++) { const [wx, wy] = pointAt(B.way, want); if (inSight(wx, wy, 26)) break; want -= 36; }
      /* He makes for a place a little ahead of him on his way. Where a car or a truck stands in it he goes round
         it, bending his hop to one side (the north one first, where he is seen best) and keeping to that side
         until he is past: so he can always get by, at a corner too, and never hops into anything. */
      const me = along(B.way, R.x, R.y, B.at);
      B.at = me.at;
      const gap = want - B.at;
      if (!B.going && (Math.abs(gap) > 70 || me.off > 40)) B.going = true;
      if (B.going) {
        const dir = Math.abs(gap) < 6 ? 0 : Math.sign(gap), fast = dir >= 0 ? clamp(car.speed + 240, 430, 900) : 520;
        const [cx, cy] = pointAt(B.way, dir >= 0 ? Math.min(want, B.at + 150) : Math.max(want, B.at - 150));
        const gx = cx - R.x, gy = (cy - R.y) / NORTH, far = Math.hypot(gx, gy);
        if (far < 4) B.going = false;
        else {
          const toward = Math.atan2(gy, gx), go = Math.min(far, fast * dt), north = Math.sin(toward - 0.6) < Math.sin(toward + 0.6) ? -1 : 1, first = B.bend || north;
          for (const bend of [0, 35 * first, 70 * first, 105 * first, 140 * first, -35 * first, -70 * first, -105 * first]) {
            const a = toward + (bend * Math.PI) / 180, px = R.x + Math.cos(a) * go, py = R.y + Math.sin(a) * go * NORTH;
            if (crowds(px, py)) continue;
            nx = px; ny = py; step = go;
            if (bend) { B.bend = Math.sign(bend); B.straight = 0; } else if ((B.straight = (B.straight || 0) + dt) > 0.35) B.bend = 0;
            break;
          }
        }
      }
      B.arrived = !B.going && B.at >= B.way.len - 6;
      /* he is not being followed (the car stands, or has left his way): standing up where he can be seen, he calls, not often */
      B.far = !B.arrived && !B.going && car.speed < 40 ? B.far + dt : 0;
      if (B.far > 12 && clock - B.called > 28 && controlsOn && !busy && !sound.current() && inSight(R.x, R.y, 30)) { B.called = clock; B.far = 0; perk(2600); talk(D.cast.lines.rFollow); }
    }
    const going = step > 0.01 && !(nx === R.x && ny === R.y);
    if (going) {
      if (Math.abs(nx - R.x) > 0.2) R.flip = nx > R.x;
      const before = Math.floor(B.phase / Math.PI);
      B.phase += step / 62;
      if (Math.floor(B.phase / Math.PI) !== before) things.dust.emitParticleAt(R.x * U, R.y * U, 1);
      R.x = nx; R.y = ny;
      R.lift = Math.abs(Math.sin(B.phase)) * 11;
      R.frame(2);
    } else {
      R.lift = 0;
      B.phase = 0;
      /* waiting, he looks back at the car; sitting when he has arrived or is at rest, standing up while he is to be followed */
      if (!B.took) R.flip = (B.look || car).x > R.x;
      R.frame(B.up > 0 || (B.mode === 'lead' && !B.arrived) ? 1 : 0);
    }
    stand(R);
  }

  function create() {
    scene = this;
    cam = this.cameras.main;
    const W = D.size[0] * U, H = D.size[1] * U;
    cam.setBounds(0, 0, W, H);
    drawn(this);
    try { readLeaves(); } catch { /* the leaves' pictures could not be read: nothing is then seen through them */ }
    for (let r = 0; r < D.tiles.rows; r++) for (let c = 0; c < D.tiles.cols; c++) this.add.image(c * D.tiles.w * U, r * D.tiles.h * U, `ground-${c}-${r}`).setOrigin(0).setScale(GROUND_SCALE).setDepth(0);

    /* the bridge: each section of deck as he lays it, the whole of it when the last is in, the near railing in front */
    things.slots = D.bridge.slots.map(([x, y], k) => this.add.image(x * U, y * U, `bridge-slot-${k}`).setOrigin(0).setScale(SPR).setDepth(2).setVisible(false));
    things.whole = this.add.image(D.bridge.whole[0] * U, D.bridge.whole[1] * U, 'bridge-whole').setOrigin(0).setScale(SPR).setDepth(3).setAlpha(0);
    this.add.image(D.bridge.rail[0] * U, D.bridge.rail[1] * U, 'bridge-rail').setOrigin(0).setScale(SPR).setDepth(1000 + D.bridge.railBase * U);
    for (let k = 0; k < D.canopy.parts; k++) this.add.image((D.canopy.at[0] + (k * D.canopy.size[0]) / D.canopy.parts) * U, D.canopy.at[1] * U, `canopy-${k}`).setOrigin(0).setScale(SPR).setDepth(9000);
    things.outline = this.add.graphics().setDepth(4);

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
    farmer.over = this.add.image(0, 0, 'farmer').setOrigin(0.5, 0.86).setScale(SPR).setAlpha(THROUGH).setVisible(false);
    placeFarmer();
    const [sx, sy, sh] = save.car && save.step !== 'intro' ? save.car : D.spots.start;
    car = vehicle(this, 'car', sx, sy, sh === undefined ? 180 : sh, 300, D.bodies.car);
    /* what else is solid: the barriers at the road's ends, and, while they stand there, the pile of deck and the sign */
    for (const [x, y] of D.edges) solids.push({ x, y, on: true, ...D.bodies.barrier });
    things.pileBody = { x: D.spots.pile[0], y: D.spots.pile[1], on: false, ...D.bodies.pile };
    things.signBody = { x: D.spots.sign[0], y: D.spots.sign[1], on: false, ...D.bodies.sign };
    solids.push(things.pileBody, things.signBody);
    /* who is in the story: the rabbit (a soft body: nothing drives into it), Salama, the carpenter; and the frog's body while it crosses the lane */
    { const Z = D.cast.scale;
      rabbit = figure('rabbit', Z.rabbit, 0.13); rabbit.top = true; rabbit.r = 22; rabbit.soft = true; solids.push(rabbit);       // small, and always to be seen: he is drawn over the leaves
      salama = figure('salama', Z.salama, 0.17);
      carpenter = figure('carpenter', Z.carpenter, 0.25);
      things.frogBody = { x: 0, y: 0, r: 14, on: false, soft: true };
      solids.push(things.frogBody); }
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
    farmer.over.y = farmer.sprite.y;
    if (farmer.x > 1240 && farmer.x < 2280 && (farmer.knock = (farmer.knock || 0) - dt) <= 0) { farmer.knock = 0.16; sound.knock(); }
    const gone = farmer.i >= farmer.path.length;
    if ((farmer.x > 2950 || gone) && farmer.passed) { const p = farmer.passed; farmer.passed = null; focus.mode = 'held'; p(); }
    if (gone) { farmer.path = null; farmer.speed = 0; farmer.on = false; farmer.sprite.setVisible(false); farmer.shade.setVisible(false); farmer.over.setVisible(false); }
  }
  function placeFarmer() {
    farmer.sprite.setPosition(farmer.x * U, farmer.y * U).setDepth(1000 + farmer.y * U);
    farmer.shade.setPosition(farmer.x * U + 8, farmer.y * U + 4).setDepth(999 + farmer.y * U);
    const under = leafy(farmer.x, farmer.y) && farmer.sprite.visible;
    farmer.over.setVisible(under);
    if (under) farmer.over.setPosition(farmer.sprite.x, farmer.sprite.y).setDepth(9001 + farmer.y / 10000);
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
    /* the frog: on its rock once it has come home across the lane (restore() and frogCross()) */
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
  /* Nothing points at a creature: no ring, no arrow, no line that says to touch it (the father, 2026-12-17: an
     arrow over the frog could be taken for where the car is to go, and "I don't like the yellow circles either").
     The world shows instead: the frog crosses the lane in front of the car and the rabbit asks whether he hears
     it; the rabbit points the ducks out. A creature in sight that is at home still calls softly by itself, now
     and then. */
  const creatures = () => [['duck', things.ducks[0].x, things.ducks[0].y, false], ['frog', D.frog.at[0], D.frog.at[1] - 24, !things.frog.home]];
  const inSight = (x, y, pad) => { const v = cam.worldView; return x * U > v.x + pad && x * U < v.right - pad && y * U > v.y + pad + 50 && y * U < v.bottom - pad; };
  let callIn = 14;
  function calls(dt) {
    if (calling && sound.current()) hush();
    callIn -= dt;
    if (callIn > 0) return;
    callIn = 20 + Math.random() * 16;
    if (!controlsOn || busy || building || sound.current()) return;
    const seen = creatures().filter(([, x, y, away]) => !away && inSight(x, y, 20));
    if (seen.length) { const [kind, x, y] = seen[Math.floor(Math.random() * seen.length)]; call(D.voices[kind].sound); waves(x, y - 30); }
  }
  /* The frog's way home, across the lane in front of the car: the car stops for it (it is taken from his hand for
     the moment of the crossing, and nothing drives into the frog in any case), it croaks, and the rabbit asks
     whether he hears it. Then it goes on to its rock, where it lives from then on. */
  const leap = (f, from, to) => new Promise((done) => {
    const B = things.frogBody, t = { k: 0 };
    if (api.fast) { f.sprite.setPosition(to[0] * U, to[1] * U); B.x = to[0]; B.y = to[1]; done(); return; }
    f.sprite.setTexture('frog-leap').setFlipX(to[0] < from[0]);
    scene.tweens.add({ targets: t, k: 1, duration: 300, ease: 'Sine.easeInOut', onUpdate: () => {
      B.x = lerp(from[0], to[0], t.k); B.y = lerp(from[1], to[1], t.k);
      f.sprite.setPosition(B.x * U, (B.y - Math.sin(t.k * Math.PI) * 58) * U).setDepth(1000 + B.y * U);
    }, onComplete: () => { f.sprite.setTexture('frog').setFlipX(to[0] > from[0]); scene.time.delayedCall(90, done); } });
  });
  async function frogCross(shift) {
    const f = things.frog, C = D.cast.frog, B = things.frogBody;
    const pts = C.cross.map(([x, y], i) => [i < 3 ? x + shift : x, y]);
    f.coming = true;
    save.heard.frogHome = true;
    keep();
    busy = true;
    controls(false);
    send(car, null);
    [B.x, B.y] = pts[0];
    B.on = true;
    f.sprite.setTexture('frog').setFlipX(false).setPosition(pts[0][0] * U, pts[0][1] * U).setDepth(1000 + pts[0][1] * U).setAlpha(1).setVisible(true);
    sound.play(D.voices.frog.sound, { shaped: true, max: 1.7 });
    for (let i = 1; i < pts.length; i++) {
      await leap(f, pts[i - 1], pts[i]);
      if (i === 3) {                                   // it is over the lane: the car is his again, and the rabbit speaks
        B.on = false;
        busy = false;
        controls(true);
        perk(2600);
        talk(D.cast.lines.rFrog);
      }
    }
    f.sprite.setTexture('frog').setFlipX(false).setPosition(D.frog.at[0] * U, D.frog.at[1] * U).setDepth(1000 + D.frog.at[1] * U);
    f.home = true;
    f.coming = false;
    if (!sound.current()) { call(D.voices.frog.sound); waves(D.frog.at[0], D.frog.at[1] - 30); }
  }
  /* it did not cross (he came to the bridge another way): it is simply at home */
  function frogHome() {
    const f = things.frog;
    if (f.home || f.coming) return;
    save.heard.frogHome = true;
    f.home = true;
    f.sprite.setTexture('frog').setFlipX(false).setPosition(D.frog.at[0] * U, D.frog.at[1] * U).setDepth(1000 + D.frog.at[1] * U).setAlpha(1).setVisible(true);
  }
  /* The ducks, as he comes to the river: the picture looks at them, they flap and quack, and the rabbit points
     them out ("Look!"). It is the story's first moment, so that it is seen on every screen: left to the chance of
     their being in sight while he drove, it seldom came, and on a phone never. */
  async function ducksLook() {
    const lead = things.ducks[0];
    if (!inSight(lead.x, lead.y, 0)) things.ducks.forEach((d) => { d.t = 2.55; });         // unseen, they are brought to the near end of their round
    await wait(60);
    await camTo(lead.x + 120, lead.y + 190, 1500, 1);
    for (const d of things.ducks) d.away = 1.6;
    waves(lead.x, lead.y - 30);
    await Promise.all([sound.play(D.voices.duck.sound, { shaped: true, max: 1.5 }), wait(900)]);
    perk(3400);
    await talk(D.cast.lines.rDucks);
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
      /* the rabbit touched: the car goes to him ("follow") */
      if (rabbit.on && Math.hypot(x - rabbit.x, (y - (rabbit.y - 26)) / NORTH) < 105) { perk(1400); grove.held = false; drove(); goTo(car, rabbit.x, rabbit.y); return; }
      finger = p.id;
      drove();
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
      if (dx || dy) { drove(); steer(car.x + dx * 260, car.y + dy * 200); }
    } else if (pending && performance.now() - lastWay >= 90 && controlsOn) steer(...pending);
    for (const v of [car, truck]) {
      roll(v, dt);
      v.bob = v.speed > 30 ? Math.abs(Math.sin(time / 70)) * 1.6 : 0;
      place(v);
    }
    live(dt);
    farm(dt);
    hop(dt);
    /* dust behind the car */
    dustClock -= dt;
    if (car.speed > 150 && dustClock <= 0) { dustClock = 0.05; const r = (car.h * Math.PI) / 180; things.dust.emitParticleAt((car.x - Math.cos(r) * 110) * U, (car.y - Math.sin(r) * 110 * NORTH + 10) * U, 1); }
    refence();
    calls(dt);
    if (hand.on) handAt();
    if (LOCAL) { const brush = clearance(null, true); if (brush < api.brush) api.brush = brush; const who = {}, c = clearance(who); if (c < api.tight) { api.tight = c; if (c < GAP - 0.6) api.tightAt = { least: Math.round(c * 10) / 10, step: save.step, busy, pair: who.pair.map((b) => [b.key || (b === farmer ? 'farmer' : `thing r${b.r}`), Math.round(b.x), Math.round(b.y), Math.round(b.h || 0), Math.round(b.speed || 0)]) }; } }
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
  let camDone = null, camTurn = 0;
  const camTo = (x, y, ms = 1600, zoom = 1) => new Promise((done) => {
    focus.mode = 'held';
    camTurn++;
    scene.tweens.killTweensOf(focus);                 // one move at a time: a newer one takes over, and the older is over there and then
    if (camDone) { const over = camDone; camDone = null; over(); }
    if (api.fast || ms <= 0) { focus.x = x * U; focus.y = y * U; focus.zoom = zoom; done(); return; }
    camDone = done;
    scene.tweens.add({ targets: focus, x: x * U, y: y * U, zoom, duration: ms, ease: 'Sine.easeInOut', onComplete: () => { if (camDone === done) camDone = null; done(); } });
  });
  /* back to the car, which the camera then follows again (unless a newer move has taken over meanwhile): a little
     nearer while there is a rabbit to follow, who is small */
  const roam = () => (['explore', 'seek', 'lead'].includes(save.step) ? 1.28 : 1);
  const camBack = async (ms = 1400) => { const move = camTo(car.x, car.y, ms, roam()), mine = camTurn; await move; if (mine === camTurn) focus.mode = 'car'; };

  /* ---------- the adventure ---------- */

  let busy = false, building = false;
  const grove = { held: false };                    // he left the maze: it does not open again until he has gone away and come back, or touched the rabbit
  function setStep(step) { save.step = step; keep(); }
  /* the picture near a talk: close enough for the figures to be read, on any screen */
  const close = (k = 1) => clamp((1.78 * k) / (baseZoom / Math.min(2, devicePixelRatio || 1)), 1.2, 2.6);
  const screenOf = (x, y) => { const z = cam.zoom, dpr = Math.min(2, devicePixelRatio || 1); return [((x * U - cam.worldView.x) * z) / dpr, ((y * U - cam.worldView.y) * z) / dpr]; };
  /* what the frame looks for as the car goes about */
  function watch() {
    if (busy || !controlsOn) return;
    const near = (spot, r) => ground2(car.x, car.y, spot[0], spot[1]) < r;
    const toRabbit = rabbit.on ? ground2(car.x, car.y, rabbit.x, rabbit.y) : Infinity;
    if (save.step === 'explore') {
      if (near(D.spots.bridgeEast, 330)) { story(); return; }
      const F = D.cast.frog, f = things.frog;
      if (!f.home && !f.coming && Math.abs(car.y - 1436) < 70 && car.x < F.from) {
        /* where it crosses: far enough ahead for the car to stop short of it, on the open stretch of the lane */
        const ahead = car.x - 150 - (car.speed * car.speed) / 3400 - 110;
        if (ahead >= F.cross[0][0] - 125) { frogCross(Math.min(0, ahead - F.cross[0][0])); return; }
        if (car.x < F.to) frogHome();
      }
    } else if (save.step === 'seek') {
      if (toRabbit > 430) grove.held = false;
      if (!grove.held && ((bunny.arrived && toRabbit < 335) || (car.y > 1500 && car.y < 1900 && Math.abs(car.x - D.spots.groveGate[0]) < 90))) { maze(); return; }
    } else if (save.step === 'lead') {
      if (near(D.spots.bridgeEast, 420)) { unload(); return; }
      trail();
    }
  }

  /* The first screen, then the adventure from where it stands. */
  function first() {
    $('wd-title').textContent = D.lines.title;
    $('wd-parents').textContent = D.lines.parents;
    const el = $('wd-first');
    el.hidden = false;
    /* the adventure begun or done on this device: it carries on, and the button under the arrow begins it again (the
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
    if (save.step === 'intro') await opening();
    resume();
  }
  /* The opening: his mother sends him off (she is heard, not seen), he gets into his car, it rolls out of the gate,
     and the rabbit comes hopping along the wall and stops before it. Salama steps out; they greet each other; the
     rabbit says who he is and what letter his name begins with, and asks to be followed. */
  async function opening() {
    busy = true;
    controls(false);
    const C = D.cast, L = C.lines;
    salama.put(C.home.salama[0], false);
    await camTo(C.home.look[0], C.home.look[1], 1300, close(1.25));
    await wait(350);
    await talk(L.mFarewell);
    await talk(L.sMother);
    await stepIn(salama, C.home.salama[1], { frames: [2, 3] });
    camTo(C.meet.look[0], C.meet.look[1] - 60, 2200, close(1.05));
    send(car, [[car.x, car.y], ...C.meet.car]);
    await bring(car, C.meet.car[1], 9000);
    rest(C.meet.rabbit[0]);
    camTo(C.meet.look[0], C.meet.look[1], 1300, close(1.45));
    await run(C.meet.rabbit.slice(1), 440);
    await stepOut(salama, C.meet.salama, { frames: [2, 3], flip: true });
    bunny.look = salama;
    perk(60000);
    await talk(L.rSalam);
    salama.frame(1);                                  // he raises his right hand
    await talk(L.sSalam);
    salama.frame(0);
    card(`<b>${D.lines.letter.big}</b><span><i>${D.lines.letter.word[0]}</i>${D.lines.letter.word[1]}</span>`);
    await talk(L.rLetter, 500);
    card(null);
    await talk(L.rFollow);
    bunny.up = 0;
    bunny.look = null;
    setStep('explore');
    lead('explore');
    await stepIn(salama, C.meet.salama[0], { frames: [2, 3] });
    busy = false;
    camBack(1100);
  }
  /* The step the adventure stands at, taken up: who is where, the line, and whatever waits on him. */
  function resume() {
    const C = D.cast;
    controls(true);
    if (!at('lead')) carpenter.put(C.yard.carpenter);
    else if (['build', 'word', 'cross'].includes(save.step)) carpenter.put(C.bridge.carpenter);
    if (['explore', 'seek', 'lead'].includes(save.step)) {
      lead(save.step);
      setLine(D.lines.follow, false);
      if (save.step === 'lead') crumbs = [[car.x, car.y]];
      if (save.step === 'explore' && !save.heard.drove) handSoon();
      return;
    }
    rest(C.routes.explore[C.routes.explore.length - 1]);
    if (save.step === 'build') build();
    else if (save.step === 'word') sign();
    else if (save.step === 'cross') cross();
  }
  /* The picture as the kept step has it. */
  function restore() {
    const order = D.bridge.order;
    if (at('word')) { things.whole.setAlpha(1); for (const s of things.slots) s.setVisible(true); } else if (save.step === 'build') for (let n = 0; n < save.boards; n++) things.slots[order[n]].setVisible(true);
    if (save.step === 'build' || save.step === 'word' || save.step === 'cross') {
      [truck.x, truck.y, truck.h] = D.spots.truckBridge; place(truck);
      [car.x, car.y] = D.spots.carAside; car.h = 180; place(car);
    }
    if (at('cross')) { things.sign.setVisible(true); things.signBody.on = true; things.signWord.setVisible(true).setScale(0.3); }
    if (save.step === 'free') { farmer.on = false; farmer.sprite.setVisible(false); farmer.shade.setVisible(false); }
    if (save.step === 'lead' && !save.car) { [car.x, car.y] = D.spots.yard; }
    /* the frog lives on its rock once it has come home across the lane; until then it is not to be seen */
    if (!save.heard.frogHome && !at('seek')) { things.frog.home = false; things.frog.sprite.setVisible(false); }
    /* wherever the car was kept, it does not lie in anything */
    fenced = '';
    refence();
    settle(car);
  }
  /* The first time he is to drive, a drawn hand taps the lane beside the car, until he has touched the ground or
     the rabbit once (kept). It shows the touch; it marks no place to go: the rabbit does that. */
  const hand = { on: false, timer: 0 };
  function handAt() { const [x, y] = screenOf(...D.cast.hand); handEl.style.left = `${Math.round(x)}px`; handEl.style.top = `${Math.round(y)}px`; }
  function handSoon() { hand.timer = setTimeout(() => { if (save.heard.drove || busy || !controlsOn) return; hand.on = true; handAt(); show(handEl, true); }, api.fast ? 0 : 3500); }
  function drove() { if (save.heard.drove) return; save.heard.drove = true; keep(); clearTimeout(hand.timer); hand.on = false; show(handEl, false); }

  /* The story, when he comes to the river: the rabbit points out the ducks; Salama sees that the bridge is broken;
     the narrator tells of the night's storm, the broken bridge and the farmer who cannot cross; Salama wants to
     mend it, and the rabbit knows who can. */
  async function story() {
    busy = true;
    controls(false);
    send(car, null);
    setLine(null);
    drove();
    frogHome();
    const still = $('wd-still'), L = D.cast.lines, S = D.cast.story;
    await ducksLook();
    await camTo(1750, 1440, 1400, 1);
    await talk(L.sBroken);
    film(true);
    $('wd-still-pic').style.backgroundImage = 'url(images/world/storm.webp)';
    still.classList.add('wd-off'); still.hidden = false; void still.offsetWidth; still.classList.remove('wd-off');
    await wait(700);
    await sound.play('sounds/thunder.mp3', { shaped: true, max: 3.2 });
    await talk(S[0]);
    sound.play('sounds/rain.mp3', { shaped: true, max: 3 });
    await wait(2200);
    still.classList.add('wd-off');
    await wait(900);
    still.hidden = true;
    sound.stop();
    await Promise.all([talk(S[1]), camTo(1700, 1480, 3200, 1.16)]);
    await camTo(farmer.x + 180, farmer.y - 40, 1900, 1.05);
    sound.honk();
    await talk(S[2]);
    film(false);
    await camTo((car.x + rabbit.x) / 2, (car.y + rabbit.y) / 2 - 20, 1900, close(0.85));
    await talk(L.sMend);
    perk(60000);
    await talk(L.rCarpenter);
    bunny.up = 0;
    setStep('seek');
    lead('seek');
    busy = false;
    controls(true);
    setLine(D.lines.follow, false);
    camBack(1300);
  }

  /* The way through the palm grove. At its mouth the rabbit says where the carpenter is, and hops in under the
     palms; the picture goes in after him and the site's maze opens out of the grove, his words as its line. At a
     dead end he says to turn back. Through it, they come out in the carpenter's yard. */
  async function maze() {
    busy = true;
    controls(false);
    send(car, null);
    setLine(null);
    const C = D.cast, G = C.grove, L = C.lines;
    camTo(G.look[0], G.look[1] - 90, 1300, close(1.15));
    goTo(car, ...G.car);
    await bring(car, G.car, 6000);
    /* the rabbit is at the mouth before him, or comes to it now (the car may have stood in his way) */
    for (let waited = 0; !bunny.arrived && waited < 5000 && !api.fast; waited += 100) await wait(100);
    if (!bunny.arrived) rest(D.cast.routes.seek[D.cast.routes.seek.length - 1]);
    perk(60000);
    await talk(L.rGrove);
    await help('maze');
    bunny.up = 0;
    rest();
    run(G.into, 430);
    await camTo(G.look[0], G.look[1] + 50, 900, close(1.5));
    const result = await launch('maze', { ...D.maze, line: L.rGrove }, { from: screenOf(...G.into[0]), note: (n) => { if (n.lost) talk(L.rBack); } });
    api.last = result;
    if (!result || !result.completed) {
      /* he left it: the rabbit waits at the grove's mouth again, and the car backs out onto the lane */
      grove.held = true;
      lead('seek');
      const out = [D.spots.groveWait[0] - 120, 1436];
      send(car, [[car.x, car.y], D.spots.groveWait, out]);
      await bring(car, out, 7000);
      await camBack(900);
      busy = false;
      controls(true);
      setLine(D.lines.follow, false);
      return;
    }
    yard();
  }
  /* In the yard: the rabbit says they have arrived, Salama steps out and greets the carpenter, the narrator tells
     his answer, and the carpenter gets into his truck, which will follow the car. */
  async function yard() {
    const C = D.cast, Y = C.yard, L = C.lines;
    cam.fadeOut(api.fast ? 1 : 260, 20, 40, 26);
    await wait(280);
    [car.x, car.y] = D.spots.yardIn; car.h = 90; car.speed = 0; send(car, null); place(car);
    rest(Y.rabbit[0]);
    carpenter.put(Y.carpenter).frame(0);
    camTo(Y.look[0], Y.look[1], 0, close(1.2));
    cam.fadeIn(api.fast ? 1 : 320, 20, 40, 26);
    run([Y.rabbit[1]], 380);
    goTo(car, ...D.spots.yard);
    await bring(car, D.spots.yard, 9000);
    perk(60000);
    await talk(L.rArrived);
    bunny.up = 0;
    await stepOut(salama, Y.salama, { frames: [2, 3], flip: false });
    bunny.look = carpenter;
    await talk(L.sUncle);
    carpenter.frame(1);                               // he raises his right hand
    await talk(L.nCarpenter);
    carpenter.frame(0);
    await Promise.all([stepIn(carpenter, Y.cab, { turn: false, speed: 130 }), stepIn(salama, Y.salama[0], { frames: [2, 3] })]);
    bunny.look = null;
    sound.honk();
    scene.tweens.add({ targets: truck.sprite, scaleX: SPR * 1.06, scaleY: SPR * 0.95, duration: 100, yoyo: true, repeat: 1 });
    await wait(600);
    setStep('lead');
    crumbs = [[car.x, car.y]];
    lead('lead');
    perk(2600);
    await talk(L.rFollow);
    busy = false;
    controls(true);
    setLine(D.lines.follow, false);
    camBack(1000);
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

  /* At the bridge: the truck parks, the carpenter gets out, and the five sections of deck come off it. */
  /* A drive of the story's own cannot hang it: if the thing does not come to its place (something stood in a way
     the story did not foresee), the picture fades, it is put there, and the picture comes back. */
  async function bring(v, spot, ms = 14000) {
    const came = await Promise.race([arrive(v).then(() => true), new Promise((late) => setTimeout(() => late(false), api.fast ? 900 : ms))]);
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
  const aside = () => { const A = D.spots.carAside; send(car, [...(way(car.x, car.y, A[0] + 110, A[1]) || [[car.x, car.y]]), [A[0], A[1]]]); return bring(car, [A[0], A[1], 180], 9000); };
  async function unload() {
    busy = true;
    controls(false);
    send(car, null);
    setLine(null);
    const P = D.spots.truckBridge, B = D.cast.bridge;
    /* the car makes room for the work, the truck comes up the lane to the bridge */
    camTo(2250, 1400, 1800, 1);
    await aside();
    send(truck, [[truck.x, truck.y], ...crumbs.filter(([x]) => x < truck.x - 60 && x > P[0] + 330), [P[0] + 300, 1425], [P[0] + 90, P[1] + 40], [P[0], P[1]]]);
    await bring(truck, P);
    truck.h = 180; place(truck);
    await stepOut(carpenter, [B.cab, B.carpenter], { turn: false, speed: 130 });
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
      if (api.fast) { b.setPosition(b.board.home[0], b.board.home[1]).setScale(SPR * 0.8); continue; }
      scene.tweens.add({ targets: b, x: b.board.home[0], y: b.board.home[1], scale: SPR * 0.8, duration: 420, ease: 'Sine.easeOut' });
      await wait(240);
      sound.thud();
    }
    await wait(300);
    await help('build');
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
    /* it lies in its place: two knocks of the carpenter's mallet, and its number */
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
      /* with the last section the whole bridge is there at once: no gap is left at either end */
      if (save.boards >= 5) scene.tweens.add({ targets: things.whole, alpha: 1, duration: 200 });
    } });
    boards.splice(boards.indexOf(b), 1);
    sound.knock();
    setTimeout(() => sound.knock(), 190);
    if (carpenter.on) scene.tweens.add({ targets: carpenter.sprite, scaleY: D.cast.scale.carpenter * 0.95, duration: 95, yoyo: true, repeat: 1 });
    await wait(420);
    await sayName(D.lines.counts[n], `count-${n + 1}`);
    if (save.boards < 5) { next(); return; }
    /* the last one: the bridge is whole */
    building = false;
    busy = true;
    setLine(null);
    sound.chime();
    sparkle(1720, 1440, 26);
    carpenter.frame(1);
    setStep('word');
    await wait(1100);
    carpenter.frame(0);
    busy = false;
    sign();
  }
  function sparkle(x, y, count) {
    const e = scene.add.particles(x * U, y * U, 'spark', { lifespan: 900, speed: { min: 60, max: 210 }, scale: { start: 0.5, end: 0 }, alpha: { start: 1, end: 0 }, tint: 0xffe08a, blendMode: 'ADD', emitting: false });
    e.setDepth(9600);
    e.explode(count);
    scene.time.delayedCall(1200, () => e.destroy());
  }

  /* The bridge's sign: the carpenter carries it from his truck and sets it up, its word on it, and the narrator
     reads what he wrote. (The child built the word here until 2026-12-17: joining letters is not where the Arabic
     begins, the father said, so the word is shown and read to him.) */
  async function sign() {
    busy = true;
    controls(false);
    const B = D.cast.bridge, S = D.spots.sign, s = things.sign;
    await camTo(S[0] + 70, S[1] - 30, 1100, close(1.2));
    if (!carpenter.on) carpenter.put(B.carpenter);
    things.signWord.setVisible(false);
    s.setVisible(true).setScale(SPR * 0.8);
    const carry = (f) => s.setPosition((f.x - 8) * U, (f.y - 70) * U).setDepth(1001 + f.y * U);
    carry(carpenter);
    await stride(carpenter, B.plant, { turn: false, speed: 140, carry });
    await new Promise((done) => {
      if (api.fast) { s.setPosition(S[0] * U, S[1] * U).setScale(SPR); done(); return; }
      scene.tweens.add({ targets: s, x: S[0] * U, y: S[1] * U, scale: SPR, duration: 280, ease: 'Sine.easeIn', onComplete: done });
    });
    s.setDepth(1000 + S[1] * U);
    things.signBody.on = true;
    sound.knock();
    await wait(180);
    sound.knock();
    await wait(300);
    await stride(carpenter, B.sign, { turn: false, speed: 150 });        // he steps aside: the sign is to be read
    things.signWord.setVisible(true).setScale(0.06);
    scene.tweens.add({ targets: things.signWord, scale: 0.3, duration: 500, ease: 'Back.easeOut' });
    sparkle(S[0], S[1] - 120, 14);
    card(`<span>${D.word.word}</span>`);
    await talk(D.cast.lines.nSign, 500);
    card(null);
    await stride(carpenter, B.carpenter, { turn: false, speed: 140 });
    setStep('cross');
    lay();
    busy = false;
    cross();
  }

  /* The farmer's truck crosses the bridge; the narrator says so; by his car Salama thanks Allah, and the rabbit
     praises him. Then the way is open, and the carpenter drives home. */
  async function cross() {
    busy = true;
    controls(false);
    film(true);
    lay();
    const C = D.cast, B = C.bridge, L = C.lines;
    if (!carpenter.on) carpenter.put(B.carpenter);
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
    await talk(L.nEnd);
    film(false);
    rest();
    run(B.rabbit, 430);
    await camTo(B.look[0], B.look[1], 1500, close(1.35));
    await stepOut(salama, B.salama, { frames: [2, 3], flip: true });
    bunny.look = salama;
    await talk(L.sEnd);
    perk(60000);
    sound.chime();
    sparkle(B.salama[1][0] - 30, B.salama[1][1] - 110, 22);
    await talk(L.rPraise, 600);
    bunny.up = 0;
    bunny.look = null;
    await stepIn(salama, B.salama[0], { frames: [2, 3] });
    setStep('free');
    busy = false;
    controls(true);
    camBack(1100);
    /* the rabbit goes back to the bridge; the carpenter gets into his truck, and it goes home */
    run(B.rabbit.slice().reverse().concat([C.routes.explore[C.routes.explore.length - 1]]), 380);
    stepIn(carpenter, B.cab, { turn: false, speed: 130 }).then(() => {
      const path = D.roads.find((r) => r.id === 'grove').pts;
      send(truck, [[truck.x, truck.y], [truck.x + 170, 1420], [3130, 1432], ...path, [D.spots.truckHome[0], D.spots.truckHome[1]]]);
    });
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
  sound.preload([...Object.values(D.voices).flatMap((v) => [v.sound, v.clip]), ...Object.values(D.cast.lines).map((l) => l.clip), ...D.cast.story.map((l) => l.clip),
    'count-1', 'count-2', 'count-3', 'count-4', 'count-5', 'sounds/thunder.mp3', 'sounds/rain.mp3',
    ...(typeof child !== 'undefined' && child.calls() ? child.clips() : [])]);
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
      rabbit: () => ({ on: rabbit.on, at: [Math.round(rabbit.x), Math.round(rabbit.y)], mode: bunny.mode, arrived: bunny.arrived, along: Math.round(bunny.at), frame: Number(rabbit.sprite.frame.name) }),
      cast: () => ({ salama: salama.on ? [Math.round(salama.x), Math.round(salama.y), salama.flip, Number(salama.sprite.frame.name)] : null, carpenter: carpenter.on ? [Math.round(carpenter.x), Math.round(carpenter.y), carpenter.flip] : null, frog: { home: things.frog.home, coming: Boolean(things.frog.coming), seen: things.frog.sprite.visible } }),
      hand: () => hand.on,
      helped: () => helped.map((h) => ({ ...h })),             // the calls by name so far this sitting: { what, clip } (clip null: the switch was off)
      talking: () => (nameEl.classList.contains('wd-off') ? (sayEl.classList.contains('wd-off') ? null : sayEl.textContent) : nameEl.textContent),
      lead, rest, run,
      heard: () => ({ ...save.heard }),
      clearance: () => Math.round(clearance() * 10) / 10,
      least: (reset) => { const l = Math.round(api.tight * 10) / 10; if (reset) api.tight = Infinity; return l; },
      brushed: () => Math.round(api.brush * 10) / 10,          // the least ground ever left between a car or a truck and the rabbit or the frog: never under zero
      gap: D.bodies.gap,
      where: () => api.tightAt || null,
      go: (x, y) => goTo(car, x, y),
      put: (x, y, h) => { car.x = x; car.y = y; if (h !== undefined) car.h = h; send(car, null); place(car); focus.x = x * U; focus.y = y * U; },
      step: (name, boards = 0, at) => { dropped = true; localStorage.setItem(KEY, JSON.stringify({ v: 2, step: name, boards, car: at || null })); location.reload(); },
      way, groundAt, boards, things, D,
      layNext: () => { const b = boards.find((x) => x.board.n === save.boards); if (!b) return false; const [mx, my] = slotMiddle(b.board.k); lift(b); b.setPosition(mx * U, my * U); drop(b); return true; },
      scene: () => scene, car: () => car, truck: () => truck, cam: () => cam,
      screen: (x, y) => { const z = cam.zoom, dpr = Math.min(2, devicePixelRatio || 1); return [((x * U - cam.worldView.x) * z) / dpr, ((y * U - cam.worldView.y) * z) / dpr]; },
    });
    window.worldGame = api;
  }
})();
