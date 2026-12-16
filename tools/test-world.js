/* Plays the game world's demo (world.html) from its first screen to the far
   bank, by the real clock, with real taps and drags, and fails if anything
   throws, a step does not come, or the bridge is not still whole after the
   page is opened again:

     node tools/test-world.js [--size 1280x800] [--shots folder] [--base http://localhost:5000]

   Without --size it plays at 1280x800 (a tablet held sideways), 1024x768 and
   390x780 (a phone held upright). The local site must be running (firebase
   serve --only hosting --port 5000). With --shots a picture is kept of each
   moment of the mission. It uses the page's hook on localhost
   (window.worldGame) to read where things are and to send the car on its
   long drives; the first drive, the sections of deck and the letters are a
   real finger. On the way it also fails if two solid bodies ever come nearer
   than the gap between them (the car is sent straight at the carpenter's
   truck and at the far road's barrier), if a sound that hums behind the
   picture is asked for (`ambience`, `engine`), if the frog is not pointed out
   or stays pointed out once touched, or if the first screen does not offer
   the beginning again when a mission is kept. A run is whole only when its
   last line, "world: ... ok", is printed. Nobody hears anything in it: it
   proves the steps, not the sound. */
const path = require('path');
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const base = flag('--base') || 'http://localhost:5000';
const shots = flag('--shots');
const only = flag('--size');
const SIZES = only ? [only.split('x').map(Number)] : [[1280, 800], [1024, 768], [390, 780]];

