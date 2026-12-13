/* الْحُرُوفُ تَتَصَافَحُ: letters meet, shake hands and fuse into the joined
   word, each keeping its own color (the father's idea, 2026-12-05; the plan
   is docs/letter-shapes-plan.md). This file draws; shake-ink.js reads the
   font's ink and shake-derive.js (or shapes/rigs.json, written from it)
   says what was decided about each handshake.

   What a handshake shows:
   1. the new letter comes and stands a little way off;
   2. each of the two takes the shape it has in the word: the first letter's
      tail turns to lie level with the line and reaches out, long, with a
      hand at its end; a part the new shape gains grows out of the letter; a
      part it drops draws back into it; a stroke that only shifts melts from
      one place to the other; the dots go to their place in the new shape
      and no further; the other letter holds out an arm from its side;
   3. the hands hold and shake (a chime, three gold sparks);
   4. the arms draw in, the letters come together, the hands melt into the
      joining stroke.
   A letter already standing never moves when another comes. At rest the
   real glyphs are shown; only what moves is redrawn. A letter that goes
   away again is the same handshake played backward.

   For the games (the father, 2026-12-10) a play can wait for the child's
   finger: play(scene, how) with how.mode 'turn' puts each next letter on a
   shelf under the line, alone and breathing, until he drags it up or taps
   it; 'build' puts all the word's letters there at once, shuffled and in
   plain ink, to be brought on in reading order (one out of turn wobbles,
   options.wrong() is called and it goes back; after two misses the right
   one breathes), and with how.scatter the joined word is first seen to come
   apart into them. how.speed quickens the pace; how.line, how.size and
   how.shelf place the line, the letters' size and the shelf by shares of
   the stage. While a letter is waited for, the place it is to stand in
   shows as a dashed gold outline with an arrow running up to it.
   options.pick() is called when the right letter is taken, options.chime()
   at each handshake unless how.quiet. show(scene, {lit}) draws the joined word standing still in
   pale ink with one letter in its color.

   shake.create(canvas, options) gives a stage: play(scene) (a Promise of the
   whole word standing with its marks), stop(), resize(); for a script,
   manual() and advance(ms) hold the clock, and jumps keeps how much each
   last moving frame differs from the real joined glyphs that replace it: a
   letter drawn in the wrong place shows there as a large number. */
