/* Plays every word of الْحُرُوفُ تَتَصَافَحُ (shake.html) to its end, by a clock
   the script holds, at computer, tablet and phone sizes, and fails when

   - the page throws, or a word does not reach its end;
   - a last moving picture is not the plain joined word: when a handshake
     ends, the moving drawing gives way to the real glyphs, and what changes
     then (ink where there was paper, or paper where there was ink) is
     measured in hundredths of a letter square: it stays under 1, and a
     letter drawn in the wrong place, or a dot gone astray, is far more;
   - a joint is not clean (the father, 2026-12-10: "the joints between the
     letters are not clean. Missing spaces or duplicated shapes"): in every
     picture of a handshake, points along each arm, from where it leaves
     its letter to the hands, are read off the screen, and none may be
     paper (an arm standing apart from its letter, or a nick in it); and
     once the hands have let go, the two letters' colors may not lie over
     each other at the joint (only the thin line where they meet blends);
   - a word had to be worked out in the page, because shapes/rigs.json does
     not hold it (run tools/make-letter-rigs.js);
   - a round of a game does not reach its end: build the word (his turn,
     then the letters scattered and brought on in order, each handshake
     measured as above), who is this (the right letter tapped, then the
     word's handshakes), find the letter (every letter asked for is tapped
     where its ink is, after a tap on another letter, which must find
     nothing);
   - in build the word, of two letters that are the same letter alone (the
     two ب of بَاب), the one standing in the other's place is refused (the
     father, 2026-12-10: "only one of the two ب letters was deemed correct
     even though ... both are exactly the same"): a word with such a pair
     is played by the real clock with real taps, each time on the twin.

     node tools/test-shake.js [quick] [--base http://localhost:5000]

   quick: the computer size only. The local site must be running. Run it
   before a deploy that touches the activity. */
const { open } = require('./browser.js');

const args = process.argv.slice(2);
const at = args.indexOf('--base');
const base = at < 0 ? 'http://localhost:5000' : args[at + 1];
const sizes = args.includes('quick') ? [[1280, 800]] : [[1280, 800], [1024, 768], [390, 780]];
const trace = args.includes('trace');      // a line for each play, with how long it took
const MOST = 2;         // hundredths of a letter square
const GAP = 2, MIX = 1;  // points of paper along the arms; blended color at the joint, in squares of the stroke's half thickness

const PLAY = `async (f, i) => {
  shakeGame.open(f); shakeGame.stage.manual(); shakeGame.show(i);
  const st = shakeGame.stage;
  for (let guard = 0; guard < 600 && !st.done && !st.error; guard++) await st.advance(200);
  return JSON.stringify({ done: st.done, error: st.error, jumps: st.jumps.map((j) => j.ofEmSquare), joints: st.joints, took: st.took, px: st.last && st.last.px });
}`;

/* a round of a game on the stage: nothing waits for a recording, the stage's own waits for a finger answer at once */
const GAME = `async (kind, i) => {
  const g = shakeGame, st = g.stage;
  g.fast = true; st.manual(); g.game(kind, i);
  if (kind === 'who') {
    const r = g.lists.who[i];
    for (let guard = 0; guard < 200 && !document.querySelector('.shake-choice'); guard++) await new Promise((f) => setTimeout(f, 10));
    const b = [...document.querySelectorAll('.shake-choice')].find((el) => el.textContent === r.letter);
    if (!b) return JSON.stringify({ finished: false, error: 'the right letter is not among the choices', checks: [] });
    b.click();
  }
  for (let guard = 0; guard < 1500 && !g.finished && !st.error; guard++) { await st.advance(200); await new Promise((f) => setTimeout(f, 0)); }
  return JSON.stringify({ finished: g.finished, error: st.error, checks: g.checks, word: (kind === 'who' ? g.lists.who[i].w : g.lists.build[i]).word });
}`;
const FIND = `async (i) => {
  const g = shakeGame, tap = (p) => document.elementFromPoint(p.x, p.y).dispatchEvent(new PointerEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true }));
  g.fast = true; g.game('find', i);
  for (let guard = 0; guard < 300 && !g.spots().length; guard++) await new Promise((f) => setTimeout(f, 10));
  await new Promise((f) => setTimeout(f, 30));
  const other = g.spots().find((p) => !p.want);
  if (other) tap(other);
  const stray = g.spots().filter((p) => p.found && !p.want).length;
  for (const p of g.spots()) if (p.want) tap(p);
  const left = g.spots().filter((p) => p.want && !p.found).length;
  return JSON.stringify({ letter: g.lists.find[i].letter, words: g.lists.find[i].words.length, asked: g.spots().filter((p) => p.want).length, left, stray, finished: g.finished });
}`;

