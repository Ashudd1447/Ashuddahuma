/* A test, not part of the site: letters meet, shake hands and fuse into the
   joined word, each keeping its own color (the father's idea, 2026-12-05;
   the plan is docs/letter-shapes-plan.md).

   Nothing is drawn by hand. Every shape is the site's own font:
   - a word is drawn in Noto Naskh and its ink is shared out to its letters
     the way tools/derive-word-strokes.js does (the word's first letter is
     drawn, then its first two, ... each ending with an invisible joiner);
   - the letters already standing keep their places when one comes (the
     font's own text widths say where: a text that grows at its end keeps
     its right edge, one that grows at its start its left edge);
   - a letter before the handshake and the same letter after it are laid over
     each other. The ink both have stays. Each piece only the first has
     leaves: the longest, when it is long, is the tail that becomes the arm,
     the others draw back into the letter. Each piece only the second has
     comes (a tooth, a joining stroke) and grows out of the letter. A stroke
     that only shifts a little melts from one place to the other;
   - the tail's center line and thickness are read from the ink, so it can be
     straightened along the writing line, reach out as an arm, and then recoil
     to the joining stroke's length while the two letters come together;
   - a letter's dots travel as one group, from their place before to their
     place after and no further, while the letter takes its new shape.
   At rest the real glyphs are shown; only the moving parts are redrawn.

   window.shakeTest lets a script hold the clock (manual(), advance(ms)) and
   keeps, in jumps, how much each last moving frame differs from the real
   joined glyphs that replace it: a letter drawn in the wrong place shows
   there as a large number. */
