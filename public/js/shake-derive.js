/* الْحُرُوفُ تَتَصَافَحُ: working a handshake out of the font's ink.

   derive(scene) gives the scene's rig: for each letter that comes (or goes),
   what was decided about the two letters that shake hands, in units of the
   letter size, so that it holds at any screen size:
   - a letter before the handshake and the same letter after it are laid over
     each other. The ink both have stays. Each piece only the first has
     leaves: the longest of them, when it is long, is the tail that turns
     into the arm; the others draw back into the letter. Each piece only the
     second has comes (a tooth, a joining stroke) and grows out of the
     letter. A piece that leaves right beside a piece that comes is one
     stroke that has shifted: those two melt into each other;
   - the tail's center line and thickness (thinning, and each point's
     distance to the paper), so that it can be redrawn bending;
   - the joining stroke's height and thickness at the cut between the two
     letters, so that an arm is exactly a stretched joining stroke;
   - a letter further off that the font reshapes when the newcomer comes.

   tools/make-letter-rigs.js runs this for every word of the activity and
   writes shapes/rigs.json; the page then never does this work itself (it
   falls back to it for a word the file does not hold, which is how a new
   word is tried on this computer before the tool is run). */
'use strict';
(() => {
  const ink = window.shakeInk;
  const { clamp, lerp, dilate, edt, components } = ink;
  const PX = 256;                 // the letter size everything is worked out at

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

  /* A walked line, smoothed and stepped evenly. */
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
    return { pts, len };
  }

  /* What is decided about one letter's change of shape: S before, D after,
     D lying dx to the right of where it stands in its own text. */
  /* how: for the few letters with a movement of their own (shake-special.js).
     how.claim: boxes [u0, v0, u1, v1] whose ink is taken out of these rules and drawn by how.actors;
     how.melt(kind, u, v): a piece (its middle at u, v) that must melt rather than grow or draw back. */
  function decide(S, D, dx, A, how = {}) {
    const px = A.px, o = ink.overlay(S, D, dx), { x0, y0, w, h, s, d } = o;
    for (const [u0, v0, u1, v1] of how.claim || []) {
      const ax = Math.max(0, Math.round(u0 * px + A.X - x0)), bx = Math.min(w, Math.round(u1 * px + A.X - x0)), ay = Math.max(0, Math.round(v0 * px + A.Y - y0)), by = Math.min(h, Math.round(v1 * px + A.Y - y0));
      for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) { s[y * w + x] = 0; d[y * w + x] = 0; }
    }
    const sWide = dilate(s, w, h, 2), dWide = dilate(d, w, h, 2);
    const gone = new Uint8Array(w * h), come = new Uint8Array(w * h), onlyS = new Uint8Array(w * h), onlyD = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      gone[i] = s[i] && !dWide[i] ? 1 : 0; come[i] = d[i] && !sWide[i] ? 1 : 0;
      onlyS[i] = s[i] && !d[i] ? 1 : 0; onlyD[i] = d[i] && !s[i] ? 1 : 0;
    }
    const least = Math.pow(0.045 * px, 2);
    const part = (raw, within) => {
      const { lab, comps } = components(raw, w, h);
      return comps.filter((c) => c.area >= least).sort((p, q) => q.area - p.area).slice(0, 26).map((c) => {
        const only = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) if (lab[i] === c.id) only[i] = 1;
        const wide = dilate(only, w, h, 3);
        for (let i = 0; i < w * h; i++) wide[i] = wide[i] && within[i] ? 1 : 0;
        return wide;
      });
    };
    const goneParts = part(gone, onlyS), comeParts = part(come, onlyD);
    const sks = thin(s, w, h), skd = thin(d, w, h), ds = edt(s, w, h), dd = edt(d, w, h);
    const em = (ch) => ch && ch.pts.map((p) => [Math.round((p.x - A.X) / px * 1e4) / 1e4, Math.round((p.y - A.Y) / px * 1e4) / 1e4, Math.round(p.r / px * 1e4) / 1e4]);
    let tail = null, tailPart = -1;
    goneParts.forEach((m, k) => {
      const ch = tidy(walk(sks, ds, m, w, h), x0, y0);
      if (ch && ch.len >= 0.3 * px && (!tail || ch.len > tail.len)) { tail = ch; tailPart = k; }
    });
    const comes = [];
    for (const m of comeParts) { const ch = tidy(walk(skd, dd, m, w, h), x0, y0); if (ch) comes.push(em(ch)); }
    /* which pieces melt: most of the piece lies right beside a piece of the other kind */
    const near = Math.max(4, Math.round(0.08 * px));
    const outside = (parts, skipK) => { const m = new Uint8Array(w * h).fill(1); parts.forEach((q, k) => { if (k !== skipK) for (let i = 0; i < w * h; i++) if (q[i]) m[i] = 0; }); return m; };
    const toLeave = edt(outside(goneParts, tailPart), w, h), toCome = edt(outside(comeParts, -1), w, h);
    const melts = (parts, dist, skipK, kind) => parts.map((q, k) => {
      if (k === skipK) return false;
      let n = 0, close = 0, sx = 0, sy = 0;
      for (let i = 0; i < w * h; i++) if (q[i]) { n++; sx += i % w; sy += Math.floor(i / w); if (dist[i] <= near) close++; }
      if (n && how.melt && how.melt(kind, (sx / n + x0 - A.X) / px, (sy / n + y0 - A.Y) / px)) return true;
      return n > 0 && close > 0.5 * n;
    });
    const ids = (parts) => { const id = new Int16Array(w * h).fill(-1); parts.forEach((m, k) => { for (let i = 0; i < w * h; i++) if (m[i] && id[i] < 0) id[i] = k; }); return ink.pack(id); };
    return {
      f: [(x0 - A.X) / px, (y0 - A.Y) / px, w, h], leave: ids(goneParts), come: ids(comeParts), nLeave: goneParts.length, nCome: comeParts.length,
      tail: em(tail), tailPart, comes, meltLeave: melts(goneParts, toCome, tailPart, 'leave'), meltCome: melts(comeParts, toLeave, -1, 'come'),
      claim: how.claim || null, actors: how.actors || null, ownDots: Boolean(how.ownDots),
    };
  }

  /* The joining stroke between two letters of a drawn word, read where their ink really meets: where it is (x),
     its middle height (y) and half its thickness (r), in the word's own frame. first is read first (it stands on
     the right), second after it. The cut is not simply the second letter's right edge: the head of ـع, the hat of
     ـح or the flag of a kaf can hang over the joining stroke, further right than the stroke's own end. So every
     row is searched for a point of the second letter with the first letter's ink right beside it, and the
     tallest unbroken run of such rows is the cut. */
  function joinAt(first, second, px) {
    const has = (L, x, y) => { const cx = x - L.x0, cy = y - L.y0; return cx >= 0 && cy >= 0 && cx < L.w && cy < L.h && L.main[cy * L.w + cx] === 1; };
    const rows = [];
    for (let cy = 0; cy < second.h; cy++) {
      const y = second.y0 + cy;
      let at = null;
      for (let cx = second.w - 1; cx >= 0 && at === null; cx--) {
        if (!second.main[cy * second.w + cx]) continue;
        const x = second.x0 + cx;
        if (has(first, x + 1, y) || has(first, x + 2, y)) at = x + 1;
      }
      if (at !== null) rows.push({ y, x: at });
    }
    let best = [], run = [];
    for (const r of rows) {
      if (run.length && r.y !== run[run.length - 1].y + 1) { if (run.length > best.length) best = run; run = []; }
      run.push(r);
    }
    if (run.length > best.length) best = run;
    if (best.length >= 3 && best.length <= 0.3 * px) {
      const xs = best.map((r) => r.x).sort((p, q) => p - q);
      return { x: xs[Math.floor(xs.length / 2)], y: (best[0].y + best[best.length - 1].y) / 2, r: best.length / 2 };
    }
    /* the two do not touch along a clean run (it should not happen for letters that join): the second letter's right edge */
    let edge = 0;
    for (let cx = second.w - 1; cx >= 0 && !edge; cx--) for (let cy = 0; cy < second.h; cy++) if (second.main[cy * second.w + cx]) { edge = cx; break; }
    return { x: second.x0 + edge + 1, y: second.y0 + second.h / 2, r: 0.055 * px };
  }

  /* The letters of each move of a scene, read at the working size: the letter already standing before (So) and
     after (Do), the newcomer alone (iso) and in the word (Dn), and how each pair lies over each other. */
  function letters(scene) {
    const us = ink.units(scene.word), px = PX, A = ink.analyser(px, us.length);
    const { states, moves } = ink.course(scene.order, scene.then);
    const parts = states.map((st) => ink.split(A, us.slice(st.a, st.b + 1), false).letters);
    const width = (st) => A.width(us.slice(st.a, st.b + 1).map((u) => u.base).join(''));
    const list = moves.map((m) => {
      const old = states[m.small], neu = states[m.big], po = parts[m.small], pn = parts[m.big];
      const nb = m.end ? old.b : old.a, single = old.a === old.b;
      const So = po[nb - old.a], Do = pn[nb - neu.a];
      /* The letters already there do not move when one comes: a text that grows at its end keeps its right edge,
         one that grows at its start keeps its left edge. A letter standing all alone is free to stand where its
         body will be in the word, so that only what differs moves. */
      const dxO = single ? ink.alignDx(So, Do) : (m.end ? 0 : Math.round(width(neu) - width(old)));
      const iso = ink.split(A, [us[m.i]], false).letters[0], Dn = pn[m.i - neu.a], dxN = ink.alignDx(iso, Dn);
      const first = m.end ? us[nb] : us[m.i], second = m.end ? us[m.i] : us[nb];
      /* which shapes: 0 alone, 1 at the start, 2 in the middle, 3 at the end of a run of joined letters */
      const shape = (st, i) => { const r = i > st.a && ink.joins(us[i - 1], us[i]), l = i < st.b && ink.joins(us[i], us[i + 1]); return r ? (l ? 2 : 3) : (l ? 1 : 0); };
      return { m, old, neu, po, pn, nb, single, So, Do, dxO, iso, Dn, dxN, joined: ink.joins(first, second), hostBase: us[nb].base, guestBase: us[m.i].base, hostShapes: [shape(old, nb), shape(neu, nb)], guestShapes: [0, shape(neu, m.i)] };
    });
    return { us, A, px, states, moves, list };
  }

  function derive(scene) {
    const { A, px, list } = letters(scene);
    const steps = list.map((t) => {
      const { m, old, neu, po, pn, nb, So, Do, dxO, iso, Dn, dxN } = t;
      const step = { joined: t.joined, isoAlign: dxN / px, oldAlign: t.single ? dxO / px : null, others: [] };
      if (step.joined) {
        const special = window.shakeSpecial;
        step.host = (special && special.decide(t.hostBase, t.hostShapes, So, Do, dxO, A, step)) || decide(So, Do, dxO, A);
        step.guest = (special && special.decide(t.guestBase, t.guestShapes, iso, Dn, dxN, A, step)) || decide(iso, Dn, dxN, A);
        const J = m.end ? joinAt(Do, Dn, px) : joinAt(Dn, Do, px);
        step.join = [(J.x - A.X) / px, (J.y - A.Y) / px, J.r / px];
      }
      /* how much of a shape's ink the other shape does not have (0 to 1) */
      const unlike = (Su, Du, dx) => {
        let differ = 0, area = 0;
        for (let y = 0; y < Su.h; y++) for (let x = 0; x < Su.w; x++) {
          if (!Su.main[y * Su.w + x]) continue;
          area++;
          const dxp = x + Su.x0 - dx - Du.x0, dyp = y + Su.y0 - Du.y0;
          if (dxp < 0 || dyp < 0 || dxp >= Du.w || dyp >= Du.h || !Du.main[dyp * Du.w + dxp]) differ++;
        }
        return area ? differ / area : 0;
      };
      /* a letter that comes to stand beside the others without joining may still have another shape there than alone (ه) */
      if (!step.joined) step.reshape = unlike(iso, Dn, dxN) > 0.03 || unlike(Dn, iso, -dxN) > 0.03;
      /* a letter further off may change a little too when one comes (the font shapes a letter by its neighbors),
         or have its dots moved to make room for a neighbor's */
      for (let u = old.a; u <= old.b; u++) {
        if (u === nb && step.joined) continue;
        const Su = po[u - old.a], Du = pn[u - neu.a];
        const differ = unlike(Su, Du, dxO), area = 1;
        const center = (L) => { let a = 0, sx = 0, sy = 0; for (const c of L.dots) { a += c.area; sx += c.cx * c.area; sy += c.cy * c.area; } return a ? { x: L.x0 + sx / a, y: L.y0 + sy / a } : null; };
        const cs = center(Su), cd = center(Du);
        const dotsMove = Boolean(cs) !== Boolean(cd) || (cs && cd && Math.hypot(cd.x + dxO - cs.x, cd.y - cs.y) > 0.006 * px);
        const changes = differ > 0.03 * area;
        if (changes || dotsMove) step.others.push({ u, dec: changes ? decide(Su, Du, dxO, A) : null });
      }
      return step;
    });
    A.forget();
    return { v: 1, px, word: scene.word, order: scene.order, then: scene.then || [], steps };
  }

  window.shakeDerive = { derive, letters, PX, thin, walk, tidy, decide, joinAt, em: (ch, A) => ch.pts.map((p) => [Math.round((p.x - A.X) / A.px * 1e4) / 1e4, Math.round((p.y - A.Y) / A.px * 1e4) / 1e4, Math.round(p.r / A.px * 1e4) / 1e4]) };
})();
