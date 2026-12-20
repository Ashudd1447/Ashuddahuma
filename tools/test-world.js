/* Plays the game world's first adventure (world.html) from its first screen
   to the far bank, by the real clock, with real taps and drags, and fails
   if anything throws, a step does not come, a line of the talk is not asked
   for, or the bridge is not still whole after the page is opened again:

     node tools/test-world.js [--size 1280x800] [--shots folder] [--fast] [--calls] [--base http://localhost:5000]

   Without --size it plays at 1280x800 (a tablet held sideways), 1024x768 and
   390x780 (a phone held upright). The local site must be running (firebase
   serve --only hosting --port 5000). With --shots a picture is kept of each
   moment of the adventure. With --fast nothing waits (the talk, the camera
   and the figures' walks are instant): the steps and the rules are still
   proved, in about a minute, but not the moments in between. It uses the
   page's hook on localhost (window.worldGame) to read where things are and
   to send the car on its long drives; the first drive, the rabbit touched
   and the sections of deck are a real finger.

   What it holds the page to, beside the steps: Salama raises his right hand
   (his picture turned to the left); the rabbit leads ahead of the car and
   waits; the frog crosses the lane in front of the car and is never
   touched by it, nor is the rabbit (their bodies never meet a car's); the
   picture looks at the ducks as the rabbit points them out; no
   ring or arrow is drawn; nothing hums behind the picture (`ambience`,
   `engine`); a dead end in the maze is answered by the rabbit; the maze
   left by its ✕ opens again when the rabbit is touched; two solid bodies
   never come nearer than the gap between them; the five sections fill the
   whole gap; the first screen offers the beginning again when an adventure
   is kept; Salama calls the child by name (js/child.js) only where the
   switch is on (--calls turns it on for the run): before the maze, then
   before the boards, the two lines taking turns, and not again when the
   maze opens a second time. A run is whole only when its last line, "world: ... ok", is
   printed. Nobody hears anything in it: it proves that each recording is
   asked for, not how it sounds. */
const path = require('path');
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const base = flag('--base') || 'http://localhost:5000';
const shots = flag('--shots');
const only = flag('--size');
const fast = args.includes('--fast');
const calls = args.includes('--calls');
const SIZES = only ? [only.split('x').map(Number)] : [[1280, 800], [1024, 768], [390, 780]];

