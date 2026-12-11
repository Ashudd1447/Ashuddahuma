/* الْحُرُوفُ تَتَصَافَحُ: the letters with a movement of their own, in the
   father's words (2026-12-05). Loaded with shake-derive.js, never by the
   page alone: what is decided here is written into the rig.

   ع غ, joining a letter before: "the arc of the عـ just grows to become a
     closed loop which looks like an inverted triangle". The open mouth of
     the head closes: all of the head melts from its old shape to its new.
   ه, joined on both sides: "the two loops of the هـ are rotating on their
     axis. Instead of being next to each other, they are now above one
     another". Its body turns a quarter turn and becomes ـهـ.
   ه and ة at the end of a word: it "stands up and loses one of the two
     loops": the whole letter melts into its end shape.
   ك, joining the letter after: the hamza flattens "into a line", the line
     moves "to join the upper end of the ك", and its weight bends the
     upright.

   Shapes: 0 alone, 1 at the start, 2 in the middle, 3 at the end. */
'use strict';
(() => {
  const ink = window.shakeInk, base0 = window.shakeDerive;
  const gainsLeft = (s) => (s[0] === 0 && s[1] === 1) || (s[0] === 3 && s[1] === 2);
  const gainsRight = (s) => (s[0] === 0 && s[1] === 3) || (s[0] === 1 && s[1] === 2);
  const tall = (bin, w, h, x) => { let a = -1, b = -1; for (let y = 0; y < h; y++) if (bin[y * w + x]) { if (a < 0) a = y; b = y; } return a < 0 ? 0 : b - a + 1; };
  const firstInk = (bin, w, h) => { let x = 0; while (x < w && !tall(bin, w, h, x)) x++; return x; };

  /* ه between two letters: everything but the joining stroke on its left turns */
  function haTurns(S, D, dx, A, step) {
    const px = A.px, o = ink.overlay(S, D, dx), { w, h } = o;
    const bodyFrom = (bin) => {
      const x0 = firstInk(bin, w, h), bar = Math.max(tall(bin, w, h, Math.min(w - 1, x0 + Math.round(0.03 * px))), 0.08 * px);
      let x = x0;
      while (x < w && tall(bin, w, h, x) < 1.5 * bar) x++;
      return x;
    };
    const cut = Math.max(0, Math.min(bodyFrom(o.s), bodyFrom(o.d)) - 2), uL = (cut + o.x0 - A.X) / px;
    const middle = (bin) => { let n = 0, sx = 0, sy = 0; for (let y = 0; y < h; y++) for (let x = cut; x < w; x++) if (bin[y * w + x]) { n++; sx += x; sy += y; } return [Math.round((sx / n + o.x0 - A.X) / px * 1e4) / 1e4, Math.round((sy / n + o.y0 - A.Y) / px * 1e4) / 1e4]; };
    step.secs = Math.max(step.secs || 0, 3.2); step.lead = Math.max(step.lead || 0, 0.55);
    return base0.decide(S, D, dx, A, { claim: [[uL, -9, 9, 9]], actors: [{ type: 'spin', turn: 90, from: middle(o.s), to: middle(o.d) }] });
  }

  /* ك giving its left hand: the upright above the base stroke, and the hamza */
  function kafBends(S, D, dx, A, step) {
    const px = A.px, o = ink.overlay(S, D, dx), { w, h } = o;
    if (!S.dots.length) return null;
    const xa = Math.min(w - 1, firstInk(o.s, w, h) + Math.round(0.12 * px));
    let top = 0;
    while (top < h && !o.s[top * w + xa]) top++;
    const cut = top - Math.round(0.035 * px);                 // the lines are read above this row; the ink is taken a little higher still
    const above = (bin) => { const m = new Uint8Array(w * h); for (let y = 0; y < cut; y++) for (let x = 0; x < w; x++) m[y * w + x] = bin[y * w + x]; return m; };
    const stem = base0.tidy(base0.walk(base0.thin(o.s, w, h), ink.edt(o.s, w, h), above(o.s), w, h), o.x0, o.y0);
    const all = base0.tidy(base0.walk(base0.thin(o.d, w, h), ink.edt(o.d, w, h), above(o.d), w, h), o.x0, o.y0);
    if (!stem || !all) return null;
    let k = 0;
    all.pts.forEach((p, i) => { if (p.x < all.pts[k].x) k = i; });   // the new shape's elbow is its leftmost point
    if (k < 2 || k > all.pts.length - 3) return null;
    const hz = S.dots.reduce((p, c) => (c.area > p.area ? c : p)), half = 0.62 * Math.max(hz.x1 - hz.x0, hz.y1 - hz.y0);
    const hamza = [(S.x0 + hz.cx - A.X) / px, (S.y0 + hz.cy - A.Y) / px, half / px, Math.max(0.02, Math.min(0.05, hz.area / (4 * half) / px))].map((v) => Math.round(v * 1e4) / 1e4);
    step.secs = Math.max(step.secs || 0, 3.4); step.lead = Math.max(step.lead || 0, 0.55);
    return base0.decide(S, D, dx, A, {
      claim: [[-9, -9, 9, (cut - Math.round(0.03 * px) + o.y0 - A.Y) / px]], ownDots: true,
      actors: [{ type: 'kaf', stem: base0.em(stem, A), low: base0.em({ pts: all.pts.slice(0, k + 1) }, A), flag: base0.em({ pts: all.pts.slice(k) }, A), hamza }],
    });
  }

  function decide(base, shapes, S, D, dx, A, step) {
    if ('عغ'.includes(base) && gainsRight(shapes)) return base0.decide(S, D, dx, A, { melt: (kind, u, v) => v < 0.02 });
    if ('هة'.includes(base) && shapes[0] === 0 && shapes[1] === 3) return base0.decide(S, D, dx, A, { melt: () => true });
    if (base === 'ه' && shapes[0] === 1 && shapes[1] === 2) return haTurns(S, D, dx, A, step);
    if (base === 'ك' && gainsLeft(shapes)) return kafBends(S, D, dx, A, step);
    return null;
  }

  window.shakeSpecial = { decide };
})();
