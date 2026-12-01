/* Tracing with a finger: the rule of what counts. Ported from the IQRA app
   (app/src/lib/tracing.ts), as plain functions node can load.

   A stroke is a polyline in writing order (or a single point: a dot to
   tap). The child traces the current stroke from its start to its end; the
   finger may be slow, may stop, may lift and come back, and what he has
   traced stays (the father, 2026-11-30: a four-year-old cannot write a word
   without lifting his finger, and lifting must not lose what is written).
   So:

   - A touch begins only near the dot: where the finger last reached, or the
     stroke's start when the touch is nearer to that. A touch anywhere else
     is ignored, never scolded.
   - While the finger moves, its nearest point on the stroke is looked for in
     a window one band ahead of the progress made (and a little behind, for a
     wobble), and progress only ever advances: the finger must travel the
     stroke in its direction, and a hop across a loop finds nothing near.
   - The stroke's turning points are checkpoints: the window does not pass
     one until the finger has come close to it, so a straight swipe along the
     teeth of س or across the mouth of a bowl stalls there.
   - Leaving the line (farther than the band, a finger's width) is the one
     slip. In IQRA the stroke then starts over; here the finger is simply
     let go: the dot waits where it had reached, and nothing traced is lost.
   - Reaching the end (0.94 of the length) completes the stroke.

   No clock anywhere: a child who traces slowly is never told to hurry. */
