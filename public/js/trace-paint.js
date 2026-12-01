/* Painting a word as it is traced, pixel by pixel. Ported from the IQRA app
   (app/src/lib/tracePaint.ts), from one letter on a square to a word on a
   board of any shape.

   The word (without its marks) is drawn on a canvas and every pixel of its
   ink is given a moment: which stroke lights it, and how far along that
   stroke (a dot's pixels all at 0). A pixel's color shows when its stroke
   is done, or is the one being traced and the finger has passed its share,
   so tracing the ب of بَيْت lights the ب and nothing else.

   The moment is found as in IQRA: a pixel's place along a stroke is its
   projection onto the nearest segment of the polyline, and a pixel lights at
   the earliest moment of any segment whose ink it is (within the stroke's
   own half-width there, with a clear line of ink between), so where a later
   stroke runs over an earlier one the first pass inks the overlap, as a pen
   does on paper. A pixel no segment reaches falls to the nearest segment.

   `place` says where the text is drawn, in CSS px: { px, x, y } for a font
   size and an alphabetic baseline, centered. The word is drawn with its
   marks, which are traced too (the father, 2026-11-30); the strokes are in
   the frame of the bare word's ink box, whose letters fall on the same
   places. */
const tracePaint = (() => {
  const FONT = 'Noto Naskh Arabic';
  const REACH = 1.15;
  const REACH_PX = 1.5;
  const CHORD_CAP = 2.5;
  const CHORD_MAX = 80;

  function draw(ctx, text, place, scale, color) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.font = `700 ${place.px}px "${FONT}"`;
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color;
    ctx.fillText(text, place.x, place.y);
  }

  /* Where the word stands on a board of w by h CSS px: the largest size (at
     most `most` px) at which the word as shown, marks and all, fills at most
     `fit` of the width and of the height, centered. `box` is the ink box of
     the bare `text` there, in board px: the frame the strokes are in. */
  function layout(text, shown, w, h, fit = 0.84, most = 320) {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 100px "${FONT}"`;
    const m0 = ctx.measureText(shown);
    const w0 = m0.actualBoundingBoxLeft + m0.actualBoundingBoxRight;
    const h0 = m0.actualBoundingBoxAscent + m0.actualBoundingBoxDescent;
    const px = Math.min(most, 100 * Math.min((fit * w) / Math.max(w0, 1), (fit * h) / Math.max(h0, 1)));
    ctx.font = `700 ${px}px "${FONT}"`;
    const ms = ctx.measureText(shown);
    const x = w / 2 + (ms.actualBoundingBoxLeft - ms.actualBoundingBoxRight) / 2;
    const y = h / 2 + (ms.actualBoundingBoxAscent - ms.actualBoundingBoxDescent) / 2;
    const m = ctx.measureText(text);
    const box = {
      x: x - m.actualBoundingBoxLeft,
      y: y - m.actualBoundingBoxAscent,
      w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
    };
    return { px, x, y, box };
  }

  function clearLine(ink, w, h, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    for (let i = 1; i < n; i++) {
      const u = i / n;
      const x = Math.floor(x0 + dx * u), y = Math.floor(y0 + dy * u);
      if (x < 0 || y < 0 || x >= w || y >= h || !ink[y * w + x]) return false;
    }
    return true;
  }

  function halfChord(ink, w, h, x, y, nx, ny) {
    const at = (px, py) => {
      const ix = Math.floor(px), iy = Math.floor(py);
      return ix >= 0 && iy >= 0 && ix < w && iy < h && ink[iy * w + ix] === 1;
    };
    if (!at(x, y)) return 0;
    let plus = 0, minus = 0;
    while (plus < CHORD_MAX && at(x + nx * (plus + 0.5), y + ny * (plus + 0.5))) plus += 0.5;
    while (minus < CHORD_MAX && at(x - nx * (minus + 0.5), y - ny * (minus + 0.5))) minus += 0.5;
    return (plus + minus) / 2;
  }

  function segmentsOf(templates, scale, ink, w, h) {
    const segs = [];
    templates.forEach((t, s) => {
      if (t.pts.length === 1) {
        const x = t.pts[0][0] * scale, y = t.pts[0][1] * scale;
        const hw = Math.min(halfChord(ink, w, h, x, y, 1, 0), halfChord(ink, w, h, x, y, 0, 1));
        const reach = hw + 0.5;
        segs.push({ ax: x, ay: y, bx: x, by: y, len: 0, s, t0: 0, dt: 0, hw, reach, reach2: reach * reach, minx: x, miny: y, maxx: x, maxy: y });
        return;
      }
      const mine = [];
      for (let k = 0; k + 1 < t.pts.length; k++) {
        const a = t.pts[k], b = t.pts[k + 1];
        const ax = a[0] * scale, ay = a[1] * scale, bx = b[0] * scale, by = b[1] * scale;
        const len = Math.hypot(bx - ax, by - ay);
        if (len === 0) continue;
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        const hw = halfChord(ink, w, h, mx, my, -(by - ay) / len, (bx - ax) / len);
        mine.push({
          ax, ay, bx, by, len, s,
          t0: t.length > 0 ? t.cum[k] / t.length : 0,
          dt: t.length > 0 ? 1 / t.length / scale : 0,
          hw, reach: 0, reach2: 0,
          minx: Math.min(ax, bx), miny: Math.min(ay, by), maxx: Math.max(ax, bx), maxy: Math.max(ay, by),
        });
      }
      const sorted = mine.map((g) => g.hw).filter((v) => v > 0).sort((p, q) => p - q);
      const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
      for (const g of mine) {
        const hw = median > 0 ? Math.min(g.hw, median * CHORD_CAP) : g.hw;
        g.hw = hw;
        g.reach = hw * REACH + REACH_PX;
        g.reach2 = g.reach * g.reach;
      }
      segs.push(...mine);
    });
    return segs;
  }

  /* Each ink pixel's stroke and share, for `text` placed at `place` on a
     board of w by h CSS px drawn at `scale` device px per CSS px. */
  function buildRaster(text, place, bw, bh, templates, scale) {
    const w = Math.round(bw * scale), h = Math.round(bh * scale);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    draw(ctx, text, place, scale, '#000');
    const data = ctx.getImageData(0, 0, w, h).data;
    const ink = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) ink[i] = data[i * 4 + 3] >= 96 ? 1 : 0;
    const stroke = new Int16Array(w * h).fill(-1);
    const frac = new Float32Array(w * h);
    const segs = segmentsOf(templates, scale, ink, w, h);
    if (!segs.length) return { w, h, scale, stroke, frac };
    const cs = [], ct = [], cpx = [], cpy = [];
    for (let y = 0; y < h; y++) {
      const cy = y + 0.5;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!ink[i]) continue;
        const cx = x + 0.5;
        let anyD = Infinity, anyS = -1, anyT = 0;
        cs.length = ct.length = cpx.length = cpy.length = 0;
        for (const sg of segs) {
          const ox = cx < sg.minx ? sg.minx - cx : cx > sg.maxx ? cx - sg.maxx : 0;
          const oy = cy < sg.miny ? sg.miny - cy : cy > sg.maxy ? cy - sg.maxy : 0;
          const boxD = ox * ox + oy * oy;
          if (boxD > sg.reach2 && boxD >= anyD) continue;
          let u = 0;
          if (sg.len > 0) {
            u = ((cx - sg.ax) * (sg.bx - sg.ax) + (cy - sg.ay) * (sg.by - sg.ay)) / (sg.len * sg.len);
            u = u < 0 ? 0 : u > 1 ? 1 : u;
          }
          const px = sg.ax + (sg.bx - sg.ax) * u, py = sg.ay + (sg.by - sg.ay) * u;
          const dx = cx - px, dy = cy - py;
          const d = dx * dx + dy * dy;
          const t = sg.t0 + u * sg.len * sg.dt;
          if (d < anyD) { anyD = d; anyS = sg.s; anyT = t; }
          if (d <= sg.reach2) { cs.push(sg.s); ct.push(t); cpx.push(px); cpy.push(py); }
        }
        if (anyS < 0) continue;
        let earlyS = 32767, earlyT = Infinity;
        for (let k = 0; k < cs.length; k++) {
          if (cs[k] > earlyS || (cs[k] === earlyS && ct[k] >= earlyT)) continue;
          if (!clearLine(ink, w, h, cx, cy, cpx[k], cpy[k])) continue;
          earlyS = cs[k];
          earlyT = ct[k];
        }
        stroke[i] = earlyS !== 32767 ? earlyS : anyS;
        frac[i] = earlyS !== 32767 ? earlyT : anyT;
      }
    }
    return { w, h, scale, stroke, frac };
  }

  /* Paints the grey word with its colored pixels shown where `shown` says:
     per stroke, -1 for none, a share 0 to 1 for "this far along", 2 for all. */
  class Painter {
    constructor(canvas, raster, text, place, grey) {
      this.raster = raster;
      this.text = text;
      this.place = place;
      canvas.width = raster.w;
      canvas.height = raster.h;
      this.ctx = canvas.getContext('2d');
      this.tint = new Map();
      this.base = this.layer(grey);
    }

    layer(color) {
      const c = document.createElement('canvas');
      c.width = this.raster.w;
      c.height = this.raster.h;
      const g = c.getContext('2d', { willReadFrequently: true });
      draw(g, this.text, this.place, this.raster.scale, color);
      return g.getImageData(0, 0, this.raster.w, this.raster.h);
    }

    paint(shown, color) {
      let tint = this.tint.get(color);
      if (!tint) {
        tint = this.layer(color);
        this.tint.set(color, tint);
      }
      const out = new ImageData(new Uint8ClampedArray(this.base.data), this.base.width, this.base.height);
      const o = out.data, t = tint.data;
      const { stroke, frac } = this.raster;
      for (let i = 0, j = 0; i < stroke.length; i++, j += 4) {
        const s = stroke[i];
        if (s < 0) continue;
        const th = shown[s];
        if (th === undefined || th < 0) continue;
        if (th >= 2 || frac[i] <= th) {
          /* over the grey, the colored pixel as drawn (its own edge softness) */
          const a = t[j + 3] / 255;
          o[j] = t[j] * a + o[j] * (1 - a);
          o[j + 1] = t[j + 1] * a + o[j + 1] * (1 - a);
          o[j + 2] = t[j + 2] * a + o[j + 2] * (1 - a);
          o[j + 3] = Math.max(o[j + 3], t[j + 3]);
        }
      }
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.putImageData(out, 0, 0);
    }
  }

  return { FONT, layout, buildRaster, Painter, draw };
})();
