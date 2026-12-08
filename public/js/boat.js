/* حَمِّلِ الْمَرْكَبَ, load the boat, the third game on the lab's door
   (boat.html). The levels and the rule (every crate aboard, every boat
   level) are in js/boat-engine.js; this file draws, listens and saves.

   A river quay seen from the side: the cargo boats float beside it, the
   crates of dates wait on it. Each boat's deck shows its places, dashed, the
   same number in front of the mast as behind it: what it can carry is seen
   before anything is moved (the father, 2026-12-01: no trial and error). The
   child drags any crate from anywhere to anywhere: onto either half of any
   boat, back to the quay; a half takes a crate while it has room for it,
   and when it has not, the crate goes back and that half's empty places
   blink. In every level the crates fill every place of every boat. Every
   crate lowers its boat a little; more weight in one half tips the boat
   that way; over each half, the number of crates it carries (a double
   counts two), seen and not said, both green once the boat is full. When
   the quay is empty and every boat is level, the boats sound their horns
   and sail away; then the next level's boats sail in. There is no hint
   that points at a crate to move: the father, 2026-12-01, found that
   confusing, as there is mostly more than one way.

   The boat and the crate are Recraft pictures (recraft/boat-raw/cut-parts.js);
   the boat is drawn in three parts, its plain middle stretched to the length
   of each boat's deck. The water, the quay, the mast, the places and the sky
   are drawn here. Lengths are in crate widths ("units"), y up from the
   water's surface.

   One voice at a time (the father, 2026-12-06): while the line is said, a
   tap on it waits and its speaker bounces; it is the one thing here that
   speaks when tapped, so nothing else waits for it (sound.speak). */
