/* الْحُرُوفُ تَتَصَافَحُ, letters shake hands: reading the font's ink
   (the father's idea, 2026-12-05; the plan is docs/letter-shapes-plan.md).

   Nothing is drawn by hand: every shape is the site's own font, Noto Naskh.
   A word is drawn and its ink is shared out to its letters the way
   tools/derive-word-strokes.js does (the word's first letter is drawn, then
   its first two, ... each ending with an invisible joiner).

   This file is what the page (shake.js) and the working-out
   (shake-derive.js) share: letters as ink, two shapes of a letter laid over
   each other, and the small helpers a rig is packed with. A rig holds what
   was decided about a handshake (which ink leaves, which comes, the tail's
   line), in units of the letter size, so that the page only draws: it reads
   the ink at the size of its own screen and looks the decisions up. */
'use strict';
(() => {
  const FONT = 'Noto Naskh Arabic';
  const ZWJ = '‍';
  /* letters that hold on to the letter after them (word-pieces.js) */
  const HOLDS_NEXT = new Set([...'بتثجحخسشصضطظعغفقكلمنهيئ']);
  const MARK = /[ً-ْٰ]/;
  const ALEFS = 'اأإآ';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* A voweled word as its letters: base (the bare letter) and text (with its
     marks). لا, the lam with the alef after it, is one letter (the father's
     word): the font draws the two as one shape. */
  function units(word) {
    const out = [];
    for (const ch of word) {
      const last = out[out.length - 1];
      if (MARK.test(ch)) { if (last) last.text += ch; }
      else if (last && last.base === 'ل' && ALEFS.includes(ch)) { last.base += ch; last.text += ch; }
      else out.push({ base: ch, text: ch });
    }
    return out;
  }
  /* does this letter hold the hand of the one after it? */
  const joins = (u, next) => Boolean(next) && HOLDS_NEXT.has(u.base[u.base.length - 1]) && next.base !== 'ء';

  /* The texts a scene passes through and how each comes from the one before.
     order: the letters' places in the word, in the order they come on;
     then: 'end' or 'start' for each letter that goes away again afterward. */
  function course(order, then = []) {
    let a = order[0], b = order[0];
    const states = [{ a, b }], moves = [];
    for (let k = 1; k < order.length; k++) {
      const i = order[k];
      if (i === b + 1) b = i;
      else if (i === a - 1) a = i;
      else throw new Error('the letters must come on next to those already there');
      states.push({ a, b });
      moves.push({ i, end: i === b, remove: false, small: k - 1, big: k });
    }
    for (const side of then) {
      const i = side === 'end' ? b : a;
      if (side === 'end') b--; else a++;
      states.push({ a, b });
      moves.push({ i, end: side === 'end', remove: true, small: states.length - 1, big: states.length - 2 });
    }
    return { states, moves };
  }

  /* A place to draw text and read its ink: the text's right edge at X, its
     writing line at Y. alpha(text) is the ink, one number a pixel. */
  function analyser(px, n) {
    const W = Math.ceil(px * (n * 0.95 + 1.8)), H = Math.ceil(px * 2.5);
    const X = W - Math.round(px * 0.6), Y = Math.round(px * 1.45);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const cx = c.getContext('2d', { willReadFrequently: true });
    const set = () => { cx.font = `700 ${px}px "${FONT}"`; cx.direction = 'rtl'; cx.textAlign = 'right'; cx.textBaseline = 'alphabetic'; };
    const kept = new Map();
    const width = (text) => { set(); return cx.measureText(text).width; };
    const alpha = (text) => {
      if (kept.has(text)) return kept.get(text);
      set();
      const x0 = Math.max(0, Math.floor(X - cx.measureText(text).width - px * 0.7)), w = W - x0;
      cx.clearRect(0, 0, W, H);
      cx.fillStyle = '#000';
      cx.fillText(text, X, Y);
      const d = cx.getImageData(x0, 0, w, H).data, a = new Uint8Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0, at = y * w * 4 + 3, to = y * W + x0; x < w; x++, at += 4, to++) a[to] = d[at];
      kept.set(text, a);
      return a;
    };
    return { W, H, X, Y, px, alpha, width, forget: () => kept.clear() };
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
    for (let y = 0; y < A.H; y++) for (let x = 0, i = y * A.W; x < A.W; x++, i++) if (alpha[i]) {
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
    if (bx1 < 0) { bx0 = bx1 = A.X; by0 = by1 = A.Y; }
    const m = Math.max(6, Math.round(A.px * 0.04)), x0 = Math.max(0, bx0 - m), y0 = Math.max(0, by0 - m);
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

  /* A text drawn as one word, and each letter's share of its ink.
     us: the letters (units); voweled: with their marks or bare. */
  function split(A, us, voweled) {
    const piece = (u) => (voweled ? u.text : u.base);
    const text = (k, joiner) => us.slice(0, k + 1).map(piece).join('') + (joiner ? ZWJ : '');
    const n = us.length, size = A.W * A.H;
    const full = A.alpha(text(n - 1, false));
    const owner = new Int8Array(size).fill(-1);
    for (let k = 0; k < n; k++) {
      const m = k === n - 1 ? full : A.alpha(text(k, joins(us[k], us[k + 1])));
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
      if (u.base === 'ه' && k > 0 && joins(us[k - 1], u) && joins(u, us[k + 1])) trimTick(A, a);
      return letter(A, a, u.base);
    });
    return { letters, full };
  }

  /* The font draws ـهـ with a small tick hanging under the left end of its joining stroke, the pen's way out of
     the lower loop. In one color of text it passes; with each letter in its own color it reads as a stray bit
     of ink under the joint (the father, 2026-12-10: "See the outlier ink"). It is taken off: going right from
     the letter's left edge, whatever hangs under the stroke's bottom edge, until the lower loop's own wall
     begins (ink that goes on far down). */
  function trimTick(A, a) {
    const W = A.W, H = A.H, px = A.px;
    let x0 = -1;
    for (let x = 0; x < W && x0 < 0; x++) for (let y = 0; y < H; y++) if (a[y * W + x] >= 128) { x0 = x; break; }
    if (x0 < 0) return;
    const xc = Math.min(W - 1, x0 + Math.max(1, Math.round(0.015 * px)));
    let y = 0;
    while (y < H && a[y * W + xc] < 128) y++;
    while (y < H - 1 && a[(y + 1) * W + xc] >= 128) y++;
    if (y >= H - 2) return;
    const bottom = y, edge = a[(bottom + 1) * W + xc], deep = Math.round(0.09 * px), cut = [];
    for (let x = xc + 1; x < Math.min(W, x0 + Math.round(0.25 * px)); x++) {
      if (a[bottom * W + x] < 128) break;                       // the stroke itself has ended
      let depth = 0;
      while (bottom + 1 + depth < H && a[(bottom + 1 + depth) * W + x] >= 64) depth++;
      if (depth >= deep) break;                                  // the lower loop's wall
      if (depth > 1) cut.push(x, depth);
    }
    let area = 0;
    for (let q = 0; q < cut.length; q += 2) area += cut[q + 1];
    if (!area || area > 0.012 * px * px) return;                 // nothing there, or not a tick: leave the letter as it is
    for (let q = 0; q < cut.length; q += 2) {
      const x = cut[q];
      for (let d = 0; d <= cut[q + 1] + 1 && bottom + 1 + d < H; d++) a[(bottom + 1 + d) * W + x] = d === 0 ? edge : 0;
    }
    /* the soft pixels left around what was cut: any faint ink there that no solid ink stands beside */
    const xa = cut[0] - 2, xb = cut[cut.length - 2] + 2, yb = bottom + deep;
    for (let y = bottom + 2; y <= yb && y < H - 1; y++) for (let x = Math.max(1, xa); x <= xb && x < W - 1; x++) {
      const i = y * W + x;
      if (a[i] && a[i] < 128 && a[i - 1] < 128 && a[i + 1] < 128 && a[i - W] < 128 && a[i + W] < 128) a[i] = 0;
    }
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

  /* How far each marked pixel is from the nearest unmarked one (exact, Felzenszwalb). */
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
      for (let x = 0; x < w; x++) out[y * w + x] = Math.sqrt(Math.min(d[x], 1e9));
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

  /* A letter before (S) and after (D) a handshake, laid over each other in
     S's own frame: s and d say where each has ink, sa and da how much. The
     bodies only: dots travel by themselves. */
  function overlay(S, D, dx) {
    const x0 = Math.min(S.x0, D.x0 + dx) - 4, y0 = Math.min(S.y0, D.y0) - 4;
    const w = Math.max(S.x0 + S.w, D.x0 + dx + D.w) + 4 - x0, h = Math.max(S.y0 + S.h, D.y0 + D.h) + 4 - y0;
    const s = new Uint8Array(w * h), d = new Uint8Array(w * h), sa = new Uint8Array(w * h), da = new Uint8Array(w * h);
    const lay = (L, shift, bin, alpha) => {
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
        const i = y * L.w + x;
        if (!L.a[i] || L.own[i] < 0 || L.comps[L.own[i]].small) continue;
        const j = (y + L.y0 - y0) * w + x + L.x0 + shift - x0;
        alpha[j] = L.a[i];
        if (L.main[i]) bin[j] = 1;
      }
    };
    lay(S, 0, s, sa); lay(D, dx, d, da);
    return { x0, y0, w, h, s, d, sa, da };
  }

  /* For the pieces of a shape that leave or come (id: each pixel's piece, or
     -1): how far each pixel is from the ink that stays, from just above 0
     beside that ink to 1 at the piece's far end, and each piece's length
     (top). With these a piece can draw back into the letter, or grow out of
     it. The soft edge of a piece is given to it. */
  function spread(bin, alpha, id, count, w, h) {
    const far = new Float32Array(w * h), dist = new Float32Array(w * h).fill(Infinity);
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
    const top = new Float32Array(count);
    for (let i = 0; i < w * h; i++) if (id[i] >= 0 && dist[i] < Infinity) top[id[i]] = Math.max(top[id[i]], dist[i]);
    for (let i = 0; i < w * h; i++) if (id[i] >= 0) far[i] = ((dist[i] < Infinity ? dist[i] : 0) + 1) / (top[id[i]] + 1);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (bin[i] || !alpha[i] || id[i] >= 0) continue;
      let from = -1, stays = false;
      for (const [dx, dy] of STEP) { const j = i + dy * w + dx; if (!bin[j]) continue; if (id[j] < 0) stays = true; else if (from < 0) from = j; }
      if (!stays && from >= 0) { id[i] = id[from]; far[i] = far[from]; }
    }
    return { id, far, top };
  }

  /* A line of points with its turning angles: what an arm is bent from. */
  function angles(pts) {
    const m = pts.length - 1, raw = [];
    let len = 0;
    for (let k = 0; k < m; k++) {
      let a = Math.atan2(pts[k + 1].y - pts[k].y, pts[k + 1].x - pts[k].x);
      if (k) { while (a - raw[k - 1] > Math.PI) a -= 2 * Math.PI; while (a - raw[k - 1] < -Math.PI) a += 2 * Math.PI; }
      raw.push(a);
      len += Math.hypot(pts[k + 1].x - pts[k].x, pts[k + 1].y - pts[k].y);
    }
    const th = raw.map((_, k) => { const q = Math.min(2, k, m - 1 - k); let s = 0; for (let j = k - q; j <= k + q; j++) s += raw[j]; return s / (2 * q + 1); });
    return { pts, th, len, base: pts[0], end: pts[m] };
  }
  /* a rig's line ([u, v, r] in letter sizes from the text's own corner) at this size */
  function chain(list, A) {
    if (!list || list.length < 2) return null;
    return angles(list.map(([u, v, r]) => ({ x: u * A.px + A.X, y: v * A.px + A.Y, r: Math.max(1, r * A.px) })));
  }
  const thetaAt = (ch, u) => {
    const f = clamp(u * ch.th.length - 0.5, 0, ch.th.length - 1), i = Math.floor(f);
    return i + 1 < ch.th.length ? lerp(ch.th[i], ch.th[i + 1], f - i) : ch.th[i];
  };
  const radiusAt = (ch, u) => {
    const f = clamp(u, 0, 1) * (ch.pts.length - 1), i = Math.floor(f);
    return i + 1 < ch.pts.length ? lerp(ch.pts[i].r, ch.pts[i + 1].r, f - i) : ch.pts[i].r;
  };

  /* A map of pieces (-1 or a piece's number for every cell) as a short text
     and back: '.' or a capital letter, then how many cells in a row. */
  function pack(ids) {
    let out = '';
    for (let i = 0; i < ids.length;) {
      let j = i + 1;
      while (j < ids.length && ids[j] === ids[i]) j++;
      out += (ids[i] < 0 ? '.' : String.fromCharCode(65 + ids[i])) + (j - i).toString(36);
      i = j;
    }
    return out;
  }
  function unpack(text, size) {
    const ids = new Int16Array(size);
    let at = 0;
    for (let i = 0; i < text.length;) {
      const v = text[i] === '.' ? -1 : text.charCodeAt(i) - 65;
      let j = i + 1;
      while (j < text.length && text.charCodeAt(j) >= 48 && (text.charCodeAt(j) <= 57 || text.charCodeAt(j) >= 97)) j++;
      const n = parseInt(text.slice(i + 1, j), 36);
      ids.fill(v, at, at + n);
      at += n; i = j;
    }
    return ids;
  }

  /* one letter's ink as a small drawing in a color */
  function sprite(L, color) {
    const c = document.createElement('canvas');
    c.width = L.w; c.height = L.h;
    const cx = c.getContext('2d'), img = cx.createImageData(L.w, L.h), d = img.data, rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    for (let i = 0; i < L.w * L.h; i++) if (L.a[i]) { d[i * 4] = rgb[0]; d[i * 4 + 1] = rgb[1]; d[i * 4 + 2] = rgb[2]; d[i * 4 + 3] = L.a[i]; }
    cx.putImageData(img, 0, 0);
    return c;
  }

  window.shakeInk = { FONT, ZWJ, clamp, lerp, units, joins, course, analyser, sprite, components, letter, split, dilate, edt, alignDx, overlay, spread, angles, chain, thetaAt, radiusAt, pack, unpack };
})();