'use strict';
(() => {
  const ink = window.shakeInk;
  const { clamp, lerp, thetaAt, radiusAt } = ink;
  const COLORS = ['#1c6dd0', '#e8590c', '#2f9e44', '#9c36b5', '#d6336c'];
  const PAPER = '#FEF9EF', RULE = '#E6D3B3', GOLD = '#C98A45', INK = '#4A3424', PALE = '#C9BBA6';
  /* seconds: the first letter comes; a look; a letter comes; it stands; the shapes change; the hands shake;
     the letters come together; a rest; a letter comes to stand beside; the marks come on */
  const PACE = { pop: 0.55, look: 0.6, come: 0.9, stand: 0.45, change: 1.6, shake: 1.25, fuse: 1.4, rest: 0.8, beside: 0.9, marks: 0.6 };
  const STOP = new Error('stopped');

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const back = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };

  function create(stage, options = {}) {
    const g = stage.getContext('2d');
    const rigFor = options.rig || ((scene) => window.shakeDerive.derive(scene));
    let CW = 0, CH = 0, run = 0, manual = null, live = null;       // live: the wait for the child's finger, while there is one
    const api = { jumps: [], joints: [], error: null, last: null, done: false, took: [], now: null };   // now: for a script, which move and which of its five pictures is on, and how far

    /* ---------- drawings of a letter ---------- */

    function paint(L, color, keep) {
      const c = sheet(L.w, L.h), cx = c.getContext('2d'), img = cx.createImageData(L.w, L.h), d = img.data, [r, gg, b] = rgb(color);
      for (let i = 0; i < L.w * L.h; i++) {
        if (!L.a[i] || !keep(i)) continue;
        d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = L.a[i];
      }
      cx.putImageData(img, 0, 0);
      return { c, x: L.x0, y: L.y0 };
    }
    const whole = (L, color) => paint(L, color, () => true);
    const mainOnly = (L, color) => paint(L, color, (i) => L.own[i] >= 0 && !L.comps[L.own[i]].small);

    /* A letter's change of shape as two drawings. body: the ink that is the
       same before and after. change: everything else, which can be shown at
       any moment: set(p), p from 0 (the letter as it was) to 1 (as it will
       be, exactly). A piece that comes grows from the letter outward, and
       first; a piece that leaves draws back into it, a little later, so the
       letter is never in bits in between; a stroke that shifts melts from
       its old place to its new one (each point by how deep it lies in the
       old shape and in the new). `skip` is the piece drawn as the arm. */
    function layers(dec, color, skip) {
      const { w, h } = dec, n = w * h, [r, gg, b] = rgb(color), px = dec.px;
      const kindOf = new Int8Array(n).fill(-1);
      let count = 0, x0 = w, y0 = h, x1 = -1, y1 = -1, zx0 = w, zy0 = h, zx1 = -1, zy1 = -1;
      for (let i = 0; i < n; i++) {
        const sa = dec.sa[i], da = dec.da[i];
        if ((!sa && !da) || (dec.taken && dec.taken[i])) continue;
        const out = dec.leave.id[i], inn = dec.come.id[i];
        let k = -1;
        if (inn >= 0 && !dec.meltCome[inn]) k = 1;
        else if (out >= 0 && (out === skip || !dec.meltLeave[out])) k = out === skip ? 3 : 2;
        else if (sa !== da) k = 0;
        if (k < 0) continue;
        kindOf[i] = k; count++;
        const x = i % w, y = (i - x) / w;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (k === 0) { if (x < zx0) zx0 = x; if (x > zx1) zx1 = x; if (y < zy0) zy0 = y; if (y > zy1) zy1 = y; }
      }
      const bc = sheet(w, h), bx = bc.getContext('2d'), bimg = bx.createImageData(w, h), bd = bimg.data;
      for (let i = 0; i < n; i++) {
        if (kindOf[i] >= 0 || !dec.sa[i] || dec.sa[i] !== dec.da[i] || (dec.taken && dec.taken[i])) continue;
        bd[i * 4] = r; bd[i * 4 + 1] = gg; bd[i * 4 + 2] = b; bd[i * 4 + 3] = dec.sa[i];
      }
      bx.putImageData(bimg, 0, 0);
      const body = { c: bc, x: dec.x0, y: dec.y0 };
      if (!count) return { body, change: { c: null, set() {} } };

      const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
      const c = sheet(cw, ch), cx = c.getContext('2d'), img = cx.createImageData(cw, ch), data = img.data;
      const src = new Int32Array(count), at = new Int32Array(count), kinds = new Uint8Array(count), far = new Float32Array(count), span = new Float32Array(count);
      const sdS = new Float32Array(count), sdD = new Float32Array(count), cS = new Float32Array(count), cD = new Float32Array(count);
      /* how deep each melting point lies in the old shape and in the new (negative inside the ink) */
      let depth = null;
      if (zx1 >= 0) {
        const M = Math.round(0.25 * px), qx0 = Math.max(0, zx0 - M), qy0 = Math.max(0, zy0 - M), qx1 = Math.min(w - 1, zx1 + M), qy1 = Math.min(h - 1, zy1 + M);
        const qw = qx1 - qx0 + 1, qh = qy1 - qy0 + 1, sIn = new Uint8Array(qw * qh), sOut = new Uint8Array(qw * qh), dIn = new Uint8Array(qw * qh), dOut = new Uint8Array(qw * qh);
        for (let y = 0; y < qh; y++) for (let x = 0; x < qw; x++) {
          const i = (qy0 + y) * w + qx0 + x, j = y * qw + x;
          sIn[j] = dec.s[i]; sOut[j] = dec.s[i] ? 0 : 1; dIn[j] = dec.d[i]; dOut[j] = dec.d[i] ? 0 : 1;
        }
        const a1 = ink.edt(sIn, qw, qh), a2 = ink.edt(sOut, qw, qh), b1 = ink.edt(dIn, qw, qh), b2 = ink.edt(dOut, qw, qh);
        depth = (i) => { const x = i % w - qx0, y = Math.floor(i / w) - qy0, j = y * qw + x; return [dec.s[i] ? 0.5 - a1[j] : a2[j] - 0.5, dec.d[i] ? 0.5 - b1[j] : b2[j] - 0.5]; };
      }
      let m = 0;
      for (let i = 0; i < n; i++) {
        const k = kindOf[i];
        if (k < 0) continue;
        const x = i % w, y = (i - x) / w, p = (y - y0) * cw + x - x0;
        src[m] = i; at[m] = p * 4 + 3; kinds[m] = k;
        data[p * 4] = r; data[p * 4 + 1] = gg; data[p * 4 + 2] = b;
        if (k === 1) { far[m] = dec.come.far[i]; span[m] = dec.come.top[dec.come.id[i]] + 1; }
        else if (k === 2 || k === 3) { far[m] = dec.leave.far[i]; span[m] = dec.leave.top[dec.leave.id[i]] + 1; }
        else {
          const [ds, dd] = depth(i);
          sdS[m] = ds; sdD[m] = dd;
          cS[m] = dec.sa[i] - clamp(0.5 - ds) * 255; cD[m] = dec.da[i] - clamp(0.5 - dd) * 255;
        }
        m++;
      }
      const change = { c, x: dec.x0 + x0, y: dec.y0 + y0, p: -1 };
      change.set = (p) => {
        if (p === change.p) return;
        change.p = p;
        const all = ease(clamp(p)), comes = ease(clamp(p / 0.6)), leaves = ease(clamp((p - 0.35) / 0.65)), wa = Math.pow(1 - all, 8), wb = Math.pow(all, 8);
        for (let q = 0; q < count; q++) {
          const i = src[q], kind = kinds[q], sa = dec.sa[i], da = dec.da[i];
          let alpha;
          if (kind === 0) alpha = Math.abs(sdS[q] - sdD[q]) < 1.5 ? sa + (da - sa) * all : clamp(0.5 - (sdS[q] + (sdD[q] - sdS[q]) * all)) * 255 + cS[q] * wa + cD[q] * wb;
          else if (kind === 3) alpha = da * all;
          else {
            const pad = 1 / span[q], front = (kind === 1 ? comes : 1 - leaves) * (1 + 2 * pad) - pad;
            const shown = clamp((front - far[q]) * span[q] / 2 + 0.5);      // a front about two pixels soft
            alpha = kind === 1 ? Math.max(sa * (1 - comes), da * shown) : Math.max(sa * shown, da * leaves);
          }
          data[at[q]] = alpha;
        }
        cx.putImageData(img, 0, 0);
      };
      change.set(0);
      return { body, change };
    }

    /* A letter's dots (or its small hamza), all together: they keep their
       places to each other and travel as one. */
    function dotGroup(L, color) {
      if (!L.dots.length) return null;
      let area = 0, sx = 0, sy = 0;
      for (const c of L.dots) { area += c.area; sx += c.cx * c.area; sy += c.cy * c.area; }
      return { bmp: paint(L, color, (i) => L.own[i] >= 0 && L.comps[L.own[i]].small && !L.comps[L.own[i]].speck), cx: L.x0 + sx / area, cy: L.y0 + sy / area };
    }

    /* One shape melting into another (their ink, a and b, in one frame): each point by how deep it lies in the
       first shape and in the second, so a stroke slides from its old place to its new one. set(t), t from 0 to 1. */
    function melting(a, b, w, h, color) {
      const n = w * h, [r, gg, bl] = rgb(color), binA = new Uint8Array(n), outA = new Uint8Array(n), binB = new Uint8Array(n), outB = new Uint8Array(n);
      for (let i = 0; i < n; i++) { binA[i] = a[i] >= 128 ? 1 : 0; outA[i] = binA[i] ? 0 : 1; binB[i] = b[i] >= 128 ? 1 : 0; outB[i] = binB[i] ? 0 : 1; }
      const a1 = ink.edt(binA, w, h), a2 = ink.edt(outA, w, h), b1 = ink.edt(binB, w, h), b2 = ink.edt(outB, w, h);
      const c = sheet(w, h), cx = c.getContext('2d'), img = cx.createImageData(w, h), data = img.data, list = [];
      for (let i = 0; i < n; i++) if (a[i] || b[i]) { list.push(i); data[i * 4] = r; data[i * 4 + 1] = gg; data[i * 4 + 2] = bl; }
      const m = list.length, at = new Int32Array(list), dA = new Float32Array(m), dB = new Float32Array(m), cA = new Float32Array(m), cB = new Float32Array(m);
      for (let q = 0; q < m; q++) {
        const i = at[q];
        dA[q] = binA[i] ? 0.5 - a1[i] : a2[i] - 0.5; dB[q] = binB[i] ? 0.5 - b1[i] : b2[i] - 0.5;
        cA[q] = a[i] - clamp(0.5 - dA[q]) * 255; cB[q] = b[i] - clamp(0.5 - dB[q]) * 255;
      }
      const layer = { c, t: -1 };
      layer.set = (t) => {
        if (t === layer.t) return;
        layer.t = t;
        const e = ease(clamp(t));
        /* the soft edge of each shape is put back only near that end, or it would trace the old outline inside the moving shape */
        const wa = Math.pow(1 - e, 8), wb = Math.pow(e, 8);
        for (let q = 0; q < m; q++) {
          const i = at[q];
          data[i * 4 + 3] = Math.abs(dA[q] - dB[q]) < 1.5 ? a[i] + (b[i] - a[i]) * e : clamp(0.5 - (dA[q] + (dB[q] - dA[q]) * e)) * 255 + cA[q] * wa + cB[q] * wb;
        }
        cx.putImageData(img, 0, 0);
      };
      return layer;
    }

    /* the ink of a letter's change that one of its own movements draws, as it was (alpha: dec.csa) or will be (dec.cda) */
    function inkOf(dec, alpha, color) {
      const c = sheet(dec.w, dec.h), cx = c.getContext('2d'), img = cx.createImageData(dec.w, dec.h), d = img.data, [r, gg, b] = rgb(color);
      for (let i = 0; i < dec.w * dec.h; i++) if (alpha[i]) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = alpha[i]; }
      cx.putImageData(img, 0, 0);
      return { c, x: dec.x0, y: dec.y0 };
    }
    /* A letter's own movement, as a drawing of p (0: as it was, 1: as it will be) at a place on the stage.
       spin: the ه between two letters; its two loops, side by side, turn a quarter turn to stand one above the
         other, and become the new shape.
       kaf: the hamza of ك flattens into a bar, the bar rises to the top of the upright and lands there pointing
         right, and under its weight the upright bends over to the left while the bar tilts up: كـ. */
    function actor(a, dec, color, hamza, OY, put) {
      const S = inkOf(dec, dec.csa, color), D = inkOf(dec, dec.cda, color);
      if (a.type === 'spin') {
        /* the old shape turned a quarter turn about its middle and set where the new shape's middle is (a quarter
           turn moves whole pixels, so nothing is lost), in a frame with room around it; then that melts into the new shape */
        const P = Math.round(0.3 * dec.px), w = dec.w + 2 * P, h = dec.h + 2 * P, cw = a.turn > 0 ? 1 : -1;
        const fx = a.from.x - dec.x0, fy = a.from.y - dec.y0, tx = a.to.x - dec.x0 + P, ty = a.to.y - dec.y0 + P;
        const turnedInk = new Uint8Array(w * h), goal = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const sx = Math.round(fx + cw * (y - ty)), sy = Math.round(fy - cw * (x - tx));
          if (sx >= 0 && sy >= 0 && sx < dec.w && sy < dec.h) turnedInk[y * w + x] = dec.csa[sy * dec.w + sx];
          const gx = x - P, gy = y - P;
          if (gx >= 0 && gy >= 0 && gx < dec.w && gy < dec.h) goal[y * w + x] = dec.cda[gy * dec.w + gx];
        }
        const melt = melting(turnedInk, goal, w, h, color);
        return (p, at) => {
          if (p >= 1) { put(D, at); return; }
          if (p < 0.5) {
            const e = ease(p / 0.5);
            g.save(); g.translate(lerp(a.from.x, a.to.x, e) + at, lerp(a.from.y, a.to.y, e) + OY); g.rotate(a.turn * e); g.drawImage(S.c, S.x - a.from.x, S.y - a.from.y); g.restore();
          } else { melt.set(clamp((p - 0.5) / 0.38)); g.drawImage(melt.c, Math.round(at + dec.x0 - P), OY + dec.y0 - P); }
        };
      }
      const near = (ref, th) => th + 2 * Math.PI * Math.round((ref - th) / (2 * Math.PI));
      const h = a.hamza, top = a.stem.end;
      return (p, at) => {
        if (p >= 1) { put(D, at); return; }
        const s1 = ease(clamp(p / 0.2)), s2 = ease(clamp((p - 0.22) / 0.26)), s3 = ease(clamp((p - 0.5) / 0.4)), s4 = clamp((p - 0.9) / 0.1);
        /* the upright: its own ink until the bar is on its way, then a line that can bend */
        const stem = arm({ x: lerp(a.stem.base.x, a.low.base.x, s3) + at, y: lerp(a.stem.base.y, a.low.base.y, s3) + OY },
          (u) => { const from = thetaAt(a.stem, u); return lerp(from, near(from, thetaAt(a.low, u)), s3); }, (u) => lerp(radiusAt(a.stem, u), radiusAt(a.low, u), s3), lerp(a.stem.len, a.low.len, s3), 24);
        if (p < 0.5) put(S, at);
        if (p >= 0.3) drawArm(stem, color);
        /* the hamza flattens into a bar, rises to the top of the upright, and rides it as it bends */
        const elbow = stem[stem.length - 1], lies = { x: h.x - h.half * s1 + at, y: h.y + OY }, landed = { x: top.x + at, y: top.y + OY };
        const base = s3 > 0 ? elbow : { x: lerp(lies.x, landed.x, s2), y: lerp(lies.y, landed.y, s2) };
        const len = lerp(lerp(2 * h.half * s1, 0.7 * a.flag.len, s2), a.flag.len, s3);
        if (hamza && s1 < 1) put(hamza, at, 1 - s1);
        if (len > 1) drawArm(arm(base, (u) => lerp(0, near(0, thetaAt(a.flag, u)), s3), (u) => lerp(lerp(h.r, 0.75 * radiusAt(a.flag, u), s2), radiusAt(a.flag, u), s3), len, 16), color);
        if (s4 > 0) put(D, at, s4);
      };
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
    /* flat: the line starts with a flat end (an arm where it leaves its letter: a round end would show beside the
       letter's own ink there). span: the stretch of the stage, from x to x, it may be drawn in (an arm stops dead
       at the line where the two letters' arms meet, so that no color lies over the other). */
    function drawArm(pts, color, flat, span) {
      g.save();
      g.strokeStyle = color; g.fillStyle = color; g.lineCap = 'round';
      if (span) { g.beginPath(); g.rect(span[0], 0, span[1] - span[0], CH); g.clip(); }
      if (flat) {
        /* everything but the half circle behind the line's first point may be drawn */
        const a = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x), r = pts[0].r * 1.4 + 2;
        g.beginPath(); g.rect(0, 0, CW, CH);
        g.moveTo(pts[0].x + r * Math.cos(a + Math.PI / 2), pts[0].y + r * Math.sin(a + Math.PI / 2));
        g.arc(pts[0].x, pts[0].y, r, a + Math.PI / 2, a + 3 * Math.PI / 2); g.closePath();
        g.clip('evenodd');
      }
      for (let i = 0; i + 1 < pts.length; i++) {
        g.lineWidth = pts[i].r + pts[i + 1].r;
        g.beginPath(); g.moveTo(pts[i].x, pts[i].y); g.lineTo(pts[i + 1].x, pts[i + 1].y); g.stroke();
      }
      g.restore();
    }
    /* A small glove at the end of an arm: a palm, a thumb on top, and a pale
       edge all round, so that two hands holding each other stay two to the eye. */
    function drawHand(x, y, dir, R, color, s) {
      const r = R * s;
      if (s < 0.1) return;
      const up = Math.cos(dir) >= 0 ? -1 : 1;
      g.save();
      g.translate(x, y); g.rotate(dir);
      g.lineCap = 'round';
      const shape = (grow, col) => {
        g.strokeStyle = col;
        g.lineWidth = 1.9 * r + grow; g.beginPath(); g.moveTo(0.55 * r, 0); g.lineTo(1.25 * r, 0); g.stroke();
        g.lineWidth = 0.66 * r + grow; g.beginPath(); g.moveTo(0.5 * r, up * 0.72 * r); g.lineTo(1.0 * r, up * 1.3 * r); g.stroke();
      };
      if (s > 0.5) shape(0.3 * r * clamp((s - 0.5) / 0.2), PAPER);      // the pale edge goes first as a hand lets go: no ring is left behind
      shape(0, color);
      if (s > 0.6) {
        g.strokeStyle = PAPER; g.lineWidth = Math.max(1.2, 0.11 * r);
        for (const k of [-0.33, 0.33]) { g.beginPath(); g.moveTo(1.55 * r, k * r); g.lineTo(2.02 * r, k * r); g.stroke(); }
      }
      g.restore();
    }

    /* ---------- a scene, made ready ---------- */

    function prepare(scene, how = {}) {
      const us = ink.units(scene.word), { states, moves } = ink.course(scene.order, scene.then);
      const most = Math.max(...states.map((s) => s.b - s.a + 1));
      const px = Math.floor(Math.min(CW / (most * 0.95 + 1.9), CH * (how.size || 0.33)));
      const A = ink.analyser(px, us.length), rig = rigFor(scene);
      const bare = (st) => us.slice(st.a, st.b + 1).map((u) => u.base).join('');
      const width = (st) => A.width(bare(st));
      const kept = states.map(() => null);
      const parts = (k) => kept[k] || (kept[k] = ink.split(A, us.slice(states[k].a, states[k].b + 1), false).letters);
      /* Where each text stands. The longest stands in the middle of the stage; the letters already there do not
         move when one comes or goes: a text that grows at its end keeps its right edge, one that grows at its
         start keeps its left edge; a letter all alone stands where its body will be in the word. */
      const off = states.map(() => 0);
      let big = 0;
      states.forEach((s, k) => { if (s.b - s.a >= states[big].b - states[big].a) big = k; });
      off[big] = Math.round(CW / 2 - (A.X - width(states[big]) / 2));
      const rel = (j) => {                      // off[small] - off[big]
        const m = moves[j], sm = states[m.small];
        if (sm.a === sm.b) return -Math.round(rig.steps[j].oldAlign * px);
        return m.end ? 0 : -Math.round(width(states[m.big]) - width(sm));
      };
      for (let j = big - 1; j >= 0; j--) off[j] = moves[j].small === j ? off[j + 1] + rel(j) : off[j + 1] - rel(j);
      for (let j = big; j < moves.length; j++) off[j + 1] = moves[j].small === j + 1 ? off[j] + rel(j) : off[j] - rel(j);

      function dec(r, S, D, dx) {
        const o = ink.overlay(S, D, dx), { w, h } = o, [U0, V0, gw, gh] = r.f, K = rig.px;
        /* ink a letter's own movement takes (shake-special.js): kept apart as it was and as it will be */
        if (r.claim) {
          o.csa = new Uint8Array(w * h); o.cda = new Uint8Array(w * h);
          for (const [u0, v0, u1, v1] of r.claim) {
            const ax = Math.max(0, Math.round(u0 * px + A.X - o.x0)), bx = Math.min(w, Math.round(u1 * px + A.X - o.x0)), ay = Math.max(0, Math.round(v0 * px + A.Y - o.y0)), by = Math.min(h, Math.round(v1 * px + A.Y - o.y0));
            for (let y = ay; y < by; y++) for (let x = ax; x < bx; x++) { const i = y * w + x; o.csa[i] = o.sa[i]; o.cda[i] = o.da[i]; o.s[i] = o.d[i] = o.sa[i] = o.da[i] = 0; }
          }
        }
        const at = (q) => ({ x: q[0] * px + A.X, y: q[1] * px + A.Y });
        o.actors = (r.actors || []).map((a) => (a.type === 'kaf'
          ? { type: 'kaf', stem: ink.chain(a.stem, A), low: ink.chain(a.low, A), flag: ink.chain(a.flag, A), hamza: { ...at(a.hamza), half: a.hamza[2] * px, r: Math.max(1.5, a.hamza[3] * px) } }
          : { type: a.type, turn: a.turn * Math.PI / 180, from: at(a.from), to: at(a.to) }));
        o.ownDots = Boolean(r.ownDots);
        const mapL = ink.unpack(r.leave, gw * gh), mapC = ink.unpack(r.come, gw * gh);
        const idL = new Int16Array(w * h).fill(-1), idC = new Int16Array(w * h).fill(-1);
        for (let y = 0; y < h; y++) {
          const cy = Math.floor(((o.y0 + y + 0.5 - A.Y) / px - V0) * K);
          if (cy < 0 || cy >= gh) continue;
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (o.s[i] === o.d[i]) continue;
            const cx = Math.floor(((o.x0 + x + 0.5 - A.X) / px - U0) * K);
            if (cx < 0 || cx >= gw) continue;
            if (o.s[i]) idL[i] = mapL[cy * gw + cx]; else idC[i] = mapC[cy * gw + cx];
          }
        }
        /* ink at the very edge of a piece may fall just outside the rig's map (the two sizes differ by a hair): it goes with the piece beside it */
        for (const [id, here, there] of [[idL, o.s, o.d], [idC, o.d, o.s]]) {
          for (let round = 0; round < 2; round++) {
            const add = [];
            for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
              const i = y * w + x;
              if (id[i] >= 0 || !here[i] || there[i]) continue;
              const near = Math.max(id[i - 1], id[i + 1], id[i - w], id[i + w], id[i - w - 1], id[i - w + 1], id[i + w - 1], id[i + w + 1]);
              if (near >= 0) add.push(i, near);
            }
            for (let q = 0; q < add.length; q += 2) id[add[q]] = add[q + 1];
          }
        }
        o.px = px;
        o.leave = ink.spread(o.s, o.sa, idL, r.nLeave, w, h);
        o.come = ink.spread(o.d, o.da, idC, r.nCome, w, h);
        o.tail = ink.chain(r.tail, A); o.tailPart = o.tail ? r.tailPart : -1;
        o.comes = r.comes.map((c) => ink.chain(c, A)).filter(Boolean);
        o.meltLeave = r.meltLeave; o.meltCome = r.meltCome;
        return o;
      }

      const built = moves.map(() => null);
      function move(j) {
        if (built[j]) return built[j];
        const t0 = performance.now();
        const m = moves[j], step = rig.steps[j], old = states[m.small], neu = states[m.big], po = parts(m.small), pn = parts(m.big);
        const nb = m.end ? old.b : old.a, So = po[nb - old.a], Do = pn[nb - neu.a];
        const offO = off[m.small], offN = off[m.big], dxO = offN - offO;
        const iso = ink.split(A, [us[m.i]], false).letters[0], Dn = pn[m.i - neu.a], dxN = Math.round(step.isoAlign * px);
        const t = { i: m.i, end: m.end, remove: m.remove, small: m.small, big: m.big, step, nb, offO, offN, iso, isoOff: offN - dxN, So, Do, Dn, joined: step.joined };
        if (step.joined) {
          const dOld = dec(step.host, So, Do, dxO), dNew = dec(step.guest, iso, Dn, dxN);
          t.L = m.end ? dOld : dNew;          // the letter read first gives its left hand
          t.R = m.end ? dNew : dOld;          // the letter read second gives its right hand
          t.join = { x: step.join[0] * px + A.X, y: step.join[1] * px + A.Y, r: Math.max(1.5, step.join[2] * px) };
        }
        t.others = step.others.map((o) => { const Su = po[o.u - old.a], Du = pn[o.u - neu.a]; return { u: o.u, S: Su, D: Du, dec: o.dec ? dec(o.dec, Su, Du, dxO) : null }; });
        api.took.push(Math.round(performance.now() - t0));
        return (built[j] = t);
      }
      return { scene, us, A, px, rig, states, moves, parts, off, move, OY: Math.round(CH * (how.line || 0.72) - A.Y), color: (i) => COLORS[i % COLORS.length] };
    }

    /* ---------- time ---------- */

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

    /* ---------- the play ---------- */

    /* how.mode: 'watch' (the lesson: every letter comes by itself), 'turn' (each next letter waits on a shelf under
       the line until the child drags or taps it), 'build' (all the letters wait on the shelf, alone and in plain
       ink, and he brings them on in reading order; one out of turn goes back). how.scatter: the whole word stands
       first and its letters go to the shelf, each back in its shape alone. how.speed: a quicker pace.
       how.line, how.size, how.shelf: where the writing line and the shelf are and how tall the letters, as
       shares of the stage's height. */
    async function play(scene, token, how = {}) {
      const P = prepare(scene, how), speed = how.speed || 1, pace = (sec) => sec / speed;
      if (token !== run) throw STOP;
      api.last = P;
      const { A, px, OY, states, moves, off } = P;
      const items = new Map();                      // letters at rest: place in the word -> its drawing and where
      const put = (bmp, at, alpha = 1) => { if (alpha <= 0 || !bmp || !bmp.c) return; g.globalAlpha = Math.min(1, alpha); g.drawImage(bmp.c, Math.round(at + bmp.x), OY + bmp.y); g.globalAlpha = 1; };
      /* the shelf: letters waiting under the line, each a drawing with its place (x, y) and its home (hx, hy) */
      const shelf = [], shelfY = Math.round(CH * (how.shelf || 0.88)), clock = () => (manual ? manual.now : performance.now());
      const drawShelf = () => {
        const now = clock();
        for (const it of shelf) {
          if (it.gone) continue;
          if (it.homing) { const f = clamp((now - it.homing.t0) / 260); it.x = lerp(it.homing.x, it.hx, ease(f)); it.y = lerp(it.homing.y, it.hy, ease(f)); if (f >= 1) it.homing = null; }
          const born = clamp((now - it.born) / 300), wob = it.wobble && now - it.wobble < 420 ? Math.sin((now - it.wobble) / 34) * px * 0.05 * (1 - (now - it.wobble) / 420) : 0;
          const k = back(born) * (live && live.resolve && it === live.breathing && !it.held ? 1 + 0.05 * Math.sin(now / 240) : 1);
          g.save();
          g.translate(it.x + wob + it.bmp.c.width / 2, it.y + it.bmp.c.height / 2); g.scale(k, k);
          g.drawImage(it.bmp.c, -it.bmp.c.width / 2, -it.bmp.c.height / 2);
          g.restore();
        }
      };
      const frame = (skip, extra) => {
        g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH);
        g.strokeStyle = RULE; g.lineWidth = Math.max(2, px * 0.012);
        g.beginPath(); g.moveTo(CW * 0.06, OY + A.Y + 0.5); g.lineTo(CW * 0.94, OY + A.Y + 0.5); g.stroke();
        for (const [idx, it] of items) if (!skip || !skip.has(idx)) put(it.bmp, it.off);
        if (extra) extra();
        if (shelf.length) drawShelf();
      };
      /* a letter put on the shelf; its writing line is the shelf's line */
      const shelve = (i, bmp, x) => { const it = { i, bmp, x, y: shelfY - A.Y + bmp.y, born: clock(), gone: false }; it.hx = it.x; it.hy = it.y; shelf.push(it); return it; };
      /* The wait for the child: the letter `want` is to be brought on. He drags it up off the shelf, or taps it; a
         letter out of turn wobbles with the soft buzzer and goes home, and after two of those the right one
         breathes. Answers where he let go of it. For a script the letter is taken from the shelf at once.
         Two letters that are the same letter alone (the two ب of بَاب) are one and the same to him, so either is
         right wherever that letter is wanted (the father, 2026-12-10): the one he took becomes the wanted one and
         the other waits for the second place. */
      const pick = (want, breathe, place) => new Promise((done, fail) => {
        const item = shelf.find((it) => it.i === want && !it.gone);
        if (manual) { item.gone = true; done({ x: item.x, y: item.y }); return; }
        live = { shelf, want, misses: 0, breathing: breathe ? item : null, px, shelfY, place, pad: px * (breathe ? 0.32 : 0.14), same: (a, b) => a === b || P.us[a].base === P.us[b].base, resolve: (it) => { live.resolve = null; it.gone = true; done({ x: it.x, y: it.y }); }, wrong: () => { if (options.wrong) options.wrong(); if (++live.misses >= 2) live.breathing = item; } };
        const tick = () => { if (token !== run) { live = null; fail(STOP); return; } if (!live || !live.resolve) return; frame(null, hint); requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
      /* What tells him what to do while a letter is waited for (the father, 2026-12-11: "make it clearer that he
         needs to click the letter from below"): the place the letter is to stand in, as a dashed gold outline that
         breathes, and a dashed gold arrow running up to it, from the waiting letter itself when there is only one
         (his turn), from the shelf when he must choose (never from the right letter: that would answer for him). */
      const hint = () => {
        if (!live || !live.resolve || !live.place) return;
        const s = live.place, now = performance.now(), beat = 0.5 + 0.5 * Math.sin(now / 280), m = px * 0.09, w = Math.max(2, px * 0.024);
        const one = live.breathing && !live.breathing.gone && !live.misses ? live.breathing : null, held = shelf.some((it) => it.held);
        g.save();
        g.strokeStyle = GOLD; g.fillStyle = GOLD; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
        g.globalAlpha = 0.5 + 0.45 * beat;
        g.setLineDash([px * 0.1, px * 0.09]);
        const x0 = s.x - m, y0 = s.y - m, x1 = s.x + s.w + m, y1 = s.y + s.h + m, r = px * 0.14;
        g.beginPath();
        g.moveTo(x0 + r, y0); g.lineTo(x1 - r, y0); g.quadraticCurveTo(x1, y0, x1, y0 + r); g.lineTo(x1, y1 - r); g.quadraticCurveTo(x1, y1, x1 - r, y1);
        g.lineTo(x0 + r, y1); g.quadraticCurveTo(x0, y1, x0, y1 - r); g.lineTo(x0, y0 + r); g.quadraticCurveTo(x0, y0, x0 + r, y0);
        g.stroke();
        if (!held) {
          /* the way up: from the letter (or from the shelf, under the place) to just under the place */
          const tops = shelf.filter((it) => !it.gone).map((it) => it.y), top = Math.min(...tops) - px * 0.12;
          const a = one ? { x: one.x + one.bmp.c.width / 2, y: one.y - px * 0.1 } : { x: s.x + s.w / 2, y: top }, b = { x: s.x + s.w / 2, y: y1 + px * 0.16 };
          if (a.y - b.y > px * 0.12) {
            /* it leaves the letter going up and comes in under the place going up, however far aside the place is */
            const head = px * 0.13, pull = Math.max(px * 0.3, Math.abs(b.x - a.x) * 0.45);
            g.lineDashOffset = -now / 28;
            g.beginPath(); g.moveTo(a.x, a.y);
            if (Math.abs(b.x - a.x) < px * 0.1) g.lineTo(b.x, b.y + head);
            else g.bezierCurveTo(a.x, a.y - pull, b.x, b.y + head + pull, b.x, b.y + head);
            g.stroke();
            g.setLineDash([]);
            g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - head * 0.8, b.y + head * 1.3); g.lineTo(b.x + head * 0.8, b.y + head * 1.3); g.closePath(); g.fill();
          }
        }
        g.restore();
      };
      /* a drawing moving from where it was let go to its place */
      const fly = (bmp, from, to, p) => { const e = ease(clamp(p)); g.drawImage(bmp.c, Math.round(lerp(from.x, to.x, e)), Math.round(lerp(from.y, to.y, e))); };
      const wait = (sec) => tween(sec, () => {}, token);
      const rest = (k) => { items.clear(); const st = states[k], ps = P.parts(k); for (let i = st.a; i <= st.b; i++) items.set(i, { bmp: whole(ps[i - st.a], P.color(i)), off: off[k] }); };
      /* how many pixels have ink in one picture and paper in the other (the paper's three colors add up to 746) */
      const differs = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) { const x = a[i] + a[i + 1] + a[i + 2], y = b[i] + b[i + 1] + b[i + 2]; if (Math.abs(x - y) > 90 && (x < 640) !== (y < 640)) n++; } return n; };

      const s0 = states[0], first = whole(P.parts(0)[0], P.color(s0.a));
      if (how.mode === 'build') {
        /* every letter of the word waits on the shelf, alone, in plain ink, out of order */
        const n = P.us.length, alone = P.us.map((u, i) => whole(ink.split(A, [u], false).letters[0], INK));
        const slot = Math.min(px * 1.15, CW * 0.9 / n), order = alone.map((_, i) => i);
        order.push(order.shift());                                 // not the word's own order: the first letter goes last,
        if (n > 3) [order[0], order[1]] = [order[1], order[0]];    // and in a longer word two more change places
        const homeOf = (pos, bmp) => Math.round(CW / 2 + (n / 2 - pos - 0.5) * slot - bmp.c.width / 2);
        if (how.scatter) {
          /* the whole word first, then each letter back to its shape alone, on its way to the shelf */
          const last = states.length - 1;
          rest(last);
          frame();
          await wait(pace(0.5));
          const was = [...items].map(([i, it]) => ({ i, it }));
          items.clear();
          await tween(pace(0.9), (p) => frame(null, () => {
            for (const { i, it } of was) {
              const to = alone[i], pos = order.indexOf(i), e = ease(p);
              const x0 = it.off + it.bmp.x, y0 = OY + it.bmp.y, x1 = homeOf(pos, to), y1 = shelfY - A.Y + to.y;
              g.globalAlpha = 1 - e; g.drawImage(it.bmp.c, Math.round(lerp(x0, x1, e)), Math.round(lerp(y0, y1, e)));
              g.globalAlpha = e; g.drawImage(to.c, Math.round(lerp(x0, x1, e)), Math.round(lerp(y0, y1, e)));
              g.globalAlpha = 1;
            }
          }), token);
        }
        order.forEach((i, pos) => { const it = shelve(i, alone[i], homeOf(pos, alone[i])); if (how.scatter) it.born = -1e6; });
        frame();
        const from = await pick(s0.a, false, { x: Math.round(off[0] + first.x), y: OY + first.y, w: first.c.width, h: first.c.height });
        await tween(pace(0.4), (p) => frame(null, () => fly(first, from, { x: off[0] + first.x, y: OY + first.y }, p)), token);
      } else {
        /* the first letter comes on alone */
        await tween(pace(PACE.pop), (p) => frame(null, () => {
          const k = back(p), cx = off[0] + first.x + first.c.width / 2, cy = OY + first.y + first.c.height / 2;
          g.save(); g.globalAlpha = clamp(p * 3); g.translate(cx, cy); g.scale(k, k); g.drawImage(first.c, -first.c.width / 2, -first.c.height / 2); g.restore();
        }), token);
      }
      rest(0);
      frame();

      for (let j = 0; j < moves.length; j++) {
        const before = performance.now(), t = P.move(j);            // made ready while the picture stands still:
        const spent = manual ? 0 : (performance.now() - before) / 1000;    // the rest that follows is that much shorter
        await wait(Math.max(0.15, pace(j ? PACE.rest : PACE.look) - spent));
        const cNew = P.color(t.i), isoBmp = whole(t.iso, cNew), far = (t.end ? -1 : 1) * px * 1.25, fwd = !t.remove;
        /* his turn: the letter waits on the shelf until he brings it to its place, which is shown; then it goes
           there from where he let go of it */
        let from = null, come = 1, stand = 1;
        const bring = async (at) => {
          if (!fwd || (how.mode !== 'turn' && how.mode !== 'build')) return;
          if (how.mode === 'turn') shelve(t.i, isoBmp, Math.round(CW / 2 - isoBmp.c.width / 2));
          from = await pick(t.i, how.mode === 'turn', { x: Math.round(at + isoBmp.x), y: OY + isoBmp.y, w: isoBmp.c.width, h: isoBmp.c.height });
          come = 0.5; stand = 0.4;
        };
        /* letters further off that change with the newcomer: no arm, only their new shape and their dots' new place */
        const others = t.others.map((o) => {
          const lay = o.dec ? layers(o.dec, P.color(o.u), -1) : { body: mainOnly(o.S, P.color(o.u)), change: null };
          return { u: o.u, lay, dots: { from: dotGroup(o.S, P.color(o.u)), to: dotGroup(o.D, P.color(o.u)), shift: t.offN - t.offO }, goal: whole(o.D, P.color(o.u)) };
        });
        /* The dots go as one group, with their letter, from their place before to their place after
           and no further: `shift` brings the place after into the letter's own frame. */
        const dots = (grp, at, prog) => {
          const e = ease(clamp(prog));
          if (grp.from && grp.to) g.drawImage(grp.from.bmp.c, Math.round(at + grp.from.bmp.x + (grp.to.cx + grp.shift - grp.from.cx) * e), Math.round(OY + grp.from.bmp.y + (grp.to.cy - grp.from.cy) * e));
          else if (grp.from) put(grp.from.bmp, at, 1 - e);
          else if (grp.to) put(grp.to.bmp, at + grp.shift, e);
        };
        const shot = () => (manual ? g.getImageData(0, 0, CW, CH).data : null);
        const jump = (a, b) => { if (a) { const n = differs(a, b); api.jumps.push({ move: j + 1, pixels: n, ofEmSquare: Math.round(n / (px * px) * 10000) / 100 }); api.swap = { a, b, w: CW, h: CH }; } };
        if (!t.joined) {
          /* No handshake: the letter comes and stands beside the others, or leaves them. Where the font gives it
             another shape there than it has alone (ه after a letter that does not join), or reshapes a letter
             already standing, that change is shown once it has come: nothing swaps in a blink. */
          let settle = null;
          if (t.step.reshape || others.length) {
            const o = ink.overlay(t.iso, t.Dn, t.offN - t.isoOff), melt = t.step.reshape ? melting(o.sa, o.da, o.w, o.h, cNew) : null;
            const own = { from: dotGroup(t.iso, cNew), to: dotGroup(t.Dn, cNew), shift: t.offN - t.isoOff };
            const skipThem = new Set(others.map((x) => x.u));
            settle = (p) => frame(skipThem, () => {
              for (const other of others) { put(other.lay.body, t.offO); if (other.lay.change) { other.lay.change.set(p); put(other.lay.change, t.offO); } dots(other.dots, t.offO, p); }
              if (melt) { melt.set(p); g.drawImage(melt.c, Math.round(t.isoOff + o.x0), OY + o.y0); dots(own, t.isoOff, p); }
              else put(isoBmp, t.isoOff);
            });
          }
          const slide = (q) => frame(null, () => (from ? fly(isoBmp, from, { x: t.isoOff + isoBmp.x, y: OY + isoBmp.y }, q) : put(isoBmp, t.isoOff + far * (1 - easeOut(q)), clamp(q * 2.5))));
          await bring(t.isoOff);
          if (fwd) {
            await tween(pace(PACE.beside), slide, token);
            if (settle) await tween(pace(PACE.beside), settle, token);
            const moved = shot();
            rest(t.big);
            frame();
            jump(moved, shot());
          } else {
            const stood = shot();
            rest(t.small);
            if (settle) settle(1); else slide(1);
            jump(stood, shot());
            if (settle) await tween(pace(PACE.beside), (p) => settle(1 - p), token);
            await tween(pace(PACE.beside), (p) => slide(1 - p), token);
            frame();
          }
          api.now = { move: j, phase: 9, p: 1 };
          continue;
        }
        /* who gives which hand; the new letter is the one that moves */
        const L = t.L, R = t.R, newLeft = !t.end;
        const Ls = newLeft ? t.iso : t.So, Rs = newLeft ? t.So : t.iso;
        const DL = newLeft ? t.Dn : t.Do, DR = newLeft ? t.Do : t.Dn;
        const cL = P.color(newLeft ? t.i : t.nb), cR = P.color(newLeft ? t.nb : t.i);
        const offL1 = newLeft ? t.isoOff : t.offO, offR1 = newLeft ? t.offO : t.isoOff;
        const J = t.join, rJ = J.r;
        /* the cut between the two letters, in each letter's own frame */
        const cutL = J.x + t.offN - offL1, cutR = J.x + t.offN - offR1;
        /* An arm is the letter's own joining stroke, stretched. It leaves the letter along the stroke the new shape
           really has (its center line and thickness were read from the ink), reaches the cut between the two
           letters, and goes on level beyond it to the hand. So inside its letter an arm never lies where the real
           letter has no ink (the joining stroke of ـع or ـح comes down to the line at a slant), it is never apart
           from its letter, and when the letters have come together it is exactly the joining stroke. A letter whose
           joining stroke was not read by itself (it is part of a larger change) starts its arm where the stroke is
           a level bar, found by going in from the cut. */
        const bar = (dec, cut, step) => {
          const row = Math.round(J.y) - dec.y0, has = (x, y) => { const i = y * dec.w + x; return dec.d[i] || (dec.cda && dec.cda[i] >= 128); };
          let last = Math.round(cut) - dec.x0;
          for (let x = last + step, n = 0; n < 0.7 * px && x > 0 && x < dec.w - 1 && row > 0 && row < dec.h - 1 && has(x, row); x += step, n++) {
            let top = row, low = row;
            while (top > 0 && has(x, top - 1)) top--;
            while (low < dec.h - 1 && has(x, low + 1)) low++;
            /* a level bar as thick as the stroke at the cut, top and bottom where they are there: the arch under the
               tooth of ـتـ, or a stroke that begins to rise, is no longer the bar */
            if (low - top + 1 > 2.7 * rJ + 2 || Math.abs(top + dec.y0 - (J.y - rJ)) > 0.3 * rJ + 1.5 || Math.abs(low + dec.y0 - (J.y + rJ)) > 0.3 * rJ + 1.5) break;
            last = x;
          }
          return last + dec.x0;
        };
        /* dir: -1 for the letter read first (its arm goes left), 1 for the letter read second */
        const way = (dec, cut, dir) => {
          let stroke = null, least = 3 * rJ;
          for (const ch of dec.comes) { const gap = Math.hypot(ch.end.x - cut, ch.end.y - J.y); if (gap < least && ch.pts.length > 2) { least = gap; stroke = ch; } }
          const pts = [];
          if (stroke) {
            const p0 = stroke.pts[0], p1 = stroke.pts[Math.min(3, stroke.pts.length - 1)], d = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1, back = 0.6 * rJ;
            pts.push({ x: p0.x - (p1.x - p0.x) / d * back, y: p0.y - (p1.y - p0.y) / d * back, r: p0.r });       // it starts a little inside the letter
            for (const q of stroke.pts) pts.push({ x: q.x, y: q.y, r: q.r });
          } else {
            pts.push({ x: dir < 0 ? Math.max(cut + 1, bar(dec, cut, 1) - 1) : Math.min(cut - 1, bar(dec, cut, -1) + 1), y: J.y, r: rJ }, { x: cut, y: J.y, r: rJ });
          }
          const cum = [0];
          for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
          const len = cum[cum.length - 1], end = pts[pts.length - 1];
          /* Close to the cut the reading is not to be trusted: the letter's ink stops dead there, so the stroke seems
             to thin out and its middle to curl. There the stroke is what it is at the cut: level, as thick as measured. */
          pts.forEach((q, k) => { const w = clamp(1 - (len - cum[k]) / (2.5 * rJ)); q.r = lerp(q.r, rJ, w); q.y = lerp(q.y, J.y, w); });
          const at = (d) => {
            if (d >= len) { const f = clamp((d - len) / (2 * rJ)); return { x: end.x + dir * (d - len), y: lerp(end.y, J.y, f), r: lerp(end.r, rJ, f) }; }
            let k = 1;
            while (k < cum.length - 1 && cum[k] < d) k++;
            const f = cum[k] > cum[k - 1] ? clamp((d - cum[k - 1]) / (cum[k] - cum[k - 1])) : 0;
            return { x: lerp(pts[k - 1].x, pts[k].x, f), y: lerp(pts[k - 1].y, pts[k].y, f), r: lerp(pts[k - 1].r, pts[k].r, f) };
          };
          /* base: where it starts; toCut: its length when it ends at the cut; line(length, n): n + 1 points along it */
          return { base: pts[0], toCut: len + Math.max(0, (cut - end.x) * dir), line: (length, n) => { const out = []; for (let k = 0; k <= n; k++) out.push(at(length * k / n)); return out; } };
        };
        const T = L.tail, wayL = way(L, cutL, -1), wayR = way(R, cutR, 1), STEPS = 40;
        const JT = T ? T.base : wayL.base;
        let level = Math.PI;
        if (T) { while (level - T.th[0] > Math.PI) level -= 2 * Math.PI; while (level - T.th[0] < -Math.PI) level += 2 * Math.PI; }
        const hand = Math.max(1.7 * rJ, 0.07 * px), grip = 1.45 * hand;
        /* how far beyond the cut each arm reaches for the handshake: the first letter's is as long as its tail was
           ("straight and too long"), and it shortens only when the letters come together */
        const extL = clamp(Math.max((T ? T.len : 0) - wayL.toCut, 0.36 * px), 0.3 * px, 1.15 * px), extR = 0.3 * px + rJ;
        const fullL = wayL.toCut + extL, fullR = wayR.toCut + extR;
        /* The first letter's arm, a of the way from its tail (a: 0) to lying along its way (a: 1): every part of
           the tail turns toward the way the arm will lie, the part nearest the letter first, keeping its length;
           at the end it settles onto that way exactly. */
        const armL = (a, length) => {
          const goal = wayL.line(length, STEPS);
          if (!T || a >= 1) return goal;
          const e = ease(a), base = { x: lerp(JT.x, wayL.base.x, e), y: lerp(JT.y, wayL.base.y, e) };
          const turnOf = (u) => {
            const k = Math.min(STEPS - 1, Math.floor(u * STEPS));
            let th = Math.atan2(goal[k + 1].y - goal[k].y, goal[k + 1].x - goal[k].x);
            while (th - level > Math.PI) th -= 2 * Math.PI;
            while (th - level < -Math.PI) th += 2 * Math.PI;
            return th;
          };
          const swing = arm(base, (u) => lerp(thetaAt(T, u), turnOf(u), ease(clamp(a * 1.5 - 0.5 * u))), (u) => lerp(radiusAt(T, u), goal[Math.round(u * STEPS)].r, e), length, STEPS);
          const settle = ease(clamp((a - 0.7) / 0.3));
          return swing.map((q, k) => ({ x: lerp(q.x, goal[k].x, settle), y: lerp(q.y, goal[k].y, settle), r: lerp(q.r, goal[k].r, settle) }));
        };
        /* where the hands meet (the new letter stands so that they do), and where the two letters end up joined */
        const M1 = { x: J.x + t.offN, y: J.y + OY }, M0 = { x: 0, y: J.y + OY };
        let offL0 = offL1, offR0 = offR1;
        if (newLeft) { M0.x = offR1 + cutR + extR + grip; offL0 = M0.x + grip + extL - cutL; }
        else { M0.x = offL1 + cutL - extL - grip; offR0 = M0.x - grip - extR - cutR; }
        /* each letter in three drawings: the ink that stays, the pieces that leave and come, its dots */
        const layL = layers(L, cL, T ? L.tailPart : -1), layR = layers(R, cR, -1);
        const dotsL = { from: dotGroup(Ls, cL), to: dotGroup(DL, cL), shift: t.offN - offL1 };
        const dotsR = { from: dotGroup(Rs, cR), to: dotGroup(DR, cR), shift: t.offN - offR1 };
        const goalL = whole(DL, cL), goalR = whole(DR, cR);
        const actsL = L.actors.map((a) => actor(a, L, cL, dotsL.from && dotsL.from.bmp, OY, put)), actsR = R.actors.map((a) => actor(a, R, cR, dotsR.from && dotsR.from.bmp, OY, put));
        const skip = new Set([t.nb, ...others.map((o) => o.u)]);
        const moving = (o) => (newLeft ? { L: o, R: offR1 } : { L: offL1, R: o });
        /* one picture of the two letters. o.a: how far the tail has turned to the line; o.q: how far each letter has
           taken its new shape; o.off: the new letter's place; o.M: where the hands hold (null while they still reach);
           o.dl, o.dr: how far the dots have gone; o.goal: the joined glyphs coming in */
        const pair = (o) => {
          const at = moving(o.off), e = ease(o.a);
          layL.change.set(o.q); layR.change.set(o.q);
          for (const other of others) {
            put(other.lay.body, t.offO);
            if (other.lay.change) { other.lay.change.set(o.q); put(other.lay.change, t.offO); }
            dots(other.dots, t.offO, o.dl);
          }
          put(layL.body, at.L); put(layL.change, at.L);
          put(layR.body, at.R); put(layR.change, at.R);
          for (const act of actsL) act(o.p, at.L);
          for (const act of actsR) act(o.p, at.R);
          if (!L.ownDots) dots(dotsL, at.L, o.dl);
          if (!R.ownDots) dots(dotsR, at.R, o.dr);
          /* the arms: each along its own way; while the hands hold, as long as it takes to reach them */
          const lenL = o.M ? wayL.toCut + Math.max(0, cutL + at.L - (o.M.x + grip * clamp(o.handL))) : (T ? lerp(T.len, fullL, e) : fullL * o.rr);
          const lenR = o.M ? wayR.toCut + Math.max(0, o.M.x - grip * clamp(o.handR) - (cutR + at.R)) : fullR * o.rr;
          const pL = lenL > 1 ? armL(o.M ? 1 : o.a, lenL).map((q) => ({ x: q.x + at.L, y: q.y + OY, r: q.r })) : null;
          const pR = lenR > 1 ? wayR.line(lenR, 28).map((q) => ({ x: q.x + at.R, y: q.y + OY, r: q.r })) : null;
          /* the shaking hands bend only what reaches beyond the cut */
          if (o.M) for (const [pts, cutX] of [[pL, cutL + at.L], [pR, cutR + at.R]]) {
            if (!pts) continue;
            const tip = pts[pts.length - 1], dy = o.M.y - tip.y, span = Math.abs(tip.x - cutX);
            if (span > 1) for (const q of pts) if ((q.x - cutX) * (tip.x - cutX) > 0) q.y += dy * Math.pow(clamp(Math.abs(q.x - cutX) / span), 1.6);
          }
          /* once the hands hold, each arm stops dead at the line where they meet: no color lies over the other */
          if (pR) drawArm(pR, cR, true, o.M ? [0, o.M.x] : null);
          if (pL) drawArm(pL, cL, !T || e > 0.6, o.M ? [o.M.x, CW] : null);
          /* a hand that is not yet (or no longer) whole sits back inside its own arm: it grows out of the arm's end,
             and when it lets go it draws back into it, never left lying on the other letter's arm */
          const back1 = (size) => Math.max(0, 1 - size) * 1.3 * hand;
          /* A right-hand shake (the father, 2026-12-11: "Make it a right hand shake not the current left hand shake,
             universally"). Seen from the side, two right hands hold with the back of the hand that reaches to the
             right toward us, and the other hand behind it. So the hand of the letter on the left is drawn last, in
             front; drawn the other way round, as it was, the picture is of two left hands. */
          if (pL) { const q = pL[pL.length - 1], f = pL[pL.length - 4], dir = Math.atan2(q.y - f.y, q.x - f.x); drawHand(q.x - Math.cos(dir) * back1(o.handL), q.y - Math.sin(dir) * back1(o.handL), dir, hand, cL, o.handL); }
          if (pR) { const q = pR[pR.length - 1]; drawHand(q.x - back1(o.handR), q.y, 0, hand, cR, o.handR); }
          if (manual) api.arms = { pL, pR, lenL, lenR, M: o.M, cutL: cutL + at.L, cutR: cutR + at.R, toCutL: wayL.toCut, toCutR: wayR.toCut, hand, rJ, handL: o.handL, handR: o.handR, colors: [cL, cR] };
          if (o.spark > 0) {
            g.strokeStyle = GOLD; g.lineCap = 'round'; g.lineWidth = Math.max(2, px * 0.016); g.globalAlpha = o.spark;
            for (const a of [-2.3, -1.57, -0.84]) { g.beginPath(); g.moveTo(o.M.x + Math.cos(a) * hand * 2.5, o.M.y + Math.sin(a) * hand * 2.5); g.lineTo(o.M.x + Math.cos(a) * hand * 3.4, o.M.y + Math.sin(a) * hand * 3.4); g.stroke(); }
            g.globalAlpha = 1;
          }
          if (o.goal > 0) { put(goalL, t.offN, o.goal); put(goalR, t.offN, o.goal); for (const other of others) put(other.goal, t.offN, o.goal); }
          if (manual) inspect(pL, pR, o, lenL, lenR);
        };
        /* For a script: is the joint clean in this picture? gap: how many points along the two arms, from where each
           leaves its letter to the hands, show paper (an arm standing apart from its letter, or a nick in it); mix:
           once the hands have let go, how much of the joint is a blend of the two letters' colors (one lying over
           the other), in squares of the joining stroke's half thickness. The worst of the handshake is kept. */
        const worst = { move: j + 1, gap: 0, mix: 0 };
        const inspect = (pL, pR, o, lenL, lenR) => {
          const all = [...(pL || []), ...(pR || [])];
          if (!all.length) return;
          let x0 = CW, y0 = CH, x1 = 0, y1 = 0;
          for (const q of all) { x0 = Math.min(x0, q.x - q.r - 4); x1 = Math.max(x1, q.x + q.r + 4); y0 = Math.min(y0, q.y - q.r - 4); y1 = Math.max(y1, q.y + q.r + 4); }
          if (o.M) { x0 = Math.min(x0, o.M.x - 3 * rJ); x1 = Math.max(x1, o.M.x + 3 * rJ); y0 = Math.min(y0, o.M.y - 3 * rJ); y1 = Math.max(y1, o.M.y + 3 * rJ); }
          x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
          const w = Math.min(CW, Math.ceil(x1)) - x0, h = Math.min(CH, Math.ceil(y1)) - y0;
          if (w < 2 || h < 2) return;
          const data = g.getImageData(x0, y0, w, h).data, paper = rgb(PAPER), rule = rgb(RULE);
          const at = (x, y) => { const X = Math.round(x) - x0, Y = Math.round(y) - y0; if (X < 0 || Y < 0 || X >= w || Y >= h) return null; const i = (Y * w + X) * 4; return [data[i], data[i + 1], data[i + 2]]; };
          const near = (c, d, most) => Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) + Math.abs(c[2] - d[2]) < most;
          const bare = (c) => c && (near(c, paper, 60) || near(c, rule, 45));
          const held = o.M ? 2.4 * hand * Math.max(clamp(o.handL), clamp(o.handR)) + 2 : 0;
          let gap = 0;
          for (const [pts, size, settled, length] of [[pL, o.handL, !T || o.a >= 1, lenL], [pR, o.handR, true, lenR]]) {
            if (!pts || length < 2 * rJ) continue;
            const tip = pts[pts.length - 1], cover = 2.4 * hand * clamp(size) + 2;
            for (let k = 0; k + 1 < pts.length; k++) {
              const a = pts[k], b = pts[k + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
              if (Math.hypot(mx - tip.x, my - tip.y) < cover || (o.M && Math.abs(mx - o.M.x) < held)) continue;       // a hand is drawn over the arm there
              const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, r = (a.r + b.r) / 2;
              for (const side of [0, 0.55, -0.55]) if (bare(at(mx + nx * r * side, my + ny * r * side))) gap++;
            }
            /* and just behind where it starts stands the letter itself */
            if (settled && pts.length > 1) { const a = pts[0], b = pts[1], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, step = Math.max(1, 0.15 * rJ); if (bare(at(a.x - (b.x - a.x) / d * step, a.y - (b.y - a.y) / d * step))) gap += 5; }
          }
          let mix = 0;
          if (o.M && Math.max(o.handL, o.handR) < 0.05) {
            const A = rgb(cL), B = rgb(cR), ab = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], len2 = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2], R = Math.ceil(3 * rJ);
            for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
              const c = at(o.M.x + x, o.M.y + y);
              if (!c) continue;
              const f = ((c[0] - A[0]) * ab[0] + (c[1] - A[1]) * ab[1] + (c[2] - A[2]) * ab[2]) / len2;
              if (f > 0.2 && f < 0.8 && Math.abs(c[0] - A[0] - f * ab[0]) + Math.abs(c[1] - A[1] - f * ab[1]) + Math.abs(c[2] - A[2] - f * ab[2]) < 45) mix++;
            }
          }
          if (gap > worst.gap) { worst.gap = gap; worst.gapAt = api.now && [api.now.phase, Math.round(api.now.p * 100) / 100]; }
          if (mix / (rJ * rJ) > worst.mix) { worst.mix = Math.round(mix / (rJ * rJ) * 100) / 100; worst.mixAt = api.now && [api.now.phase, Math.round(api.now.p * 100) / 100]; }
        };
        const off0 = newLeft ? offL0 : offR0, off1 = newLeft ? offL1 : offR1;
        await bring(off0);
        /* the handshake as five pictures of p, 0 to 1, so that it can also be played backward */
        const phases = [
          /* 1. the new letter comes and stands a little way off */
          [PACE.come * come, (p) => frame(null, () => (from ? fly(isoBmp, from, { x: off0 + isoBmp.x, y: OY + isoBmp.y }, p) : put(isoBmp, off0 + far * (1 - easeOut(p)), clamp(p * 2.5))))],
          [PACE.stand * stand, () => frame(null, () => put(isoBmp, off0))],
          /* 2. each letter takes the shape it has in the word, and holds out its hand */
          [t.step.secs || PACE.change, (raw) => {
            const lead = t.step.lead || 0, p = clamp((raw - lead) / (1 - lead));       // a letter's own movement comes first, then the arms
            frame(skip, () => pair({ p: raw, a: clamp(p / 0.9), q: clamp(p / 0.9), off: off0, M: null, rr: easeOut(clamp((p - 0.35) / 0.55)), handL: back(clamp((p - 0.5) / 0.4)), handR: back(clamp((p - 0.55) / 0.4)), dl: (p - 0.15) / 0.7, dr: (p - 0.15) / 0.7, spark: 0, goal: 0 }));
          }],
          /* 3. they shake hands */
          [PACE.shake, (p) => frame(skip, () => pair({ p: 1, a: 1, q: 1, off: off0, M: { x: M0.x, y: M0.y - Math.sin(p * Math.PI * 6) * px * 0.055 * Math.sin(p * Math.PI) }, handL: 1, handR: 1, dl: 1, dr: 1, spark: Math.sin(p * Math.PI), goal: 0 }))],
          /* 4. the hands let go, the arms draw in and the two letters come together: the arms are the joining stroke */
          [PACE.fuse, (p) => {
            /* the hands let go and are gone before the arms have drawn in; then the letters come together */
            const hd = 1 - ease(clamp(p / 0.3)), s = ease(clamp((p - 0.12) / 0.7));
            frame(skip, () => pair({ p: 1, a: 1, q: 1, off: lerp(off0, off1, s), M: { x: lerp(M0.x, M1.x, s), y: M1.y }, handL: hd, handR: hd, dl: 1, dr: 1, spark: 0, goal: ease(clamp((p - 0.84) / 0.16)) }));
          }],
        ];
        if (fwd) {
          for (let n = 0; n < phases.length; n++) {
            if (n === 3 && options.chime && !how.quiet) options.chime();
            await tween(pace(phases[n][0]), (p) => { api.now = { move: j, phase: n, p }; phases[n][1](p); }, token);
          }
          const moved = shot();
          rest(t.big);
          frame();
          jump(moved, shot());
        } else {
          const stood = shot();
          rest(t.small);
          phases[4][1](1);
          jump(stood, shot());
          for (let n = phases.length - 1; n >= 0; n--) {
            if (n === 3 && options.chime && !how.quiet) options.chime();
            await tween(pace(phases[n][0]), (p) => { api.now = { move: j, phase: n, p: 1 - p }; phases[n][1](1 - p); }, token);
          }
          frame();
        }
        if (manual) api.joints.push(worst);
        api.now = { move: j, phase: 9, p: 1 };
      }

      /* the marks come on */
      const lastK = states.length - 1, st = states[lastK];
      const voweled = moves.some((m) => m.remove) ? (scene.final ? ink.units(scene.final) : null) : P.us.slice(st.a, st.b + 1);
      if (voweled) {
        await wait(pace(PACE.rest));
        const vow = ink.split(A, voweled, true), bareFull = A.alpha(voweled.map((u) => u.base).join(''));
        let moved = 0;
        for (let i = 0; i < bareFull.length; i++) if (bareFull[i] >= 128 && vow.full[i] < 128) moved++;
        if (moved < 0.0035 * px * px) {
          const marks = vow.letters.map((L, k) => paint(L, P.color(st.a + k), (i) => bareFull[(Math.floor(i / L.w) + L.y0) * A.W + i % L.w + L.x0] < 40));
          await tween(pace(PACE.marks), (p) => frame(null, () => marks.forEach((m) => put(m, off[lastK], p))), token);
        }
      }
      A.forget();
    }

    function size() {
      /* at most two dots a pixel, and no finer than a tablet draws smoothly (letters about 330 dots tall) */
      const box = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, 1000 / Math.max(1, box.height)));
      CW = stage.width = Math.max(50, Math.round(box.width * dpr));
      CH = stage.height = Math.max(50, Math.round(box.height * dpr));
      g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH);
    }

    /* the child's finger on the shelf's letters */
    const spot = (ev) => { const box = stage.getBoundingClientRect(); return { x: (ev.clientX - box.left) * CW / box.width, y: (ev.clientY - box.top) * CH / box.height }; };
    let held = null;
    stage.addEventListener('pointerdown', (ev) => {
      if (!live || !live.resolve || held) return;
      const at = spot(ev), pad = live.pad;
      for (let k = live.shelf.length - 1; k >= 0; k--) {
        const it = live.shelf[k], w = it.bmp.c.width, h = it.bmp.c.height;
        if (it.gone || at.x < it.x - pad || at.x > it.x + w + pad || at.y < it.y - pad || at.y > it.y + h + pad) continue;
        held = { it, dx: at.x - it.x, dy: at.y - it.y, x0: at.x, y0: at.y, moved: false, id: ev.pointerId };
        it.held = true; it.homing = null;
        live.shelf.splice(k, 1); live.shelf.push(it);                    // it is drawn over the others
        try { stage.setPointerCapture(ev.pointerId); } catch (e) { /* an older browser */ }
        ev.preventDefault();
        return;
      }
    });
    stage.addEventListener('pointermove', (ev) => {
      if (!held || ev.pointerId !== held.id) return;
      const at = spot(ev);
      held.it.x = at.x - held.dx; held.it.y = at.y - held.dy;
      if (Math.hypot(at.x - held.x0, at.y - held.y0) > live.px * 0.08) held.moved = true;
    });
    const letGo = (ev) => {
      if (!held || ev.pointerId !== held.id) return;
      const { it, moved } = held, now = performance.now();
      held = null; it.held = false;
      if (!live || !live.resolve) return;
      /* brought on: tapped where it stood, or let go clear above the shelf */
      const lifted = !moved || it.y + it.bmp.c.height * 0.5 < live.shelfY - live.px * 0.55;
      if (lifted && live.same(it.i, live.want)) {
        const twin = live.shelf.find((other) => other !== it && other.i === live.want && !other.gone);
        if (twin) twin.i = it.i;                       // the letter he left takes the place he took this one from
        it.i = live.want;
        if (options.pick) options.pick();
        live.resolve(it);
        return;
      }
      if (lifted) { it.wobble = now; live.wrong(); }
      it.homing = { t0: now, x: it.x, y: it.y };
    };
    stage.addEventListener('pointerup', letGo);
    stage.addEventListener('pointercancel', letGo);

    /* for a script: while the stage waits for a finger, the letters on the shelf (the middle of each, on the
       screen), which place is wanted, and whether each is that same letter */
    api.waiting = () => {
      if (!live || !live.resolve) return null;
      const box = stage.getBoundingClientRect();
      return { want: live.want, letters: live.shelf.filter((it) => !it.gone).map((it) => ({ i: it.i, same: live.same(it.i, live.want), x: box.left + (it.x + it.bmp.c.width / 2) * box.width / CW, y: box.top + (it.y + it.bmp.c.height / 2) * box.height / CH })) };
    };

    /* a word standing whole, for a question about it: its letters in pale ink, but the one lit in its color */
    api.show = (scene, how = {}) => {
      run++; live = null;
      const P = prepare(scene, how), k = P.states.length - 1, st = P.states[k], ps = P.parts(k);
      g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH);
      g.strokeStyle = RULE; g.lineWidth = Math.max(2, P.px * 0.012);
      g.beginPath(); g.moveTo(CW * 0.06, P.OY + P.A.Y + 0.5); g.lineTo(CW * 0.94, P.OY + P.A.Y + 0.5); g.stroke();
      for (let i = st.a; i <= st.b; i++) { const bmp = whole(ps[i - st.a], i === how.lit ? P.color(i) : PALE); g.drawImage(bmp.c, Math.round(P.off[k] + bmp.x), P.OY + bmp.y); }
      P.A.forget();
      api.last = P;
    };

    api.play = (scene, how) => {
      const token = ++run;
      live = null; held = null;
      api.done = false; api.error = null; api.jumps = []; api.joints = []; api.took = []; api.now = null;
      return play(scene, token, how).then(() => { api.done = true; return true; }, (e) => {
        if (e === STOP) return false;
        api.error = String((e && e.stack) || e);
        console.error(e);
        throw e;
      });
    };
    api.stop = () => { run++; live = null; api.done = false; };
    api.resize = size;
    api.clear = () => { run++; g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH); };
    /* for a script: time stands still until advance(ms) moves it */
    api.manual = () => { manual = { now: 0, step: null }; };
    /* (the page gets its turn between pictures through a message, not a timer: a timer of no length still waits
       for the system's clock tick, 16 ms on a Windows computer at rest, which made a test five times longer) */
    const breath = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
    api.breath = breath;
    api.advance = async (ms) => {
      const end = manual.now + ms;
      while (manual.now < end) {
        manual.now = Math.min(end, manual.now + 16);
        const s = manual.step;
        if (s && s()) { if (manual.step === s) manual.step = null; await breath(); }
        else if (!s) await breath();
      }
    };
    size();
    return api;
  }

  window.shake = { create, COLORS, PACE, FONT: ink.FONT };
})();
