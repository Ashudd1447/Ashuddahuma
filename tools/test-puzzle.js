/* Plays رَكِّبِ الصُّورَةَ (puzzle.html) with real drags in a headless Chrome:
   every puzzle (or a sample), each piece taken from where it lies and let go
   over its place, at three screen sizes (touch on the phone and the tablet,
   where the piece rides above the finger). On the way it checks that the
   saves of the first version carry over, that a lesson opens with its showing
   and can be cut short with a tap, that a guided puzzle starts with the
   corners in gold and moves on to the edge, that a piece let go in a wrong
   corner shows the clash and goes back, and that every puzzle finishes.

     node tools/test-puzzle.js [quick | lid] [--base http://localhost:5000]

   quick plays one puzzle of each size and the three lessons; without it, all 36.
   lid only holds the box's lid at ten screen sizes, tablets held both ways
   among them, and checks the large picture lies whole on the screen at the
   picture's own shape (the Samsung tablet held sideways showed it cut off,
   2026-12-16); every other run checks it too, at its three sizes.
   A run is whole only when its last line, the count of checks, is printed. */
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const quick = args.includes('quick');
const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : 'http://localhost:5000';
const SIZES = [[1024, 768, false], [800, 1280, true], [390, 844, true]];
let checks = 0, bad = 0;
const ok = (cond, what) => { checks++; if (!cond) { bad++; console.log('  FAIL', what); } };

/* the lid held: the large picture whole inside the screen, at the picture's
   shape, filling most of the room it has; let go, it is gone */
async function lidCheck(page, w, h) {
  await page.eval(`(() => { const lid = document.getElementById('lid'); const r = lid.getBoundingClientRect(); lid.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 9, clientX: r.left + 6, clientY: r.top + 6, pointerType: 'touch' })); })()`);
  await page.wait(350);
  const m = JSON.parse(await page.eval(`(() => { const i = document.getElementById('peek'), r = i.getBoundingClientRect(), box = i.closest('.pz-peek'); return JSON.stringify({ l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, W: innerWidth, H: innerHeight, nw: i.naturalWidth, nh: i.naturalHeight, shown: getComputedStyle(box).visibility === 'visible' && getComputedStyle(box).opacity > 0.5 }); })()`));
  const inside = m.l >= -0.5 && m.t >= -0.5 && m.r <= m.W + 0.5 && m.b <= m.H + 0.5;
  const shape = Math.abs((m.w - 16) / (m.h - 16) - m.nw / m.nh) < 0.03;
  const big = Math.max(m.w / m.W, m.h / m.H) > 0.8;
  ok(m.shown && inside && shape && big, `${w}x${h}: the lid held shows the whole picture (${JSON.stringify(m)})`);
  await page.eval(`document.getElementById('lid').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 9 }))`);
  await page.wait(250);
  ok(!(await page.eval(`document.querySelector('.pz-peek').classList.contains('pz-peek-on')`)), `${w}x${h}: let go, the picture is gone`);
}

