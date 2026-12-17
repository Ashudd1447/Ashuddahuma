/* رَكِّبِ الصُّورَةَ (puzzle.html), on the door فَكِّرْ: jigsaw puzzles. The first
   eleven (4 to 48 pieces) went live on 2026-12-13; his son loved them, and on
   2026-12-16 the father asked for 22 more (three each of 4, 6, 9 and 12 pieces,
   five each of 16 and 20), hints on the 9, 12 and 16 piece ones (corners
   first, then the edge, and how pieces fit whatever the picture: "He still
   doesn't grasp the concept that two 'male' ends can't fit each other"), and
   leave to add plain puzzles that are solved by shape alone. So 36: the 33
   pictures in order of size, and three lessons, plain wooden pieces before
   the 9, 12 and 16 piece pictures, each opening with a short showing:
   1. the shapes: a bump (نُتُوء), a gap (فَجْوَة), a straight side; every
      piece put into its own outline printed on the board;
   2. the corners (two straight sides) and the edge (one straight side);
   3. a bump never goes into a bump; a bump goes into a gap.
   Finished, a lesson's plain board turns into a picture.

   The hints of a 9, 12 or 16 piece picture (and of the lessons): the line at
   the top says what to do now («اِبْدَأْ بِالزَّوَايَا», then the edge, then the
   middle); the pieces it means show their straight sides in gold, and the
   board shows where they go. And from 9 pieces on, a piece put down where it
   cannot fit shows why, as real pieces would: it goes into the place, the
   clash shows in red (two bumps pushing, two gaps leaving a hole, a straight
   side where a bump belongs), it knocks, and it goes back; the first time a
   kind of clash happens in a puzzle, its rule is said.

   Each puzzle opens when the one before is done; whatever comes before the
   furthest done stays open, and a lesson not yet done breathes first. The
   pieces placed are kept, so he carries on. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const root = $('puzzle'), lineEl = $('line'), table = $('table');
  const params = new URLSearchParams(location.search);
  const ALL = params.has('all');
  const KEY = 'puzzle';
  const ASPECT = 4 / 3;
  const digits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasSound = typeof sound !== 'undefined';

  /* ---------- the puzzles ---------- */
  const GRID = { 4: [2, 2], 6: [3, 2], 9: [3, 3], 12: [4, 3], 16: [4, 4], 20: [5, 4], 24: [6, 4], 30: [6, 5], 35: [7, 5], 42: [7, 6], 48: [8, 6] };
  const P = (id, n) => ({ id, n, grid: GRID[n] });
  const LESSON = (id, n, lesson, reveal, wood) => ({ id, n, grid: GRID[n], lesson, reveal, wood });
  const LEVELS = [
    P('p1', 4), P('p12', 4), P('p13', 4), P('p14', 4),
    P('p2', 6), P('p15', 6), P('p16', 6), P('p17', 6),
    LESSON('t1', 9, 1, 'l1', '#E8CFA0'),
    P('p3', 9), P('p18', 9), P('p19', 9), P('p20', 9),
    LESSON('t2', 12, 2, 'l2', '#CFE0EC'),
    P('p4', 12), P('p21', 12), P('p22', 12), P('p23', 12),
    LESSON('t3', 16, 3, 'l3', '#D5E6C8'),
    P('p5', 16), P('p24', 16), P('p25', 16), P('p26', 16), P('p27', 16), P('p28', 16),
    P('p6', 20), P('p29', 20), P('p30', 20), P('p31', 20), P('p32', 20), P('p33', 20),
    P('p7', 24), P('p8', 30), P('p9', 35), P('p10', 42), P('p11', 48),
  ];
  const guided = (L) => !!L.lesson || [9, 12, 16].includes(L.n);
  const showsClash = (L) => !!L.lesson || L.n >= 9;
  /* the first eleven keep the pieces they had (their seeds were their places) */
  const seedOf = (L) => (L.lesson ? 7919 * L.lesson + 13 : 1009 * Number(L.id.slice(1)));

  /* What is said, each line shown at the top as it is said (Claude's drafts) */
  const SAY = {
    line: ['puzzle-line', 'رَكِّبِ الصُّورَةَ'],
    corners: ['puzzle-corners', 'اِبْدَأْ بِالزَّوَايَا'],
    edges: ['puzzle-edges', 'ضَعْ قِطَعَ الْحَافَّةِ'],
    middle: ['puzzle-middle', 'أَكْمِلِ الْوَسَطَ'],
    bump: ['puzzle-bump', 'لَا يَدْخُلُ نُتُوءٌ فِي نُتُوءٍ'],
    fit: ['puzzle-fit', 'النُّتُوءُ يَدْخُلُ فِي الْفَجْوَةِ'],
    flat: ['puzzle-flat', 'الْجَانِبُ الْمُسْتَقِيمُ عَلَى الْحَافَّةِ'],
    knob: ['puzzle-knob', 'هَذَا نُتُوءٌ'],
    gap: ['puzzle-gap', 'وَهَذِهِ فَجْوَةٌ'],
    straight: ['puzzle-straight', 'وَهَذَا جَانِبٌ مُسْتَقِيمٌ'],
    shape: ['puzzle-shape', 'ضَعْ كُلَّ قِطْعَةٍ فِي شَكْلِهَا'],
    cornerTwo: ['puzzle-corner-two', 'الزَّاوِيَةُ لَهَا جَانِبَانِ مُسْتَقِيمَانِ'],
    edgeOne: ['puzzle-edge-one', 'قِطْعَةُ الْحَافَّةِ لَهَا جَانِبٌ مُسْتَقِيمٌ وَاحِدٌ'],
  };
  if (hasSound) sound.uses([...Object.values(SAY).map((s) => s[0]), 'well-done', 'mashaallah']);
  let lineKey = 'line';
  const setLine = (key) => {
    lineKey = key;
    const [clip, text] = SAY[key];
    if (hasSound) sound.caption(lineEl, text, clip); else lineEl.textContent = text;
  };
  const say = (key) => { setLine(key); return hasSound ? sound.say(SAY[key][0]) : Promise.resolve(); };
  /* said and given time to be read when not recorded yet */
  const speak = (key, least = 2400) => Promise.all([say(key), sleep(least)]);
  setLine('line');
  lineEl.addEventListener('click', () => { if (hasSound) sound.say(SAY[lineKey][0]); });

  /* ---------- what is kept ---------- */
  const load = () => {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* a new start */ }
    if (s && s.v === 2) return s;
    /* the first version counted the eleven by their places, which were p1 to p11 */
    if (s && s.v === 1) return { v: 2, done: (s.done || []).map((n) => `p${n + 1}`), at: Object.fromEntries(Object.entries(s.at || {}).map(([n, k]) => [`p${Number(n) + 1}`, k])) };
    return { v: 2, done: [], at: {} };
  };
  let saved = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private mode */ } };
  const isDone = (i) => saved.done.includes(LEVELS[i].id);
  const reach = () => LEVELS.reduce((r, L, i) => (saved.done.includes(L.id) ? i : r), -1);
  const open = (i) => ALL || i <= reach() + 1 || isDone(i);
  /* what breathes on the list: a lesson he passed by, or the next puzzle */
  const nextUp = () => {
    const r = reach();
    const lesson = LEVELS.findIndex((L, i) => i < r && L.lesson && !isDone(i));
    if (lesson >= 0) return lesson;
    return r + 1 < LEVELS.length ? r + 1 : -1;
  };

  /* ---------- shapes ---------- */
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  /* one edge with a knob, along u from 0 to 1, out along v by the knob's sign */
  const KNOB = [[0.37, 0], [0.40, 0, 0.42, 0.06, 0.385, 0.11], [0.33, 0.19, 0.42, 0.27, 0.5, 0.27], [0.58, 0.27, 0.67, 0.19, 0.615, 0.11], [0.58, 0.06, 0.60, 0, 0.63, 0], [1, 0]];
  const KNOB_REACH = 0.28;
  const SIDES = ['top', 'right', 'bottom', 'left'];
  const STEP = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };
  const OPP = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  /* a side of the cell x0, y0, w, h: its two ends (clockwise) and its outward normal */
  function sideOf(x0, y0, w, h, s) {
    if (s === 'top') return [[x0, y0], [x0 + w, y0], [0, -1]];
    if (s === 'right') return [[x0 + w, y0], [x0 + w, y0 + h], [1, 0]];
    if (s === 'bottom') return [[x0 + w, y0 + h], [x0, y0 + h], [0, 1]];
    return [[x0, y0 + h], [x0, y0], [-1, 0]];
  }
  /* the segments of an edge: lines and curves, for a canvas or an svg alike */
  function edgeSegs(A, B, n, sign, out) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const at = (u, v) => [A[0] + (B[0] - A[0]) * u + n[0] * v * L * sign, A[1] + (B[1] - A[1]) * u + n[1] * v * L * sign];
    if (!sign) { out.push(['L', ...B]); return; }
    out.push(['L', ...at(...KNOB[0])]);
    for (const c of KNOB.slice(1, 5)) out.push(['C', ...at(c[0], c[1]), ...at(c[2], c[3]), ...at(c[4], c[5])]);
    out.push(['L', ...B]);
  }
  function cellSegs(x0, y0, w, h, e) {
    const out = [['M', x0, y0]];
    for (const s of SIDES) { const [A, B, n] = sideOf(x0, y0, w, h, s); edgeSegs(A, B, n, e[s], out); }
    out.push(['Z']);
    return out;
  }
  /* the knob or the gap of one side alone, as a closed shape: the region
     between the side's straight line and its curve, out (sign 1) or in (-1) */
  function knobSegs(x0, y0, w, h, s, sign) {
    const [A, B, n] = sideOf(x0, y0, w, h, s);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const at = (u, v) => [A[0] + (B[0] - A[0]) * u + n[0] * v * L * sign, A[1] + (B[1] - A[1]) * u + n[1] * v * L * sign];
    const out = [['M', ...at(...KNOB[0])]];
    for (const c of KNOB.slice(1, 5)) out.push(['C', ...at(c[0], c[1]), ...at(c[2], c[3]), ...at(c[4], c[5])]);
    out.push(['Z']);
    return out;
  }
  const toPath2D = (segs) => {
    const p = new Path2D();
    for (const [k, ...a] of segs) { if (k === 'M') p.moveTo(...a); else if (k === 'L') p.lineTo(...a); else if (k === 'C') p.bezierCurveTo(...a); else p.closePath(); }
    return p;
  };
  const toD = (segs) => segs.map(([k, ...a]) => k + a.map((v) => v.toFixed(1)).join(' ')).join('');
  const flats = (e) => SIDES.filter((s) => e[s] === 0).length;
  const sameShape = (a, b) => SIDES.every((s) => a[s] === b[s]);

  /* ---------- the list ---------- */
  const pieceIcon = 'M4 4h5a2.5 2.5 0 1 1 5 0h5v5a2.5 2.5 0 1 0 0 5v6h-6a2.5 2.5 0 1 0-5 0H4v-6a2.5 2.5 0 1 1 0-5z';
  const bigPiece = 'M120 70h50a30 30 0 1 1 60 0h50v60a30 30 0 1 0 0 60v50h-60a30 30 0 1 0-60 0h-40v-50a30 30 0 1 1 0-60z';
  /* a lesson's card: four plain wooden pieces, one lifted to show its bump */
  function lessonArt(L) {
    const w = 110, h = 90, x0 = 95, y0 = 60;
    const e = [
      { top: 0, right: 1, bottom: -1, left: 0 }, { top: 0, right: 0, bottom: 1, left: -1 },
      { top: 1, right: -1, bottom: 0, left: 0 }, { top: -1, right: 0, bottom: 0, left: 1 },
    ];
    const at = [[0, 0], [1, 0], [0, 1], [1, 1]];
    let svg = `<svg class="art" viewBox="0 0 400 300" aria-hidden="true"><rect width="400" height="300" fill="#FBF5EC"/>`;
    at.forEach(([i, j], k) => {
      const lift = k === 1 ? [26, -26] : [0, 0];
      const d = toD(cellSegs(x0 + i * w + lift[0], y0 + j * h + lift[1], w, h, e[k]));
      if (k === 1) svg += `<path d="${d}" fill="rgba(60,35,15,.18)" transform="translate(6 8)"/>`;
      svg += `<path d="${d}" fill="${L.wood}" stroke="#7A5A3A" stroke-width="3" stroke-linejoin="round"/>`;
      if (k === 1) svg += `<path d="${toD(knobSegs(x0 + w + lift[0], y0 + lift[1], w, h, 'bottom', 1))}" fill="#F59E2E" fill-opacity=".75"/>`;
    });
    return `${svg}</svg>`;
  }
  function showList() {
    root.dataset.view = 'list';
    stopDemo();
    exitTo('think.html');
    history.replaceState(null, '', 'puzzle.html' + (ALL ? '?all' : ''));
    setLine('line');
    const cards = $('cards');
    cards.textContent = '';
    const next = nextUp();
    LEVELS.forEach((L, i) => {
      const done = isDone(i);
      const card = document.createElement(open(i) ? 'button' : 'div');
      card.className = 'game-card sheet-card pz-card';
      const count = `<span class="pz-count"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pieceIcon}"/></svg>${digits(L.n)}</span>`;
      const star = done ? '<span class="sheet-star"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg></span>' : '';
      if (!open(i)) {
        card.classList.add('pz-locked');
        card.innerHTML = `<svg class="art" viewBox="0 0 400 300" aria-hidden="true"><rect width="400" height="300" fill="#F1E0F6"/><g fill="none" stroke="#D6B8E0" stroke-width="6" stroke-linejoin="round"><path d="${bigPiece}"/></g></svg>${count}`;
      } else {
        card.type = 'button';
        card.innerHTML = (L.lesson ? lessonArt(L) : `<img class="art" alt="" src="images/puzzle/${L.id}.webp">`) + count + star;
        if (L.lesson) card.classList.add('pz-lesson');
        card.addEventListener('click', () => begin(i));
      }
      if (i === next) card.classList.add('pz-next');
      cards.append(card);
    });
    const breathing = cards.querySelector('.pz-next');
    if (breathing) breathing.scrollIntoView({ block: 'center' });
  }
  function exitTo(href) { const x = $('exit'); if (x) x.href = href; }
  document.addEventListener('click', (e) => {
    const x = e.target.closest && e.target.closest('#exit');
    if (x && root.dataset.view === 'play') { e.preventDefault(); showList(); }
  }, true);

  /* ---------- a puzzle ---------- */
  let level = -1, cur = null, cols = 0, rows = 0, pieces = [], picture = null, layout = null, finished = false, busy = false;
  let edgesAt = null, phase = null, said = new Set();
  const board = $('board'), lid = $('lid'), peek = $('peek'), marks = $('marks'), boardMarks = $('board-marks');

  function begin(n) {
    stopDemo();
    level = n;
    cur = LEVELS[n];
    [cols, rows] = cur.grid;
    finished = false;
    busy = false;
    phase = null;
    said = new Set();
    root.dataset.view = 'play';
    root.classList.remove('pz-done');
    root.classList.toggle('pz-is-lesson', !!cur.lesson);
    exitTo('puzzle.html');
    history.replaceState(null, '', `puzzle.html?p=${cur.id}${ALL ? '&all' : ''}`);
    $('end').hidden = true;
    marks.innerHTML = '';
    /* the edges: each inner edge a knob one way or the other */
    const rand = rng(seedOf(cur));
    const H = [], V = [];
    for (let j = 0; j <= rows; j++) { H[j] = []; for (let i = 0; i < cols; i++) H[j][i] = j === 0 || j === rows ? 0 : rand() < 0.5 ? 1 : -1; }
    for (let i = 0; i <= cols; i++) { V[i] = []; for (let j = 0; j < rows; j++) V[i][j] = i === 0 || i === cols ? 0 : rand() < 0.5 ? 1 : -1; }
    edgesAt = (i, j) => ({ top: -H[j][i], right: V[i + 1][j], bottom: H[j + 1][i], left: -V[i][j] });
    /* where each piece lies on the table: shuffled, the same each time */
    const order = [...Array(cols * rows).keys()];
    for (let k = order.length - 1; k > 0; k--) { const m = Math.floor(rand() * (k + 1)); [order[k], order[m]] = [order[m], order[k]]; }
    const placed = new Set(saved.at[cur.id] || []);
    for (const p of pieces) p.el.remove();
    pieces = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const el = document.createElement('canvas');
      el.className = 'pz-piece';
      table.append(el);
      pieces.push({ k, i, j, el, slot: order.indexOf(k), placed: placed.has(k), edges: edgesAt(i, j), grain: rand() * 1e6, x: 0, y: 0, s: 1 });
    }
    const pic = `images/puzzle/${cur.lesson ? cur.reveal : cur.id}.webp`;
    lid.hidden = !!cur.lesson;
    lid.src = pic;
    $('whole').src = pic;
    peek.src = pic;
    picture = new Image();
    let started = false;
    const go = () => { if (started) return; started = true; arrange(); afterArrange(); };
    picture.onload = go;
    picture.src = pic;
    if (picture.complete) go();
  }
  /* once laid out: the lesson's showing, or the hint of where to start */
  function afterArrange() {
    if (cur.lesson && !pieces.some((p) => p.placed)) { runDemo(cur.lesson); return; }
    if (guided(cur)) guide(true); else if (hasSound) say('line');
  }

  /* ---------- the table's layout ---------- */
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
    const withLid = !cur.lesson;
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
      const lidW = withLid ? Math.min(wide ? tray.w * 0.42 : tray.w * 0.26, 190) : 0, lidH = lidW / ASPECT;
      const g = fit(tray.w, tray.h - (wide && withLid ? lidH + gap : 0), n + (!wide && withLid ? Math.ceil((lidW + gap) / pw) : 0), pw, ph);
      /* the board as large as it can be while a loose piece stays big enough
         to see and take: the smaller of the two sizes counts, the tray's a
         little less */
      const score = Math.min(Math.min(cw, ch), Math.min(cw, ch) * g.k * 1.5);
      if (!best || score > best.score) best = { score, bw, bh, cw, ch, m, pw, ph, tray, lidW, lidH };
    }
    if (!best) return;
    const { bw, bh, cw, ch, m, pw, ph, tray, lidW, lidH } = best;
    const bx = wide ? W - gap - bw : (W - bw) / 2, by = wide ? (H - bh) / 2 : gap;
    layout = { W, H, bx, by, bw, bh, cw, ch, m, pw, ph, tray, wide };
    Object.assign(board.style, { left: `${bx}px`, top: `${by}px`, width: `${bw}px`, height: `${bh}px` });
    boardMarks.setAttribute('viewBox', `0 0 ${bw} ${bh}`);
    /* the praise stands over the tray, so the finished picture stays in sight */
    Object.assign($('end').style, { left: `${tray.x}px`, top: `${tray.y}px`, width: `${tray.w}px`, height: `${tray.h}px` });
    Object.assign(lid.style, { left: `${tray.x + (wide ? (tray.w - lidW) / 2 : tray.w - lidW)}px`, top: `${tray.y}px`, width: `${lidW}px`, height: `${lidH}px` });
    marks.setAttribute('viewBox', `0 0 ${W} ${H}`);
    /* the slots for loose pieces: a grid over the tray, reading from the
       right as everything on the site, leaving out any slot under the lid
       (on a tall screen it lies in the tray's top corner) */
    const area = wide && withLid ? { x: tray.x, y: tray.y + lidH + gap, w: tray.w, h: tray.h - lidH - gap } : tray;
    const lidBox = !wide && withLid ? { x: tray.x + tray.w - lidW - gap / 2, y: tray.y - gap / 2, w: lidW + gap, h: lidH + gap } : null;
    const grid = (c, r, k) => {
      const sw = area.w / c, sh = area.h / r, out = [];
      for (let q = 0; q < r; q++) for (let col = 0; col < c; col++) {
        const cx = area.x + area.w - (col + 0.5) * sw, cy = area.y + (q + 0.5) * sh;
        const hw = (pw * k) / 2, hh = (ph * k) / 2;
        if (lidBox && cx + hw > lidBox.x && cx - hw < lidBox.x + lidBox.w && cy + hh > lidBox.y && cy - hh < lidBox.y + lidBox.h) continue;
        out.push([cx, cy]);
      }
      return out;
    };
    let pick = null;
    for (let c = 1; c <= n + 6; c++) for (let r = Math.max(1, Math.ceil(n / c)); r <= Math.ceil(n / c) + 3; r++) {
      const k = Math.min(1, area.w / (c * pw), area.h / (r * ph));
      if (pick && k <= pick.k) continue;
      const slots = grid(c, r, k);
      if (slots.length >= n) pick = { k, slots };
    }
    layout.k = pick.k;
    layout.slots = pick.slots.slice(0, n);
    for (const p of pieces) {
      draw(p);
      if (p.placed) put(p, targetOf(p), 1, false);
      else put(p, slotOf(p), layout.k, false);
    }
    order();
    drawBoardMarks();
  }
  const cellXY = (i, j) => [layout.bx + i * layout.cw - layout.m, layout.by + j * layout.ch - layout.m];
  const targetOf = (p) => cellXY(p.i, p.j);
  const slotOf = (p) => { const [cx, cy] = layout.slots[p.slot]; return [cx - (layout.pw * layout.k) / 2, cy - (layout.ph * layout.k) / 2]; };

  /* ---------- drawing a piece ---------- */
  const GOLD = '#E9A42F';
  function draw(p) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const { pw, ph, bw, bh, cw, ch, m } = layout;
    p.path = toPath2D(cellSegs(m, m, cw, ch, p.edges));
    p.el.width = Math.round(pw * dpr);
    p.el.height = Math.round(ph * dpr);
    p.el.style.width = `${pw}px`;
    p.el.style.height = `${ph}px`;
    const c = p.el.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, pw, ph);
    c.save();
    c.clip(p.path);
    if (cur.lesson) {
      /* plain wood: its own grain, so no piece tells where it goes but by its shape */
      c.fillStyle = cur.wood;
      c.fillRect(0, 0, pw, ph);
      const g = rng(Math.floor(p.grain) + 1);
      c.strokeStyle = 'rgba(110,75,40,.12)';
      c.lineWidth = 1.2;
      for (let s = 0; s < 7; s++) {
        const y = g() * ph, a = (g() - 0.5) * ph * 0.2;
        c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(pw * 0.3, y + a, pw * 0.7, y - a, pw, y + a * 0.5); c.stroke();
      }
    } else {
      const sx = picture.naturalWidth / bw, sy = picture.naturalHeight / bh;
      c.drawImage(picture, (p.i * cw - m) * sx, (p.j * ch - m) * sy, pw * sx, ph * sy, 0, 0, pw, ph);
    }
    c.restore();
    /* a fine bevel: light on the top left, dark on the bottom right */
    c.save();
    c.clip(p.path);
    c.lineWidth = 2.2;
    c.translate(-0.8, -0.8); c.strokeStyle = 'rgba(0,0,0,.28)'; c.stroke(p.path);
    c.translate(1.6, 1.6); c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(p.path);
    c.restore();
    /* the hint: its straight sides in gold */
    if (p.gold) {
      c.save();
      c.clip(p.path);
      c.strokeStyle = GOLD; c.lineWidth = Math.max(10, Math.min(cw, ch) * 0.13); c.lineCap = 'round';
      for (const s of SIDES) if (p.edges[s] === 0) {
        const [A, B] = sideOf(m, m, cw, ch, s);
        c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke();
      }
      c.restore();
    }
    c.lineWidth = 1; c.strokeStyle = cur.lesson ? 'rgba(90,60,30,.6)' : 'rgba(60,40,20,.35)'; c.stroke(p.path);
  }
  function put(p, [x, y], s, glide) {
    p.x = x; p.y = y; p.s = s;
    p.el.classList.toggle('pz-glide', glide === true);
    p.el.classList.toggle('pz-slow', glide === 'slow');
    p.el.classList.toggle('pz-placed', p.placed);
    p.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  }
  let stack = [];
  function order() {
    stack = pieces.filter((p) => !p.placed).sort((a, b) => (a.z || 0) - (b.z || 0));
    pieces.forEach((p) => { p.el.style.zIndex = p.placed ? 1 : 10 + stack.indexOf(p); });
  }

  /* ---------- the hints: corners, then the edge, then the middle ---------- */
  const PHASE = { 2: 'corners', 1: 'edges', 0: 'middle' };
  function guide(first) {
    if (!guided(cur) || finished) return;
    let now = null;
    for (const f of [2, 1, 0]) if (pieces.some((p) => !p.placed && flats(p.edges) === f)) { now = f; break; }
    const changed = now !== phase;
    phase = now;
    for (const p of pieces) {
      const gold = !p.placed && now > 0 && flats(p.edges) === now;
      if (gold !== !!p.gold) { p.gold = gold; draw(p); }
    }
    drawBoardMarks();
    if (now !== null && (changed || first)) { if (hasSound) say(PHASE[now]); else setLine(PHASE[now]); }
  }
  /* on the board: where the pieces of this step go, and in a lesson every
     empty place's outline */
  function drawBoardMarks() {
    if (!layout) return;
    const { cw, ch } = layout;
    let svg = '';
    const occupied = new Set(pieces.filter((p) => p.placed).map((p) => `${p.i},${p.j}`));
    if (cur.lesson) {
      const style = cur.lesson === 1 ? 'stroke-width="2.4" stroke-opacity=".7"' : cur.lesson === 2 ? 'stroke-width="2" stroke-opacity=".55" stroke-dasharray="7 5"' : 'stroke-width="1.8" stroke-opacity=".38" stroke-dasharray="5 6"';
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        if (occupied.has(`${i},${j}`)) continue;
        svg += `<path d="${toD(cellSegs(i * cw, j * ch, cw, ch, edgesAt(i, j)))}" fill="none" stroke="#5A3E22" ${style} stroke-linejoin="round"/>`;
      }
    }
    if (guided(cur) && phase > 0 && !finished) {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        if (occupied.has(`${i},${j}`) || flats(edgesAt(i, j)) !== phase) continue;
        svg += `<rect x="${i * cw + 3}" y="${j * ch + 3}" width="${cw - 6}" height="${ch - 6}" rx="8" fill="${GOLD}" fill-opacity=".16" stroke="${GOLD}" stroke-width="2.5" stroke-dasharray="8 6"/>`;
      }
    }
    boardMarks.innerHTML = svg;
  }

  /* ---------- why a piece does not fit ---------- */
  const occupiedAt = (i, j) => pieces.some((q) => q.placed && q.i === i && q.j === j);
  /* the place under a piece let go, if it is near one */
  function placeUnder(p) {
    const i = Math.round((p.x + layout.m - layout.bx) / layout.cw), j = Math.round((p.y + layout.m - layout.by) / layout.ch);
    if (i < 0 || j < 0 || i >= cols || j >= rows) return null;
    const [tx, ty] = cellXY(i, j);
    if (Math.hypot(p.x - tx, p.y - ty) > Math.min(layout.cw, layout.ch) * 0.42) return null;
    return { i, j, tx, ty };
  }
  /* what clashes there that can be seen: the frame, a placed neighbor, or in a
     lesson the outline printed on the board */
  function clashes(p, at) {
    const need = edgesAt(at.i, at.j), out = [];
    for (const s of SIDES) {
      const pe = p.edges[s], ce = need[s];
      if (pe === ce) continue;
      const [di, dj] = STEP[s];
      const seen = ce === 0 || !!cur.lesson || occupiedAt(at.i + di, at.j + dj);
      if (!seen) continue;
      out.push({ s, pe, ce, kind: ce === 0 || pe === 0 ? 'flat' : pe === 1 ? 'bump' : 'gap' });
    }
    return out;
  }
  const RED = '#E0453A';
  /* the clash drawn where the piece stands: two bumps red, a hole of two gaps
     dashed, a straight side red */
  function clashMarks(at, list, x0, y0) {
    const { cw, ch } = layout;
    let svg = '';
    for (const c of list) {
      const mine = c.pe, theirs = -c.ce;
      if (mine === 1) svg += `<path d="${toD(knobSegs(x0, y0, cw, ch, c.s, 1))}" fill="${RED}" fill-opacity=".7" stroke="${RED}" stroke-width="2"/>`;
      if (mine === -1) svg += `<path d="${toD(knobSegs(x0, y0, cw, ch, c.s, -1))}" fill="#fff" fill-opacity=".75" stroke="${RED}" stroke-width="2.5" stroke-dasharray="5 4"/>`;
      /* what faces it: the neighbor's (or the outline's) bump comes in, its gap goes out */
      if (c.ce !== 0) {
        if (theirs === 1) svg += `<path d="${toD(knobSegs(x0, y0, cw, ch, c.s, -1))}" fill="${RED}" fill-opacity=".7" stroke="${RED}" stroke-width="2"/>`;
        else svg += `<path d="${toD(knobSegs(x0, y0, cw, ch, c.s, 1))}" fill="#fff" fill-opacity=".75" stroke="${RED}" stroke-width="2.5" stroke-dasharray="5 4"/>`;
      }
      if (mine === 0 || c.ce === 0) {
        const [A, B] = sideOf(x0, y0, cw, ch, c.s);
        svg += `<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}" stroke="${RED}" stroke-width="5" stroke-linecap="round" stroke-opacity=".85"/>`;
      }
    }
    return svg;
  }
  async function showClash(p, at, list, quiet) {
    busy = true;
    put(p, [at.tx, at.ty], 1, true);
    await sleep(230);
    const x0 = layout.bx + at.i * layout.cw, y0 = layout.by + at.j * layout.ch;
    marks.innerHTML = clashMarks(at, list, x0, y0);
    marks.classList.add('pz-show');
    if (hasSound) sound.knock();
    /* the bump: a short jolt against what it meets */
    for (const d of [5, -5, 3, 0]) { p.el.classList.add('pz-jolt'); put(p, [at.tx + d, at.ty], 1, false); p.el.classList.add('pz-jolt'); await sleep(70); }
    p.el.classList.remove('pz-jolt');
    /* the rule said: two bumps first (what he has not grasped yet), then a straight side, then two gaps */
    const kind = list.some((c) => c.kind === 'bump') ? 'bump' : list.some((c) => c.kind === 'flat') ? 'flat' : 'gap';
    const key = { bump: 'bump', gap: 'fit', flat: 'flat' }[kind];
    let saying = null;
    if (!quiet && !said.has(kind)) { said.add(kind); saying = say(key); }
    await sleep(900);
    marks.classList.remove('pz-show');
    put(p, slotOf(p), layout.k, true);
    order();
    busy = false;
    if (saying) { await Promise.all([saying, sleep(1600)]); if (lineKey === key && !finished) setLine(phase !== null && guided(cur) ? PHASE[phase] : 'line'); }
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
      if (probe.isPointInPath(p.path, lx, ly)) return p;
      const pad = 10 / p.s;
      if (lx > layout.m - pad && ly > layout.m - pad && lx < layout.m + layout.cw + pad && ly < layout.m + layout.ch + pad) return p;
    }
    return null;
  }
  table.addEventListener('pointerdown', (e) => {
    if (demo) { demo.skip = true; return; }
    if (finished || hand || busy || !layout) return;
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
  function place(p) {
    p.placed = true;
    put(p, targetOf(p), 1, true);
    order();
    if (hasSound) sound.tick();
    saved.at[cur.id] = pieces.filter((q) => q.placed).map((q) => q.k);
    save();
    if (p.gold) { p.gold = false; draw(p); }
    if (pieces.every((q) => q.placed)) { drawBoardMarks(); setTimeout(complete, 350); } else guide(false);
  }
  /* in a lesson two pieces of the same shape are the same piece: the one let
     go takes the place it fits, and the other takes its place */
  function swapHome(p, at) {
    const q = pieces.find((o) => !o.placed && o !== p && o.i === at.i && o.j === at.j);
    if (q) { [q.i, q.j, q.k, p.i, p.j, p.k] = [p.i, p.j, p.k, q.i, q.j, q.k]; }
    else { p.i = at.i; p.j = at.j; p.k = at.j * cols + at.i; }
  }
  const drop = (e) => {
    if (!hand || e.pointerId !== hand.id) return;
    const p = hand.p;
    hand = null;
    p.el.classList.remove('pz-held');
    const at = placeUnder(p);
    if (at && !occupiedAt(at.i, at.j)) {
      const mine = at.i === p.i && at.j === p.j;
      if (mine || (cur.lesson && sameShape(p.edges, edgesAt(at.i, at.j)))) {
        if (!mine) swapHome(p, at);
        place(p);
        return;
      }
      if (showsClash(cur)) {
        const list = clashes(p, at);
        if (list.length) { showClash(p, at, list); return; }
      }
    }
    put(p, slotOf(p), layout.k, true);
    order();
  };
  table.addEventListener('pointerup', drop);
  table.addEventListener('pointercancel', drop);

  /* the lid: held, the whole picture large over the whole screen; let go, it
     is gone. The overlay hangs from the page itself, so nothing clips it, and
     the picture's size is worked out here in pixels from the screen and the
     picture: it was a percentage of the overlay, which the Samsung tablet's
     browser did not resolve held sideways (the father, 2026-12-16), showing
     the picture at its own size, cut off. */
  const peekBox = document.querySelector('.pz-peek');
  document.body.append(peekBox);
  function fitPeek() {
    const vv = window.visualViewport;
    const W = vv ? vv.width : innerWidth, H = vv ? vv.height : innerHeight;
    const nw = peek.naturalWidth || 4, nh = peek.naturalHeight || 3;
    const k = Math.min(Math.min(W * 0.94, W - 24) / nw, Math.min(H * 0.92, H - 24) / nh);
    peek.style.width = `${Math.floor(nw * k)}px`;
    peek.style.height = `${Math.floor(nh * k)}px`;
  }
  const showPeek = (on) => {
    if (on) fitPeek();
    root.classList.toggle('pz-peeking', on);
    peekBox.classList.toggle('pz-peek-on', on);
  };
  peek.addEventListener('load', fitPeek);
  addEventListener('resize', fitPeek);
  if (window.visualViewport) visualViewport.addEventListener('resize', fitPeek);
  lid.addEventListener('pointerdown', (e) => {
    /* a loose piece drawn over the lid is taken, not the lid */
    if (layout && !finished) { const [x, y] = local(e); if (pieceAt(x, y)) return; }
    e.preventDefault(); e.stopPropagation(); showPeek(true); try { lid.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that cannot be held */ } });
  for (const ev of ['pointerup', 'pointercancel']) lid.addEventListener(ev, () => showPeek(false));
  lid.addEventListener('contextmenu', (e) => e.preventDefault());

  /* ---------- the lessons' showing ---------- */
  let demo = null;
  function stopDemo() { if (demo) demo.dead = true; demo = null; for (const p of pieces) p.el.classList.remove('pz-dim'); marks.innerHTML = ''; marks.classList.remove('pz-show'); root.classList.remove('pz-showing'); }
  /* a piece held up in the middle of the table, large, to be looked at */
  function lift(p) {
    const big = Math.min(2.2, (Math.min(layout.W, layout.H) * 0.5) / Math.max(layout.pw, layout.ph));
    p.z = ++zTop; p.el.style.zIndex = 999;
    put(p, [layout.W / 2 - (layout.pw * big) / 2, layout.H / 2 - (layout.ph * big) / 2], big, 'slow');
    return big;
  }
  /* the marks of a held-up piece: its bumps, its gaps or its straight sides */
  function featureMarks(p, what) {
    const s = p.s, x0 = p.x + layout.m * s, y0 = p.y + layout.m * s, w = layout.cw * s, h = layout.ch * s;
    let svg = '';
    for (const side of SIDES) {
      const e = p.edges[side];
      if (what === 'knob' && e === 1) svg += `<path d="${toD(knobSegs(x0, y0, w, h, side, 1))}" fill="#F59E2E" fill-opacity=".8" stroke="#C26A0A" stroke-width="2.5"/>`;
      if (what === 'gap' && e === -1) svg += `<path d="${toD(knobSegs(x0, y0, w, h, side, -1))}" fill="#3B8BD8" fill-opacity=".35" stroke="#1F5FA6" stroke-width="2.5" stroke-dasharray="6 4"/>`;
      if (what === 'flat' && e === 0) { const [A, B] = sideOf(x0, y0, w, h, side); svg += `<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}" stroke="${GOLD}" stroke-width="9" stroke-linecap="round"/>`; }
    }
    return svg;
  }
  async function runDemo(n) {
    const me = demo = { skip: false, dead: false };
    busy = true;
    root.classList.add('pz-showing');
    const alive = () => !me.dead;
    /* a pause that a tap cuts short */
    const wait = async (ms) => { const end = performance.now() + ms; while (alive() && !me.skip && performance.now() < end) await sleep(60); };
    const tell = async (key) => { if (!alive()) return; if (me.skip) { setLine(key); return; } setLine(key); const done = hasSound ? sound.say(SAY[key][0]) : Promise.resolve(); let over = false; done.then(() => { over = true; }); await wait(2300); while (alive() && !me.skip && !over) await sleep(60); await wait(400); };
    const show = (svg) => { marks.innerHTML = svg; marks.classList.toggle('pz-show', !!svg); };
    const settle = (p) => { p.placed = true; put(p, targetOf(p), 1, 'slow'); order(); if (hasSound) sound.tick(); };
    const others = (p) => pieces.forEach((q) => q.el.classList.toggle('pz-dim', !!p && q !== p && !q.placed));
    await wait(500);
    if (n === 1) {
      /* the shapes: one piece of the edge, with a bump, a gap and a straight side */
      const p = pieces.find((q) => flats(q.edges) === 1 && SIDES.some((s) => q.edges[s] === 1) && SIDES.some((s) => q.edges[s] === -1)) || pieces.find((q) => flats(q.edges) === 1);
      others(p); lift(p); await wait(800);
      show(featureMarks(p, 'knob')); await tell('knob');
      show(featureMarks(p, 'gap')); await tell('gap');
      show(featureMarks(p, 'flat')); await tell('straight');
      show(''); others(null);
      settle(p); await wait(700);
      await tell('shape');
    } else if (n === 2) {
      /* a corner and then its neighbor along the edge */
      const c = pieces.find((q) => flats(q.edges) === 2);
      others(c); lift(c); await wait(800);
      show(featureMarks(c, 'flat')); await tell('cornerTwo');
      show(''); settle(c); await wait(800);
      const side = SIDES.find((s) => c.edges[s] !== 0 && flats(edgesAt(c.i + STEP[s][0], c.j + STEP[s][1])) === 1);
      const e = pieces.find((q) => q.i === c.i + STEP[side][0] && q.j === c.j + STEP[side][1]);
      others(e); lift(e); await wait(800);
      show(featureMarks(e, 'flat')); await tell('edgeOne');
      show(''); others(null); settle(e); await wait(800);
    } else {
      /* a bump against a bump will not go; a bump into a gap will */
      let pick = null;
      for (const c of pieces.filter((q) => flats(q.edges) === 2)) {
        for (const s of SIDES) {
          if (c.edges[s] !== 1) continue;
          const ni = c.i + STEP[s][0], nj = c.j + STEP[s][1];
          const right = pieces.find((q) => q.i === ni && q.j === nj);
          const wrong = pieces.filter((q) => q !== right && q !== c && q.edges[OPP[s]] === 1).sort((a, b) => Math.abs(flats(a.edges) - flats(right.edges)) - Math.abs(flats(b.edges) - flats(right.edges)))[0];
          if (wrong) { pick = { c, s, right, wrong, ni, nj }; break; }
        }
        if (pick) break;
      }
      if (pick) {
        const { c, right, wrong, ni, nj } = pick;
        settle(c); await wait(900);
        const [tx, ty] = cellXY(ni, nj);
        wrong.z = ++zTop; wrong.el.style.zIndex = 999;
        put(wrong, [tx, ty], 1, 'slow'); await wait(800);
        const x0 = layout.bx + ni * layout.cw, y0 = layout.by + nj * layout.ch;
        show(clashMarks({ i: ni, j: nj }, clashes(wrong, { i: ni, j: nj }).filter((k) => k.kind === 'bump'), x0, y0));
        if (hasSound) sound.knock();
        for (const d of [5, -5, 3, 0]) { put(wrong, [tx + d, ty], 1, false); await sleep(70); }
        await tell('bump');
        show(''); put(wrong, slotOf(wrong), layout.k, 'slow'); order(); await wait(700);
        right.z = ++zTop; right.el.style.zIndex = 999;
        settle(right); await wait(400);
        await tell('fit');
      }
    }
    if (!alive()) return;
    show(''); others(null);
    root.classList.remove('pz-showing');
    demo = null;
    busy = false;
    saved.at[cur.id] = pieces.filter((q) => q.placed).map((q) => q.k);
    save();
    order();
    for (const p of pieces) if (!p.placed) put(p, slotOf(p), layout.k, true);
    guide(true);
  }

  function complete() {
    finished = true;
    phase = null;
    setLine('line');
    drawBoardMarks();
    root.classList.add('pz-done');
    if (!saved.done.includes(cur.id)) saved.done.push(cur.id);
    delete saved.at[cur.id];
    save();
    const last = level === LEVELS.length - 1;
    if (hasSound) {
      sound.chime();
      setTimeout(() => sound.play(last ? 'mashaallah' : 'well-done'), 600);
    }
    $('praise-text').textContent = last ? 'مَا شَاءَ اللَّهُ' : 'أحسنت';
    setTimeout(() => {
      $('end').hidden = false;
      $('to-next').hidden = level + 1 >= LEVELS.length;
    }, 1400);
  }
  $('to-list').addEventListener('click', showList);
  $('to-next').addEventListener('click', () => begin(level + 1));

  let resizing = 0;
  addEventListener('resize', () => { cancelAnimationFrame(resizing); resizing = requestAnimationFrame(() => { if (!demo) arrange(); }); });

  /* opened by its address: ?p=<id> (p12, t1) or ?p=<number> (its place, from 1) */
  const ask = params.get('p');
  let asked = ask ? LEVELS.findIndex((L) => L.id === ask) : -1;
  if (asked < 0 && ask && /^\d+$/.test(ask)) asked = Number(ask) - 1;
  if (asked >= 0 && asked < LEVELS.length && open(asked)) begin(asked); else showList();

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.puzzleGame = {
      levels: LEVELS, begin, list: showList, layout: () => layout, state: () => ({ level, id: cur && cur.id, phase, busy, demo: !!demo, finished, saved }),
      pieces: () => pieces.map((p) => ({ k: p.k, i: p.i, j: p.j, placed: p.placed, x: p.x, y: p.y, s: p.s, edges: p.edges, gold: !!p.gold })),
      /* put pieces in their places by hand (all but n of them) */
      solve(leave = 0) { const loose = pieces.filter((p) => !p.placed); loose.slice(0, Math.max(0, loose.length - leave)).forEach((p) => { p.placed = true; put(p, targetOf(p), 1, false); }); order(); saved.at[cur.id] = pieces.filter((q) => q.placed).map((q) => q.k); save(); if (pieces.every((q) => q.placed)) complete(); else guide(false); },
      target: (k) => targetOf(pieces.find((p) => p.k === k)), slot: (k) => slotOf(pieces.find((p) => p.k === k)), cell: cellXY,
      edgesAt: (i, j) => edgesAt(i, j), skip: () => { if (demo) demo.skip = true; },
    };
  }
})();
