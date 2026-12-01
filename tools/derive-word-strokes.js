/* Runs in a page of the site (tools/make-word-strokes.js puts it there):
   works out a word's tracing strokes from the font's own drawing of it.

   The word, without its marks, is drawn large in Noto Naskh. Which ink
   belongs to which letter is found by drawing the word's first letter, then
   its first two, and so on (each ending with an invisible joiner, so the
   last letter keeps the shape it has in the word): a pixel belongs to the
   first letter whose drawing reaches it. The ink is thinned to its center
   line (Zhang-Suen), and each letter's stroke is the shortest walk along
   its own part of that line through its waypoints: where the letter before
   joins it ("in"), the points written for its shape in tools/trace-forms.json
   (in the frame of the letter's own ink box, x 0 at the left to 1 at the
   right, y 0 at the top to 1 at the bottom), and where the letter after
   joins it ("out"). Dots are the small separate pieces, split to the count
   the letter carries; the hamza on an alif is traced as a stroke (the
   father's choice for the stroke editor, 2026-11-07).

   Each letter is its own stroke, followed by its dots, so the child can
   lift his finger between letters (and within one: trace-rule.js keeps
   what is traced). The result is in the frame of the word's ink box as the
   canvas measures it (measureText), which is what the game measures too. */
window.deriveWordStrokes = async function deriveWordStrokes(word, spec) {
  const FONT = 'Noto Naskh Arabic';
  const PX = 300;
  const ZWJ = '‍';
  const POINTS = 40;
  const DOTS = { 'ب': 1, 'ت': 2, 'ث': 3, 'ن': 1, 'ي': 2, 'ج': 1, 'خ': 1, 'ذ': 1, 'ز': 1, 'ش': 3, 'ض': 1, 'ظ': 1, 'غ': 1, 'ف': 1, 'ق': 2, 'ة': 2 };
  const HAMZA_ON = new Set(['أ', 'إ', 'ؤ', 'ئ', 'آ']);
  await document.fonts.load(`700 ${PX}px "${FONT}"`, word);

  const units = wordPieces.pieces(word);
  const bare = units.map((u) => u.letter).join('');
  const W = Math.ceil(PX * (bare.length * 0.9 + 1.4)), H = Math.ceil(PX * 2.2);
  const X = W - PX * 0.6, Y = Math.round(PX * 1.35);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const setFont = () => {
    ctx.font = `700 ${PX}px "${FONT}"`;
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
  };
  const mask = (text) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    setFont();
    ctx.fillStyle = '#000';
    ctx.fillText(text, X, Y);
    const d = ctx.getImageData(0, 0, W, H).data;
    const m = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) m[i] = d[i * 4 + 3] >= 128 ? 1 : 0;
    return m;
  };
  setFont();
  const met = ctx.measureText(bare);
  const box = { x: X - met.actualBoundingBoxLeft, y: Y - met.actualBoundingBoxAscent, w: met.actualBoundingBoxLeft + met.actualBoundingBoxRight, h: met.actualBoundingBoxAscent + met.actualBoundingBoxDescent };

  const ink = mask(bare);
  const owner = new Int16Array(W * H).fill(-1);
  const report = [];
  for (let k = 0; k < units.length; k++) {
    const text = units.slice(0, k + 1).map((u) => u.letter).join('') + (units[k].left ? ZWJ : '');
    const m = mask(text);
    let stray = 0;
    for (let i = 0; i < m.length; i++) {
      if (!m[i]) continue;
      if (!ink[i]) { stray++; continue; }
      if (owner[i] < 0) owner[i] = k;
    }
    if (stray > 200) report.push(`${units[k].letter}: ${stray} px drawn alone that the word does not have`);
  }
  /* ink that no prefix reached (a shape that changes with the letter after it) goes to its nearest owned pixel */
  {
    let frontier = [];
    for (let i = 0; i < ink.length; i++) if (ink[i] && owner[i] >= 0) frontier.push(i);
    while (frontier.length) {
      const next = [];
      for (const i of frontier) {
        const x = i % W, y = (i - x) / W;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const j = ny * W + nx;
          if (ink[j] && owner[j] < 0) { owner[j] = owner[i]; next.push(j); }
        }
      }
      frontier = next;
    }
  }

  /* connected pieces of ink */
  const comp = new Int32Array(W * H).fill(-1);
  const comps = [];
  for (let i = 0; i < ink.length; i++) {
    if (!ink[i] || comp[i] >= 0) continue;
    const c = { id: comps.length, area: 0, x0: W, x1: 0, y0: H, y1: 0, sx: 0, sy: 0, votes: new Map() };
    const stack = [i];
    comp[i] = c.id;
    while (stack.length) {
      const j = stack.pop();
      const jx = j % W, jy = (j - jx) / W;
      c.area++; c.sx += jx; c.sy += jy;
      if (jx < c.x0) c.x0 = jx; if (jx > c.x1) c.x1 = jx; if (jy < c.y0) c.y0 = jy; if (jy > c.y1) c.y1 = jy;
      c.votes.set(owner[j], (c.votes.get(owner[j]) || 0) + 1);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = jx + dx, ny = jy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const k = ny * W + nx;
        if (ink[k] && comp[k] < 0) { comp[k] = c.id; stack.push(k); }
      }
    }
    c.owner = [...c.votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
    c.small = c.area < 0.022 * PX * PX && c.x1 - c.x0 < 0.3 * PX && c.y1 - c.y0 < 0.3 * PX;
    comps.push(c);
  }

  /* the body: every piece that is not a dot or a hamza, thinned */
  const body = new Uint8Array(W * H);
  for (let i = 0; i < ink.length; i++) if (ink[i] && !comps[comp[i]].small) body[i] = 1;
  const sk = body.slice();
  zhangSuen(sk, W, H);

  /* The marks: the ink the word has with its marks and has not without
     them, each piece given to the letter it sits on (drawing the word with
     its marks letter by letter, as for the letters). */
  const full = mask(units.map((u) => u.letter + u.marks).join(''));
  let shifted = 0;
  for (let i = 0; i < ink.length; i++) if (ink[i] && !full[i]) shifted++;
  if (shifted > 300) report.push(`the letters move when the marks are added (${shifted} px)`);
  const markInk = new Uint8Array(W * H);
  for (let i = 0; i < full.length; i++) if (full[i] && !ink[i]) markInk[i] = 1;
  const markOwner = new Int16Array(W * H).fill(-1);
  for (let k = 0; k < units.length; k++) {
    if (!units[k].marks) continue;
    const m = mask(units.slice(0, k + 1).map((u) => u.letter + u.marks).join('') + (units[k].left ? ZWJ : ''));
    for (let i = 0; i < m.length; i++) if (m[i] && markInk[i] && markOwner[i] < 0) markOwner[i] = k;
  }
  const mcomp = new Int32Array(W * H).fill(-1);
  const markPieces = [];
  for (let i = 0; i < markInk.length; i++) {
    if (!markInk[i] || mcomp[i] >= 0) continue;
    const c = { id: markPieces.length, pix: [], x0: W, x1: 0, y0: H, y1: 0, votes: new Map() };
    const stack = [i];
    mcomp[i] = c.id;
    while (stack.length) {
      const j = stack.pop();
      const jx = j % W, jy = (j - jx) / W;
      c.pix.push(j);
      if (jx < c.x0) c.x0 = jx; if (jx > c.x1) c.x1 = jx; if (jy < c.y0) c.y0 = jy; if (jy > c.y1) c.y1 = jy;
      if (markOwner[j] >= 0) c.votes.set(markOwner[j], (c.votes.get(markOwner[j]) || 0) + 1);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = jx + dx, ny = jy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const k = ny * W + nx;
        if (markInk[k] && mcomp[k] < 0) { mcomp[k] = c.id; stack.push(k); }
      }
    }
    if (c.pix.length < 40 || !c.votes.size) continue;
    c.owner = [...c.votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
    markPieces.push(c);
  }
  const MARK_NAMES = { 'َ': 'fatha', 'ُ': 'damma', 'ِ': 'kasra', 'ْ': 'sukoon', 'ّ': 'shadda', 'ً': 'fathatan', 'ٌ': 'dammatan', 'ٍ': 'kasratan', 'ٰ': 'dagger' };

  const strokes = [];
  const boxes = [];
  for (let k = 0; k < units.length; k++) {
    const u = units[k];
    const key = `${u.letter}.${u.form}`;
    /* this letter's own part of the center line, and its ink box */
    const mine = new Uint8Array(W * H);
    let bx0 = W, bx1 = 0, by0 = H, by1 = 0, count = 0;
    for (let i = 0; i < body.length; i++) {
      if (!body[i] || owner[i] !== k) continue;
      const x = i % W, y = (i - x) / W;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      if (sk[i]) { mine[i] = 1; count++; }
    }
    if (!count) { report.push(`${key}: no center line`); continue; }
    const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
    boxes.push({ k, key, x0: bx0, y0: by0, w: bw, h: bh });
    const ownSkel = [];
    for (let i = 0; i < mine.length; i++) if (mine[i]) ownSkel.push(i);
    const deg = (i) => {
      const x = i % W, y = (i - x) / W;
      let d = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && mine[ny * W + nx]) d++;
      }
      return d;
    };
    /* where the neighbor's line meets this one */
    const meet = (other) => {
      let best = -1, bd = Infinity;
      for (const i of ownSkel) {
        const x = i % W, y = (i - x) / W;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const j = ny * W + nx;
          if (sk[j] && owner[j] === other) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
        }
      }
      return best;
    };
    const ends = ownSkel.filter((i) => deg(i) <= 1);
    const at = (fx, fy) => snap(ownSkel, bx0 + fx * (bw - 1), by0 + fy * (bh - 1));
    const entry = u.right ? meet(k - 1) : -1;
    const exit = u.left ? meet(k + 1) : -1;
    const wanted = spec[key] || spec[u.letter] || null;
    const plans = wanted ? wanted : [['start', 'end']];
    plans.forEach((plan, si) => {
      const pts = plan.map((p) => {
        if (p === 'in') return entry >= 0 ? entry : null;
        if (p === 'top') return ownSkel.reduce((a, b) => (b < a ? b : a));
        if (p === 'out') return exit >= 0 ? exit : null;
        if (p === 'start') {
          if (entry >= 0) return entry;
          /* a free start: the top right end of the line */
          const cand = ends.length ? ends : ownSkel;
          return cand.reduce((a, b) => (score(b) > score(a) ? b : a));
        }
        if (p === 'end') {
          if (exit >= 0) return exit;
          return farthest(mine, W, H, entry >= 0 ? entry : (ends.length ? ends : ownSkel).reduce((a, b) => (score(b) > score(a) ? b : a)));
        }
        return at(p[0], p[1]);
      }).filter((p) => p !== null && p >= 0);
      if (pts.length < 2) { report.push(`${key}: stroke ${si + 1} has under two points`); return; }
      let path = [pts[0]];
      for (let j = 0; j + 1 < pts.length; j++) {
        const seg = shortest(mine, W, H, pts[j], pts[j + 1]) || shortest(sk, W, H, pts[j], pts[j + 1]);
        if (!seg) { report.push(`${key}: no way from point ${j} to ${j + 1}`); return; }
        path.push(...seg.slice(1));
      }
      let xy = path.map((i) => [i % W, (i - (i % W)) / W]);
      xy = smooth(xy, 9);
      /* thinning pulls a free end in by half the stroke's width: push it out to the ink's edge */
      const isBody = (x, y) => { const xi = Math.round(x), yi = Math.round(y); return xi >= 0 && yi >= 0 && xi < W && yi < H && body[yi * W + xi] && owner[yi * W + xi] === k; };
      const freeStart = !(plan[0] === 'in' || (plan[0] === 'start' && entry >= 0));
      const last = plan[plan.length - 1];
      const freeEnd = !(last === 'out' || (last === 'end' && exit >= 0));
      xy = extend(xy, isBody, 0.12 * PX, freeStart, freeEnd);
      xy = resample(xy, POINTS);
      strokes.push({ letter: k, kind: 'body', pts: xy.map(norm) });
    });

    /* its dots, lower first and right first, and the hamza */
    const small = comps.filter((c) => c.small && c.owner === k);
    if (HAMZA_ON.has(u.letter)) {
      for (const c of small) {
        const pix = [];
        for (let i = 0; i < ink.length; i++) if (comp[i] === c.id) pix.push(i);
        const hs = new Uint8Array(W * H);
        for (const i of pix) hs[i] = 1;
        zhangSuen(hs, W, H);
        const line = pix.filter((i) => hs[i]);
        const hdeg = (i) => { const x = i % W, y = (i - x) / W; let d = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if ((dx || dy) && hs[(y + dy) * W + x + dx]) d++; } return d; };
        const hEnds = line.filter((i) => hdeg(i) <= 1);
        /* the hamza is written from its head (the top right) round and down to its tail */
        const from = (hEnds.length ? hEnds : line).reduce((a, b) => (score(b) > score(a) ? b : a));
        const to = (hEnds.length ? hEnds : line).reduce((a, b) => (scoreEnd(b) > scoreEnd(a) ? b : a));
        const seg = shortest(hs, W, H, from, to);
        if (!seg || seg.length < 4) { strokes.push({ letter: k, kind: 'hamza', pts: [norm([c.sx / c.area, c.sy / c.area])] }); continue; }
        let xy = smooth(seg.map((i) => [i % W, (i - (i % W)) / W]), 5);
        const inHamza = (x, y) => { const xi = Math.round(x), yi = Math.round(y); return xi >= 0 && yi >= 0 && xi < W && yi < H && comp[yi * W + xi] === c.id; };
        xy = resample(extend(xy, inHamza, 0.05 * PX, true, true), 16);
        strokes.push({ letter: k, kind: 'hamza', pts: xy.map(norm) });
      }
    }
    else {
      const want = DOTS[u.letter] ?? small.length;
      let pieces = small.map((c) => ({ x: c.sx / c.area, y: c.sy / c.area, w: c.x1 - c.x0 + 1, h: c.y1 - c.y0 + 1, x0: c.x0, y0: c.y0 }));
      while (pieces.length < want && pieces.length) {
        pieces.sort((a, b) => b.w - a.w);
        const p = pieces.shift();
        if (want - pieces.length >= 3) {
          pieces.push({ ...p, x: p.x0 + p.w * 0.27, y: p.y0 + p.h * 0.72, w: p.w / 2 }, { ...p, x: p.x0 + p.w * 0.73, y: p.y0 + p.h * 0.72, w: p.w / 2 }, { ...p, x: p.x0 + p.w * 0.5, y: p.y0 + p.h * 0.25, w: p.w / 2 });
        }
        else pieces.push({ ...p, x: p.x0 + p.w * 0.27, w: p.w / 2 }, { ...p, x: p.x0 + p.w * 0.73, w: p.w / 2 });
      }
      if (pieces.length !== want) report.push(`${key}: expected ${want} dot(s), found ${pieces.length}`);
      pieces.sort((a, b) => (Math.abs(a.y - b.y) > 0.05 * PX ? b.y - a.y : b.x - a.x));
      for (const p of pieces) strokes.push({ letter: k, kind: 'dot', pts: [norm([p.x, p.y])] });
    }

    /* its marks, last: the shadda first (the piece whose center line has the
       most ends: its three prongs), then from the top down */
    const names = [...u.marks].map((ch) => MARK_NAMES[ch]).filter(Boolean);
    const onIt = markPieces.filter((c) => c.owner === k).sort((a, b) => a.y0 - b.y0);
    const prongs = (c) => {
      const own = new Uint8Array(W * H);
      for (const i of c.pix) own[i] = 1;
      zhangSuen(own, W, H);
      return c.pix.filter((i) => { if (!own[i]) return false; const x = i % W, y = (i - x) / W; let d = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && own[(y + dy) * W + x + dx]) d++; return d <= 1; }).length;
    };
    let ordered = onIt;
    if (names.includes('shadda') && onIt.length > 1) {
      const shadda = onIt.reduce((a, b) => (prongs(b) > prongs(a) ? b : a));
      ordered = [shadda, ...onIt.filter((c) => c !== shadda)];
    }
    if (names.length && !ordered.length) report.push(`${key}: its mark was not found`);
    ordered.forEach((c, n) => {
      const name = names.includes('shadda') && names.length > 1 ? (n === 0 ? 'shadda' : names.find((x) => x !== 'shadda')) : names[0];
      strokes.push({ letter: k, kind: 'mark', mark: name, pts: markStroke(c, name, key) });
    });
  }
  const dotR = comps.filter((c) => c.small).map((c) => Math.max(c.x1 - c.x0, c.y1 - c.y0) / 2 / box.h);

  return { word, text: bare, strokes, dotRadius: dotR.length ? round(dotR.reduce((a, b) => a + b, 0) / dotR.length) : 0, report, proof: proof(), debug: debug() };

  /* each letter's ink tinted, the center line dark, each letter's box with a grid at quarters */
  function debug() {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    const img = g.createImageData(W, H);
    const tints = [[255, 170, 170], [160, 200, 255], [160, 230, 170], [230, 180, 255], [255, 210, 140], [200, 200, 200]];
    for (let i = 0; i < W * H; i++) {
      const j = i * 4;
      let col = [255, 255, 255];
      if (ink[i]) col = owner[i] >= 0 ? tints[owner[i] % tints.length] : [120, 120, 120];
      if (sk[i]) col = [0, 0, 0];
      img.data[j] = col[0]; img.data[j + 1] = col[1]; img.data[j + 2] = col[2]; img.data[j + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.font = 'bold 22px sans-serif';
    for (const b of boxes) {
      g.strokeStyle = 'rgba(0,0,0,.5)';
      g.lineWidth = 1;
      g.strokeRect(b.x0, b.y0, b.w, b.h);
      g.strokeStyle = 'rgba(0,0,0,.18)';
      for (let q = 1; q < 4; q++) {
        g.beginPath(); g.moveTo(b.x0 + (b.w * q) / 4, b.y0); g.lineTo(b.x0 + (b.w * q) / 4, b.y0 + b.h); g.stroke();
        g.beginPath(); g.moveTo(b.x0, b.y0 + (b.h * q) / 4); g.lineTo(b.x0 + b.w, b.y0 + (b.h * q) / 4); g.stroke();
      }
      g.fillStyle = '#000';
      g.fillText(`${b.k} ${b.key}`, b.x0 + 2, b.y0 + b.h + 24 + (b.k % 2) * 24);
    }
    const m = 30;
    const crop = document.createElement('canvas');
    crop.width = Math.round(box.w + 2 * m);
    crop.height = Math.round(box.h + 2 * m + 60);
    crop.getContext('2d').drawImage(c, box.x - m, box.y - m, crop.width, crop.height, 0, 0, crop.width, crop.height);
    /* and each letter alone, twice as large, its box in tenths */
    const each = boxes.map((b) => {
      const z = 2, mm = 12;
      const one = document.createElement('canvas');
      one.width = (b.w + 2 * mm) * z;
      one.height = (b.h + 2 * mm) * z + 30;
      const o = one.getContext('2d');
      o.fillStyle = '#fff';
      o.fillRect(0, 0, one.width, one.height);
      o.imageSmoothingEnabled = false;
      o.drawImage(c, b.x0 - mm, b.y0 - mm, b.w + 2 * mm, b.h + 2 * mm, 0, 0, (b.w + 2 * mm) * z, (b.h + 2 * mm) * z);
      o.font = '12px sans-serif';
      for (let q = 0; q <= 10; q++) {
        const x = (mm + (b.w * q) / 10) * z, y = (mm + (b.h * q) / 10) * z;
        o.strokeStyle = q % 5 ? 'rgba(0,0,0,.12)' : 'rgba(200,0,0,.45)';
        o.beginPath(); o.moveTo(x, mm * z); o.lineTo(x, (mm + b.h) * z); o.stroke();
        o.beginPath(); o.moveTo(mm * z, y); o.lineTo((mm + b.w) * z, y); o.stroke();
        o.fillStyle = '#900';
        o.fillText((q / 10).toFixed(1), x - 8, (mm + b.h) * z + 14);
        o.fillText((q / 10).toFixed(1), 0, y + 4);
      }
      o.fillStyle = '#000';
      o.font = 'bold 14px sans-serif';
      o.fillText(b.key, 4, one.height - 4);
      return { key: b.key, url: one.toDataURL('image/png') };
    });
    return { word: crop.toDataURL('image/png'), each };
  }

  /* A mark's stroke: along its own center line, through its waypoints in
     trace-forms.json when it has them (mark.<name>, in the frame of the
     mark's own box); else from its top right end to its far end; a ring (the
     sukoon) once round from its top, toward the left; a tiny one a tap. */
  function markStroke(c, name, key) {
    const own = new Uint8Array(W * H);
    for (const i of c.pix) own[i] = 1;
    zhangSuen(own, W, H);
    const line = c.pix.filter((i) => own[i]);
    const cw = c.x1 - c.x0 + 1, ch = c.y1 - c.y0 + 1;
    if (line.length < 6 || Math.max(cw, ch) < 0.05 * PX) {
      const cx = c.pix.reduce((a, i) => a + (i % W), 0) / c.pix.length, cy = c.pix.reduce((a, i) => a + Math.floor(i / W), 0) / c.pix.length;
      return [norm([cx, cy])];
    }
    const mdeg = (i) => { const x = i % W, y = (i - x) / W; let d = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if ((dx || dy) && own[(y + dy) * W + x + dx]) d++; } return d; };
    const ends = line.filter((i) => mdeg(i) <= 1);
    const inMark = (x, y) => { const xi = Math.round(x), yi = Math.round(y); return xi >= 0 && yi >= 0 && xi < W && yi < H && mcomp[yi * W + xi] === c.id; };
    let xy = null;
    const wps = spec[`mark.${name}`];
    if (wps) {
      const pts = wps[0].map(([fx, fy]) => snap(line, c.x0 + fx * (cw - 1), c.y0 + fy * (ch - 1)));
      const path = [pts[0]];
      for (let j = 0; j + 1 < pts.length; j++) {
        const seg = shortest(own, W, H, pts[j], pts[j + 1]);
        if (!seg) { report.push(`${key}: no way along its ${name}`); break; }
        path.push(...seg.slice(1));
      }
      xy = path.map((i) => [i % W, (i - (i % W)) / W]);
    }
    else if (!ends.length) {
      /* a ring: once round from the top, toward the left */
      const cx = line.reduce((a, i) => a + (i % W), 0) / line.length, cy = line.reduce((a, i) => a + Math.floor(i / W), 0) / line.length;
      const at = (i) => { const a = (Math.atan2(Math.floor(i / W) - cy, (i % W) - cx) * 180) / Math.PI; return (((-90 - a) % 360) + 360) % 360; };
      xy = line.slice().sort((a, b) => at(a) - at(b)).map((i) => [i % W, (i - (i % W)) / W]);
      xy.push(xy[0]);
    }
    else {
      const from = ends.length > 1 ? ends.reduce((a, b) => (score(b) > score(a) ? b : a)) : farthest(own, W, H, ends[0]);
      const to = farthest(own, W, H, from);
      const seg = shortest(own, W, H, from, to);
      xy = seg.map((i) => [i % W, (i - (i % W)) / W]);
      if (ends.length) xy = extend(smooth(xy, 5), inMark, 0.04 * PX, ends.includes(from), ends.includes(to));
    }
    return resample(smooth(xy, 5), 20).map(norm);
  }

  function norm([x, y]) { return [round((x - box.x) / box.w), round((y - box.y) / box.h)]; }
  function round(v) { return Math.round(v * 1000) / 1000; }
  function score(i) { const x = i % W, y = (i - x) / W; return x - y; }
  function scoreEnd(i) { const x = i % W, y = (i - x) / W; return -x + y * 0.5; }
  function snap(list, x, y) {
    let best = list[0], bd = Infinity;
    for (const i of list) { const ix = i % W, iy = (i - ix) / W; const d = (ix - x) ** 2 + (iy - y) ** 2; if (d < bd) { bd = d; best = i; } }
    return best;
  }

  /* the word large in grey, each stroke colored, numbered and arrowed */
  function proof() {
    const S = 0.6;
    /* room for the marks above and below the letters */
    let fy0 = box.y, fy1 = box.y + box.h;
    for (let i = 0; i < full.length; i++) if (full[i]) { const y = Math.floor(i / W); if (y < fy0) fy0 = y; if (y > fy1) fy1 = y; }
    const up = (box.y - fy0) / box.h, down = (fy1 - box.y - box.h) / box.h;
    const pw = Math.round(box.w * S + 80), ph = Math.round(box.h * (1 + up + down) * S + 80);
    const c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, pw, ph);
    g.setTransform(S, 0, 0, S, 40 - box.x * S, 40 + up * box.h * S - box.y * S);
    g.font = `700 ${PX}px "${FONT}"`;
    g.direction = 'rtl';
    g.textAlign = 'right';
    g.fillStyle = '#d8d0c4';
    g.fillText(units.map((u) => u.letter + u.marks).join(''), X, Y);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const colors = ['#d9534f', '#2f6fbf', '#1f8a6a', '#8a4fbf', '#c07a00', '#444'];
    const P = ([x, y]) => [40 + x * box.w * S, 40 + (y + up) * box.h * S];
    strokes.forEach((st, si) => {
      const col = colors[si % colors.length];
      const pts = st.pts.map(P);
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 3;
      g.font = 'bold 15px sans-serif';
      if (pts.length === 1) {
        g.beginPath(); g.arc(pts[0][0], pts[0][1], 7, 0, Math.PI * 2); g.stroke();
        g.fillText(String(si + 1), pts[0][0] + 9, pts[0][1] - 6);
        return;
      }
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.beginPath(); g.arc(pts[0][0], pts[0][1], 6, 0, Math.PI * 2); g.fill();
      g.fillText(String(si + 1), pts[0][0] + 8, pts[0][1] - 8);
      for (let k = 2; k < pts.length - 1; k += 4) {
        const [ax, ay] = pts[k - 1], [bx, by] = pts[k + 1];
        const ang = Math.atan2(by - ay, bx - ax);
        const [px, py] = pts[k];
        g.beginPath();
        g.moveTo(px + 8 * Math.cos(ang), py + 8 * Math.sin(ang));
        g.lineTo(px + 8 * Math.cos(ang + 2.5), py + 8 * Math.sin(ang + 2.5));
        g.lineTo(px + 8 * Math.cos(ang - 2.5), py + 8 * Math.sin(ang - 2.5));
        g.fill();
      }
      const e = pts[pts.length - 1];
      g.fillStyle = '#000';
      g.beginPath(); g.arc(e[0], e[1], 3, 0, Math.PI * 2); g.fill();
    });
    return c.toDataURL('image/png');
  }

  /* the point of the line farthest from `from`, walking along it */
  function farthest(skel, w, h, from) {
    const seen = new Uint8Array(w * h);
    let q = [from], last = from;
    seen[from] = 1;
    while (q.length) {
      const next = [];
      for (const i of q) {
        last = i;
        const ix = i % w, iy = (i - ix) / w;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = ix + dx, ny = iy + dy;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const k = ny * w + nx;
          if (skel[k] && !seen[k]) { seen[k] = 1; next.push(k); }
        }
      }
      q = next;
    }
    return last;
  }

  function shortest(skel, w, h, from, to) {
    if (from === to) return [from];
    const prev = new Int32Array(w * h).fill(-1);
    const q = [from];
    prev[from] = from;
    let head = 0;
    while (head < q.length) {
      const i = q[head++];
      const ix = i % w, iy = (i - ix) / w;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = ix + dx, ny = iy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const k = ny * w + nx;
        if (!skel[k] || prev[k] >= 0) continue;
        prev[k] = i;
        if (k === to) {
          const path = [to];
          let c = to;
          while (c !== from) { c = prev[c]; path.push(c); }
          return path.reverse();
        }
        q.push(k);
      }
    }
    return null;
  }

  function extend(pts, isInk, max, atStart, atEnd) {
    if (pts.length < 4) return pts;
    const push = (from, toward) => {
      const dx = from[0] - toward[0], dy = from[1] - toward[1];
      const n = Math.hypot(dx, dy) || 1;
      const ux = dx / n, uy = dy / n;
      let lastIn = from;
      for (let s = 1; s <= max; s++) {
        const q = [from[0] + ux * s, from[1] + uy * s];
        if (!isInk(q[0], q[1])) break;
        lastIn = q;
      }
      return lastIn;
    };
    const out = [...pts];
    if (atStart) out.unshift(push(pts[0], pts[3]));
    if (atEnd) out.push(push(pts[pts.length - 1], pts[pts.length - 4]));
    return out;
  }

  function smooth(pts, win) {
    const h = Math.floor(win / 2);
    return pts.map((_, i) => {
      let sx = 0, sy = 0, c = 0;
      for (let k = i - h; k <= i + h; k++) if (k >= 0 && k < pts.length) { sx += pts[k][0]; sy += pts[k][1]; c++; }
      return [sx / c, sy / c];
    });
  }

  function resample(pts, count) {
    const d = [0];
    for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = d[d.length - 1];
    if (L === 0) return [pts[0]];
    const res = [];
    for (let k = 0; k < count; k++) {
      const t = (L * k) / (count - 1);
      let i = 1;
      while (i < d.length - 1 && d[i] < t) i++;
      const u = d[i] === d[i - 1] ? 0 : (t - d[i - 1]) / (d[i] - d[i - 1]);
      res.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]);
    }
    return res;
  }

  function zhangSuen(img, w, h) {
    let changed = true;
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : img[y * w + x]);
    while (changed) {
      changed = false;
      for (let pass = 0; pass < 2; pass++) {
        const del = [];
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          if (!img[y * w + x]) continue;
          const p2 = at(x, y - 1), p3 = at(x + 1, y - 1), p4 = at(x + 1, y), p5 = at(x + 1, y + 1), p6 = at(x, y + 1), p7 = at(x - 1, y + 1), p8 = at(x - 1, y), p9 = at(x - 1, y - 1);
          const b = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (b < 2 || b > 6) continue;
          const seq = [p2, p3, p4, p5, p6, p7, p8, p9, p2];
          let a = 0;
          for (let q = 0; q < 8; q++) if (seq[q] === 0 && seq[q + 1] === 1) a++;
          if (a !== 1) continue;
          if (pass === 0 ? p2 * p4 * p6 !== 0 || p4 * p6 * p8 !== 0 : p2 * p4 * p8 !== 0 || p2 * p6 * p8 !== 0) continue;
          del.push(y * w + x);
        }
        for (const i of del) img[i] = 0;
        if (del.length) changed = true;
      }
    }
  }
};