(async () => {
  if (args.includes('lid')) {
    for (const [w, h] of [[1280, 800], [1138, 712], [962, 601], [1024, 768], [1366, 1024], [800, 1280], [712, 1138], [390, 844], [844, 390], [1920, 1080]]) {
      const page = await open(`${base}/puzzle.html?p=p5&all`, { width: w, height: h, touch: true });
      await page.until('window.puzzleGame && puzzleGame.layout() && document.getElementById("peek").naturalWidth', 15000);
      await lidCheck(page, w, h);
      await page.close();
    }
    console.log(bad ? `${bad} problems in ${checks} checks` : `all ${checks} checks pass`);
    process.exit(bad ? 1 : 0);
  }
  for (const [w, h, touch] of SIZES) {
    const page = await open(`${base}/think.html`, { width: w, height: h, touch });
    /* a save of the first version: the first four done, three pieces of the fifth placed */
    await page.eval(`localStorage.setItem('puzzle', JSON.stringify({ v: 1, done: [0, 1, 2, 3], at: { 4: [0, 1, 5] } }))`);
    await page.eval(`location.href = 'puzzle.html?all'`);
    await page.until('window.puzzleGame && document.querySelector(".pz-card")');
    const kept = await page.eval(`JSON.stringify(puzzleGame.state().saved)`);
    ok(kept.includes('"p4"') && kept.includes('"p5":[0,1,5]'), `${w}x${h}: the first version's save carries over (${kept})`);
    const levels = await page.eval(`puzzleGame.levels.map((L) => ({ id: L.id, n: L.n, lesson: L.lesson || 0 }))`);
    ok(levels.length === 36, `${w}x${h}: 36 puzzles (${levels.length})`);
    const seen = new Set();
    const plan = levels.map((L, i) => ({ ...L, i })).filter((L) => {
      if (!quick) return true;
      const key = L.lesson ? L.id : L.n;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    for (const L of plan) {
      await page.eval(`puzzleGame.begin(${L.i})`);
      await page.until(`puzzleGame.layout() && puzzleGame.pieces().length === ${L.n}`);
      await page.wait(300);
      if (L.lesson) {
        await page.until('puzzleGame.state().demo', 3000);
        ok(await page.eval('puzzleGame.state().demo'), `${L.id}: the lesson opens with its showing`);
        /* a tap cuts it short */
        await page.tap(Math.round(w * 0.2), Math.round(h * 0.5));
        await page.until('!puzzleGame.state().demo', 15000);
        ok(!(await page.eval('puzzleGame.state().demo')), `${L.id}: a tap ends the showing`);
        await page.wait(500);
      }
      if (!L.lesson && L.n === 16) await lidCheck(page, w, h);
      const guided = L.lesson || [9, 12, 16].includes(L.n);
      if (guided) {
        const st = await page.eval(`JSON.stringify({ phase: puzzleGame.state().phase, gold: puzzleGame.pieces().filter((p) => p.gold).length, corners: puzzleGame.pieces().filter((p) => !p.placed && Object.values(p.edges).filter((e) => e === 0).length === 2).length, line: document.getElementById('line').textContent })`);
        const s = JSON.parse(st);
        if (s.corners) ok(s.phase === 2 && s.gold === s.corners && /الزَّوَايَا/.test(s.line), `${L.id}: starts with the corners in gold (${st})`);
      }
      /* a wrong drop: a corner piece let go in another empty corner */
      if (L.n >= 9) {
        const wrong = await page.eval(`(() => {
          const ps = puzzleGame.pieces(), cols = puzzleGame.levels[${L.i}].grid[0], rows = puzzleGame.levels[${L.i}].grid[1];
          const corners = [[0, 0], [cols - 1, 0], [0, rows - 1], [cols - 1, rows - 1]];
          const p = ps.find((q) => !q.placed && Object.values(q.edges).filter((e) => e === 0).length === 2);
          if (!p) return null;
          const c = corners.find(([i, j]) => !(i === p.i && j === p.j) && !ps.some((q) => q.placed && q.i === i && q.j === j));
          return c ? { k: p.k, i: c[0], j: c[1] } : null;
        })()`);
        if (wrong) {
          await dragTo(page, wrong.k, wrong.i, wrong.j, touch);
          await page.wait(320);
          const shown = await page.eval(`document.getElementById('marks').classList.contains('pz-show')`);
          await page.until('!puzzleGame.state().busy', 4000);
          const back = await page.eval(`!puzzleGame.pieces().find((p) => p.k === ${wrong.k}).placed`);
          ok(shown && back, `${L.id}: a corner in the wrong corner shows the clash (${shown}) and goes back (${back})`);
        }
      }
      /* every piece to its place, corners first, then the edge, then the middle */
      const order = await page.eval(`puzzleGame.pieces().filter((p) => !p.placed).sort((a, b) => Object.values(b.edges).filter((e) => e === 0).length - Object.values(a.edges).filter((e) => e === 0).length).map((p) => p.k)`);
      let lastPhase = null, moved = false;
      for (const k of order) {
        const home = await page.eval(`(() => { const p = puzzleGame.pieces().find((q) => q.k === ${k}); return [p.i, p.j]; })()`);
        await dragTo(page, k, home[0], home[1], touch);
        await page.wait(60);
        const placed = await page.eval(`puzzleGame.pieces().find((p) => p.k === ${k}).placed`);
        ok(placed, `${w}x${h} ${L.id}: piece ${k} placed by a drag`);
        if (guided) { const ph = await page.eval('puzzleGame.state().phase'); if (lastPhase === 2 && ph === 1) moved = true; lastPhase = ph; }
      }
      if (guided && order.length > 4) ok(moved, `${L.id}: the hint moves from the corners to the edge`);
      await page.until('puzzleGame.state().finished', 3000);
      ok(await page.eval('puzzleGame.state().finished'), `${w}x${h} ${L.id}: finished`);
      await page.until('!document.getElementById("end").hidden', 3000);
    }
    const errors = page.errors.filter((e) => !/Failed to load resource/.test(String(e)));
    ok(!errors.length, `${w}x${h}: no errors (${JSON.stringify(errors).slice(0, 300)})`);
    console.log(`${w}x${h}: ${plan.length} puzzles played`);
    await page.close();
  }
  console.log(bad ? `${bad} problems in ${checks} checks` : `all ${checks} checks pass`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

/* take piece k where it lies and let it go over place (i, j); on glass the
   piece rides above the finger, so the finger ends below the place */
async function dragTo(page, k, i, j, touch) {
  const pts = await page.eval(`(() => {
    const L = puzzleGame.layout(), R = document.getElementById('table').getBoundingClientRect();
    const p = puzzleGame.pieces().find((q) => q.k === ${k});
    const from = [R.left + p.x + (L.m + L.cw / 2) * p.s, R.top + p.y + (L.m + L.ch / 2) * p.s];
    const [tx, ty] = puzzleGame.cell(${i}, ${j});
    const lift = ${touch} ? Math.min(L.ph * 0.45, 46) : 0;
    const to = [R.left + tx + L.m + L.cw / 2, R.top + ty + L.m + L.ch / 2 + lift];
    return { from, to };
  })()`);
  await page.drag([pts.from, [pts.from[0] + 4, pts.from[1] + 4], pts.to], { steps: 10, ms: 12 });
}