/* build the word by the real clock, with taps on the canvas: wherever two waiting letters are the same letter,
   the one that stands for the other place is tapped, and must be taken */
const TWINS = `async () => {
  const g = shakeGame, st = g.stage, canvas = document.getElementById('stage');
  const twins = (w) => { const us = shakeInk.units(w.word); return us.some((u, a) => us.some((v, b) => a !== b && u.base === v.base)); };
  const i = g.lists.build.findIndex(twins);
  if (i < 0) return JSON.stringify({ none: true });
  const tap = (p) => { for (const type of ['pointerdown', 'pointerup']) canvas.dispatchEvent(new PointerEvent(type, { clientX: p.x, clientY: p.y, pointerId: 7, bubbles: true })); };
  const next = async (ms) => { const end = performance.now() + ms; while (performance.now() < end && !g.finished && !st.error) { const w = st.waiting(); if (w) return w; await new Promise((f) => setTimeout(f, 30)); } return null; };
  g.fast = true; g.game('build', i);
  let took = 0, refused = 0;
  for (let guard = 0; guard < 24; guard++) {
    const w = await next(30000);
    if (!w) break;
    const twin = w.letters.find((p) => p.same && p.i !== w.want);
    tap(twin || w.letters.find((p) => p.i === w.want));
    await new Promise((f) => setTimeout(f, 80));
    const now = st.waiting();
    if (now && now.want === w.want && now.letters.length === w.letters.length) { refused++; break; }
    if (twin) took++;
  }
  const end = performance.now() + 30000;
  while (performance.now() < end && !g.finished && !st.error && !refused) await new Promise((f) => setTimeout(f, 50));
  return JSON.stringify({ word: g.lists.build[i].word, took, refused, finished: g.finished, error: st.error });
}`;