(() => {
  const E = boatEngine;
  const $ = (id) => document.getElementById(id);
  /* The line, said with its speaker beside it (sound.speak). */
  const sayLine = () => sound.speak(TEXT.line.clip, { dialect: true, el: $('line'), least: 1500 });
  const KEY = 'boat';
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

  /* What the child sees and hears; drafts until the parents approve them. */
  const TEXT = {
    line: { text: 'حَمِّلِ الصَّنَادِيقَ كُلَّهَا', clip: 'boat-line' },
    praise: { text: 'أحسنت', clip: 'well-done' },
  };

  /* The pictures, and the points on them, measured with a grid. */
  const PIC = {
    // x: the bow piece, the plain middle and the stern piece; y: the deck (crates' feet), the empty waterline, the keel.
    boat: { src: 'images/boat/boat.webp', w: 1014, h: 154, bow: [5, 238], mid: [238, 838], stern: [838, 1010], deck: 79, water: 142, keel: 150, rail: 57 },
    crate: { src: 'images/boat/crate.webp', w: 320, h: 298 },
  };
  const FREE = 0.8; // the deck's height above the water when empty, in units
  const K = FREE / (PIC.boat.water - PIC.boat.deck); // units per pixel of the boat picture
  const BOW = (PIC.boat.bow[1] - PIC.boat.bow[0]) * K * 0.45; // the bow piece, drawn shorter than in the picture
  const STERN = (PIC.boat.stern[1] - PIC.boat.stern[0]) * K * 0.55;
  const CW = 1; // a crate's width
  const CH = PIC.crate.h / PIC.crate.w; // its height
  const PITCH = 1.08; // from one place on a deck to the next
  const MIDDLE = 0.34; // the room for the mast between the halves
  const MAST = 2.05;
  const GAP = 0.25; // between boats
  const QUAY = { gap: 0.55, cols: 3, top: 1.05, row: 0.26, pad: 0.3 };
  QUAY.w = QUAY.cols * PITCH + 2 * QUAY.pad + 0.3;
  const TOP = 2.7; // the scene above the water
  const DEEP = -1.2; // and below
  /* A boat tips the same for each crate of difference, whatever its size, so
     one crate too many in a half always shows: 3 degrees a crate, never so
     far that an end of its deck reaches the water. */
  const TILT = (3 * Math.PI) / 180;

  const FLY = 0.42; // seconds for a crate to go to its place
  const TAP = 10; // CSS pixels: a finger that moves less taps
  const NEXT = 700; // ms from the words to the next level
  const ARRIVE = 1.1; // seconds for the boats to sail in
  const BLINK = 900; // ms the empty places of a half blink when a crate is let go there without room

  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const INDIC = '٠١٢٣٤٥٦٧٨٩';
  const indic = (n) => String(n).replace(/\d/g, (d) => INDIC[d]);
  const widthOf = (crate) => E.CRATES[crate.kind].weight;

  function load() {
    try {
      const kept = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (kept && kept.v === 2) return kept;
    } catch {
      // Unreadable: start clean.
    }
    return { v: 2, at: 0, won: [], done: false };
  }
  function keep(change) {
    const kept = { ...load(), ...change };
    try {
      localStorage.setItem(KEY, JSON.stringify(kept));
    } catch {
      // Private browsing: nothing is kept.
    }
    return kept;
  }

  const images = {};
  for (const [name, pic] of Object.entries(PIC)) {
    const image = new Image();
    image.src = pic.src;
    images[name] = image;
  }
  const drawn = (name) => images[name] && images[name].complete && images[name].naturalWidth > 0;
  if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Noto Naskh Arabic"', '٠١٢٣٤٥٦٧٨٩').catch(() => {});

  const canvas = $('scene');
  const g = canvas.getContext('2d');
  let L = null;

  /* The state */
  const levels = E.LEVELS;
  let at = 0;
  let level = null;
  let boats = []; // { P, D, len, x, F: [crate], B: [crate], sink, sinkV, ang, angV, phase, sail, v, come, sailing }
  let quay = []; // the crates on the quay, in order
  let crates = []; // { id, kind, place: { b, half } | { q: true }, landed, fly, x, y, a, bounce }
  let held = null; // { crate, fx, fy, dx, dy }
  let press = null;
  let phase = 'idle'; // 'play', 'won', 'idle'
  let moves = 0;
  let token = 0;
  let saidLine = false;
  let nextId = 1;
  let opened = 0; // when the level opened
  let readyFor = 0; // how long everything has been right, before the boats go
  let refused = null; // { b, half, at }: a half that had no room for the crate let go on it
  let quayX = 0;
  let span = [0, 1];

  /* Layout: the boats in a row from the left, the quay on the right. */
  function placeBoats() {
    let x = 0.3;
    for (const boat of boats) {
      boat.x = x + BOW + boat.D / 2; // the middle of its deck
      x += boat.len + GAP;
    }
    quayX = x - GAP + QUAY.gap;
    span = [0, quayX + QUAY.w + 0.2];
  }
  function layout() {
    const slot = $('slot');
    const W = slot.clientWidth;
    const H = slot.clientHeight;
    if (!W || !H || !level) return null;
    const u = Math.min((W - 8) / (span[1] - span[0]), (H - 8) / (TOP - DEEP), 115);
    const ox = (W - (span[1] - span[0]) * u) / 2 - span[0] * u;
    const oy = (H - (TOP - DEEP) * u) * 0.6 + TOP * u;
    return { W, H, u, ox, oy };
  }
  function resize() {
    const next = layout();
    if (!next) return;
    L = next;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(L.W * dpr);
    canvas.height = Math.round(L.H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const X = (x) => L.ox + x * L.u;
  const Y = (y) => L.oy - y * L.u;
  const S = (n) => n * L.u;

  const weightOf = (list) => list.reduce((n, crate) => n + (crate.landed ? widthOf(crate) : 0), 0);
  const usedOf = (list, except) => list.reduce((n, crate) => n + (crate === except ? 0 : widthOf(crate)), 0);
  const weights = (boat) => ({ f: weightOf(boat.F), b: weightOf(boat.B) });

  /* A boat's pose this frame: the middle of its deck, and its slope. */
  function poseOf(boat) {
    const mark = FREE / (2 * boat.P + 0.75);
    const t = performance.now() / 1000;
    const bob = 0.018 * Math.sin(t * 1.4 + boat.phase);
    const oy = FREE - boat.sink * mark + bob;
    const sin = Math.sin(boat.ang);
    return { ox: boat.x + boat.sail + boat.come, oy, sin, cos: Math.cos(boat.ang) };
  }
  /* How far a boat tips for its load: TILT a crate of difference, bow down when the front is heavier,
     never so far that an end of its deck reaches the water. */
  function tiltFor(boat, f, b) {
    const mark = FREE / (2 * boat.P + 0.75);
    const height = FREE - (f + b) * mark;
    const most = Math.asin(clamp((height - 0.06) / (boat.D / 2), 0, 1));
    return clamp(TILT * (f - b), -most, most);
  }
  /* From the boat's own lengths (x along the deck from its middle, y up from the deck) to the scene, and back. */
  function toWorld(pose, x, y) {
    return { x: pose.ox + x * pose.cos - y * pose.sin, y: pose.oy + x * pose.sin + y * pose.cos };
  }
  function toBoat(pose, x, y) {
    const dx = x - pose.ox;
    const dy = y - pose.oy;
    return { x: dx * pose.cos + dy * pose.sin, y: -dx * pose.sin + dy * pose.cos };
  }
  /* A place on a deck, counted out from the mast: front is the left half (the bow). Its middle along the deck. */
  const placeX = (half, k) => (half === 'F' ? -1 : 1) * (MIDDLE / 2 + (k + 0.5) * PITCH);
  /* Where a crate stands on its half: after the crates nearer the mast. */
  function deckX(boat, half, crate) {
    let k = 0;
    for (const one of boat[half]) {
      if (one === crate) return (half === 'F' ? -1 : 1) * (MIDDLE / 2 + (k + widthOf(one) / 2) * PITCH);
      k += widthOf(one);
    }
    return placeX(half, k);
  }
  /* The quay: rows of three places, the rows behind a little higher; a double takes two places of a row. */
  function quaySpots(list) {
    const spots = new Map();
    let row = 0;
    let col = 0;
    for (const crate of list) {
      const w = widthOf(crate);
      if (col + w > QUAY.cols) {
        row += 1;
        col = 0;
      }
      spots.set(crate, { x: quayX + QUAY.pad + 0.15 + (col + w / 2) * PITCH + (row % 2 ? 0.22 : 0), y: QUAY.top + row * QUAY.row, row });
      col += w;
    }
    return spots;
  }
  /* Where a crate's place is in the scene, and its slope. */
  function placeOf(crate) {
    if (crate.place.q) {
      const spot = quaySpots(quay).get(crate);
      return spot ? { x: spot.x, y: spot.y, a: 0 } : { x: quayX + 1, y: QUAY.top, a: 0 };
    }
    const boat = boats[crate.place.b];
    const pose = poseOf(boat);
    const p = toWorld(pose, deckX(boat, crate.place.half, crate), 0);
    return { x: p.x, y: p.y, a: boat.ang };
  }
  const listOf = (place) => (place.q ? quay : boats[place.b][place.half]);

  /* Opening a level */
  function openLevel(index) {
    token += 1;
    at = clamp(index, 0, levels.length - 1);
    level = levels[at];
    keep({ at });
    crates = [];
    const make = (kind, place) => {
      const crate = { id: nextId++, kind, place, landed: true, fly: null, x: 0, y: 0, a: 0, bounce: 0 };
      crates.push(crate);
      return crate;
    };
    boats = level.boats.map((spec, b) => {
      const D = 2 * spec.places * PITCH + MIDDLE;
      const boat = { P: spec.places, D, len: BOW + D + STERN, x: 0, F: [], B: [], sink: 0, sinkV: 0, ang: 0, angV: 0, phase: b * 1.7, sail: 0, v: 0, come: 0, sailing: false };
      boat.F = spec.front.map((kind) => make(kind, { b, half: 'F' }));
      boat.B = spec.back.map((kind) => make(kind, { b, half: 'B' }));
      return boat;
    });
    quay = level.quay.map((kind) => make(kind, { q: true }));
    placeBoats();
    // Each boat starts where its load puts it, and sails in from the left.
    for (const boat of boats) {
      const { f, b } = weights(boat);
      boat.sink = f + b;
      boat.ang = tiltFor(boat, f, b);
      boat.come = -(quayX + 2);
    }
    held = null;
    press = null;
    moves = 0;
    phase = 'play';
    opened = performance.now();
    readyFor = 0;
    refused = null;
    resize();
    for (const crate of crates) Object.assign(crate, placeOf(crate));
    $('word').hidden = true;
    $('end').hidden = true;
    $('sheet').classList.remove('ended');
    showNav();
    showLine();
    if (!saidLine) {
      saidLine = true;
      sayLine();
    }
  }

  function showLine() {
    const line = $('line');
    sound.caption(line, TEXT.line.text, TEXT.line.clip).then(() => line.classList.remove('caption-wait'), () => line.classList.remove('caption-wait'));
    setTimeout(() => line.classList.remove('caption-wait'), 2500);
  }

  function showNav() {
    const kept = load();
    const marks = $('marks');
    if (marks.childElementCount !== levels.length) marks.replaceChildren(...levels.map(() => document.createElement('i')));
    [...marks.children].forEach((mark, i) => {
      mark.className = i === at ? 'now' : kept.won.includes(i) ? 'done' : '';
    });
    $('prev').disabled = at === 0;
    $('next').disabled = at === levels.length - 1;
  }

  /* Moving crates */
  function send(crate, place) {
    const from = listOf(crate.place);
    from.splice(from.indexOf(crate), 1);
    listOf(place).push(crate);
    crate.place = place;
    crate.landed = false;
    crate.fly = { x0: crate.x, y0: crate.y, a0: crate.a, t: 0 };
  }
  function landed(crate) {
    crate.landed = true;
    crate.fly = null;
    if (crate.place.q) {
      sound.tick();
      return;
    }
    // On a deck: a soft knock of wood, the boat dips, and the water laps its hull, quietly.
    boats[crate.place.b].sinkV += 0.9 * widthOf(crate);
    sound.tone(150, 0, 0.12, 0.06, 'sine', 90);
    sound.rush(650, 0.07, 0.3, 0.008, 0.8, 380);
  }

  /* Each frame */
  function step(dt) {
    const now = performance.now();
    // The boats: a spring to where their load puts them, so they dip and settle.
    for (const boat of boats) {
      const { f, b } = weights(boat);
      const stiff = 5.2;
      const damp = 0.42;
      boat.sinkV += (-stiff * stiff * (boat.sink - (f + b)) - 2 * damp * stiff * boat.sinkV) * dt;
      boat.sink += boat.sinkV * dt;
      boat.angV += (-stiff * stiff * (boat.ang - tiltFor(boat, f, b)) - 2 * 0.5 * stiff * boat.angV) * dt;
      boat.ang += boat.angV * dt;
      if (boat.come < 0) {
        const t = clamp((now - opened) / 1000 / ARRIVE, 0, 1);
        boat.come = t >= 1 ? 0 : -(quayX + 2) * (1 - ease(t));
      }
      if (boat.sailing) {
        boat.v = Math.min(5, boat.v + dt * 2.4);
        boat.sail -= boat.v * dt;
      }
    }
    // The crates: on their places, flying to them, or in the hand.
    for (const crate of crates) {
      if (crate.bounce > 0) crate.bounce = Math.max(0, crate.bounce - dt * 1.8);
      if (held && held.crate === crate) {
        crate.x += (held.fx + held.dx - crate.x) * Math.min(1, dt * 20);
        crate.y += (held.fy + held.dy - crate.y) * Math.min(1, dt * 20);
        crate.a *= 1 - Math.min(1, dt * 10);
        continue;
      }
      const p = placeOf(crate);
      if (crate.fly) {
        crate.fly.t += dt / FLY;
        const t = ease(clamp(crate.fly.t, 0, 1));
        crate.x = crate.fly.x0 + (p.x - crate.fly.x0) * t;
        crate.y = crate.fly.y0 + (p.y - crate.fly.y0) * t + Math.sin(t * Math.PI) * 0.45;
        crate.a = crate.fly.a0 + (p.a - crate.fly.a0) * t;
        if (crate.fly.t >= 1) {
          Object.assign(crate, p);
          landed(crate);
        }
      } else {
        Object.assign(crate, p);
      }
    }
    if (phase === 'play') check(dt);
  }

  /* Done: the quay empty and every boat level, held a moment so the boats have settled. */
  function check(dt) {
    if (held || crates.some((crate) => crate.fly || !crate.landed)) {
      readyFor = 0;
      return;
    }
    const empty = quay.length === 0;
    const even = boats.every((boat) => {
      const { f, b } = weights(boat);
      return f === b;
    });
    if (empty && even) {
      readyFor += dt;
      if (readyFor > 0.6) won();
      return;
    }
    readyFor = 0;
  }

  async function won() {
    phase = 'won';
    const mine = token;
    sound.chime();
    horn();
    boats.forEach((boat, i) => setTimeout(() => {
      if (mine === token) boat.sailing = true;
    }, 500 + i * 180));
    await wait(1300);
    if (mine !== token) return;
    const word = $('word');
    word.hidden = false;
    sound.caption(word, TEXT.praise.text, TEXT.praise.clip);
    await Promise.all([sound.say(TEXT.praise.clip), wait(1700)]);
    if (mine !== token) return;
    const kept = load();
    const won = kept.won.includes(at) ? kept.won : kept.won.concat(at).sort((a, b) => a - b);
    const last = at === levels.length - 1;
    keep({ won, done: kept.done || last });
    showNav();
    await wait(last ? 300 : NEXT);
    if (mine !== token) return;
    if (last) theEnd();
    else openLevel(E.nextAfter(at, E.clean(level, moves)));
  }
  /* A boat's horn: low notes together, held. */
  function horn() {
    sound.tone(147, 0, 0.9, 0.07, 'sawtooth');
    sound.tone(196, 0, 0.9, 0.05, 'triangle');
    sound.tone(98, 0.02, 0.85, 0.06, 'triangle');
  }

  async function theEnd() {
    token += 1;
    phase = 'idle';
    $('word').hidden = true;
    $('sheet').classList.add('ended');
    $('end').hidden = false;
    $('buttons').hidden = true;
    sound.caption($('praise'), TEXT.praise.text, TEXT.praise.clip);
    const mine = token;
    await Promise.race([sound.say(TEXT.praise.clip), wait(2500)]);
    if (mine === token) $('buttons').hidden = false;
  }

  /* Drawing */
  function render() {
    const { W } = L;
    const surface = Y(0);
    const sky = g.createLinearGradient(0, 0, 0, surface);
    sky.addColorStop(0, '#BFE1F4');
    sky.addColorStop(1, '#EAF5F4');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, surface);
    // The far bank, low and soft.
    g.fillStyle = '#CFE3C4';
    g.beginPath();
    g.moveTo(0, surface);
    for (let i = 0; i <= 10; i++) g.lineTo((W * i) / 10, surface - S(0.32 + 0.08 * Math.sin(i * 1.9)));
    g.lineTo(W, surface);
    g.closePath();
    g.fill();
    drawQuayBack();
    for (const boat of boats) drawBoat(boat);
    drawWater();
    drawQuayFront();
    const onQuay = quaySpots(quay);
    for (let row = 4; row >= 0; row--) {
      for (const crate of quay) {
        if (crate.fly || (held && held.crate === crate) || onQuay.get(crate).row !== row) continue;
        drawCrate(crate);
      }
    }
    for (const boat of boats) drawNumbers(boat);
    for (const crate of crates) if (crate.fly || (held && held.crate === crate)) drawCrate(crate);
  }

  /* A boat: in its own frame, the mast, its places and the crates on its deck behind its near side, then the hull. */
  function drawBoat(boat) {
    const pose = poseOf(boat);
    const P = PIC.boat;
    const u = L.u;
    g.save();
    g.translate(X(pose.ox), Y(pose.oy));
    g.rotate(-boat.ang);
    // The mast in the middle of the deck, with a plain pennant.
    g.strokeStyle = '#2E7D86';
    g.lineWidth = Math.max(2, u * 0.06);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -MAST * u);
    g.stroke();
    g.fillStyle = '#E2553B';
    g.beginPath();
    g.moveTo(0, -MAST * u);
    g.lineTo(0.55 * u, -(MAST - 0.13) * u);
    g.lineTo(0, -(MAST - 0.27) * u);
    g.closePath();
    g.fill();
    g.fillStyle = '#FFF6D8';
    g.beginPath();
    g.arc(0, -MAST * u, Math.max(2, u * 0.05), 0, Math.PI * 2);
    g.fill();
    // The empty places, dashed, then the crates.
    for (const half of ['F', 'B']) {
      const used = usedOf(boat[half]);
      const since = refused && refused.b === boats.indexOf(boat) && refused.half === half ? performance.now() - refused.at : Infinity;
      const blink = since < BLINK ? Math.abs(Math.sin((since / BLINK) * Math.PI * 2)) : 0;
      for (let k = used; k < boat.P; k++) drawPlace(placeX(half, k) * u, u, blink);
      for (const crate of boat[half]) {
        if (crate.fly || (held && held.crate === crate)) continue;
        drawCrateAt(crate, deckX(boat, half, crate) * u, 0, u);
      }
    }
    // The hull in three parts: the bow, the middle stretched to the deck, the stern.
    if (drawn('boat')) {
      const top = -P.deck * K * u;
      const h = P.h * K * u;
      g.drawImage(images.boat, P.bow[0], 0, P.bow[1] - P.bow[0], P.h, (-boat.D / 2 - BOW) * u, top, BOW * u + 1, h);
      g.drawImage(images.boat, P.mid[0], 0, P.mid[1] - P.mid[0], P.h, (-boat.D / 2) * u, top, boat.D * u + 1, h);
      g.drawImage(images.boat, P.stern[0], 0, P.stern[1] - P.stern[0], P.h, (boat.D / 2) * u, top, STERN * u, h);
    }
    g.restore();
  }

  /* An empty place on a deck: a crate's outline, dashed, standing where a crate would stand.
     blink (0 to 1): gold, when a crate was just let go on its half without room for it. */
  function drawPlace(x, u, blink = 0) {
    const w = CW * 0.9 * u;
    const h = CH * 0.95 * u;
    g.save();
    g.fillStyle = blink ? `rgba(255,236,190,${0.28 + 0.4 * blink})` : 'rgba(255,255,255,.28)';
    g.strokeStyle = blink ? '#E49B25' : 'rgba(255,255,255,.95)';
    g.lineWidth = Math.max(1.5, u * (0.04 + 0.03 * blink));
    g.setLineDash([u * 0.1, u * 0.07]);
    g.beginPath();
    g.roundRect(x - w / 2, -h, w, h, u * 0.06);
    g.fill();
    g.stroke();
    g.restore();
  }

  /* A crate standing at (x, y) in the current frame (pixels), u pixels a unit. A double is two side by side, strapped. */
  function drawCrateAt(crate, x, y, u) {
    const w = widthOf(crate);
    const hop = crate.bounce > 0 ? Math.abs(Math.sin(crate.bounce * Math.PI * 2)) * 0.18 * u : 0;
    const cw = CW * u;
    const ch = CH * u;
    const top = y - hop - ch;
    for (let k = 0; k < w; k++) {
      const cx = x + (k - (w - 1) / 2) * PITCH * u;
      if (drawn('crate')) g.drawImage(images.crate, cx - cw / 2, top, cw, ch);
      else {
        g.fillStyle = '#D9A066';
        g.fillRect(cx - cw / 2, top, cw, ch);
      }
    }
    if (w > 1) {
      // The strap round the pair, with its buckle in the middle.
      const span = ((w - 1) * PITCH + CW) * u;
      g.fillStyle = '#1F6F78';
      g.beginPath();
      g.roundRect(x - span / 2 - u * 0.02, top + ch * 0.44, span + u * 0.04, ch * 0.13, u * 0.03);
      g.fill();
      g.fillStyle = '#D8C27A';
      g.beginPath();
      g.roundRect(x - u * 0.09, top + ch * 0.41, u * 0.18, ch * 0.19, u * 0.03);
      g.fill();
    }
  }
  /* A crate on the quay, flying or in the hand, its feet at (crate.x, crate.y) in the scene. */
  function drawCrate(crate) {
    g.save();
    g.translate(X(crate.x), Y(crate.y));
    g.rotate(-crate.a);
    if (!crate.fly && !(held && held.crate === crate) && crate.place.q) {
      g.fillStyle = 'rgba(40,50,60,.12)';
      g.beginPath();
      g.ellipse(0, 0, S(0.5 * widthOf(crate) + 0.05), S(0.06), 0, 0, Math.PI * 2);
      g.fill();
    }
    drawCrateAt(crate, 0, 0, L.u);
    g.restore();
  }

  /* The river: clear water over the hulls below the surface, deeper blue lower down. */
  function drawWater() {
    const { W, H } = L;
    const top = Y(0);
    const water = g.createLinearGradient(0, top, 0, H);
    water.addColorStop(0, 'rgba(92,174,214,.62)');
    water.addColorStop(0.4, 'rgba(52,134,190,.78)');
    water.addColorStop(1, 'rgba(30,98,150,.92)');
    g.fillStyle = water;
    g.fillRect(0, top, W, H - top);
    // The surface, with soft ripples moving along it.
    const t = performance.now() / 1000;
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = Math.max(1.5, S(0.03));
    g.beginPath();
    g.moveTo(0, top);
    g.lineTo(W, top);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.35)';
    g.lineWidth = Math.max(1, S(0.02));
    for (let i = 0; i < 14; i++) {
      const x = ((i * 2.3 + t * 0.25) % (span[1] + 2)) - 1;
      const y = -0.25 - (i % 3) * 0.28;
      g.beginPath();
      g.moveTo(X(x), Y(y));
      g.lineTo(X(x + 0.5), Y(y));
      g.stroke();
    }
    // Behind a boat sailing away, its wake.
    for (const boat of boats) {
      if (!boat.sailing) continue;
      const pose = poseOf(boat);
      const sx = pose.ox + boat.D / 2 + STERN;
      g.fillStyle = 'rgba(255,255,255,.55)';
      for (let k = 0; k < 6; k++) {
        g.beginPath();
        g.ellipse(X(sx + k * 0.45), Y(0) + S(0.02), S(0.3 - k * 0.03), S(0.05), 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  /* The quay: its top and the back of its stone, then its front face and the posts in the water. */
  function drawQuayBack() {
    const x0 = X(quayX);
    const x1 = X(quayX + QUAY.w + 1);
    g.fillStyle = '#DAD3C6';
    g.fillRect(x0, Y(QUAY.top + 0.9), x1 - x0, S(0.9));
    g.fillStyle = '#E8E2D6';
    g.fillRect(x0, Y(QUAY.top + 0.9), x1 - x0, S(0.07));
  }
  function drawQuayFront() {
    const x0 = X(quayX);
    const x1 = X(quayX + QUAY.w + 1);
    const top = Y(QUAY.top);
    const face = g.createLinearGradient(0, top, 0, L.H);
    face.addColorStop(0, '#C9C1B2');
    face.addColorStop(1, '#8F8A80');
    g.fillStyle = face;
    g.fillRect(x0, top, x1 - x0, L.H - top);
    g.fillStyle = '#EFEAE0';
    g.fillRect(x0, top - S(0.04), x1 - x0, S(0.09));
    // The tires that keep the boats off the stone, and a bollard.
    g.fillStyle = '#3B3F45';
    for (const y of [0.55, 0.05]) {
      g.beginPath();
      g.ellipse(x0 + S(0.08), Y(y), S(0.09), S(0.2), 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#2E7D86';
    g.beginPath();
    g.roundRect(x0 + S(0.12), top - S(0.26), S(0.2), S(0.26), S(0.05));
    g.fill();
    // The water against the quay's face.
    g.fillStyle = 'rgba(52,134,190,.45)';
    g.fillRect(x0, Y(0), x1 - x0, L.H - Y(0));
  }

  /* Over each half of a boat, the number of crates it carries (a double counts two), seen and not said;
     both green once the boat is full (every level fills every boat). */
  function drawNumbers(boat) {
    const pose = poseOf(boat);
    const { f, b } = weights(boat);
    const on = f === boat.P && b === boat.P;
    for (const [half, n] of [['F', f], ['B', b]]) {
      const p = toWorld(pose, placeX(half, (boat.P - 1) / 2), CH + 0.42);
      const r = S(0.24);
      const w = r * 2.1;
      g.save();
      g.fillStyle = on ? '#35A85A' : '#FFFFFF';
      g.strokeStyle = on ? '#2A8A49' : 'rgba(30,114,104,.5)';
      g.lineWidth = Math.max(1, S(0.025));
      g.beginPath();
      g.roundRect(X(p.x) - w / 2, Y(p.y) - r, w, r * 2, r);
      g.fill();
      g.stroke();
      g.fillStyle = on ? '#FFFFFF' : '#1E7268';
      g.font = `700 ${Math.round(S(0.34))}px "Noto Naskh Arabic", "Geeza Pro", serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(indic(n), X(p.x), Y(p.y) + S(0.03));
      g.restore();
    }
  }

  /* Touch: any crate, from anywhere to anywhere. */
  function pointAt(event) {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  const worldOf = (p) => ({ x: (p.x - L.ox) / L.u, y: (L.oy - p.y) / L.u });
  function crateAt(q) {
    if (phase !== 'play') return null;
    let best = null;
    for (const crate of crates) {
      if (crate.fly) continue;
      // In the crate's own frame (it may lean with its boat).
      const dx = q.x - crate.x;
      const dy = q.y - crate.y;
      const lx = dx * Math.cos(crate.a) + dy * Math.sin(crate.a);
      const ly = -dx * Math.sin(crate.a) + dy * Math.cos(crate.a);
      const half = ((widthOf(crate) - 1) * PITCH + CW) / 2;
      const pad = 0.12;
      if (Math.abs(lx) > half + pad || ly < -pad || ly > CH + pad) continue;
      const d = Math.hypot(lx / half, (ly - CH / 2) / CH);
      if (!best || d < best.d) best = { crate, d };
    }
    return best && best.crate;
  }
  /* Where a crate let go with its middle at q belongs: over a boat, the half it is over, while that half has
     room for it ({ full } when it has not); over the quay, the quay; anywhere else, nowhere (it goes back). */
  function dropAt(q, crate) {
    for (let b = 0; b < boats.length; b++) {
      const boat = boats[b];
      const local = toBoat(poseOf(boat), q.x, q.y);
      if (Math.abs(local.x) > boat.D / 2 + 0.45 || local.y < -0.9 || local.y > 3.2) continue;
      const half = local.x < 0 ? 'F' : 'B';
      return usedOf(boat[half], crate) + widthOf(crate) <= boat.P ? { b, half } : { full: { b, half } };
    }
    if (q.x > quayX - 0.3 && q.x < quayX + QUAY.w + 1 && q.y > QUAY.top - 0.8 && q.y < QUAY.top + 3.2) return { q: true };
    return null;
  }
  const samePlace = (a, b) => (a.q ? !!b.q : !b.q && a.b === b.b && a.half === b.half);

  canvas.addEventListener('pointerdown', (event) => {
    if (!L || held || press) return;
    sound.unlock();
    const p = pointAt(event);
    const crate = crateAt(worldOf(p));
    if (!crate) return;
    event.preventDefault();
    try { canvas.setPointerCapture(event.pointerId); } catch { /* fine */ }
    press = { id: event.pointerId, x: p.x, y: p.y, crate, touch: event.pointerType !== 'mouse', moved: false };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!press || event.pointerId !== press.id) return;
    const p = pointAt(event);
    if (!press.moved && Math.hypot(p.x - press.x, p.y - press.y) > TAP) {
      if (phase !== 'play') return;
      press.moved = true;
      // Picked up: it no longer weighs on its boat. On glass it rides above the finger.
      const crate = press.crate;
      const q = worldOf({ x: press.x, y: press.y });
      const lift = press.touch ? 0.75 : 0;
      held = { crate, fx: q.x, fy: q.y, dx: crate.x - q.x, dy: crate.y - q.y + lift };
      crate.landed = false;
      canvas.classList.add('held');
    }
    if (held) {
      const q = worldOf(p);
      held.fx = q.x;
      held.fy = q.y;
    }
  });
  const release = (event) => {
    if (!press || event.pointerId !== press.id) return;
    const was = press;
    press = null;
    canvas.classList.remove('held');
    if (!was.moved || !held) {
      // A tap only makes the crate hop: crates are moved by dragging them.
      was.crate.bounce = 1;
      return;
    }
    const crate = held.crate;
    held = null;
    const middle = { x: crate.x, y: crate.y + CH / 2 };
    const place = dropAt(middle, crate);
    if (place && place.full) {
      // No room there: it goes back, and that half's empty places blink, so it is seen why.
      if (!samePlace(place.full, crate.place)) refused = { ...place.full, at: performance.now() };
      crate.fly = { x0: crate.x, y0: crate.y, a0: crate.a, t: 0 };
      return;
    }
    if (!place || samePlace(place, crate.place)) {
      // Back to its own place, which it kept.
      crate.fly = { x0: crate.x, y0: crate.y, a0: crate.a, t: 0 };
      return;
    }
    moves += 1;
    send(crate, place);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  /* The loop */
  let last = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (L && level) {
      step(dt);
      render();
    }
    requestAnimationFrame(frame);
  }

  $('line').addEventListener('click', (event) => {
    if (!sound.listenFirst(event)) sayLine();
  });
  $('prev').addEventListener('click', () => openLevel(at - 1));
  $('next').addEventListener('click', () => openLevel(at + 1));
  $('replay').addEventListener('click', () => openLevel(at));
  $('again').addEventListener('click', () => {
    keep({ at: 0 });
    openLevel(0);
  });
  addEventListener('resize', resize);

  sound.uses(Object.values(TEXT).map((entry) => entry.clip));
  requestAnimationFrame(() => openLevel(load().at));
  requestAnimationFrame(frame);

  if (LOCAL) {
    window.boatGame = {
      open: (i) => openLevel(i),
      crates: () => crates.map((crate) => ({ id: crate.id, kind: crate.kind, place: { ...crate.place }, landed: crate.landed, x: +crate.x.toFixed(2), y: +crate.y.toFixed(2) })),
      boats: () => boats.map((boat) => ({ places: boat.P, ...weights(boat), level: weights(boat).f === weights(boat).b, ang: +((boat.ang * 180) / Math.PI).toFixed(1), sink: +boat.sink.toFixed(2) })),
      move: (id, place) => {
        const crate = crates.find((one) => one.id === id);
        if (!crate || samePlace(place, crate.place)) return false;
        if (!place.q && usedOf(boats[place.b][place.half], crate) + widthOf(crate) > boats[place.b].P) return false;
        moves += 1;
        send(crate, place);
        return true;
      },
      /* On the screen: where a crate let go would land in this place (the next free place of a half), at a crate's middle height. */
      spotAt: (place) => {
        if (place.q) return { x: X(quayX + QUAY.w / 2), y: Y(QUAY.top + CH / 2) };
        const boat = boats[place.b];
        const p = toWorld(poseOf(boat), placeX(place.half, usedOf(boat[place.half])), CH / 2);
        return { x: X(p.x), y: Y(p.y) };
      },
      crateAt: (id) => {
        const crate = crates.find((one) => one.id === id);
        return { x: X(crate.x), y: Y(crate.y + CH / 2) };
      },
      phase: () => phase,
      at: () => at,
      moves: () => moves,
      layout: () => L,
    };
  }
})();
