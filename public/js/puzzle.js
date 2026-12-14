/* رَكِّبِ الصُّورَةَ (puzzle.html), on the door فَكِّرْ: eleven jigsaw puzzles, from
   4 pieces to 48 (the father's request and his answers of 2026-12-13: pictures
   with no faces, harder and harder, no skipping; the whole picture only as on
   a puzzle box: its lid beside the board, held to be seen large). Each puzzle
   opens once the one before is finished, and the pieces already placed are
   kept, so he carries on from there.

   The table: the board (a frame the size of the picture) and around it the
   loose pieces, every one upright, with the box's lid among them. On a tablet
   the loose pieces lie at their true size; where the screen is small they lie
   smaller and grow to their size when picked up. A piece let go near its place
   clicks in; anywhere else it goes back to where it lay. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = $('puzzle'), lineEl = $('line'), table = $('table');
  const params = new URLSearchParams(location.search);
  const ALL = params.has('all');
  const KEY = 'puzzle';
  const LEVELS = [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [6, 4], [6, 5], [7, 5], [7, 6], [8, 6]];
  const ASPECT = 4 / 3;
  const digits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);

  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* new */ } return { v: 1, done: [], at: {} }; };
  let saved = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private mode */ } };
  const open = (n) => ALL || n === 0 || saved.done.includes(n - 1);

  if (typeof sound !== 'undefined') sound.uses(['puzzle-line', 'well-done', 'mashaallah']);
  const caption = () => { if (typeof sound !== 'undefined') sound.caption(lineEl, 'رَكِّبِ الصُّورَةَ', 'puzzle-line'); else lineEl.textContent = 'رَكِّبِ الصُّورَةَ'; };
  caption();
  lineEl.addEventListener('click', () => { if (typeof sound !== 'undefined') sound.say('puzzle-line'); });

  /* ---------- the list of puzzles ---------- */
  function showList() {
    root.dataset.view = 'list';
    exitTo('think.html');
    history.replaceState(null, '', 'puzzle.html' + (ALL ? '?all' : ''));
    const cards = $('cards');
    cards.textContent = '';
    let next = -1;
    LEVELS.forEach(([c, r], n) => {
      const done = saved.done.includes(n);
      if (!done && open(n) && next < 0) next = n;
      const card = document.createElement(open(n) ? 'button' : 'div');
      card.className = 'game-card sheet-card pz-card';
      const count = `<span class="pz-count"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pieceIcon}"/></svg>${digits(c * r)}</span>`;
      if (!open(n)) {
        card.classList.add('pz-locked');
        card.innerHTML = `<svg class="art" viewBox="0 0 400 300" aria-hidden="true"><rect width="400" height="300" fill="#F1E0F6"/><g fill="none" stroke="#D6B8E0" stroke-width="6" stroke-linejoin="round"><path d="${bigPiece}"/></g></svg>${count}`;
      } else {
        card.type = 'button';
        card.innerHTML = `<img class="art" alt="" src="images/puzzle/p${n + 1}.webp">${count}${done ? '<span class="sheet-star"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg></span>' : ''}`;
        card.addEventListener('click', () => begin(n));
      }
      if (n === next) card.classList.add('pz-next');
      cards.append(card);
    });
  }
  const pieceIcon = 'M4 4h5a2.5 2.5 0 1 1 5 0h5v5a2.5 2.5 0 1 0 0 5v6h-6a2.5 2.5 0 1 0-5 0H4v-6a2.5 2.5 0 1 1 0-5z';
  const bigPiece = 'M120 70h50a30 30 0 1 1 60 0h50v60a30 30 0 1 0 0 60v50h-60a30 30 0 1 0-60 0h-40v-50a30 30 0 1 1 0-60z';
  function exitTo(href) { const x = $('exit'); if (x) x.href = href; }
  document.addEventListener('click', (e) => {
    const x = e.target.closest && e.target.closest('#exit');
    if (x && root.dataset.view === 'play') { e.preventDefault(); showList(); }
  }, true);

  /* ---------- the pieces' shapes ---------- */
  /* a seeded random, so a puzzle always has the same pieces */
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  /* one edge with a knob, along u from 0 to 1, out along v by the knob's sign */
  const KNOB = [[0.37, 0], [0.40, 0, 0.42, 0.06, 0.385, 0.11], [0.33, 0.19, 0.42, 0.27, 0.5, 0.27], [0.58, 0.27, 0.67, 0.19, 0.615, 0.11], [0.58, 0.06, 0.60, 0, 0.63, 0], [1, 0]];
  const KNOB_REACH = 0.28;
  function edge(path, A, B, n, sign, first) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const at = (u, v) => [A[0] + (B[0] - A[0]) * u + n[0] * v * L * sign, A[1] + (B[1] - A[1]) * u + n[1] * v * L * sign];
    if (first) path.moveTo(...A);
    if (!sign) { path.lineTo(...B); return; }
    path.lineTo(...at(...KNOB[0]));
    for (const c of KNOB.slice(1, 5)) path.bezierCurveTo(...at(c[0], c[1]), ...at(c[2], c[3]), ...at(c[4], c[5]));
    path.lineTo(...B);
  }

  /* ---------- a puzzle ---------- */
  let level = -1, cols = 0, rows = 0, pieces = [], picture = null, layout = null, finished = false;
  const board = $('board'), lid = $('lid'), peek = $('peek');

  function begin(n) {
    level = n;
    [cols, rows] = LEVELS[n];
    finished = false;
    root.dataset.view = 'play';
    root.classList.remove('pz-done');
    exitTo('puzzle.html');
    history.replaceState(null, '', `puzzle.html?p=${n + 1}${ALL ? '&all' : ''}`);
    $('end').hidden = true;
    if (typeof sound !== 'undefined') sound.say('puzzle-line');
    /* the edges: each inner edge a knob one way or the other */
    const rand = rng(1009 * (n + 1));
    const H = [], V = [];
    for (let j = 0; j <= rows; j++) { H[j] = []; for (let i = 0; i < cols; i++) H[j][i] = j === 0 || j === rows ? 0 : rand() < 0.5 ? 1 : -1; }
    for (let i = 0; i <= cols; i++) { V[i] = []; for (let j = 0; j < rows; j++) V[i][j] = i === 0 || i === cols ? 0 : rand() < 0.5 ? 1 : -1; }
    /* where each piece lies on the table: shuffled, the same each time */
    const order = [...Array(cols * rows).keys()];
    for (let k = order.length - 1; k > 0; k--) { const m = Math.floor(rand() * (k + 1)); [order[k], order[m]] = [order[m], order[k]]; }
    const placed = new Set(saved.at[n] || []);
    for (const p of pieces) p.el.remove();
    pieces = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const el = document.createElement('canvas');
      el.className = 'pz-piece';
      table.append(el);
      pieces.push({ k, i, j, el, slot: order.indexOf(k), placed: placed.has(k), edges: { top: -H[j][i], right: V[i + 1][j], bottom: H[j + 1][i], left: -V[i][j] }, x: 0, y: 0, s: 1 });
    }
    lid.src = `images/puzzle/p${n + 1}.webp`;
    $('whole').src = lid.src;
    peek.src = lid.src;
    picture = new Image();
    picture.onload = () => { arrange(); };
    picture.src = lid.src;
    if (picture.complete) arrange();
  }

  /* ---------- the table's layout ---------- */
  /* how many pieces of a size fit a box, in a grid; the largest scale (to 1) */
  function fit(w, h, n, pw, ph) {
    let best = { k: 0, c: 1, r: n };
    for (let c = 1; c <= n; c++) {
      const r = Math.ceil(n / c);
      const k = Math.min(1, w / (c * pw), h / (r * ph));
      if (k > best.k) best = { k, c, r };
    }
    return best;
  }
  function arrange() {
    if (level < 0 || !picture.naturalWidth) return;
    const R = table.getBoundingClientRect();
    const W = R.width, H = R.height, gap = Math.max(8, Math.min(W, H) * 0.025);
    const wide = W / H > 1.05;
    const n = pieces.length;
    let best = null;
    for (let f = 0.42; f <= 0.8; f += 0.02) {
      let bw, bh;
      if (wide) { bw = Math.min(W * f, (H - 2 * gap) * ASPECT); bh = bw / ASPECT; }
      else { bh = Math.min(H * f, (W - 2 * gap) / ASPECT); bw = bh * ASPECT; }
      const cw = bw / cols, ch = bh / rows, m = Math.max(cw, ch) * KNOB_REACH;
      const pw = cw + 2 * m, ph = ch + 2 * m;
      const tray = wide ? { x: gap, y: gap, w: W - bw - 3 * gap, h: H - 2 * gap } : { x: gap, y: bh + 2 * gap, w: W - 2 * gap, h: H - bh - 3 * gap };
      if (tray.w < 40 || tray.h < 40) continue;
      /* the lid takes a corner of the tray, as a box lies on a table */
      const lidW = Math.min(wide ? tray.w * 0.42 : tray.w * 0.26, 190), lidH = lidW / ASPECT;
      const g = fit(tray.w, tray.h - (wide ? lidH + gap : 0), n + (wide ? 0 : Math.ceil((lidW + gap) / pw) * 1), pw, ph);
      /* the board as large as it can be while a loose piece stays big enough
         to see and take: the smaller of the two sizes counts, the tray's a
         little less */
      const score = Math.min(Math.min(cw, ch), Math.min(cw, ch) * g.k * 1.5);
      if (!best || score > best.score) best = { score, bw, bh, cw, ch, m, pw, ph, tray, g, lidW, lidH };
    }
    if (!best) return;
    const { bw, bh, cw, ch, m, pw, ph, tray, lidW, lidH } = best;
    const bx = wide ? W - gap - bw : (W - bw) / 2, by = wide ? (H - bh) / 2 : gap;
    layout = { W, H, bx, by, bw, bh, cw, ch, m, pw, ph };
    Object.assign(board.style, { left: `${bx}px`, top: `${by}px`, width: `${bw}px`, height: `${bh}px` });
    /* the praise stands over the tray, so the finished picture stays in sight */
    Object.assign($('end').style, { left: `${tray.x}px`, top: `${tray.y}px`, width: `${tray.w}px`, height: `${tray.h}px` });
    Object.assign(lid.style, { left: `${tray.x + (wide ? (tray.w - lidW) / 2 : tray.w - lidW)}px`, top: `${tray.y}px`, width: `${lidW}px`, height: `${lidH}px` });
    /* the slots for loose pieces, below the lid (wide) or after it (tall) */
    const area = wide ? { x: tray.x, y: tray.y + lidH + gap, w: tray.w, h: tray.h - lidH - gap } : tray;
    const skip = wide ? 0 : Math.ceil((lidW + gap) / pw);
    const g = fit(area.w, area.h, n + skip, pw, ph);
    const k = g.k, sw = area.w / g.c, sh = area.h / g.r;
    layout.k = k;
    layout.slots = [];
    for (let s = 0; s < n + skip; s++) {
      const c = s % g.c, r = Math.floor(s / g.c);
      if (!wide && r === 0 && c < skip) continue;
      /* reading from the right, as everything on the site */
      const cx = area.x + area.w - (c + 0.5) * sw, cy = area.y + (r + 0.5) * sh;
      layout.slots.push([cx, cy]);
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const p of pieces) {
      draw(p, dpr);
      if (p.placed) put(p, targetOf(p), 1, false);
      else put(p, slotOf(p), k, false);
    }
    order();
  }
  const targetOf = (p) => [layout.bx + p.i * layout.cw - layout.m, layout.by + p.j * layout.ch - layout.m];
  const slotOf = (p) => { const [cx, cy] = layout.slots[p.slot]; return [cx - (layout.pw * layout.k) / 2, cy - (layout.ph * layout.k) / 2]; };

  /* the piece's outline, in its own canvas */
  function outline(p) {
    const { cw, ch, m } = layout;
    const path = new Path2D();
    const A = [m, m], B = [m + cw, m], C = [m + cw, m + ch], D = [m, m + ch];
    edge(path, A, B, [0, -1], p.edges.top, true);
    edge(path, B, C, [1, 0], p.edges.right);
    edge(path, C, D, [0, 1], p.edges.bottom);
    edge(path, D, A, [-1, 0], p.edges.left);
    path.closePath();
    return path;
  }
  function draw(p, dpr) {
    const { pw, ph, bw, bh, cw, ch, m } = layout;
    p.path = outline(p);
    p.el.width = Math.round(pw * dpr);
    p.el.height = Math.round(ph * dpr);
    p.el.style.width = `${pw}px`;
    p.el.style.height = `${ph}px`;
    const c = p.el.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.save();
    c.clip(p.path);
    const sx = picture.naturalWidth / bw, sy = picture.naturalHeight / bh;
    const x0 = p.i * cw - m, y0 = p.j * ch - m;
    c.drawImage(picture, x0 * sx, y0 * sy, pw * sx, ph * sy, 0, 0, pw, ph);
    c.restore();
    /* a fine bevel: light on the top left, dark on the bottom right */
    c.save();
    c.clip(p.path);
    c.lineWidth = 2.2;
    c.translate(-0.8, -0.8); c.strokeStyle = 'rgba(0,0,0,.28)'; c.stroke(p.path);
    c.translate(1.6, 1.6); c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(p.path);
    c.restore();
    c.lineWidth = 1; c.strokeStyle = 'rgba(60,40,20,.35)'; c.stroke(p.path);
  }
  function put(p, [x, y], s, glide) {
    p.x = x; p.y = y; p.s = s;
    p.el.classList.toggle('pz-glide', !!glide);
    p.el.classList.toggle('pz-placed', p.placed);
    p.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }
  /* placed pieces under the loose ones; the one in the hand over all */
  let stack = [];
  function order() {
    stack = pieces.filter((p) => !p.placed).sort((a, b) => (a.z || 0) - (b.z || 0));
    pieces.forEach((p) => { p.el.style.zIndex = p.placed ? 1 : 10 + stack.indexOf(p); });
  }

  /* ---------- the hand ---------- */
  let hand = null, zTop = 1;
  const local = (e) => { const R = table.getBoundingClientRect(); return [e.clientX - R.left, e.clientY - R.top]; };
  const probe = document.createElement('canvas').getContext('2d');
  function pieceAt(x, y) {
    for (let k = stack.length - 1; k >= 0; k--) {
      const p = stack[k];
      const lx = (x - p.x) / p.s, ly = (y - p.y) / p.s;
      if (lx < 0 || ly < 0 || lx > layout.pw || ly > layout.ph) continue;
      /* inside the piece itself, or near its edge on a small piece */
      if (probe.isPointInPath(p.path, lx, ly)) return p;
      const pad = 10 / p.s;
      if (lx > layout.m - pad && ly > layout.m - pad && lx < layout.m + layout.cw + pad && ly < layout.m + layout.ch + pad) return p;
    }
    return null;
  }
  table.addEventListener('pointerdown', (e) => {
    if (finished || hand || !layout) return;
    const [x, y] = local(e);
    const p = pieceAt(x, y);
    if (!p) return;
    e.preventDefault();
    try { table.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that cannot be held */ }
    const touch = e.pointerType !== 'mouse';
    /* the grip: where the finger is on the piece, at its full size; on glass
       the piece rides a little above the finger, so the finger does not hide it */
    const gx = (x - p.x) / p.s, gy = (y - p.y) / p.s;
    hand = { p, id: e.pointerId, gx, gy: gy + (touch ? Math.min(layout.ph * 0.45, 46) : 0) };
    p.z = ++zTop;
    order();
    p.el.style.zIndex = 999;
    p.el.classList.add('pz-held');
    put(p, [x - hand.gx, y - hand.gy], 1, true);
  });
  table.addEventListener('pointermove', (e) => {
    if (!hand || e.pointerId !== hand.id) return;
    const [x, y] = local(e);
    put(hand.p, [x - hand.gx, y - hand.gy], 1, false);
    hand.p.el.style.zIndex = 999;
  });
  const drop = (e) => {
    if (!hand || e.pointerId !== hand.id) return;
    const p = hand.p;
    hand = null;
    p.el.classList.remove('pz-held');
    const [tx, ty] = targetOf(p);
    const near = Math.hypot(p.x - tx, p.y - ty) < Math.min(layout.cw, layout.ch) * 0.34;
    if (near) {
      p.placed = true;
      put(p, [tx, ty], 1, true);
      order();
      if (typeof sound !== 'undefined') sound.tick();
      saved.at[level] = pieces.filter((q) => q.placed).map((q) => q.k);
      save();
      if (pieces.every((q) => q.placed)) setTimeout(complete, 350);
    } else {
      put(p, slotOf(p), layout.k, true);
      order();
    }
  };
  table.addEventListener('pointerup', drop);
  table.addEventListener('pointercancel', drop);

  /* the lid: held, the whole picture large over the table; let go, it is gone */
  const showPeek = (on) => root.classList.toggle('pz-peeking', on);
  lid.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); showPeek(true); try { lid.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that cannot be held */ } });
  for (const ev of ['pointerup', 'pointercancel']) lid.addEventListener(ev, () => showPeek(false));
  lid.addEventListener('contextmenu', (e) => e.preventDefault());

  function complete() {
    finished = true;
    root.classList.add('pz-done');
    if (!saved.done.includes(level)) saved.done.push(level);
    delete saved.at[level];
    save();
    if (typeof sound !== 'undefined') {
      sound.chime();
      setTimeout(() => sound.play(level === LEVELS.length - 1 ? 'mashaallah' : 'well-done'), 600);
    }
    $('praise-text').textContent = level === LEVELS.length - 1 ? 'مَا شَاءَ اللَّهُ' : 'أحسنت';
    setTimeout(() => {
      $('end').hidden = false;
      $('to-next').hidden = level + 1 >= LEVELS.length;
    }, 1400);
  }
  $('to-list').addEventListener('click', showList);
  $('to-next').addEventListener('click', () => begin(level + 1));

  let resizing = 0;
  addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(arrange); });

  const asked = Number(params.get('p')) - 1;
  if (asked >= 0 && asked < LEVELS.length && open(asked)) begin(asked); else showList();

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.puzzleGame = {
      begin, list: showList, layout: () => layout, pieces: () => pieces.map((p) => ({ k: p.k, placed: p.placed, x: p.x, y: p.y, s: p.s })),
      /* put pieces in their places by hand (all but n of them) */
      solve(leave = 0) { const loose = pieces.filter((p) => !p.placed); loose.slice(0, Math.max(0, loose.length - leave)).forEach((p) => { p.placed = true; put(p, targetOf(p), 1, false); }); order(); saved.at[level] = pieces.filter((q) => q.placed).map((q) => q.k); save(); if (pieces.every((q) => q.placed)) complete(); },
      target: (k) => targetOf(pieces[k]), slot: (k) => slotOf(pieces[k]),
    };
  }
})();
