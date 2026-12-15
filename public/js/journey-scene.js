/* رِحْلَةُ سَلَمَةَ: the picture of a place, drawn plainly in code until the father
   approves a painted one (plan, section 10). One canvas that fills the
   screen and stands still: the sky, the ground, the track the car takes,
   the place's things (each a stop), what has come to the place by his work,
   the car, and the morning mist over what lies ahead. journey.js says what
   is there (which stops are open, which animals have come, where the car
   stands) and this file draws it; nothing here knows about letters.

   By the site's rules for drawings: no figure has a face (an animal is a
   plain shape seen from the side, a beak part of its outline), animals keep
   their true sizes to each other, and nothing moves by a stylesheet: every
   movement is a picture drawn again (tween() below).

   Lengths are in units of the picture (about a hundredth of the screen's
   mean side); a thing is drawn around the point where it stands on the
   ground. Two layouts a place, for a screen wider than tall and for one
   taller than wide: the same things, set out again.

   journeyScene.create(canvas) gives: layout(place), paint(state),
   point(name) (where a thing or a stop's place for the car is, in page
   pixels), size(name), tween(ms, step), and the car's way between two stops
   (along()). */
'use strict';
(() => {
  const INK = '#4A3424';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  /* where things stand, as shares of the screen: [across, down] of the point on the ground */
  const LAYOUTS = {
    farm: {
      wide: {
        sky: 0.33,
        things: { hutch: [0.905, 0.675], pond: [0.715, 0.945], barn: [0.585, 0.565], pasture: [0.45, 0.955], stable: [0.345, 0.555], coop: [0.205, 0.93], yard: [0.135, 0.535], tree: [0.79, 0.50] },
        spots: [[0.895, 0.80], [0.735, 0.815], [0.60, 0.70], [0.465, 0.80], [0.355, 0.69], [0.235, 0.775], [0.14, 0.655]],
        enter: [1.06, 0.83], leave: [-0.06, 0.56], wait: [0.92, 0.985], gate: [0.975, 0.745],
      },
      tall: {
        sky: 0.2,
        things: { hutch: [0.80, 0.885], pond: [0.27, 0.955], barn: [0.70, 0.72], pasture: [0.25, 0.79], stable: [0.74, 0.555], coop: [0.22, 0.60], yard: [0.70, 0.40], tree: [0.78, 0.3] },
        spots: [[0.80, 0.95], [0.50, 0.90], [0.55, 0.795], [0.46, 0.715], [0.44, 0.64], [0.40, 0.555], [0.50, 0.455]],
        enter: [1.08, 0.965], leave: [-0.08, 0.33], wait: [0.58, 1.005], gate: [0.955, 0.90],
      },
    },
    /* the forest: tall things stand in the far row, low ones in the near row; the way goes between them */
    forest: {
      wide: {
        sky: 0.3,
        things: { oak: [0.885, 0.6], brook: [0.775, 0.955], log: [0.7, 0.585], stump: [0.605, 0.93], rocks: [0.525, 0.575], pines: [0.385, 0.59], pool: [0.375, 0.957], bush: [0.2, 0.935], hut: [0.118, 0.565] },
        spots: [[0.895, 0.79], [0.795, 0.81], [0.705, 0.7], [0.615, 0.795], [0.525, 0.69], [0.42, 0.7], [0.335, 0.8], [0.225, 0.8], [0.13, 0.675]],
        enter: [1.06, 0.83], leave: [-0.06, 0.57], wait: [0.935, 0.985], shelf: [0.262, 0.585],
      },
      tall: {
        sky: 0.18,
        /* (on an upright screen the way comes in at the top, where the tall oak can stand behind the rest, and winds down) */
        things: { oak: [0.75, 0.44], brook: [0.27, 0.45], log: [0.25, 0.535], stump: [0.77, 0.54], rocks: [0.75, 0.64], pines: [0.25, 0.71], pool: [0.72, 0.725], bush: [0.76, 0.82], hut: [0.27, 0.905] },
        spots: [[0.5, 0.405], [0.48, 0.46], [0.47, 0.535], [0.53, 0.575], [0.5, 0.65], [0.47, 0.71], [0.5, 0.765], [0.52, 0.84], [0.5, 0.92]],
        enter: [1.08, 0.37], leave: [-0.08, 0.985], wait: [0.56, 0.37], shelf: [0.84, 0.955], out: 0.62,
      },
    },
    /* the garden: a paved walk between its beds, the fountain at the far end */
    garden: {
      wide: {
        sky: 0.3,
        things: { arch: [0.915, 0.6], bench: [0.815, 0.945], roses: [0.745, 0.585], lily: [0.635, 0.958], tulips: [0.575, 0.58], glass: [0.44, 0.565], trellis: [0.4, 0.955], bath: [0.215, 0.935], fountain: [0.14, 0.585] },
        spots: [[0.905, 0.79], [0.805, 0.81], [0.74, 0.7], [0.64, 0.8], [0.57, 0.695], [0.455, 0.69], [0.375, 0.8], [0.235, 0.8], [0.15, 0.69]],
        enter: [1.06, 0.83], leave: [-0.06, 0.6], wait: [0.94, 0.985], shelf: [0.285, 0.58],
      },
      tall: {
        sky: 0.18,
        things: { arch: [0.76, 0.935], bench: [0.26, 0.955], roses: [0.24, 0.86], lily: [0.71, 0.762], tulips: [0.25, 0.745], glass: [0.75, 0.68], trellis: [0.26, 0.635], bath: [0.76, 0.545], fountain: [0.36, 0.44] },
        spots: [[0.55, 0.965], [0.5, 0.915], [0.47, 0.86], [0.52, 0.795], [0.47, 0.74], [0.52, 0.675], [0.48, 0.615], [0.52, 0.55], [0.58, 0.46]],
        enter: [1.08, 0.975], leave: [-0.08, 0.3], wait: [0.5, 1.005], shelf: [0.8, 0.42],
      },
    },
    home: {
      wide: { sky: 0.44, things: { house: [0.33, 0.72], bush: [0.56, 0.74] }, spots: [[0.66, 0.875]], enter: [1.06, 0.875], leave: [-0.08, 0.875] },
      tall: { sky: 0.36, things: { house: [0.46, 0.66], bush: [0.86, 0.69] }, spots: [[0.56, 0.86]], enter: [1.1, 0.86], leave: [-0.1, 0.86] },
    },
  };
  /* how tall a thing stands and how wide, in units, for its button and its mist */
  const SIZES = {
    hutch: [9, 8], pond: [30, 9], barn: [30, 26], pasture: [30, 9], stable: [20, 15], coop: [13, 12], yard: [16, 10], tree: [22, 30], house: [30, 24], car: [18, 9], shelf: [9, 8],
    oak: [24, 27], brook: [30, 8], log: [17, 8], stump: [10, 8], rocks: [19, 12], pines: [18, 25], pool: [27, 8], bush: [13, 9], hut: [20, 16],
    arch: [16, 21], bench: [15, 8], roses: [14, 10], lily: [28, 8], tulips: [20, 8], glass: [20, 16], trellis: [18, 14], bath: [9, 9], fountain: [19, 15],
  };
  /* what lies flat on the ground is drawn before whatever stands on it or beside it */
  const FLAT = new Set(['pond', 'pasture', 'brook', 'pool', 'lily']);

  function create(canvas) {
    const g = canvas.getContext('2d');
    let W = 0, H = 0, U = 8, dpr = 1, place = 'farm', L = LAYOUTS.farm.wide, back = null, backFor = '';

    /* ---------- the pen ---------- */
    const done = (fill, stroke = INK, lw = 0.3) => {
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
    };
    const E = (cx, cy, rx, ry, fill, stroke, rot = 0, lw) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); done(fill, stroke, lw); };
    const R = (x, y, w, h, r, fill, stroke, lw) => {
      const q = Math.min(r, w / 2, h / 2);
      g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.closePath();
      done(fill, stroke, lw);
    };
    const P = (pts, fill, stroke, lw, open) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (!open) g.closePath(); done(fill, stroke, lw); };
    const Q = (pts, stroke = INK, lw = 0.3) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i + 1 < pts.length; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); done(null, stroke, lw); };
    const shade = (rx, ry = rx * 0.16) => E(0, 0, rx, ry, 'rgba(60,40,20,.16)', null);
    /* a thing drawn around its place on the ground, s pixels to the unit, turned to face the other way when flip */
    const at = (x, y, s, flip, draw) => { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); draw(); g.restore(); };

    /* ---------- the farm's things ---------- */
    const THINGS = {
      barn() {
        shade(17, 2.4);
        P([[-13, 0], [13, 0], [13, -13], [9.2, -20], [0, -25], [-9.2, -20], [-13, -13]], '#C8553D');
        for (const x of [-8.7, -4.4, 4.4, 8.7]) Q([[x, 0], [x, -8], [x, -13 - (13 - Math.abs(x)) * 0.5]], 'rgba(74,52,36,.28)', 0.18);
        P([[-14.6, -12.4], [-10.4, -20.6], [0, -26.6], [10.4, -20.6], [14.6, -12.4], [13, -12.4], [9.2, -19.4], [0, -24.4], [-9.2, -19.4], [-13, -12.4]], '#7A4A3A');
        R(-5, -10.4, 10, 10.4, 0.4, '#F4E7D0');
        P([[-5, -10.4], [0, -10.4], [0, 0], [-5, 0]], null, INK, 0.3);
        Q([[-5, -10.4], [-2.5, -5.2], [0, 0]], INK, 0.24); Q([[0, -10.4], [-2.5, -5.2], [-5, 0]], INK, 0.24);
        Q([[5, -10.4], [2.5, -5.2], [0, 0]], INK, 0.24); Q([[0, -10.4], [2.5, -5.2], [5, 0]], INK, 0.24);
        R(-2.2, -19.4, 4.4, 4, 0.4, '#3B2A1F'); R(-2.2, -19.4, 4.4, 4, 0.4, null, '#F4E7D0', 0.5);
      },
      stable() {
        shade(11, 1.8);
        R(-9, -9.5, 18, 9.5, 0.3, '#C49A6C');
        for (let x = -6; x <= 6; x += 3) Q([[x, 0], [x, -5], [x, -9.5]], 'rgba(74,52,36,.3)', 0.16);
        P([[-10.6, -9], [10.6, -12.6], [10.6, -10.8], [-10.6, -7.6]], '#8C5A45');
        R(-3.2, -7.4, 6.4, 7.4, 0.3, '#3B2A1F');
        R(-3.2, -3.6, 6.4, 3.6, 0.2, '#A9825E'); Q([[-3.2, -3.6], [0, -1.8], [3.2, 0]], INK, 0.2);
      },
      coop() {
        shade(7, 1.2);
        for (const x of [-4, 4]) R(x - 0.4, -3.4, 0.8, 3.4, 0.1, '#8C6A4C');
        R(-5, -9.4, 10, 6.2, 0.4, '#E3B96F');
        P([[-6.2, -9], [0, -13], [6.2, -9]], '#B5533C');
        E(0.6, -6.4, 1.5, 1.7, '#3B2A1F');
        P([[-0.6, -3.3], [1.9, -3.3], [-4.4, 0], [-6.4, 0]], '#C49A6C');
        for (let k = 1; k <= 3; k++) Q([[-0.6 - k * 1.3, -3.3 + k * 0.72], [0.2 - k * 1.3, -3.1 + k * 0.72], [0.9 - k * 1.3, -3.3 + k * 0.72]], INK, 0.16);
      },
      hutch() {
        shade(5, 1);
        for (const x of [-3.4, 3.4]) R(x - 0.35, -2.4, 0.7, 2.4, 0.1, '#8C6A4C');
        R(-4.2, -6.6, 8.4, 4.4, 0.4, '#D7B98F');
        R(-3.5, -5.9, 4.2, 3, 0.2, '#F7F0E2');
        for (let x = -2.8; x < 0.6; x += 0.9) Q([[x, -5.9], [x, -4.4], [x, -2.9]], 'rgba(74,52,36,.45)', 0.12);
        R(1.4, -5.9, 2.2, 3, 0.2, '#3B2A1F');
        P([[-4.9, -6.4], [4.9, -7.4], [4.9, -6.6], [-4.9, -5.6]], '#8C5A45');
      },
      pond() {
        E(0, -1.6, 15.5, 4.9, '#8FC7A0', null);
        E(0, -1.6, 14.4, 4.2, '#72B9E0');
        E(-2, -2.2, 8.5, 2, 'rgba(255,255,255,.3)', null);
        Q([[3, -0.8], [5, -1.5], [7, -0.8]], 'rgba(255,255,255,.75)', 0.22); Q([[-8, -1.2], [-6.4, -1.8], [-4.8, -1.2]], 'rgba(255,255,255,.75)', 0.22);
        for (const [x, h] of [[11.4, 6], [12.6, 7.6], [13.7, 5.2], [10.3, 4.4]]) { Q([[x, -1], [x + 0.3, -1 - h / 2], [x - 0.2, -1 - h]], '#4F8A4B', 0.36); }
        E(12.4, -8.2, 0.5, 1.3, '#7A4A3A', null); E(11.2, -6.6, 0.5, 1.2, '#7A4A3A', null);
        E(-13.6, -0.2, 1.8, 1, '#B9B2A6'); E(-11.4, 0.6, 1.2, 0.7, '#CFC8BC');
      },
      pasture() {
        E(0, -4.8, 16.5, 5.4, '#9BCB74', null);
        R(5.5, -4.4, 6, 1.9, 0.4, '#8C6A4C'); R(6, -4.1, 5, 0.9, 0.3, '#72B9E0', null);
        for (let x = -15; x <= 15; x += 5) R(x - 0.45, -4.6, 0.9, 4.6, 0.15, '#C49A6C');
        for (const y of [-3.7, -1.7]) R(-15.4, y, 30.8, 0.8, 0.3, '#D7B98F');
      },
      yard() {
        shade(9, 1.4);
        g.beginPath(); g.moveTo(-7.5, 0); g.quadraticCurveTo(-7.8, -9.5, -1.5, -9.8); g.quadraticCurveTo(5.2, -9.5, 5, 0); g.closePath(); done('#E8C460');
        for (const [x, y] of [[-5, -3], [-3, -6.4], [0, -4], [2.2, -7], [3, -2.4], [-1.4, -1.4]]) Q([[x, y], [x + 0.8, y - 0.9], [x + 1.7, y - 0.3]], '#B98F2E', 0.2);
        R(5.6, -3.6, 3.6, 3.6, 1.1, '#D7C3A0'); Q([[6.3, -3.4], [7.4, -4.6], [8.5, -3.4]], INK, 0.22);
        E(-9.6, -0.5, 2, 0.8, '#9AA3AB'); E(-9.6, -0.8, 1.5, 0.45, '#E8C460', null);
      },
      tree() {
        shade(8, 1.4);
        P([[-1.6, 0], [1.6, 0], [1.1, -11], [-1.1, -11]], '#8C6A4C');
        for (const [x, y, r] of [[-5.6, -15.5, 6.4], [5.4, -16.2, 6.8], [0, -22, 7.6], [0, -13.6, 5.6]]) E(x, y, r, r * 0.94, '#5E9E45');
        for (const [x, y, r] of [[-5.6, -15.5, 6.4], [5.4, -16.2, 6.8], [0, -22, 7.6], [0, -13.6, 5.6]]) E(x, y, r - 0.3, r * 0.94 - 0.3, '#5E9E45', null);
        Q([[-4, -20], [-1.5, -23], [1.5, -22]], 'rgba(255,255,255,.28)', 0.5);
      },
      /* the shelf under the tree: a book stands on it for each story that has come */
      shelf(books) {
        R(-4, -6.2, 8, 6.2, 0.3, '#C49A6C');
        R(-3.3, -5.5, 6.6, 2.2, 0.2, '#7A5A40', null); R(-3.3, -2.8, 6.6, 2.2, 0.2, '#7A5A40', null);
        const COVER = ['#2A9D8F', '#C8553D', '#E9A43C', '#3E76C2', '#8C5A9C'];
        for (let k = 0; k < Math.min(books, 8); k++) R(2.3 - (k % 4) * 1.5, k < 4 ? -5.4 : -2.7, 1.2, 2.05, 0.15, COVER[k % COVER.length], INK, 0.14);
      },
      /* home */
      house() {
        shade(17, 2.2);
        R(-14, -15, 28, 15, 0.5, '#F2E3C6');
        P([[-16, -14.4], [-11, -22], [11, -22], [16, -14.4]], '#C8553D');
        R(-2.6, -9.5, 5.2, 9.5, 0.4, '#8C5A45'); E(1.4, -4.6, 0.36, 0.36, '#F2B84B', null);
        for (const x of [-11, 6]) { R(x, -11.4, 5, 5, 0.4, '#9FD0EE'); Q([[x + 2.5, -11.4], [x + 2.5, -8.9], [x + 2.5, -6.4]], INK, 0.2); Q([[x, -8.9], [x + 2.5, -8.9], [x + 5, -8.9]], INK, 0.2); }
        R(4.6, -21.5, 2.6, 4.5, 0.2, '#B9A08A');
      },
      bush() {
        if (place !== 'forest') {
          shade(5, 0.9);
          for (const [x, y, r] of [[-2.6, -2.4, 2.8], [2.4, -2.6, 3], [0, -4.4, 3.2]]) E(x, y, r, r * 0.9, '#5E9E45');
          return;
        }
        /* the forest's berry bush */
        shade(6.4, 1);
        const lumps = [[-3.6, -2.6, 3], [3.4, -2.8, 3.2], [0, -5, 3.6], [0, -2.4, 3]];
        for (const [x, y, r] of lumps) E(x, y, r, r * 0.9, '#4F8F3F');
        for (const [x, y, r] of lumps) E(x, y, r - 0.3, r * 0.9 - 0.3, '#4F8F3F', null);
        for (const [x, y] of [[-4, -3], [-2.2, -5.2], [0.4, -6.6], [2.6, -4.8], [4.2, -2.6], [0.6, -3.2], [-1.4, -1.8], [2, -1.6]]) E(x, y, 0.42, 0.42, '#C8553D', null);
      },

      /* ----- the forest ----- */
      oak() {
        shade(10, 1.6);
        P([[-2.2, 0], [2.2, 0], [1.5, -12], [-1.5, -12]], '#8C6A4C');
        P([[-1.3, -8.2], [-8.6, -11.9], [-8.4, -12.9], [-1.3, -10.2]], '#8C6A4C');
        E(0, -5, 0.9, 1.3, '#3B2A1F');
        const crown = [[-6.6, -16.4, 6.8], [6.6, -16.8, 7.2], [0, -21.6, 7.8], [0, -14.4, 6], [-3.4, -19, 6.4], [3.8, -19.4, 6.4]];
        for (const [x, y, r] of crown) E(x, y, r, r * 0.92, '#4F8F3F');
        for (const [x, y, r] of crown) E(x, y, r - 0.3, r * 0.92 - 0.3, '#4F8F3F', null);
        Q([[-4.6, -22], [-1.8, -25], [1.8, -24]], 'rgba(255,255,255,.24)', 0.55);
      },
      brook() {
        /* a winding band of water with rounded ends, its banks a little wider and greener */
        const band = (k, fill, stroke) => {
          g.beginPath(); g.moveTo(-15.5, -0.9);
          g.quadraticCurveTo(-15.7, -2.9 - k, -12, -3.6 - k); g.quadraticCurveTo(-6, -5.7 - k, 0, -3.7 - k); g.quadraticCurveTo(7, -1.7 - k, 12, -3.7 - k); g.quadraticCurveTo(15.9, -4.7 - k, 15.6, -2.7);
          g.quadraticCurveTo(15.4, -0.9 + k, 12, -0.8 + k); g.quadraticCurveTo(7, 1 + k, 0, -1 + k); g.quadraticCurveTo(-6, -3 + k, -12, 0.2 + k); g.quadraticCurveTo(-15.3, 1 + k, -15.5, -0.9);
          g.closePath(); done(fill, stroke);
        };
        band(0.55, '#8FC7A0', null); band(0, '#72B9E0');
        Q([[-11, -2.4], [-9.4, -3.3], [-7.8, -2.9]], 'rgba(255,255,255,.75)', 0.22); Q([[5.5, -1.3], [7, -1.9], [8.6, -1.5]], 'rgba(255,255,255,.75)', 0.22);
        /* a plank footbridge */
        R(-2.6, -4.9, 5.2, 5.6, 0.4, '#C49A6C');
        for (const y of [-3.5, -2.1, -0.7]) Q([[-2.6, y], [0, y], [2.6, y]], 'rgba(74,52,36,.45)', 0.14);
        E(11.6, -0.2, 1.5, 0.8, '#B9B2A6'); E(-12.6, -3.6, 1.2, 0.7, '#CFC8BC');
      },
      log() {
        shade(8.6, 1.1);
        R(-7.6, -4.7, 15.4, 4.7, 2.3, '#9C7450');
        for (const x of [-3.5, 0.4, 4.2]) Q([[x, -4.2], [x + 0.8, -2.4], [x, -0.5]], 'rgba(74,52,36,.35)', 0.16);
        E(-7.4, -2.35, 1.7, 2.35, '#D7B98F'); E(-7.4, -2.35, 0.85, 1.2, null, INK, 0, 0.16);
        /* mushrooms */
        for (const [x, h, r, c] of [[4.2, 2.6, 1.5, '#C8553D'], [6.2, 1.7, 1.1, '#E2A04A']]) {
          R(x - 0.3, -4.7 - h, 0.6, h, 0.2, '#F4E7D0');
          g.beginPath(); g.moveTo(x - r, -4.7 - h); g.quadraticCurveTo(x, -4.7 - h - r * 1.5, x + r, -4.7 - h); g.closePath(); done(c);
        }
      },
      stump() {
        shade(5, 0.9);
        P([[-4.6, 0], [-3.4, -1], [-3.4, -4.6], [3.4, -4.6], [3.4, -1], [4.6, 0]], '#8C6A4C');
        for (const x of [-1.6, 1.2]) Q([[x, -4], [x + 0.3, -2.2], [x, -0.4]], 'rgba(74,52,36,.35)', 0.16);
        E(0, -4.6, 3.4, 1.15, '#E3C79A'); E(0, -4.6, 2, 0.68, null, INK, 0, 0.14); E(0, -4.6, 0.8, 0.28, null, INK, 0, 0.14);
      },
      rocks() {
        shade(10.5, 1.5);
        P([[-9.4, 0], [-7.4, -6.6], [-2.4, -10.4], [3, -8.8], [5.2, -3], [4.4, 0]], '#A9A39A');
        P([[2, 0], [3.8, -5], [7.6, -6.6], [9.8, -2.6], [9.4, 0]], '#8F8A82');
        Q([[-6.4, -5.8], [-3, -7.2], [-1.4, -4.6]], 'rgba(74,52,36,.3)', 0.18); Q([[4.6, -4.2], [6.4, -4.8], [7.4, -3]], 'rgba(74,52,36,.3)', 0.18);
        g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-4.6, -4, -2.4, -4); g.quadraticCurveTo(-0.2, -4, 0.2, 0); g.closePath(); done('#3B332E');
      },
      pines() {
        for (const [x, k] of [[-4.6, 1.12], [4.8, 0.88]]) {
          g.save(); g.translate(x, 0); g.scale(k, k);
          shade(4.4, 0.8);
          R(-0.7, -3, 1.4, 3, 0.2, '#6F5540');
          P([[-5.4, -3], [0, -12], [5.4, -3]], '#3E7D4F'); P([[-4.4, -9], [0, -17.5], [4.4, -9]], '#3E7D4F'); P([[-3.2, -14.5], [0, -22], [3.2, -14.5]], '#3E7D4F');
          g.restore();
        }
      },
      pool() {
        E(0, -1.6, 13.6, 4.4, '#7FB58E', null);
        E(0, -1.6, 12.5, 3.7, '#6BAFD6');
        E(2.6, -2.2, 7, 1.7, 'rgba(255,255,255,.26)', null);
        for (const [x, y, r] of [[-6.4, -1.8, 1.5], [-3, -0.6, 1.2], [5.6, -0.9, 1.4]]) { E(x, y, r, r * 0.42, '#5E9E45'); Q([[x, y], [x + r * 0.5, y - r * 0.2], [x + r, y]], INK, 0.12); }
        for (const [x, h] of [[-11.2, 5.6], [-12.4, 7], [-10.2, 4.2]]) Q([[x, -1], [x - 0.3, -1 - h / 2], [x + 0.2, -1 - h]], '#4F8A4B', 0.36);
        E(-12.2, -7.6, 0.5, 1.2, '#7A4A3A', null);
        E(11.4, -0.1, 1.6, 0.8, '#B9B2A6');
      },
      hut() {
        shade(11, 1.7);
        R(-8, -8.6, 16, 8.6, 0.3, '#B98A5E');
        for (const y of [-6.6, -4.4, -2.2]) Q([[-8, y], [0, y], [8, y]], 'rgba(74,52,36,.35)', 0.16);
        R(3.4, -15.2, 2.2, 3.6, 0.2, '#A9A39A');
        P([[-9.8, -8.2], [0, -15.6], [9.8, -8.2]], '#6F8F5A');
        R(-2, -6.2, 4, 6.2, 0.3, '#5C4033'); E(1.1, -3, 0.3, 0.3, '#F2B84B', null);
        R(3.6, -6.4, 3.2, 2.8, 0.3, '#BFE3F5'); Q([[5.2, -6.4], [5.2, -5], [5.2, -3.6]], INK, 0.18); Q([[3.6, -5], [5.2, -5], [6.8, -5]], INK, 0.18);
      },

      /* ----- the garden: what flowers opens when its stop is finished ----- */
      arch(bloom) {
        shade(8, 1.2);
        for (const x of [-6.4, 5]) R(x, -13, 1.4, 13, 0.3, '#F7F1E4');
        g.beginPath(); g.moveTo(-5.7, -13); g.quadraticCurveTo(0, -23.4, 5.7, -13); g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'butt'; g.stroke();
        g.strokeStyle = '#F7F1E4'; g.lineWidth = 1.4; g.stroke();
        const leaves = [[-5.8, -11.5], [-5.4, -15], [-3.8, -17.6], [-1.4, -18.9], [1.4, -18.9], [3.8, -17.6], [5.4, -15], [5.8, -11.5], [-5.9, -7.6], [5.9, -7.6]];
        for (const [x, y] of leaves) E(x, y, 1.5, 1.2, '#5E9E45');
        leaves.forEach(([x, y], i) => { if (bloom || i % 3 === 0) E(x + 0.3, y - 0.2, bloom ? 0.75 : 0.4, bloom ? 0.75 : 0.4, i % 2 ? '#E86A8C' : '#F2A3B5', bloom ? INK : null, 0, 0.14); });
      },
      bench() {
        shade(8, 1);
        for (const x of [-5.6, 5]) { R(x, -3.2, 0.7, 3.2, 0.15, '#8C6A4C'); R(x, -7.4, 0.7, 4.4, 0.15, '#8C6A4C'); }
        for (const y of [-7.2, -5.6]) R(-6.4, y, 12.8, 1, 0.3, '#C49A6C');
        R(-6.8, -3.9, 13.6, 1.1, 0.4, '#C49A6C');
      },
      roses(bloom) {
        shade(7, 1);
        const lumps = [[-3.8, -2.8, 3.2], [3.6, -3, 3.4], [0, -5.6, 3.8], [0, -2.6, 3.2]];
        for (const [x, y, r] of lumps) E(x, y, r, r * 0.9, '#5E9E45');
        for (const [x, y, r] of lumps) E(x, y, r - 0.3, r * 0.9 - 0.3, '#5E9E45', null);
        for (const [x, y] of [[-4.4, -3.4], [-2, -6.2], [0.8, -7.6], [3, -5.4], [4.6, -2.8], [0.4, -3.6], [-1.8, -2]]) {
          if (bloom) { E(x, y, 0.95, 0.9, '#D8344E'); Q([[x - 0.4, y + 0.1], [x, y - 0.5], [x + 0.4, y + 0.1]], '#9E1F35', 0.16); } else E(x, y, 0.36, 0.45, '#D8344E', null);
        }
      },
      lily(bloom) {
        E(0, -1.6, 14.2, 4.5, '#B7D7A8', null);
        E(0, -1.6, 13.2, 3.8, '#72B9E0');
        E(-2.4, -2.2, 7.6, 1.8, 'rgba(255,255,255,.3)', null);
        for (const [x, y, r] of [[-7, -1.6, 1.6], [-2.6, -0.5, 1.3], [3.4, -2.6, 1.5], [7.4, -1, 1.4]]) {
          E(x, y, r, r * 0.42, '#5E9E45');
          if (bloom) { for (const d of [-0.5, 0, 0.5]) E(x + d * 0.9, y - 0.5 - (d ? 0 : 0.3), 0.36, 0.62, '#FFFFFF', INK, d * 0.7, 0.12); E(x, y - 0.35, 0.22, 0.2, '#F2B84B', null); }
        }
        E(-12.4, 0.1, 1.5, 0.8, '#CFC8BC'); E(12.2, -0.2, 1.3, 0.7, '#B9B2A6');
      },
      tulips(bloom) {
        shade(10.4, 1);
        R(-9.6, -1.5, 19.2, 1.5, 0.7, '#8C6A4C');
        const cups = ['#E24A4A', '#F2B84B', '#E86A8C', '#F2B84B', '#E24A4A', '#B56ACF', '#E86A8C'];
        cups.forEach((c, i) => {
          const x = -8.1 + i * 2.7, h = 4 + (i % 2) * 0.8;
          Q([[x, -1.4], [x + 0.2, -1.4 - h / 2], [x, -1.4 - h]], '#4F8A4B', 0.34);
          P([[x, -2.2], [x - 1.5, -3.6], [x - 0.2, -3]], '#5E9E45', INK, 0.14);
          if (bloom) { g.beginPath(); g.moveTo(x - 0.95, -1.5 - h); g.quadraticCurveTo(x - 1, -0.1 - h, x, -0.2 - h); g.quadraticCurveTo(x + 1, -0.1 - h, x + 0.95, -1.5 - h); g.lineTo(x + 0.45, -1 - h); g.lineTo(x, -1.6 - h); g.lineTo(x - 0.45, -1 - h); g.closePath(); done(c); } else E(x, -1.6 - h, 0.4, 0.6, '#6FAE4E');
        });
      },
      glass() {
        shade(11, 1.6);
        R(-9, -9, 18, 9, 0.3, 'rgba(203,232,243,.92)');
        for (const [x, r] of [[-5.6, 2.2], [-1.6, 2.8], [3.2, 2.4], [6.4, 1.8]]) E(x, -1.6 - r * 0.5, r, r * 0.9, '#5E9E45', null);
        P([[-9.8, -9], [0, -15.2], [9.8, -9]], 'rgba(203,232,243,.92)');
        for (const x of [-4.5, 0, 4.5]) Q([[x, -9], [x, -4.5], [x, 0]], '#FFFFFF', 0.4);
        Q([[-9, -4.6], [0, -4.6], [9, -4.6]], '#FFFFFF', 0.4); Q([[-4.9, -12.1], [0, -12.1], [4.9, -12.1]], '#FFFFFF', 0.4); Q([[0, -15.2], [0, -12], [0, -9]], '#FFFFFF', 0.4);
        R(-9, -9, 18, 9, 0.3, null, INK); P([[-9.8, -9], [0, -15.2], [9.8, -9]], null, INK);
      },
      trellis(bloom) {
        shade(9.6, 1.3);
        for (const x of [-7.6, -2.8, 2, 6.8]) R(x, -11, 0.9, 11, 0.2, '#C49A6C');
        R(-9, -12.4, 18, 1.4, 0.4, '#A9825E');
        for (const x of [-7, -3.5, 0, 3.5, 7]) R(x - 0.35, -13.4, 0.7, 1, 0.15, '#A9825E');
        for (const [x, y] of [[-7, -10.6], [-5, -12.2], [-2.4, -11], [0.2, -12.4], [2.8, -10.8], [5.2, -12.2], [7.2, -10.4], [-7.4, -7.4], [7.6, -7]]) E(x, y, 1.6, 1.25, '#5E9E45');
        if (bloom) for (const [x, y] of [[-5.6, -9.4], [-0.6, -9.8], [4.2, -9.2]]) { for (const [dx, dy] of [[0, 0], [-0.5, 0.7], [0.5, 0.7], [0, 1.4]]) E(x + dx, y + dy, 0.46, 0.46, '#8C5A9C', null); }
      },
      bath() {
        shade(4.2, 0.8);
        E(0, -0.3, 2.4, 0.8, '#CFC8BC');
        R(-0.8, -5, 1.6, 4.9, 0.3, '#CFC8BC');
        g.beginPath(); g.moveTo(-3.4, -6.2); g.quadraticCurveTo(0, -3.4, 3.4, -6.2); g.closePath(); done('#CFC8BC');
        E(0, -6.2, 3.4, 0.7, '#72B9E0');
      },
      fountain(bloom, state) {
        shade(11, 1.5);
        E(0, -1.5, 9, 2.7, '#CFC8BC');
        E(0, -2, 7.8, 1.95, '#72B9E0');
        R(-1, -8.6, 2, 7, 0.4, '#CFC8BC');
        g.beginPath(); g.moveTo(-4.4, -9.8); g.quadraticCurveTo(0, -6.4, 4.4, -9.8); g.closePath(); done('#CFC8BC');
        E(0, -9.8, 4.4, 0.85, '#72B9E0');
        R(-0.5, -12.6, 1, 2.9, 0.3, '#CFC8BC');
        if (state && state.whole) {
          /* the water runs: up from the top, over the upper bowl, down into the basin */
          for (const side of [-1, 1]) {
            Q([[0, -12.6], [side * 1.4, -16.4], [side * 3, -9.9]], '#BFE3F5', 0.5);
            Q([[side * 4.1, -9.6], [side * 6, -8.6], [side * 6.2, -2.4]], '#BFE3F5', 0.42);
          }
          Q([[0, -12.6], [0, -15.6], [0, -13]], '#BFE3F5', 0.5);
          for (const [x, y] of [[-6.2, -2.2], [6.2, -2.2], [-3, -9.8], [3, -9.8]]) E(x, y, 0.9, 0.3, 'rgba(255,255,255,.8)', null);
        }
      },
    };

    /* ---------- what comes to the farm, and the car ---------- */
    /* each faces left; a plain shape with no eye, nose or mouth */
    const ANIMALS = {
      rabbit() {
        shade(2.3, 0.4);
        E(1.9, -1.5, 0.55, 0.55, '#FFFFFF');
        E(0, -1.5, 2, 1.35, '#B9A58E');
        E(-1.5, -4.3, 0.42, 1.35, '#B9A58E', INK, -0.18); E(-2.2, -4.2, 0.42, 1.3, '#B9A58E', INK, -0.42);
        E(-1.9, -2.6, 1, 0.92, '#B9A58E');
        E(-1.3, -0.25, 0.75, 0.32, '#B9A58E'); E(1, -0.3, 0.95, 0.36, '#B9A58E');
      },
      duck() {
        shade(2.2, 0.36);
        for (const x of [-0.4, 0.5]) Q([[x, -0.9], [x, -0.4], [x - 0.5, 0]], '#E9A43C', 0.26);
        g.beginPath(); g.moveTo(-1.9, -1.9); g.quadraticCurveTo(-1.6, -0.5, 0.2, -0.55); g.quadraticCurveTo(2, -0.6, 2.7, -2.7); g.quadraticCurveTo(1.4, -2.3, 0.2, -2.6); g.quadraticCurveTo(-1.2, -2.9, -1.9, -1.9); g.closePath(); done('#FFFFFF');
        Q([[-0.3, -1.9], [0.7, -1.2], [1.7, -1.9]], 'rgba(74,52,36,.35)', 0.16);
        P([[-2.5, -3.45], [-3.7, -3.2], [-2.5, -2.9]], '#E9A43C');
        E(-1.75, -3.3, 0.82, 0.8, '#FFFFFF');
        P([[-1.5, -2.6], [-1.2, -1.9], [-2, -1.9], [-2.1, -2.6]], '#FFFFFF', null);
      },
      cow() {
        shade(6.5, 0.9);
        for (const x of [-4.4, -2.9, 2.6, 4.1]) R(x - 0.5, -3.6, 1, 3.6, 0.3, '#F7F2EA');
        for (const x of [-4.4, -2.9, 2.6, 4.1]) R(x - 0.5, -0.7, 1, 0.7, 0.2, '#4A3F38', null);
        E(1.9, -2.7, 1.15, 0.75, '#F2B8B0');
        R(-6, -8.2, 11.4, 5.4, 2.2, '#F7F2EA');
        g.save(); R(-6, -8.2, 11.4, 5.4, 2.2, null, null); g.clip();
        E(-0.6, -7.4, 2.5, 1.9, '#3B332E', null); E(3.9, -4.3, 2.1, 1.6, '#3B332E', null); E(-4.9, -4, 1.4, 1.2, '#3B332E', null);
        g.restore();
        R(-6, -8.2, 11.4, 5.4, 2.2, null, INK);
        Q([[5.4, -7.2], [6.9, -5.6], [6.5, -3.4]], INK, 0.3); E(6.5, -3, 0.45, 0.7, '#3B332E', null);
        E(-6, -9.9, 0.75, 0.4, '#F7F2EA', INK, -0.5);
        Q([[-7.3, -10.2], [-7.8, -11.2], [-7, -11.5]], '#E8DCC0', 0.42); Q([[-7.3, -10.2], [-7.8, -11.2], [-7, -11.5]], INK, 0.14);
        R(-9.4, -9.8, 3.7, 2.8, 1.2, '#F7F2EA');
        E(-9, -7.75, 0.95, 0.7, '#F2B8B0', null); R(-9.4, -9.8, 3.7, 2.8, 1.2, null, INK);
      },
      sheep() {
        shade(3.9, 0.6);
        for (const x of [-2.3, -1.2, 1.3, 2.3]) R(x - 0.35, -2.2, 0.7, 2.2, 0.2, '#4A433D');
        const fluff = [[-2.3, -3.3, 1.55], [-0.7, -2.9, 1.5], [1.1, -3, 1.55], [2.5, -3.5, 1.45], [1.8, -4.7, 1.5], [0.1, -5, 1.6], [-1.6, -4.7, 1.5]];
        for (const [x, y, r] of fluff) E(x, y, r, r, '#F7F1E4');
        for (const [x, y, r] of fluff) E(x, y, r - 0.3, r - 0.3, '#F7F1E4', null);
        E(-3.6, -4.2, 1.05, 1.35, '#5A524B', INK, 0.5);
        E(-2.8, -5.2, 0.65, 0.32, '#5A524B', INK, 0.5);
      },
      horse() {
        shade(6.4, 0.9);
        for (const x of [-3.9, -2.6, 2.9, 4.2]) R(x - 0.48, -4.4, 0.96, 4.4, 0.3, '#8A5A3C');
        for (const x of [-3.9, -2.6, 2.9, 4.2]) R(x - 0.48, -0.65, 0.96, 0.65, 0.2, '#3B2A1F', null);
        g.beginPath(); g.moveTo(4.8, -7.8); g.quadraticCurveTo(7.6, -6.8, 6.6, -2.4); g.quadraticCurveTo(5.4, -4.6, 4.6, -6.4); g.closePath(); done('#3B2A1F');
        E(0.4, -6.4, 5.4, 2.5, '#8A5A3C');
        P([[-2.4, -8.2], [-5, -12.2], [-3.2, -13.1], [0, -8]], '#8A5A3C');
        E(-5.9, -11.3, 2.1, 1.05, '#8A5A3C', INK, -0.55);
        P([[-4.3, -12.9], [-3.9, -14.3], [-3.3, -13]], '#8A5A3C');
        P([[-3.4, -13.2], [-2.5, -12.9], [-0.2, -8.3], [-0.9, -8.1]], '#3B2A1F');
      },
      rooster() {
        shade(2.3, 0.38);
        for (const x of [-0.2, 0.7]) Q([[x, -1.4], [x, -0.5], [x - 0.6, 0]], '#E9A43C', 0.24);
        for (const [dx, dy] of [[3.4, -4.9], [3.9, -3.9], [3.6, -2.7]]) Q([[1.3, -2.3], [2.6, -4.1 + (dy + 3.9) * 0.4], [dx, dy]], '#2F6B4F', 0.75);
        E(0.3, -2.4, 1.9, 1.45, '#D98B3A');
        P([[-0.6, -3.2], [-1.6, -4.9], [-0.3, -4.9], [0.6, -3.2]], '#E2A04A');
        E(-1.05, -5.15, 0.75, 0.72, '#E2A04A');
        for (const x of [-1.5, -1.05, -0.6]) E(x, -5.95, 0.3, 0.42, '#D93A2B', null);
        P([[-1.7, -5.25], [-2.6, -5], [-1.7, -4.8]], '#E9A43C');
        E(-1.5, -4.4, 0.28, 0.46, '#D93A2B', null);
      },
      hen(color = '#B5764A') {
        shade(1.9, 0.32);
        for (const x of [-0.2, 0.6]) Q([[x, -1.1], [x, -0.4], [x - 0.5, 0]], '#E9A43C', 0.22);
        g.beginPath(); g.moveTo(-1.5, -2); g.quadraticCurveTo(-1.5, -0.6, 0.2, -0.7); g.quadraticCurveTo(1.8, -0.8, 2.3, -3); g.quadraticCurveTo(1.3, -2.5, 0.3, -2.7); g.quadraticCurveTo(-0.9, -2.9, -1.5, -2); g.closePath(); done(color);
        E(-1.3, -3.1, 0.66, 0.64, color);
        E(-1.3, -3.8, 0.34, 0.26, '#D93A2B', null);
        P([[-1.85, -3.2], [-2.6, -3], [-1.85, -2.8]], '#E9A43C');
      },
      hens() {
        g.save(); g.translate(-2.6, 0.2); ANIMALS.hen('#B5764A'); g.restore();
        g.save(); g.translate(1.8, -0.9); g.scale(-1, 1); ANIMALS.hen('#F7F1E4'); g.restore();
        g.save(); g.translate(2.4, 0.9); ANIMALS.hen('#5A4A42'); g.restore();
      },
    };
    Object.assign(ANIMALS, {
      /* ----- the forest's ----- */
      sparrow(body = '#A9825E', wing = '#7A5A40') {
        for (const x of [-0.1, 0.5]) Q([[x, -0.5], [x, -0.2], [x - 0.3, 0]], '#8C6A4C', 0.16);
        P([[1, -1.3], [2.4, -1.9], [2.3, -1]], wing);
        E(0, -1.1, 1.3, 0.85, body);
        E(-1.05, -1.75, 0.64, 0.6, body);
        P([[-1.62, -1.9], [-2.3, -1.72], [-1.62, -1.55]], '#E9A43C');
        E(0.35, -1.15, 0.8, 0.5, wing, INK, 0.3, 0.16);
      },
      fox() {
        shade(4.2, 0.6);
        for (const x of [-1.9, -1.1, 1.6, 2.4]) R(x - 0.3, -1.7, 0.6, 1.7, 0.2, '#4A3424');
        /* the tail, its tip white inside the tail's own outline */
        const tail = () => { g.beginPath(); g.moveTo(2.9, -3); g.quadraticCurveTo(6.3, -4.6, 6.6, -1.9); g.quadraticCurveTo(5, -0.9, 3, -2.1); g.closePath(); };
        tail(); done('#D9772E', null);
        g.save(); tail(); g.clip(); E(6.5, -2.4, 1.25, 1.5, '#FFFFFF', null); g.restore();
        tail(); done(null, INK);
        E(0.4, -2.7, 3, 1.3, '#D9772E');
        P([[-2.1, -3.5], [-4.7, -2.9], [-2.4, -1.9]], '#D9772E');
        E(-2.3, -3.2, 1.1, 1.05, '#D9772E');
        P([[-2.9, -4], [-2.7, -5.3], [-2, -4.2]], '#D9772E'); P([[-2, -4.1], [-1.6, -5.3], [-1.2, -3.9]], '#D9772E');
        E(-1.6, -1.95, 1, 0.55, '#FFFFFF', null);
      },
      squirrel() {
        shade(1.9, 0.34);
        g.beginPath(); g.moveTo(0.9, -0.4); g.quadraticCurveTo(3.4, -0.6, 3, -3.2); g.quadraticCurveTo(2.6, -5, 1, -4.4); g.quadraticCurveTo(2.2, -3.6, 1.6, -2.2); g.quadraticCurveTo(1.3, -1.3, 0.9, -0.4); g.closePath(); done('#C7743E');
        E(0, -1.35, 1.1, 1.35, '#B5653A');
        E(-0.9, -2.75, 0.72, 0.66, '#B5653A');
        P([[-0.9, -3.3], [-0.7, -4.1], [-0.3, -3.2]], '#B5653A');
        E(-0.7, -1.3, 0.5, 0.75, '#E9CDA8', null);
        E(-0.5, -0.2, 0.75, 0.3, '#B5653A');
      },
      owl() {
        for (const x of [-0.4, 0.3]) Q([[x, -0.3], [x, -0.1], [x - 0.3, 0]], '#8C6A4C', 0.18);
        E(0, -1.9, 1.2, 1.75, '#8A6A4C');
        E(-0.45, -1.7, 0.6, 1.15, '#D7B98F', null);
        E(0.5, -1.9, 0.6, 1.3, '#6F5540', INK, 0.15, 0.16);
        E(-0.1, -3.6, 1.05, 0.92, '#8A6A4C');
        P([[-0.9, -4.2], [-1.1, -5], [-0.4, -4.4]], '#8A6A4C'); P([[0.2, -4.4], [0.7, -5.1], [0.8, -4.2]], '#8A6A4C');
        P([[-1.05, -3.6], [-1.55, -3.35], [-1.05, -3.2]], '#E9A43C');
      },
      falcon() {
        for (const x of [-0.3, 0.4]) Q([[x, -0.4], [x, -0.15], [x - 0.3, 0]], '#E9A43C', 0.2);
        P([[0.6, -1.2], [2.9, 0.1], [1.9, -1.9]], '#5F5348');
        E(0, -2, 1.05, 1.85, '#8D7B68', INK, 0.25);
        E(-0.35, -1.9, 0.55, 1.2, '#E9DCC4', null, 0.25);
        E(0.55, -2.1, 0.6, 1.5, '#5F5348', INK, 0.3, 0.16);
        E(-0.7, -3.9, 0.82, 0.76, '#8D7B68');
        P([[-1.35, -4.05], [-2, -3.7], [-1.5, -3.45]], '#E9A43C');
      },
      birds() {
        g.save(); g.lineCap = 'round';
        for (const [x, y, k] of [[-2.6, -2.4, 1], [0.6, -4.4, 1.15], [2.9, -1.6, 0.9]]) {
          Q([[x - 1.5 * k, y - 0.2 * k], [x - 0.7 * k, y - 1.4 * k], [x, y]], '#3B332E', 0.5); Q([[x, y], [x + 0.7 * k, y - 1.4 * k], [x + 1.5 * k, y - 0.2 * k]], '#3B332E', 0.5);
        }
        g.restore();
      },
      frog() {
        E(0.9, -0.45, 0.85, 0.45, '#5E9E45');
        E(0, -0.8, 1.3, 0.82, '#6FAE4E');
        E(-0.95, -1.2, 0.72, 0.6, '#6FAE4E');
        E(-0.95, -1.78, 0.32, 0.3, '#6FAE4E');
        Q([[-0.7, -0.5], [-1.1, -0.1], [-1.6, 0]], '#5E9E45', 0.3);
        E(0.1, -0.5, 0.8, 0.35, '#CFE3A8', null);
      },
      deer() {
        shade(4.6, 0.7);
        for (const x of [-2.1, -1.3, 2, 2.8]) R(x - 0.26, -3.7, 0.52, 3.7, 0.18, '#B57E4B');
        E(3.6, -5.3, 0.5, 0.6, '#FFFFFF');
        E(0.4, -4.7, 3.3, 1.5, '#C9905A');
        P([[-1.9, -5.6], [-3.3, -8.4], [-2.2, -8.9], [-0.3, -5.4]], '#C9905A');
        E(-3.5, -8.8, 1.2, 0.74, '#C9905A', INK, -0.35);
        P([[-2.7, -9.3], [-2.3, -10.4], [-1.9, -9.2]], '#C9905A');
        Q([[-3, -9.4], [-3.4, -10.9], [-2.8, -11.8]], '#8C6A4C', 0.22); Q([[-3.3, -10.5], [-3.9, -10.9], [-4.1, -11.6]], '#8C6A4C', 0.2);
        E(0.2, -3.7, 2.2, 0.6, '#E9D3B0', null);
      },
      crow() {
        for (const x of [-0.1, 0.5]) Q([[x, -0.6], [x, -0.2], [x - 0.35, 0]], '#5A524B', 0.2);
        P([[1.1, -1.4], [2.9, -1.2], [2.6, -0.5], [1.2, -0.7]], '#2B2622');
        E(0, -1.35, 1.55, 0.98, '#2B2622');
        E(-1.25, -2.1, 0.74, 0.7, '#2B2622');
        P([[-1.85, -2.3], [-3, -1.98], [-1.85, -1.75]], '#4A433D');
        E(0.4, -1.4, 0.95, 0.55, '#3B332E', null, 0.25);
      },
      /* ----- the garden's ----- */
      butterfly() {
        g.save(); g.rotate(-0.3);
        E(-1.2, -1.9, 1.35, 1.05, '#F0913A', INK, -0.5); E(-1, -0.6, 1, 0.8, '#F2B84B', INK, 0.4);
        E(1.2, -1.9, 1.35, 1.05, '#F0913A', INK, 0.5); E(1, -0.6, 1, 0.8, '#F2B84B', INK, -0.4);
        for (const side of [-1, 1]) E(side * 1.3, -2, 0.45, 0.36, '#FFFFFF', null);
        R(-0.24, -2.6, 0.48, 2.7, 0.24, '#4A3424');
        Q([[0, -2.6], [-0.5, -3.3], [-0.8, -3.5]], INK, 0.12); Q([[0, -2.6], [0.5, -3.3], [0.8, -3.5]], INK, 0.12);
        g.restore();
      },
      cat() {
        shade(2.4, 0.4);
        g.beginPath(); g.moveTo(1.5, -0.4); g.quadraticCurveTo(3.4, -0.4, 3.2, -2.2); g.quadraticCurveTo(3.1, -3, 2.5, -2.9); g.strokeStyle = INK; g.lineWidth = 0.95; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#E0A15E'; g.lineWidth = 0.6; g.stroke();
        E(0.4, -1.5, 1.5, 1.55, '#E0A15E');
        E(-0.6, -0.25, 0.8, 0.3, '#E0A15E');
        E(-0.75, -3.25, 1.02, 0.92, '#E0A15E');
        P([[-1.6, -3.7], [-1.5, -4.8], [-0.8, -4.05]], '#E0A15E'); P([[-0.5, -4.1], [0.05, -4.8], [0.2, -3.7]], '#E0A15E');
        E(-0.3, -1.4, 0.6, 0.9, '#F4E1C3', null);
      },
      bird() { ANIMALS.sparrow('#6E9FC9', '#3F6E9C'); },
      bulbul() { ANIMALS.sparrow('#8A7A68', '#5C5046'); E(-1.05, -1.95, 0.6, 0.4, '#3B332E', null); P([[-0.9, -2.3], [-0.6, -2.9], [-0.4, -2.2]], '#3B332E'); },
      tortoise() {
        shade(2.6, 0.4);
        for (const x of [-1.2, 1.2]) R(x - 0.35, -0.7, 0.7, 0.7, 0.2, '#9AA76B');
        E(-2.3, -1.05, 0.75, 0.55, '#9AA76B');
        P([[1.9, -0.7], [2.7, -0.4], [1.9, -0.3]], '#9AA76B');
        g.beginPath(); g.moveTo(-2, -0.6); g.quadraticCurveTo(-1.9, -3, 0, -3); g.quadraticCurveTo(1.9, -3, 2, -0.6); g.closePath(); done('#6E8544');
        Q([[-1, -0.7], [-0.7, -2.2], [0, -2.9]], 'rgba(40,50,20,.5)', 0.14); Q([[1, -0.7], [0.7, -2.2], [0, -2.9]], 'rgba(40,50,20,.5)', 0.14); Q([[-1.7, -1.6], [0, -1.9], [1.7, -1.6]], 'rgba(40,50,20,.5)', 0.14);
      },
      bee() {
        E(0.2, -1.9, 0.8, 0.5, 'rgba(255,255,255,.85)', INK, -0.5, 0.12); E(-0.4, -1.95, 0.7, 0.45, 'rgba(255,255,255,.85)', INK, 0.4, 0.12);
        E(0, -1, 1.15, 0.78, '#F2B84B');
        g.save(); g.beginPath(); g.ellipse(0, -1, 1.15, 0.78, 0, 0, 7); g.clip();
        for (const x of [-0.25, 0.45]) R(x, -1.9, 0.32, 1.8, 0, '#3B332E', null);
        g.restore();
        E(0, -1, 1.15, 0.78, null, INK);
        E(-1.15, -1.1, 0.5, 0.48, '#3B332E');
      },
      dove() {
        for (const x of [-0.1, 0.5]) Q([[x, -0.6], [x, -0.2], [x - 0.35, 0]], '#D98B7A', 0.2);
        P([[1.2, -1.5], [3, -1.7], [2.9, -0.7], [1.3, -0.8]], '#B9B5AE');
        E(0, -1.45, 1.65, 1.1, '#D9D5CE');
        E(-1.2, -2.35, 0.68, 0.64, '#D9D5CE');
        P([[-1.78, -2.45], [-2.4, -2.28], [-1.78, -2.12]], '#8C6A4C');
        E(0.45, -1.5, 1, 0.6, '#B9B5AE', INK, 0.25, 0.14);
      },
      hoopoe() {
        for (const x of [-0.1, 0.5]) Q([[x, -0.6], [x, -0.2], [x - 0.35, 0]], '#8C6A4C', 0.2);
        P([[1.1, -1.4], [2.9, -1.5], [2.8, -0.7], [1.2, -0.8]], '#2B2622');
        E(0, -1.4, 1.5, 0.98, '#E0A46A');
        g.save(); g.beginPath(); g.ellipse(0.5, -1.45, 1, 0.62, 0.2, 0, 7); g.clip();
        R(-0.6, -2.2, 2.4, 1.6, 0, '#2B2622', null); for (const x of [-0.2, 0.5, 1.2]) R(x, -2.2, 0.3, 1.6, 0, '#FFFFFF', null);
        g.restore();
        E(0.5, -1.45, 1, 0.62, null, INK, 0.2, 0.14);
        E(-1.2, -2.2, 0.66, 0.62, '#E0A46A');
        Q([[-1.75, -2.25], [-2.7, -2.05], [-3.3, -1.75]], '#4A3424', 0.2);
        for (const [dx, dy] of [[-0.5, -1.25], [-0.05, -1.45], [0.4, -1.35], [0.8, -1.05]]) { Q([[-1.15, -2.7], [-1.15 + dx * 0.6, -2.7 + dy * 0.6], [-1.15 + dx, -2.7 + dy]], '#E0A46A', 0.34); E(-1.15 + dx, -2.7 + dy, 0.17, 0.17, '#2B2622', null); }
      },
      peacock() {
        shade(6.6, 0.8);
        /* the train, trailing behind: plain feathers with a spot of color each */
        g.beginPath(); g.moveTo(0.6, -3.6); g.quadraticCurveTo(6, -5.6, 11.4, -1); g.quadraticCurveTo(7.2, -0.6, 1.4, -1.6); g.closePath(); done('#2F8F6B');
        for (const [x, y] of [[4, -3.2], [6.4, -2.9], [8.6, -2], [5.2, -1.7], [7.6, -1.1]]) { E(x, y, 0.62, 0.46, '#F2B84B', null); E(x, y, 0.32, 0.24, '#2B5FA8', null); }
        for (const x of [-0.4, 0.6]) Q([[x, -1.6], [x, -0.5], [x - 0.5, 0]], '#8C6A4C', 0.24);
        E(0, -2.9, 1.9, 1.5, '#2B5FA8');
        P([[-1.1, -3.6], [-2.2, -6.6], [-1.2, -6.9], [0, -3.9]], '#2B5FA8');
        E(-1.9, -7.1, 0.8, 0.66, '#2B5FA8');
        P([[-2.6, -7.2], [-3.4, -6.95], [-2.6, -6.75]], '#E9A43C');
        for (const dx of [-0.5, 0, 0.5]) { Q([[-1.8, -7.7], [-1.8 + dx * 0.6, -8.3], [-1.8 + dx, -8.9]], '#2B5FA8', 0.14); E(-1.8 + dx, -8.9, 0.2, 0.2, '#2F8F6B', null); }
      },
    });
    /* the hero's car, from the side, facing left */
    function car() {
      shade(8.4, 1);
      R(-8.2, -4.9, 16.4, 3.5, 1.4, '#D4533A');
      g.beginPath(); g.moveTo(-4.9, -4.7); g.quadraticCurveTo(-3.6, -8.1, -1.2, -8.2); g.lineTo(3.4, -8.2); g.quadraticCurveTo(5.5, -8.1, 6.4, -4.7); g.closePath(); done('#E8765E');
      P([[-3.6, -4.9], [-2.6, -7.3], [0.2, -7.3], [0.2, -4.9]], '#BFE3F5'); P([[1, -4.9], [1, -7.3], [3.4, -7.3], [4.9, -4.9]], '#BFE3F5');
      R(-8.5, -3.1, 1.1, 0.9, 0.3, '#FFE9A8'); R(7.5, -3.3, 0.9, 1, 0.3, '#9E2B22');
      for (const x of [-4.9, 4.7]) { E(x, -1.5, 1.6, 1.6, '#2B2622'); E(x, -1.5, 0.66, 0.66, '#C9CED4', null); }
    }

    /* ---------- the ground of each place, painted once for a size of screen ---------- */
    function paintBack() {
      const c = document.createElement('canvas');
      c.width = canvas.width; c.height = canvas.height;
      const b = c.getContext('2d');
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      const horizon = H * L.sky;
      const sky = b.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#9CCDEE'); sky.addColorStop(1, '#E4F2F4');
      b.fillStyle = sky; b.fillRect(0, 0, W, horizon + 2);
      /* the sun, a plain disc, and two clouds */
      b.fillStyle = 'rgba(255,236,170,.55)'; b.beginPath(); b.arc(W * 0.13, horizon * 0.36, U * 6.6, 0, 7); b.fill();
      b.fillStyle = '#FFE08A'; b.beginPath(); b.arc(W * 0.13, horizon * 0.36, U * 4.4, 0, 7); b.fill();
      b.fillStyle = 'rgba(255,255,255,.85)';
      for (const [cx, cy, k] of [[0.36, 0.3, 1], [0.66, 0.52, 0.8]]) for (const [dx, dy, r] of [[-3.2, 0.4, 2.4], [0, 0, 3.3], [3.4, 0.5, 2.2]]) { b.beginPath(); b.ellipse(W * cx + dx * U * k, horizon * cy + dy * U * k, r * U * k * 1.5, r * U * k * 0.62, 0, 0, 7); b.fill(); }
      /* far hills */
      b.fillStyle = place === 'forest' ? '#8DBB7C' : '#A9D08E';
      for (const [cx, rx, ry] of [[0.2, 0.34, 0.11], [0.62, 0.3, 0.085], [0.98, 0.3, 0.12]]) { b.beginPath(); b.ellipse(W * cx, horizon + 2, W * rx, H * ry, 0, Math.PI, 0); b.fill(); }
      const ground = b.createLinearGradient(0, horizon, 0, H);
      if (place === 'home') { ground.addColorStop(0, '#B9D99A'); ground.addColorStop(1, '#9CC77B'); }
      else if (place === 'forest') { ground.addColorStop(0, '#9FCB84'); ground.addColorStop(1, '#79B161'); }
      else if (place === 'garden') { ground.addColorStop(0, '#BEE29B'); ground.addColorStop(1, '#9ED07A'); }
      else { ground.addColorStop(0, '#B4D88E'); ground.addColorStop(1, '#8CC06A'); }
      b.fillStyle = ground; b.fillRect(0, horizon, W, H - horizon);
      /* a generator of numbers that gives the same picture every time */
      let seed = place === 'forest' ? 11 : 23;
      const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      if (place === 'forest') {
        /* the far woods along the sky's edge: trunks, and crowns in two greens */
        const far = (x, k, color) => {
          b.fillStyle = '#7A6248'; b.fillRect(x - U * 0.35 * k, horizon - U * 2.2 * k, U * 0.7 * k, U * 2.6 * k);
          b.fillStyle = color; b.beginPath(); b.ellipse(x, horizon - U * 4.4 * k, U * 2.9 * k, U * 3.3 * k, 0, 0, 7); b.fill();
        };
        for (let x = -U * 2; x < W + U * 4; x += U * 4.6) far(x + chance() * U * 2, 0.8 + chance() * 0.5, chance() < 0.5 ? '#5F9A58' : '#6FA865');
        for (let x = U; x < W + U * 4; x += U * 6.8) far(x + chance() * U * 3, 1.25 + chance() * 0.5, chance() < 0.5 ? '#4E8A4B' : '#57924F');
        /* fallen leaves, and tufts of grass */
        for (let i = 0; i < 60; i++) { const x = chance() * W, y = horizon + (0.06 + chance() * 0.92) * (H - horizon); b.fillStyle = ['rgba(201,138,69,.5)', 'rgba(222,170,80,.5)', 'rgba(74,120,60,.4)'][i % 3]; b.beginPath(); b.ellipse(x, y, U * 0.5, U * 0.24, chance() * 3, 0, 7); b.fill(); }
      }
      if (place === 'garden') {
        /* a clipped hedge along the sky's edge, cypresses behind it, and the mown stripes of the lawn */
        b.fillStyle = '#4E8A4B';
        for (let x = U * 3; x < W; x += U * 13) { b.beginPath(); b.ellipse(x + chance() * U * 4, horizon - U * 5.4, U * 1.5, U * 5.6, 0, 0, 7); b.fill(); }
        b.fillStyle = '#5F9A58'; b.fillRect(0, horizon - U * 3.2, W, U * 3.6);
        b.fillStyle = '#6FA865'; b.fillRect(0, horizon - U * 3.2, W, U * 0.7);
        b.fillStyle = 'rgba(255,255,255,.07)';
        for (let x = 0; x < W; x += U * 12) b.fillRect(x, horizon + U * 0.4, U * 6, H - horizon);
        /* daisies in the grass */
        for (let i = 0; i < 40; i++) { const x = chance() * W, y = horizon + (0.08 + chance() * 0.9) * (H - horizon); b.fillStyle = i % 3 ? '#FFFFFF' : '#F9E27A'; b.beginPath(); b.arc(x, y, U * 0.28, 0, 7); b.fill(); }
      }
      if (place === 'farm') {
        /* a ploughed field far off, and tufts of grass */
        b.save();
        b.fillStyle = '#C9B27F';
        b.beginPath(); b.ellipse(W * (L === LAYOUTS.farm.wide ? 0.44 : 0.48), horizon + H * 0.035, W * 0.2, H * 0.03, 0, 0, 7); b.fill();
        b.restore();
        b.strokeStyle = 'rgba(74,120,60,.5)'; b.lineWidth = Math.max(1, U * 0.16); b.lineCap = 'round';
        let s = 7;
        const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for (let i = 0; i < 46; i++) { const x = rnd() * W, y = horizon + (0.08 + rnd() * 0.9) * (H - horizon); for (const d of [-0.5, 0, 0.5]) { b.beginPath(); b.moveTo(x + d * U, y); b.lineTo(x + d * U * 1.8, y - U * 0.9); b.stroke(); } }
      }
      /* the way the car takes: a dirt track at the farm, a street at home */
      const way = route();
      const lay = (width, color) => {
        b.strokeStyle = color; b.lineWidth = width; b.lineCap = 'round'; b.lineJoin = 'round';
        b.beginPath(); way.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke();
      };
      if (place === 'home') {
        const y = L.spots[0][1] * H;
        b.fillStyle = '#D9CDB8'; b.fillRect(0, y - U * 8.6, W, U * 1.4);
        b.fillStyle = '#878B90'; b.fillRect(0, y - U * 7.2, W, U * 11);
        b.fillStyle = '#F4EFE2'; for (let x = U * 2; x < W; x += U * 9) b.fillRect(x, y - U * 1.9, U * 4.6, U * 0.5);
      } else if (place === 'garden') { lay(U * 6.4, '#CFC5AE'); lay(U * 5.3, '#EDE6D6'); }
      else { lay(U * 6.4, '#C9AE7C'); lay(U * 5.2, '#E3CC9C'); }
      back = c; backFor = `${place}|${W}|${H}`;
    }

    /* the car's way through the place: in, past each stop's place, and out, as one smooth line of points */
    function route() {
      const pts = [L.enter, ...L.spots, L.leave].map(([x, y]) => [x * W, y * H]), out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        for (let k = 0; k < 16; k++) {
          const t = k / 16, t2 = t * t, t3 = t2 * t;
          out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
        }
      }
      out.push(pts[pts.length - 1]);
      return out;
    }
    /* where the car is, a share t of the way from stop a to stop b (-1 is the way in, the number of stops the way out) */
    function along(a, b, t) {
      const way = route(), ia = (a + 1) * 16, ib = (b + 1) * 16, f = lerp(ia, ib, clamp(t, 0, 1)), i = Math.min(way.length - 2, Math.floor(f)), k = f - i;
      const x = lerp(way[i][0], way[i + 1][0], k), y = lerp(way[i][1], way[i + 1][1], k);
      return { x, y, flip: way[Math.min(way.length - 1, i + 1)][0] > way[i][0] };
    }

    /* how big a thing is drawn where it stands: a little smaller far off */
    const depth = (y) => 0.84 + 0.34 * clamp((y - L.sky) / (1 - L.sky), 0, 1);
    const unitAt = (y) => U * depth(y);
    function mist(x, y, r, alpha) {
      if (alpha <= 0.01) return;
      for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 0.12, 0.75], [0.48, 0.08, 0.7], [0.05, -0.32, 0.7]]) {
        const cx = x + dx * r, cy = y + dy * r, rr = r * k;
        const fog = g.createRadialGradient(cx, cy, rr * 0.1, cx, cy, rr);
        fog.addColorStop(0, `rgba(255,255,255,${(0.97 * alpha).toFixed(3)})`); fog.addColorStop(0.6, `rgba(250,252,252,${(0.9 * alpha).toFixed(3)})`); fog.addColorStop(1, 'rgba(250,252,252,0)');
        g.fillStyle = fog; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
      }
    }

    function layout(name) {
      place = name;
      const box = canvas.getBoundingClientRect();
      W = Math.max(200, box.width); H = Math.max(200, box.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      U = Math.sqrt(W * H) / 115;
      L = LAYOUTS[place][W >= H ? 'wide' : 'tall'];
      back = null;
    }

    /* state: { stops: [{ thing, open (0..1: 1 is clear of mist), mark ('gold', 'plain' or none) }], animals: [{ kind, x, y, flip, size }],
       car: { x, y, flip } or null, guest: { kind, x, y, size } or null (who waits to be let in), books, far (0..1, the mist over the way on) } */
    function paint(state) {
      if (!W) layout(place);
      if (!back || backFor !== `${place}|${W}|${H}`) paintBack();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(back, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const list = [];
      /* what lies flat on the ground (a pond, the pasture, the brook) is drawn before whatever stands on it or
         beside it; a thing is told whether its stop is finished (the garden's flowers open then) */
      const over = new Set((state.stops || []).filter((s) => s.mark).map((s) => s.thing));
      for (const [name, [x, y]] of Object.entries(L.things)) list.push({ y: FLAT.has(name) ? -1 : y * H, draw: () => at(x * W, y * H, unitAt(y), false, () => THINGS[name](over.has(name), state)) });
      if (L.things.tree) { const [tx, ty] = L.things.tree; list.push({ y: ty * H + 1, draw: () => at(tx * W + unitAt(ty) * 7.4, ty * H + unitAt(ty) * 0.6, unitAt(ty), false, () => THINGS.shelf(state.books || 0)) }); }
      if (L.shelf) {
        /* the shelf of stories, under a small tree of its own */
        const [sx, sy] = L.shelf, u = unitAt(sy);
        list.push({ y: sy * H - 1, draw: () => at(sx * W - u * 5.4, sy * H - u * 0.4, u * 0.62, false, () => THINGS.tree()) });
        list.push({ y: sy * H, draw: () => at(sx * W, sy * H, u, false, () => THINGS.shelf(state.books || 0)) });
      }
      if (place === 'farm' && L.gate) {
        const [gx, gy] = L.gate;
        list.push({ y: gy * H, draw: () => at(gx * W, gy * H, unitAt(gy), false, () => { for (const x of [-3.2, 3.2]) R(x - 0.6, -7.4, 1.2, 7.4, 0.3, '#8C6A4C'); R(-4.4, -8.6, 8.8, 1.4, 0.4, '#A9825E'); }) });
      }
      for (const a of state.animals || []) list.push({ y: a.y, draw: () => at(a.x, a.y - (a.up || 0), U * (a.size || 1) * depth(a.y / H), a.flip, () => ANIMALS[a.kind]()) });
      if (state.car) list.push({ y: state.car.y + 0.5, draw: () => at(state.car.x, state.car.y, U * depth(state.car.y / H) * (state.car.size || 1), state.car.flip, car) });
      list.sort((p, q) => p.y - q.y);
      for (const item of list) item.draw();
      /* a mark on each stop he has finished: a gold star, or a plain one */
      (state.stops || []).forEach((s) => {
        if (!s.mark) return;
        const [x, y] = L.things[s.thing], u = unitAt(y), size = SIZES[s.thing];
        at(x * W + u * size[0] * 0.34, y * H - u * size[1] * 0.96, u, false, () => {
          g.beginPath();
          for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.86 : 1.9; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
          g.closePath(); done(s.mark === 'gold' ? '#F7C948' : '#FFFFFF', s.mark === 'gold' ? '#A9603A' : '#B9A58E', 0.26);
        });
      });
      /* the morning mist over what lies ahead */
      (state.stops || []).forEach((s) => {
        const [x, y] = L.things[s.thing], u = unitAt(y), size = SIZES[s.thing];
        mist(x * W, y * H - u * size[1] * 0.42, u * Math.max(size[0] * 0.66, size[1] * 0.8), 1 - (s.open === undefined ? 1 : s.open));
      });
      if (place !== 'home') { const [lx, ly] = L.leave; mist(lx * W - U * 2, ly * H - U * 5, U * 15, state.far === undefined ? 1 : state.far); }
      /* who waits to be let in: seen large on a round of paper */
      if (state.guest) {
        const q = state.guest, r = U * 7.2 * (q.size || 1);
        g.fillStyle = 'rgba(60,40,20,.16)'; g.beginPath(); g.ellipse(q.x, q.y + r * 0.92, r * 0.8, r * 0.14, 0, 0, 7); g.fill();
        g.fillStyle = '#FFFDF6'; g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill();
        g.strokeStyle = '#E0A63A'; g.lineWidth = Math.max(2, U * 0.5); g.stroke();
        g.save(); g.beginPath(); g.arc(q.x, q.y, r - U * 0.3, 0, 7); g.clip();
        const big = {
          rabbit: 2.3, duck: 2.2, rooster: 1.85, hens: 1.45, sheep: 1.25, cow: 0.74, horse: 0.72,
          sparrow: 2.7, fox: 1.05, squirrel: 1.75, owl: 1.7, falcon: 1.75, birds: 1.5, frog: 3, deer: 0.74, crow: 2.2,
          butterfly: 2.3, cat: 1.75, bird: 2.7, bulbul: 2.7, tortoise: 2, bee: 3.4, dove: 2.2, hoopoe: 2, peacock: 0.92,
        }[q.kind] || 1;
        const feet = { cow: 0.62, horse: 0.72, sheep: 0.5, hens: 0.3, deer: 0.68, birds: 0.62, butterfly: 0.62, owl: 0.6, falcon: 0.62, peacock: 0.5, cat: 0.56 }[q.kind] || 0.46;
        const aside = { cow: 0.16, horse: 0.16, peacock: -0.4, fox: -0.1, deer: 0.04 }[q.kind] || 0;
        at(q.x + r * aside, q.y + r * feet, U * big * (q.size || 1), false, () => ANIMALS[q.kind]());
        g.restore();
      }
    }

    /* a movement: step(share from 0 to 1) is called for each picture; at once when `quick` */
    function tween(ms, step, quick) {
      if (quick || ms <= 0) { step(1); return Promise.resolve(); }
      return new Promise((resolve) => {
        const t0 = performance.now();
        const frame = (now) => { const t = clamp((now - t0) / ms, 0, 1); step(ease(t)); if (t < 1) requestAnimationFrame(frame); else resolve(); };
        requestAnimationFrame(frame);
      });
    }

    return {
      layout, paint, tween, along,
      get W() { return W; }, get H() { return H; }, get U() { return U; },
      /* where a thing stands, and a stop's place for the car, in page pixels */
      thing: (name) => { const [x, y] = L.things[name], u = unitAt(y), size = SIZES[name]; return { x: x * W, y: y * H, u, w: size[0] * u, h: size[1] * u }; },
      spot: (i) => ({ x: L.spots[i][0] * W, y: L.spots[i][1] * H }),
      waitAt: () => ({ x: L.wait[0] * W, y: L.wait[1] * H - U * 9 }),
      /* how far along the way out the car waits once the place is finished: a share of the way from the last stop to the edge */
      out: () => L.out || 0.3,
      enter: () => ({ x: L.enter[0] * W, y: L.enter[1] * H }),
      shelf: () => {
        if (L.shelf) { const [sx, sy] = L.shelf, u = unitAt(sy); return { x: sx * W, y: sy * H - u * 3.1, w: u * 9, h: u * 8 }; }
        const [tx, ty] = L.things.tree, u = unitAt(ty); return { x: tx * W + u * 7.4, y: ty * H + u * 0.6 - u * 3.1, w: u * 9, h: u * 8 };
      },
      /* where what has come to a stop stands for good: beside its thing */
      home: (thing, kind) => {
        const [x, y] = L.things[thing], u = unitAt(y);
        /* [across, toward us, and how high off the ground it perches] in units */
        const off = {
          hutch: [-7.5, 1.2], pond: [-3, -1.2], barn: [10.5, 2.4], pasture: [-5, -4.6], stable: [-14, 1.6], coop: [9.5, 0.4], yard: [8, 3.2],
          oak: [-7.4, 0.5, 12.8], brook: [9.5, 1.4], log: [1.4, 0.3, 4.7], stump: [0.2, 0.3, 4.7], rocks: [-2.2, 0.3, 10.4], pines: [0.4, 0.5, 23], pool: [-6.6, -1.4, 0.5], bush: [-10.5, 1.5], hut: [4, 0.3, 12.4],
          arch: [3.6, 0.5, 16.5], bench: [10, 0.9], roses: [1.2, 0.3, 8.9], lily: [12.5, 0.9], tulips: [-3, 0.4, 7.4], glass: [4.2, 0.3, 12.4], trellis: [-4, 0.3, 13.4], bath: [0.4, 0.3, 6.5], fountain: [-9.6, 3.2],
        }[thing] || [0, 2];
        return { x: x * W + off[0] * u, y: y * H + off[1] * u, up: (off[2] || 0) * u, kind };
      },
    };
  }

  window.journeyScene = { create, LAYOUTS, SIZES };
})();