async function play([width, height]) {
  const tag = `${width}x${height}`;
  /* the child's switch is set on the site before the world opens, as the admin page sets it */
  const page = await open(`${base}/credits.html`, { width, height, touch: true });
  await page.eval(`localStorage.setItem('child', JSON.stringify({ v: 1, id: 'musa', calls: ${calls}, turn: 0 })); 1`);
  await page.goto(`${base}/world.html`);
  let n = 0, checks = 0;
  const shot = async (name) => { if (shots) await page.shot(path.join(shots, `${tag}-${String(++n).padStart(2, '0')}-${name}.png`)); };
  const G = (code) => page.eval(`(() => { const g = window.worldGame; return ${code}; })()`);
  const state = () => G('g.state()');
  const at = (x, y) => G(`g.screen(${x}, ${y})`);
  const check = (ok, what) => { checks++; if (!ok) throw new Error(`${tag}: ${what}`); };
  const step = async (name, ms) => { await page.until(`window.worldGame.state().step === '${name}' && !window.worldGame.state().busy`, ms); checks++; };
  const said = () => page.eval('window.__said');
  const heard = async (clips, what) => { const all = await said(); let from = 0; for (const c of clips) { const k = all.indexOf(c, from); check(k >= 0, `${what}: "${c}" was not asked for, or out of its turn (asked: ${all.slice(-12).join(', ')})`); from = k + 1; } };
  const moment = async (code, ms, what) => { if (fast) return; await page.until(code, ms).catch(() => { throw new Error(`${tag}: ${what}`); }); checks++; };
  try {
    await page.until(`document.getElementById('wd').dataset.state === 'ready' && window.worldGame && window.worldGame.state`, 30000);
    await shot('first');
    check(await page.eval(`document.getElementById('wd-again').hidden`), 'a fresh visit offers to begin again');
    /* nothing hums behind the picture: no water or wind, and no motor; and every recording asked for is noted */
    await page.eval(`(() => { window.__noise = []; window.__said = []; for (const k of ['ambience', 'engine']) { const was = sound[k]; sound[k] = (...a) => { window.__noise.push(k); return was.apply(sound, a); }; } const play = sound.play; sound.play = (name, how) => { window.__said.push(String(name)); return play.call(sound, name, how); }; window.worldGame.fast = ${fast}; })()`);
    const D = await G('({ cast: g.D.cast, slots: g.D.bridge.slots, gap: g.gap })');
    check(D.slots[0][0] <= 1295 && D.slots[4][0] + D.slots[4][2] >= 2150, `the five sections do not fill the gap (${JSON.stringify(D.slots)})`);
    await page.tapOn('#wd-go');

    /* the opening: his mother's voice, Salama by the car; the rabbit; the greeting with the right hand; the letter */
    await moment(`window.worldGame.cast().salama && /أُمِّي|أَمَانِ/.test(window.worldGame.talking() || '')`, 9000, 'Salama is not seen by his car as his mother sends him off');
    await shot('send-off');
    await moment(`(() => { const c = window.worldGame.cast().salama; return c && c[3] === 1 && c[2] === true; })()`, 40000, 'Salama does not raise his hand turned to the left (his right hand)');
    await shot('greeting');
    await moment(`!document.getElementById('wd-card').classList.contains('wd-off') && document.getElementById('wd-card').textContent.includes('أ')`, 15000, 'the letter is not shown as the rabbit names it');
    await page.wait(fast ? 0 : 700);
    await shot('letter');
    await step('explore', 60000);
    await heard(['world-m-farewell', 'world-s-mother', 'world-r-salam', 'world-s-salam', 'world-r-letter', 'world-r-follow'], 'the opening');
    const out = await G('({ s: g.state(), r: g.rabbit(), c: g.cast() })');
    check(out.s.controls && out.s.line === D.cast.lines.rFollow.text, `after the opening the car is not his, or the line is not the rabbit's (${JSON.stringify(out.s)})`);
    check(out.r.on && out.r.mode === 'lead' && !out.c.salama, `the rabbit does not lead, or Salama is still out of the car (${JSON.stringify(out)})`);
    await page.until(`window.worldGame.rabbit().at[0] < window.worldGame.state().car[0] - 250`, 8000);
    checks++;
    /* the hand shows the touch until he has touched once; no ring and no arrow is anywhere */
    await page.until(`window.worldGame.hand()`, 8000);
    await page.wait(fast ? 50 : 900);
    await shot('follow-me');
    check(await G(`!g.scene().textures.exists('ring') && !g.scene().textures.exists('arrow')`), 'a ring or an arrow is still drawn');

    /* a real finger on the lane ahead: the car goes there, and the hand is gone for good */
    const before = await state();
    const [fx, fy] = await at(before.car[0] - 330, 1500);
    await page.tap(Math.max(20, fx), fy);
    await page.wait(1600);
    const after = await state();
    check(after.car[0] < before.car[0] - 60, `a tap on the lane did not move the car (${before.car} -> ${after.car})`);
    check(!(await G('g.hand()')) && (await G('g.heard()')).drove === true, 'the hand is still there after his first touch');
    /* he follows: the rabbit keeps ahead, and waits */
    await G('g.go(3700, 1445)');
    await page.until(`window.worldGame.state().car[0] < 3760 && window.worldGame.state().speed === 0`, 25000);
    const follow = await G('({ s: g.state(), r: g.rabbit() })');
    check(follow.r.at[0] < follow.s.car[0] - 200, `the rabbit is not ahead of the car on the lane (${JSON.stringify(follow)})`);
    await shot('following');
    /* the frog crosses the lane in front of the car: the car stops for it, and the rabbit asks whether he hears it */
    await G('g.go(2900, 1432)');
    await page.until(`window.worldGame.cast().frog.coming || window.worldGame.cast().frog.home`, 15000);
    check((await G('g.cast()')).frog.seen, 'the frog is not seen crossing');
    await page.wait(fast ? 0 : 500);
    await shot('frog-crossing');
    await page.until(`window.worldGame.cast().frog.home && window.worldGame.state().controls`, 15000);
    await heard(['sounds/frog.mp3', 'world-r-frog'], 'the frog');
    /* a touch on the water sends no car: the water answers */
    await G('g.put(2540, 1100, 180)');                                  // on the lawn by the river, the bridge's story not yet begun
    await page.wait(fast ? 150 : 900);
    await page.until(`!sound.current()`, 8000);
    await G('g.least(true)');                                           // counted from here: the test's own jumps are not drives
    const [sx, sy] = await at(1900, 1000);
    if (sx > 10 && sy > 90 && sx < width - 10 && sy < height - 160) { await page.tap(sx, sy); await page.wait(400); check((await state()).speed === 0, 'a touch on the river moved the car'); await page.until(`window.__said.includes('sound-name-water') || window.__said.includes('sound-name-duck')`, 8000); checks++; }      // the water answers, or a duck that swam under the finger

    /* the bridge: the story */
    await G('g.go(2460, 1444)');
    await page.until(`window.worldGame.state().busy`, 12000);
    /* it begins at the river: the picture looks at the ducks, and the rabbit points them out */
    await moment(`/الْبَطُّ/.test(window.worldGame.talking() || '') && (() => { const g = window.worldGame, d = g.things.ducks[0], [x, y] = g.screen(d.x, d.y); return x > 0 && y > 0 && x < innerWidth && y < innerHeight; })()`, 15000, 'the ducks are not in the picture as the rabbit points them out');
    await shot('ducks');
    await moment(`document.getElementById('wd').dataset.film === '1' && !document.getElementById('wd-still').hidden`, 20000, 'the storm is not shown');
    await page.wait(fast ? 0 : 2500);
    await shot('story-storm');
    await page.wait(fast ? 0 : 7000);
    await shot('story-morning');
    await step('seek', 70000);
    await heard(['sounds/duck.mp3', 'world-r-ducks', 'world-s-broken', 'world-n-story-1', 'world-n-story-2', 'world-n-story-3', 'world-s-mend', 'world-r-carpenter'], 'the story');
    await shot('seek');

    /* to the palm grove behind the rabbit; at its mouth he says where the carpenter is, and the maze opens out of the grove */
    await G('g.go(3192, 1440)');
    const mazeOpen = `(() => { const f = document.querySelector('#wd-act iframe'); return f && f.contentWindow.mazeGame && f.contentWindow.mazeGame.state.fit; })()`;
    await page.until(mazeOpen, 40000);
    await page.wait(fast ? 300 : 1100);
    await shot('maze');
    await heard(calls ? ['world-r-grove', 'world-s-help-musa-1'] : ['world-r-grove'], 'the grove');
    const callsBy = async () => (await said()).filter((c) => c.startsWith('world-s-help')).length;
    check(await callsBy() === (calls ? 1 : 0), `Salama's call by name ${calls ? 'did not come once' : 'came with the switch off'} before the maze`);
    const inside = await page.eval(`(() => { const d = document.querySelector('#wd-act iframe').contentDocument; return { cls: d.documentElement.className, line: d.getElementById('line').textContent, list: d.getElementById('view-list').hidden, exit: getComputedStyle(d.querySelector('.exit-button') || d.body).display }; })()`);
    check(inside.cls.includes('in-world') && inside.list && inside.line.includes('النَّجَّار'), `the maze is not dressed for the world (${JSON.stringify(inside)})`);
    /* a dead end: the rabbit says to turn back, over the maze */
    await page.eval(`document.querySelector('#wd-act iframe').contentWindow.eval("parent.postMessage({ from: 'ashudd-activity-note', id: 'maze', lost: true }, location.origin)")`);
    await page.until(`window.__said.includes('world-r-back')`, 5000);
    if (!fast) check(/اِرْجِعْ/.test(await G('g.talking()') || ''), 'the rabbit\'s words at a dead end are not shown');
    await page.wait(fast ? 0 : 600);
    await shot('maze-dead-end');
    /* left by its ✕: the car backs out, the rabbit waits; touched, he is followed and the maze opens again */
    await page.wait(fast ? 100 : 2500);
    await page.tapOn('#wd-act-close');
    await page.until(`!document.querySelector('#wd-act iframe') && !window.worldGame.state().busy && window.worldGame.state().controls`, 25000);
    const left = await G('({ s: g.state(), r: g.rabbit() })');
    check(left.s.step === 'seek' && left.r.arrived, `after leaving the maze the adventure does not wait at the grove (${JSON.stringify(left)})`);
    await page.wait(fast ? 200 : 900);
    const [rx, ry] = await at(left.r.at[0], left.r.at[1] - 26);
    await page.tap(rx, ry);
    await page.until(mazeOpen, 40000);
    checks++;
    await page.wait(fast ? 300 : 900);
    check(await callsBy() === (calls ? 1 : 0), 'Salama called the child again when the maze opened a second time');
    await page.eval(`document.querySelector('#wd-act iframe').contentWindow.mazeGame.solve()`);

    /* the yard: the rabbit, Salama's greeting, the carpenter's answer told by the narrator; then the truck follows */
    await moment(`window.worldGame.cast().salama && window.worldGame.cast().carpenter && /عَمِّي/.test(window.worldGame.talking() || '')`, 40000, 'Salama is not seen greeting the carpenter in the yard');
    await shot('yard-greeting');
    await step('lead', 70000);
    const result = await G('g.last');
    check(result && result.completed === true && result.attempts >= 1, `the maze did not report (${JSON.stringify(result)})`);
    await heard(['world-r-arrived', 'world-s-uncle', 'world-n-carpenter', 'world-r-follow'], 'the yard');
    const yard = await G('({ c: g.cast(), r: g.rabbit(), s: g.state() })');
    check(!yard.c.salama && !yard.c.carpenter && yard.r.mode === 'lead', `in the yard someone is still out, or the rabbit does not lead (${JSON.stringify(yard)})`);
    await shot('yard');
    /* nothing solid is driven into: sent straight at the carpenter's truck, the car keeps its distance */
    await G('g.go(4545, 2750)');
    await page.wait(2600);
    const truck = await G('({ c: g.clearance(), gap: g.gap, speed: g.state().speed })');
    check(truck.c >= truck.gap - 0.6 && truck.speed === 0, `the car came into the truck in the yard (${JSON.stringify(truck)})`);

    /* he leads the truck to the bridge behind the rabbit; it parks, the carpenter gets out, and the sections come off it */
    await G('g.go(2520, 1444)');
    await page.until(`window.worldGame.state().step === 'build' && !window.worldGame.state().busy && window.worldGame.boards.length === 5`, 90000);
    const parked = await G('({ s: g.state(), c: g.cast(), r: g.rabbit() })');
    check(Math.hypot(parked.s.truck[0] - 2850, parked.s.truck[1] - 1312) < 40, `the truck did not park by the bridge (${parked.s.truck})`);
    check(parked.c.carpenter && parked.c.carpenter[2] === false && parked.s.line === 'ضَعِ الْأَلْوَاحَ فِي أَمَاكِنِهَا', `the carpenter is not at the bridge, or the line is not the narrator's (${JSON.stringify(parked)})`);
    await heard(calls ? ['world-s-help-musa-2', 'world-n-build'] : ['world-n-build'], 'the building');
    const helped = await G('g.helped()');
    check(JSON.stringify(helped) === JSON.stringify(calls ? [{ what: 'maze', clip: 'world-s-help-musa-1' }, { what: 'build', clip: 'world-s-help-musa-2' }] : [{ what: 'maze', clip: null }, { what: 'build', clip: null }]),
      `the calls by name are not as the switch says (${JSON.stringify(helped)})`);
    await page.wait(fast ? 100 : 600);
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
      await page.drag(await page.eval(`(() => { const g = window.worldGame, b = g.boards.find((x) => x.board.n === ${k}), s = g.D.bridge.slots[b.board.k]; return [g.screen(b.x / g.D.unit, b.y / g.D.unit), g.screen(s[0] + s[2] / 2, s[1] + s[3] / 2)]; })()`), { steps: 14 });
      await page.until(`window.worldGame.state().boards === ${k + 1}`, 6000);
      checks++;
      if (k === 0) { await page.wait(500); await shot('one-laid'); }
    }
    await page.until(`window.__said.includes('count-5')`, 5000);          // each is said a moment after its section lands
    await heard(['count-1', 'count-2', 'count-3', 'count-4', 'count-5'], 'the counting');
    /* the sign: carried, set up, and read to him; then the farmer crosses, Salama thanks Allah and the rabbit praises him */
    await moment(`!document.getElementById('wd-card').classList.contains('wd-off') && document.getElementById('wd-card').textContent.includes('جِسْر')`, 30000, 'the sign\'s word is not shown as it is read');
    await shot('sign');
    await page.until(`window.worldGame.state().step === 'cross'`, 40000);
    await page.wait(fast ? 0 : 5200);
    await shot('crossing');
    await moment(`(() => { const c = window.worldGame.cast().salama; return c && c[2] === true && /الْحَمْدُ/.test(window.worldGame.talking() || ''); })()`, 60000, 'Salama is not seen by his car at the end');
    await shot('ending');
    await step('free', 80000);
    await heard(['world-n-sign', 'world-n-end', 'world-s-end', 'world-r-praise'], 'the ending');
    check(await G(`g.things.whole.alpha === 1 && g.things.sign.visible && g.things.signWord.visible`), 'the bridge is not whole, or its sign is not up');
    await page.until(`!window.worldGame.cast().salama && !window.worldGame.cast().carpenter`, 20000);
    checks++;
    await shot('free');

    /* over his bridge to the far bank */
    await G('g.go(900, 1500)');
    await page.wait(2500);
    await shot('on-the-bridge');
    await page.until(`window.worldGame.state().car[0] < 1100 && window.worldGame.state().speed === 0`, 25000);
    await shot('far-bank');
    checks++;
    /* the barrier where the far road ends is not driven through either */
    await G('g.go(150, 1482)');
    await page.wait(4200);
    const end = await G('({ least: g.least(), gap: g.gap, noise: window.__noise, where: g.where(), brushed: g.brushed() })');
    check(end.least >= end.gap - 0.6, `two bodies came nearer than they may (least ground between them ${end.least}, to be ${end.gap}): ${JSON.stringify(end.where)}`);
    check(end.brushed >= 0, `a car or a truck touched the rabbit or the frog (${end.brushed})`);
    check(end.noise.length === 0, `a sound hums behind the picture (${end.noise.join(', ')})`);
    await shot('far-end');

    /* opened again: the bridge is still whole, the way over it open, the frog at home and the rabbit by the bridge */
    await page.goto(`${base}/world.html`);
    await page.until(`document.getElementById('wd').dataset.state === 'ready' && window.worldGame && window.worldGame.state`, 30000);
    const kept = await state();
    check(kept.step === 'free' && kept.boards === 5 && kept.car[0] < 1150, `the adventure was not kept (${JSON.stringify(kept)})`);
    check(await page.eval(`!document.getElementById('wd-again').hidden`), 'an adventure done is not offered again from the first screen');
    check((await G('g.heard()')).drove === true, 'what he had done was not kept');
    check(await G(`g.things.whole.alpha === 1 && g.groundAt(1700, 1450) === 1`), 'the bridge is not whole after opening again');
    await page.tapOn('#wd-go');
    await page.wait(1200);
    const again = await G('({ c: g.cast(), r: g.rabbit() })');
    check(again.c.frog.home && again.c.frog.seen && again.r.on && again.r.mode === 'rest', `opened again, the frog is not at home or the rabbit is not by the bridge (${JSON.stringify(again)})`);
    await shot('again');
    check(!page.errors.length, `the page threw: ${page.errors.join(' | ')}`);
    /* a recording is looked for as .m4a and then as .wav: it is missing when neither is there */
    const gone = [...new Set(page.missing.map((f) => f.replace(/\.(m4a|wav)$/, '')))].filter((name) => page.missing.includes(`${name}.m4a`) && page.missing.includes(`${name}.wav`)).sort();
    check(!gone.length, `recordings asked for and not there: ${gone.join(', ')}`);
    console.log(`world: ${tag} ok, ${checks} checks${fast ? ' (fast: the moments in between were not looked at)' : ''}${calls ? ', Salama calling the child by name' : ''}; brushed ${end.brushed}, least gap ${end.least}`);
  } catch (error) {
    await shot('failed').catch(() => {});
    console.log('state at the failure:', JSON.stringify(await G('({ s: g.state(), r: g.rabbit(), c: g.cast(), t: g.talking() })').catch(() => null)), '| asked:', JSON.stringify(await said().catch(() => null)).slice(-400));
    if (page.errors.length) console.log('page errors:', page.errors.join(' | '));
    throw error;
  } finally {
    await page.close();
  }
}

(async () => {
  for (const size of SIZES) await play(size);
})().catch((error) => { console.error(error.message); process.exit(1); });