const traceRule = (() => {
  function makeTemplate(norm, box, minCheckSpacing = 0) {
    const pts = norm.map(([nx, ny]) => [box.x + nx * box.w, box.y + ny * box.h]);
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const length = cum[cum.length - 1];
    return { pts, cum, length, checks: turningPoints(pts, cum, minCheckSpacing) };
  }

  /* Where the stroke turns: the bottom of a bowl, the tip of a tooth. The
     turn at a point is the angle between the way in (the four points
     before) and the way out (the four after); a point is a turning point
     when that angle passes 40 degrees and is the sharpest near it, and
     turning points nearer than `spacing` merge into the sharper one. */
  function turningPoints(pts, cum, spacing) {
    const n = pts.length;
    if (n < 9) return [];
    const K = 4;
    const turn = new Array(n).fill(0);
    for (let i = K; i < n - K; i++) {
      const a = pts[i - K], b = pts[i], c = pts[i + K];
      const inX = b[0] - a[0], inY = b[1] - a[1], outX = c[0] - b[0], outY = c[1] - b[1];
      turn[i] = Math.abs(Math.atan2(inX * outY - inY * outX, inX * outX + inY * outY));
    }
    const MIN = (40 * Math.PI) / 180;
    const picked = [];
    for (let i = K; i < n - K; i++) {
      if (turn[i] < MIN) continue;
      let max = true;
      for (let k = i - 3; k <= i + 3; k++) if (k !== i && k >= 0 && k < n && turn[k] > turn[i]) max = false;
      if (!max) continue;
      const s = cum[i];
      const last = picked[picked.length - 1];
      if (last && s - last.s < spacing) {
        if (turn[i] > last.t) picked[picked.length - 1] = { s, t: turn[i] };
        continue;
      }
      picked.push({ s, t: turn[i] });
    }
    const L = cum[n - 1];
    return picked.map((p) => p.s).filter((s) => s > spacing * 0.6 && s < L - spacing * 0.6);
  }

  function pointAt(t, s) {
    if (t.pts.length === 1) return t.pts[0];
    const at = Math.max(0, Math.min(t.length, s));
    let i = 1;
    while (i < t.cum.length - 1 && t.cum[i] < at) i++;
    const a = t.pts[i - 1], b = t.pts[i];
    const span = t.cum[i] - t.cum[i - 1];
    const u = span === 0 ? 0 : (at - t.cum[i - 1]) / span;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  }

  /* The nearest point on the stroke to p, among arc lengths from..to. */
  function nearestAlong(t, p, from, to) {
    let best = { s: Math.max(0, from), d: Infinity };
    const lo = Math.max(0, from), hi = Math.min(t.length, to);
    for (let i = 1; i < t.pts.length; i++) {
      const s0 = t.cum[i - 1], s1 = t.cum[i];
      if (s1 < lo || s0 > hi) continue;
      const a = t.pts[i - 1], b = t.pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len2 = dx * dx + dy * dy;
      let u = len2 === 0 ? 0 : ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
      const uLo = s1 === s0 ? 0 : (lo - s0) / (s1 - s0);
      const uHi = s1 === s0 ? 1 : (hi - s0) / (s1 - s0);
      u = Math.max(Math.max(0, uLo), Math.min(Math.min(1, uHi), u));
      const q = [a[0] + dx * u, a[1] + dy * u];
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best.d) best = { s: s0 + (s1 - s0) * u, d };
    }
    return best;
  }

  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /* One stroke being traced. */
  class StrokeTracer {
    constructor(t, opts) {
      this.t = t;
      this.opts = opts;
      this.progress = 0;
      this.active = false;
      this.nextCheck = 0;
      this.closest = Infinity;
    }

    get isTap() { return this.t.pts.length === 1; }

    get fraction() {
      return this.t.length === 0 ? (this.progress > 0 ? 1 : 0) : this.progress / this.t.length;
    }

    /* Where the dot waits: the start, or where the finger last reached. */
    get dot() { return pointAt(this.t, this.progress); }

    setFraction(f) {
      this.progress = Math.max(0, Math.min(1, f)) * this.t.length;
      this.nextCheck = this.t.checks.filter((c) => c <= this.progress).length;
      this.closest = Infinity;
      this.active = false;
    }

    down(p) {
      if (this.isTap) {
        if (dist(p, this.t.pts[0]) <= this.opts.tapRadius) {
          this.progress = 1;
          return 'done';
        }
        return 'ignore';
      }
      /* The point the finger last reached is tried first: where a stroke
         bends back near its start, a finger put back on the waiting dot
         must carry on, not start over. */
      const dStart = dist(p, this.t.pts[0]);
      if (this.progress > 0) {
        const dDot = dist(p, this.dot);
        if (dDot <= this.opts.startRadius && dDot <= dStart) {
          this.active = true;
          return 'start';
        }
      }
      if (dStart <= this.opts.startRadius && this.progress === 0) {
        this.active = true;
        return 'start';
      }
      return 'ignore';
    }

    move(p) {
      if (!this.active || this.isTap) return 'idle';
      let { s, d } = nearestAlong(this.t, p, this.progress - this.opts.backSlack, this.progress + this.opts.lookahead);
      /* Up a tooth and back down passes the same line twice: on the way
         down the finger is as near the way up (behind) as the way down
         (ahead), so a point ahead that is nearly as near wins. The tooth's
         tip is a turning point, so this cannot skip the climb. */
      const ahead = nearestAlong(this.t, p, this.progress, this.progress + this.opts.lookahead);
      if (ahead.s > s && ahead.d <= d + this.opts.band * 0.35) ({ s, d } = ahead);
      if (d > this.opts.band) {
        this.active = false;
        return 'off';
      }
      while (this.nextCheck < this.t.checks.length) {
        const c = this.t.checks[this.nextCheck];
        this.closest = Math.min(this.closest, dist(p, pointAt(this.t, c)));
        if (s < c) break;
        if (this.closest <= this.opts.checkRadius) {
          this.nextCheck += 1;
          this.closest = Infinity;
          continue;
        }
        s = Math.min(s, Math.max(0, c - 0.5));
        break;
      }
      if (s > this.progress) this.progress = s;
      if (this.progress >= this.opts.done * this.t.length) {
        this.active = false;
        this.progress = this.t.length;
        return 'done';
      }
      return 'ok';
    }

    /* The finger lifted: what was traced stays. */
    up() {
      this.active = false;
      if (this.isTap) return this.progress > 0 ? 'done' : 'rest';
      if (this.progress >= this.opts.done * this.t.length) {
        this.progress = this.t.length;
        return 'done';
      }
      return 'rest';
    }

    reset() {
      this.progress = 0;
      this.active = false;
      this.nextCheck = 0;
      this.closest = Infinity;
    }
  }

  /* The tolerances, from the size of the writing: `unit` is the font size in
     CSS px. A finger is about 40 px wide. The lookahead is short on purpose,
     about one band, so a finger that jumps across the mouth of a bowl finds
     nothing near enough. */
  function tolerances(unit, strokeLength) {
    const band = Math.min(58, Math.max(32, unit * 0.16));
    return {
      band,
      startRadius: band * 1.8,
      tapRadius: band * 1.8,
      lookahead: Math.min(band * 2, Math.max(band, strokeLength * 0.12)),
      backSlack: band * 1.5,
      checkRadius: band * 0.5,
      done: 0.94,
    };
  }

  /* A dot's radius: no more than half the way to the nearest other dot, so
     the two dots of ت are told apart (never under 14 px). */
  function tapRadius(base, at, others) {
    let near = Infinity;
    for (const o of others) near = Math.min(near, dist(at, o));
    return Math.max(14, Math.min(base, near * 0.45));
  }

  return { makeTemplate, turningPoints, pointAt, nearestAlong, StrokeTracer, tolerances, tapRadius };
})();
if (typeof module !== 'undefined') module.exports = traceRule;