(async () => {
  let bad = 0, words = 0, slowest = 0;
  for (const [W, H] of sizes) {
    const page = await open(`${base}/shake.html`, { width: W, height: H });
    await page.until('window.shakeGame && shakeGame.ready');
    const fams = JSON.parse(await page.eval('JSON.stringify(shakeGame.families.map((f) => ({ id: f.id, words: f.words.map((w) => w.word) })))'));
    let worst = 0, gaps = 0, mixes = 0, shakes = 0;
    for (let f = 0; f < fams.length; f++) {
      for (let i = 0; i < fams[f].words.length; i++) {
        const began = Date.now();
        const out = JSON.parse(await page.eval(`(${PLAY})(${f}, ${i})`));
        if (trace) console.log(`   ${fams[f].id} ${fams[f].words[i]}: ${Date.now() - began} ms`);
        const top = Math.max(0, ...out.jumps), gap = Math.max(0, ...out.joints.map((j) => j.gap)), mix = Math.max(0, ...out.joints.map((j) => j.mix));
        words++; worst = Math.max(worst, top); gaps = Math.max(gaps, gap); mixes = Math.max(mixes, mix); shakes += out.joints.length; slowest = Math.max(slowest, ...out.took);
        if (out.error || !out.done || top > MOST) {
          bad++;
          console.log(`XX ${W}x${H} ${fams[f].id} ${fams[f].words[i]}: ${out.error ? out.error.split('\n').slice(0, 2).join(' | ') : !out.done ? 'did not reach its end' : `the last picture of a handshake differs by ${top}`}`);
        }
        for (const j of out.joints) if (j.gap > GAP || j.mix > MIX) {
          bad++;
          console.log(`XX ${W}x${H} ${fams[f].id} ${fams[f].words[i]}, handshake ${j.move}: ${j.gap > GAP ? `${j.gap} points of paper along an arm (picture ${j.gapAt})` : `the two colors lie over each other at the joint, ${j.mix} (picture ${j.mixAt})`}`);
        }
      }
    }
    /* the games */
    const counts = JSON.parse(await page.eval('JSON.stringify({ build: shakeGame.lists.build.length, who: shakeGame.lists.who.length, find: shakeGame.lists.find.length })'));
    for (const kind of ['build', 'who']) for (let i = 0; i < counts[kind]; i++) {
      const began = Date.now();
      const out = JSON.parse(await page.eval(`(${GAME})('${kind}', ${i})`));
      if (trace) console.log(`   ${kind} ${i + 1} ${out.word || ''}: ${Date.now() - began} ms`);
      const jumps = out.checks.flatMap((c) => c.jumps), joints = out.checks.flatMap((c) => c.joints), plays = kind === 'build' ? 2 : 1;
      const top = Math.max(0, ...jumps), gap = Math.max(0, ...joints.map((j) => j.gap)), mix = Math.max(0, ...joints.map((j) => j.mix));
      words++; worst = Math.max(worst, top); gaps = Math.max(gaps, gap); mixes = Math.max(mixes, mix); shakes += joints.length;
      const why = out.error ? out.error.split('\n').slice(0, 2).join(' | ') : !out.finished || out.checks.length !== plays ? 'did not reach its end' : top > MOST ? `the last picture of a handshake differs by ${top}` : gap > GAP ? `${gap} points of paper along an arm` : mix > MIX ? `the two colors lie over each other at a joint, ${mix}` : '';
      if (why) { bad++; console.log(`XX ${W}x${H} ${kind} ${i + 1} ${out.word || ''}: ${why}`); }
    }
    for (let i = 0; i < counts.find; i++) {
      const out = JSON.parse(await page.eval(`(${FIND})(${i})`));
      words++;
      const why = !out.asked ? 'no letter to find' : out.stray ? 'a tap on another letter found it' : out.left ? `${out.left} of its letters did not answer a tap` : !out.finished ? 'did not reach its end' : '';
      if (why) { bad++; console.log(`XX ${W}x${H} find ${i + 1} ${out.letter}: ${why}`); }
    }
    await page.eval('shakeGame.close(); true');
    const derived = await page.eval('shakeGame.derived');
    const errs = [...new Set(page.errors.filter((e) => !/favicon|manifest/.test(e)))];
    if (derived) { bad++; console.log(`XX ${W}x${H}: ${derived} words were worked out in the page: run tools/make-letter-rigs.js`); }
    if (errs.length) { bad++; console.log(`XX ${W}x${H}: errors in the page:`, errs.slice(0, 5)); }
    console.log(`${W}x${H}: ${counts.build} + ${counts.who} + ${counts.find} rounds of the games; ${shakes} handshakes; the largest change at the end of one is ${worst} hundredths of a letter square; joints: at most ${gaps} points of paper along an arm, blend ${mixes}`);
    await page.close();
  }
  /* the twin letters, on a page of its own (the clock is not held) */
  {
    const page = await open(`${base}/shake.html`, { width: 1280, height: 800 });
    await page.until('window.shakeGame && shakeGame.ready');
    const out = JSON.parse(await page.eval(`(${TWINS})()`));
    await page.close();
    words++;
    const why = out.none ? 'no word of the build game has two letters alike' : out.error ? out.error.split('\n')[0] : out.refused ? 'a letter the same as the one wanted was refused' : !out.took ? 'no twin letter was ever waiting' : !out.finished ? 'did not reach its end' : '';
    if (why) { bad++; console.log(`XX twin letters, ${out.word || ''}: ${why}`); }
    else console.log(`twin letters: in ${out.word} the letter standing for the other place was taken ${out.took} times`);
  }
  console.log(`${words} plays, ${bad} wrong; the longest a handshake took to make ready was ${slowest} ms`);
  if (bad) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
