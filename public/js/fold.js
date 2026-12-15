/* طَيُّ الْوَرَقِ (fold.html): the list of crafts, and a craft step by step. The
   father's request of 2026-12-13: a step by step colored 3D model, turned all
   the way round, of a paper craft his son then makes with real paper; eleven,
   the first three alone. Each craft opens once the one before is made (his
   rule: levels are earned, not all on display); where he stopped is kept, so
   he carries on from there. The model and its folds are js/fold-models.js; the
   stage, js/fold-view.js.

   A step plays by itself and plays again, as long as it is open: the part
   about to fold glows, its corner's gold dot travels to the gold ring, the
   finger presses the crease. The green arrow breathes once the step has been
   seen through. At the end the finished craft turns, and «اِنْتَهَيْتُ», tapped
   once it is made with real paper, brings the praise (his rule: praise is for
   effort, and the effort is at the table). */
(function () {
  'use strict';
  const E = window.foldEngine, M = window.foldModels;
  const $ = (id) => document.getElementById(id);
  const root = $('fold'), lineEl = $('line'), stage = $('stage');
  const params = new URLSearchParams(location.search);
  const ALL = params.has('all');
  const KEY = 'fold';

  /* saved: which crafts are made, and the step each was left at */
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* a new start */ } return { v: 1, done: [], at: {} }; };
  let saved = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private mode */ } };
  const open = (i) => ALL || i === 0 || saved.done.includes(M.CRAFTS[i - 1].id);

  const NAMES_MASRI = { card: 'كارت', house: 'بيت', fan: 'مروحة', tulip: 'توليب', sailboat: 'مركب بشراع', cat: 'قطة', cup: 'كوباية', whale: 'حوت', envelope: 'ظرف', hat: 'طاقية', plane: 'طيارة' };
  const built = new Map();
  const made = (craft) => { if (!built.has(craft.id)) built.set(craft.id, M.build(craft)); return built.get(craft.id); };

  /* every line this page can say, for the dialect switch from the start */
  const clips = ['fold-choose'];
  for (const c of M.CRAFTS) {
    clips.push(`fold-name-${c.id}`);
    for (const st of made(c).steps) clips.push(st.line);
  }
  if (typeof sound !== 'undefined') sound.uses([...new Set(clips)]);

  const say = (clip) => { if (typeof sound !== 'undefined') sound.say(clip); };
  const caption = (text, clip) => {
    lineEl.dataset.clip = clip;
    if (typeof sound !== 'undefined') sound.caption(lineEl, text, clip);
    else lineEl.textContent = text;
  };
  lineEl.addEventListener('click', () => { if (lineEl.dataset.clip) say(lineEl.dataset.clip); });

  /* ---------- the stage ---------- */
  let view = null;
  try { view = window.foldView(stage, { onTouch: () => { spinning = false; } }); } catch (e) { stage.classList.add('fold-nogl'); }
  let spinning = false;

  /* ---------- the list ---------- */
  function pictures() {
    /* one drawing of each finished craft, made once on a hidden stage */
    const box = document.createElement('div');
    box.className = 'fold-shot';
    document.body.append(box);
    let shot;
    try { shot = window.foldView(box, { keep: true, interactive: false }); } catch (e) { box.remove(); return {}; }
    const out = {};
    for (const c of M.CRAFTS) {
      const m = made(c);
      const b = E.bounds(m.final);
      const standing = b.hi[1] - b.lo[1] > 1.2;
      shot.aim(b, { tilt: c.view?.tilt ?? (standing ? 16 : 48), spin: c.view?.spin ?? -18, now: true });
      shot.frame(m.final, null);
      out[c.id] = shot.canvas.toDataURL('image/png');
    }
    box.remove();
    return out;
  }
  let shots = null;
  function showList() {
    root.dataset.view = 'list';
    exitTo('workshop.html');
    caption('اِخْتَرْ مَا تَصْنَعُ', 'fold-choose');
    if (!shots) shots = pictures();
    const cards = $('cards');
    cards.textContent = '';
    let next = -1;
    M.CRAFTS.forEach((c, i) => {
      const done = saved.done.includes(c.id);
      if (!done && open(i) && next < 0) next = i;
      const card = document.createElement(open(i) ? 'button' : 'div');
      card.className = 'game-card sheet-card fold-card';
      if (!open(i)) {
        card.classList.add('fold-locked');
        card.innerHTML = '<h2>&nbsp;</h2><svg class="art fold-lock" viewBox="0 0 400 400" aria-hidden="true"><rect width="400" height="400" fill="#F3ECE0"/><path d="M128 96h112l48 48v168H128z" fill="#fff" stroke="#D8CBB5" stroke-width="6" stroke-linejoin="round"/><path d="M240 96v48h48" fill="#F1E9DC" stroke="#D8CBB5" stroke-width="6" stroke-linejoin="round"/><rect x="164" y="216" width="72" height="58" rx="10" fill="#C9B79A"/><path d="M178 216v-18a22 22 0 0 1 44 0v18" fill="none" stroke="#C9B79A" stroke-width="10"/></svg>';
      } else {
        card.type = 'button';
        card.innerHTML = `<h2>${c.name}</h2><img class="art" alt="" src="${shots[c.id] || ''}">${done ? '<span class="sheet-star"><svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg></span>' : ''}`;
        card.addEventListener('click', () => openCraft(i));
      }
      if (i === next) card.classList.add('fold-next');
      cards.append(card);
    });
    stopLoop();
  }

  /* ---------- a craft ---------- */
  let craft = null, mk = null, stepAt = 0, sched = null, t0 = 0, seen = false, ended = false;
  function exitTo(href) { const x = $('exit'); if (x) x.href = href; }
  document.addEventListener('click', (e) => {
    const x = e.target.closest && e.target.closest('#exit');
    if (x && root.dataset.view !== 'list') { e.preventDefault(); showList(); history.replaceState(null, '', 'fold.html' + (ALL ? '?all' : '')); }
  }, true);

  function openCraft(i) {
    craft = M.CRAFTS[i];
    mk = made(craft);
    history.replaceState(null, '', `fold.html?c=${craft.id}${ALL ? '&all' : ''}`);
    exitTo('fold.html');
    root.dataset.view = 'intro';
    $('intro-name').textContent = craft.name;
    $('intro-adult').hidden = !!craft.alone;
    caption(craft.name, `fold-name-${craft.id}`);
    say(`fold-name-${craft.id}`);
    showFinished(false);
    startLoop();
  }
  function showFinished(after) {
    sched = null;
    const b = E.bounds(mk.final);
    const standing = b.hi[1] - b.lo[1] > 1.2;
    if (view) { view.aim(b, { tilt: craft.view?.tilt ?? (standing ? 16 : 48), spin: craft.view?.spin ?? 0, now: !after, scale: 1.45, drop: standing ? 0.2 : 0.3 }); view.user = false; }
    spinning = true;
    finishedFaces = mk.final;
  }
  let finishedFaces = null;

  $('begin').addEventListener('click', () => {
    if (typeof sound !== 'undefined' && sound.unlock) sound.unlock();
    const at = saved.at[craft.id] || 0;
    goStep(Math.min(at, mk.steps.length - 1));
  });

  /* a step's timeline: each motion is shown (its guides come), played, and a fold pressed */
  const MOVE = { fold: 1.7, unfold: 1.3, turn: 1.9, rigid: 1.9, shape: 2.2, slide: 1.4, press: 1.7 };
  function schedule(st) {
    let t = 0;
    const segs = st.motions.map((m, k) => {
      const prep = m.kind === 'fold' ? (k ? 0.7 : 1.0) : m.kind === 'slide' ? 1.6 : 0.35;
      const move = MOVE[m.kind] || 1.6;
      const press = m.kind === 'fold' && Math.abs(Math.abs(m.angle) - Math.PI) < 1e-3 && m.crease ? 1.0 : 0;
      const seg = { m, start: t, prep, move, press };
      t += prep + move + press + 0.3;
      return seg;
    });
    return { segs, total: t + 1.6 };
  }
  function goStep(i) {
    stepAt = i;
    ended = false;
    root.dataset.view = 'steps';
    const st = mk.steps[i];
    saved.at[craft.id] = i;
    save();
    sched = schedule(st);
    t0 = performance.now();
    seen = false;
    $('next').classList.remove('fold-call');
    $('adult').hidden = !st.adult;
    caption(st.text, st.line);
    say(st.line);
    marks();
    /* aim at everything the step shows */
    const all = [];
    for (const m of st.motions) all.push(...m.at(0), ...m.at(1));
    const b = E.bounds(all);
    const end = E.bounds(st.motions[st.motions.length - 1].at(1));
    const standing = end.hi[1] - end.lo[1] > 1.2;
    if (view) { view.aim(b, { tilt: standing ? (craft.view?.tilt ?? 20) : 54, spin: standing ? (craft.view?.spin ?? 0) : 0 }); view.user = false; }
    spinning = false;
    $('prev').disabled = false;
    startLoop();
  }
  function marks() {
    const box = $('marks');
    box.textContent = '';
    mk.steps.forEach((st, k) => {
      const i = document.createElement('i');
      if (k < stepAt) i.className = 'done';
      if (k === stepAt) i.className = 'now';
      box.append(i);
    });
  }
  $('prev').addEventListener('click', () => {
    if (root.dataset.view === 'end') return goStep(mk.steps.length - 1);
    if (stepAt > 0) goStep(stepAt - 1); else openCraft(M.CRAFTS.indexOf(craft));
  });
  $('replay').addEventListener('click', () => { if (root.dataset.view === 'steps') { t0 = performance.now(); say(mk.steps[stepAt].line); } });
  $('next').addEventListener('click', () => {
    if (root.dataset.view !== 'steps') return;
    if (stepAt + 1 < mk.steps.length) goStep(stepAt + 1); else showEnd();
  });

  function showEnd() {
    root.dataset.view = 'end';
    ended = true;
    caption(craft.name, `fold-name-${craft.id}`);
    say(`fold-name-${craft.id}`);
    $('end-name').textContent = craft.name;
    $('praise').hidden = true;
    $('made').hidden = false;
    $('after').hidden = true;
    if (mk.show) {
      sched = schedule(mk.show);
      sched.total -= 1.2;
      t0 = performance.now();
      const b = E.bounds(mk.final);
      if (view) { view.aim(b, { tilt: craft.view?.tilt ?? 16, spin: craft.view?.spin ?? 0, scale: 1.45, drop: 0.2 }); view.user = false; }
      showAfter = true;
    } else {
      showFinished(true);
    }
    spinning = true;
    startLoop();
  }
  let showAfter = false;
  $('made').addEventListener('click', () => {
    $('made').hidden = true;
    $('praise').hidden = false;
    if (typeof sound !== 'undefined') { sound.chime(); setTimeout(() => sound.play('well-done'), 500); }
    if (!saved.done.includes(craft.id)) saved.done.push(craft.id);
    delete saved.at[craft.id];
    save();
    const i = M.CRAFTS.indexOf(craft);
    $('to-next').hidden = i + 1 >= M.CRAFTS.length;
    setTimeout(() => { $('after').hidden = false; }, 900);
  });
  $('to-list').addEventListener('click', showList);
  $('to-next').addEventListener('click', () => openCraft(M.CRAFTS.indexOf(craft) + 1));

  /* ---------- the loop ---------- */
  let raf = 0, last = 0, frozen = null;
  function startLoop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
  function sample(m, X, n = 18) { const out = []; for (let k = 0; k <= n; k++) out.push(m.point(X, k / n)); return out; }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!view) return;
    if (spinning && !view.user) view.cam.goal.spin += dt * 9;
    if (root.dataset.view === 'list') return;
    if (!sched) { view.frame(finishedFaces || [], null); return; }
    let tau = frozen != null ? frozen : (now - t0) / 1000;
    if (tau >= sched.total) {
      if (!seen && root.dataset.view === 'steps') { seen = true; $('next').classList.add('fold-call'); }
      if (root.dataset.view === 'end' && showAfter) { showAfter = false; sched = null; finishedFaces = mk.final; return; }
      t0 = now; tau = 0;
    }
    const { faces, guide, glow } = at(sched, tau);
    view.frame(faces, guide, glow);
  }

  /* the faces and the guides at a moment of a step */
  function at(sc, tau) {
    let seg = sc.segs[0];
    for (const s of sc.segs) if (tau >= s.start) seg = s;
    const m = seg.m, local = tau - seg.start;
    const p = Math.min(1, Math.max(0, (local - seg.prep) / seg.move));
    const faces = m.at(p);
    let guide = null, glow = null;
    const fade = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    if (m.kind === 'fold') {
      const inA = fade(local, 0, 0.35), out = 1 - fade(local, seg.prep + seg.move, seg.prep + seg.move + Math.max(0.3, seg.press));
      const lift = m.X ? [m.X[0], m.X[1] + E.THICK, m.X[2]] : null;
      guide = {
        line: m.crease && p < 1 ? m.crease : null,
        lineAlpha: inA,
        path: lift && p < 1 ? sample(m, lift) : null,
        pathAlpha: inA * (1 - p),
        dot: lift ? m.point(lift, p) : null,
        dotAlpha: inA * (p < 1 ? 1 : out),
        ring: m.Y && p < 1 ? [m.Y[0], E.bounds(faces).hi[1], m.Y[2]] : null,
        ringAlpha: inA,
        pulse: p === 0 ? (Math.sin(local * 7) + 1) / 2 : 0,
        dots: m.dots.map(([d]) => m.point([d[0], E.bounds(m.faces).hi[1] + E.THICK, d[2]], p)),
        rings: p < 1 ? m.dots.map(([, r]) => [r[0], E.bounds(faces).hi[1], r[2]]) : [],
      };
      if (seg.press && local > seg.prep + seg.move) {
        const q = fade(local, seg.prep + seg.move, seg.prep + seg.move + seg.press);
        const h = m.axis.o[1] + (m.valley ? E.THICK : -E.THICK);
        const a = [m.crease[0][0], h, m.crease[0][2]], b = [m.crease[1][0], h, m.crease[1][2]];
        guide.finger = E.lerp3(a, b, 0.08 + q * 0.84);
        guide.fingerAlpha = Math.min(fade(q, 0, 0.15), 1 - fade(q, 0.85, 1));
      }
      /* the part about to fold glows softly while it is shown and moves, and is
         plain white paper again the moment it lands */
      const landed = fade(local, seg.prep + seg.move - 0.05, seg.prep + seg.move + 0.35);
      const g = 0.34 * inA * (1 - landed) * (p === 0 ? 0.7 + 0.3 * Math.sin(local * 6) : 1);
      glow = (f) => (m.folding(f) ? g : 0);
    } else if (m.kind === 'press') {
      const q = fade(local, seg.prep, seg.prep + seg.move);
      guide = { line: m.crease, lineAlpha: 0.5 * (1 - q), finger: E.lerp3(m.crease[0], m.crease[1], 0.06 + q * 0.88), fingerAlpha: Math.min(fade(local, 0, 0.3), 1 - fade(q, 0.9, 1)) };
    } else if (m.kind === 'slide') {
      const st = root.dataset.view === 'steps' ? mk.steps[stepAt] : null;
      if (st && st.cut) {
        const top = E.bounds(m.faces).hi[1];
        const a = E.where([], st.cut[0]), b = E.where([], st.cut[1]);
        const A = [a[0], top, a[2]], B = [b[0], top, b[2]];
        const q = fade(local, 0.2, seg.prep);
        guide = { line: [A, B], cut: true, lineAlpha: 1 - p, scissors: [E.lerp3(B, A, q), A], scissorsAlpha: 1 - fade(p, 0, 0.4) };
      }
      glow = (f) => (m.moves(f) ? 0.25 * (1 - p) : 0);
    } else if (m.kind === 'unfold') {
      glow = (f) => (m.moves(f) ? 0.3 * (1 - p) * fade(local, 0, 0.3) : 0);
    }
    return { faces, guide, glow };
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stopLoop(); else if (root.dataset.view !== 'list') startLoop(); });

  /* opened by its address: a craft (if it is open), or the list */
  const asked = M.CRAFTS.findIndex((c) => c.id === params.get('c'));
  if (asked >= 0 && open(asked)) openCraft(asked); else showList();

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    /* every craft finished, from the front and turned: one picture to look over */
    const contact = (angles = [0, 50]) => {
      const box = document.createElement('div');
      box.className = 'fold-shot';
      box.style.cssText = 'position:fixed;left:-2000px;top:0;width:300px;height:250px';
      document.body.append(box);
      const v = window.foldView(box, { keep: true, interactive: false });
      const out = document.createElement('canvas');
      out.width = 300 * angles.length * 2; out.height = 250 * Math.ceil(M.CRAFTS.length / 2);
      const c = out.getContext('2d');
      c.fillStyle = '#EFE6D6'; c.fillRect(0, 0, out.width, out.height);
      M.CRAFTS.forEach((cr, i) => {
        const m = made(cr), b = E.bounds(m.final), standing = b.hi[1] - b.lo[1] > 1.2;
        angles.forEach((a, k) => {
          v.aim(b, { tilt: cr.view?.tilt ?? (standing ? 16 : 48), spin: (cr.view?.spin ?? 0) + a, now: true });
          v.frame(m.final, null);
          const x = ((i % 2) * angles.length + k) * 300, y = Math.floor(i / 2) * 250;
          c.drawImage(v.canvas, x, y, 300, 250);
          c.fillStyle = '#5a3a1a'; c.font = '20px serif'; c.fillText(cr.id, x + 8, y + 22);
        });
      });
      box.remove();
      const img = document.createElement('img');
      img.src = out.toDataURL();
      img.style.cssText = 'position:fixed;inset:0;z-index:99;width:100vw;height:100vh;object-fit:contain;background:#fff';
      img.onclick = () => img.remove();
      document.body.append(img);
    };
    /* a cover: crafts set in a quiet niche (tools/make-fold-covers.js) */
    const cover = (items, size = 640) => {
      const out = document.createElement('canvas');
      out.width = out.height = size;
      const c = out.getContext('2d');
      const g = c.createRadialGradient(size / 2, size * 0.62, size * 0.05, size / 2, size * 0.55, size * 0.75);
      g.addColorStop(0, '#FFFCF6'); g.addColorStop(0.7, '#F3EADC'); g.addColorStop(1, '#E9DDC9');
      c.fillStyle = g; c.fillRect(0, 0, size, size);
      const arch = new Path2D();
      const L = size * 0.12, Rr = size * 0.88, top = size * 0.06, spring = size * 0.42;
      arch.moveTo(L, size); arch.lineTo(L, spring);
      arch.bezierCurveTo(L, size * 0.24, size * 0.34, size * 0.12, size / 2, top);
      arch.bezierCurveTo(size * 0.66, size * 0.12, Rr, size * 0.24, Rr, spring);
      arch.lineTo(Rr, size);
      c.save(); c.clip(arch);
      c.strokeStyle = 'rgba(205,184,145,.26)'; c.lineWidth = size / 640 * 1.2;
      const t = size / 11;
      for (let y = -t; y < size + t; y += t) for (let x = -t; x < size + t; x += t) {
        c.beginPath();
        for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, r = k % 2 ? t * 0.17 : t * 0.36; c.lineTo(x + t / 2 + r * Math.cos(a), y + t / 2 + r * Math.sin(a)); }
        c.closePath(); c.stroke();
      }
      c.restore();
      c.strokeStyle = 'rgba(201,162,78,.6)'; c.lineWidth = size / 640 * 2.4; c.stroke(arch);
      const box = document.createElement('div');
      box.className = 'fold-shot';
      document.body.append(box);
      for (const it of items) {
        box.style.width = `${it.w * size}px`; box.style.height = `${it.h * size}px`;
        const v = window.foldView(box, { keep: true, interactive: false });
        const cr = M.CRAFTS.find((x) => x.id === it.id), m = made(cr), b = E.bounds(m.final);
        v.aim(b, { tilt: it.tilt, spin: it.spin, now: true, scale: it.scale || 1 });
        v.frame(m.final, null);
        c.drawImage(v.canvas, it.x * size, it.y * size, it.w * size, it.h * size);
        box.textContent = '';
      }
      box.remove();
      return out.toDataURL('image/png');
    };
    window.foldGame = { contact, cover, open: openCraft, step: goStep, end: showEnd, list: showList, view: () => view, at: (t) => at(sched, t), sched: () => sched, built: made, freeze: (t) => { frozen = t; }, state: () => ({ view: root.dataset.view, craft: craft && craft.id, step: stepAt, saved }) };
  }
})();
