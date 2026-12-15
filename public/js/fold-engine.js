/* طَيُّ الْوَرَقِ: the paper and its folds, with no page in it (node loads it for
   tools/test-fold.js). A sheet is a set of flat faces; each face keeps its
   place on the paper (uv, inches, from the sheet's lower left corner) and its
   place in the world (P, inches: x to the right, y up from the table, z toward
   the child). A step is a list of motions (a fold about a line, a turn of the
   whole sheet, a press along a crease, a change of shape); each motion holds
   the faces as they are when it begins, so that the page can draw any moment
   of any step.

   Folds follow paper: a fold line cuts every face it crosses among the faces it
   folds, the faces on one side turn about the line, and a valley fold turns
   them up and over onto the top of the stack, a mountain fold under it. Paper
   has thickness (THICK): the line is lifted to the top of the stack, so what
   lands, lands on top, its layers in the reverse order, as on a table. */
(function () {
  'use strict';
  const THICK = 0.03;
  const EPS = 1e-7;

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / (len(a) || 1));
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  /* Turn p about the line through o along the unit vector d by th radians */
  function rotate(p, o, d, th) {
    const v = sub(p, o), c = Math.cos(th), s = Math.sin(th);
    const k = dot(d, v) * (1 - c);
    const x = cross(d, v);
    return add(o, [v[0] * c + x[0] * s + d[0] * k, v[1] * c + x[1] * s + d[1] * k, v[2] * c + x[2] * s + d[2] * k]);
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let nextId = 1;
  const face = (uv, P, soft, anc) => ({ id: nextId++, uv, P, soft: soft || uv.map(() => false), anc: anc || [] });
  const copy = (faces) => faces.map((f) => ({ ...f, uv: f.uv.map((q) => q.slice()), P: f.P.map((q) => q.slice()), soft: f.soft.slice() }));

  /* A sheet W by H lying on the table, centered, turned by yaw degrees (a
     square at -45 stands as a diamond with its corner (0, 0) toward the child) */
  function sheet(W, H, yaw = 0) {
    const a = (yaw * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const uv = [[0, 0], [W, 0], [W, H], [0, H]];
    const P = uv.map(([u, v]) => {
      const x = u - W / 2, z = -(v - H / 2);
      return [x * c - z * s, 0, x * s + z * c];
    });
    return [face(uv, P)];
  }

  /* Where a point of the paper is now: the face that holds it, and the affine
     map from that face's paper to its world */
  function inPoly(q, poly, tol) {
    let sign = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const c = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (c / l > tol) { if (sign < 0) return false; sign = 1; } else if (c / l < -tol) { if (sign > 0) return false; sign = -1; }
    }
    return true;
  }
  function mapPoint(f, q) {
    /* the triangle of the face's vertices with the largest area, for a steady map */
    let best = null, area = 0;
    const n = f.uv.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const A = f.uv[i], B = f.uv[j], C = f.uv[k];
      const s = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]));
      if (s > area) { area = s; best = [i, j, k]; }
    }
    const [i, j, k] = best, A = f.uv[i], B = f.uv[j], C = f.uv[k];
    const d = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    const l1 = ((q[0] - A[0]) * (C[1] - A[1]) - (q[1] - A[1]) * (C[0] - A[0])) / d;
    const l2 = ((B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0])) / d;
    return add(f.P[i], add(mul(sub(f.P[j], f.P[i]), l1), mul(sub(f.P[k], f.P[i]), l2)));
  }
  function locate(faces, q, pick) {
    const found = faces.filter((f) => inPoly(q, f.uv, 1e-6) && (!pick || pick(f)));
    if (!found.length) throw new Error(`no face holds the paper point ${q}`);
    /* the top one, when layers meet there */
    found.sort((a, b) => Math.max(...b.P.map((p) => p[1])) - Math.max(...a.P.map((p) => p[1])));
    return mapPoint(found[0], q);
  }
  /* A point given as {p: [u, v]} on the paper or {w: [x, y]} on the table,
     y up the screen as the child sees it from the front (world z = -y) */
  function where(faces, spec) {
    if (spec.w) return [spec.w[0], 0, -spec.w[1]];
    return locate(faces, spec.p, spec.pick);
  }

  /* Cut a face by the vertical plane through the table line (o, n): the parts
     on each side; soft marks a cut that is only for shaping, never drawn */
  function split(f, o, n, soft) {
    const tol = 1e-5;
    const d = f.P.map((p) => (p[0] - o[0]) * n[0] + (p[2] - o[2]) * n[2]);
    if (!d.some((x) => x < -tol) || !d.some((x) => x > tol)) return [f];
    const len = f.P.length;
    /* one side of the cut at a time (sign -1, then +1), edge by edge; soft[i]
       belongs to the edge from vertex i to the next */
    const side = (sign) => {
      const out = { uv: [], P: [], soft: [] };
      const put = (uv, P, s) => { out.uv.push(uv); out.P.push(P); out.soft.push(s); };
      for (let i = 0; i < len; i++) {
        const j = (i + 1) % len;
        const di = d[i] * sign, dj = d[j] * sign;
        const inI = di <= tol, inJ = dj <= tol;
        if (inI && inJ) put(f.uv[i], f.P[i], f.soft[i]);
        else if (inI && !inJ) {
          if (Math.abs(di) <= tol) put(f.uv[i], f.P[i], soft);
          else {
            const t = di / (di - dj);
            put(f.uv[i], f.P[i], f.soft[i]);
            put([f.uv[i][0] + (f.uv[j][0] - f.uv[i][0]) * t, f.uv[i][1] + (f.uv[j][1] - f.uv[i][1]) * t], lerp3(f.P[i], f.P[j], t), soft);
          }
        } else if (!inI && inJ && Math.abs(dj) > tol) {
          const t = di / (di - dj);
          put([f.uv[i][0] + (f.uv[j][0] - f.uv[i][0]) * t, f.uv[i][1] + (f.uv[j][1] - f.uv[i][1]) * t], lerp3(f.P[i], f.P[j], t), f.soft[i]);
        }
      }
      return out;
    };
    return [side(1), side(-1)].filter((x) => x.uv.length >= 3).map((x) => face(x.uv, x.P, x.soft, f.anc.concat(f.id)));
  }

  const bounds = (faces) => {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const f of faces) for (const p of f.P) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return { lo, hi, mid: mul(add(lo, hi), 0.5), size: len(sub(hi, lo)) };
  };
  const centroid = (f) => mul(f.P.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / f.P.length);
  const uvMid = (f) => [f.uv.reduce((s, q) => s + q[0], 0) / f.uv.length, f.uv.reduce((s, q) => s + q[1], 0) / f.uv.length];

  /* The motions. Each knows the faces it begins with (faces), what it does to a
     point of a face at a moment t from 0 to 1 (move), and where it ends (end). */
  function motion(kind, faces, ids, mover, extra) {
    const set = ids ? new Set(ids) : null;
    const m = {
      kind, faces, ids: set,
      moves: (f) => !set || set.has(f.id),
      at(t) {
        const e = ease(Math.min(1, Math.max(0, t)));
        return faces.map((f) => (m.moves(f) ? { ...f, P: f.P.map((p, i) => mover(p, e, f, i)) } : f));
      },
      point: (p, t) => mover(p, ease(Math.min(1, Math.max(0, t))), null, -1),
      ...extra,
    };
    return m;
  }

  /* A craft is written as steps of operations on a builder */
  function builder(start) {
    let faces = start;
    const steps = [];
    let step = null;
    const log = [];
    const push = (m) => { step.motions.push(m); faces = m.at(1); log.push(m); return m; };
    const api = {
      get faces() { return faces; },
      step(info, body) {
        step = { ...info, motions: [] };
        body(api);
        steps.push(step);
        return api;
      },
      /* fold: {to: [X, Y]} brings X onto Y; or {line: [A, B], side: S} folds the
         side holding S about the line A B. sel picks the faces that fold (all
         by default); kind valley (default) or mountain; angle in degrees. */
      fold(o) {
        const before = faces;
        let p0, n, X, Y;
        if (o.to) {
          X = where(before, o.to[0]); Y = where(before, o.to[1]);
          p0 = mul(add(X, Y), 0.5);
          n = unit([Y[0] - X[0], 0, Y[2] - X[2]]);
        } else {
          const A = where(before, o.line[0]), B = where(before, o.line[1]);
          const d = unit([B[0] - A[0], 0, B[2] - A[2]]);
          p0 = A; n = [d[2], 0, -d[0]];
          X = where(before, o.side);
          if ((X[0] - p0[0]) * n[0] + (X[2] - p0[2]) * n[2] > 0) n = mul(n, -1);
        }
        /* X's side is the side with a negative distance */
        const sel = o.sel || (() => true);
        let cut = [];
        for (const f of before) cut.push(...(sel(f) ? split(f, p0, n, false) : [f]));
        const side = (f) => { const c = centroid(f); return (c[0] - p0[0]) * n[0] + (c[2] - p0[2]) * n[2]; };
        const moving = cut.filter((f) => sel(f) && side(f) < 0);
        if (!moving.length) throw new Error('a fold that moves nothing');
        const all = bounds(cut);
        const valley = o.kind !== 'mountain';
        const height = valley ? all.hi[1] + THICK / 2 : all.lo[1] - THICK / 2;
        const axisO = [p0[0], height, p0[2]];
        const axisD = [-n[2], 0, n[0]];
        let angle = ((o.angle == null ? 180 : o.angle) * Math.PI) / 180;
        const test = centroid(moving[0]);
        const up = rotate(test, axisO, axisD, 0.01)[1] - test[1];
        if ((up > 0) !== valley) angle = -angle;
        /* the line as drawn: where it crosses the faces that fold */
        const ld = axisD;
        let lo = Infinity, hi = -Infinity;
        for (const f of cut) if (sel(f)) for (const p of f.P) {
          const dist = (p[0] - p0[0]) * n[0] + (p[2] - p0[2]) * n[2];
          if (Math.abs(dist) < 1e-4) { const s = dot(sub(p, p0), ld); lo = Math.min(lo, s); hi = Math.max(hi, s); }
        }
        const surface = valley ? all.hi[1] : all.lo[1];
        const crease = lo < hi ? [add([p0[0], surface, p0[2]], mul(ld, lo)), add([p0[0], surface, p0[2]], mul(ld, hi))] : null;
        /* a fold behind the sheet lifts it, as a hand does on a table */
        const ids = new Set(moving.map((f) => f.id));
        let low = 0;
        if (!valley) for (const f of moving) for (const p of f.P) low = Math.min(low, rotate(p, axisO, axisD, angle)[1]);
        const lift = low < 0 ? -low : 0;
        const m = motion('fold', cut, lift ? null : [...ids], (p, e, f) => {
          const q = !f || ids.has(f.id) ? rotate(p, axisO, axisD, angle * e) : p;
          return lift ? [q[0], q[1] + lift * e, q[2]] : q;
        }, {
          axis: { o: axisO, d: axisD }, angle, crease, valley, lift, folding: (f) => ids.has(f.id),
          X: X ? [X[0], (moving.length ? bounds(moving).hi[1] : 0), X[2]] : null,
          Y: o.to ? Y : null,
          dots: (o.dots || []).map(([a, b]) => [where(before, a), where(before, b)]),
        });
        if (!m.Y && X) {
          /* the ring where X lands: X turned all the way */
          const land = rotate(X, axisO, axisD, angle);
          m.Y = [land[0], 0, land[2]];
        }
        push(m);
        m.handle = { ids: moving.map((f) => f.id), axisO, axisD, angle, after: log.length };
        return m.handle;
      },
      /* open a fold again, all the way (1) or part of the way */
      unfold(h, part = 1) {
        let o = h.axisO, d = h.axisD;
        /* the line has moved with every motion of the whole sheet since */
        for (const m of log.slice(h.after)) if (!m.ids) {
          const o2 = m.point(o, 1), o3 = m.point(add(o, d), 1);
          o = o2; d = unit(sub(o3, o2));
        }
        const angle = -h.angle * part;
        const ids = new Set(h.ids);
        const live = faces.filter((f) => ids.has(f.id) || f.anc.some((x) => ids.has(x)));
        const all = new Set(live.map((f) => f.id));
        return push(motion('unfold', faces, [...all], (p, e) => rotate(p, o, d, angle * e), { axis: { o, d }, angle }));
      },
      /* turn the sheet over, left to right, as on a table: it rises while it turns */
      turn() {
        const b = bounds(faces);
        const top = b.hi[1], half = (b.hi[0] - b.lo[0]) / 2 + 0.4;
        const o = [b.mid[0], 0, b.mid[2]];
        const d = [0, 0, 1];
        return push(motion('turn', faces, null, (p, e) => {
          const h = top / 2 + half * Math.sin(Math.PI * e);
          return rotate(p, [o[0], h, o[2]], d, Math.PI * e);
        }, { axis: { o, d } }));
      },
      /* the whole sheet turned about a line and moved (standing it up) */
      rigid({ o = [0, 0, 0], d = [1, 0, 0], angle = 0, move = [0, 0, 0], settle = false }) {
        const th = (angle * Math.PI) / 180;
        let shift = move;
        if (settle) {
          /* end resting on the table, its middle over the middle */
          const end = faces.map((f) => ({ ...f, P: f.P.map((p) => rotate(p, o, unit(d), th)) }));
          const b = bounds(end);
          shift = add([-b.mid[0], -b.lo[1], -b.mid[2]], move);
        }
        return push(motion('rigid', faces, null, (p, e) => add(rotate(p, o, unit(d), th * e), mul(shift, e))));
      },
      /* a change of shape: each face's corners go where shape(face, P) says */
      shape(fn, ids) {
        const goal = new Map(faces.map((f) => [f.id, fn(f, f.P.map((p) => p.slice()))]));
        return push(motion('shape', faces, ids || null, (p, e, f, i) => (f ? lerp3(p, (goal.get(f.id) || f.P)[i], e) : p)));
      },
      /* press along a crease: nothing moves, the finger shows how */
      press(a, b) {
        const A = where(faces, a), B = where(faces, b);
        const top = bounds(faces).hi[1];
        return push(motion('press', faces, [], (p) => p, { crease: [[A[0], top, A[2]], [B[0], top, B[2]]] }));
      },
      /* a cut with scissors along a table line: every face it crosses is cut */
      cut(a, b) {
        const A = where(faces, a), B = where(faces, b);
        const d = unit([B[0] - A[0], 0, B[2] - A[2]]);
        faces = faces.flatMap((f) => split(f, A, [d[2], 0, -d[0]], false));
      },
      /* fine cuts for shaping, never drawn: every face cut by table lines */
      refine(lines) {
        for (const [a, b] of lines) {
          const A = where(faces, a), B = where(faces, b);
          const d = unit([B[0] - A[0], 0, B[2] - A[2]]);
          const n = [d[2], 0, -d[0]];
          faces = faces.flatMap((f) => split(f, A, n, true));
        }
      },
      /* take faces away (a strip cut off): they slide off toward the child */
      remove(pick, toward = [0, 0, 14]) {
        const ids = faces.filter(pick).map((f) => f.id);
        push(motion('slide', faces, ids, (p, e) => add(p, mul(toward, e)), { gone: true }));
        faces = faces.filter((f) => !ids.includes(f.id));
      },
      /* a new sheet in place of the old (the square, once cut) */
      replace(next) {
        faces = next;
      },
      done() { return { steps, final: faces }; },
    };
    return api;
  }

  /* the faces a fold moved, as they are now (cut since or not) */
  const member = (h) => { const ids = new Set(h.ids); return (f) => ids.has(f.id) || f.anc.some((x) => ids.has(x)); };

  const api = { THICK, member, sheet, builder, rotate, ease, bounds, centroid, uvMid, where, locate, copy, sub, add, mul, dot, cross, len, unit, lerp3 };
  if (typeof module !== 'undefined') module.exports = api;
  else window.foldEngine = api;
})();