'use strict';
(() => {
  const FONT = 'Noto Naskh Arabic';
  const ZWJ = '\u200d';
  /* letters that hold on to the letter after them (word-pieces.js) */
  const HOLDS_NEXT = new Set([...'بتثجحخسشصضطظعغفقكلمنهيئ']);
  const COLORS = ['#1c6dd0', '#e8590c', '#2f9e44', '#9c36b5', '#d6336c'];
  const PAPER = '#FEF9EF', RULE = '#E6D3B3', GOLD = '#C98A45';
  const MARK = /[ً-ْٰ]/;

  /* order: the letters' places in the word, in the order they come on */
  const SCENES = [
    { word: 'أسد', voweled: 'أَسَد', order: [1, 2, 0], clip: 'lion', pic: '/public/images/reading/lion.webp' },
    { word: 'سمك', voweled: 'سَمَك', order: [0, 1, 2], clip: 'w-samak', pic: '/public/images/path/w-samak.webp' },
    { word: 'جمل', voweled: 'جَمَل', order: [0, 1, 2], clip: 'w-jamal', pic: '/public/images/path/w-jamal.webp' },
    { word: 'قلم', voweled: 'قَلَم', order: [0, 1, 2], clip: 'w-qalam', pic: '/public/images/path/w-qalam.webp' },
    { word: 'بيت', voweled: 'بَيْت', order: [0, 1, 2], clip: 'house', pic: '/public/images/reading/house.webp' },
    { word: 'يد', voweled: 'يَد', order: [0, 1], clip: null, pic: null },
  ];

  const stage = document.getElementById('stage');
  const g = stage.getContext('2d');
  const card = document.getElementById('card'), pic = document.getElementById('pic');
  const query = new URLSearchParams(location.search);
  let CW = 0, CH = 0, run = 0, scene = SCENES[Number(query.get('s')) || 0], started = false, manual = null;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const back = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  function units(text) {
    const out = [];
    for (const ch of text) {
      if (MARK.test(ch)) { if (out.length) out[out.length - 1].marks += ch; }
      else out.push({ base: ch, marks: '' });
    }
    return out;
  }

  /* ---------- reading the font's ink ---------- */

  function analyser(px, n) {
    const W = Math.ceil(px * (n * 0.95 + 1.8)), H = Math.ceil(px * 2.5);
    const X = W - Math.round(px * 0.6), Y = Math.round(px * 1.45);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const cx = c.getContext('2d', { willReadFrequently: true });
    const alpha = (text) => {
      cx.clearRect(0, 0, W, H);
      cx.font = `700 ${px}px "${FONT}"`;
      cx.direction = 'rtl'; cx.textAlign = 'right'; cx.textBaseline = 'alphabetic';
      cx.fillStyle = '#000';
      cx.fillText(text, X, Y);
      const d = cx.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H);
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
      return a;
    };
    const width = (text) => {
      cx.font = `700 ${px}px "${FONT}"`;
      cx.direction = 'rtl'; cx.textAlign = 'right';
      return cx.measureText(text).width;
    };
    return { W, H, X, Y, px, alpha, width };
  }

  function components(bin, w, h) {
    const lab = new Int32Array(w * h).fill(-1), comps = [], stack = [];
    for (let i = 0; i < w * h; i++) {
      if (!bin[i] || lab[i] >= 0) continue;
      const c = { id: comps.length, area: 0, x0: w, x1: 0, y0: h, y1: 0, sx: 0, sy: 0 };
      lab[i] = c.id; stack.push(i);
      while (stack.length) {
        const j = stack.pop(), x = j % w, y = (j - x) / w;
        c.area++; c.sx += x; c.sy += y;
        if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const k = ny * w + nx;
          if (bin[k] && lab[k] < 0) { lab[k] = c.id; stack.push(k); }
        }
      }
      c.cx = c.sx / c.area; c.cy = c.sy / c.area;
      comps.push(c);
    }
    return { lab, comps };
  }

  /* One letter's ink, cut out of the drawing: its alpha, its pieces (the
     body, and the dots or hamza as small pieces), in a box of its own. */
  function letter(A, alpha, ch) {
    let bx0 = A.W, by0 = A.H, bx1 = -1, by1 = -1;
    for (let y = 0; y < A.H; y++) for (let x = 0; x < A.W; x++) if (alpha[y * A.W + x]) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
    const m = 10, x0 = Math.max(0, bx0 - m), y0 = Math.max(0, by0 - m);
    const w = Math.min(A.W - 1, bx1 + m) - x0 + 1, h = Math.min(A.H - 1, by1 + m) - y0 + 1;
    const a = new Uint8Array(w * h), bin = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = alpha[(y0 + y) * A.W + x0 + x];
      a[y * w + x] = v; bin[y * w + x] = v >= 128 ? 1 : 0;
    }
    const { lab, comps } = components(bin, w, h);
    const small = 0.022 * A.px * A.px, dim = 0.3 * A.px;
    for (const c of comps) { c.small = c.area < small && c.x1 - c.x0 < dim && c.y1 - c.y0 < dim; c.speck = c.area < 0.0012 * A.px * A.px; }
    if (comps.length && comps.every((c) => c.small)) comps.reduce((p, c) => (c.area > p.area ? c : p)).small = false;
    /* the soft edge of a piece belongs to that piece */
    const own = lab.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (own[i] >= 0 || !a[i]) continue;
      for (let dy = -1; dy <= 1 && own[i] < 0; dy++) for (let dx = -1; dx <= 1; dx++) {
        const l = lab[i + dy * w + dx];
        if (l >= 0) { own[i] = l; break; }
      }
    }
    const main = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) if (lab[i] >= 0 && !comps[lab[i]].small) main[i] = 1;
    return { ch, x0, y0, w, h, a, own, comps, main, dots: comps.filter((c) => c.small && !c.speck).sort((p, q) => q.cx - p.cx) };
  }

  /* A text drawn as one word, and each letter's share of its ink. */
  function split(A, us) {
    const text = (k, joiner) => us.slice(0, k + 1).map((u) => u.base + u.marks).join('') + (joiner ? ZWJ : '');
    const n = us.length, size = A.W * A.H;
    const full = A.alpha(text(n - 1, false));
    const owner = new Int8Array(size).fill(-1);
    for (let k = 0; k < n; k++) {
      const joins = k < n - 1 && HOLDS_NEXT.has(us[k].base) && us[k + 1].base !== 'ء';
      const m = k === n - 1 ? full : A.alpha(text(k, joins));
      for (let i = 0; i < size; i++) if (owner[i] < 0 && m[i] >= 128 && full[i] >= 128) owner[i] = k;
    }
    let frontier = [];
    for (let i = 0; i < size; i++) if (owner[i] >= 0) frontier.push(i);
    while (frontier.length) {
      const next = [];
      for (const i of frontier) {
        const x = i % A.W, o = owner[i];
        if (x > 0 && full[i - 1] && owner[i - 1] < 0) { owner[i - 1] = o; next.push(i - 1); }
        if (x < A.W - 1 && full[i + 1] && owner[i + 1] < 0) { owner[i + 1] = o; next.push(i + 1); }
        if (i >= A.W && full[i - A.W] && owner[i - A.W] < 0) { owner[i - A.W] = o; next.push(i - A.W); }
        if (i < size - A.W && full[i + A.W] && owner[i + A.W] < 0) { owner[i + A.W] = o; next.push(i + A.W); }
      }
      frontier = next;
    }
    const letters = us.map((u, k) => {
      const a = new Uint8Array(size);
      for (let i = 0; i < size; i++) if (owner[i] === k) a[i] = full[i];
      return letter(A, a, u.base);
    });
    return { letters, full };
  }

  function dilate(m, w, h, r) {
    let cur = m;
    for (let n = 0; n < r; n++) {
      const out = cur.slice();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (cur[i]) continue;
        if ((x > 0 && cur[i - 1]) || (x < w - 1 && cur[i + 1]) || (y > 0 && cur[i - w]) || (y < h - 1 && cur[i + w])) out[i] = 1;
      }
      cur = out;
    }
    return cur;
  }

  /* Zhang-Suen thinning: the ink's center line. */
  function thin(src, w, h) {
    const img = src.slice();
    let changed = true;
    while (changed) {
      changed = false;
      for (let pass = 0; pass < 2; pass++) {
        const del = [];
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (!img[i]) continue;
          const p2 = img[i - w], p3 = img[i - w + 1], p4 = img[i + 1], p5 = img[i + w + 1], p6 = img[i + w], p7 = img[i + w - 1], p8 = img[i - 1], p9 = img[i - w - 1];
          const b = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (b < 2 || b > 6) continue;
          const a = (!p2 && p3) + (!p3 && p4) + (!p4 && p5) + (!p5 && p6) + (!p6 && p7) + (!p7 && p8) + (!p8 && p9) + (!p9 && p2);
          if (a !== 1) continue;
          if (pass === 0 ? p2 * p4 * p6 !== 0 || p4 * p6 * p8 !== 0 : p2 * p4 * p8 !== 0 || p2 * p6 * p8 !== 0) continue;
          del.push(i);
        }
        for (const i of del) img[i] = 0;
        if (del.length) changed = true;
      }
    }
    return img;
  }

  /* How far each ink pixel is from the paper (exact, Felzenszwalb). */
  function edt(m, w, h) {
    const BIG = 1e12, INF = 1e20, n = Math.max(w, h);
    const f = new Float64Array(n), d = new Float64Array(n), z = new Float64Array(n + 1), v = new Int32Array(n);
    const line = (len) => {
      let k = 0;
      v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < len; q++) {
        let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
        while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
    };
    const mid = new Float64Array(w * h), out = new Float32Array(w * h);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) f[y] = m[y * w + x] ? BIG : 0;
      line(h);
      for (let y = 0; y < h; y++) mid[y * w + x] = d[y];
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) f[x] = mid[y * w + x];
      line(w);
      for (let x = 0; x < w; x++) out[y * w + x] = Math.sqrt(d[x]);
    }
    return out;
  }

  /* Where the second shape lies best over the first: S at x is D at x - dx. */
  function alignDx(S, D) {
    const pts = [];
    for (let y = 0; y < S.h; y += 2) for (let x = 0; x < S.w; x += 2) if (S.main[y * S.w + x]) pts.push(S.x0 + x, S.y0 + y);
    let best = -1, bestDx = 0;
    for (let dx = S.x0 - (D.x0 + D.w); dx <= S.x0 + S.w - D.x0; dx++) {
      let c = 0;
      for (let p = 0; p < pts.length; p += 2) {
        const x = pts[p] - dx - D.x0, y = pts[p + 1] - D.y0;
        if (x >= 0 && x < D.w && y >= 0 && y < D.h && D.main[y * D.w + x]) c++;
      }
      if (c > best) { best = c; bestDx = dx; }
    }
    return bestDx;
  }

  /* The center line of one part of a shape, walked from the body outward. */
  function walk(sk, dist, region, w, h) {
    const prev = new Int32Array(w * h).fill(-2);
    let queue = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!sk[i] || !region[i]) continue;
      let src = false;
      for (let dy = -1; dy <= 1 && !src; dy++) for (let dx = -1; dx <= 1; dx++) {
        const j = i + dy * w + dx;
        if (j !== i && sk[j] && !region[j]) { src = true; break; }
      }
      if (src) { prev[i] = -1; queue.push(i); }
    }
    if (!queue.length) return null;
    let last = queue[0];
    while (queue.length) {
      const next = [];
      for (const i of queue) {
        last = i;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const j = i + dy * w + dx;
          if (j === i || !sk[j] || !region[j] || prev[j] !== -2) continue;
          prev[j] = i; next.push(j);
        }
      }
      queue = next;
    }
    const path = [];
    for (let i = last; i >= 0; i = prev[i]) path.push({ x: i % w, y: Math.floor(i / w), r: Math.max(1, dist[i] - 0.5) });
    return path.reverse();
  }

  /* A walked line, smoothed and stepped evenly, with its turning angles. */
  function tidy(path, ox, oy) {
    if (!path || path.length < 4) return null;
    const n = path.length, sm = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(6, i, n - 1 - i);
      let sx = 0, sy = 0, sr = 0;
      for (let j = i - k; j <= i + k; j++) { sx += path[j].x; sy += path[j].y; sr += path[j].r; }
      sm.push({ x: sx / (2 * k + 1) + ox, y: sy / (2 * k + 1) + oy, r: sr / (2 * k + 1) });
    }
    const cum = [0];
    for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(sm[i].x - sm[i - 1].x, sm[i].y - sm[i - 1].y));
    const len = cum[n - 1], m = Math.max(3, Math.round(len / 3));
    const pts = [];
    for (let k = 0, j = 0; k <= m; k++) {
      const s = len * k / m;
      while (j < n - 2 && cum[j + 1] < s) j++;
      const t = cum[j + 1] > cum[j] ? clamp((s - cum[j]) / (cum[j + 1] - cum[j])) : 0;
      pts.push({ x: lerp(sm[j].x, sm[j + 1].x, t), y: lerp(sm[j].y, sm[j + 1].y, t), r: lerp(sm[j].r, sm[j + 1].r, t) });
    }
    const raw = [];
    for (let k = 0; k < m; k++) {
      let a = Math.atan2(pts[k + 1].y - pts[k].y, pts[k + 1].x - pts[k].x);
      if (k) { while (a - raw[k - 1] > Math.PI) a -= 2 * Math.PI; while (a - raw[k - 1] < -Math.PI) a += 2 * Math.PI; }
      raw.push(a);
    }
    const th = raw.map((_, k) => { const q = Math.min(2, k, m - 1 - k); let s = 0; for (let j = k - q; j <= k + q; j++) s += raw[j]; return s / (2 * q + 1); });
    return { pts, th, len, base: pts[0], end: pts[m] };
  }
  const thetaAt = (ch, u) => {
    const f = clamp(u * ch.th.length - 0.5, 0, ch.th.length - 1), i = Math.floor(f);
    return i + 1 < ch.th.length ? lerp(ch.th[i], ch.th[i + 1], f - i) : ch.th[i];
  };
  const radiusAt = (ch, u) => {
    const f = clamp(u, 0, 1) * (ch.pts.length - 1), i = Math.floor(f);
    return i + 1 < ch.pts.length ? lerp(ch.pts[i].r, ch.pts[i + 1].r, f - i) : ch.pts[i].r;
  };

  /* For the pieces of a shape that leave or come: each pixel's piece (its
     soft edge with it) and how far it is from the ink that stays, from just
     above 0 beside that ink to 1 at the piece's far end. With these a piece
     can draw back into the letter, or grow out of it. */
  function spread(bin, alpha, parts, w, h) {
    const id = new Int16Array(w * h).fill(-1), far = new Float32Array(w * h), dist = new Float32Array(w * h).fill(Infinity);
    parts.forEach((m, k) => { for (let i = 0; i < w * h; i++) if (m[i] && id[i] < 0) id[i] = k; });
    const STEP = [[-1, -1, 1.414], [0, -1, 1], [1, -1, 1.414], [-1, 0, 1], [1, 0, 1], [-1, 1, 1.414], [0, 1, 1], [1, 1, 1.414]];
    const keys = [], vals = [];
    const push = (key, val) => {
      let i = keys.length;
      keys.push(key); vals.push(val);
      while (i > 0) { const up = (i - 1) >> 1; if (keys[up] <= key) break; keys[i] = keys[up]; vals[i] = vals[up]; i = up; }
      keys[i] = key; vals[i] = val;
    };
    const pop = () => {
      const top = vals[0], n = keys.length - 1, key = keys[n], val = vals[n];
      keys.pop(); vals.pop();
      if (n > 0) {
        let i = 0;
        for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && keys[c + 1] < keys[c]) c++; if (keys[c] >= key) break; keys[i] = keys[c]; vals[i] = vals[c]; i = c; }
        keys[i] = key; vals[i] = val;
      }
      return top;
    };
    const run = () => {
      while (keys.length) {
        const key = keys[0], i = pop();
        if (key > dist[i]) continue;
        const x = i % w, y = (i - x) / w;
        for (const [dx, dy, cost] of STEP) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (id[j] < 0 || dist[j] <= key + cost) continue;
          dist[j] = key + cost; push(dist[j], j);
        }
      }
    };
    /* start beside the ink that stays */
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (id[i] < 0) continue;
      for (const [dx, dy, cost] of STEP) { const j = i + dy * w + dx; if (bin[j] && id[j] < 0 && cost < dist[i]) dist[i] = cost; }
      if (dist[i] < Infinity) push(dist[i], i);
    }
    run();
    /* a piece that touches no staying ink starts where it touches a piece that does, or anywhere */
    for (let round = 0; round < 4; round++) {
      let seeded = false;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (id[i] < 0 || dist[i] < Infinity) continue;
        let beside = round === 3;
        for (const [dx, dy] of STEP) { const j = i + dy * w + dx; if (id[j] >= 0 && dist[j] < Infinity && id[j] !== id[i]) beside = true; }
        if (beside) { dist[i] = 0; push(0, i); seeded = true; }
      }
      if (!seeded && round < 3) { round = 2; continue; }
      run();
    }
    const top = parts.map(() => 0);
    for (let i = 0; i < w * h; i++) if (id[i] >= 0 && dist[i] < Infinity) top[id[i]] = Math.max(top[id[i]], dist[i]);
    for (let i = 0; i < w * h; i++) if (id[i] >= 0) far[i] = ((dist[i] < Infinity ? dist[i] : 0) + 1) / (top[id[i]] + 1);
    /* the soft edge of a piece goes with it, unless staying ink is beside it too */
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (bin[i] || !alpha[i]) continue;
      let from = -1, stays = false;
      for (const [dx, dy] of STEP) { const j = i + dy * w + dx; if (!bin[j]) continue; if (id[j] < 0) stays = true; else if (from < 0) from = j; }
      if (!stays && from >= 0) { id[i] = id[from]; far[i] = far[from]; }
    }
    return { id, far, top };
  }

  /* A letter before (S) and after (D) a handshake, laid over each other, in
     S's own frame. The ink both have stays. Each piece only S has leaves:
     the longest of them, when it is long, is the tail that turns into the
     arm; the others draw back into the letter. Each piece only D has comes:
     a tooth, a joining stroke; it grows out of the letter. */
  function decompose(S, D, dx, px) {
    const x0 = Math.min(S.x0, D.x0 + dx) - 4, y0 = Math.min(S.y0, D.y0) - 4;
    const w = Math.max(S.x0 + S.w, D.x0 + dx + D.w) + 4 - x0, h = Math.max(S.y0 + S.h, D.y0 + D.h) + 4 - y0;
    const s = new Uint8Array(w * h), d = new Uint8Array(w * h), sa = new Uint8Array(w * h), da = new Uint8Array(w * h);
    const lay = (L, shift, bin, alpha) => {
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
        const i = y * L.w + x;
        if (!L.a[i] || L.own[i] < 0 || L.comps[L.own[i]].small) continue;      // the body only: dots travel by themselves
        const j = (y + L.y0 - y0) * w + x + L.x0 + shift - x0;
        alpha[j] = L.a[i];
        if (L.main[i]) bin[j] = 1;
      }
    };
    lay(S, 0, s, sa); lay(D, dx, d, da);
    const sWide = dilate(s, w, h, 2), dWide = dilate(d, w, h, 2);
    const gone = new Uint8Array(w * h), come = new Uint8Array(w * h), onlyS = new Uint8Array(w * h), onlyD = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      gone[i] = s[i] && !dWide[i] ? 1 : 0; come[i] = d[i] && !sWide[i] ? 1 : 0;
      onlyS[i] = s[i] && !d[i] ? 1 : 0; onlyD[i] = d[i] && !s[i] ? 1 : 0;
    }
    const least = Math.pow(0.045 * px, 2);
    const part = (raw, within) => {
      const { lab, comps } = components(raw, w, h);
      return comps.filter((c) => c.area >= least).sort((p, q) => q.area - p.area).map((c) => {
        const only = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) if (lab[i] === c.id) only[i] = 1;
        const wide = dilate(only, w, h, 3);
        for (let i = 0; i < w * h; i++) wide[i] = wide[i] && within[i] ? 1 : 0;
        return wide;
      });
    };
    const goneParts = part(gone, onlyS), comeParts = part(come, onlyD);
    const sks = thin(s, w, h), skd = thin(d, w, h), ds = edt(s, w, h), dd = edt(d, w, h);
    const out = { x0, y0, w, h, s, d, sa, da, tail: null, tailPart: -1, comes: [], parts: { gone: goneParts, come: comeParts } };
    goneParts.forEach((m, k) => {
      const ch = tidy(walk(sks, ds, m, w, h), x0, y0);
      if (ch && ch.len >= 0.3 * px && (!out.tail || ch.len > out.tail.len)) { out.tail = ch; out.tailPart = k; }
    });
    for (const m of comeParts) { const ch = tidy(walk(skd, dd, m, w, h), x0, y0); if (ch) out.comes.push(ch); }
    /* A piece that leaves right beside a piece that comes is one stroke that has shifted or changed a little (the
       hat of ج alone and joined, the head of م): those two melt into each other. A piece with nothing of the other
       kind beside it is a part gained or dropped (the tooth of ـيـ, the hook of ت): it grows, or draws back. */
    const near = Math.max(4, Math.round(0.08 * px));
    const outside = (parts, skipK) => { const m = new Uint8Array(w * h).fill(1); parts.forEach((q, k) => { if (k !== skipK) for (let i = 0; i < w * h; i++) if (q[i]) m[i] = 0; }); return m; };
    const toLeave = edt(outside(goneParts, out.tailPart), w, h), toCome = edt(outside(comeParts, -1), w, h);
    const melts = (parts, dist, skipK) => parts.map((q, k) => {
      if (k === skipK) return false;
      let n = 0, close = 0;
      for (let i = 0; i < w * h; i++) if (q[i]) { n++; if (dist[i] <= near) close++; }
      return n > 0 && close > 0.5 * n;
    });
    out.meltLeave = melts(goneParts, toCome, out.tailPart);
    out.meltCome = melts(comeParts, toLeave, -1);
    out.leave = spread(s, sa, goneParts, w, h);
    out.come = spread(d, da, comeParts, w, h);
    return out;
  }

  /* ---------- drawing ---------- */

  function paint(L, color, keep) {
    const c = document.createElement('canvas');
    c.width = L.w; c.height = L.h;
    const cx = c.getContext('2d'), img = cx.createImageData(L.w, L.h), d = img.data, [r, gg, b] = rgb(color);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x;
      if (!L.a[i] || !keep(i, x, y)) continue;
      d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = L.a[i];
    }
    cx.putImageData(img, 0, 0);
    return { c, x: L.x0, y: L.y0 };
  }
  const whole = (L, color) => paint(L, color, () => true);
  /* The ink of a letter that is the same before and after a handshake. */
  function bodyLayer(dec, color) {
    const c = document.createElement('canvas');
    c.width = dec.w; c.height = dec.h;
    const cx = c.getContext('2d'), img = cx.createImageData(dec.w, dec.h), data = img.data, [r, gg, b] = rgb(color);
    for (let i = 0; i < dec.w * dec.h; i++) {
      if (!dec.sa[i] || dec.sa[i] !== dec.da[i] || dec.leave.id[i] >= 0 || dec.come.id[i] >= 0) continue;
      data[i * 4] = r; data[i * 4 + 1] = gg; data[i * 4 + 2] = b; data[i * 4 + 3] = dec.sa[i];
    }
    cx.putImageData(img, 0, 0);
    return { c, x: dec.x0, y: dec.y0 };
  }
  /* Everything else of the letter, as one drawing that can be shown at any
     moment of the change: set(p), p from 0 (the letter as it was) to 1 (as it
     will be, exactly). A piece that comes grows from the letter outward, and
     first; a piece that leaves draws back into it, a little later, so the
     letter is never in bits in between; edges that differ by a hair simply
     fade from one to the other. `skip` is the piece drawn as the arm. */
  function changeLayer(dec, color, skip) {
    const c = document.createElement('canvas');
    c.width = dec.w; c.height = dec.h;
    const cx = c.getContext('2d'), img = cx.createImageData(dec.w, dec.h), data = img.data, [r, gg, b] = rgb(color);
    const list = [];                 // per pixel: where, kind (0 fades, 1 comes, 2 leaves, 3 is the arm's), how far, the piece's length
    for (let i = 0; i < dec.w * dec.h; i++) {
      const sa = dec.sa[i], da = dec.da[i], out = dec.leave.id[i], inn = dec.come.id[i];
      if (!sa && !da) continue;
      if (inn >= 0 && !dec.meltCome[inn]) list.push(i, 1, dec.come.far[i], dec.come.top[inn] + 1);
      else if (out >= 0 && (out === skip || !dec.meltLeave[out])) list.push(i, out === skip ? 3 : 2, dec.leave.far[i], dec.leave.top[out] + 1);
      else if (sa !== da) list.push(i, 0, 0, 1);
    }
    const layer = { c, x: dec.x0, y: dec.y0, p: -1, count: list.length / 4 };
    layer.set = (p) => {
      if (p === layer.p) return;
      layer.p = p;
      const all = ease(clamp(p)), comes = ease(clamp(p / 0.6)), leaves = ease(clamp((p - 0.35) / 0.65));
      for (let n = 0; n < list.length; n += 4) {
        const i = list[n], kind = list[n + 1], sa = dec.sa[i], da = dec.da[i];
        let alpha;
        if (kind === 0) alpha = sa + (da - sa) * all;
        else if (kind === 3) alpha = da * all;
        else {
          const span = list[n + 3], pad = 1 / span, front = (kind === 1 ? comes : 1 - leaves) * (1 + 2 * pad) - pad;
          const shown = clamp((front - list[n + 2]) * span / 2 + 0.5);      // a front about two pixels soft
          alpha = kind === 1 ? Math.max(sa * (1 - comes), da * shown) : Math.max(sa * shown, da * leaves);
        }
        const at = i * 4;
        data[at] = r; data[at + 1] = gg; data[at + 2] = b; data[at + 3] = Math.round(alpha);
      }
      cx.putImageData(img, 0, 0);
    };
    layer.set(0);
    return layer;
  }
  /* A letter's dots (or its small hamza), all together: they keep their
     places to each other and travel as one. */
  function dotGroup(L, color) {
    if (!L.dots.length) return null;
    let area = 0, sx = 0, sy = 0;
    for (const c of L.dots) { area += c.area; sx += c.cx * c.area; sy += c.cy * c.area; }
    return { bmp: paint(L, color, (i) => L.own[i] >= 0 && L.comps[L.own[i]].small && !L.comps[L.own[i]].speck), cx: L.x0 + sx / area, cy: L.y0 + sy / area };
  }

  function arm(base, theta, radius, length, steps) {
    const pts = [{ x: base.x, y: base.y, r: radius(0) }];
    let x = base.x, y = base.y;
    for (let k = 0; k < steps; k++) {
      const a = theta((k + 0.5) / steps);
      x += length / steps * Math.cos(a); y += length / steps * Math.sin(a);
      pts.push({ x, y, r: radius((k + 1) / steps) });
    }
    return pts;
  }
  function drawArm(pts, color) {
    g.strokeStyle = color; g.fillStyle = color; g.lineCap = 'round';
    for (let i = 0; i + 1 < pts.length; i++) {
      g.lineWidth = pts[i].r + pts[i + 1].r;
      g.beginPath(); g.moveTo(pts[i].x, pts[i].y); g.lineTo(pts[i + 1].x, pts[i + 1].y); g.stroke();
    }
  }
  /* A small glove at the end of an arm: a palm, a thumb on top, and a pale
     edge all round, so that two hands holding each other stay two to the eye. */
  function drawHand(x, y, dir, R, color, s) {
    const r = R * s;
    if (s < 0.12) return;
    const up = Math.cos(dir) >= 0 ? -1 : 1;
    g.save();
    g.globalAlpha = clamp((s - 0.12) / 0.25);
    g.translate(x, y); g.rotate(dir);
    g.lineCap = 'round';
    const shape = (grow, ink) => {
      g.strokeStyle = ink;
      g.lineWidth = 1.9 * r + grow; g.beginPath(); g.moveTo(0.55 * r, 0); g.lineTo(1.25 * r, 0); g.stroke();
      g.lineWidth = 0.66 * r + grow; g.beginPath(); g.moveTo(0.5 * r, up * 0.72 * r); g.lineTo(1.0 * r, up * 1.3 * r); g.stroke();
    };
    shape(0.3 * r, PAPER);
    shape(0, color);
    if (s > 0.6) {
      g.strokeStyle = PAPER; g.lineWidth = Math.max(1.2, 0.11 * r);
      for (const k of [-0.33, 0.33]) { g.beginPath(); g.moveTo(1.55 * r, k * r); g.lineTo(2.02 * r, k * r); g.stroke(); }
    }
    g.restore();
  }

  /* The joining stroke between two letters of a drawn word, read at the cut
     between them: where it is (x), its middle height (y) and half its
     thickness (r), in the word's own frame. first is read first (it stands
     on the right), second after it. */
  function joinAt(first, second, px) {
    const run = (L, x) => {
      const ys = [];
      for (let y = 0; y < L.h; y++) if (L.main[y * L.w + x]) ys.push(y);
      if (!ys.length || ys[ys.length - 1] - ys[0] + 1 !== ys.length || ys.length > 0.2 * px) return null;
      return { y: L.y0 + (ys[0] + ys[ys.length - 1]) / 2, r: ys.length / 2 };
    };
    const edge = (L, fromRight) => {
      for (let k = 0; k < L.w; k++) {
        const x = fromRight ? L.w - 1 - k : k;
        for (let y = 0; y < L.h; y++) if (L.main[y * L.w + x]) return x;
      }
      return 0;
    };
    const xs = edge(second, true), xf = edge(first, false);
    const a = run(second, Math.max(0, xs - 2)), b = run(first, Math.min(first.w - 1, xf + 2));
    /* a cut edge that slants gives a short run on one side: the thicker of the two is the stroke */
    const best = [a, b].filter(Boolean).sort((p, q) => q.r - p.r)[0];
    return { x: second.x0 + xs + 1, y: best ? best.y : second.y0 + second.h / 2, r: best ? best.r : 0.055 * px };
  }

  /* ---------- a word's handshakes, worked out before anything moves ---------- */

  function prepare(sc) {
    const letters = units(sc.voweled).map((u) => u.base), n = letters.length;
    const px = Math.floor(Math.min(CW / (n * 0.95 + 1.9), CH * 0.3));
    const A = analyser(px, n);
    const bare = (a, b) => letters.slice(a, b + 1).map((base) => ({ base, marks: '' }));
    let a = sc.order[0], b = sc.order[0];
    const states = [{ a, b, parts: split(A, bare(a, b)).letters, off: 0 }], adds = [];
    for (let k = 1; k < n; k++) {
      const i = sc.order[k];
      if (i === b + 1) { b = i; adds.push({ i, end: true }); }
      else if (i === a - 1) { a = i; adds.push({ i, end: false }); }
      else throw new Error('the letters must come on next to those already there');
      states.push({ a, b, parts: split(A, bare(a, b)).letters, off: 0 });
    }
    const last = states[n - 1];
    const left = Math.min(...last.parts.map((L) => L.x0)), right = Math.max(...last.parts.map((L) => L.x0 + L.w));
    last.off = Math.round(CW / 2 - (left + right) / 2);
    const P = { A, px, letters, states, OY: Math.round(CH * 0.72 - A.Y), trans: [], color: (i) => COLORS[i % COLORS.length] };
    const widthOf = (st) => A.width(letters.slice(st.a, st.b + 1).join(''));
    for (let k = n - 1; k >= 1; k--) {
      const old = states[k - 1], neu = states[k], { i, end } = adds[k - 1];
      const nb = end ? old.b : old.a;
      /* The letters already there do not move when one comes: a text that grows at its end keeps its right edge,
         one that grows at its start keeps its left edge. (Laying the old shape of the letter beside the newcomer
         over its new shape, to find this, went wrong when the two shapes differ much: the ي of بي and of بيت.) */
      const So = old.parts[nb - old.a], Do = neu.parts[nb - neu.a];
      old.off = end ? neu.off : neu.off - Math.round(widthOf(neu) - widthOf(old));
      /* a letter standing all alone is free to stand where its body will be in the word, so that only its tail moves */
      if (old.a === old.b) old.off = neu.off - alignDx(So, Do);
      const dxO = neu.off - old.off;
      const iso = split(A, bare(i, i)).letters[0], Dn = neu.parts[i - neu.a], dxN = alignDx(iso, Dn);
      const first = end ? letters[nb] : letters[i], second = end ? letters[i] : letters[nb];
      const t = { i, end, nb, old, neu, iso, isoOff: neu.off - dxN, So, Do, Dn, joined: HOLDS_NEXT.has(first) && second !== 'ء', others: [] };
      if (t.joined) {
        const dOld = decompose(So, Do, dxO, px), dNew = decompose(iso, Dn, dxN, px);
        t.L = end ? dOld : dNew;    // the letter read first gives its left hand
        t.R = end ? dNew : dOld;    // the letter read second gives its right hand
        t.join = end ? joinAt(Do, Dn, px) : joinAt(Dn, Do, px);
      }
      /* a letter further off may change a little too when one comes (the font shapes a letter by its neighbors) */
      for (let u = old.a; u <= old.b; u++) {
        if (u === nb && t.joined) continue;
        const Su = old.parts[u - old.a], Du = neu.parts[u - neu.a];
        let differ = 0, area = 0;
        for (let y = 0; y < Su.h; y++) for (let x = 0; x < Su.w; x++) {
          if (!Su.main[y * Su.w + x]) continue;
          area++;
          const dxp = x + Su.x0 - dxO - Du.x0, dyp = y + Su.y0 - Du.y0;
          if (dxp < 0 || dyp < 0 || dxp >= Du.w || dyp >= Du.h || !Du.main[dyp * Du.w + dxp]) differ++;
        }
        /* its dots may be moved as well, to make room for a neighbor's */
        const center = (L) => { let a = 0, sx = 0, sy = 0; for (const c of L.dots) { a += c.area; sx += c.cx * c.area; sy += c.cy * c.area; } return a ? { x: L.x0 + sx / a, y: L.y0 + sy / a } : null; };
        const cs = center(Su), cd = center(Du);
        const dotsMove = Boolean(cs) !== Boolean(cd) || (cs && cd && Math.hypot(cd.x + dxO - cs.x, cd.y - cs.y) > 1.5);
        const changes = differ > 0.03 * area;
        if (changes || dotsMove) t.others.push({ u, S: Su, D: Du, dec: changes ? decompose(Su, Du, dxO, px) : null });
      }
      P.trans[k] = t;
    }
    /* the marks, to come on at the end: the ink the voweled word has and the bare word has not */
    const us = units(sc.voweled), vow = split(A, us), bareFull = A.alpha(letters.join(''));
    let moved = 0;
    for (let i = 0; i < bareFull.length; i++) if (bareFull[i] >= 128 && vow.full[i] < 128) moved++;
    P.marksMoved = moved;
    P.marks = vow.letters.map((L, k) => paint(L, P.color(k), (i, x, y) => bareFull[(y + L.y0) * A.W + x + L.x0] < 40));
    return P;
  }

  /* ---------- time ---------- */

  const STOP = new Error('stopped');
  function tween(sec, fn, token) {
    return new Promise((done, fail) => {
      const clock = () => (manual ? manual.now : performance.now());
      const t0 = clock();
      const step = () => {
        if (token !== run) { fail(STOP); return true; }
        const p = sec <= 0 ? 1 : clamp((clock() - t0) / (sec * 1000));
        fn(p);
        if (p >= 1) { done(); return true; }
        return false;
      };
      if (manual) manual.step = step;
      else { const tick = () => { if (!step()) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    });
  }

  let audio = null;
  function chime() {
    if (manual) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [[880, 0], [1318.5, 0.11]].forEach(([f, at]) => {
        const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + at;
        o.type = 'sine'; o.frequency.value = f;
        v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(0.16, t + 0.02); v.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
        o.connect(v).connect(audio.destination); o.start(t); o.stop(t + 0.75);
      });
    } catch (e) { /* no sound is fine */ }
  }
  function say(clip) {
    if (manual) return Promise.resolve();
    return new Promise((done) => {
      const el = new Audio(`/public/audio/${clip}.wav`);
      el.onended = done; el.onerror = done;
      el.play().catch(done);
      setTimeout(done, 4000);
    });
  }

  /* ---------- the play ---------- */

  async function play(sc, token) {
    card.classList.remove('on');
    if (sc.pic) pic.src = sc.pic;
    const P = prepare(sc);
    if (token !== run) return;
    window.shakeTest.last = P;
    const { A, px, OY, states, trans } = P;
    const items = new Map();                      // letters at rest: place in the word -> its drawing and where
    const put = (bmp, off, alpha = 1) => { if (alpha <= 0) return; g.globalAlpha = alpha; g.drawImage(bmp.c, Math.round(off + bmp.x), OY + bmp.y); g.globalAlpha = 1; };
    const frame = (skip, extra) => {
      g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH);
      g.strokeStyle = RULE; g.lineWidth = Math.max(2, px * 0.012);
      g.beginPath(); g.moveTo(CW * 0.06, OY + A.Y + 0.5); g.lineTo(CW * 0.94, OY + A.Y + 0.5); g.stroke();
      for (const [idx, it] of items) if (!skip || !skip.has(idx)) put(it.bmp, it.off);
      if (extra) extra();
    };
    const wait = (sec) => tween(sec, () => {}, token);
    const rest = (state) => { for (let i = state.a; i <= state.b; i++) items.set(i, { bmp: whole(state.parts[i - state.a], P.color(i)), off: state.off }); };

    /* the first letter comes on alone */
    const s0 = states[0], first = whole(s0.parts[0], P.color(s0.a));
    await tween(0.55, (p) => frame(null, () => {
      const k = back(p), cx = s0.off + first.x + first.c.width / 2, cy = OY + first.y + first.c.height / 2;
      g.save(); g.globalAlpha = clamp(p * 3); g.translate(cx, cy); g.scale(k, k); g.drawImage(first.c, -first.c.width / 2, -first.c.height / 2); g.restore();
    }), token);
    rest(s0);
    frame();
    await wait(0.6);

    for (let k = 1; k < states.length; k++) {
      const t = trans[k], cNew = P.color(t.i), isoBmp = whole(t.iso, cNew), far = (t.end ? -1 : 1) * px * 1.25;
      if (!t.joined) {
        /* no handshake: the letter comes and stands beside the others */
        await tween(0.9, (p) => frame(null, () => put(isoBmp, t.isoOff + far * (1 - easeOut(p)), clamp(p * 2.5))), token);
        rest(t.neu);
        frame();
        await wait(0.5);
        continue;
      }
      /* who gives which hand; the new letter is the one that moves */
      const L = t.L, R = t.R, newLeft = !t.end;
      const Ls = newLeft ? t.iso : t.So, Rs = newLeft ? t.So : t.iso;
      const DL = newLeft ? t.Dn : t.Do, DR = newLeft ? t.Do : t.Dn;
      const cL = P.color(newLeft ? t.i : t.nb), cR = P.color(newLeft ? t.nb : t.i);
      const offL1 = newLeft ? t.isoOff : t.old.off, offR1 = newLeft ? t.old.off : t.isoOff;
      const J = t.join, rJ = J.r;
      /* the cut between the two letters, in each letter's own frame */
      const cutL = J.x + t.neu.off - offL1, cutR = J.x + t.neu.off - offR1;
      /* of the strokes a letter gains, the one that ends at the cut is its joining stroke */
      const atCut = (chains, x) => {
        let best = null, least = 3 * rJ;
        for (const ch of chains) { const gap = Math.hypot(ch.end.x - x, ch.end.y - J.y); if (gap < least) { least = gap; best = ch; } }
        return best;
      };
      const T = L.tail, E = atCut(L.comes, cutL), N = atCut(R.comes, cutR);
      /* where each arm leaves its letter once it lies along the line (a little inside the ink, so arm and letter are one piece) */
      const baseL1 = { x: E ? Math.max(cutL, E.base.x + rJ) : cutL + 0.5 * rJ, y: J.y };
      const baseR = { x: (N ? Math.min(cutR, N.base.x) : cutR) - rJ, y: J.y };
      const JT = T ? T.base : baseL1;
      let level = Math.PI;
      if (T) { while (level - T.th[0] > Math.PI) level -= 2 * Math.PI; while (level - T.th[0] < -Math.PI) level += 2 * Math.PI; }
      const hand = Math.max(1.7 * rJ, 0.07 * px), grip = 1.45 * hand;
      const reachL = clamp(Math.max(T ? T.len : 0, 0.36 * px), 0, 1.15 * px), reachR = 0.3 * px + rJ;
      const thetaL = (u, a) => (T ? lerp(thetaAt(T, u), level, ease(clamp(a * 1.5 - 0.5 * u))) : level);
      const radL = (u, a) => (T ? lerp(radiusAt(T, u), rJ, ease(a)) : rJ);
      const lenL = (a) => (T ? lerp(T.len, reachL, ease(a)) : reachL * easeOut(a));
      /* where the hands meet (the new letter stands so that they do), and where the two letters end up joined */
      const M1 = { x: J.x + t.neu.off, y: J.y + OY }, M0 = { x: 0, y: J.y + OY };
      let offL0 = offL1, offR0 = offR1;
      if (newLeft) { M0.x = baseR.x + offR1 + reachR + grip; offL0 = M0.x + grip + reachL - baseL1.x; }
      else { M0.x = baseL1.x + offL1 - reachL - grip; offR0 = M0.x - grip - reachR - baseR.x; }
      /* each letter in three drawings: the ink that stays, the pieces that leave and come, its dots */
      const bodyL = bodyLayer(L, cL), bodyR = bodyLayer(R, cR);
      const changeL = changeLayer(L, cL, T ? L.tailPart : -1), changeR = changeLayer(R, cR, -1);
      const dotsL = { from: dotGroup(Ls, cL), to: dotGroup(DL, cL), shift: t.neu.off - offL1 };
      const dotsR = { from: dotGroup(Rs, cR), to: dotGroup(DR, cR), shift: t.neu.off - offR1 };
      const goalL = whole(DL, cL), goalR = whole(DR, cR);
      /* letters further off that change with the newcomer: no arm, only their new shape and their dots' new place */
      const mainOnly = (Lr, color) => paint(Lr, color, (i) => Lr.own[i] >= 0 && !Lr.comps[Lr.own[i]].small);
      const others = t.others.map((o) => ({
        u: o.u, body: o.dec ? bodyLayer(o.dec, P.color(o.u)) : mainOnly(o.S, P.color(o.u)), change: o.dec ? changeLayer(o.dec, P.color(o.u), -1) : null,
        dots: { from: dotGroup(o.S, P.color(o.u)), to: dotGroup(o.D, P.color(o.u)), shift: t.neu.off - t.old.off }, goal: whole(o.D, P.color(o.u)),
      }));
      const skip = new Set([t.nb, ...others.map((o) => o.u)]);
      const moving = (o) => (newLeft ? { L: o, R: offR1 } : { L: offL1, R: o });
      /* The dots go as one group, with their letter, from their place before to their place after
         and no further: `shift` brings the place after into the letter's own frame. */
      const dots = (grp, off, prog) => {
        const e = ease(clamp(prog));
        if (grp.from && grp.to) g.drawImage(grp.from.bmp.c, Math.round(off + grp.from.bmp.x + (grp.to.cx + grp.shift - grp.from.cx) * e), Math.round(OY + grp.from.bmp.y + (grp.to.cy - grp.from.cy) * e));
        else if (grp.from) put(grp.from.bmp, off, 1 - e);
        else if (grp.to) put(grp.to.bmp, off + grp.shift, e);
      };
      /* one picture of the two letters. o.a: how far the tail has turned to the line; o.q: how far each letter has
         taken its new shape; o.off: the new letter's place; o.M: where the hands hold (null while they still reach);
         o.dl, o.dr: how far the dots have gone; o.goal: the joined glyphs coming in */
      const pair = (o) => {
        const off = moving(o.off), e = ease(o.a);
        changeL.set(o.q); changeR.set(o.q);
        for (const other of others) {
          put(other.body, t.old.off);
          if (other.change) { other.change.set(o.q); put(other.change, t.old.off); }
          dots(other.dots, t.old.off, o.dl);
        }
        put(bodyL, off.L); put(changeL, off.L);
        put(bodyR, off.R); put(changeR, off.R);
        dots(dotsL, off.L, o.dl); dots(dotsR, off.R, o.dr);
        const bL = { x: lerp(JT.x, baseL1.x, e) + off.L, y: lerp(JT.y, baseL1.y, e) + OY }, bR = { x: baseR.x + off.R, y: baseR.y + OY };
        const lL = o.M ? bL.x - (o.M.x + grip * clamp(o.handL)) : lenL(o.a), lR = o.M ? o.M.x - grip * clamp(o.handR) - bR.x : o.reachR;
        const pL = lL > 0.5 ? arm(bL, (u) => thetaL(u, o.a), (u) => radL(u, o.a), lL, 40) : null;
        const pR = lR > 0.5 ? arm(bR, () => 0, () => rJ, lR, 12) : null;
        if (o.M) for (const pts of [pL, pR]) if (pts) { const dy = o.M.y - pts[pts.length - 1].y; pts.forEach((q, j) => { q.y += dy * Math.pow(j / (pts.length - 1), 1.6); }); }
        if (pR) drawArm(pR, cR);
        if (pL) drawArm(pL, cL);
        if (pR) drawHand(pR[pR.length - 1].x, pR[pR.length - 1].y, 0, hand, cR, o.handR);
        if (pL) { const q = pL[pL.length - 1], f = pL[pL.length - 4]; drawHand(q.x, q.y, Math.atan2(q.y - f.y, q.x - f.x), hand, cL, o.handL); }
        if (o.spark > 0) {
          g.strokeStyle = GOLD; g.lineCap = 'round'; g.lineWidth = Math.max(2, px * 0.016); g.globalAlpha = o.spark;
          for (const a of [-2.3, -1.57, -0.84]) { g.beginPath(); g.moveTo(o.M.x + Math.cos(a) * hand * 2.5, o.M.y + Math.sin(a) * hand * 2.5); g.lineTo(o.M.x + Math.cos(a) * hand * 3.4, o.M.y + Math.sin(a) * hand * 3.4); g.stroke(); }
          g.globalAlpha = 1;
        }
        if (o.goal > 0) { put(goalL, t.neu.off, o.goal); put(goalR, t.neu.off, o.goal); for (const other of others) put(other.goal, t.neu.off, o.goal); }
      };
      const off0 = newLeft ? offL0 : offR0, off1 = newLeft ? offL1 : offR1;

      /* 1. the new letter comes and stands a little way off */
      await tween(0.9, (p) => frame(null, () => put(isoBmp, off0 + far * (1 - easeOut(p)), clamp(p * 2.5))), token);
      await wait(0.45);
      /* 2. each letter takes the shape it has in the word: the tail turns to lie along the line and reaches out,
            a tooth grows, what the new shape has no room for draws back, and the dots go to their place under
            or over that shape (as far as the font puts them and no further); the other letter holds out its hand */
      await tween(1.6, (p) => frame(skip, () => pair({ a: clamp(p / 0.9), q: clamp(p / 0.9), off: off0, M: null, reachR: reachR * easeOut(clamp((p - 0.35) / 0.55)), handL: back(clamp((p - 0.5) / 0.4)), handR: back(clamp((p - 0.55) / 0.4)), dl: (p - 0.15) / 0.7, dr: (p - 0.15) / 0.7, spark: 0, goal: 0 })), token);
      /* 3. they shake hands */
      chime();
      await tween(1.25, (p) => frame(skip, () => pair({ a: 1, q: 1, off: off0, M: { x: M0.x, y: M0.y - Math.sin(p * Math.PI * 6) * px * 0.055 * Math.sin(p * Math.PI) }, handL: 1, handR: 1, dl: 1, dr: 1, spark: Math.sin(p * Math.PI), goal: 0 })), token);
      /* 4. the arms draw in and the two letters come together; the hands melt into the joining stroke */
      await tween(1.4, (p) => {
        const s = ease(clamp(p / 0.8)), h = 1 - ease(clamp((p - 0.25) / 0.5));
        frame(skip, () => pair({ a: 1, q: 1, off: lerp(off0, off1, s), M: { x: lerp(M0.x, M1.x, s), y: M1.y }, handL: h, handR: h, dl: 1, dr: 1, spark: 0, goal: ease(clamp((p - 0.78) / 0.22)) }));
      }, token);
      /* for a script: how much the last moving frame differs from the real joined glyphs that replace it */
      const before = manual ? g.getImageData(0, 0, CW, CH).data : null;
      rest(t.neu);
      frame();
      if (before) {
        const after = g.getImageData(0, 0, CW, CH).data;
        let differ = 0;
        for (let i = 0; i < after.length; i += 4) if (Math.abs(after[i] - before[i]) + Math.abs(after[i + 1] - before[i + 1]) + Math.abs(after[i + 2] - before[i + 2]) > 90) differ++;
        window.shakeTest.jumps.push({ join: k, pixels: differ, ofEmSquare: Math.round(differ / (px * px) * 10000) / 100 });
      }
      await wait(0.8);
    }

    /* the marks come on, the word is said, its picture card comes */
    if (P.marksMoved < 200) {
      await tween(0.6, (p) => frame(null, () => P.marks.forEach((m) => put(m, states[states.length - 1].off, p))), token);
      window.shakeTest.done = true;
    }
    if (sc.pic) card.classList.add('on');
    if (sc.clip) await say(sc.clip);
    window.shakeTest.done = true;
  }

  function start() {
    const token = ++run;
    window.shakeTest.done = false;
    window.shakeTest.jumps = [];
    play(scene, token).catch((e) => { if (e !== STOP) { console.error(e); window.shakeTest.error = String(e && e.stack || e); } });
  }
  function size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    CW = stage.width = Math.round(innerWidth * dpr);
    CH = stage.height = Math.round(innerHeight * dpr);
    g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH);
  }

  window.shakeTest = {
    done: false, error: null, last: null, ready: false, jumps: [],
    /* for a script: time stands still until advance(ms) moves it */
    manual() { manual = { now: 0, step: null }; },
    async advance(ms) {
      const end = manual.now + ms;
      while (manual.now < end) {
        manual.now = Math.min(end, manual.now + 16);
        const s = manual.step;
        if (s && s()) { if (manual.step === s) manual.step = null; await new Promise((r) => setTimeout(r, 0)); }
        else if (!s) await new Promise((r) => setTimeout(r, 0));
      }
    },
    /* for a look at how a handshake was worked out: the letter before (grey) under the letter after (blue),
       its tail (red), the strokes it gains (green), and their center lines */
    debug(k) {
      const P = this.last, t = P.trans[k], z = 3;
      g.fillStyle = '#fff'; g.fillRect(0, 0, CW, CH);
      [t.L, t.R].forEach((dec, n) => {
        if (!dec) return;
        const ox = 20 + n * (CW / 2), oy = 20;
        const cell = (i, color) => { g.fillStyle = color; g.fillRect(ox + (i % dec.w) * z, oy + Math.floor(i / dec.w) * z, z, z); };
        for (let i = 0; i < dec.w * dec.h; i++) {
          if (dec.s[i] && dec.d[i]) cell(i, '#b8c4d6');
          else if (dec.s[i]) cell(i, '#cfcfcf');
          else if (dec.d[i]) cell(i, '#8fb3ff');
        }
        dec.parts.gone.forEach((m, j) => { for (let i = 0; i < m.length; i++) if (m[i]) cell(i, j ? '#f5b5b5' : '#e03131'); });
        dec.parts.come.forEach((m) => { for (let i = 0; i < m.length; i++) if (m[i]) cell(i, '#2f9e44'); });
        const line = (ch, color) => {
          if (!ch) return;
          g.strokeStyle = color; g.lineWidth = 2; g.beginPath();
          ch.pts.forEach((p, j) => { const x = ox + (p.x - dec.x0) * z, y = oy + (p.y - dec.y0) * z; if (j) g.lineTo(x, y); else g.moveTo(x, y); });
          g.stroke();
          g.fillStyle = color; g.beginPath(); g.arc(ox + (ch.base.x - dec.x0) * z, oy + (ch.base.y - dec.y0) * z, 6, 0, 7); g.fill();
        };
        line(dec.tail, '#000'); dec.comes.forEach((ch) => line(ch, '#ff00ff'));
      });
    },
    start() { started = true; document.getElementById('go').hidden = true; start(); },
    pick(i) { scene = SCENES[i]; bar(); if (started) start(); },
  };

  function bar() {
    const el = document.getElementById('bar');
    el.innerHTML = '';
    SCENES.forEach((sc, i) => {
      const b = document.createElement('button');
      b.textContent = sc.voweled;
      if (sc === scene) b.className = 'on';
      b.onclick = () => window.shakeTest.pick(i);
      el.append(b);
    });
    const again = document.createElement('button');
    again.textContent = '↻';
    again.onclick = () => { if (started) start(); };
    el.append(again);
  }

  document.fonts.load(`700 100px "${FONT}"`, 'أسد').then(() => {
    size();
    bar();
    document.getElementById('go').onclick = () => window.shakeTest.start();
    let timer = 0;
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { size(); if (started) start(); }, 250); });
    window.shakeTest.ready = true;
  });
})();