async function play([width, height]) {
  const tag = `${width}x${height}`;
  const page = await open(`${base}/world.html`, { width, height, touch: true });
  let n = 0, checks = 0;
  const shot = async (name) => { if (shots) await page.shot(path.join(shots, `${tag}-${String(++n).padStart(2, '0')}-${name}.png`)); };
  const state = () => page.eval('window.worldGame.state()');
  const at = (x, y) => page.eval(`window.worldGame.screen(${x}, ${y})`);
  const check = (ok, what) => { checks++; if (!ok) throw new Error(`${tag}: ${what}`); };
  const step = async (name, ms) => { await page.until(`window.worldGame.state().step === '${name}' && !window.worldGame.state().busy`, ms); checks++; };
  try {
    await page.until(`document.getElementById('wd').dataset.state === 'ready' && window.worldGame && window.worldGame.state`, 30000);
    await shot('first');
    check(await page.eval(`document.getElementById('wd-again').hidden`), 'a fresh visit offers to begin again');
    /* nothing hums behind the picture: no water or wind, and no motor */
    await page.eval(`(() => { window.__noise = []; for (const k of ['ambience', 'engine']) { const was = sound[k]; sound[k] = (...a) => { window.__noise.push(k); return was.apply(sound, a); }; } })()`);
    await page.tapOn('#wd-go');
    await step('explore', 12000);
    check((await state()).controls, 'the car is not his to drive after the gate');
    await shot('out-of-the-gate');

    /* a real finger on the lane ahead: the car goes there */
    const before = await state();
    const [fx, fy] = await at(before.car[0] - 420, before.car[1] + 4);
    await page.tap(Math.max(20, fx), fy);
    await page.wait(1500);
    const after = await state();
    check(after.car[0] < before.car[0] - 150, `a tap on the lane did not move the car (${before.car} -> ${after.car})`);
    /* what answers a touch is pointed out until it has been heard: the frog on its rock */
    await page.eval(`window.worldGame.put(2500, 1090, 180)`);          // the frog in sight, the bridge's story not yet begun
    await page.until(`window.worldGame.pointer() === 'frog'`, 6000);
    await page.wait(700);
    await shot('pointed-out');
    const [qx, qy] = await at(2286, 1100);
    await page.tap(qx, qy);
    await page.wait(500);
    check((await page.eval(`window.worldGame.heard()`)).frog === true, 'a touch on the frog was not taken');
    check((await page.eval(`window.worldGame.pointer()`)) !== 'frog', 'the frog is still pointed out after it was heard');
    /* a touch on the water sends no car: the water answers */
    const [wx, wy] = [1700, 700];
    await page.eval(`window.worldGame.put(2700, 1432, 180)`);
    await page.wait(700);
    await page.eval(`window.worldGame.least(true)`);                    // counted from here: the test's own jumps are not drives
    const [sx, sy] = await at(wx, wy);
    if (sx > 10 && sy > 70 && sx < width - 10 && sy < height - 10) { await page.tap(sx, sy); await page.wait(400); check((await state()).speed === 0, 'a touch on the river moved the car'); }

    /* the bridge: the story */
    await page.eval(`window.worldGame.go(2460, 1444)`);
    await page.until(`window.worldGame.state().busy`, 9000);
    await page.wait(5200);
    await shot('story-storm');
    await page.wait(6500);
    await shot('story-morning');
    await step('seek', 45000);
    await shot('seek');

    /* the palm grove: the maze opens inside the place, and is done */
    await page.eval(`window.worldGame.go(3196, 1650)`);
    await page.until(`document.querySelector('#wd-act iframe') && document.querySelector('#wd-act iframe').contentWindow.mazeGame && document.querySelector('#wd-act iframe').contentWindow.mazeGame.state.fit`, 15000);
    await page.wait(900);
    await shot('maze');
    const inside = await page.eval(`(() => { const d = document.querySelector('#wd-act iframe').contentDocument; return { cls: d.documentElement.className, line: d.getElementById('line').textContent, list: d.getElementById('view-list').hidden, exit: getComputedStyle(d.querySelector('.exit-button') || d.body).display }; })()`);
    check(inside.cls.includes('in-world') && inside.list && inside.line.includes('النَّجَّار'), `the maze is not dressed for the world (${JSON.stringify(inside)})`);
    await page.eval(`document.querySelector('#wd-act iframe').contentWindow.mazeGame.solve()`);
    await step('lead', 20000);
    const result = await page.eval('window.worldGame.last');
    check(result && result.completed === true && result.attempts >= 1, `the maze did not report (${JSON.stringify(result)})`);
    await shot('yard');
    /* nothing solid is driven into: sent straight at the carpenter's truck, the car keeps its distance */
    await page.eval(`window.worldGame.go(4545, 2750)`);
    await page.wait(2600);
    const yard = await page.eval(`({ c: window.worldGame.clearance(), gap: window.worldGame.gap, speed: window.worldGame.state().speed })`);
    check(yard.c >= yard.gap - 0.6 && yard.speed === 0, `the car came into the truck in the yard (${JSON.stringify(yard)})`);
    await shot('yard-at-the-truck');

    /* he leads the truck to the bridge; it parks, and the sections come off it */
    await page.eval(`window.worldGame.go(2520, 1444)`);
    await page.until(`window.worldGame.state().step === 'build' && !window.worldGame.state().busy && window.worldGame.boards.length === 5`, 60000);
    const parked = await state();
    check(Math.hypot(parked.truck[0] - 2850, parked.truck[1] - 1312) < 40, `the truck did not park by the bridge (${parked.truck})`);
    await page.wait(600);
    await shot('build');

    /* the five sections, each dragged from the pile to its place */
    for (let k = 0; k < 5; k++) {
      await page.until(`window.worldGame.state().boards === ${k} && window.worldGame.boards.some((b) => b.board.n === ${k} && b.input && b.input.enabled)`, 12000);
      await page.wait(650);
      const pts = await page.eval(`(() => { const g = window.worldGame, b = g.boards.find((x) => x.board.n === ${k}), s = g.D.bridge.slots[b.board.k]; return [g.screen(b.x / g.D.unit, b.y / g.D.unit), g.screen(s[0] + s[2] / 2, s[1] + s[3] / 2)]; })()`);
      if (k === 0) {
        /* let go in the wrong place first: it goes back, and nothing is counted */
        await page.drag([pts[0], [pts[0][0] - 60, pts[0][1] + 120]], { steps: 8 });
        await page.wait(700);
        check((await state()).boards === 0, 'a section let go on the grass was counted');
        await page.until(`window.worldGame.boards.some((b) => b.board.n === 0 && b.input && b.input.enabled)`, 5000);
        await page.wait(500);
      }
      await page.drag(pts, { steps: 14 });
      await page.until(`window.worldGame.state().boards === ${k + 1}`, 6000);
      checks++;
      if (k === 1) { await page.wait(500); await shot('two-laid'); }
    }
    await page.until(`!document.getElementById('wd-word').hidden && window.worldGame.word && window.worldGame.word.stage.waiting && window.worldGame.word.stage.waiting()`, 30000);
    await shot('word');

    /* the sign: the three letters brought on in reading order; one out of turn is sent back */
    const first = await page.eval(`window.worldGame.word.stage.waiting()`);
    const wrong = first.letters.find((l) => l.i !== first.want && !l.same);
    if (wrong) { await page.tap(wrong.x, wrong.y); await page.wait(900); check((await page.eval(`window.worldGame.word.stage.waiting()`)).want === first.want, 'a letter out of turn was taken'); }
    for (let i = 0; i < 3; i++) {
      await page.until(`(() => { const w = window.worldGame.word.stage.waiting(); return w && w.want === ${i}; })()`, 15000);
      const w = await page.eval(`window.worldGame.word.stage.waiting()`);
      const letter = w.letters.find((l) => l.i === i) || w.letters.find((l) => l.same);
      await page.tap(letter.x, letter.y);
      checks++;
    }
    await page.until(`window.worldGame.state().step === 'cross'`, 20000);
    await page.wait(5200);
    await shot('crossing');
    await step('free', 45000);
    const done = await page.eval('window.worldGame.last');
    check(done && done.completed, 'the word did not report');
    await shot('free');

    /* over his bridge to the far bank */
    await page.eval(`window.worldGame.go(900, 1500)`);
    await page.wait(2500);
    await shot('on-the-bridge');
    await page.until(`window.worldGame.state().car[0] < 1100 && window.worldGame.state().speed === 0`, 20000);
    await shot('far-bank');
    checks++;
    /* the barrier where the far road ends is not driven through either */
    await page.eval(`window.worldGame.go(150, 1482)`);
    await page.wait(4200);
    const end = await page.eval(`({ least: window.worldGame.least(), gap: window.worldGame.gap, noise: window.__noise, where: window.worldGame.where() })`);
    check(end.least >= end.gap - 0.6, `two bodies came nearer than they may (least ground between them ${end.least}, to be ${end.gap}): ${JSON.stringify(end.where)}`);
    check(end.noise.length === 0, `a sound hums behind the picture (${end.noise.join(', ')})`);
    await shot('far-end');

    /* opened again: the bridge is still whole, and the way over it open */
    await page.goto(`${base}/world.html`);
    await page.until(`document.getElementById('wd').dataset.state === 'ready' && window.worldGame && window.worldGame.state`, 30000);
    const kept = await state();
    check(kept.step === 'free' && kept.boards === 5 && kept.car[0] < 1150, `the mission was not kept (${JSON.stringify(kept)})`);
    check(await page.eval(`!document.getElementById('wd-again').hidden`), 'a mission done is not offered again from the first screen');
    check((await page.eval(`window.worldGame.heard()`)).frog === true, 'what he had heard was not kept');
    check(await page.eval(`window.worldGame.things.whole.alpha === 1 && window.worldGame.groundAt(1700, 1450) === 1`), 'the bridge is not whole after opening again');
    await page.tapOn('#wd-go');
    await page.wait(1200);
    await shot('again');
    check(!page.errors.length, `the page threw: ${page.errors.join(' | ')}`);
    /* a recording is looked for as .m4a and then as .wav: it is missing when neither is there */
    const gone = [...new Set(page.missing.map((f) => f.replace(/\.(m4a|wav)$/, '')))].filter((n) => page.missing.includes(`${n}.m4a`) && page.missing.includes(`${n}.wav`)).sort();
    console.log(`world: ${tag} ok, ${checks} checks; recordings not made yet: ${gone.join(', ') || 'none'}`);
  } catch (error) {
    await shot('failed').catch(() => {});
    console.log('state at the failure:', JSON.stringify(await state().catch(() => null)));
    if (page.errors.length) console.log('page errors:', page.errors.join(' | '));
    throw error;
  } finally {
    await page.close();
  }
}

(async () => {
  for (const size of SIZES) await play(size);
})().catch((error) => { console.error(error.message); process.exit(1); });
